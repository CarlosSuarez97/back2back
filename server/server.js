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
const platformIconSize = 't_thumb';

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

const validateProfileInput = ({
  firstName,
  lastName,
  email,
  password = '',
  confirmPassword = '',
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

  if ((password || confirmPassword) && password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }

  if (password !== confirmPassword) {
    return 'Passwords do not match.';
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

const getIgdbImageUrl = (image, size = platformIconSize) => {
  if (!image) {
    return null;
  }

  if (image.image_id) {
    return `https://images.igdb.com/igdb/image/upload/${size}/${image.image_id}.png`;
  }

  if (typeof image.url === 'string' && image.url.trim()) {
    return image.url.startsWith('//') ? `https:${image.url}` : image.url;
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
  platformDetails: Array.isArray(game.platforms)
    ? game.platforms
        .map((platform) => ({
          name: platform?.name,
          iconUrl: getIgdbImageUrl(platform?.platform_logo),
        }))
        .filter((platform) => platform.name)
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
      .map((item) => {
        if (typeof item === 'string') {
          return item.trim();
        }

        if (typeof item?.name === 'string') {
          return item.name.trim();
        }

        return '';
      })
      .filter(Boolean),
  )];
};

const normalizePlatformDetails = (platforms) => {
  if (!Array.isArray(platforms)) {
    return [];
  }

  return platforms
    .map((platform) => {
      if (typeof platform === 'string') {
        return {
          name: platform.trim(),
          iconUrl: null,
        };
      }

      return {
        name: typeof platform?.name === 'string' ? platform.name.trim() : '',
        iconUrl: typeof platform?.iconUrl === 'string' && platform.iconUrl.trim()
          ? platform.iconUrl.trim()
          : null,
      };
    })
    .filter((platform) => platform.name);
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
  selectedPlatform,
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

  if (selectedPlatform !== undefined && typeof selectedPlatform !== 'string') {
    return 'Selected platform must be a valid option.';
  }

  if (selectedPlatform?.trim()) {
    const normalizedPlatforms = normalizeGameList(platforms);

    if (normalizedPlatforms.length > 0 && !normalizedPlatforms.includes(selectedPlatform.trim())) {
      return 'Selected platform must match one of the available platforms.';
    }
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

const ensureLibraryDisplayColumns = async () => {
  await pool.query(`
    ALTER TABLE userInfo
    ADD COLUMN IF NOT EXISTS user_joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  `);

  await pool.query(`
    ALTER TABLE game
    ADD COLUMN IF NOT EXISTS game_cover_url TEXT
  `);

  await pool.query(`
    ALTER TABLE game
    ADD COLUMN IF NOT EXISTS game_platform_icons JSONB NOT NULL DEFAULT '[]'::jsonb
  `);

  await pool.query(`
    ALTER TABLE library_game
    ADD COLUMN IF NOT EXISTS selected_platform TEXT
  `);

  await pool.query(`
    ALTER TABLE library_game
    ADD COLUMN IF NOT EXISTS added_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  `);
};

const buildLibraryGameResponse = (game) => ({
  libraryGameId: game.library_game_id,
  gameId: game.game_id,
  title: game.game_name,
  status: game.status,
  selectedPlatform: game.selected_platform || '',
  summary: game.game_summary || 'No summary available yet.',
  releaseYear: game.release_year ?? null,
  platforms: Array.isArray(game.game_platforms) ? game.game_platforms : [],
  platformDetails: Array.isArray(game.game_platform_icons) ? game.game_platform_icons : [],
  genres: Array.isArray(game.game_genre) ? game.game_genre : [],
  coverUrl: game.game_cover_url || null,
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
    'fields name,summary,first_release_date,platforms.name,platforms.platform_logo.url,platforms.platform_logo.image_id,genres.name,cover.url,cover.image_id;',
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

const findBestIgdbDisplayMatch = async ({ title, releaseYear }) => {
  if (!title || !igdbClientId || (!igdbClientSecret && !igdbAccessToken)) {
    return null;
  }

  const games = await performIgdbGamesSearch(title);
  const normalizedGames = games.map(normalizeIgdbGame);
  const normalizedTitle = title.trim().toLowerCase();

  return normalizedGames.find((game) =>
    game.title.toLowerCase() === normalizedTitle && game.releaseYear === releaseYear
  )
    || normalizedGames.find((game) => game.title.toLowerCase() === normalizedTitle)
    || normalizedGames[0]
    || null;
};

const enrichLibraryGameDisplayData = async (game) => {
  const hasCoverArt = Boolean(game.game_cover_url);
  const hasPlatformIcons =
    Array.isArray(game.game_platform_icons) && game.game_platform_icons.length > 0;

  if (hasCoverArt && hasPlatformIcons) {
    return game;
  }

  try {
    const igdbGame = await findBestIgdbDisplayMatch({
      title: game.game_name,
      releaseYear: game.release_year,
    });

    if (!igdbGame?.coverUrl && (!igdbGame?.platformDetails || igdbGame.platformDetails.length === 0)) {
      return game;
    }

    const updatedGameResult = await pool.query(
      `
        UPDATE game
        SET
          game_cover_url = COALESCE(game_cover_url, $2),
          game_platform_icons = CASE
            WHEN jsonb_array_length(game_platform_icons) = 0 THEN $3::jsonb
            ELSE game_platform_icons
          END
        WHERE game_id = $1
        RETURNING game_cover_url, game_platform_icons
      `,
      [
        game.game_id,
        igdbGame.coverUrl,
        JSON.stringify(igdbGame.platformDetails || []),
      ],
    );

    return {
      ...game,
      game_cover_url: updatedGameResult.rows[0]?.game_cover_url || game.game_cover_url,
      game_platform_icons:
        updatedGameResult.rows[0]?.game_platform_icons || game.game_platform_icons,
    };
  } catch (error) {
    console.error('Library display enrichment error:', error.message);
    return game;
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

app.get('/api/auth/session', authenticateToken, async (req, res) => {
  try {
    const userResult = await pool.query(
      `
        SELECT user_id, user_first_name, user_last_name, user_email
        FROM userInfo
        WHERE user_id = $1
      `,
      [req.user.userId],
    );

    const user = userResult.rows[0];

    if (!user) {
      return res.status(404).json({
        message: 'User session was not found.',
      });
    }

    return res.status(200).json({
      user: buildSafeUser(user),
    });
  } catch (error) {
    console.error('Session validation error:', error.message);

    return res.status(500).json({
      message: 'Something went wrong while validating your session.',
    });
  }
});

app.get('/api/profile', authenticateToken, async (req, res) => {
  try {
    const profileResult = await pool.query(
      `
        SELECT
          u.user_id,
          u.user_first_name,
          u.user_last_name,
          u.user_email,
          u.user_joined_at,
          MAX(lg.added_at) AS last_game_added_at
        FROM userInfo u
        LEFT JOIN game_library gl
          ON gl.user_id = u.user_id
        LEFT JOIN library_game lg
          ON lg.library_id = gl.library_id
        WHERE u.user_id = $1
        GROUP BY
          u.user_id,
          u.user_first_name,
          u.user_last_name,
          u.user_email,
          u.user_joined_at
      `,
      [req.user.userId],
    );

    const profile = profileResult.rows[0];

    if (!profile) {
      return res.status(404).json({
        message: 'Profile was not found.',
      });
    }

    return res.status(200).json({
      profile: {
        userId: profile.user_id,
        firstName: profile.user_first_name,
        lastName: profile.user_last_name,
        email: profile.user_email,
        joinedAt: profile.user_joined_at,
        lastGameAddedAt: profile.last_game_added_at,
      },
    });
  } catch (error) {
    console.error('Profile fetch error:', error.message);

    return res.status(500).json({
      message: 'Something went wrong while loading your profile.',
    });
  }
});

app.patch('/api/profile', authenticateToken, async (req, res) => {
  const {
    firstName,
    lastName,
    email,
    password = '',
    confirmPassword = '',
  } = req.body;

  const validationError = validateProfileInput({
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

  const normalizedEmail = normalizeEmail(email);

  try {
    const existingUserResult = await pool.query(
      `
        SELECT user_id
        FROM userInfo
        WHERE user_email = $1
          AND user_id <> $2
      `,
      [normalizedEmail, req.user.userId],
    );

    if (existingUserResult.rows.length > 0) {
      return res.status(409).json({
        message: 'An account with that email already exists.',
      });
    }

    const nextPasswordHash = password
      ? await bcrypt.hash(password, saltRounds)
      : null;
    const updatedUserResult = await pool.query(
      `
        UPDATE userInfo
        SET
          user_first_name = $2,
          user_last_name = $3,
          user_email = $4,
          user_password = COALESCE($5::text, user_password)
        WHERE user_id = $1
        RETURNING user_id, user_first_name, user_last_name, user_email
      `,
      [
        req.user.userId,
        firstName.trim(),
        lastName.trim(),
        normalizedEmail,
        nextPasswordHash,
      ],
    );

    const updatedUser = updatedUserResult.rows[0];
    const token = createAuthToken(updatedUser);

    return res.status(200).json({
      message: 'Profile updated.',
      token,
      user: buildSafeUser(updatedUser),
    });
  } catch (error) {
    console.error('Profile update error:', error.message);

    return res.status(500).json({
      message: 'Something went wrong while updating your profile.',
    });
  }
});

app.delete('/api/profile', authenticateToken, async (req, res) => {
  const { password } = req.body;

  if (!password) {
    return res.status(400).json({
      message: 'Password is required.',
    });
  }

  try {
    const userResult = await pool.query(
      `
        SELECT user_id, user_password
        FROM userInfo
        WHERE user_id = $1
      `,
      [req.user.userId],
    );

    const user = userResult.rows[0];

    if (!user) {
      return res.status(404).json({
        message: 'Profile was not found.',
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.user_password);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: 'Password is incorrect.',
      });
    }

    await pool.query(
      `
        DELETE FROM userInfo
        WHERE user_id = $1
      `,
      [req.user.userId],
    );

    return res.status(200).json({
      message: 'Profile deleted.',
    });
  } catch (error) {
    console.error('Profile delete error:', error.message);

    return res.status(500).json({
      message: 'Something went wrong while deleting your profile.',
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
          lg.selected_platform,
          g.game_name,
          g.game_platforms,
          g.game_platform_icons,
          g.game_genre,
          g.game_cover_url,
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

    const enrichedGames = await Promise.all(
      backlogResult.rows.map(enrichLibraryGameDisplayData),
    );

    return res.status(200).json({
      games: enrichedGames.map(buildLibraryGameResponse),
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
    selectedPlatform = '',
    genres = [],
    coverUrl = '',
    status = 'Not Yet Started',
  } = req.body;

  const validationError = validateBacklogGameInput({
    title,
    status,
    platforms,
    selectedPlatform,
    genres,
    releaseYear,
  });

  if (validationError) {
    return res.status(400).json({
      message: validationError,
    });
  }

  const normalizedPlatforms = normalizeGameList(platforms);
  const normalizedPlatformDetails = normalizePlatformDetails(platforms);
  const normalizedSelectedPlatform = selectedPlatform.trim();
  const normalizedGenres = normalizeGameList(genres);
  const normalizedReleaseDate = getReleaseDateFromYear(releaseYear);
  const normalizedSummary = typeof summary === 'string' && summary.trim()
    ? summary.trim()
    : null;
  const normalizedCoverUrl = typeof coverUrl === 'string' && coverUrl.trim()
    ? coverUrl.trim()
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
          AND game_cover_url IS NOT DISTINCT FROM $6
        LIMIT 1
      `,
      [
        title.trim(),
        normalizedPlatforms,
        normalizedGenres,
        normalizedReleaseDate,
        normalizedSummary,
        normalizedCoverUrl,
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
              game_summary,
              game_cover_url,
              game_platform_icons
            )
            VALUES ($1, $2::text[], $3::date, $4::text[], $5, $6, $7::jsonb)
            RETURNING game_id
          `,
          [
            title.trim(),
            normalizedPlatforms,
            normalizedReleaseDate,
            normalizedGenres,
            normalizedSummary,
            normalizedCoverUrl,
            JSON.stringify(normalizedPlatformDetails),
          ],
        )
      ).rows[0].game_id;

    const createdLibraryGameResult = await client.query(
      `
        INSERT INTO library_game (library_id, game_id, status, selected_platform)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (library_id, game_id) DO NOTHING
        RETURNING id
      `,
      [libraryId, gameId, status, normalizedSelectedPlatform || normalizedPlatforms[0] || null],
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
          lg.selected_platform,
          g.game_name,
          g.game_platforms,
          g.game_platform_icons,
          g.game_genre,
          g.game_cover_url,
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

app.patch('/api/backlog/:libraryGameId', authenticateToken, async (req, res) => {
  const libraryGameId = Number.parseInt(req.params.libraryGameId, 10);
  const {
    selectedPlatform = '',
    status = 'Not Yet Started',
  } = req.body;

  if (!Number.isInteger(libraryGameId)) {
    return res.status(400).json({
      message: 'Library game id is invalid.',
    });
  }

  if (!allowedBacklogStatuses.includes(status)) {
    return res.status(400).json({
      message: 'Game status is invalid.',
    });
  }

  if (typeof selectedPlatform !== 'string' || !selectedPlatform.trim()) {
    return res.status(400).json({
      message: 'Selected platform is required.',
    });
  }

  try {
    const updatedGameResult = await pool.query(
      `
        WITH user_library AS (
          SELECT library_id
          FROM game_library
          WHERE user_id = $1
        ),
        target_game AS (
          SELECT
            lg.id,
            lg.game_id,
            g.game_platforms
          FROM library_game lg
          INNER JOIN user_library ul
            ON ul.library_id = lg.library_id
          INNER JOIN game g
            ON g.game_id = lg.game_id
          WHERE lg.id = $2
        ),
        updated_game AS (
          UPDATE library_game lg
          SET
            status = $3,
            selected_platform = $4
          FROM target_game tg
          WHERE lg.id = tg.id
            AND $4 = ANY(tg.game_platforms)
          RETURNING lg.id, lg.game_id, lg.status, lg.selected_platform
        )
        SELECT
          ug.id AS library_game_id,
          ug.game_id,
          ug.status,
          ug.selected_platform,
          g.game_name,
          g.game_platforms,
          g.game_platform_icons,
          g.game_genre,
          g.game_cover_url,
          g.game_summary,
          EXTRACT(YEAR FROM g.game_initial_release_date)::INTEGER AS release_year
        FROM updated_game ug
        INNER JOIN game g
          ON g.game_id = ug.game_id
      `,
      [
        req.user.userId,
        libraryGameId,
        status,
        selectedPlatform.trim(),
      ],
    );

    if (updatedGameResult.rows.length === 0) {
      return res.status(404).json({
        message: 'Game was not found in your library.',
      });
    }

    return res.status(200).json({
      message: 'Game updated.',
      game: buildLibraryGameResponse(updatedGameResult.rows[0]),
    });
  } catch (error) {
    console.error('Backlog update error:', error.message);

    return res.status(500).json({
      message: 'Something went wrong while updating the game.',
    });
  }
});

app.delete('/api/backlog/:libraryGameId', authenticateToken, async (req, res) => {
  const libraryGameId = Number.parseInt(req.params.libraryGameId, 10);

  if (!Number.isInteger(libraryGameId)) {
    return res.status(400).json({
      message: 'Library game id is invalid.',
    });
  }

  try {
    const deletedGameResult = await pool.query(
      `
        DELETE FROM library_game lg
        USING game_library gl
        WHERE lg.library_id = gl.library_id
          AND gl.user_id = $1
          AND lg.id = $2
        RETURNING lg.id
      `,
      [req.user.userId, libraryGameId],
    );

    if (deletedGameResult.rows.length === 0) {
      return res.status(404).json({
        message: 'Game was not found in your library.',
      });
    }

    return res.status(200).json({
      message: 'Game deleted from your library.',
    });
  } catch (error) {
    console.error('Backlog delete error:', error.message);

    return res.status(500).json({
      message: 'Something went wrong while deleting the game.',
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
            lg.selected_platform,
            g.game_name,
            g.game_platforms,
            g.game_genre,
            g.game_cover_url
          FROM library_game lg
          INNER JOIN user_library ul
            ON ul.library_id = lg.library_id
          INNER JOIN game g
            ON g.game_id = lg.game_id
        ),
        platform_counts AS (
          SELECT
            selected_platform AS platform_name,
            COUNT(*)::INTEGER AS usage_count
          FROM library_games
          WHERE selected_platform IS NOT NULL
            AND TRIM(selected_platform) <> ''
          GROUP BY selected_platform
        ),
        top_platform_count AS (
          SELECT MAX(usage_count) AS usage_count
          FROM platform_counts
        ),
        most_used_platforms AS (
          SELECT COALESCE(
            json_agg(
              json_build_object(
                'platformName', platform_counts.platform_name,
                'gameCount', platform_counts.usage_count
              )
              ORDER BY platform_counts.platform_name ASC
            ),
            '[]'::json
          ) AS most_used_platforms
          FROM platform_counts
          INNER JOIN top_platform_count
            ON platform_counts.usage_count = top_platform_count.usage_count
        ),
        genre_counts AS (
          SELECT
            genre_name,
            COUNT(*)::INTEGER AS usage_count
          FROM library_games lg
          CROSS JOIN LATERAL unnest(lg.game_genre) AS genre_name
          GROUP BY genre_name
        ),
        top_genre_count AS (
          SELECT MAX(usage_count) AS usage_count
          FROM genre_counts
        ),
        most_preferred_genres AS (
          SELECT COALESCE(
            json_agg(
              json_build_object(
                'genreName', genre_counts.genre_name,
                'gameCount', genre_counts.usage_count
              )
              ORDER BY genre_counts.genre_name ASC
            ),
            '[]'::json
          ) AS most_preferred_genres
          FROM genre_counts
          INNER JOIN top_genre_count
            ON genre_counts.usage_count = top_genre_count.usage_count
        ),
        recent_games AS (
          SELECT COALESCE(
            json_agg(
              json_build_object(
                'libraryGameId', recent_game.id,
                'gameName', recent_game.game_name,
                'selectedPlatform', recent_game.selected_platform,
                'coverUrl', recent_game.game_cover_url
              )
              ORDER BY recent_game.id DESC
            ),
            '[]'::json
          ) AS recent_games
          FROM (
            SELECT
              id,
              game_name,
              selected_platform,
              game_cover_url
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
          (
            SELECT platform_name
            FROM platform_counts
            ORDER BY usage_count DESC, platform_name ASC
            LIMIT 1
          ) AS most_used_platform,
          (SELECT most_used_platforms FROM most_used_platforms) AS most_used_platforms,
          (
            SELECT genre_name
            FROM genre_counts
            ORDER BY usage_count DESC, genre_name ASC
            LIMIT 1
          ) AS most_preferred_genre,
          (SELECT most_preferred_genres FROM most_preferred_genres) AS most_preferred_genres,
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
      mostUsedPlatforms: stats?.most_used_platforms ?? [],
      mostPreferredGenre: stats?.most_preferred_genre ?? null,
      mostPreferredGenres: stats?.most_preferred_genres ?? [],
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
ensureLibraryDisplayColumns()
  .then(() => {
    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  })
  .catch((error) => {
    console.error('Database setup error:', error.message);
    process.exit(1);
  });
