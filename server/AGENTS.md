# AGENTS.md — Back2Back Backend Agent

## Project Context

Back2Back is a backlog management application for gamers with large game catalogues.

The backend is responsible for:

- Handling user authentication.
- Managing user sessions with JSON Web Tokens.
- Connecting to the PostgreSQL database.
- Managing game backlog records.
- Acting as the secure middle layer between the front-end and Twitch's IGDB API.
- Keeping sensitive credentials away from the browser.

This AGENTS.md file applies specifically to the backend side of the Back2Back project.

---

## Backend Stack

The backend must use:

- Node.js
- Express.js
- PostgreSQL
- `pg` for database connection
- `cors` for Cross-Origin Resource Sharing
- `jsonwebtoken` for JSON Web Tokens
- `bcrypt` or `bcryptjs` for password hashing

Use modern JavaScript ES6 syntax.

---

## Main Server Rule

Keep the backend code inside a single `server.js` file.

Do not split the backend into multiple route files, controller files, service files, middleware files, or configuration files unless the user specifically requests a more advanced structure later.

The goal is to keep the backend simple and easy to understand.

Inside `server.js`, organize the code with clear section comments, such as:

```js
// Imports
// Environment Variables
// Express App Setup
// Middleware
// PostgreSQL Connection
// Helper Functions
// Authentication Middleware
// Auth Routes
// Backlog Routes
// IGDB API Routes
// Server Listener
```

Even though everything stays in one file, the code should still be organized, readable, and easy to maintain.

---

## General Coding Rules

Always follow these rules:

- Use ES6 syntax.
- Use `camelCase` for variables and function names.
- Use clear and descriptive names.
- Keep code as optimal as possible.
- Avoid unnecessary repetition.
- Avoid overly complicated abstractions.
- Keep logic readable for a beginner/intermediate developer.
- Remove unused imports, variables, functions, and comments.
- Use async/await for asynchronous code.
- Wrap async route logic in `try/catch` blocks.
- Return clear JSON responses from API routes.
- Keep HTTP status codes meaningful and consistent.

---

## Dependency Rules

Recommended backend dependencies:

```bash
npm install express pg cors jsonwebtoken bcrypt dotenv
```

If using `bcryptjs` instead of `bcrypt`, make sure the import and usage match that package.

Do not add unnecessary dependencies unless they solve a clear problem.

---

## Environment Variable Rules

Sensitive information must never be hardcoded directly in `server.js`.

Use environment variables for:

```txt
PORT
DATABASE_URL
JWT_SECRET
IGDB_CLIENT_ID
IGDB_CLIENT_SECRET
```

Optional PostgreSQL environment variables may also be used:

```txt
PGHOST
PGPORT
PGDATABASE
PGUSER
PGPASSWORD
```

Never commit real secrets, passwords, tokens, or API credentials to GitHub.

If a `.env` file is used, make sure `.env` is included in `.gitignore`.

---

## Express App Rules

When configuring Express:

- Use `express.json()` to parse JSON request bodies.
- Use `cors()` so the front-end can communicate with the backend.
- Keep CORS configuration simple during development.
- Use stricter CORS origins before deployment.
- Always validate request body data before using it.
- Never trust client-provided data without checking it first.

Example setup:

```js
const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());
```

If the project uses ES modules, use `import` syntax consistently instead.

---

## PostgreSQL Rules

Use PostgreSQL as the database manager.

Use the `pg` package to connect to the database.

Recommended setup:

```js
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
```

When writing database queries:

- Always use parameterized queries.
- Never concatenate user input into SQL strings.
- Use `$1`, `$2`, `$3`, etc. placeholders.
- Keep SQL queries readable.
- Return only the data the front-end needs.
- Avoid returning password hashes.
- Use `RETURNING` when inserting or updating records if the client needs the result.

Example:

```js
const result = await pool.query(
  'SELECT user_id, user_email FROM users WHERE user_email = $1',
  [userEmail]
);
```

Do not write unsafe SQL like this:

```js
const result = await pool.query(
  `SELECT * FROM users WHERE user_email = '${userEmail}'`
);
```

---

## Password Security Rules

Passwords must always be hashed before being stored in the database.

Use `bcrypt` or `bcryptjs`.

The salt rounds must never be greater than 10.

Use this value unless the user requests otherwise:

```js
const saltRounds = 10;
```

Rules:

- Never store plain-text passwords.
- Never return password hashes in API responses.
- Never log passwords.
- Never log password hashes.
- Never send passwords back to the client.
- When comparing passwords during login, use `bcrypt.compare()`.
- When registering users, use `bcrypt.hash()` before saving the password.

Example registration hashing:

```js
const saltRounds = 10;
const passwordHash = await bcrypt.hash(userPassword, saltRounds);
```

Example login comparison:

```js
const isPasswordValid = await bcrypt.compare(userPassword, user.user_password);

if (!isPasswordValid) {
  return res.status(401).json({ message: 'Invalid email or password.' });
}
```

---

