const width = 360;
const height = 330;
const palette = ['#ffd482', '#ffaecb', '#a8eafa', '#c4afff', '#9af2bf'];
const dots = Array.from({ length: 34 }, (_, i) => ({
  x: (i * 83 + 21) % width, y: (i * 131 + 14) % height, r: i % 4 === 0 ? 1.7 : .8,
}));

function canvasGame(board, label, draw, step, action) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', label);
  board.append(canvas);
  const ctx = canvas.getContext('2d');
  let previous = null;
  let frame = 0;

  function paint() {
    const ratio = Math.min(devicePixelRatio, 2);
    const w = Math.round(canvas.clientWidth * ratio);
    const h = Math.round(canvas.clientHeight * ratio);
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.setTransform(w / width, 0, 0, h / height, 0, 0);
    draw(ctx);
  }

  function tick(now) {
    frame = 0;
    const running = step(previous === null ? 0 : Math.min((now - previous) / 1000, .05));
    previous = now;
    paint();
    if (running) frame = requestAnimationFrame(tick);
  }

  new ResizeObserver(paint).observe(canvas);
  canvas.addEventListener('click', action);

  return playing => {
    canvas.classList.toggle('playing', playing);
    if (!playing) {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = null;
    } else if (!frame) {
      previous = null;
      frame = requestAnimationFrame(tick);
    }
    paint();
  };
}

function rounded(ctx, x, y, w, h, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.min(radius, w / 2, h / 2));
  ctx.fill();
}

function text(ctx, content, x, y, color, size) {
  ctx.fillStyle = color;
  ctx.font = '800 ' + size + 'px system-ui';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(content, x, y);
}

function sky(ctx, top, bottom, dotColor) {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = dotColor;
  for (const { x, y, r } of dots) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function star(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + i * Math.PI / 5;
    const r = i % 2 === 0 ? radius : radius * .48;
    ctx.lineTo(x + Math.cos(angle) * r, y + Math.sin(angle) * r);
  }
  ctx.closePath();
  ctx.fill();
}

export function stack({ board, say, score, primary }) {
  const rowHeight = 33;
  const base = { x: 108, w: 144, color: '#9c84e3' };
  let tower = [base, { x: 116, w: 136, color: palette[0] }, { x: 116, w: 136, color: palette[1] }];
  let moving = { x: 73, w: 136 };
  let elapsed = .8;
  let hearts = 3;
  let running = false;
  let flash = 0;
  let cooldown = 0;

  const animate = canvasGame(board, 'ブロックを つむ ところ', draw, step, drop);
  primary('はじめる', start);
  say('ぴったり かさねて みよう！');

  function start() {
    tower = [base];
    moving = { x: 16, w: base.w };
    elapsed = 0;
    hearts = 3;
    flash = 0;
    cooldown = 0;
    running = true;
    score(0, false);
    say('うえに きたら「とめる」！');
    primary('とめる', drop);
    animate(true);
  }

  function step(dt) {
    if (!running) return false;
    const speed = 130 + Math.min(tower.length - 1, 30) * 5;
    const distance = width - moving.w - 32;
    elapsed = (elapsed + dt * speed) % (distance * 2);
    moving.x = 16 + Math.min(elapsed, distance * 2 - elapsed);
    flash = Math.max(0, flash - dt);
    cooldown = Math.max(0, cooldown - dt);
    return true;
  }

  function drop() {
    if (!running || cooldown > 0) return;
    cooldown = .28;
    const top = tower.at(-1);
    const left = Math.max(moving.x, top.x);
    const right = Math.min(moving.x + moving.w, top.x + top.w);
    const overlap = right - left;
    if (overlap < Math.min(23, top.w * .5)) {
      hearts--;
      if (!hearts) {
        running = false;
        say(tower.length - 1 + 'こ つめたよ！');
        primary('もういちど', start);
        animate(false);
        return;
      }
      say('まだ だいじょうぶ。もう いっかい！');
    } else {
      const perfect = Math.abs(moving.x - top.x) <= 13;
      const w = perfect ? top.w : Math.max(overlap, 52);
      const x = perfect ? top.x : Math.min(left, top.x + top.w - w);
      tower.push({ x, w, color: palette[(tower.length - 1) % palette.length] });
      score(tower.length - 1);
      flash = perfect ? .55 : 0;
      say(perfect ? 'ぴったり！' : 'つめた！');
      elapsed = tower.length % 2 === 0 ? width - w - 32 : 0;
      moving = { x: 16 + elapsed, w };
    }
  }

  function draw(ctx) {
    sky(ctx, '#392455', '#201a32', '#bda0e878');
    text(ctx, '♥'.repeat(hearts) + '♡'.repeat(3 - hearts), width / 2, 27, '#ffaccd', 21);
    const bottom = 307 + Math.max(0, tower.length - 6) * rowHeight;
    rounded(ctx, 36, 307, 288, 3, 2, '#a58bd25c');
    tower.forEach(({ x, w, color }, i) => {
      const y = bottom - (i + 1) * rowHeight;
      if (y < height) block(ctx, x, y, w, color);
    });
    if (hearts) {
      const y = bottom - (tower.length + 1) * rowHeight;
      const target = tower.at(-1);
      rounded(ctx, target.x, y, target.w, 29, 8, '#ffffff22');
      block(ctx, moving.x, y, moving.w, palette[(tower.length - 1) % palette.length]);
      if (flash) {
        star(ctx, target.x - 15, y + 16, 8, '#fff2b1');
        star(ctx, target.x + target.w + 15, y + 16, 8, '#fff2b1');
      }
    }
  }

  function block(ctx, x, y, w, color) {
    rounded(ctx, x, y, w, 29, 8, color);
    rounded(ctx, x + 6, y + 5, w - 12, 4, 2, '#ffffff8c');
    rounded(ctx, x + 5, y + 23, w - 10, 3, 2, '#261c4633');
  }
}

