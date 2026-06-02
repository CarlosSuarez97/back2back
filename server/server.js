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
const igdbBaseUrl = process.env.IGDB_BASE_URL || 'https://api.igdb.com/v4';
const twitchTokenUrl = 'https://id.twitch.tv/oauth2/token';
const igdbClientId = process.env.TWITCH_CLIENT_ID || process.env.IGDB_CLIENT_ID;
const igdbClientSecret = process.env.TWITCH_CLIENT_SECRET || process.env.IGDB_SECRET_TOKEN;
const staticIgdbAccessToken = process.env.IGDB_BEARER_ACCESS_TOKEN || process.env.IGBD_BEARER_ACCESS_TOKEN;
const igdbTokenRefreshBufferMs = 60 * 1000;
const igdbSearchResultLimit = 8;
const allowedBacklogStatuses = [
  'Not Yet Started',
  'Currently Playing',
  'Finished',
];

let igdbAccessToken = staticIgdbAccessToken || null;
let igdbTokenExpiresAt = staticIgdbAccessToken ? Number.POSITIVE_INFINITY : 0;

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

const escapeIgdbSearchQuery = (query = '') =>
  query
    .trim()
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"');

const getIgdbCoverUrl = (cover) => {
  if (!cover) {
    return null;
  }

  if (cover.image_id) {
    return `https://images.igdb.com/igdb/image/upload/t_cover_big_2x/${cover.image_id}.jpg`;
  }

  if (typeof cover.url === 'string' && cover.url.trim()) {
    return cover.url.startsWith('//') ? `https:${cover.url}` : cover.url;
  }

  return null;
};

const normalizeIgdbGame = (game) => ({
  igdbGameId: game.id,
  title: game.name || 'Untitled game',
  summary: game.summary || 'No summary available yet.',
  releaseYear: game.first_release_date
    ? new Date(game.first_release_date * 1000).getUTCFullYear()
    : null,
  platforms: Array.isArray(game.platforms)
    ? game.platforms
        .map((platform) => platform?.name)
        .filter(Boolean)
    : [],
  genres: Array.isArray(game.genres)
    ? game.genres
        .map((genre) => genre?.name)
        .filter(Boolean)
    : [],
  coverUrl: getIgdbCoverUrl(game.cover),
});

const normalizeGameList = (items) => {
  if (!Array.isArray(items)) {
    return [];
  }

  return [...new Set(
    items
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter(Boolean),
  )];
};

const getReleaseDateFromYear = (releaseYear) => {
  if (releaseYear === null || releaseYear === undefined || releaseYear === '') {
    return null;
  }

  const parsedYear = Number.parseInt(releaseYear, 10);

  if (!Number.isInteger(parsedYear) || parsedYear < 1950 || parsedYear > 3000) {
    return null;
  }

  return `${parsedYear}-01-01`;
};

const validateBacklogGameInput = ({
  title,
  status = 'Not Yet Started',
  platforms,
  genres,
  releaseYear,
}) => {
  if (!title?.trim()) {
    return 'Game title is required.';
  }

  if (!allowedBacklogStatuses.includes(status)) {
    return 'Game status is invalid.';
  }

  if (releaseYear !== null && releaseYear !== undefined && releaseYear !== '') {
    const normalizedReleaseDate = getReleaseDateFromYear(releaseYear);

    if (!normalizedReleaseDate) {
      return 'Release year must be a valid year.';
    }
  }

  if (platforms !== undefined && !Array.isArray(platforms)) {
    return 'Platforms must be provided as a list.';
  }

  if (genres !== undefined && !Array.isArray(genres)) {
    return 'Genres must be provided as a list.';
  }

  return null;
};

const getOrCreateUserLibrary = async (client, userId) => {
  const existingLibraryResult = await client.query(
    `
      SELECT library_id
      FROM game_library
      WHERE user_id = $1
    `,
    [userId],
  );

  if (existingLibraryResult.rows[0]?.library_id) {
    return existingLibraryResult.rows[0].library_id;
  }

  const createdLibraryResult = await client.query(
    `
      INSERT INTO game_library (user_id)
      VALUES ($1)
      RETURNING library_id
    `,
    [userId],
  );

  return createdLibraryResult.rows[0].library_id;
};

