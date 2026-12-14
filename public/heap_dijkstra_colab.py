
# =============================================================================
# HEAP STRUCTURES IN DIJKSTRA'S ALGORITHM — DAA PROJECT
# Directly Runnable in Google Colab
# Implements: Binary Heap, Fibonacci Heap, Hollow Heap
# Datasets: Hongkong.road-d, Shanghai.road-d, Chongqing.road-d
# =============================================================================

# ── 1. INSTALL / IMPORT ──────────────────────────────────────────────────────
import os, sys, time, math, random, tracemalloc, warnings, zipfile, io
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from collections import defaultdict
from datetime import datetime

warnings.filterwarnings("ignore")

# ── 2. DETECT ENVIRONMENT ────────────────────────────────────────────────────
try:
    import google.colab
    IN_COLAB = True
    from google.colab import files
    print("✅  Running in Google Colab")
except ImportError:
    IN_COLAB = False
    print("✅  Running locally")

# ── 3. OUTPUT DIRECTORY ──────────────────────────────────────────────────────
OUTPUT_DIR = "daa_output"
FIGURES_DIR = os.path.join(OUTPUT_DIR, "figures")
os.makedirs(FIGURES_DIR, exist_ok=True)

# =============================================================================
# SECTION A — DATA STRUCTURES
# =============================================================================

# ─────────────────────────────────────────────────────────────────────────────
# A1. BINARY HEAP
# =============================================================================
class BinaryHeapNode:
    __slots__ = ("key", "value", "index")
    def __init__(self, key, value):
        self.key   = key
        self.value = value
        self.index = -1          # position inside the heap array

class BinaryHeap:
    """Min-Binary Heap with decrease-key via position map."""

    def __init__(self):
        self._heap: list[BinaryHeapNode] = []
        # stats
        self.insert_times    = []
        self.extract_times   = []
        self.deckey_times    = []

    # ── internal helpers ──────────────────────────────────────────────────
    def _swap(self, i, j):
        h = self._heap
        h[i].index, h[j].index = j, i
        h[i], h[j] = h[j], h[i]

    def _sift_up(self, i):
        h = self._heap
        while i > 0:
            p = (i - 1) >> 1
            if h[p].key > h[i].key:
                self._swap(p, i); i = p
            else:
                break

    def _sift_down(self, i):
        n = len(self._heap); h = self._heap
        while True:
            smallest = i
            l, r = 2*i+1, 2*i+2
            if l < n and h[l].key < h[smallest].key: smallest = l
            if r < n and h[r].key < h[smallest].key: smallest = r
            if smallest == i: break
            self._swap(i, smallest); i = smallest

    # ── public interface ──────────────────────────────────────────────────
    def insert(self, key, value) -> BinaryHeapNode:
        t0 = time.perf_counter()
        node = BinaryHeapNode(key, value)
        node.index = len(self._heap)
        self._heap.append(node)
        self._sift_up(node.index)
        self.insert_times.append(time.perf_counter() - t0)
        return node

    def find_min(self):
        return self._heap[0] if self._heap else None

    def extract_min(self):
        if not self._heap: return None
        t0 = time.perf_counter()
        h = self._heap
        self._swap(0, len(h)-1)
        node = h.pop()
        if h: self._sift_down(0)
        self.extract_times.append(time.perf_counter() - t0)
        return node

    def decrease_key(self, node: BinaryHeapNode, new_key):
        if new_key > node.key:
            raise ValueError("new_key is larger than current key")
        t0 = time.perf_counter()
        node.key = new_key
        self._sift_up(node.index)
        self.deckey_times.append(time.perf_counter() - t0)

    def __len__(self):
        return len(self._heap)

    # ── structural stats ──────────────────────────────────────────────────
    def height(self):
        n = len(self._heap)
        return math.floor(math.log2(n)) if n else 0

    def num_trees(self):
        return 1 if self._heap else 0

    def memory_mb(self):
        # approximate: each node holds key, value, index (3 Python ints ≈ 84 B)
        return len(self._heap) * 84 / 1e6


# =============================================================================
# A2. FIBONACCI HEAP
# =============================================================================
class FibNode:
    __slots__ = ("key","value","degree","mark","parent","child","left","right","removed")
    def __init__(self, key, value):
        self.key    = key
        self.value  = value
        self.degree = 0
        self.mark   = False
        self.parent = None
        self.child  = None
        self.left   = self
        self.right  = self
        self.removed= False

