# Tic-Tac-Toe Master 🎮

A fully-featured, browser-based Tic-Tac-Toe game with a retro-futuristic neon aesthetic. No build step required — just open `index.html`.

## Demo

![Game Demo](Recording%202026-04-02%20201426.gif)

## Features

- **Player vs Player** — two humans take turns on the same device
- **Player vs AI** — three difficulty levels:
  - 😄 Easy — random moves
  - ⚡ Medium — blocks your wins, takes its own when available
  - 💀 Hard — unbeatable Minimax algorithm
- **Rock-Paper-Scissors** turn decider before every game
- **Persistent scoreboard** — wins, draws, and losses saved via `localStorage`
- **Game history log** — timestamped round outcomes
- **Result modal** — animated overlay after each round
- **Dark / Light theme** toggle
- **Sound effects** — click, win, and draw audio
- **Responsive design** — works on mobile down to 320px wide

## Project Structure

```
tic-tac-toe/
├── index.html          # App shell — loads js/ui.js as an ES module
├── css/
│   └── style.css       # All styles (dark/light themes, animations)
├── js/
│   ├── game.js         # Pure game logic: state, handleMove, checkWinner, etc.
│   ├── ai.js           # Pure AI logic: getBestMove (Easy / Medium / Minimax)
│   └── ui.js           # DOM wiring, rendering, event listeners
├── .gitignore
└── README.md
```

## Setup

1. Clone or download the repository
2. Open `index.html` in any modern browser (Chrome, Firefox, Edge, Safari)
3. No server, no build step, no dependencies

```bash
git clone https://github.com/Srusti-26/tic-tac-toe.git
cd tic-tac-toe
# Open index.html in your browser
```

> **Note:** Because the JS files use ES modules (`import`/`export`), opening `index.html` directly via `file://` may be blocked by some browsers' CORS policy. If that happens, serve it with any static server:
> ```bash
> npx serve .
> # or
> python -m http.server 8080
> ```

## How to Play

1. Choose **Player vs Player** or **Player vs AI** from the menu
2. If AI mode, pick a difficulty
3. Play **Rock-Paper-Scissors** to decide who goes first
4. Click cells to place your symbol — first to get three in a row wins!
5. Use **New Round** to play again (scores carry over)
6. Use **Reset Scores** to start fresh
7. Use **Home** to return to the menu

## Architecture

The codebase is split into three ES modules with strict separation of concerns:

| Module | Responsibility |
|---|---|
| `js/game.js` | Pure game logic — no DOM access |
| `js/ai.js` | Pure AI logic — no DOM access |
| `js/ui.js` | All DOM wiring, rendering, and event handling |

Data flows one way: UI reads events → calls Game/AI functions → updates DOM.

## Future Improvements

- Online multiplayer via WebSockets
- Move timer per turn
- Animated board intro / confetti on win
- Keyboard navigation and full accessibility audit
- Progressive Web App (PWA) support for offline play
- Leaderboard with player names

## License

MIT — free to use, modify, and distribute.
