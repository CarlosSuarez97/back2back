// Imports
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');
const dotenv = require('dotenv');

// Load Environment Variables
dotenv.config();

// Constants
const app = express();
const port = process.env.PORT || 5000;
const saltRounds = 10;
const jwtExpiration = '7d';
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const databaseConfig = process.env.DATABASE_URL
  ? {
      connectionString: process.env.DATABASE_URL,
    }
  : {
      host: process.env.PGHOST || process.env.DB_HOST,
      port: process.env.PGPORT || process.env.DB_PORT,
      database: process.env.PGDATABASE || process.env.DB_NAME,
      user: process.env.PGUSER || process.env.DB_USER,
      password: process.env.PGPASSWORD || process.env.DB_PASSWORD,
    };

// Middleware
app.use(cors());
app.use(express.json());

// PostgreSQL Pool
const pool = new Pool(databaseConfig);

// Helper Functions
const normalizeEmail = (email = '') => email.trim().toLowerCase();

const buildSafeUser = (user) => ({
  userId: user.user_id,
  firstName: user.user_first_name,
  lastName: user.user_last_name,
  email: user.user_email,
});

const createAuthToken = (user) =>
  jwt.sign(
    {
      userId: user.user_id,
      userEmail: user.user_email,
    },
    process.env.JWT_SECRET,
    { expiresIn: jwtExpiration },
  );

const validateSignupInput = ({
  firstName,
  lastName,
  email,
  password,
  confirmPassword,
}) => {
  if (!firstName?.trim()) {
    return 'First name is required.';
  }

  if (!lastName?.trim()) {
    return 'Last name is required.';
  }

  if (!email?.trim()) {
    return 'Email address is required.';
  }

  if (!emailPattern.test(normalizeEmail(email))) {
    return 'Please enter a valid email address.';
  }

  if (!password) {
    return 'Password is required.';
  }

  if (password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }

  if (!confirmPassword) {
    return 'Password confirmation is required.';
  }

  if (password !== confirmPassword) {
    return 'Passwords do not match.';
  }

  return null;
};

const validateLoginInput = ({ email, password }) => {
  if (!email?.trim()) {
    return 'Email address is required.';
  }

  if (!emailPattern.test(normalizeEmail(email))) {
    return 'Please enter a valid email address.';
  }

  if (!password) {
    return 'Password is required.';
  }

  return null;
};

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ')
    ? authHeader.split(' ')[1]
    : null;

  if (!token) {
    return res.status(401).json({
      message: 'Access token required.',
    });
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      message: 'Server configuration is incomplete.',
    });
  }

  try {
    const decodedUser = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decodedUser;
    next();
  } catch (error) {
    return res.status(403).json({
      message: 'Invalid or expired token.',
    });
  }
};

// Health Check Route
app.get('/api/health', (req, res) => {
  res.json({
    message: 'Back2Back backend is running.',
  });
});

// Auth Routes
app.post('/api/auth/signup', async (req, res) => {
  const {
    firstName,
    lastName,
    email,
    password,
    confirmPassword,
  } = req.body;

  const validationError = validateSignupInput({
    firstName,
    lastName,
    email,
    password,
    confirmPassword,
  });

  if (validationError) {
    return res.status(400).json({
      message: validationError,
    });
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      message: 'Server configuration is incomplete.',
    });
  }

  const normalizedEmail = normalizeEmail(email);
  let client;

  try {
    client = await pool.connect();
    await client.query('BEGIN');

    const existingUserResult = await client.query(
      `
        SELECT user_id
        FROM userInfo
        WHERE user_email = $1
      `,
      [normalizedEmail],
    );

    if (existingUserResult.rows.length > 0) {
      await client.query('ROLLBACK');

      return res.status(409).json({
        message: 'An account with that email already exists.',
      });
    }

    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const createdUserResult = await client.query(
      `
        INSERT INTO userInfo (
          user_first_name,
          user_last_name,
          user_email,
          user_password
        )
        VALUES ($1, $2, $3, $4)
        RETURNING user_id, user_first_name, user_last_name, user_email
      `,
      [
        firstName.trim(),
        lastName.trim(),
        normalizedEmail,
        hashedPassword,
      ],
    );

    const createdUser = createdUserResult.rows[0];

    await client.query(
      `
        INSERT INTO game_library (user_id)
        VALUES ($1)
      `,
      [createdUser.user_id],
    );

    await client.query('COMMIT');

    const token = createAuthToken(createdUser);

    return res.status(201).json({
      message: 'Account created successfully.',
      token,
      user: buildSafeUser(createdUser),
    });
  } catch (error) {
    if (client) {
      await client.query('ROLLBACK');
    }
    console.error('Signup error:', error.message);

    return res.status(500).json({
      message: 'Something went wrong while creating the account.',
    });
  } finally {
    if (client) {
      client.release();
    }
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  const validationError = validateLoginInput({ email, password });

  if (validationError) {
    return res.status(400).json({
      message: validationError,
    });
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      message: 'Server configuration is incomplete.',
    });
  }

  try {
    const userResult = await pool.query(
      `
        SELECT
          user_id,
          user_first_name,
          user_last_name,
          user_email,
          user_password
        FROM userInfo
        WHERE user_email = $1
      `,
      [normalizeEmail(email)],
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({
        message: 'This user does not exist.',
      });
    }

    const user = userResult.rows[0];
    const isPasswordValid = await bcrypt.compare(password, user.user_password);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: 'One of the fields is incorrect.',
      });
    }

    const token = createAuthToken(user);

    return res.status(200).json({
      message: 'Login successful.',
      token,
      user: buildSafeUser(user),
    });
  } catch (error) {
    console.error('Login error:', error.message);

    return res.status(500).json({
      message: 'Something went wrong while logging in.',
    });
  }
});