## JSON Web Token Session Rules

Use JSON Web Tokens to handle sessions.

Use the `jsonwebtoken` package.

JWT rules:

- Store the JWT secret in `process.env.JWT_SECRET`.
- Never hardcode the JWT secret.
- Sign tokens only after successful login or registration.
- Include only safe user information in the token payload.
- Do not include passwords or password hashes in the token.
- Give tokens an expiration time.
- Verify tokens before allowing access to protected routes.

Recommended token payload:

```js
const tokenPayload = {
  userId: user.user_id,
  userEmail: user.user_email,
};
```

Recommended signing pattern:

```js
const token = jwt.sign(tokenPayload, process.env.JWT_SECRET, {
  expiresIn: '7d',
});
```

Recommended authentication middleware:

```js
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required.' });
  }

  try {
    const decodedUser = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decodedUser;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid or expired token.' });
  }
};
```

Protected routes should use `authenticateToken`.

---

## Authentication Route Rules

The backend should support user authentication routes such as:

```txt
POST /api/auth/register
POST /api/auth/login
GET /api/auth/me
```

Registration route rules:

- Validate first name, last name, email, and password.
- Check whether the email already exists.
- Hash the password with no more than 10 salt rounds.
- Insert the new user into PostgreSQL.
- Return safe user data and a JWT.

Login route rules:

- Validate email and password.
- Look up the user by email.
- Compare the submitted password with the stored password hash.
- Return safe user data and a JWT if login succeeds.
- Use generic error messages for invalid login attempts.

`/api/auth/me` route rules:

- Require JWT authentication.
- Return the currently authenticated user's safe profile data.
- Do not return password hashes.

---

## Database Naming Rules

Use consistent database naming.

JavaScript variables must use `camelCase`.

Database columns may use `snake_case` because that is common in PostgreSQL.

Example:

```js
const userEmail = req.body.userEmail;
```

Database column:

```sql
user_email
```

When returning data to the front-end, prefer clear camelCase response keys when possible.

Example:

```js
res.json({
  userId: user.user_id,
  userEmail: user.user_email,
});
```

---

## Backlog Feature Rules

The backend should support the main Back2Back backlog features.

Users should be able to:

- Add a game to their backlog.
- View all games in their backlog.
- View games by status.
- Update a game's status.
- Delete a game from their backlog.
- View backlog counts.

Recommended backlog statuses:

```txt
not_started
currently_playing
finished
```

Possible backlog routes:

```txt
GET /api/backlog
POST /api/backlog
PATCH /api/backlog/:backlogId
DELETE /api/backlog/:backlogId
GET /api/backlog/stats
```

All backlog routes should require JWT authentication.

Every backlog query must be scoped to the logged-in user.

Never allow a user to read, update, or delete another user's backlog records.

Example ownership pattern:

```js
const result = await pool.query(
  'SELECT * FROM backlog WHERE backlog_id = $1 AND user_id = $2',
  [backlogId, req.user.userId]
);
```

---

## Backlog Stats Rules

The backend should be able to return user-specific backlog statistics.

Stats should include:

- Total games.
- Currently playing games.
- Finished games.
- Not started games.

Suggested response format:

```js
res.json({
  totalGames: 25,
  currentlyPlaying: 3,
  finished: 12,
  notStarted: 10,
});
```

Use SQL aggregation when possible instead of fetching all rows and counting everything manually in JavaScript.

---

## IGDB API Rules

The backend must act as the middle layer between the front-end and Twitch's IGDB API.

Do not call the IGDB API directly from the browser.

Do not expose the Twitch client secret, IGDB client ID, or access token to the front-end.

Store these values in environment variables:

```txt
IGDB_CLIENT_ID
IGDB_CLIENT_SECRET
```

Whenever Codex writes or modifies functions related to IGDB API usage, Twitch authentication, game search, platforms, genres, release year, summaries, or metadata, Codex must investigate the current IGDB API documentation and follow it accordingly.

Official documentation to check:

```txt
https://api-docs.igdb.com/
https://dev.twitch.tv/docs/authentication/
```

---

## Twitch / IGDB Authentication Rules

IGDB uses Twitch OAuth authentication.

The backend should use Twitch's client credentials flow to request an app access token when needed.

Token request endpoint:

```txt
https://id.twitch.tv/oauth2/token
```

Required token request values:

```txt
client_id
client_secret
grant_type=client_credentials
```

IGDB API base URL:

```txt
https://api.igdb.com/v4
```

IGDB requests usually use the `POST` method.

IGDB request headers must include:

```txt
Client-ID: <IGDB_CLIENT_ID>
Authorization: Bearer <accessToken>
```

The request body should use the IGDB query syntax expected by the current IGDB API documentation.

---

## IGDB Token Handling Rules

When working with IGDB access tokens:

- Request the token from the backend only.
- Never send the token to the browser.
- Cache the token in memory when possible.
- Track token expiration when possible.
- Request a new token when the current one is missing or expired.
- If an IGDB request returns `401`, refresh the token and retry once.
- Keep the logic simple inside `server.js`.

