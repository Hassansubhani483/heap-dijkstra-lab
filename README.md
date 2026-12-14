# Heap Dijkstra Lab

Binary, Fibonacci and hollow heaps with Dijkstra experiments and a React visualiser.

## Problem and motivation

This Design and Analysis of Algorithms coursework project explores binary, Fibonacci and hollow heaps with Dijkstra experiments and a React visualiser. The portfolio copy documents the implementation and its limits without claiming production readiness.

## Approach

Three heap implementations share shortest-path and operation-comparison workflows. The web interface demonstrates heap behaviour.

**Stack:** Python, NumPy, Matplotlib, React, TypeScript, Vite.

## Dataset

Optional Hongkong, Shanghai and Chongqing road-network files; acquisition and redistribution rights must be confirmed. The Python script has a seeded synthetic fallback.

## Results

All 50 existing Python checks passed, including three heap implementations, 5,000-key ordering checks and Dijkstra agreement. Vite production build and TypeScript --noEmit passed. npm audit fix updated compatible dependencies; final audit reported zero vulnerabilities at check time. This is not proof of comprehensive security. Frontend numeric charts are simulated illustration data, not measured outcomes. See [VALIDATION.md](VALIDATION.md).

## Install and run

Run from the repository root unless the notebook instructions say otherwise. C/POSIX projects target Linux or WSL; install the compiler/development libraries required by the build file. Python projects should use a fresh virtual environment.

```bash
python -m pip install -r requirements.txt
python test_heaps.py
npm ci
npm run build
npm run dev
```

Python requirements specify compatible ranges, not a fully pinned training environment. Only checks in VALIDATION.md have been run; full training and database integration are not implied.

## Project structure

- `.DS_Store`
- `.gitignore`
- `daa_output /`
- `data /`
- `index.html`
- `LICENSE`
- `package-lock.json`
- `package.json`
- `public /`
- `README.txt`
- `requirements.txt`
- `results /`
- `src /`
- `test_heaps.py`
- `tsconfig.json`
- `vite.config.ts`

## Limitations and future work

The frontend contains simulated illustration values, not measured benchmark results. Historical plots have no complete raw-run provenance and are not presented as validated measurements. Full road-network reproduction requires external data.

TODO: confirm exact dataset release/licensing, team contributions and any missing input files before making new empirical claims. See [AUDIT.md](AUDIT.md).

## Author and course

Hassan Subhani — BS Artificial Intelligence, FAST-NUCES. Course: Design and Analysis of Algorithms; source: Google Classroom coursework/local submission copies.

[GitHub](https://github.com/Hassansubhani483) · LinkedIn: TODO — provide your verified profile URL.

Original algorithms are retained. Portfolio changes cover packaging, configuration, documentation and checks. Course scaffolding and third-party dependencies retain their original rights; MIT covers original contributions only. Existing AI-assistance disclosures are preserved where available; this portfolio cleanup was AI-assisted. TODO: confirm individual/team roles.
