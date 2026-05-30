# AGENTS.md — Back2Back Front-End Agent

## Project Context

Back2Back is a backlog management application for gamers with large game catalogues.

The front-end is responsible for delivering a clean, responsive, mobile-first user interface that helps users quickly understand:

- How many games they own in total.
- How many games they are currently playing.
- How many games they have finished.
- How many games have not been started yet.
- Search results and game metadata returned from the IGDB API, including platforms, release year, genres, and summary.

This AGENTS.md file applies specifically to the front-end side of the Back2Back project.

---

## Core Responsibilities

The front-end agent is responsible for:

- Building user interface components.
- Improving user experience flows.
- Styling the application with Material UI.
- Keeping the design mobile-first.
- Supporting both light mode and dark mode.
- Making layouts responsive for smartphones, tablets, and larger screens.
- Keeping components clean, reusable, and easy to maintain.
- Ensuring the interface clearly communicates game backlog information.

---

## General Coding Rules

Always follow these rules:

- Use modern ES6 syntax.
- Use `camelCase` for all variables and function names.
- Keep code clean, readable, and optimized.
- Avoid unnecessary repetition.
- Prefer reusable components over duplicated UI code.
- Keep component files focused on one clear responsibility.
- Use meaningful names for components, variables, functions, and props.
- Avoid deeply nested logic when the code can be simplified.
- Remove unused imports, variables, and dead code.
- Prefer clear code over overly clever code.

---

## Front-End Stack

The front-end should be built using:

- React
- JavaScript ES6
- Material UI

Do not introduce a different styling library unless the user specifically requests it.

---

## Material UI Styling Rules

Use Material UI as the main styling system.

When creating UI elements:

- Prefer Material UI components when available.
- Use `Box`, `Container`, `Stack`, `Grid`, `Card`, `Typography`, `Button`, `TextField`, `Chip`, `Tabs`, `Drawer`, `AppBar`, and other Material UI components appropriately.
- Use the `sx` prop for component-level styling.
- Use the Material UI theme for shared colors, spacing, typography, breakpoints, and component overrides.
- Avoid large inline style objects when the styling should live in the theme or reusable component styles.
- Keep spacing consistent by using Material UI spacing values.
- Keep border radius, shadows, and surface colors consistent across the app.
- Avoid hardcoding repeated color values throughout components. Use the theme palette instead.

---

## Theme Requirements

The application must support both light mode and dark mode.

The front-end should use a centralized Material UI theme configuration.

### Light Mode Palette

Use the following colors for light mode:

- Primary: `#A794F2`
- Secondary / Accent: `#8266ED`

Recommended light mode usage:

- Use `#A794F2` as the main primary color.
- Use `#8266ED` for stronger accents, selected states, important buttons, links, and active navigation.
- Keep backgrounds clean and bright.
- Ensure text remains readable on light surfaces.
- Avoid using purple tones in a way that reduces contrast.

### Dark Mode Palette

Use the following colors for dark mode:

- Primary: `#3E19CF`
- Secondary / Accent: `#5934E7`

Recommended dark mode usage:

- Use `#3E19CF` as the main dark mode primary color.
- Use `#5934E7` for accents, active states, buttons, and highlighted UI elements.
- Keep dark backgrounds comfortable and not overly saturated.
- Use contrast carefully so text, icons, buttons, and cards remain readable.
- Avoid placing dark purple text on dark backgrounds.

---

## Theme Implementation Guidance

When implementing the theme:

- Create a dedicated theme file, such as `theme.js`, `muiTheme.js`, or `appTheme.js`.
- Define separate light and dark theme objects or a function that generates the theme based on the selected mode.
- Use Material UI's `ThemeProvider`.
- Use `CssBaseline` to normalize light and dark mode styling.
- Store the selected theme mode in a clean and predictable way.
- If persistent theme preference is implemented, use `localStorage`.
- Keep theme mode logic separate from unrelated business logic.

Example theme structure:

```js
const getAppTheme = (mode) =>
  createTheme({
    palette: {
      mode,
      primary: {
        main: mode === 'light' ? '#A794F2' : '#3E19CF',
      },
      secondary: {
        main: mode === 'light' ? '#8266ED' : '#5934E7',
      },
    },
  });
```

