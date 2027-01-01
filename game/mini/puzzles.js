function makeGrid(board, className, labels, symbols, press) {
  const grid = document.createElement('div');
  grid.className = 'grid';
  const tiles = labels.map((label, i) => {
    const tile = document.createElement('button');
    tile.className = 'tile ' + className;
    tile.textContent = symbols[i];
    tile.setAttribute('aria-label', label);
    tile.addEventListener('click', () => press(i));
    grid.append(tile);
    return tile;
  });
  board.append(grid);
  return tiles;
}

export function memory({ board, say, score, primary }) {
  const names = ['いぬ', 'ねこ', 'うさぎ', 'くま', 'きつね', 'ぱんだ', 'かえる', 'ひよこ', 'ねずみ'];
  const tiles = makeGrid(board, 'animal', names, ['🐶', '🐱', '🐰', '🐻', '🦊', '🐼', '🐸', '🐤', '🐭'], press);
  let sequence = [];
  let cleared = 0;
  let guess = 0;
  let accepting = false;
  let timer;

  primary('はじめる', start);
  say('どうぶつが ひかるよ。よく みてね！');
  highlight(4);

  function highlight(index) {
    tiles.forEach((tile, i) => {
      tile.classList.toggle('lit', i === index);
      tile.setAttribute('aria-disabled', String(!accepting));
      tile.tabIndex = accepting ? 0 : -1;
    });
  }

  function start() {
    cleared = 0;
    score(0, false);
    sequence = [Math.floor(Math.random() * tiles.length)];
    addAnimal();
    replay();
  }

  function addAnimal() {
    const last = sequence.at(-1);
    const next = Math.floor(Math.random() * (tiles.length - 1));
    sequence.push(next >= last ? next + 1 : next);
  }

  function replay() {
    clearTimeout(timer);
    accepting = false;
    guess = 0;
    highlight(-1);
    say('よく みてね！');
    primary('もういちど みる', replay);
    timer = setTimeout(() => show(0), 500);
  }

  function show(index) {
    if (index === sequence.length) {
      accepting = true;
      highlight(-1);
      say('おぼえた じゅんばんで おしてね。');
      return;
    }
    highlight(sequence[index]);
    timer = setTimeout(() => {
      highlight(-1);
      timer = setTimeout(() => show(index + 1), 225);
    }, 620);
  }

  function press(index) {
    if (!accepting) return;
    clearTimeout(timer);
    if (index !== sequence[guess]) {
      accepting = false;
      highlight(-1);
      say('だいじょうぶ！ もういちど みよう。');
      timer = setTimeout(replay, 900);
      return;
    }
    guess++;
    if (guess < sequence.length) {
      highlight(index);
      say('できた！ つぎは？');
      timer = setTimeout(() => highlight(-1), 250);
      return;
    }
    accepting = false;
    highlight(index);
    score(++cleared);
    say('せいかい！');
    primary('つぎへ', () => {
      addAnimal();
      if (sequence.length > 7) sequence.shift();
      replay();
    });
  }
}