export function orbit({ board, say, score, primary }) {
  const center = { x: 180, y: 174 };
  const radii = [68, 109];
  let angle = 2.6;
  let target = 4.8;
  let lane = 0;
  let targetLane = 1;
  let radius = radii[lane];
  let stars = 0;
  let hearts = 3;
  let running = false;
  let flash = 0;

  const animate = canvasGame(board, 'ふたつの わっかと ほし', draw, step, switchLane);
  primary('はじめる', start);
  say('ほしが ある わっかに いこう！');

  function start() {
    lane = targetLane = 0;
    radius = radii[lane];
    angle = -Math.PI / 2;
    target = angle + 2.45;
    stars = 0;
    hearts = 3;
    flash = 0;
    running = true;
    score(0, false);
    primary('わっかを かえる', switchLane);
    say('まずは うちがわの ほし！');
    animate(true);
  }

  function switchLane() {
    if (running) lane = 1 - lane;
  }

  function step(dt) {
    if (!running) return false;
    angle += dt * (1.15 + Math.min(stars, 25) * .046);
    radius += (radii[lane] - radius) * Math.min(1, dt * 15);
    flash = Math.max(0, flash - dt);
    if (Math.abs(angle - target) <= .31 && lane === targetLane) {
      score(++stars);
      flash = .55;
      say('ほしを ゲット！');
      nextStar();
    } else if (angle > target + .31) {
      hearts--;
      if (!hearts) {
        running = false;
        say('ほしを ' + stars + 'こ あつめたよ！');
        primary('もういちど', start);
        animate(false);
        return false;
      }
      say('つぎの ほしを とろう！');
      nextStar();
    }
    return true;
  }

  function nextStar() {
    target = angle + 2.4 + Math.random() * .7;
    targetLane = 1 - targetLane;
  }

  function draw(ctx) {
    sky(ctx, '#183d60', '#102335', '#a6d9f98c');
    text(ctx, '♥'.repeat(hearts) + '♡'.repeat(3 - hearts), width / 2, 27, '#ffc1dd', 21);
    for (const [index, ring] of radii.entries()) {
      ctx.lineWidth = index === lane ? 5 : 3;
      ctx.strokeStyle = index === lane ? '#80e9edbb' : '#75b8f17a';
      ctx.beginPath();
      ctx.arc(center.x, center.y, ring, 0, Math.PI * 2);
      ctx.stroke();
    }
    const planet = ctx.createRadialGradient(166, 158, 2, center.x, center.y, 41);
    planet.addColorStop(0, flash ? '#fff3b2' : '#6ddcf6');
    planet.addColorStop(1, '#3763b0');
    ctx.beginPath();
    ctx.fillStyle = planet;
    ctx.arc(center.x, center.y, 40, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, '★', center.x, center.y, '#edfaff', 24);
    const ring = radii[targetLane];
    star(ctx, center.x + Math.cos(target) * ring, center.y + Math.sin(target) * ring, 21, '#ffdc75');
    const x = center.x + Math.cos(angle) * radius;
    const y = center.y + Math.sin(angle) * radius;
    ctx.fillStyle = '#c2fff3';
    ctx.beginPath();
    ctx.arc(x, y, 15, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, '• •', x, y - 1, '#16405b', 14);
  }
}
