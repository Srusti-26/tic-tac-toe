/**
 * js/ai.js — Pure AI logic module
 * No DOM access. Receives a board snapshot, returns a move index.
 */

import { WIN_COMBOS } from './game.js';

// ── Helpers ─────────────────────────────────────────────────────

/**
 * Return a random empty cell index, or null if board is full.
 * @param {string[]} board
 * @returns {number|null}
 */
function randomMove(board) {
  const empties = board.reduce((acc, v, i) => v === '' ? [...acc, i] : acc, []);
  if (empties.length === 0) return null;
  return empties[Math.floor(Math.random() * empties.length)];
}

/**
 * Return the index of a one-move winning cell for `sym`, or null.
 * Does NOT mutate the board permanently.
 * @param {string[]} board
 * @param {'X'|'O'} sym
 * @returns {number|null}
 */
function findWinningMove(board, sym) {
  for (let i = 0; i < 9; i++) {
    if (board[i] !== '') continue;
    board[i] = sym;
    const wins = WIN_COMBOS.some(([a,b,c]) =>
      board[a] && board[a] === board[b] && board[a] === board[c]
    );
    board[i] = '';
    if (wins) return i;
  }
  return null;
}

/**
 * Medium AI: win if possible → block player → random.
 * 40% chance of a random move to keep it beatable.
 * @param {string[]} board
 * @returns {number|null}
 */
function mediumMove(board) {
  if (Math.random() < 0.4) return randomMove(board);
  return findWinningMove(board, 'O') ?? findWinningMove(board, 'X') ?? randomMove(board);
}

// ── Minimax ─────────────────────────────────────────────────────

/**
 * Evaluate a board snapshot for minimax.
 * @param {string[]} board
 * @returns {'X'|'O'|null}
 */
function evalBoard(board) {
  for (const [a,b,c] of WIN_COMBOS) {
    if (board[a] && board[a] === board[b] && board[a] === board[c])
      return board[a];
  }
  return null;
}

/**
 * Minimax recursive search. Maximiser = O, Minimiser = X.
 * @param {string[]} board
 * @param {number}   depth
 * @param {boolean}  isMaximising
 * @returns {number} score
 */
function minimax(board, depth, isMaximising) {
  const winner = evalBoard(board);
  if (winner === 'O') return  10 - depth;
  if (winner === 'X') return -10 + depth;
  if (!board.includes(''))   return 0;

  if (isMaximising) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] !== '') continue;
      board[i] = 'O';
      best = Math.max(best, minimax(board, depth + 1, false));
      board[i] = '';
    }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] !== '') continue;
      board[i] = 'X';
      best = Math.min(best, minimax(board, depth + 1, true));
      board[i] = '';
    }
    return best;
  }
}

/**
 * Run minimax over all empty cells and return the best index for O.
 * @param {string[]} board
 * @returns {number|null}
 */
function minimaxBestMove(board) {
  let bestScore = -Infinity;
  let bestIdx   = null;
  // Work on a copy so we don't mutate the caller's board
  const b = [...board];
  for (let i = 0; i < 9; i++) {
    if (b[i] !== '') continue;
    b[i] = 'O';
    const score = minimax(b, 0, false);
    b[i] = '';
    if (score > bestScore) {
      bestScore = score;
      bestIdx   = i;
    }
  }
  return bestIdx;
}

// ── Public API ──────────────────────────────────────────────────

/**
 * Return the best move index for the AI given the current board and difficulty.
 * Pure — does not mutate the original board or access the DOM.
 *
 * @param {string[]} board      Current board snapshot (will not be mutated)
 * @param {'easy'|'medium'|'hard'} difficulty
 * @returns {number|null}       Cell index, or null if no moves available
 */
export function getBestMove(board, difficulty) {
  // Always work on a copy to guarantee purity
  const b = [...board];
  if (difficulty === 'easy')   return randomMove(b);
  if (difficulty === 'medium') return mediumMove(b);
  return minimaxBestMove(b);
}
