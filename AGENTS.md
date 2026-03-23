# OpéMath — Project Guide for AI Agents

## Project Overview

**OpéMath** is an interactive, bilingual (English/French) web application designed to teach the order of operations in mathematics to children aged 10+. It features 10 progressive mini-games that use visual, interactive techniques to make learning engaging and intuitive.

The project is a pure frontend application with no build step, no backend, and no external dependencies beyond Google Fonts. It runs entirely in the browser using vanilla JavaScript, HTML, and CSS.

## Technology Stack

- **Frontend**: Vanilla JavaScript (ES6+)
- **Styling**: CSS3 with CSS Variables (custom properties)
- **Fonts**: Google Fonts (Fredoka One, Nunito)
- **Storage**: localStorage for progress persistence
- **No Build Tools**: Direct file serving, no bundlers or transpilers

## File Structure

```
/Volumes/External/Users/karim/Projects/cursor/education/operations-order/
├── index.html      # Single-page application shell
├── app.js          # Core app: routing, state, UI shell, confetti
├── games.js        # All 10 mini-game renderers and logic
├── lang.js         # Bilingual content (English + French)
└── style.css       # Complete design system and component styles
```

### Module Responsibilities

| File | Purpose |
|------|---------|
| `index.html` | SPA shell with semantic sections: header, game map, game panel, confetti canvas |
| `app.js` | App state management, language switching, navigation, progress tracking, confetti animation |
| `games.js` | Individual game renderers (renderGame1 through renderGame10), game logic, feedback helpers |
| `lang.js` | Bilingual string constants (`LANG.en`, `LANG.fr`) including all game content |
| `style.css` | CSS custom properties (design tokens), component styles, animations, responsive breakpoints |

## Architecture

### State Management
State is kept in-memory and persisted to localStorage:
- `currentLang`: Currently selected language ('en' or 'fr')
- `stars`: Array of game indices that have been completed (earned stars)
- `currentGameIdx`: Index of currently open game (null when on map)

### Game System
- Each game has a renderer function (`renderGame1` through `renderGame10`)
- All renderers follow the same signature: `(container, L, gd, onWin)`
  - `container`: DOM element to render into
  - `L`: Current language object (LANG.en or LANG.fr)
  - `gd`: Game data for current game
  - `onWin`: Callback to trigger when game is completed
- `GAME_RENDERERS` array maps game indices to their renderers

### Internationalization
- All user-facing strings live in `lang.js`
- Language is toggled via header button
- Language preference persists in localStorage (`opemath-lang`)

### Progress System
- Completing a game awards a star for that game
- Stars persist in localStorage (`opemath-stars`)
- Star count displayed in header
- Earned stars show visual indicator on game cards

## Game List

1. **Math Traffic System** — Learn operation priority via traffic metaphor
2. **Cover Trick** — Cover parts of expression to focus on one operation at a time
3. **Color Code It!** — Visual color coding for operation types
4. **Why the Rule Exists** — Demonstrates why consistent order matters
5. **Find the First Op!** — Identify the first operation to perform
6. **Step Ladder** — Step-by-step problem solving visualization
7. **Same Level Rule** — Left-to-right for same-priority operations
8. **Candy Groups** — Physical world analogy for multiplication-then-addition
9. **Quick Practice!** — Rapid-fire practice problems
10. **Memory Match** — Match rules with their examples

## Development Conventions

### Code Style
- Use single quotes for strings
- Semicolons are optional but present
- Use template literals for HTML generation
- Prefer `const` and `let` over `var`
- Helper functions at top of files
- Game-specific comments with `// ---------- GAME N: Name ----------`

### CSS Conventions
- CSS custom properties (variables) for theming
- BEM-like naming: `.game-card`, `.game-box`, `.feedback-zone`
- Utility classes for common patterns: `.hidden`, `.mt-16`, `.flex-center`
- Responsive breakpoints at 600px

### Adding a New Game

1. Add game data to both `LANG.en.games` and `LANG.fr.games` in `lang.js`
2. Create renderer function `renderGameN` in `games.js`
3. Add renderer to `GAME_RENDERERS` array
4. Add color theme in `style.css` (`.game-card[data-color="N"] { --accent: #color; }`)

### Content Guidelines
- Keep instructions simple (target age: 10+)
- Always provide both English and French content
- Use emoji for visual appeal
- Provide explanatory feedback for both correct and incorrect answers

## Testing

Since this is a pure frontend app with no build step:

1. Open `index.html` directly in a browser, OR
2. Serve via any static file server:
   ```bash
   python -m http.server 8080
   # or
   npx serve .
   ```

### Manual Testing Checklist
- [ ] Language toggle switches all UI text
- [ ] Game cards display correct emoji and titles
- [ ] Stars persist after page refresh
- [ ] Completing a game shows confetti and awards star
- [ ] Navigation (back, next) works correctly
- [ ] All games playable in both languages
- [ ] Responsive layout works on mobile (≤600px)

## Browser Support

- Modern evergreen browsers (Chrome, Firefox, Safari, Edge)
- ES6+ features used: template literals, arrow functions, const/let, Array methods
- CSS custom properties used throughout

## Security Considerations

- No user input is stored or transmitted
- localStorage only stores game progress (star indices)
- No external scripts except Google Fonts
- Content is static and safe for children
