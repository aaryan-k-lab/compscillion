import { STACK, MAX_DEPTH, layerAt } from '../config.js';
import { $, fmt } from '../utils/dom.js';

// Layers sit between 56px from the top and 26px from the bottom of the meter.
const pos = m => `calc(56px + (100% - 82px) * ${Math.min(m, MAX_DEPTH) / MAX_DEPTH})`;

export function initMeter() {
  $('#lays').innerHTML = STACK.map(([d, name]) =>
    `<div class="lay" data-d="${d}" style="top:${pos(d)}"><b>${name}</b>${fmt(d)}m</div>`).join('');
  setDepth(0);
}

export function setDepth(m) {
  $('#pkt').style.top = pos(m);
  $('#depth').textContent = fmt(m) + 'm';
  const [reached] = layerAt(m);
  document.querySelectorAll('.lay').forEach(l => l.classList.toggle('on', +l.dataset.d === reached));
}