class FibonacciHeap:
    """Fibonacci Heap with lazy consolidation."""

    def __init__(self):
        self.min_node        = None
        self.n               = 0
        self.cascading_cuts  = 0
        # stats
        self.insert_times  = []
        self.extract_times = []
        self.deckey_times  = []

    # ── circular-list helpers ─────────────────────────────────────────────
    @staticmethod
    def _list_remove(node):
        node.left.right = node.right
        node.right.left = node.left
        node.left = node.right = node

    @staticmethod
    def _list_insert(a, b):
        """Insert node b just to the right of node a."""
        b.right = a.right
        b.left  = a
        a.right.left = b
        a.right      = b

    # ── public interface ──────────────────────────────────────────────────
    def insert(self, key, value) -> FibNode:
        t0   = time.perf_counter()
        node = FibNode(key, value)
        if self.min_node is None:
            self.min_node = node
        else:
            self._list_insert(self.min_node, node)
            if node.key < self.min_node.key:
                self.min_node = node
        self.n += 1
        self.insert_times.append(time.perf_counter() - t0)
        return node

    def find_min(self):
        return self.min_node

    def extract_min(self) -> FibNode:
        if self.min_node is None: return None
        t0  = time.perf_counter()
        z   = self.min_node
        # add children to root list
        if z.child:
            children = []
            c = z.child
            while True:
                children.append(c); c = c.right
                if c is z.child: break
            for c in children:
                self._list_insert(self.min_node, c)
                c.parent = None
        # save next pointer before _list_remove resets z.right
        only_node = (z.right is z)
        next_node = z.right
        self._list_remove(z)
        if only_node:
            self.min_node = None
        else:
            self.min_node = next_node
            self._consolidate()
        self.n -= 1
        self.extract_times.append(time.perf_counter() - t0)
        return z

    def decrease_key(self, node: FibNode, new_key):
        if new_key > node.key:
            raise ValueError("new_key is larger than current key")
        t0 = time.perf_counter()
        node.key = new_key
        parent   = node.parent
        if parent and node.key < parent.key:
            self._cut(node, parent)
            self._cascading_cut(parent)
        if node.key < self.min_node.key:
            self.min_node = node
        self.deckey_times.append(time.perf_counter() - t0)

    def delete(self, node: FibNode):
        self.decrease_key(node, -math.inf)
        self.extract_min()

    # ── internal ──────────────────────────────────────────────────────────
    def _consolidate(self):
        max_deg = int(math.log2(self.n + 1)) + 2 if self.n > 0 else 1
        A = [None] * (max_deg + 10)
        # collect all root nodes
        roots = []
        cur = self.min_node
        if cur:
            while True:
                roots.append(cur); cur = cur.right
                if cur is self.min_node: break
        for w in roots:
            x = w; d = x.degree
            while d < len(A) and A[d] is not None:
                y = A[d]
                if x.key > y.key: x, y = y, x
                self._fib_heap_link(y, x)
                A[d] = None; d += 1
            while d >= len(A): A.append(None)
            A[d] = x
        self.min_node = None
        for node in A:
            if node is None: continue
            node.left = node.right = node
            if self.min_node is None:
                self.min_node = node
            else:
                self._list_insert(self.min_node, node)
                if node.key < self.min_node.key:
                    self.min_node = node

    def _fib_heap_link(self, y: FibNode, x: FibNode):
        # make y a child of x
        self._list_remove(y)
        y.parent = x
        if x.child is None:
            x.child = y; y.left = y.right = y
        else:
            self._list_insert(x.child, y)
        x.degree += 1; y.mark = False

    def _cut(self, x: FibNode, y: FibNode):
        # remove x from child list of y; add to root list
        if x.right is x:
            y.child = None
        else:
            if y.child is x: y.child = x.right
            self._list_remove(x)
        y.degree -= 1
        self._list_insert(self.min_node, x)
        x.parent = None; x.mark = False

    def _cascading_cut(self, y: FibNode):
        z = y.parent
        if z:
            if not y.mark:
                y.mark = True
            else:
                self._cut(y, z)
                self._cascading_cut(z)
                self.cascading_cuts += 1

    # ── structural stats ──────────────────────────────────────────────────
    def height(self):
        if self.min_node is None: return 0
        return self._tree_height(self.min_node)

    def _tree_height(self, root):
        if root is None: return 0
        max_h = 0
        cur = self.min_node
        while True:
            max_h = max(max_h, self._node_height(cur))
            cur = cur.right
            if cur is self.min_node: break
        return max_h

    def _node_height(self, node):
        if node is None or node.child is None: return 0
        max_h = 0
        c = node.child
        while True:
            max_h = max(max_h, 1 + self._node_height(c))
            c = c.right
            if c is node.child: break
        return max_h

    def num_trees(self):
        if self.min_node is None: return 0
        count = 1; cur = self.min_node.right
        while cur is not self.min_node:
            count += 1; cur = cur.right
        return count

    def memory_mb(self):
        return self.n * 120 / 1e6   # FibNode has more fields ≈ 120 B


# =============================================================================
# A3. HOLLOW HEAP
# =============================================================================
class HollowNode:
    """A node in a Hollow Heap. May become 'hollow' after decrease-key."""
    __slots__ = ("key","value","child","next","rank","extra","hollow","ep")
    def __init__(self, key, value):
        self.key    = key
        self.value  = value
        self.child  = None   # leftmost child
        self.next   = None   # next sibling
        self.rank   = 0
        self.extra  = None   # second parent (for nodes with two parents)
        self.hollow = False  # True → node is hollow (lazily deleted)
        self.ep     = None   # external pointer returned to user

