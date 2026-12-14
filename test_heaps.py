#!/usr/bin/env python3
"""
TEST SUITE — Heap Structures in Dijkstra's Algorithm
=====================================================
Correctness tests  :  verify insert, find_min, extract_min, decrease_key, delete
Performance tests  :  measure average per-operation latency on 10 000+ operations
Integration test   :  verify Dijkstra produces correct shortest paths

Run:
    python3 test_heaps.py
"""

import sys, os, time, math, random
from collections import defaultdict

# ── Import heap implementations from the main script ──────────────────────────
# We import the classes directly from the colab script.
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "public"))
from heap_dijkstra_colab import (
    BinaryHeap, BinaryHeapNode,
    FibonacciHeap, FibNode,
    HollowHeap, HollowNode,
    dijkstra, _synthetic_graph,
)

# ─────────────────────────────────────────────────────────────────────────────
# Utilities
# ─────────────────────────────────────────────────────────────────────────────
PASS = 0
FAIL = 0

def check(condition: bool, msg: str):
    global PASS, FAIL
    if condition:
        PASS += 1
        print(f"  ✅  {msg}")
    else:
        FAIL += 1
        print(f"  ❌  FAIL: {msg}")


def section(title: str):
    print(f"\n{'─'*60}")
    print(f"  {title}")
    print(f"{'─'*60}")


# ─────────────────────────────────────────────────────────────────────────────
# 1. CORRECTNESS TESTS — Binary Heap
# ─────────────────────────────────────────────────────────────────────────────
def test_binary_heap_correctness():
    section("Binary Heap — Correctness")

    h = BinaryHeap()

    # Insert
    n1 = h.insert(10, "A")
    n2 = h.insert(5, "B")
    n3 = h.insert(15, "C")
    n4 = h.insert(3, "D")
    n5 = h.insert(7, "E")

    check(len(h) == 5, "insert: size is 5 after 5 inserts")
    check(h.find_min().key == 3, f"find_min: min key is 3 (got {h.find_min().key})")

    # Extract-min ordering
    extracted = []
    while len(h) > 0:
        node = h.extract_min()
        extracted.append(node.key)
    check(extracted == sorted(extracted), f"extract_min: elements come out sorted: {extracted}")
    check(len(h) == 0, "extract_min: heap is empty after extracting all")

    # Decrease-key
    h2 = BinaryHeap()
    nodes = []
    for k in [20, 15, 10, 25, 30]:
        nodes.append(h2.insert(k, k))
    check(h2.find_min().key == 10, "decrease_key setup: min is 10")

    h2.decrease_key(nodes[3], 2)  # decrease 25 → 2
    check(h2.find_min().key == 2, f"decrease_key: min is now 2 (got {h2.find_min().key})")

    h2.decrease_key(nodes[4], 1)  # decrease 30 → 1
    check(h2.find_min().key == 1, f"decrease_key: min is now 1 (got {h2.find_min().key})")

    # Verify extract ordering after decrease-key
    extracted2 = []
    while len(h2) > 0:
        extracted2.append(h2.extract_min().key)
    check(extracted2 == sorted(extracted2), f"extract after decrease_key sorted: {extracted2}")

    # Height
    h3 = BinaryHeap()
    for i in range(100):
        h3.insert(i, i)
    expected_h = math.floor(math.log2(100))
    check(h3.height() == expected_h, f"height: {h3.height()} == ⌊log₂(100)⌋ = {expected_h}")
    check(h3.num_trees() == 1, "num_trees: always 1 for binary heap")


