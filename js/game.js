/**
 * js/game.js — Pure game logic module
 * No DOM access. All functions are pure or operate on the shared state object.
 */

// ── Win combinations (all 8 lines on a 3×3 board) ──────────────
export const WIN_COMBOS = [
  [0,1,2],[3,4,5],[6,7,8],  // rows
  [0,3,6],[1,4,7],[2,5,8],  // cols
  [0,4,8],[2,4,6]           // diagonals
];

// ── Central game state ──────────────────────────────────────────
export const state = {
  mode:        null,          // 'pvp' | 'ai-easy' | 'ai-medium' | 'ai-hard'
  board:       Array(9).fill(''),  // '' | 'X' | 'O'
  current:     'X',           // whose turn it is
  active:      false,          // false when game over or not started
  firstPlayer: 'X',           // who starts the current/next round
  p1Name:      'Player 1',
  p2Name:      'Player 2',
  scores: { p1: 0, p2: 0, draws: 0 },
  history:     [],             // string[] of round outcome messages
  roundCount:  0
};

// ── Pure: check for a winner ────────────────────────────────────
/**
 * Returns { symbol, combo } if a winner exists, otherwise null.
 * Does NOT mutate the board.
 * @param {string[]} board
 * @returns {{ symbol: string, combo: number[] } | null}
 */
export function checkWinner(board) {
  for (const combo of WIN_COMBOS) {
    const [a, b, c] = combo;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { symbol: board[a], combo };
    }
  }
  return null;
}

// ── Pure: check for a draw ──────────────────────────────────────
/**
 * Returns true only when the board is full and there is no winner.
 * @param {string[]} board
 * @returns {boolean}
 */
export function isDraw(board) {
  return !board.includes('') && checkWinner(board) === null;
}

// ── Pure: RPS outcome ───────────────────────────────────────────
/**
 * Determine the outcome of a Rock-Paper-Scissors round.
 * @param {'rock'|'paper'|'scissors'} p  player choice
 * @param {'rock'|'paper'|'scissors'} o  opponent choice
 * @returns {'win'|'lose'|'draw'}
 */
export function resolveRPS(p, o) {
  if (p === o) return 'draw';
  if (
    (p === 'rock'     && o === 'scissors') ||
    (p === 'paper'    && o === 'rock')     ||
    (p === 'scissors' && o === 'paper')
  ) return 'win';
  return 'lose';
}

// ── handleMove ──────────────────────────────────────────────────
/**
 * Attempt to place the current player's symbol at index idx.
 * Returns a MoveResult describing what happened.
 *
 * Guards:
 *  - game not active → placed: false
 *  - cell already filled → placed: false
 *  - AI mode and it's O's turn → placed: false (UI should block this)
 *
 * @param {number} idx  0–8
 * @returns {{ placed: boolean, winner: string|null, winCombo: number[]|null, draw: boolean, nextPlayer: string }}
 */
export function handleMove(idx) {
  const noop = { placed: false, winner: null, winCombo: null, draw: false, nextPlayer: state.current };

  if (!state.active)           return noop;
  if (state.board[idx] !== '') return noop;
  // In AI mode, human is always X — block O's turn from being triggered by a click
  if (state.mode !== 'pvp' && state.current === 'O') return noop;

  // Place the symbol
  state.board[idx] = state.current;

  // Check for win
  const winResult = checkWinner(state.board);
  if (winResult) {
    state.active = false;
    if (winResult.symbol === 'X') state.scores.p1++;
    else                          state.scores.p2++;
    return {
      placed:     true,
      winner:     winResult.symbol,
      winCombo:   winResult.combo,
      draw:       false,
      nextPlayer: winResult.symbol  // stays on winner for display
    };
  }

  // Check for draw
  if (isDraw(state.board)) {
    state.active = false;
    state.scores.draws++;
    return { placed: true, winner: null, winCombo: null, draw: true, nextPlayer: state.current };
  }

  // Switch player
  state.current = state.current === 'X' ? 'O' : 'X';
  return { placed: true, winner: null, winCombo: null, draw: false, nextPlayer: state.current };
}

// ── initGame ────────────────────────────────────────────────────
/**
 * Initialise a new game session with the given config.
 * @param {{ mode: string, p1Name: string, p2Name: string, firstPlayer: string }} config
 */
export function initGame(config) {
  state.mode        = config.mode;
  state.p1Name      = config.p1Name  || 'Player 1';
  state.p2Name      = config.p2Name  || 'Player 2';
  state.firstPlayer = config.firstPlayer || 'X';
  state.current     = state.firstPlayer;
  state.board       = Array(9).fill('');
  state.active      = true;
  state.roundCount++;
}

// ── newRound ────────────────────────────────────────────────────
/**
 * Reset the board for a new round, alternating the first player.
 * Scores are preserved.
 */
export function newRound() {
  state.firstPlayer = state.firstPlayer === 'X' ? 'O' : 'X';
  state.current     = state.firstPlayer;
  state.board       = Array(9).fill('');
  state.active      = true;
  state.roundCount++;
}

// ── resetScores ─────────────────────────────────────────────────
/**
 * Zero all score counters, clear history, and reset round counter.
 */
export function resetScores() {
  state.scores    = { p1: 0, p2: 0, draws: 0 };
  state.history   = [];
  state.roundCount = 0;
}