export function signal({ board, say, score, primary }) {
  const pad = document.createElement('button');
  pad.className = 'signal';
  const icon = document.createElement('span');
  icon.setAttribute('aria-hidden', 'true');
  const label = document.createElement('span');
  pad.append(icon, label);
  pad.addEventListener('click', press);
  board.append(pad);

  let state = 'intro';
  let attempts = [];
  let readyAt = 0;
  let timer;
  show('intro', '▶', 'はじめる');
  say('あかは まって、あおで タッチ！');

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && (state === 'wait' || state === 'go')) {
      clearTimeout(timer);
      show('next', '↻', 'つづける');
      primary('つづける', prepare);
      say('じゅんびが できたら おしてね。');
    }
  });

  function show(nextState, symbol, caption) {
    state = nextState;
    pad.className = 'signal ' + state;
    icon.textContent = symbol;
    label.textContent = caption;
  }

  function start() {
    attempts = [];
    score(null);
    prepare();
  }

  function prepare() {
    show('wait', '✋', 'まだだよ');
    primary('おす', press);
    say((attempts.length + 1) + ' / 5 かいめ');
    clearTimeout(timer);
    timer = setTimeout(() => {
      show('go', '●', 'いまだ！');
      say('いまだ！');
      readyAt = performance.now();
    }, 1050 + Math.random() * 1700);
  }

  function press() {
    if (state === 'intro' || state === 'done') {
      start();
    } else if (state === 'next') {
      prepare();
    } else if (state === 'wait') {
      clearTimeout(timer);
      show('next', '↻', 'やりなおす');
      primary('やりなおす', prepare);
      say('ちょっと はやかったね。つぎは あおで！');
    } else {
      const time = performance.now() - readyAt;
      attempts.push(time);
      const average = Math.round(attempts.reduce((sum, value) => sum + value, 0) / attempts.length);
      score(average, attempts.length === 5);
      if (attempts.length === 5) {
        show('done', '★', 'もういちど');
        primary('もういちど', start);
        say('5かい できた！ タイムは へいきんだよ。');
      } else {
        show('next', '✓', 'つぎへ');
        primary('つぎへ', prepare);
        say('タッチできた！ ' + attempts.length + ' / 5 かい');
      }
    }
  }

  primary('はじめる', start);
}

const lampMasks = Array.from({ length: 9 }, (_, i) => {
  const x = i % 3;
  const y = Math.floor(i / 3);
  let mask = 0;
  for (let j = 0; j < 9; j++) {
    if (Math.abs(x - (j % 3)) + Math.abs(y - Math.floor(j / 3)) <= 1) mask |= 1 << j;
  }
  return mask;
});

// Every state reached from zero has a known shortest path back to zero.
const levels = [[0]];
const distances = new Map([[0, 0]]);
for (const [depth, states] of levels.entries()) {
  const next = [];
  for (const state of states) {
    for (const mask of lampMasks) {
      const neighbor = state ^ mask;
      if (!distances.has(neighbor)) {
        distances.set(neighbor, depth + 1);
        next.push(neighbor);
      }
    }
  }
  if (next.length) levels.push(next);
}

export function lights({ board, say, score, primary }) {
  const rows = ['うえ', 'まんなか', 'した'];
  const columns = ['ひだり', 'まんなか', 'みぎ'];
  const positions = Array.from({ length: 9 }, (_, i) => rows[Math.floor(i / 3)] + '・' + columns[i % 3]);
  const tiles = makeGrid(board, 'lamp', positions, positions, press);
  let state = lampMasks[4] ^ lampMasks[6];
  let previous = state;
  let running = false;
  let cleared = 0;

  draw();
  primary('はじめる', nextBoard);
  say('さいしょは 1かい おすと クリア！');

  function draw(hint = -1) {
    tiles.forEach((tile, i) => {
      const on = Boolean(state & (1 << i));
      tile.textContent = on ? '☀' : '○';
      tile.classList.toggle('on', on);
      tile.classList.toggle('hint', i === hint);
      tile.setAttribute('aria-label', positions[i] + (on ? '、ついている' : '、きえている') + (i === hint ? '、ここを おしてね' : ''));
      tile.setAttribute('aria-disabled', String(!running));
      tile.tabIndex = running ? 0 : -1;
    });
  }

  function nextBoard() {
    const depth = Math.min(4, 1 + Math.floor(cleared / 2));
    const choices = levels[depth].filter(candidate => candidate !== previous);
    state = previous = choices[Math.floor(Math.random() * choices.length)];
    running = true;
    score(cleared, false);
    say((cleared + 1) + ' もんめ。ぜんぶ けそう！');
    primary('ヒント', showHint);
    draw();
  }

  function press(index) {
    if (!running) return;
    state ^= lampMasks[index];
    if (state === 0) {
      running = false;
      score(++cleared);
      say('クリア！ ぜんぶ きえたね。');
      primary('つぎの もんだい', nextBoard);
    } else {
      say('ぜんぶ けして みよう！');
    }
    draw();
  }

  function showHint() {
    const hint = lampMasks.findIndex(mask => distances.get(state ^ mask) < distances.get(state));
    draw(hint);
    say(positions[hint] + 'の ますを おしてね。');
  }
}
