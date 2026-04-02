/**
 * js/ui.js — UI entry point
 * Imports game logic and AI, wires all DOM events, owns all rendering.
 * This is the only file referenced by index.html.
 */

import {
  state, WIN_COMBOS,
  initGame, handleMove, newRound, resetScores, resolveRPS
} from './game.js';
import { getBestMove } from './ai.js';

/* ============================================================
   DOM REFS
   ============================================================ */

const $ = id => document.getElementById(id);

const screens = {
  menu:       $('screen-menu'),
  difficulty: $('screen-difficulty'),
  rps:        $('screen-rps'),
  game:       $('screen-game')
};

const RPS_EMOJIS  = { rock: '🪨', paper: '📄', scissors: '✂️' };
const RPS_CHOICES = ['rock', 'paper', 'scissors'];

/* ============================================================
   SCREEN NAVIGATION
   ============================================================ */

/**
 * Show a screen by key, hide all others.
 * @param {'menu'|'difficulty'|'rps'|'game'} key
 */
function showScreen(key) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[key].classList.add('active');
  // Re-trigger CSS animation
  screens[key].style.animation = 'none';
  screens[key].offsetHeight; // force reflow
  screens[key].style.animation = '';
}

/* ============================================================
   THEME TOGGLE
   ============================================================ */

let darkMode = true;

$('theme-toggle').addEventListener('click', () => {
  darkMode = !darkMode;
  document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
  $('theme-toggle').textContent = darkMode ? '🌙' : '☀️';
});

/* ============================================================
   SOUND
   ============================================================ */

/**
 * Play a named sound effect. Silently swallows errors (autoplay policy etc.)
 * @param {'click'|'win'|'draw'} name
 */
function playSound(name) {
  try {
    const el = $(`snd-${name}`);
    if (!el) return;
    el.currentTime = 0;
    el.volume = 0.35;
    el.play().catch(() => {});
  } catch (_) {}
}

/* ============================================================
   SCORE PERSISTENCE
   ============================================================ */

function saveScores() {
  localStorage.setItem('ttt_scores', JSON.stringify(state.scores));
}

function loadScores() {
  try {
    const saved = localStorage.getItem('ttt_scores');
    if (saved) state.scores = JSON.parse(saved);
  } catch (_) {
    // Corrupt data — fall back to zeros
    state.scores = { p1: 0, p2: 0, draws: 0 };
  }
}

/* ============================================================
   BOARD RENDERING
   ============================================================ */

function renderBoard() {
  document.querySelectorAll('.cell').forEach((cell, i) => {
    const val = state.board[i];
    cell.innerHTML = val ? `<span class="sym-inner">${val}</span>` : '';
    cell.className = 'cell' + (val ? ` ${val.toLowerCase()}-cell filled` : '');
  });
  highlightActiveTurn();
}

/** Apply win-glow class to the three winning cells */
function highlightWinCells(combo) {
  combo.forEach(i => {
    document.querySelector(`.cell[data-index="${i}"]`).classList.add('win');
  });
}

/** Highlight the active player's name tag */
function highlightActiveTurn() {
  $('tag-x').classList.toggle('active', state.current === 'X' && state.active);
  $('tag-o').classList.toggle('active', state.current === 'O' && state.active);
}

/** Update the centre status text */
function updateStatus(msg) {
  if (msg !== undefined) {
    $('game-status').textContent = msg;
  } else {
    const name = state.current === 'X' ? state.p1Name : state.p2Name;
    $('game-status').textContent = `${name}'s turn`;
  }
}

/* ============================================================
   SCOREBOARD
   ============================================================ */

function updateScoreboard() {
  $('sc-p1').textContent   = state.scores.p1;
  $('sc-p2').textContent   = state.scores.p2;
  $('sc-draw').textContent = state.scores.draws;
  $('menu-record').textContent =
    `${state.scores.p1}W – ${state.scores.p2}L – ${state.scores.draws}D`;
}

/* ============================================================
   HISTORY LOG
   ============================================================ */

/**
 * Prepend a timestamped entry to the history log.
 * @param {string} msg
 */
