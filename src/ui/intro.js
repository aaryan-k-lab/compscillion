// "Hijack" intro: a stand-in party-trivia screen glitches, cracks apart and reveals the terminal.
import { $, session } from '../utils/dom.js';

const TITLE = 'COMPSCILLION // v1.0';
const SCRAMBLE = '!<>-_\\/[]{}=+*^?#01ABCDEF$%&';
const RAIN = ['0x7ffd3a2c', 'SEGFAULT', 'sudo override --target=deepdive', 'mov rax, 0x3c', '01101011',
  '0xDEADBEEF', 'jmp *%rax', 'core dumped', 'kill -9 1337', '0x7ffe91b0'];

const SEA = `<div class="sea">
  <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
    <path d="M20 58c0-22 20-36 42-30 10 3 16 12 14 20-4-6-12-8-18-4 6 2 8 8 4 12-6-4-14-2-18 4-6 8-18 10-24-2z" fill="#ff8fa3" stroke="#d64a6b" stroke-width="3"/>
    <circle cx="64" cy="38" r="4" fill="#1b2a4a"/>
    <path d="M70 30c8-10 18-12 22-10M66 28c4-12 12-18 18-18" stroke="#d64a6b" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>
  <h1 class="nm">DEEPDIVE</h1><p>daily party trivia</p>
  <div class="card">Name a pasta dish<div class="fake">type your answer…</div></div>
</div>`;

const timers = [];
const live = () => timers.length > 0;

function showLog(lines, n) {
  $('#log').innerHTML = lines.slice(0, n).map(l => l.replace('[OK]', '<b>[OK]</b>')).join('\n');
}

function scramble(el, target, ms) {
  const t0 = performance.now();
  (function frame(now) {
    const p = Math.min(1, (now - t0) / ms), n = Math.floor(p * target.length);
    el.textContent = target.slice(0, n) +
      [...target.slice(n)].map(c => (c === ' ' ? ' ' : SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0])).join('');
    if (p < 1 && live()) requestAnimationFrame(frame);
  })(t0);
}

function startRain(canvas) {
  const cx = canvas.getContext('2d');
  canvas.width = innerWidth; canvas.height = innerHeight;
  const pick = () => RAIN[(Math.random() * RAIN.length) | 0];
  const drops = Array.from({ length: Math.ceil(canvas.width / 22) }, (_, i) =>
    ({ x: i * 22, y: -Math.random() * canvas.height, v: 7 + Math.random() * 9, t: pick() }));
  (function draw() {
    if (!live()) return;
    cx.clearRect(0, 0, canvas.width, canvas.height);
    cx.font = '15px IBM Plex Mono, monospace';
    for (const d of drops) {
      [...d.t].forEach((c, k) => {
        cx.fillStyle = k === d.t.length - 1 ? '#eafff1' : `rgba(74,222,128,${0.25 + (0.75 * k) / d.t.length})`;
        cx.fillText(c, d.x, d.y + k * 16);
      });
      d.y += d.v;
      if (d.y > canvas.height) { d.y = -d.t.length * 16; d.t = pick(); }
    }
    requestAnimationFrame(draw);
  })();
}

/** Runs the intro once per browser session; calls onDone when finished or skipped. */
export function runIntro(logLines, onDone) {
  const finish = () => {
    timers.forEach(clearTimeout); timers.length = 0;
    $('#ocean')?.remove(); $('#skip')?.remove();
    $('#ttl').textContent = TITLE;
    showLog(logLines, logLines.length);
    session.set('cs_intro', '1');
    onDone();
  };
  if (session.get('cs_intro') || matchMedia('(prefers-reduced-motion: reduce)').matches) return finish();

  document.body.insertAdjacentHTML('beforeend',
    `<div id="ocean" aria-hidden="true"><div class="half l">${SEA}</div><div class="half r">${SEA}</div><canvas id="rain"></canvas></div>
     <button id="skip">Skip intro ⏭</button>`);
  $('#ttl').textContent = '';
  showLog(logLines, 0);
  $('#skip').onclick = finish;

  const ocean = $('#ocean');
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  at(1200, () => {                                   // glitch + code rain
    ocean.classList.add('glitch');
    ocean.querySelectorAll('.nm').forEach(h => scramble(h, 'SEGFAULT', 1000));
    startRain($('#rain'));
  });
  at(2200, () => {                                   // crack apart + CRT sweep + title morph
    ocean.classList.add('split');
    ocean.insertAdjacentHTML('beforeend', '<div class="sweep"></div>');
    scramble($('#ttl'), TITLE, 1100);
  });
  logLines.forEach((_, i) => at(2500 + i * 280, () => showLog(logLines, i + 1)));
  at(3700, finish);
}
