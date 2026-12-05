import { TIERS, TIME_PER_PROMPT } from '../config.js';
import { gradeAnswerWithLLM } from '../game/grader.js';
import { esc, fmt } from '../utils/dom.js';
import { setDepth } from './meter.js';

let tick = null;
export const stopTimer = () => clearInterval(tick);

/** Plays a run of prompts in `root`, then calls onDone(run). */
export function playRun(root, pool, onDone) {
  const run = { pool, i: 0, res: [], score: 0, last: null };
  ask();

  function ask() {
    const q = run.pool[run.i];
    const end = Date.now() + TIME_PER_PROMPT * 1000;
    root.innerHTML = `<div class="hud"><span>prompt ${run.i + 1}/${run.pool.length}</span><span>score ${run.score} · ${fmt(run.score * 10)}m</span></div>
      <div class="timer"><i id="tb" style="width:100%"></i></div><span id="tt">${TIME_PER_PROMPT.toFixed(1)}s</span>
      <div><span class="tag">[${esc(q.category)} • <b>${esc(q.companies.join(' / '))}</b>]</span></div>
      <h2 class="q">${esc(q.prompt)}</h2>
      <form id="f"><label class="inp"><span class="pr">&gt; <em>answer</em> =</span><input id="a" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your answer"></label><button class="sub">submit ⏎</button></form>
      <p class="fb" id="fb"></p>
      ${lastResult(run.last)}`;
    const input = root.querySelector('#a'), fb = root.querySelector('#fb');
    const bar = root.querySelector('#tb'), label = root.querySelector('#tt');
    input.focus();
    let busy = false;

    stopTimer();
    tick = setInterval(() => {
      const s = Math.max(0, (end - Date.now()) / 1000);
      bar.style.width = (s / TIME_PER_PROMPT) * 100 + '%';
      bar.className = s <= 5 ? 'red' : s <= 15 ? 'amb' : '';
      label.textContent = s.toFixed(1) + 's';
      if (s <= 0) done(0, '');
    }, 100);

    root.querySelector('#f').onsubmit = async e => {
      e.preventDefault();
      const ans = input.value.trim();
      if (!ans || busy) return;
      busy = true; fb.textContent = 'grading…'; fb.className = 'fb';
      const points = await gradeAnswerWithLLM(q, ans);
      busy = false;
      if (run.pool[run.i] !== q) return; // timer ran out while grading
      if (points) return done(points, ans);
      fb.textContent = `✗ rejected: "${ans}" isn't an accepted answer. Keep trying.`;
      fb.className = 'fb t0';
      const box = input.parentNode;
      box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake');
      input.select();
    };

    function done(points, ans) {
      stopTimer();
      run.res.push({ q, p: points, ans });
      run.score += points;
      run.last = { p: points, ans, best: q.best, note: q.note };
      setDepth(run.score * 10);
      if (++run.i < run.pool.length) ask(); else onDone(run);
    }
  }
}

function lastResult(l) {
  if (!l) return '';
  return `<div class="last ${l.p === 100 ? 'p100' : ''}">
    <strong class="t${l.p}">${TIERS[l.p]} · +${l.p} pts</strong>${l.ans ? ` — <span>${esc(l.ans)}</span>` : ''}
    ${l.p < 100 ? `<br>best: ${esc(l.best)}` : `<br>Interviewer note: ${esc(l.note)}`}
  </div>`;
}
