import './styles/base.css';
import './styles/intro.css';
import './styles/game.css';

import { GROUPS, PROMPTS_PER_RUN } from './config.js';
import { QUESTIONS } from './data/questions.js';
import { $, session } from './utils/dom.js';
import { initMeter, setDepth } from './ui/meter.js';
import { renderMenu } from './ui/menu.js';
import { playRun, stopTimer } from './ui/play.js';
import { renderSummary } from './ui/summary.js';
import { runIntro } from './ui/intro.js';

const main = $('#main');
let group = GROUPS.some(([k]) => k === session.get('cs_group')) ? session.get('cs_group') : 'all';

function menu() {
  stopTimer();
  setDepth(0);
  renderMenu(main, {
    group,
    onGroup: g => { group = g; session.set('cs_group', g); menu(); },
    onStart: start,
  });
}

function start() {
  setDepth(0);
  const pool = QUESTIONS
    .filter(q => group === 'all' || q.group === group)
    .sort(() => Math.random() - 0.5)
    .slice(0, PROMPTS_PER_RUN);
  playRun(main, pool, run => renderSummary(main, run, group, { onAgain: start, onMenu: menu }));
}

const BOOT_LOG = [
  '[OK] Hijacked render loop :: pid 4242',
  `[OK] Loaded FAANG, Quant & Defense interview banks (${QUESTIONS.length} prompts)`,
  '[OK] Grader online :: regex + alias engine, LLM hook armed',
  '[OK] Mounted computing stack 0m → 7,000m',
];

initMeter();
menu();
runIntro(BOOT_LOG, () => $('#go')?.focus());
