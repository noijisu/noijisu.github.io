import { stack, orbit } from './action.js';
import { memory, signal, lights } from './puzzles.js';

const games = {
  'block-stack': {
    title: 'つみつみブロック', instructions: 'うごく ブロックを とめて、たかく つもう。', setup: stack,
  },
  'star-orbit': {
    title: 'くるくるスター', instructions: 'うちがわ・そとがわを きりかえて、ほしを とろう。', setup: orbit,
  },
  'animal-memory': {
    title: 'どうぶつメモリー', instructions: 'ひかった どうぶつを、おなじ じゅんばんで おそう。', setup: memory,
  },
  'green-signal': {
    title: 'あおでタッチ！', instructions: 'あおに なったら すぐ おそう。ぜんぶで 5かい。', setup: signal,
    scoreLabel: 'タイム', scoreFormat: value => (value / 1000).toFixed(2) + 'びょう', lowerIsBetter: true,
  },
  'light-puzzle': {
    title: 'あかりをけそう', instructions: 'おした ところと、となりの あかりが かわるよ。ぜんぶ けそう。', setup: lights,
    scoreLabel: 'クリア',
  },
};

const id = document.body.dataset.game;
const game = games[id];
const format = game.scoreFormat ?? (value => String(value));
const storageKey = 'balance-works.mini.' + id;
let best = null;
try {
  const saved = localStorage.getItem(storageKey);
  if (saved !== null && Number.isFinite(Number(saved)) && Number(saved) >= 0) best = Number(saved);
} catch {
  // The game can still run when storage is unavailable.
}

document.querySelector('main').innerHTML = `
  <a href="../../">‹ ゲーム いちらん</a>
  <h1>${game.title}</h1>
  <p id="instructions">${game.instructions}</p>
  <div class="scores">
    <div class="score"><span>${game.scoreLabel ?? 'スコア'}</span><b id="score">–</b></div>
    <div class="score"><span>ベスト</span><b id="best">${best === null ? '–' : format(best)}</b></div>
  </div>
  <div id="board"></div>
  <p id="message" role="status"></p>
  <button id="primary">はじめる</button>`;

const primary = document.querySelector('#primary');
const message = document.querySelector('#message');
const score = document.querySelector('#score');
const bestDisplay = document.querySelector('#best');

function showScore(value, record = true) {
  score.textContent = value === null ? '–' : format(value);
  if (!record || value === null) return;
  if (best !== null && (game.lowerIsBetter ? value >= best : value <= best)) return;
  best = value;
  bestDisplay.textContent = format(best);
  try {
    localStorage.setItem(storageKey, String(best));
  } catch {
    // Keep the best for this visit even if storage is unavailable.
  }
}

game.setup({
  board: document.querySelector('#board'),
  say: text => { if (message.textContent !== text) message.textContent = text; },
  score: showScore,
  primary: (label, handler) => {
    primary.textContent = label;
    primary.onclick = handler;
  },
});
