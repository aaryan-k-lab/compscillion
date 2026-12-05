import { test } from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS } from '../src/data/questions.js';
import { localGrade, gradeAnswerWithLLM, snapToTier } from '../src/game/grader.js';
import { companyAccuracy } from '../src/ui/summary.js';

const q = fragment => {
  const found = QUESTIONS.find(x => x.prompt.includes(fragment));
  assert.ok(found, `no question matching "${fragment}"`);
  return found;
};

test('aliases and code idioms grade to the right tier', () => {
  const cases = [
    ['lowest set bit', 'x & (x - 1)', 100],
    ['lowest set bit', 'n&=n-1', 100],
    ['heart of most lock-free', 'Compare-And-Swap', 75],
    ['heart of most lock-free', 'CAS', 75],
    ['heart of most lock-free', 'lock cmpxchg', 100],
    ['lower bound', 'O(n log n)', 75],
    ['lower bound', 'nlogn', 75],
    ['lower bound', 'Omega(n log n)', 100],
    ['etcd', 'Raft', 100],
    ['two heads', '6', 100],
    ['Cassandra', 'LSM-tree', 100],
  ];
  for (const [frag, answer, points] of cases) assert.equal(localGrade(q(frag), answer), points, `${frag}: ${answer}`);
});

test('near-miss strings are rejected', () => {
  assert.equal(localGrade(q('etcd'), 'draft'), 0);
  assert.equal(localGrade(q('Cassandra'), 'Omega(n log n)'), 0);
  assert.equal(localGrade(q('etcd'), '   '), 0);
});

test('every question has a regex for its own best answer', () => {
  for (const question of QUESTIONS) {
    assert.ok(localGrade(question, question.best) >= 75, `best answer under-graded: ${question.prompt}`);
  }
});

test('every filter group can fill a 7-prompt run', () => {
  for (const g of ['faang', 'quant', 'defense']) {
    assert.ok(QUESTIONS.filter(x => x.group === g).length >= 7, g);
  }
});

test('LLM hook is used only when the local bank rejects, and snaps to tiers', async () => {
  const llm = async () => ({ score: 70 });
  assert.equal(await gradeAnswerWithLLM(q('etcd'), 'Raft', llm), 100);
  assert.equal(await gradeAnswerWithLLM(q('etcd'), 'viewstamped replication', llm), 75);
  assert.equal(await gradeAnswerWithLLM(q('etcd'), 'xyz', async () => { throw new Error('down'); }), 0);
  assert.deepEqual([95, 70, 40, 12, 3].map(snapToTier), [100, 75, 40, 15, 0]);
});

test('company accuracy counts multi-company questions for each company', () => {
  const res = [
    { q: { companies: ['Google', 'Amazon'] }, p: 100 },
    { q: { companies: ['Google'] }, p: 0 },
  ];
  assert.deepEqual(companyAccuracy(res), [['Google', 50], ['Amazon', 100]]);
});