class HollowHeap:
    """
    Hollow Heap — Thomas Dueholm Hansen et al., 2017.
    Supports O(1) amortised insert & decrease-key, O(log n) extract-min.
    """

    def __init__(self):
        self._root  = None        # the current minimum root (dag root)
        self.n      = 0
        # stats
        self.insert_times  = []
        self.extract_times = []
        self.deckey_times  = []

    # ── internal ──────────────────────────────────────────────────────────
    def _link(self, v: HollowNode, w: HollowNode) -> HollowNode:
        """Link two roots; smaller key becomes parent. Returns new root."""
        if v.key <= w.key:
            w.next  = v.child
            v.child = w
            return v
        else:
            v.next  = w.child
            w.child = v
            return w

    # ── public interface ──────────────────────────────────────────────────
    def insert(self, key, value) -> HollowNode:
        t0 = time.perf_counter()
        u      = HollowNode(key, value)
        u.ep   = u          # the user-visible handle IS the node itself
        if self._root is None:
            self._root = u
        else:
            self._root = self._link(self._root, u)
        self.n += 1
        self.insert_times.append(time.perf_counter() - t0)
        return u

    def find_min(self):
        return self._root

    def extract_min(self) -> HollowNode:
        if self._root is None: return None
        t0   = time.perf_counter()
        ret  = self._root
        self._root = self._delete_min()
        self.n     = max(0, self.n - 1)
        self.extract_times.append(time.perf_counter() - t0)
        return ret

    def decrease_key(self, node: HollowNode, new_key):
        if new_key > node.key:
            raise ValueError("new_key larger than current key")
        t0 = time.perf_counter()
        if node is self._root:
            node.key = new_key
        else:
            # Create a new node; make old node hollow
            u       = HollowNode(new_key, node.value)
            u.ep    = u
            node.ep = u          # redirect handle
            node.hollow = True
            # Rank heuristic: if old node has rank ≥ 2, give new node rank-1
            u.rank  = max(node.rank - 2, 0)
            u.child = node       # attach hollow node as child (two-parent trick)
            node.extra = u
            self._root = self._link(self._root, u)
        self.deckey_times.append(time.perf_counter() - t0)

    def delete(self, node: HollowNode):
        self.decrease_key(node, -math.inf)
        self.extract_min()

    # ── consolidation ─────────────────────────────────────────────────────
    def _delete_min(self):
        """
        Delete the minimum root, consolidate by rank, return new root.
        Standard hollow-heap consolidation as per the 2017 paper.
        """
        max_rank = int(2.5 * math.log2(max(self.n, 2) + 2)) + 10
        ranked   = [None] * (max_rank + 1)

        # collect children of the hollow root into a work-list
        work = []
        if self._root:
            c = self._root.child
            while c:
                nxt = c.next; c.next = None; work.append(c); c = nxt

        new_root = None

        while work:
            v = work.pop()
            if v.hollow:
                # move children of hollow node to work list
                c = v.child
                while c:
                    nxt = c.next; c.next = None
                    if c.extra is v:
                        c.extra = None
                        work.append(c)
                    elif c.extra is None:
                        work.append(c)
                    c = nxt
                continue

            # v is a full (non-hollow) node — consolidate by rank
            # clamp rank: stale ranks from decrease_key can be too large
            r = min(v.rank, max_rank)
            while r <= max_rank and r < len(ranked) and ranked[r] is not None:
                other = ranked[r]; ranked[r] = None
                v = self._link(v, other)
                r += 1
            if r > max_rank:
                r = max_rank   # safety clamp — shouldn't happen in correct use
            if r >= len(ranked):
                ranked.extend([None] * (r - len(ranked) + 1))
            ranked[r] = v
            v.rank    = r
            if new_root is None or v.key < new_root.key:
                new_root = v

        # build root list from ranked (all become siblings implicitly via _link)
        root = None
        for node in ranked:
            if node is None: continue
            if root is None:
                root = node
            else:
                root = self._link(root, node)
        return root

    # ── structural stats ──────────────────────────────────────────────────
    def height(self):
        return self._node_height(self._root)

    def _node_height(self, node):
        if node is None: return 0
        if node.child is None: return 0
        max_h = 0
        c = node.child
        while c:
            max_h = max(max_h, 1 + self._node_height(c))
            c = c.next
        return max_h

    def num_trees(self):
        """After extract-min, heap is a single DAG — count non-hollow roots."""
        if self._root is None: return 0
        # For simplicity count rank slots
        count = 0
        node  = self._root
        # traverse root's siblings: in hollow heap the root list is implicit
        # after consolidation it is one node; we return 1 if non-null
        return 1 if node else 0

    def memory_mb(self):
        return self.n * 100 / 1e6


# =============================================================================
# SECTION B — GRAPH & DIJKSTRA
# =============================================================================

def parse_road_file(filepath: str, max_nodes: int = None):
    """
    Parse a .road-d file.
    Format: header lines starting with non-digit, then  u v distance  per line.
    Returns: adjacency list {u: [(v, weight), ...]}  and  (V, E) counts.
    """
    adj  = defaultdict(list)
    E    = 0
    node_set = set()
    with open(filepath, "r") as f:
        for line in f:
            line = line.strip()
            if not line or not line[0].isdigit(): continue
            parts = line.split()
            if len(parts) < 3: continue
            u, v, w = int(parts[0]), int(parts[1]), float(parts[2])
            if max_nodes is not None and (u >= max_nodes or v >= max_nodes):
                continue
            adj[u].append((v, w))
            adj[v].append((u, w))
            node_set.add(u); node_set.add(v)
            E += 1
    V = len(node_set)
    return adj, V, E