function addHistory(msg) {
  state.history.push(msg);
  const li   = document.createElement('li');
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  li.innerHTML = `<span>${msg}</span><em style="float:right;opacity:.5">${time}</em>`;
  $('history-log').prepend(li);
}

/* ============================================================
   PLAYER LABELS
   ============================================================ */

function updatePlayerLabels() {
  $('name-x').textContent = state.p1Name;
  $('name-o').textContent = state.p2Name;
}

/* ============================================================
   MODAL
   ============================================================ */

/**
 * Show the result modal.
 * @param {string} emoji
 * @param {string} title
 * @param {string} msg
 */
function showModal(emoji, title, msg) {
  $('modal-emoji').textContent = emoji;
  $('modal-title').textContent = title;
  $('modal-msg').textContent   = msg;
  $('modal-overlay').classList.remove('hidden');
}

function hideModal() {
  $('modal-overlay').classList.add('hidden');
}

/* ============================================================
   AI TURN
   ============================================================ */

/** Trigger the AI move after a short thinking delay */
function scheduleAIMove() {
  updateStatus('AI thinking…');
  setTimeout(() => {
    if (!state.active) return;
    const diff = state.mode.split('-')[1]; // 'easy'|'medium'|'hard'
    const move = getBestMove([...state.board], diff);
    if (move === null || move === undefined) return;

    // Place directly into state (AI bypasses handleMove's human guard)
    state.board[move] = 'O';
    playSound('click');
    renderBoard();

    // Check result
    const { winner, winCombo, draw } = checkAIResult();
    if (winner) {
      state.active = false;
      if (winner === 'X') state.scores.p1++;
      else                state.scores.p2++;
      saveScores();
      updateScoreboard();
      highlightWinCells(winCombo);
      updateStatus(`${state.p2Name} wins! 🎉`);
      playSound('win');
      addHistory(`Round ${state.roundCount}: ${state.p2Name} (O) won`);
      setTimeout(() => showModal('🤖', `${state.p2Name} Wins!`, 'Better luck next round!'), 600);
    } else if (draw) {
      state.active = false;
      state.scores.draws++;
      saveScores();
      updateScoreboard();
      updateStatus("It's a draw!");
      playSound('draw');
      addHistory(`Round ${state.roundCount}: Draw`);
      setTimeout(() => showModal('🤝', "It's a Draw!", 'Well played by both sides!'), 600);
    } else {
      // Switch back to human
      state.current = 'X';
      updateStatus();
      highlightActiveTurn();
    }
  }, 500);
}

/**
 * Check win/draw after AI places its piece.
 * Returns { winner, winCombo, draw }.
 */
function checkAIResult() {
  for (const combo of WIN_COMBOS) {
    const [a, b, c] = combo;
    if (state.board[a] && state.board[a] === state.board[b] && state.board[a] === state.board[c]) {
      return { winner: state.board[a], winCombo: combo, draw: false };
    }
  }
  if (!state.board.includes('')) return { winner: null, winCombo: null, draw: true };
  return { winner: null, winCombo: null, draw: false };
}

/* ============================================================
   CELL CLICK HANDLER
   ============================================================ */

document.querySelectorAll('.cell').forEach(cell => {
  cell.addEventListener('click', () => {
    const idx = parseInt(cell.dataset.index, 10);

    // Block clicks during AI thinking or when game is over
    if (!state.active) return;
    if (state.mode !== 'pvp' && state.current === 'O') return;

    const result = handleMove(idx);
    if (!result.placed) return;

    playSound('click');
    renderBoard();

    if (result.winner) {
      // Human (X) won
      saveScores();
      updateScoreboard();
      highlightWinCells(result.winCombo);
      updateStatus(`${state.p1Name} wins! 🎉`);
      playSound('win');
      addHistory(`Round ${state.roundCount}: ${state.p1Name} (X) won`);
      setTimeout(() => showModal('🏆', `${state.p1Name} Wins!`, 'Excellent move!'), 600);
    } else if (result.draw) {
      saveScores();
      updateScoreboard();
      updateStatus("It's a draw!");
      playSound('draw');
      addHistory(`Round ${state.roundCount}: Draw`);
      setTimeout(() => showModal('🤝', "It's a Draw!", 'Well played by both sides!'), 600);
    } else {
      // Game continues — if AI mode, schedule AI move
      if (state.mode !== 'pvp' && state.current === 'O') {
        scheduleAIMove();
      } else {
        updateStatus();
        highlightActiveTurn();
      }
    }
  });
});

