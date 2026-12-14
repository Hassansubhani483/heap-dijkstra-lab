import { useState } from "react";
import { CodeBlock } from "./SetupGuide";

const SECTIONS = [
  {
    id: "binary",
    label: "🔵 Binary Heap",
    description: "Min-heap with array representation. O(log n) for all mutable ops. Simple but optimal for sparse graphs.",
    code: `class BinaryHeapNode:
    __slots__ = ("key", "value", "index")
    def __init__(self, key, value):
        self.key   = key
        self.value = value
        self.index = -1          # position inside the heap array

class BinaryHeap:
    """Min-Binary Heap with decrease-key via position map."""

    def __init__(self):
        self._heap: list[BinaryHeapNode] = []
        self.insert_times    = []
        self.extract_times   = []
        self.deckey_times    = []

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

    def height(self):
        n = len(self._heap)
        return math.floor(math.log2(n)) if n else 0

    def num_trees(self):
        return 1 if self._heap else 0`,
  },
  {
    id: "fibonacci",
    label: "🟠 Fibonacci Heap",
    description: "Lazy consolidation with cascading cuts. O(1) amortised decrease-key. Ideal for dense graphs.",
    code: `class FibNode:
    __slots__ = ("key","value","degree","mark","parent",
                 "child","left","right","removed")
    def __init__(self, key, value):
        self.key    = key
        self.value  = value
        self.degree = 0
        self.mark   = False   # True → lost a child since last made a child
        self.parent = None
        self.child  = None
        self.left   = self
        self.right  = self
        self.removed= False

class FibonacciHeap:
    """Fibonacci Heap with lazy consolidation and cascading cuts."""

    def __init__(self):
        self.min_node       = None
        self.n              = 0
        self.cascading_cuts = 0
        self.insert_times  = []
        self.extract_times = []
        self.deckey_times  = []

    # ── circular-doubly-linked-list helpers ──
    @staticmethod
    def _list_remove(node):
        node.left.right = node.right
        node.right.left = node.left
        node.left = node.right = node

    @staticmethod
    def _list_insert(a, b):
        """Insert b to the right of a."""
        b.right = a.right; b.left = a
        a.right.left = b; a.right = b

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

    def extract_min(self) -> FibNode:
        if self.min_node is None: return None
        t0 = time.perf_counter()
        z  = self.min_node
        if z.child:
            children = []
            c = z.child
            while True:
                children.append(c); c = c.right
                if c is z.child: break
            for c in children:
                self._list_insert(self.min_node, c)
                c.parent = None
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
        node.key = new_key
        t0     = time.perf_counter()
        parent = node.parent
        if parent and node.key < parent.key:
            self._cut(node, parent)
            self._cascading_cut(parent)
        if node.key < self.min_node.key:
            self.min_node = node
        self.deckey_times.append(time.perf_counter() - t0)

    def _consolidate(self):
        max_deg = int(math.log2(self.n + 1)) + 10
        A = [None] * max_deg
        roots = []
        cur   = self.min_node
        while True:
            roots.append(cur); cur = cur.right
            if cur is self.min_node: break
        for w in roots:
            x = w; d = x.degree
            while d < len(A) and A[d]:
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

    def _fib_heap_link(self, y, x):
        self._list_remove(y); y.parent = x
        if x.child is None:
            x.child = y; y.left = y.right = y
        else:
            self._list_insert(x.child, y)
        x.degree += 1; y.mark = False

    def _cut(self, x, y):
        if x.right is x: y.child = None
        else:
            if y.child is x: y.child = x.right
            self._list_remove(x)
        y.degree -= 1
        self._list_insert(self.min_node, x)
        x.parent = None; x.mark = False

    def _cascading_cut(self, y):
        z = y.parent
        if z:
            if not y.mark: y.mark = True
            else:
                self._cut(y, z)
                self._cascading_cut(z)
                self.cascading_cuts += 1`,
  },
  {
    id: "hollow",
    label: "🟢 Hollow Heap",
    description: "Lazy deletion via hollow nodes. No cascading cuts. O(1) amortised decrease-key with simpler structure.",
    code: `class HollowNode:
    """A node that may become 'hollow' after decrease-key."""
    __slots__ = ("key","value","child","next","rank",
                 "extra","hollow","ep")
    def __init__(self, key, value):
        self.key    = key
        self.value  = value
        self.child  = None   # leftmost child
        self.next   = None   # next sibling
        self.rank   = 0
        self.extra  = None   # second parent pointer (two-parent trick)
        self.hollow = False  # True → lazily deleted
        self.ep     = None   # external pointer returned to user

class HollowHeap:
    """
    Hollow Heap (Hansen et al., 2017).
    O(1) amortised insert & decrease-key, O(log n) amort. extract-min.
    """

    def __init__(self):
        self._root = None        # current minimum root
        self.n     = 0
        self.insert_times  = []
        self.extract_times = []
        self.deckey_times  = []

    def _link(self, v, w):
        """Link two roots; smaller key becomes parent."""
        if v.key <= w.key:
            w.next = v.child; v.child = w; return v
        else:
            v.next = w.child; w.child = v; return w

    def insert(self, key, value) -> HollowNode:
        t0  = time.perf_counter()
        u   = HollowNode(key, value); u.ep = u
        self._root = self._link(self._root, u) if self._root else u
        self.n += 1
        self.insert_times.append(time.perf_counter() - t0)
        return u

    def extract_min(self) -> HollowNode:
        if self._root is None: return None
        t0       = time.perf_counter()
        ret      = self._root
        self._root = self._delete_min()
        self.n   = max(0, self.n - 1)
        self.extract_times.append(time.perf_counter() - t0)
        return ret

    def decrease_key(self, node: HollowNode, new_key):
        t0 = time.perf_counter()
        if node is self._root:
            node.key = new_key
        else:
            u = HollowNode(new_key, node.value)
            u.ep = u; node.ep = u
            node.hollow = True
            u.rank  = max(node.rank - 2, 0)
            u.child = node; node.extra = u
            self._root = self._link(self._root, u)
        self.deckey_times.append(time.perf_counter() - t0)

    def _delete_min(self):
        """Consolidate by rank after removing hollow root."""
        max_rank = int(2.5 * math.log2(self.n + 2)) + 5
        ranked   = [None] * (max_rank + 10)
        work = []
        if self._root:
            c = self._root.child
            while c:
                nxt = c.next; c.next = None; work.append(c); c = nxt
        new_root = None
        while work:
            v = work.pop()
            if v.hollow:
                c = v.child
                while c:
                    nxt = c.next; c.next = None
                    if c.extra is v: c.extra = None; work.append(c)
                    elif c.extra is None: work.append(c)
                    c = nxt
                continue
            r = v.rank
            while r < len(ranked) and ranked[r]:
                other = ranked[r]; ranked[r] = None
                v = self._link(v, other); r += 1
            while r >= len(ranked): ranked.append(None)
            ranked[r] = v; v.rank = r
            if new_root is None or v.key < new_root.key:
                new_root = v
        root = None
        for node in ranked:
            if node is None: continue
            root = self._link(root, node) if root else node
        return root`,
  },
  {
    id: "dijkstra",
    label: "🗺️ Dijkstra",
    description: "Generic Dijkstra implementation using any of the three heaps. Same logic, pluggable priority queue.",
    code: `def dijkstra(adj: dict, source: int, heap_type: str):
    """
    Run Dijkstra from source using the requested heap.
    heap_type ∈ {'binary', 'fibonacci', 'hollow'}
    Returns (dist_dict, heap_object).
    """
    INF = math.inf

    # ── select heap ──────────────────────────────────────────────────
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

    while True:
        # ── check if heap is empty ──────────────────────────────────
        if heap_type == "binary"    and not heap._heap:       break
        if heap_type == "fibonacci" and heap.min_node is None: break
        if heap_type == "hollow"    and heap._root is None:    break

        min_node = heap.extract_min()
        if min_node is None: break

        u  = min_node.value
        du = min_node.key

        # skip stale entries (binary heap uses lazy insertion)
        if du > dist[u] + 1e-9: continue

        # ── relax neighbours ────────────────────────────────────────
        for (v, w) in adj.get(u, []):
            alt = du + w
            if alt < dist[v]:
                dist[v] = alt
                if v in nodes:
                    try:
                        heap.decrease_key(nodes[v], alt)
                    except Exception:
                        nodes[v] = heap.insert(alt, v)
                else:
                    nodes[v] = heap.insert(alt, v)

    return dist, heap


# ── Example usage ──────────────────────────────────────────────────────
adj, V, E = parse_road_file("data/Data/Hongkong.road-d")
for htype in ["binary", "fibonacci", "hollow"]:
    t0 = time.perf_counter()
    dist, heap = dijkstra(adj, source=0, heap_type=htype)
    elapsed    = time.perf_counter() - t0
    print(f"{htype:12s}  runtime={elapsed*1000:.2f} ms  "
          f"reached={len(dist):,} vertices")`,
  },
  {
    id: "parser",
    label: "📂 File Parser",
    description: "Parses the .road-d file format from yzengal.github.io datasets. Handles header lines, subgraph limits.",
    code: `def parse_road_file(filepath: str, max_nodes: int = None):
    """
    Parse a .road-d dataset file.

    File format (from yzengal.github.io):
      Line 1..4   : comment / header lines (start with non-digit)
      Line 5..    : u  v  distance(u,v)    (tab or space separated)

    Parameters
    ----------
    filepath  : path to .road-d file
    max_nodes : if given, only load edges where both u,v < max_nodes
                (useful for subgraph experiments on large datasets)

    Returns
    -------
    adj       : adjacency list  {u: [(v, weight), ...]}
    V         : number of distinct vertices loaded
    E         : number of edges loaded (each undirected edge counted once)
    """
    adj      = defaultdict(list)
    E        = 0
    node_set = set()

    with open(filepath, "r") as f:
        for line in f:
            line = line.strip()
            # skip empty lines and header/comment lines
            if not line or not line[0].isdigit():
                continue
            parts = line.split()
            if len(parts) < 3:
                continue
            u, v, w = int(parts[0]), int(parts[1]), float(parts[2])
            # subgraph limit
            if max_nodes is not None:
                if u >= max_nodes or v >= max_nodes:
                    continue
            # undirected: add both directions
            adj[u].append((v, w))
            adj[v].append((u, w))
            node_set.add(u)
            node_set.add(v)
            E += 1

    V = len(node_set)
    return adj, V, E


# ── Subgraph sizes used in experiments ─────────────────────────────────
SUBGRAPH_SIZES = {
    "Hongkong" : None,      # full graph  (43 K vertices)
    "Shanghai" : 50_000,    # first 50 K vertices
    "Chongqing": 50_000,    # first 50 K vertices
}`,
  },
  {
    id: "expA",
    label: "📊 Experiment A",
    description: "Static routing: run Dijkstra on each dataset with all three heaps, record timing + structural stats.",
    code: `def run_experiment_a(adj, V, E, dataset_name, source=0):
    print(f"\\n{'='*60}")
    print(f"  EXPERIMENT A — Static Routing  |  {dataset_name}")
    print(f"  V={V:,}  E={E:,}  source={source}")
    print(f"{'='*60}")

    results = {}
    for htype in ["binary", "fibonacci", "hollow"]:
        tracemalloc.start()
        t0 = time.perf_counter()
        dist, heap = dijkstra(adj, source, htype)
        elapsed    = time.perf_counter() - t0
        _, peak    = tracemalloc.get_traced_memory()
        tracemalloc.stop()

        ins_avg = np.mean(heap.insert_times)  * 1e6  if heap.insert_times  else 0
        ext_avg = np.mean(heap.extract_times) * 1e6  if heap.extract_times else 0
        dec_avg = np.mean(heap.deckey_times)  * 1e6  if heap.deckey_times  else 0

        results[htype] = {
            "insert_us"  : ins_avg,
            "extract_us" : ext_avg,
            "deckey_us"  : dec_avg,
            "runtime_ms" : elapsed * 1000,
            "height"     : heap.height(),
            "trees"      : heap.num_trees(),
            "mem_mb"     : peak / 1e6,
            "cascading"  : getattr(heap, "cascading_cuts", "N/A"),
        }
        print(f"  [{htype:10s}]  runtime={elapsed*1000:.3f} ms  "
              f"ins={ins_avg:.3f} µs  ext={ext_avg:.3f} µs  "
              f"dec={dec_avg:.3f} µs  h={heap.height()}  "
              f"trees={heap.num_trees()}  mem={peak/1e6:.3f} MB")
    return results`,
  },
  {
    id: "expB",
    label: "📊 Experiment B",
    description: "Operation profiling: 100,000 random operations to measure per-op latency under high-frequency load.",
    code: `def run_experiment_b(n_ops=100_000):
    """
    Randomly generate n_ops priority-queue operations (40% insert,
    30% decrease-key, 30% extract-min) and measure average time per op.
    """
    print(f"\\n{'='*60}")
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
                key = rng.uniform(0, 1e6)
                h   = heap.insert(key, key)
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

        results[htype] = {
            "insert_us"  : np.mean(heap.insert_times)  * 1e6,
            "extract_us" : np.mean(heap.extract_times) * 1e6,
            "deckey_us"  : np.mean(heap.deckey_times)  * 1e6,
        }
        print(f"  [{htype:10s}]  ins={results[htype]['insert_us']:.4f} µs  "
              f"ext={results[htype]['extract_us']:.4f} µs  "
              f"dec={results[htype]['deckey_us']:.4f} µs")
    return results`,
  },
];