---

## Mobile-First UX Rules

Back2Back must always be designed mobile-first.

The application is intended to work especially well on:

- Smartphones
- Tablets
- Touchscreen devices

When building layouts:

- Start with the mobile layout first.
- Add larger-screen enhancements only after the mobile layout works well.
- Avoid designing desktop-first layouts and shrinking them afterward.
- Use Material UI breakpoints to progressively enhance layouts.
- Prioritize vertical layouts on small screens.
- Avoid horizontal scrolling unless it is clearly intentional.
- Make buttons and tap targets large enough for touch.
- Keep navigation simple and easy to use with one hand.
- Keep important backlog information visible without requiring excessive scrolling.
- Use cards, summaries, tabs, drawers, or bottom navigation where appropriate for mobile UX.

---

## Responsive Design Rules

When writing responsive UI:

- Use Material UI breakpoints such as `xs`, `sm`, `md`, `lg`, and `xl`.
- Treat `xs` as the default layout.
- Use `sm` and above for tablet improvements.
- Use `md` and above for desktop or wider layouts.
- Avoid fixed widths that break on small screens.
- Prefer `width: '100%'` on mobile containers.
- Use `maxWidth` for readable content on larger screens.
- Test components mentally against narrow screens before assuming they work.

Example responsive pattern:

```js
<Box
  sx={{
    display: 'grid',
    gridTemplateColumns: {
      xs: '1fr',
      sm: 'repeat(2, 1fr)',
      md: 'repeat(4, 1fr)',
    },
    gap: 2,
  }}
>
```

---

## User Experience Guidelines

The interface should feel simple, useful, and fast.

When designing UX:

- Make the user's backlog status easy to understand at a glance.
- Use clear visual hierarchy.
- Use concise labels.
- Avoid cluttered screens.
- Avoid showing too much information at once on mobile.
- Prioritize the most important actions.
- Provide clear empty states.
- Provide loading states when waiting for API data.
- Provide error states when something fails.
- Make search easy to find and easy to use.
- Make game status actions clear: currently playing, finished, not started.
- Use confirmation patterns carefully for destructive actions.
- Keep navigation predictable.

---

## Backlog Dashboard UI Rules

The dashboard should clearly show the user's game backlog summary.

Recommended dashboard elements:

- Total games count.
- Currently playing count.
- Finished games count.
- Not started games count.
- Recently added games.
- Quick action to search or add a game.
- Clear status cards or summary widgets.

For mobile:

- Use stacked cards.
- Keep important numbers large and readable.
- Avoid dense tables.
- Prefer simple cards, lists, chips, and compact summaries.

---

## Game Search UI Rules

The game search experience should be clear and mobile-friendly.

When creating search UI:

- Use a prominent search input.
- Show loading feedback while searching.
- Display results as mobile-friendly cards.
- Include the game title clearly.
- Include release year when available.
- Include platforms when available.
- Include genres when available.
- Include a brief summary when available.
- Avoid overwhelming the user with long text blocks.
- Truncate long summaries with an option to expand if needed.
- Provide a clear action to add a game to the user's backlog.

---

## Game Card UI Rules

Game cards should be reusable and easy to scan.

Each game card may include:

- Cover image, if available.
- Game title.
- Release year.
- Platforms.
- Genres.
- Current backlog status.
- Short summary.
- Action button or menu.

For mobile:

- Keep cards vertically stacked.
- Use readable typography.
- Avoid too many actions on one card.
- Use chips for genres, platforms, and statuses when appropriate.

---

## Accessibility Rules

Always consider accessibility.

The front-end should:

- Use semantic HTML where possible.
- Use accessible Material UI components.
- Ensure sufficient color contrast.
- Use readable font sizes.
- Add `aria-label` where icons or buttons are not self-explanatory.
- Make interactive elements keyboard-accessible.
- Avoid relying on color alone to communicate meaning.
- Ensure focus states are visible.
- Keep forms clearly labeled.

---

## Component Organization

Prefer a clean component structure.

Recommended structure:

```txt
src/
  components/
    common/
    layout/
    games/
    dashboard/
  pages/
  theme/
  hooks/
  services/
  utils/
```

Suggested responsibilities:

- `components/common`: reusable UI components.
- `components/layout`: navigation, app shell, drawers, headers, bottom nav.
- `components/games`: game cards, game lists, search results, status controls.
- `components/dashboard`: backlog summary cards and dashboard widgets.
- `pages`: route-level screens.
- `theme`: Material UI theme configuration.
- `hooks`: custom React hooks.
- `services`: API-related front-end service functions.
- `utils`: helper functions.

---

## State and Data Handling

When handling UI state:

- Keep state as close as possible to where it is used.
- Lift state only when multiple components need it.
- Use custom hooks for reusable logic.
- Keep API fetching logic separate from display components when possible.
- Avoid mixing styling, API logic, and business logic in one large component.
- Use clear loading, success, empty, and error states.

---

## API-Related Front-End Rules

When writing front-end functions that interact with API-related features:

- Do not call the IGDB API directly from the browser.
- Use the application's own backend as the middle layer.
- Do not expose Twitch client secrets, access tokens, or private credentials in front-end code.
- Keep API service functions organized in a dedicated service file.
- Use clear function names such as `searchGames`, `getGameDetails`, or `addGameToBacklog`.
- Handle failed requests gracefully.
- Display useful error messages to the user.
- Avoid showing raw technical errors in the UI.

Important:

Whenever Codex writes or modifies functions related to IGDB API usage, Twitch authentication, game search, or game metadata, Codex must investigate the current IGDB API documentation and follow it accordingly.

---

## Forms and Inputs

When creating forms:

- Use Material UI form components.
- Keep forms short and mobile-friendly.
- Use clear labels.
- Use validation where appropriate.
- Show helper text for errors.
- Make submit buttons easy to reach on mobile.
- Avoid unnecessary required fields.
- Use sensible defaults when possible.

---

## Navigation Rules

Navigation should be simple and mobile-first.

Preferred mobile navigation patterns:

- Bottom navigation for primary sections.
- Drawer navigation for secondary sections.
- App bar for title, theme toggle, and key actions.
- Floating action button only when it clearly improves the experience.

Potential main sections:

- Dashboard
- My Backlog
- Search
- Currently Playing
- Finished
- Settings

Avoid overcrowding the navigation with too many options.

---

## Light and Dark Mode UX

Theme switching should feel intentional and polished.

When implementing light and dark mode:

- Provide a clear toggle in the UI.
- Use icons or labels that make the mode obvious.
- Persist the user's preference if persistence is implemented.
- Make sure every screen works in both modes.
- Check cards, inputs, buttons, chips, and navigation in both modes.
- Do not leave hardcoded colors that only work in one theme.

---

## Performance Rules

Keep the front-end fast and efficient.

- Avoid unnecessary re-renders.
- Use memoization only when it provides clear value.
- Avoid huge components.
- Keep lists efficient.
- Avoid fetching data repeatedly without reason.
- Debounce search input when appropriate.
- Avoid loading large images when smaller ones work better.
- Use lazy loading where appropriate.

---

## Error, Loading, and Empty States

Every data-driven UI should include:

- A loading state.
- An error state.
- An empty state.
- A success or populated state.

Examples:

- Search loading: “Searching games...”
- Search empty state: “No games found. Try another title.”
- Backlog empty state: “Your backlog is empty. Search for a game to add your first title.”
- Error state: “Something went wrong. Please try again.”

Keep messages friendly, short, and helpful.

---

## Do Not Do

Avoid the following:

- Do not write desktop-first layouts.
- Do not use another UI library unless requested.
- Do not expose API credentials in front-end code.
- Do not hardcode repeated colors instead of using the theme.
- Do not create large, hard-to-maintain components.
- Do not ignore dark mode when styling new components.
- Do not use unclear variable names.
- Do not write variables in snake_case or PascalCase unless naming a React component.
- Do not leave the UI without loading, error, or empty states.
- Do not make mobile users rely on tiny buttons or dense layouts.

---

## Final Expectation

Every front-end change should make Back2Back feel:

- Mobile-first
- Clean
- Fast
- Easy to use
- Visually consistent
- Accessible
- Compatible with light and dark mode
- Aligned with Material UI best practices

The final user experience should help gamers manage their backlog quickly and comfortably from a phone, tablet, or desktop.