/* ============================================================
   RPS SCREEN
   ============================================================ */

function startRPS() {
  showScreen('rps');
  $('rps-result-box').classList.add('hidden');
}

document.querySelectorAll('[data-rps]').forEach(btn => {
  btn.addEventListener('click', () => {
    playSound('click');
    const playerChoice = btn.dataset.rps;
    const oppChoice    = RPS_CHOICES[Math.floor(Math.random() * 3)];
    const result       = resolveRPS(playerChoice, oppChoice);

    $('rps-you-emoji').textContent = RPS_EMOJIS[playerChoice];
    $('rps-opp-emoji').textContent = RPS_EMOJIS[oppChoice];

    const isAI    = state.mode !== 'pvp';
    const oppName = isAI ? 'AI' : 'Player 2';
    $('rps-opp-label').textContent = `${oppName} chose`;

    let verdict = '';
    if (result === 'draw') {
      verdict = '🤝 Tie — Player 1 goes first!';
      state.firstPlayer = 'X';
    } else if (result === 'win') {
      verdict = `🎉 You win! ${state.p1Name} goes first!`;
      state.firstPlayer = 'X';
    } else {
      verdict = `🤖 ${oppName} wins! ${state.p2Name} goes first!`;
      state.firstPlayer = 'O';
    }
    $('rps-verdict').textContent = verdict;
    $('rps-result-box').classList.remove('hidden');
  });
});

$('rps-proceed').addEventListener('click', () => {
  initGame({
    mode:        state.mode,
    p1Name:      state.p1Name,
    p2Name:      state.p2Name,
    firstPlayer: state.firstPlayer
  });
  renderBoard();
  updateScoreboard();
  updatePlayerLabels();
  updateStatus();
  showScreen('game');

  // If AI goes first, schedule its move immediately
  if (state.mode !== 'pvp' && state.firstPlayer === 'O') {
    scheduleAIMove();
  }
});

/* ============================================================
   MENU EVENTS
   ============================================================ */

$('btn-pvp').addEventListener('click', () => {
  state.mode   = 'pvp';
  state.p1Name = 'Player 1';
  state.p2Name = 'Player 2';
  startRPS();
});

$('btn-ai').addEventListener('click', () => showScreen('difficulty'));

$('diff-back').addEventListener('click', () => showScreen('menu'));

document.querySelectorAll('[data-diff]').forEach(btn => {
  btn.addEventListener('click', () => {
    const diff   = btn.dataset.diff;
    state.mode   = `ai-${diff}`;
    const names  = { easy: 'Easy AI', medium: 'Medium AI', hard: 'Unbeatable AI' };
    state.p2Name = names[diff];
    state.p1Name = 'Player 1';
    startRPS();
  });
});

/* ============================================================
   GAME CONTROLS
   ============================================================ */

/** Start a new round (board reset, scores kept, first player alternated) */
function startNewRound() {
  hideModal();
  newRound();
  renderBoard();
  updateStatus();
  updatePlayerLabels();

  if (state.mode !== 'pvp' && state.firstPlayer === 'O') {
    scheduleAIMove();
  }
}

$('modal-ok').addEventListener('click', startNewRound);
$('btn-new-round').addEventListener('click', startNewRound);

$('btn-reset-score').addEventListener('click', () => {
  resetScores();
  saveScores();
  updateScoreboard();
  $('history-log').innerHTML = '';
});

$('btn-home').addEventListener('click', () => {
  state.active = false;
  hideModal();
  updateScoreboard();
  showScreen('menu');
});

/* ============================================================
   INIT
   ============================================================ */

loadScores();
updateScoreboard();
showScreen('menu');
