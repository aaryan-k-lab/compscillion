import { GROUPS, TIERS, layerAt } from '../config.js';
import { esc, fmt } from '../utils/dom.js';

const GLYPH = { 0: '🟥', 15: '⬜', 40: '🟦', 75: '🟨', 100: '🟪' };

/** Per-company accuracy: points earned / points possible. Exported for tests. */
export function companyAccuracy(res) {
  const by = {};
  for (const { q, p } of res) {
    for (const c of q.companies) {
      by[c] ??= { p: 0, n: 0 };
      by[c].p += p; by[c].n++;
    }
  }
  return Object.entries(by).map(([company, v]) => [company, Math.round((v.p / (v.n * 100)) * 100)]);
}

export function renderSummary(root, run, group, { onAgain, onMenu }) {
  const { res, score } = run, m = score * 10, max = res.length * 100;
  const layer = layerAt(m)[1];
  const missed = res.filter(r => r.p < 100);
  const track = GROUPS.find(g => g[0] === group)[1];
  const share = `CompScillion // ${track} track\n${res.map(r => GLYPH[r.p]).join('')}\n${score}/${max} pts · ${fmt(m)}m · ${layer}`;
  const verdict = score >= 600 ? 'Offer extended.' : score >= 350 ? 'Moving to onsite.' : 'Recruiter will "circle back".';

  root.innerHTML = `<p class="k">// interview scorecard</p><h2>${verdict}</h2>
    <div class="score"><b>${score}<small> / ${max}</small></b><span>${fmt(m)}m · reached <strong>${layer}</strong></span></div>
    <div class="cells" aria-label="Tier per prompt">${res.map(r => `<i class="t${r.p}" title="${TIERS[r.p]}"></i>`).join('')}</div>
    <h3>accuracy by company</h3>
    ${companyAccuracy(res).map(([c, pct]) => `<div class="co"><span>${esc(c)}</span><span class="b"><i style="width:${pct}%"></i></span><span>${pct}%</span></div>`).join('')}
    <h3>One in a CompScillion answers missed (${missed.length})</h3>
    ${missed.length
      ? `<ul class="miss">${missed.map(r => `<li>${esc(r.q.prompt)}<br><code>${esc(r.q.best)}</code>
          <span class="t${r.p}">· you: ${r.ans ? esc(r.ans) : 'TLE'} (${TIERS[r.p]})</span><small>${esc(r.q.note)}</small></li>`).join('')}</ul>`
      : '<p>None. Flawless run.</p>'}
    <h3>share</h3><pre class="share" id="sh">${esc(share)}</pre>
    <div class="row"><button class="ghost" id="cp">Copy scorecard</button><button class="ghost" id="again">Run again</button><button class="ghost" id="trk">Change track</button></div>`;

  const copy = root.querySelector('#cp');
  copy.onclick = async () => {
    try { await navigator.clipboard.writeText(share); copy.textContent = 'Copied ✓'; }
    catch { getSelection().selectAllChildren(root.querySelector('#sh')); copy.textContent = 'Press Ctrl+C'; }
  };
  root.querySelector('#again').onclick = onAgain;
  root.querySelector('#trk').onclick = onMenu;
}