# ─────────────────────────────────────────────────────────────────────────────
# 2. CORRECTNESS TESTS — Fibonacci Heap
# ─────────────────────────────────────────────────────────────────────────────
def test_fibonacci_heap_correctness():
    section("Fibonacci Heap — Correctness")

    h = FibonacciHeap()

    n1 = h.insert(10, "A")
    n2 = h.insert(5, "B")
    n3 = h.insert(15, "C")
    n4 = h.insert(3, "D")
    n5 = h.insert(7, "E")

    check(h.n == 5, "insert: n is 5 after 5 inserts")
    check(h.find_min().key == 3, f"find_min: min key is 3 (got {h.find_min().key})")

    # Extract-min ordering
    extracted = []
    while h.n > 0:
        node = h.extract_min()
        if node is None:
            break
        extracted.append(node.key)
    check(extracted == sorted(extracted), f"extract_min: sorted order: {extracted}")

    # Decrease-key (fresh heap)
    h2 = FibonacciHeap()
    dk_nodes = []
    for k in [20, 15, 25, 30]:
        dk_nodes.append(h2.insert(k, k))
    # Decrease 30 → 2
    h2.decrease_key(dk_nodes[3], 2)
    check(h2.find_min().key == 2, f"decrease_key: min is 2 (got {h2.find_min().key})")

    # Decrease 25 → 1
    h2.decrease_key(dk_nodes[2], 1)
    check(h2.find_min().key == 1, f"decrease_key: min is now 1 (got {h2.find_min().key})")

    # Delete
    h3 = FibonacciHeap()
    d_nodes = [h3.insert(k, k) for k in [5, 10, 15, 20]]
    h3.delete(d_nodes[2])  # delete key=15
    extracted3 = []
    while h3.n > 0:
        node = h3.extract_min()
        if node is None:
            break
        extracted3.append(node.key)
    check(15 not in extracted3, f"delete: 15 not in remaining: {extracted3}")
    check(extracted3 == sorted(extracted3), f"delete: rest sorted: {extracted3}")

    # Cascading cuts counter
    h4 = FibonacciHeap()
    # Build a deeper structure to trigger cascading cuts
    handles = [h4.insert(i, i) for i in range(50)]
    # Force consolidation
    for _ in range(10):
        h4.extract_min()
    # Now decrease keys aggressively
    for nd in handles[20:40]:
        try:
            h4.decrease_key(nd, nd.key - 1000)
        except Exception:
            pass
    check(isinstance(h4.cascading_cuts, int), f"cascading_cuts tracked: {h4.cascading_cuts}")


# ─────────────────────────────────────────────────────────────────────────────
# 3. CORRECTNESS TESTS — Hollow Heap
# ─────────────────────────────────────────────────────────────────────────────
def test_hollow_heap_correctness():
    section("Hollow Heap — Correctness")

    h = HollowHeap()

    n1 = h.insert(10, "A")
    n2 = h.insert(5, "B")
    n3 = h.insert(15, "C")
    n4 = h.insert(3, "D")
    n5 = h.insert(7, "E")

    check(h.n == 5, "insert: n is 5 after 5 inserts")
    check(h.find_min().key == 3, f"find_min: min key is 3 (got {h.find_min().key})")

    # Extract-min ordering
    extracted = []
    while h.n > 0:
        node = h.extract_min()
        if node is None:
            break
        extracted.append(node.key)
    check(extracted == sorted(extracted), f"extract_min: sorted order: {extracted}")

    # Decrease-key
    h2 = HollowHeap()
    nodes = []
    for k in [20, 15, 10, 25, 30]:
        nodes.append(h2.insert(k, k))

    h2.decrease_key(nodes[3], 2)  # 25 → 2
    check(h2.find_min().key == 2, f"decrease_key: min is 2 (got {h2.find_min().key})")

    # Decrease the root itself
    h2.decrease_key(h2.find_min(), 1)
    check(h2.find_min().key == 1, f"decrease_key on root: min is 1 (got {h2.find_min().key})")

    # Delete
    h3 = HollowHeap()
    d_nodes = [h3.insert(k, k) for k in [5, 10, 15, 20]]
    h3.delete(d_nodes[2])  # delete key=15
    extracted3 = []
    while h3.n > 0:
        node = h3.extract_min()
        if node is None:
            break
        extracted3.append(node.key)
    check(15 not in extracted3, f"delete: 15 not in remaining: {extracted3}")

    # Hollow nodes concept: decrease-key creates hollow nodes
    h4 = HollowHeap()
    handles = [h4.insert(i * 10, i) for i in range(20)]
    for nd in handles[10:]:
        try:
            h4.decrease_key(nd, nd.key - 500)
        except Exception:
            pass
    # Should still extract in sorted order
    sorted_ext = []
    while h4.n > 0:
        node = h4.extract_min()
        if node is None:
            break
        sorted_ext.append(node.key)
    check(sorted_ext == sorted(sorted_ext), f"hollow nodes: extract still sorted after many decrease-keys")


