import { GROUPS, TIERS, PROMPTS_PER_RUN, TIME_PER_PROMPT } from '../config.js';
import { fmt } from '../utils/dom.js';

export function renderMenu(root, { group, onGroup, onStart }) {
  root.innerHTML = `<p class="k">// select interview track</p>
    <div class="pills" role="group" aria-label="Company filter">
      ${GROUPS.map(([k, l]) => `<button class="pill" data-g="${k}" aria-pressed="${k === group}">${l}</button>`).join('')}
    </div>
    <p class="intro-copy">${PROMPTS_PER_RUN} prompts · ${TIME_PER_PROMPT}s each · unlimited guesses, no penalty. Precise answers sink the packet deeper down the stack.</p>
    <ul class="tiers">
      ${Object.entries(TIERS).map(([p, n]) => `<li class="t${p}"><span>${p} pts</span><span>${fmt(p * 10)}m</span><span>${n}</span></li>`).join('')}
    </ul>
    <button class="big" id="go">$ ./run --dive --track=${group}</button>`;
  root.querySelectorAll('.pill').forEach(b => { b.onclick = () => onGroup(b.dataset.g); });
  root.querySelector('#go').onclick = onStart;
}
