# AGENTS.md — Back2Back

## Project overview

Back2Back is a backlog-management application for gamers with large game libraries. The app helps users track:

- Total games in their catalogue
- Games currently being played
- Games already finished
- Games not yet started

The app uses Twitch's IGDB API to search for game titles and display game information such as:

- Available platforms
- Release year
- Genres
- Brief game summary

This file defines coding rules and project expectations for Codex when working anywhere in this repository.

---

## Global coding rules

### JavaScript style

- Always write JavaScript using modern ES6+ syntax.
- Prefer `const` by default and use `let` only when reassignment is required.
- Never use `var`.
- Use `import` / `export` syntax instead of CommonJS unless the existing project setup requires otherwise.
- Prefer arrow functions for callbacks and small utility functions.
- Use template literals instead of string concatenation when building readable strings.
- Use async/await for asynchronous code unless Promise chaining is clearly cleaner.

### Naming conventions

- All variable names must use `camelCase`.
- Function names must use `camelCase`.
- Object property names created inside the application should use `camelCase` unless mapping directly to an external API or database field.
- React component names, if React is used, must use `PascalCase`.
- Constants may use `UPPER_SNAKE_CASE` only when they represent fixed configuration values, environment variable keys, or enum-like values.

### Code quality

- Keep code as optimal, readable, and maintainable as possible.
- Avoid unnecessary repetition. Extract reusable logic into helper functions, hooks, services, or components when appropriate.
- Keep functions focused on one clear responsibility.
- Prefer early returns over deeply nested conditionals.
- Do not introduce large dependencies unless they clearly improve the project.
- Do not over-engineer simple features.
- Remove unused variables, imports, console logs, and dead code before finishing a task.
- Preserve existing project structure unless there is a clear reason to improve it.
- When refactoring, avoid changing behavior unless the requested task requires it.

---

## Front-end rules

### Mobile-first design

Back2Back is intended to be used primarily on mobile devices such as smartphones and tablets.

When writing front-end code:

- Always design mobile-first.
- Base styles should target small screens first.
- Add larger-screen styles progressively using responsive breakpoints.
- Prioritize touch-friendly layouts, spacing, and controls.
- Buttons, inputs, cards, navigation items, and status filters must be easy to tap on mobile.
- Avoid layouts that only work well on desktop.
- Avoid fixed widths that break on small screens.
- Use flexible layouts such as flexbox, grid, wrapping, and responsive spacing.
- Keep screens clean and focused; avoid overcrowding mobile views.

### UI expectations

- Game cards should be readable on small screens.
- Backlog status controls should be simple and obvious.
- Search results should be easy to scan.
- Loading, empty, and error states should always be handled.
- Prefer accessible text labels over icon-only controls unless the icon has an accessible label.
- Keep the user flow simple: search game, view game details, add to backlog, update status.

---

## IGDB API rules

### Documentation-first requirement

Before writing or modifying any function related to IGDB API usage, Codex must investigate the current official IGDB API documentation and Twitch Developer authentication documentation.

Codex must verify the following before implementing API-related logic:

- Current authentication requirements
- Required request headers
- Current base URL and endpoint paths
- Current request method expectations
- Query body syntax
- Rate limits
- Token expiration behavior
- CORS or browser-request restrictions
- Required fields for game search, platforms, genres, release dates, covers, and summaries

Do not guess IGDB API behavior. Confirm it from the official documentation before coding.

### Security rules for IGDB/Twitch credentials

- Never expose Twitch Client Secrets in front-end code.
- Never commit API credentials, access tokens, refresh tokens, or secrets to the repository.
- Store secrets in environment variables.
- Keep `.env` files out of version control.
- Provide safe placeholder values in `.env.example` when needed.
- Prefer calling IGDB through a backend service/proxy instead of directly from the browser.
- If an access token is cached, track its expiration and refresh it before or when it expires.

Recommended environment variable names:

```env
TWITCH_CLIENT_ID=your_twitch_client_id_here
TWITCH_CLIENT_SECRET=your_twitch_client_secret_here
IGDB_BASE_URL=https://api.igdb.com/v4
```

### API request structure

When implementing IGDB services:

- Centralize IGDB API logic in a dedicated service/module.
- Do not scatter raw IGDB requests across unrelated files.
- Build reusable functions for common IGDB operations such as searching games and fetching game details.
- Request only the fields the app needs.
- Normalize IGDB responses before sending them to the front end.
- Handle missing fields safely because some games may not include every platform, genre, release date, cover, or summary.
- Handle API errors gracefully and return clear error messages to the application.
- Add debouncing to game search inputs to avoid excessive API calls.
- Avoid duplicate API calls when cached or already-loaded data is available.

### Suggested game fields

When searching for or displaying games, verify the current IGDB field names in the documentation first. Commonly useful fields may include:

```txt
name
summary
first_release_date
platforms.name
genres.name
cover.url
```

Only use fields that are confirmed to work with the current IGDB API.

---

## Backlog domain rules

### Core statuses

Back2Back should consistently use clear backlog statuses. Suggested internal status values:

```js
const backlogStatuses = {
  notStarted: 'notStarted',
  playing: 'playing',
  finished: 'finished',
};
```

Use consistent naming across the front end, back end, and database if applicable.

### Game data separation

Keep external IGDB game data separate from user-specific backlog data.

IGDB data may describe the game itself:

- IGDB game ID
- Title
- Release year
- Platforms
- Genres
- Summary
- Cover image

User backlog data should describe the user's relationship to that game:

- Backlog status
- Date added
- Date started
- Date finished
- User notes
- User rating, if implemented later

Do not overwrite user backlog data when refreshing IGDB metadata.

---

## Error handling

- Always handle loading states, empty states, and error states.
- API failures should not crash the application.
- Show user-friendly messages in the UI.
- Log enough detail for debugging on the server side without exposing secrets.
- Validate user input before sending requests.
- Treat external API responses as unreliable and validate or normalize them before use.

---

## Performance expectations

- Keep API requests efficient.
- Debounce search queries.
- Avoid fetching unnecessary fields.
- Avoid rendering huge lists without pagination, limits, or lazy-loading.
- Memoize expensive calculations only when there is a measurable benefit.
- Keep components small enough to understand and maintain.
- Prefer simple, clear code over clever code.

---

## Accessibility expectations

- Use semantic HTML whenever possible.
- Use buttons for actions and links for navigation.
- Inputs must have labels.
- Interactive elements must be keyboard-accessible.
- Maintain readable contrast.
- Do not rely only on color to communicate backlog status.
- Provide alt text for game cover images when displayed.

---

## Git and documentation expectations

- Keep commits focused on one logical change when possible.
- Update documentation when setup steps, environment variables, or API behavior changes.
- If adding new scripts, document how to run them.
- If adding new environment variables, update `.env.example`.
- Do not commit generated files, build output, dependency folders, or local environment files.

---

## Final check before completing work

Before finishing any task, Codex should verify that:

- Code uses ES6+ syntax.
- Variable and function names use `camelCase`.
- Front-end changes are mobile-first.
- API-related code follows current IGDB/Twitch documentation.
- Secrets are not exposed.
- Loading, empty, and error states are handled where relevant.
- The code is clean, readable, and not unnecessarily complex.
- No unused imports, unused variables, or debug logs were left behind.