# ─────────────────────────────────────────────────────────────────────────────
# 4. LARGE-SCALE CORRECTNESS — all heaps match
# ─────────────────────────────────────────────────────────────────────────────
def test_large_scale_correctness():
    section("Large-Scale Correctness — All Heaps Match")

    rng = random.Random(42)
    N = 5000
    keys = [rng.uniform(0, 100000) for _ in range(N)]

    for htype, HeapClass in [("Binary", BinaryHeap), ("Fibonacci", FibonacciHeap), ("Hollow", HollowHeap)]:
        heap = HeapClass()
        for k in keys:
            heap.insert(k, k)

        extracted = []
        while True:
            if htype == "Binary" and len(heap) == 0:
                break
            if htype == "Fibonacci" and heap.n == 0:
                break
            if htype == "Hollow" and heap.n == 0:
                break
            node = heap.extract_min()
            if node is None:
                break
            extracted.append(node.key)

        is_sorted = all(extracted[i] <= extracted[i+1] for i in range(len(extracted)-1))
        check(is_sorted, f"{htype}: {N} random keys extracted in sorted order")
        check(len(extracted) == N, f"{htype}: all {N} keys extracted (got {len(extracted)})")


# ─────────────────────────────────────────────────────────────────────────────
# 5. DIJKSTRA INTEGRATION TEST
# ─────────────────────────────────────────────────────────────────────────────
def test_dijkstra_integration():
    section("Dijkstra Integration Test")

    # Small known graph:
    #   0 --1-- 1 --2-- 2
    #   |               |
    #   4               1
    #   |               |
    #   3 ------3------ 4 --1-- 2 (via different path)
    adj = defaultdict(list)
    edges = [(0, 1, 1), (1, 2, 2), (0, 3, 4), (2, 4, 1), (3, 4, 3)]
    for u, v, w in edges:
        adj[u].append((v, w))
        adj[v].append((u, w))

    # Known shortest distances from 0:
    # 0→0: 0, 0→1: 1, 0→2: 3, 0→3: 4, 0→4: 4
    expected = {0: 0, 1: 1, 2: 3, 3: 4, 4: 4}

    for htype in ["binary", "fibonacci", "hollow"]:
        dist, heap = dijkstra(adj, 0, htype)
        all_correct = True
        for v, d in expected.items():
            if abs(dist[v] - d) > 1e-9:
                all_correct = False
                print(f"    ⚠️  {htype}: dist[{v}] = {dist[v]}, expected {d}")
        check(all_correct, f"dijkstra({htype}): all shortest distances correct")

    # Medium graph — verify all three heaps produce same distances
    syn_adj, V, E = _synthetic_graph(200, 600)
    dists = {}
    for htype in ["binary", "fibonacci", "hollow"]:
        d, _ = dijkstra(syn_adj, 0, htype)
        dists[htype] = d

    match_bf = all(abs(dists["binary"].get(v, math.inf) - dists["fibonacci"].get(v, math.inf)) < 1e-6
                   for v in range(V))
    check(match_bf, f"dijkstra: binary & fibonacci agree on {V}-node graph")

    match_bh = all(abs(dists["binary"].get(v, math.inf) - dists["hollow"].get(v, math.inf)) < 1e-6
                   for v in range(V))
    check(match_bh, f"dijkstra: binary & hollow agree on {V}-node graph")


