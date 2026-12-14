================================================================================
 HEAP STRUCTURES IN DIJKSTRA'S ALGORITHM — DAA PROJECT
 Roll Number: i220483
================================================================================

1. OVERVIEW
-----------
This project implements three priority queue structures from scratch and
integrates them into Dijkstra's algorithm for shortest path computation:

  • Binary Heap      — array-backed min-heap, O(log n) decrease-key
  • Fibonacci Heap   — lazy consolidation, O(1) amortised decrease-key
  • Hollow Heap      — lazy deletion via hollow nodes, O(1) amortised decrease-key

The algorithm is benchmarked on Chinese road-network datasets:
  - Hongkong.road-d   (43,620 vertices,   91,542 edges)
  - Shanghai.road-d   (390,171 vertices,  855,982 edges)
  - Chongqing.road-d  (1,185,464 vertices, 2,428,866 edges)


2. REQUIREMENTS
---------------
  • Python 3.10 or later
  • numpy        (pip install numpy)
  • matplotlib   (pip install matplotlib)

  No other external libraries are required. All heap implementations are
  written from scratch — no library heap classes are used.


3. FILE STRUCTURE
-----------------
  .
  ├── public/
  │   └── heap_dijkstra_colab.py    ← Main script (runs in Colab or locally)
  ├── test_heaps.py                 ← Test suite (correctness + performance)
  ├── data/
  │   └── Data/
  │       ├── Hongkong.road-d       ← Dataset 1
  │       ├── Shanghai.road-d       ← Dataset 2
  │       └── Chongqing.road-d      ← Dataset 3
  ├── README.txt                    ← This file
  └── src/                          ← React front-end (presentation website)


4. HOW TO RUN
-------------

  A) Run in Google Colab (recommended):
     1. Upload heap_dijkstra_colab.py to Colab
     2. Upload dataset ZIP and extract to /content/data/Data/
     3. Run:  %run /content/heap_dijkstra_colab.py
     4. Select dataset when prompted (e.g., type "1" or "all")

  B) Run locally:
     1. cd to project root
     2. Place datasets in data/Data/ folder
     3. Run:  python3 public/heap_dijkstra_colab.py
     4. Select dataset when prompted

  C) Run without datasets (synthetic fallback):
     If dataset files are not found, the script automatically generates
     a synthetic graph and runs experiments on that.


5. HOW TO RUN TESTS
--------------------
     python3 test_heaps.py

  This runs:
  - Correctness tests for all three heaps (insert, find_min, extract_min,
    decrease_key, delete)
  - Large-scale correctness test (5000 random keys)
  - Dijkstra integration test (verifies all heaps produce same distances)
  - Performance test (10,000 operations)
  - Structural stats verification


6. OUTPUT
---------
  After running, outputs are generated in:

  daa_output/
  ├── performance_report.txt       ← Full performance report
  └── figures/
      ├── exp_a_runtime.png        ← Experiment A: runtime comparison
      ├── exp_a_deckey_mem.png      ← Experiment A: decrease-key & memory
      ├── exp_a_trees.png           ← Experiment A: tree count
      ├── exp_b_operations.png      ← Experiment B: operation profiling
      ├── radar_comparison.png      ← Radar chart comparison
      ├── complexity_table.png      ← Theoretical complexity table
      └── dijkstra_complexity.png   ← Dijkstra complexity per heap

  A ZIP archive (DAA_Heaps_Output.zip) is auto-generated containing all outputs.


7. FRONT-END WEBSITE
--------------------
  The project includes a React/Vite presentation website:

  npm install
  npm run dev

  Then open http://localhost:5173 in your browser.

================================================================================