Suggested in-memory variables:

```js
let igdbAccessToken = null;
let igdbTokenExpiresAt = null;
```

---

## IGDB Search Route Rules

The backend may expose a route such as:

```txt
GET /api/games/search?query=zelda
```

or:

```txt
POST /api/games/search
```

This route should:

- Receive a search query from the front-end.
- Validate that the query is not empty.
- Request matching games from IGDB.
- Return only the useful fields needed by the front-end.
- Avoid sending unnecessary raw API data to the client.
- Handle failed IGDB requests gracefully.

The returned data should include, when available:

- Game title.
- IGDB game ID.
- Cover image.
- Platforms.
- Release year.
- Genres.
- Brief summary.

Suggested response shape:

```js
res.json({
  games: [
    {
      igdbGameId: 1020,
      title: 'Example Game',
      releaseYear: 2024,
      platforms: ['PC', 'PlayStation 5'],
      genres: ['Adventure', 'RPG'],
      summary: 'Brief game summary...',
      coverUrl: 'https://...',
    },
  ],
});
```

---

## API Response Rules

All API responses should be JSON.

Success responses should be clear and predictable.

Error responses should use this general shape:

```js
res.status(400).json({
  message: 'Helpful error message here.',
});
```

Do not expose raw database errors, stack traces, secrets, tokens, or sensitive information in client-facing responses.

Server logs may include technical errors during development, but logs must never include:

- Plain-text passwords.
- Password hashes.
- JWT secrets.
- JWT tokens.
- IGDB client secrets.
- IGDB access tokens.

---

## Status Code Rules

Use appropriate HTTP status codes:

```txt
200 OK — successful fetch or update
201 Created — successful creation
400 Bad Request — missing or invalid input
401 Unauthorized — missing or invalid login credentials
403 Forbidden — valid login required or invalid token
404 Not Found — resource does not exist
409 Conflict — duplicate record, such as an existing email
500 Internal Server Error — unexpected server error
```

Keep status code usage consistent across routes.

---

## Input Validation Rules

Validate important inputs before using them.

For authentication:

- First name should not be empty.
- Last name should not be empty.
- Email should not be empty.
- Password should not be empty.
- Password should meet the app's minimum length requirement.

For backlog routes:

- Game title should not be empty.
- Game status must be one of the allowed statuses.
- IGDB game ID should be valid when provided.
- Backlog ID route parameters should be checked before use.

For search routes:

- Search query should not be empty.
- Search query should be trimmed.
- Very long queries should be rejected or limited.

Keep validation simple inside `server.js`.

---

## Security Rules

Always follow these security rules:

- Hash passwords before storing them.
- Use no more than 10 salt rounds for password hashing.
- Use JWTs for session handling.
- Store secrets in environment variables.
- Never expose secrets to the front-end.
- Use parameterized SQL queries.
- Protect user-specific routes with JWT middleware.
- Scope database queries to the authenticated user.
- Avoid detailed login error messages that reveal whether an email exists.
- Avoid logging sensitive values.
- Validate request bodies before using them.
- Return safe error messages to the client.

---

## CORS Rules

During local development, simple CORS is acceptable:

```js
app.use(cors());
```

Before deployment, prefer a stricter origin configuration.

Example:

```js
app.use(
  cors({
    origin: process.env.CLIENT_URL,
  })
);
```

Do not allow unknown production origins without a reason.

---

## Suggested server.js Structure

Keep all backend code in `server.js`, but organize it like this:

```js
// Imports
// Load Environment Variables
// Create Express App
// Middleware
// PostgreSQL Pool
// Constants
// Helper Functions
// JWT Middleware
// Auth Routes
// Backlog Routes
// IGDB Token Functions
// IGDB Routes
// Health Check Route
// Start Server
```

This keeps the backend simple without making the file chaotic.

---

## Health Check Route

Include a simple health check route when useful:

```txt
GET /api/health
```

Suggested response:

```js
res.json({
  message: 'Back2Back backend is running.',
});
```

---

## Do Not Do

Do not:

- Create multiple backend files unless the user asks.
- Store passwords in plain text.
- Use more than 10 salt rounds.
- Hardcode JWT secrets.
- Hardcode Twitch or IGDB credentials.
- Expose IGDB tokens to the front-end.
- Call IGDB directly from the browser.
- Concatenate user input into SQL strings.
- Return password hashes to the client.
- Log sensitive credentials.
- Let users access another user's backlog data.
- Add unnecessary dependencies.
- Build a complicated architecture before the user asks for it.

---

## Final Expectation

Every backend change should keep Back2Back:

- Simple
- Secure
- Organized inside `server.js`
- Beginner-friendly
- Easy to connect to the React front-end
- Safe with user passwords
- Safe with JWT sessions
- Safe with Twitch and IGDB credentials
- Correctly connected to PostgreSQL

The backend should support the core goal of Back2Back: helping users manage their game backlog while securely using IGDB data through the server.