const buildLibraryGameResponse = (game) => ({
  libraryGameId: game.library_game_id,
  gameId: game.game_id,
  title: game.game_name,
  status: game.status,
  summary: game.game_summary || 'No summary available yet.',
  releaseYear: game.release_year ?? null,
  platforms: Array.isArray(game.game_platforms) ? game.game_platforms : [],
  genres: Array.isArray(game.game_genre) ? game.game_genre : [],
});

const fetchNewIgdbAccessToken = async () => {
  if (!igdbClientId || !igdbClientSecret) {
    throw new Error('IGDB credentials are missing.');
  }

  const tokenResponse = await fetch(twitchTokenUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      client_id: igdbClientId,
      client_secret: igdbClientSecret,
      grant_type: 'client_credentials',
    }),
  });

  const tokenData = await tokenResponse.json();

  if (!tokenResponse.ok) {
    throw new Error(tokenData.message || 'Unable to authenticate with Twitch for IGDB access.');
  }

  igdbAccessToken = tokenData.access_token;
  igdbTokenExpiresAt = Date.now() + ((tokenData.expires_in || 0) * 1000);

  return igdbAccessToken;
};

const getIgdbAccessToken = async ({ forceRefresh = false } = {}) => {
  const hasFreshToken =
    igdbAccessToken &&
    igdbTokenExpiresAt !== Number.POSITIVE_INFINITY &&
    Date.now() < igdbTokenExpiresAt - igdbTokenRefreshBufferMs;

  if (!forceRefresh && (hasFreshToken || igdbTokenExpiresAt === Number.POSITIVE_INFINITY)) {
    return igdbAccessToken;
  }

  if (!forceRefresh && igdbAccessToken && !igdbClientId && !igdbClientSecret) {
    return igdbAccessToken;
  }

  return fetchNewIgdbAccessToken();
};

const performIgdbGamesSearch = async (query, { retryOnUnauthorized = true } = {}) => {
  const accessToken = await getIgdbAccessToken();
  const requestBody = [
    `search "${escapeIgdbSearchQuery(query)}";`,
    'fields name,summary,first_release_date,platforms.name,genres.name,cover.url,cover.image_id;',
    'where version_parent = null;',
    `limit ${igdbSearchResultLimit};`,
  ].join(' ');

  const response = await fetch(`${igdbBaseUrl}/games`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Client-ID': igdbClientId,
      Authorization: `Bearer ${accessToken}`,
    },
    body: requestBody,
  });

  if (response.status === 401 && retryOnUnauthorized && igdbClientId && igdbClientSecret) {
    await getIgdbAccessToken({ forceRefresh: true });
    return performIgdbGamesSearch(query, { retryOnUnauthorized: false });
  }

  const responseText = await response.text();

  if (!response.ok) {
    throw new Error(responseText || 'Unable to fetch games from IGDB.');
  }

  return responseText ? JSON.parse(responseText) : [];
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

app.get('/api/backlog', authenticateToken, async (req, res) => {
  try {
    const backlogResult = await pool.query(
      `
        SELECT
          lg.id AS library_game_id,
          lg.game_id,
          lg.status,
          g.game_name,
          g.game_platforms,
          g.game_genre,
          g.game_summary,
          EXTRACT(YEAR FROM g.game_initial_release_date)::INTEGER AS release_year
        FROM game_library gl
        LEFT JOIN library_game lg
          ON lg.library_id = gl.library_id
        LEFT JOIN game g
          ON g.game_id = lg.game_id
        WHERE gl.user_id = $1
          AND lg.id IS NOT NULL
        ORDER BY g.game_name ASC, lg.id ASC
      `,
      [req.user.userId],
    );

    return res.status(200).json({
      games: backlogResult.rows.map(buildLibraryGameResponse),
    });
  } catch (error) {
    console.error('Backlog fetch error:', error.message);

    return res.status(500).json({
      message: 'Something went wrong while loading the game library.',
    });
  }
});