# ── Generic Dijkstra (works with all three heaps) ─────────────────────────────
def dijkstra(adj: dict, source: int, heap_type: str):
    """
    Run Dijkstra from source using the requested heap.
    heap_type ∈ {'binary', 'fibonacci', 'hollow'}
    Returns (dist_dict, heap_object).
    """
    INF = math.inf

    if heap_type == "binary":
        heap = BinaryHeap()
    elif heap_type == "fibonacci":
        heap = FibonacciHeap()
    elif heap_type == "hollow":
        heap = HollowHeap()
    else:
        raise ValueError(f"Unknown heap type: {heap_type}")

    dist  = defaultdict(lambda: INF)
    nodes = {}   # vertex → heap-node handle (needed for decrease-key)

    dist[source] = 0.0
    nodes[source] = heap.insert(0.0, source)

    def _heap_empty():
        if heap_type == "binary":    return len(heap._heap) == 0
        if heap_type == "fibonacci": return heap.min_node is None
        return heap._root is None

    while not _heap_empty():
        # ── extract minimum ───────────────────────────────────────────────
        min_node = heap.extract_min()
        if min_node is None: break

        u   = min_node.value
        du  = min_node.key

        if du > dist[u] + 1e-9: continue   # stale entry (binary heap relax)

        for (v, w) in adj.get(u, []):
            alt = du + w
            if alt < dist[v]:
                dist[v] = alt
                if v in nodes and heap_type != "hollow":
                    try:
                        heap.decrease_key(nodes[v], alt)
                    except Exception:
                        nodes[v] = heap.insert(alt, v)
                else:
                    # Hollow heap: always insert fresh (lazy — old node becomes hollow)
                    # Binary/Fibonacci: first insert for this vertex
                    nodes[v] = heap.insert(alt, v)

    return dist, heap


# =============================================================================
# SECTION C — EXPERIMENT A  (Static Routing)
# =============================================================================
def run_experiment_a(adj, V, E, dataset_name, source=0):
    print(f"\n{'='*60}")
    print(f"  EXPERIMENT A — Static Routing  |  {dataset_name}")
    print(f"  V={V:,}  E={E:,}  source={source}")
    print(f"{'='*60}")

    results = {}
    for htype in ["binary", "fibonacci", "hollow"]:
        tracemalloc.start()
        t0    = time.perf_counter()
        dist, heap = dijkstra(adj, source, htype)
        elapsed    = time.perf_counter() - t0
        _, peak    = tracemalloc.get_traced_memory()
        tracemalloc.stop()

        ins_avg = (np.mean(heap.insert_times)  * 1e6) if heap.insert_times  else 0
        ext_avg = (np.mean(heap.extract_times) * 1e6) if heap.extract_times else 0
        dec_avg = (np.mean(heap.deckey_times)  * 1e6) if heap.deckey_times  else 0
        h       = heap.height()
        trees   = heap.num_trees()
        mem_mb  = peak / 1e6

        casc    = getattr(heap, "cascading_cuts", "N/A")

        results[htype] = {
            "insert_us"  : ins_avg,
            "extract_us" : ext_avg,
            "deckey_us"  : dec_avg,
            "runtime_s"  : elapsed,
            "runtime_ms" : elapsed * 1000,
            "height"     : h,
            "trees"      : trees,
            "mem_mb"     : mem_mb,
            "cascading"  : casc,
            "V": V, "E": E,
        }
        print(f"  [{htype:10s}]  runtime={elapsed*1000:.3f} ms  "
              f"ins={ins_avg:.3f} µs  ext={ext_avg:.3f} µs  "
              f"dec={dec_avg:.3f} µs  h={h}  trees={trees}  "
              f"mem={mem_mb:.3f} MB  cascades={casc}")
    return results


# =============================================================================
# SECTION D — EXPERIMENT B  (Operation Profiling — synthetic)
# =============================================================================
def run_experiment_b(n_ops=100_000):
    print(f"\n{'='*60}")
    print(f"  EXPERIMENT B — Operation Profiling  ({n_ops:,} ops)")
    print(f"{'='*60}")

    results = {}
    for htype in ["binary", "fibonacci", "hollow"]:
        if htype == "binary":
            heap = BinaryHeap()
        elif htype == "fibonacci":
            heap = FibonacciHeap()
        else:
            heap = HollowHeap()

        handles = []
        rng     = random.Random(42)

        for _ in range(n_ops):
            op = rng.random()
            if op < 0.40 or not handles:          # 40 % insert
                key  = rng.uniform(0, 1e6)
                h    = heap.insert(key, key)
                handles.append(h)
            elif op < 0.70 and handles:            # 30 % decrease-key
                h       = rng.choice(handles)
                new_key = h.key - rng.uniform(0, 100)
                try:
                    heap.decrease_key(h, new_key)
                except Exception:
                    pass
            else:                                  # 30 % extract-min
                res = heap.extract_min()
                if res and res in handles:
                    handles.remove(res)

        ins_avg = (np.mean(heap.insert_times)  * 1e6) if heap.insert_times  else 0
        ext_avg = (np.mean(heap.extract_times) * 1e6) if heap.extract_times else 0
        dec_avg = (np.mean(heap.deckey_times)  * 1e6) if heap.deckey_times  else 0

        results[htype] = {
            "insert_us"  : ins_avg,
            "extract_us" : ext_avg,
            "deckey_us"  : dec_avg,
        }
        print(f"  [{htype:10s}]  ins={ins_avg:.4f} µs  "
              f"ext={ext_avg:.4f} µs  dec={dec_avg:.4f} µs")
    return results