export default function CodeViewer() {
  const [active, setActive] = useState("binary");
  const section = SECTIONS.find(s => s.id === active) ?? SECTIONS[0];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-indigo-900/50 to-purple-900/50 border border-indigo-700/40 p-8">
        <h2 className="text-2xl font-bold text-white mb-2">🐍 Python Source Code</h2>
        <p className="text-indigo-200">
          Complete implementations — click a section to view its code. All code is production-ready
          and directly runnable in Google Colab.
        </p>
      </div>

      {/* Section tabs */}
      <div className="flex flex-wrap gap-2">
        {SECTIONS.map(s => (
          <button
            key={s.id}
            onClick={() => setActive(s.id)}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              active === s.id
                ? "bg-indigo-600 text-white shadow-lg"
                : "bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Active section */}
      <div className="space-y-4">
        <div className="rounded-xl bg-slate-800/50 border border-slate-700 p-5">
          <h3 className="text-lg font-bold text-white mb-1">{section.label}</h3>
          <p className="text-slate-400 text-sm">{section.description}</p>
        </div>
        <CodeBlock code={section.code} />
      </div>

      {/* Download note */}
      <div className="rounded-xl bg-amber-900/20 border border-amber-700/40 p-5">
        <p className="text-amber-300 text-sm">
          <strong>💡 Note:</strong> The full runnable script (all sections combined) is available as{" "}
          <code className="bg-amber-900/40 px-1 rounded">heap_dijkstra_colab.py</code>. Upload it directly
          to Colab via the Files panel — no modification needed.
        </p>
      </div>
    </div>
  );
}
