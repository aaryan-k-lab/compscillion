export const TIME_PER_PROMPT = 40; // seconds
export const PROMPTS_PER_RUN = 7;
export const MAX_DEPTH = 7000; // metres; 10m per point

export const TIERS = {
  0: 'Segfault / TLE',
  15: 'Brute Force',
  40: 'Optimal O(n)',
  75: 'Staff Engineer',
  100: 'One in a CompScillion',
};

export const STACK = [
  [0, 'User Space / Browser'],
  [1500, 'API Gateway'],
  [3500, 'Distributed Storage'],
  [5500, 'OS Kernel'],
  [7000, 'Bare Metal / Silicon'],
];

export const GROUPS = [
  ['all', 'All'],
  ['faang', 'FAANG'],
  ['quant', 'Quant / HFT'],
  ['defense', 'Defense / Systems'],
];

export const layerAt = m => STACK.filter(([d]) => d <= m).pop();