app.post('/api/backlog', authenticateToken, async (req, res) => {
  const {
    title,
    summary = '',
    releaseYear = null,
    platforms = [],
    genres = [],
    status = 'Not Yet Started',
  } = req.body;

  const validationError = validateBacklogGameInput({
    title,
    status,
    platforms,
    genres,
    releaseYear,
  });

  if (validationError) {
    return res.status(400).json({
      message: validationError,
    });
  }

  const normalizedPlatforms = normalizeGameList(platforms);
  const normalizedGenres = normalizeGameList(genres);
  const normalizedReleaseDate = getReleaseDateFromYear(releaseYear);
  const normalizedSummary = typeof summary === 'string' && summary.trim()
    ? summary.trim()
    : null;
  let client;

  try {
    client = await pool.connect();
    await client.query('BEGIN');

    const libraryId = await getOrCreateUserLibrary(client, req.user.userId);
    const existingGameResult = await client.query(
      `
        SELECT game_id
        FROM game
        WHERE game_name = $1
          AND game_platforms = $2::text[]
          AND game_genre = $3::text[]
          AND game_initial_release_date IS NOT DISTINCT FROM $4::date
          AND game_summary IS NOT DISTINCT FROM $5
        LIMIT 1
      `,
      [
        title.trim(),
        normalizedPlatforms,
        normalizedGenres,
        normalizedReleaseDate,
        normalizedSummary,
      ],
    );

    const gameId = existingGameResult.rows[0]?.game_id
      || (
        await client.query(
          `
            INSERT INTO game (
              game_name,
              game_platforms,
              game_initial_release_date,
              game_genre,
              game_summary
            )
            VALUES ($1, $2::text[], $3::date, $4::text[], $5)
            RETURNING game_id
          `,
          [
            title.trim(),
            normalizedPlatforms,
            normalizedReleaseDate,
            normalizedGenres,
            normalizedSummary,
          ],
        )
      ).rows[0].game_id;

    const createdLibraryGameResult = await client.query(
      `
        INSERT INTO library_game (library_id, game_id, status)
        VALUES ($1, $2, $3)
        ON CONFLICT (library_id, game_id) DO NOTHING
        RETURNING id
      `,
      [libraryId, gameId, status],
    );

    if (createdLibraryGameResult.rows.length === 0) {
      await client.query('ROLLBACK');

      return res.status(409).json({
        message: 'This game is already in your library.',
      });
    }

    const savedGameResult = await client.query(
      `
        SELECT
          lg.id AS library_game_id,
          lg.game_id,
          lg.status,
          g.game_name,
          g.game_platforms,
          g.game_genre,
          g.game_summary,
          EXTRACT(YEAR FROM g.game_initial_release_date)::INTEGER AS release_year
        FROM library_game lg
        INNER JOIN game g
          ON g.game_id = lg.game_id
        WHERE lg.id = $1
      `,
      [createdLibraryGameResult.rows[0].id],
    );

    await client.query('COMMIT');

    return res.status(201).json({
      message: 'Game added to your library.',
      game: buildLibraryGameResponse(savedGameResult.rows[0]),
    });
  } catch (error) {
    if (client) {
      await client.query('ROLLBACK');
    }

    console.error('Backlog create error:', error.message);

    return res.status(500).json({
      message: 'Something went wrong while adding the game to the library.',
    });
  } finally {
    if (client) {
      client.release();
    }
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

app.get('/api/games/search', async (req, res) => {
  const searchQuery = req.query.query?.trim() || '';

  if (!searchQuery) {
    return res.status(200).json({
      results: [],
    });
  }

  if (!igdbClientId || (!igdbClientSecret && !igdbAccessToken)) {
    return res.status(500).json({
      message: 'IGDB search is not configured on the server.',
    });
  }

  try {
    const games = await performIgdbGamesSearch(searchQuery);

    return res.status(200).json({
      results: games.map(normalizeIgdbGame),
    });
  } catch (error) {
    console.error('IGDB search error:', error.message);

    const isRateLimitError = error.message.includes('Too Many Requests');

    return res.status(isRateLimitError ? 429 : 500).json({
      message: isRateLimitError
        ? 'Search is temporarily busy. Please wait a moment and try again.'
        : 'Unable to search for games right now.',
    });
  }
});

// Start Server
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