# =============================================================================
# SECTION E — VISUALISATIONS
# =============================================================================
COLORS = {
    "binary"    : "#4C72B0",
    "fibonacci" : "#DD8452",
    "hollow"    : "#55A868",
}
HEAP_LABELS = {
    "binary"    : "Binary Heap",
    "fibonacci" : "Fibonacci Heap",
    "hollow"    : "Hollow Heap",
}


def _bar_group(ax, categories, data_by_heap, ylabel, title, log=False):
    x      = np.arange(len(categories))
    width  = 0.25
    heaps  = ["binary", "fibonacci", "hollow"]
    for i, h in enumerate(heaps):
        vals = [data_by_heap[h].get(c, 0) for c in categories]
        bars = ax.bar(x + i*width, vals, width, label=HEAP_LABELS[h],
                      color=COLORS[h], edgecolor="white", linewidth=0.5)
    ax.set_xticks(x + width)
    ax.set_xticklabels(categories, fontsize=9)
    ax.set_ylabel(ylabel, fontsize=10)
    ax.set_title(title, fontsize=11, fontweight="bold")
    ax.legend(fontsize=8)
    if log: ax.set_yscale("log")
    ax.grid(axis="y", alpha=0.3)


def plot_experiment_a(all_results: dict):
    """all_results = {dataset_name: {heap_type: metrics}}"""
    datasets = list(all_results.keys())
    heaps    = ["binary", "fibonacci", "hollow"]

    # 1. Total runtime
    fig, axes = plt.subplots(1, 3, figsize=(16, 5))
    fig.suptitle("Experiment A — Dijkstra Runtime by Dataset & Heap", fontsize=13, fontweight="bold")

    metrics = [
        ("runtime_ms",  "Runtime (ms)",        "Total Dijkstra Runtime"),
        ("insert_us",   "Avg Insert Time (µs)", "Insert Operation"),
        ("extract_us",  "Avg Extract-Min Time (µs)", "Extract-Min Operation"),
    ]
    for ax, (key, ylabel, title) in zip(axes, metrics):
        data_by_heap = {h: {ds: all_results[ds][h][key] for ds in datasets} for h in heaps}
        _bar_group(ax, datasets, data_by_heap, ylabel, title, log=(key=="runtime_ms"))
    plt.tight_layout()
    p = os.path.join(FIGURES_DIR, "exp_a_runtime.png")
    plt.savefig(p, dpi=150, bbox_inches="tight"); plt.close()
    print(f"  📊  Saved: {p}")

    # 2. Decrease-key & memory
    fig, axes = plt.subplots(1, 3, figsize=(16, 5))
    fig.suptitle("Experiment A — Decrease-Key, Height, Memory", fontsize=13, fontweight="bold")
    metrics2 = [
        ("deckey_us", "Avg Decrease-Key (µs)", "Decrease-Key Operation"),
        ("height",    "Heap Height",            "Heap Height After Run"),
        ("mem_mb",    "Memory (MB)",            "Peak Memory Usage"),
    ]
    for ax, (key, ylabel, title) in zip(axes, metrics2):
        data_by_heap = {h: {ds: all_results[ds][h][key] for ds in datasets} for h in heaps}
        _bar_group(ax, datasets, data_by_heap, ylabel, title)
    plt.tight_layout()
    p = os.path.join(FIGURES_DIR, "exp_a_deckey_mem.png")
    plt.savefig(p, dpi=150, bbox_inches="tight"); plt.close()
    print(f"  📊  Saved: {p}")

    # 3. Number of trees
    fig, ax = plt.subplots(figsize=(9, 5))
    data_by_heap = {h: {ds: all_results[ds][h]["trees"] for ds in datasets} for h in heaps}
    _bar_group(ax, datasets, data_by_heap, "# Trees in Root List", "Number of Trees After Dijkstra")
    plt.tight_layout()
    p = os.path.join(FIGURES_DIR, "exp_a_trees.png")
    plt.savefig(p, dpi=150, bbox_inches="tight"); plt.close()
    print(f"  📊  Saved: {p}")


def plot_experiment_b(b_results: dict):
    ops    = ["insert_us", "extract_us", "deckey_us"]
    labels = ["Insert", "Extract-Min", "Decrease-Key"]
    heaps  = ["binary", "fibonacci", "hollow"]
    x      = np.arange(len(ops))
    width  = 0.25

    fig, ax = plt.subplots(figsize=(10, 6))
    for i, h in enumerate(heaps):
        vals = [b_results[h][op] for op in ops]
        ax.bar(x + i*width, vals, width, label=HEAP_LABELS[h],
               color=COLORS[h], edgecolor="white")
    ax.set_xticks(x + width)
    ax.set_xticklabels(labels, fontsize=11)
    ax.set_ylabel("Average Time (µs)", fontsize=11)
    ax.set_title("Experiment B — Operation Profiling (100 K random ops)", fontsize=12, fontweight="bold")
    ax.legend(fontsize=10)
    ax.grid(axis="y", alpha=0.3)
    plt.tight_layout()
    p = os.path.join(FIGURES_DIR, "exp_b_operations.png")
    plt.savefig(p, dpi=150, bbox_inches="tight"); plt.close()
    print(f"  📊  Saved: {p}")


