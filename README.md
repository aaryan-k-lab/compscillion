<div align="center">

# CompScillion

**A rapid-fire technical interview game for Computer Science majors.**

Seven prompts. Forty seconds each. The more precise your answer, the deeper you sink into the computing stack.

![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-f7df1e?logo=javascript&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-6-646cff?logo=vite&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-custom%20properties-1572b6?logo=css3&logoColor=white)
![Tests](https://img.shields.io/badge/tests-node%3Atest-339933?logo=node.js&logoColor=white)
![Dependencies](https://img.shields.io/badge/runtime%20deps-0-brightgreen)

<img src="docs/gameplay.png" alt="CompScillion gameplay: a prompt card with countdown timer beside the descent meter" width="860">

</div>

---

## Table of contents

- [Overview](#overview)
- [Features](#features)
- [Screenshots](#screenshots)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [How it works](#how-it-works)
- [Project structure](#project-structure)
- [Testing](#testing)
- [Adding questions](#adding-questions)
- [LLM grading hook](#llm-grading-hook)
- [Deployment](#deployment)

## Overview

Most interview prep is either flashcards (too slow) or full LeetCode problems (too long). CompScillion sits in between: short, timed prompts drawn from the kinds of questions asked at **Big Tech** (Google, Amazon, Meta), **Quant / HFT** firms (IMC Trading, Jane Street) and **Defense / Aerospace** companies (RTX / Raytheon).

It rewards **precision**, not just correctness. Answering "hash map" when the interviewer wanted "hash map + doubly linked list" still scores, but far less. Every answer moves a packet down a visual model of the computing stack, from the browser to bare silicon.

## Features

- **Timed rounds.** 7 prompts per run with a 40-second countdown that turns amber at 15s and red at 5s.
- **No-penalty guessing.** Submit as many times as you like; the first accepted answer advances you instantly. Time out and it's a `Segfault / TLE`.
- **Five precision tiers.** Answers score 0, 15, 40, 75 or 100 points, at 10m of depth per point:

  | Points | Depth | Tier | Example |
  | --- | --- | --- | --- |
  | 0 | 0m | Segfault / TLE | Time ran out |
  | 15 | 150m | Brute Force | "hash map", "mutex" |
  | 40 | 400m | Optimal O(n) | a solid textbook answer |
  | 75 | 750m | Staff Engineer | "CAS", "LRU cache", `O(n log n)` |
  | 100 | 1,000m | One in a CompScillion | `x & (x - 1)`, `lock cmpxchg`, unlocks an Interviewer Note |

- **Alias-aware grading.** `Compare-And-Swap`, `compare and swap` and `CAS` all match. So do `O(n log n)` and `nlogn`, and `x & (x - 1)` and `n&=n-1`.
- **Company tracks.** Filter by All, FAANG, Quant / HFT or Defense / Systems. Every prompt shows its category and company tags, e.g. `[Low-Level / C++ • IMC Trading]`.
- **Descent meter.** A packet sinks through User Space → API Gateway → Distributed Storage → OS Kernel → Bare Metal (7,000m).
- **Interview scorecard.** Accuracy per company, every 100-point answer you missed with the reasoning behind it, and a copyable share block.
- **"Hijack" intro.** A cheerful trivia screen glitches, rains hex and assembly, cracks apart and boots into the terminal. Skippable, and it plays only once per browser session.
- **Accessible by default.** Keyboard-first play, visible focus, 44px touch targets, and `prefers-reduced-motion` turns off all animation.

## Screenshots

| Intro takeover | Track select |
| --- | --- |
| <img src="docs/intro.png" alt="Intro: the trivia screen glitching under falling code" width="420"> | <img src="docs/menu.png" alt="Menu with company filter pills and scoring tiers" width="420"> |

<details>
<summary><strong>Interview scorecard</strong></summary>
<br>
<img src="docs/scorecard.png" alt="End-of-run scorecard with per-company accuracy and missed answers" width="760">
</details>

## Tech stack

| Layer | Choice | Why |
| --- | --- | --- |
| Language | Vanilla JavaScript (ES modules) | No framework needed for four screens; nothing to hydrate, tiny bundle (~10 kB gzipped JS). |
| Build / dev server | [Vite 6](https://vite.dev) | Instant hot reload in development and a hashed, minified static build. The only dependency. |
| Styling | Plain CSS with custom properties | Design tokens in `base.css`; feature styles split by screen. No preprocessor. |
| Typography | IBM Plex Mono + IBM Plex Sans, Baloo 2 (intro) | Via Google Fonts. |
| Graphics | CSS animations, `clip-path`, Canvas 2D | Glitch, crack and CRT sweep in CSS; code rain on a canvas. |
| Testing | `node:test` + `node:assert` | Built into Node, so there's no test framework to install. The grader is DOM-free so it runs in Node directly. |
| State | In memory + `sessionStorage` | Remembers your track and whether you've seen the intro. Every storage access is wrapped so private mode can't break the game. |

## Getting started

**Prerequisites:** Node.js 18 or newer.

```bash
git clone https://github.com/aaryan-k-lab/compscillion.git
cd compscillion
npm install
npm run dev
```

Then open http://localhost:5173.

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server with hot reload |
| `npm run build` | Build the production site into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the grader and scoring tests |

## How it works

```
 menu.js ──start──▶ play.js ──each answer──▶ grader.js
    ▲                  │  │                      │
    │                  │  └──── setDepth() ──▶ meter.js
    │                  ▼
    └──change track── summary.js
```

1. **`main.js`** filters the question bank by track, shuffles it, and takes 7 questions.
2. **`play.js`** renders each prompt, runs the timer, and sends every submission to the grader. An accepted answer (any score above 0) records the points and advances; a rejected one shakes the input and lets you try again.
3. **`grader.js`** normalizes the answer into two forms: whitespace removed, and also `- _ . ' \` "` removed. It then tests each of the question's regex tiers from best to worst, and the first match wins.
4. **`meter.js`** moves the packet to `score × 10` metres and highlights the deepest layer reached.
5. **`summary.js`** builds the scorecard: per-company accuracy (points earned ÷ points possible, counting multi-company questions for each company) and the 100-point answers you missed.

## Project structure

```
compscillion/
├── index.html               # App shell: terminal header, card, meter
├── public/
│   └── favicon.svg
├── src/
│   ├── main.js              # Entry point; wires menu → run → scorecard
│   ├── config.js            # Timer, run length, tiers, stack layers, tracks
│   ├── data/
│   │   └── questions.js     # The question bank (27 prompts)
│   ├── game/
│   │   └── grader.js        # Normalization, regex tiers, LLM hook (no DOM)
│   ├── ui/
│   │   ├── intro.js         # "Hijack" intro sequence
│   │   ├── menu.js          # Track pills and start button
│   │   ├── play.js          # Prompt card, timer, submissions
│   │   ├── summary.js       # Interview scorecard
│   │   └── meter.js         # Descent meter
│   ├── utils/
│   │   └── dom.js           # $, HTML escaping, number format, safe storage
│   └── styles/
│       ├── base.css         # Design tokens, resets, tier colours
│       ├── intro.css        # Intro animation
│       └── game.css         # Terminal, card, meter, scorecard
├── tests/
│   └── grader.test.js
└── docs/                    # README screenshots
```

## Testing

```bash
npm test
```

The suite covers:

- Aliases and code idioms grade to the right tier (`CAS`, `nlogn`, `x & (x - 1)`, …).
- Near-misses are rejected. `draft` doesn't count as `Raft`, and `Omega(n log n)` isn't accepted for an unrelated storage question.
- **Every question's own best answer scores 75 or higher**, which catches a broken regex the moment you add a question.
- Every track has at least 7 questions, so a filtered run is always full length.
- The LLM hook is only called when the local bank rejects an answer, its score snaps to the right tier, and an LLM error scores 0 instead of crashing.
- Per-company accuracy counts multi-company questions correctly.

## Adding questions

Add a row to `src/data/questions.js`:

```js
['quant', 'Low-Level / C++', ['IMC Trading'], 'Prompt text…',
  [[100, /exactterm/], [75, /goodterm/], [15, /buzzword/]],
  'Best answer shown on a miss',
  'One-sentence interviewer note explaining why firms ask it.'],
```

| Field | Notes |
| --- | --- |
| group | `'faang'`, `'quant'` or `'defense'`; drives the track filter |
| category | Shown in the badge, e.g. `System Design` |
| companies | One or more tags; each gets its own accuracy row on the scorecard |
| tiers | `[points, regex]` pairs, **best first** |
| best | Shown when the player misses the 100-point answer |
| note | Shown when the player nails it |

**Writing patterns:** answers are lowercased and stripped of whitespace before matching, and tested again with `- _ . ' \` "` removed. So write `/compareandswap/`, not `/compare and swap/`. Anchor short tokens (`/^cas$/`) so they don't match inside longer words. Run `npm test` afterwards.

## LLM grading hook

The regex bank is fast and deterministic, but it can't judge free-form answers. `gradeAnswerWithLLM(question, answer)` in `src/game/grader.js` grades with the local bank first. Only when the bank rejects an answer, and a grader is registered, does it call:

```js
window.LLM_GRADER = async (promptText, answer) => {
  const res = await fetch('/api/grade', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ promptText, answer }),
  });
  return res.json(); // { score: 0–100 }
};
```

The score snaps to a tier: ≥90 → 100, ≥65 → 75, ≥35 → 40, ≥10 → 15, otherwise 0. Any error scores 0, so a flaky API can't break a run.

> **Keep API keys server-side.** Route the call through your own backend; anything shipped to the browser is public.

## Deployment

`npm run build` outputs a static site in `dist/`, with no server required. It deploys as-is to GitHub Pages, Netlify, Vercel or Cloudflare Pages.

For GitHub Pages at `https://<user>.github.io/compscillion/`, set the base path when building:

```bash
npx vite build --base=/compscillion/
```

---

<div align="center">
<sub>© 2026 aaryan-k-lab. All rights reserved.</sub>
</div>