app.get('/api/dashboard/stats', authenticateToken, async (req, res) => {
  try {
    const statsResult = await pool.query(
      `
        WITH user_library AS (
          SELECT library_id
          FROM game_library
          WHERE user_id = $1
        ),
        library_games AS (
          SELECT
            lg.id,
            lg.status,
            g.game_name,
            g.game_platforms,
            g.game_genre
          FROM library_game lg
          INNER JOIN user_library ul
            ON ul.library_id = lg.library_id
          INNER JOIN game g
            ON g.game_id = lg.game_id
        ),
        platform_counts AS (
          SELECT
            platform_name,
            COUNT(*)::INTEGER AS usage_count
          FROM library_games lg
          CROSS JOIN LATERAL unnest(lg.game_platforms) AS platform_name
          GROUP BY platform_name
          ORDER BY usage_count DESC, platform_name ASC
          LIMIT 1
        ),
        genre_counts AS (
          SELECT
            genre_name,
            COUNT(*)::INTEGER AS usage_count
          FROM library_games lg
          CROSS JOIN LATERAL unnest(lg.game_genre) AS genre_name
          GROUP BY genre_name
          ORDER BY usage_count DESC, genre_name ASC
          LIMIT 1
        ),
        recent_games AS (
          SELECT COALESCE(
            json_agg(
              json_build_object(
                'libraryGameId', recent_game.id,
                'gameName', recent_game.game_name,
                'status', recent_game.status
              )
              ORDER BY recent_game.id DESC
            ),
            '[]'::json
          ) AS recent_games
          FROM (
            SELECT
              id,
              game_name,
              status
            FROM library_games
            ORDER BY id DESC
            LIMIT 5
          ) AS recent_game
        )
        SELECT
          COUNT(lg.id)::INTEGER AS total_games,
          COUNT(*) FILTER (WHERE lg.status = 'Finished')::INTEGER AS finished_games,
          COUNT(*) FILTER (WHERE lg.status = 'Currently Playing')::INTEGER AS currently_playing,
          COUNT(*) FILTER (WHERE lg.status = 'Not Yet Started')::INTEGER AS not_started_yet,
          (SELECT platform_name FROM platform_counts) AS most_used_platform,
          (SELECT genre_name FROM genre_counts) AS most_preferred_genre,
          (SELECT recent_games FROM recent_games) AS recent_games
        FROM user_library ul
        LEFT JOIN library_games lg
          ON TRUE
      `,
      [req.user.userId],
    );

    const stats = statsResult.rows[0];

    return res.status(200).json({
      totalGames: stats?.total_games ?? 0,
      finishedGames: stats?.finished_games ?? 0,
      currentlyPlaying: stats?.currently_playing ?? 0,
      notStartedYet: stats?.not_started_yet ?? 0,
      mostUsedPlatform: stats?.most_used_platform ?? null,
      mostPreferredGenre: stats?.most_preferred_genre ?? null,
      recentGames: stats?.recent_games ?? [],
    });
  } catch (error) {
    console.error('Dashboard stats error:', error.message);

    return res.status(500).json({
      message: 'Something went wrong while loading dashboard statistics.',
    });
  }
});

// Start Server
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