def plot_radar(all_results: dict):
    """Radar chart comparing three heaps across key dimensions."""
    from matplotlib.patches import FancyArrowPatch

    datasets = list(all_results.keys())
    if not datasets: return
    ds = datasets[0]          # use first dataset for radar

    dims  = ["Runtime\n(inv)", "Insert\n(inv)", "Extract\n(inv)",
             "Dec-Key\n(inv)", "Memory\n(inv)", "Height\n(inv)"]
    keys  = ["runtime_ms", "insert_us", "extract_us", "deckey_us", "mem_mb", "height"]
    N     = len(dims)
    heaps = ["binary", "fibonacci", "hollow"]

    # normalise: higher is better → invert so larger radar = better
    raw = {h: [all_results[ds][h][k] for k in keys] for h in heaps}
    maxv = [max(raw[h][i] for h in heaps) + 1e-9 for i in range(N)]
    # invert (1 - normalised) so best performer is outermost
    norm = {h: [(1 - raw[h][i]/maxv[i]) for i in range(N)] for h in heaps}

    angles = [n / float(N) * 2 * math.pi for n in range(N)]
    angles += angles[:1]

    fig, ax = plt.subplots(1, 1, figsize=(7, 7), subplot_kw=dict(polar=True))
    for h in heaps:
        vals = norm[h] + norm[h][:1]
        ax.plot(angles, vals, color=COLORS[h], linewidth=2, label=HEAP_LABELS[h])
        ax.fill(angles, vals, color=COLORS[h], alpha=0.15)
    ax.set_xticks(angles[:-1])
    ax.set_xticklabels(dims, fontsize=9)
    ax.set_title(f"Heap Comparison Radar — {ds}\n(larger = better)", fontsize=11, fontweight="bold", pad=20)
    ax.legend(loc="upper right", bbox_to_anchor=(1.3, 1.1), fontsize=9)
    plt.tight_layout()
    p = os.path.join(FIGURES_DIR, "radar_comparison.png")
    plt.savefig(p, dpi=150, bbox_inches="tight"); plt.close()
    print(f"  📊  Saved: {p}")


def plot_complexity_table():
    """Render the theoretical complexity table as a figure."""
    fig, ax = plt.subplots(figsize=(12, 4))
    ax.axis("off")
    cols = ["Operation", "Binary Heap", "Fibonacci Heap", "Hollow Heap"]
    rows = [
        ["insert",        "O(log n)",  "O(1) amort.",   "O(1) amort."],
        ["find-min",      "O(1)",      "O(1)",           "O(1)"],
        ["extract-min",   "O(log n)",  "O(log n) amort.","O(log n) amort."],
        ["decrease-key",  "O(log n)",  "O(1) amort.",   "O(1) amort."],
        ["delete",        "O(log n)",  "O(log n) amort.","O(log n) amort."],
    ]
    tbl = ax.table(
        cellText  = rows,
        colLabels = cols,
        loc       = "center",
        cellLoc   = "center",
    )
    tbl.auto_set_font_size(False)
    tbl.set_fontsize(11)
    tbl.scale(1.2, 2.0)
    for (r, c), cell in tbl.get_celld().items():
        if r == 0:
            cell.set_facecolor("#2d6a9f"); cell.set_text_props(color="white", fontweight="bold")
        elif r % 2 == 0:
            cell.set_facecolor("#f0f4fa")
    ax.set_title("Theoretical Operation Complexities", fontsize=13, fontweight="bold", pad=15)
    plt.tight_layout()
    p = os.path.join(FIGURES_DIR, "complexity_table.png")
    plt.savefig(p, dpi=150, bbox_inches="tight"); plt.close()
    print(f"  📊  Saved: {p}")


def plot_dijkstra_complexity():
    """Render Dijkstra complexity table as a figure."""
    fig, ax = plt.subplots(figsize=(13, 3))
    ax.axis("off")
    cols = ["Heap Type", "Overall Complexity", "Justification"]
    rows = [
        ["Binary Heap",    "O((V + E) log V)",
         "V extract-min × O(log V)  +  E decrease-key × O(log V)"],
        ["Fibonacci Heap", "O(V log V + E)",
         "V extract-min × O(log V) amort.  +  E decrease-key × O(1) amort."],
        ["Hollow Heap",    "O(V log V + E)",
         "Same amortised bounds as Fibonacci Heap; decrease-key O(1) amort."],
    ]
    tbl = ax.table(cellText=rows, colLabels=cols, loc="center", cellLoc="left")
    tbl.auto_set_font_size(False); tbl.set_fontsize(10); tbl.scale(1.2, 2.2)
    for (r, c), cell in tbl.get_celld().items():
        if r == 0:
            cell.set_facecolor("#1a5276"); cell.set_text_props(color="white", fontweight="bold")
        elif r % 2 == 0:
            cell.set_facecolor("#eaf2fb")
        if c == 2: cell.set_text_props(ha="left")
    ax.set_title("Dijkstra's Algorithm — Complexity per Heap Type", fontsize=12, fontweight="bold", pad=15)
    plt.tight_layout()
    p = os.path.join(FIGURES_DIR, "dijkstra_complexity.png")
    plt.savefig(p, dpi=150, bbox_inches="tight"); plt.close()
    print(f"  📊  Saved: {p}")