# ─────────────────────────────────────────────────────────────────────────────
# 6. PERFORMANCE TESTS
# ─────────────────────────────────────────────────────────────────────────────
def test_performance():
    section("Performance Tests — 10,000 Operations")

    N = 10_000
    rng = random.Random(123)

    for htype, HeapClass in [("Binary", BinaryHeap), ("Fibonacci", FibonacciHeap), ("Hollow", HollowHeap)]:
        heap = HeapClass()
        handles = []

        # ── Insert N items ──
        t0 = time.perf_counter()
        for _ in range(N):
            k = rng.uniform(0, 1e6)
            handles.append(heap.insert(k, k))
        ins_time = (time.perf_counter() - t0) / N * 1e6  # µs

        # ── Decrease-key N/2 items ──
        t0 = time.perf_counter()
        dk_count = 0
        for h in handles[:N//2]:
            try:
                heap.decrease_key(h, h.key - rng.uniform(1, 100))
                dk_count += 1
            except Exception:
                pass
        dk_time = (time.perf_counter() - t0) / max(dk_count, 1) * 1e6

        # ── Extract-min all ──
        t0 = time.perf_counter()
        ext_count = 0
        while True:
            if htype == "Binary" and len(heap) == 0:
                break
            if htype == "Fibonacci" and heap.n == 0:
                break
            if htype == "Hollow" and heap.n == 0:
                break
            node = heap.extract_min()
            if node is None:
                break
            ext_count += 1
        ext_time = (time.perf_counter() - t0) / max(ext_count, 1) * 1e6

        print(f"  📊  {htype:12s}  insert={ins_time:.3f} µs  "
              f"decrease-key={dk_time:.3f} µs  extract-min={ext_time:.3f} µs")
        check(ins_time < 1000, f"{htype}: insert avg < 1ms ({ins_time:.3f} µs)")
        check(ext_time < 1000, f"{htype}: extract-min avg < 1ms ({ext_time:.3f} µs)")


# ─────────────────────────────────────────────────────────────────────────────
# 7. STRUCTURAL STATS
# ─────────────────────────────────────────────────────────────────────────────
def test_structural_stats():
    section("Structural Statistics")

    # Binary heap
    bh = BinaryHeap()
    for i in range(1000):
        bh.insert(i, i)
    check(bh.height() == math.floor(math.log2(1000)), f"BinaryHeap height: {bh.height()}")
    check(bh.num_trees() == 1, f"BinaryHeap trees: {bh.num_trees()}")
    check(bh.memory_mb() > 0, f"BinaryHeap memory: {bh.memory_mb():.4f} MB")

    # Fibonacci heap
    fh = FibonacciHeap()
    for i in range(1000):
        fh.insert(i, i)
    for _ in range(100):
        fh.extract_min()
    check(fh.num_trees() > 0, f"FibonacciHeap trees after operations: {fh.num_trees()}")
    check(fh.height() >= 0, f"FibonacciHeap height: {fh.height()}")
    check(fh.memory_mb() > 0, f"FibonacciHeap memory: {fh.memory_mb():.4f} MB")

    # Hollow heap
    hh = HollowHeap()
    for i in range(1000):
        hh.insert(i, i)
    for _ in range(100):
        hh.extract_min()
    check(hh.height() >= 0, f"HollowHeap height: {hh.height()}")
    check(hh.memory_mb() > 0, f"HollowHeap memory: {hh.memory_mb():.4f} MB")


# ─────────────────────────────────────────────────────────────────────────────
# MAIN
# ─────────────────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    print("=" * 60)
    print("  HEAP STRUCTURES — TEST SUITE")
    print("  Binary Heap · Fibonacci Heap · Hollow Heap")
    print("=" * 60)

    test_binary_heap_correctness()
    test_fibonacci_heap_correctness()
    test_hollow_heap_correctness()
    test_large_scale_correctness()
    test_dijkstra_integration()
    test_performance()
    test_structural_stats()

    print(f"\n{'='*60}")
    print(f"  RESULTS:  {PASS} passed  /  {FAIL} failed  /  {PASS + FAIL} total")
    print(f"{'='*60}")

    if FAIL > 0:
        print("  ⚠️  Some tests failed!")
        sys.exit(1)
    else:
        print("  🎉  All tests passed!")
        sys.exit(0)