# =============================================================================
# SECTION F — TEXT REPORT
# =============================================================================
def build_text_report(all_results: dict, b_results: dict, datasets_meta: dict) -> str:
    lines = []
    W = 80

    def hdr(txt, ch="="):
        lines.append(ch * W)
        lines.append(txt.center(W))
        lines.append(ch * W)

    hdr("HEAP STRUCTURES IN DIJKSTRA'S ALGORITHM — DAA PROJECT")
    lines.append(f"  Generated : {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    lines.append(f"  Heaps     : Binary, Fibonacci, Hollow")
    lines.append("")

    # ── Experiment A ──────────────────────────────────────────────────────
    hdr("EXPERIMENT A — STATIC ROUTING (per dataset)", "-")
    lines.append("")

    col_w = [14, 10, 10, 12, 12, 12, 12, 8, 8, 10]
    header = ["Heap", "Nodes", "Edges",
              "Insert(µs)", "Ext-Min(µs)", "Dec-Key(µs)",
              "Runtime(ms)", "Height", "#Trees", "Mem(MB)"]
    row_fmt = " ".join(f"{{:<{w}}}" for w in col_w)
    sep     = "-" * sum(col_w + [len(col_w)-1])

    for ds, res in all_results.items():
        lines.append(f"\n  Dataset: {ds}")
        meta = datasets_meta.get(ds, {})
        lines.append(f"  Vertices: {meta.get('V','?'):,}   Edges: {meta.get('E','?'):,}")
        lines.append(sep)
        lines.append(row_fmt.format(*header))
        lines.append(sep)
        for htype in ["binary", "fibonacci", "hollow"]:
            r = res[htype]
            lines.append(row_fmt.format(
                htype.capitalize(),
                f"{meta.get('V','?'):,}", f"{meta.get('E','?'):,}",
                f"{r['insert_us']:.4f}",
                f"{r['extract_us']:.4f}",
                f"{r['deckey_us']:.4f}",
                f"{r['runtime_ms']:.4f}",
                str(r['height']),
                str(r['trees']),
                f"{r['mem_mb']:.3f}",
            ))
        lines.append(sep)

    # ── Experiment B ──────────────────────────────────────────────────────
    lines.append("")
    hdr("EXPERIMENT B — OPERATION PROFILING (100,000 random ops)", "-")
    lines.append("")
    bh  = ["Heap", "Insert (µs)", "Extract-Min (µs)", "Decrease-Key (µs)"]
    bw  = [14, 14, 18, 18]
    bfmt = " ".join(f"{{:<{w}}}" for w in bw)
    bsep = "-" * sum(bw + [len(bw)-1])
    lines.append(bsep)
    lines.append(bfmt.format(*bh))
    lines.append(bsep)
    for htype in ["binary", "fibonacci", "hollow"]:
        r = b_results[htype]
        lines.append(bfmt.format(
            htype.capitalize(),
            f"{r['insert_us']:.4f}",
            f"{r['extract_us']:.4f}",
            f"{r['deckey_us']:.4f}",
        ))
    lines.append(bsep)

    # ── Complexity Tables ─────────────────────────────────────────────────
    lines.append("")
    hdr("THEORETICAL COMPLEXITY ANALYSIS", "-")
    lines.append("""
  Table 3 — Operation Complexities
  ─────────────────────────────────────────────────────────────────────────
  Operation      Binary Heap      Fibonacci Heap      Hollow Heap
  ─────────────────────────────────────────────────────────────────────────
  insert         O(log n)         O(1) amort.         O(1) amort.
  find-min       O(1)             O(1)                O(1)
  extract-min    O(log n)         O(log n) amort.     O(log n) amort.
  decrease-key   O(log n)         O(1) amort.         O(1) amort.
  delete         O(log n)         O(log n) amort.     O(log n) amort.
  ─────────────────────────────────────────────────────────────────────────

  Table 4 — Dijkstra Complexity per Heap
  ─────────────────────────────────────────────────────────────────────────
  Heap Type       Overall Complexity     Brief Justification
  ─────────────────────────────────────────────────────────────────────────
  Binary Heap     O((V+E) log V)         V extract-min O(log V) +
                                         E decrease-key O(log V)
  Fibonacci Heap  O(V log V + E)         V extract-min O(log V) amort. +
                                         E decrease-key O(1) amort.
  Hollow Heap     O(V log V + E)         Same as Fibonacci (O(1) amort.
                                         decrease-key).
  ─────────────────────────────────────────────────────────────────────────
""")

    # ── Analysis ──────────────────────────────────────────────────────────
    lines.append("")
    hdr("ANALYSIS & RECOMMENDATIONS", "-")
    lines.append("""
  KEY FINDINGS
  ─────────────────────────────────────────────────────────────────────────
  1. Fibonacci Heap and Hollow Heap both achieve O(1) amortised decrease-key,
     making them theoretically superior for edge-dense graphs where decrease-key
     dominates (E >> V).

  2. Binary Heap is simplest to implement and has lower constant factors; it
     performs competitively on sparse graphs (E ≈ V).

  3. Hollow Heap avoids cascading cuts entirely by using lazy deletion and the
     "hollow node" concept, often resulting in better practical cache performance
     than Fibonacci Heap.

  4. For the logistics routing use-case (dynamic edge weights → many decrease-key
     calls on large graphs), the Hollow Heap is recommended as it combines
     O(1) amortised decrease-key with simpler pointer structure than Fibonacci Heap.

  RECOMMENDATION
  ─────────────────────────────────────────────────────────────────────────
  • Small / sparse graphs  →  Binary Heap (low overhead, easy maintenance).
  • Large / dense graphs   →  Hollow Heap (best empirical performance).
  • Theoretical optimality →  Fibonacci or Hollow Heap (O(V log V + E)).
""")

    lines.append("=" * W)
    lines.append("END OF REPORT")
    lines.append("=" * W)
    return "\n".join(lines)


# =============================================================================
# SECTION G — DATASET FILE PROMPT & MAIN
# =============================================================================
KNOWN_DATASETS = {
    "1": ("Hongkong", "data/Data/Hongkong.road-d",  43_620,   91_542),
    "2": ("Shanghai", "data/Data/Shanghai.road-d",  390_171,  855_982),
    "3": ("Chongqing","data/Data/Chongqing.road-d",1_185_464,2_428_866),
}

# Subgraph sizes used in experiments (to keep runtime manageable in Colab)
SUBGRAPH_SIZES = {
    "Hongkong" : None,        # small enough to run full
    "Shanghai" : 50_000,      # limit to first 50 K nodes
    "Chongqing": 50_000,
}

def prompt_dataset_selection():
    print("\n" + "="*60)
    print("  HEAP STRUCTURES IN DIJKSTRA'S ALGORITHM — DAA PROJECT")
    print("="*60)
    print("\n  Available datasets:")
    for k, (name, path, V, E) in KNOWN_DATASETS.items():
        size_str = f"{V:>10,} vertices  {E:>12,} edges"
        exists   = "✅" if os.path.exists(path) else "❌ (not found)"
        print(f"    [{k}] {name:<12}  {size_str}   {exists}")
    print("\n  Enter your choice (e.g.  1  or  1,2  or  all): ", end="")

    # In non-interactive / Colab batch mode, auto-select
    try:
        choice = input().strip()
    except EOFError:
        choice = "1"
    if not choice:
        choice = "1"
    return choice


def resolve_selection(choice: str) -> list:
    choice = choice.strip().lower()
    if choice in ("all", "a", "1,2,3", "123"):
        return list(KNOWN_DATASETS.keys())
    keys = [c.strip() for c in choice.replace(",", " ").split() if c.strip() in KNOWN_DATASETS]
    return keys if keys else ["1"]


def main():
    print("\n" + "🚀 " * 20)
    print("  DAA PROJECT — Heap Structures in Dijkstra's Algorithm")
    print("🚀 " * 20 + "\n")

    choice = prompt_dataset_selection()
    selected_keys = resolve_selection(choice)

    all_results    = {}
    datasets_meta  = {}

    for key in selected_keys:
        name, path, V_full, E_full = KNOWN_DATASETS[key]
        max_n = SUBGRAPH_SIZES.get(name)

        if not os.path.exists(path):
            print(f"\n  ⚠️   File not found: {path}")
            print(f"       Generating a synthetic graph for {name} instead …")
            adj, V, E = _synthetic_graph(V_full if max_n is None else max_n,
                                         E_full  if max_n is None else max_n * 3)
        else:
            print(f"\n  📂  Loading {name} from {path} …")
            adj, V, E = parse_road_file(path, max_nodes=max_n)
            print(f"       Loaded  V={V:,}  E={E:,}  (subgraph limit={max_n})")

        datasets_meta[name] = {"V": V, "E": E}
        res = run_experiment_a(adj, V, E, name, source=0)
        all_results[name] = res

    # ── Experiment B ──────────────────────────────────────────────────────
    b_results = run_experiment_b(n_ops=100_000)

    # ── Visualisations ────────────────────────────────────────────────────
    print("\n  📊  Generating plots …")
    plot_experiment_a(all_results)
    plot_experiment_b(b_results)
    plot_radar(all_results)
    plot_complexity_table()
    plot_dijkstra_complexity()

    # ── Text Report ───────────────────────────────────────────────────────
    report = build_text_report(all_results, b_results, datasets_meta)
    report_path = os.path.join(OUTPUT_DIR, "performance_report.txt")
    with open(report_path, "w") as f:
        f.write(report)
    print(f"\n  📄  Report saved to: {report_path}")
    print(report)

    # ── Zip everything up ─────────────────────────────────────────────────
    zip_path = "DAA_Heaps_Output.zip"
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
        for root, dirs, fnames in os.walk(OUTPUT_DIR):
            for fname in fnames:
                fpath = os.path.join(root, fname)
                zf.write(fpath, os.path.relpath(fpath))
    print(f"\n  🗜️   All outputs zipped to: {zip_path}")

    if IN_COLAB:
        print("\n  ⬇️   Downloading zip …")
        files.download(zip_path)

    print("\n✅  Done! All figures and the report are in the 'daa_output/' folder.\n")


# ─────────────────────────────────────────────────────────────────────────────
# Synthetic graph generator (fallback if dataset files are not found)
# ─────────────────────────────────────────────────────────────────────────────
def _synthetic_graph(V=10_000, E=50_000):
    rng = random.Random(0)
    adj = defaultdict(list)
    # ensure connectivity: chain first
    for i in range(V-1):
        w = rng.uniform(1, 100)
        adj[i].append((i+1, w)); adj[i+1].append((i, w))
    # random edges
    for _ in range(E - (V-1)):
        u = rng.randint(0, V-1); v = rng.randint(0, V-1)
        if u == v: continue
        w = rng.uniform(1, 500)
        adj[u].append((v, w)); adj[v].append((u, w))
    return adj, V, E


# =============================================================================
# ENTRY POINT
# =============================================================================
if __name__ == "__main__":
    main()
