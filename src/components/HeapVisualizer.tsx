import React, { useState, useEffect, useRef } from "react";

// ── Types ──────────────────────────────────────────────────────────────────
interface TreeNode {
  key: number;
  id: number;
  children: TreeNode[];
  x?: number;
  y?: number;
  hollow?: boolean;
  marked?: boolean;
}

// ── Mini heap simulations (pure JS) ───────────────────────────────────────
let _id = 0;
function mkNode(key: number, opts?: Partial<TreeNode>): TreeNode {
  return { key, id: ++_id, children: [], ...opts };
}

function buildBinaryHeapTree(arr: number[]): TreeNode | null {
  if (!arr.length) return null;
  const nodes = arr.map(k => mkNode(k));
  for (let i = 0; i < nodes.length; i++) {
    const l = 2 * i + 1, r = 2 * i + 2;
    if (l < nodes.length) nodes[i].children.push(nodes[l]);
    if (r < nodes.length) nodes[i].children.push(nodes[r]);
  }
  return nodes[0];
}

function buildFibRoots(keys: number[]): TreeNode[] {
  // Simulate a simplified Fibonacci root list after some operations
  const roots: TreeNode[] = [];
  // root 0: degree-0 tree
  roots.push(mkNode(keys[0]));
  // root 1: degree-1 tree
  if (keys.length > 1) {
    const r1 = mkNode(keys[1]);
    r1.children.push(mkNode(keys[2] ?? keys[1] + 5));
    roots.push(r1);
  }
  // root 2: degree-2 tree
  if (keys.length > 3) {
    const r2 = mkNode(keys[3]);
    const c1 = mkNode(keys[4] ?? keys[3] + 3);
    c1.children.push(mkNode(keys[6] ?? keys[3] + 8));
    r2.children.push(c1);
    r2.children.push(mkNode(keys[5] ?? keys[3] + 6));
    roots.push(r2);
  }
  // mark some nodes
  if (roots[1]?.children[0]) roots[1].children[0].marked = true;
  return roots;
}

function buildHollowRoots(keys: number[]): TreeNode[] {
  const roots: TreeNode[] = [];
  const r0 = mkNode(keys[0]);
  const c1 = mkNode(keys[1] ?? 10); c1.hollow = true;
  const c2 = mkNode(keys[2] ?? 15);
  c1.children.push(mkNode(keys[3] ?? 20));
  c2.children.push(mkNode(keys[4] ?? 18));
  r0.children.push(c1); r0.children.push(c2);
  roots.push(r0);
  if (keys.length > 5) {
    const r1 = mkNode(keys[5]);
    r1.children.push(mkNode(keys[6] ?? keys[5] + 4));
    roots.push(r1);
  }
  return roots;
}

// ── Layout algorithm ───────────────────────────────────────────────────────
const NODE_R = 18;
const V_GAP  = 60;
const H_GAP  = 10;

function layoutTree(node: TreeNode, x: number, y: number, gap: number): number {
  node.y = y;
  if (!node.children.length) { node.x = x; return x + NODE_R * 2 + H_GAP; }
  let cx = x;
  const childY = y + V_GAP;
  const childXs: number[] = [];
  for (const child of node.children) {
    childXs.push(cx + NODE_R);
    cx = layoutTree(child, cx, childY, gap);
  }
  node.x = (childXs[0] + childXs[childXs.length - 1]) / 2;
  return cx;
}

// ── SVG Tree renderer ─────────────────────────────────────────────────────
function TreeSVG({ roots, title }: { roots: TreeNode[]; title: string }) {
  const svgRef = useRef<SVGSVGElement>(null);

  // layout all roots side-by-side
  let cx = NODE_R + 10;
  const allRoots = [...roots];
  allRoots.forEach(r => { cx = layoutTree(r, cx, NODE_R + 10, H_GAP); cx += 30; });

  const W = Math.max(cx + 10, 320);
  const H = 240;

  function collectEdges(node: TreeNode): React.ReactElement[] {
    const edges: React.ReactElement[] = [];
    for (const child of node.children) {
      edges.push(
        <line
          key={`e-${node.id}-${child.id}`}
          x1={node.x} y1={node.y}
          x2={child.x} y2={child.y}
          stroke="#94a3b8" strokeWidth="1.5" strokeDasharray={child.hollow ? "4,3" : "none"}
        />
      );
      edges.push(...collectEdges(child));
    }
    return edges;
  }

  function collectNodes(node: TreeNode): React.ReactElement[] {
    const nodes: React.ReactElement[] = [];
    const fill  = node.hollow ? "#334155" : node.marked ? "#92400e" : "#1e3a5f";
    const stroke = node.hollow ? "#64748b" : node.marked ? "#f59e0b" : "#60a5fa";
    nodes.push(
      <g key={`n-${node.id}`}>
        <circle
          cx={node.x} cy={node.y} r={NODE_R}
          fill={fill} stroke={stroke} strokeWidth="2"
          strokeDasharray={node.hollow ? "4,3" : "none"}
          opacity={node.hollow ? 0.5 : 1}
        />
        <text
          x={node.x} y={node.y}
          textAnchor="middle" dominantBaseline="central"
          fontSize="11" fill={node.hollow ? "#64748b" : "#f1f5f9"}
          fontWeight="bold"
        >
          {node.hollow ? "∅" : node.key}
        </text>
        {node.marked && (
          <text x={(node.x ?? 0) + NODE_R - 4} y={(node.y ?? 0) - NODE_R + 4}
            fontSize="9" fill="#f59e0b">●</text>
        )}
      </g>
    );
    node.children.forEach(c => nodes.push(...collectNodes(c)));
    return nodes;
  }

  return (
    <div className="rounded-xl bg-slate-900/60 border border-slate-700 p-4">
      <h4 className="text-sm font-semibold text-slate-300 mb-2">{title}</h4>
      <svg ref={svgRef} width="100%" viewBox={`0 0 ${W} ${H}`} className="overflow-visible">
        {allRoots.flatMap(collectEdges)}
        {allRoots.flatMap(collectNodes)}
      </svg>
    </div>
  );
}

// ── Interactive heap steppers ──────────────────────────────────────────────


function useBinaryHeapSim() {
  const [heap, setHeap] = useState<number[]>([3, 5, 7, 8, 11, 14, 18, 21, 25, 30]);
  const [log, setLog] = useState<string[]>(["Initial heap loaded."]);

  const insert = (k: number) => {
    setHeap(prev => {
      const next = [...prev, k];
      // sift up
      let i = next.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (next[p] > next[i]) { [next[p], next[i]] = [next[i], next[p]]; i = p; }
        else break;
      }
      setLog(l => [...l, `Insert ${k} → heap[${i}]. Sifted up.`]);
      return next;
    });
  };

  const extractMin = () => {
    setHeap(prev => {
      if (!prev.length) return prev;
      const min = prev[0];
      const next = [...prev];
      next[0] = next[next.length - 1];
      next.pop();
      let i = 0;
      while (true) {
        let s = i, l = 2*i+1, r = 2*i+2;
        if (l < next.length && next[l] < next[s]) s = l;
        if (r < next.length && next[r] < next[s]) s = r;
        if (s === i) break;
        [next[i], next[s]] = [next[s], next[i]]; i = s;
      }
      setLog(l => [...l, `Extract-Min → removed ${min}. New min: ${next[0] ?? 'none'}.`]);
      return next;
    });
  };

  const reset = () => {
    setHeap([3, 5, 7, 8, 11, 14, 18, 21, 25, 30]);
    setLog(["Reset. Initial heap loaded."]);
  };

  return { heap, log, insert, extractMin, reset };
}

export default function HeapVisualizer() {
  const bin = useBinaryHeapSim();
  const [insertVal, setInsertVal] = useState(12);
  const [heapType, setHeapType] = useState<"binary" | "fibonacci" | "hollow">("binary");

  // Build trees for display
  const binTree = buildBinaryHeapTree(bin.heap);
  const fibRoots = buildFibRoots([1, 4, 7, 3, 9, 13, 20, 2, 5]);
  const hollowRoots = buildHollowRoots([2, 7, 12, 18, 15, 5, 9]);

  useEffect(() => { _id = 0; }, []);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="rounded-2xl bg-gradient-to-r from-rose-900/50 to-orange-900/50 border border-rose-700/40 p-8">
        <h2 className="text-2xl font-bold text-white mb-2">🌳 Interactive Heap Visualizer</h2>
        <p className="text-rose-200">
          Visualise heap structures and simulate operations. The Binary Heap is fully interactive —
          Fibonacci and Hollow show representative structural snapshots.
        </p>
      </div>

      {/* Heap type selector */}
      <div className="flex gap-2">
        {(["binary","fibonacci","hollow"] as const).map(h => (
          <button
            key={h}
            onClick={() => setHeapType(h)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              heapType === h
                ? h === "binary" ? "bg-blue-600 text-white"
                  : h === "fibonacci" ? "bg-orange-600 text-white"
                  : "bg-green-600 text-white"
                : "bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700"
            }`}
          >
            {h === "binary" ? "🔵 Binary Heap" : h === "fibonacci" ? "🟠 Fibonacci Heap" : "🟢 Hollow Heap"}
          </button>
        ))}
      </div>

      {/* ── Binary Heap interactive ── */}
      {heapType === "binary" && (
        <div className="space-y-5">
          <div className="rounded-xl bg-blue-900/20 border border-blue-700/30 p-5">
            <h3 className="text-lg font-bold text-blue-300 mb-1">🔵 Binary Min-Heap — Interactive</h3>
            <p className="text-slate-400 text-sm">Array-backed complete binary tree. Sift-up on insert, sift-down on extract.</p>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex gap-2 items-center">
              <input
                type="number"
                value={insertVal}
                onChange={e => setInsertVal(Number(e.target.value))}
                className="w-20 bg-slate-800 border border-slate-600 rounded px-3 py-2 text-white text-sm"
              />
              <button
                onClick={() => bin.insert(insertVal)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium transition-colors"
              >
                Insert
              </button>
            </div>
            <button
              onClick={bin.extractMin}
              disabled={!bin.heap.length}
              className="px-4 py-2 bg-orange-600 hover:bg-orange-500 disabled:opacity-40 text-white rounded-lg text-sm font-medium transition-colors"
            >
              Extract-Min
            </button>
            <button
              onClick={bin.reset}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm font-medium transition-colors"
            >
              Reset
            </button>
            <span className="text-slate-500 text-sm">Size: {bin.heap.length} nodes</span>
          </div>

          {/* Tree SVG */}
          {binTree && <TreeSVG roots={[binTree]} title={`Binary Heap Tree (min = ${bin.heap[0]})`} />}

          {/* Array view */}
          <div className="rounded-xl bg-slate-800/50 border border-slate-700 p-4">
            <p className="text-xs text-slate-500 mb-2">Underlying Array (0-indexed):</p>
            <div className="flex flex-wrap gap-1">
              {bin.heap.map((k, i) => (
                <div key={i} className={`rounded px-2 py-1 text-xs font-mono border ${
                  i === 0 ? "bg-blue-900/60 border-blue-600 text-blue-200"
                  : "bg-slate-800 border-slate-700 text-slate-300"
                }`}>
                  <span className="text-slate-600 text-[10px]">[{i}]</span> {k}
                </div>
              ))}
            </div>
          </div>

          {/* Log */}
          <div className="rounded-xl bg-slate-900/60 border border-slate-700 p-4 max-h-40 overflow-y-auto">
            <p className="text-xs font-semibold text-slate-500 mb-2">Operation Log</p>
            {bin.log.slice(-8).map((l, i) => (
              <p key={i} className="text-xs text-slate-400 font-mono">▸ {l}</p>
            ))}
          </div>
        </div>
      )}

      {/* ── Fibonacci Heap snapshot ── */}
      {heapType === "fibonacci" && (
        <div className="space-y-5">
          <div className="rounded-xl bg-orange-900/20 border border-orange-700/30 p-5">
            <h3 className="text-lg font-bold text-orange-300 mb-1">🟠 Fibonacci Heap — Structural Snapshot</h3>
            <p className="text-slate-400 text-sm">
              Root list with multiple trees of different degrees. Marked nodes (●) have lost one child since
              becoming a child — they trigger cascading cuts on further decrease-key.
            </p>
          </div>
          <TreeSVG roots={fibRoots} title="Fibonacci Heap — Root list (after several operations)" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-xl bg-slate-800/50 border border-slate-700 p-4">
              <h4 className="text-sm font-semibold text-orange-300 mb-2">Structure Properties</h4>
              <ul className="text-sm text-slate-300 space-y-1">
                <li>• <strong>3 trees</strong> in root list (degrees 0, 1, 2)</li>
                <li>• <strong>1 marked node</strong> (⚠️ cascading cut candidate)</li>
                <li>• Min pointer → leftmost root (key = 1)</li>
                <li>• Lazy: trees only consolidated on extract-min</li>
              </ul>
            </div>
            <div className="rounded-xl bg-slate-800/50 border border-slate-700 p-4">
              <h4 className="text-sm font-semibold text-orange-300 mb-2">Legend</h4>
              <ul className="text-sm text-slate-300 space-y-1">
                <li><span className="text-blue-300">●</span> Normal node</li>
                <li><span className="text-amber-400">●</span> Marked node (lost a child)</li>
                <li>Solid edge → parent-child relationship</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* ── Hollow Heap snapshot ── */}
      {heapType === "hollow" && (
        <div className="space-y-5">
          <div className="rounded-xl bg-green-900/20 border border-green-700/30 p-5">
            <h3 className="text-lg font-bold text-green-300 mb-1">🟢 Hollow Heap — Structural Snapshot</h3>
            <p className="text-slate-400 text-sm">
              Hollow nodes (∅) are lazily deleted placeholders — created when decrease-key is called.
              They are cleaned up during extract-min consolidation. No cascading cuts needed.
            </p>
          </div>
          <TreeSVG roots={hollowRoots} title="Hollow Heap — DAG with hollow nodes (dashed = hollow)" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-xl bg-slate-800/50 border border-slate-700 p-4">
              <h4 className="text-sm font-semibold text-green-300 mb-2">Structure Properties</h4>
              <ul className="text-sm text-slate-300 space-y-1">
                <li>• Hollow nodes (∅) have been replaced by decrease-key</li>
                <li>• Their children are still valid and will be processed at extract-min</li>
                <li>• No cascading cuts — simpler than Fibonacci</li>
                <li>• Rank-based consolidation on extract-min</li>
              </ul>
            </div>
            <div className="rounded-xl bg-slate-800/50 border border-slate-700 p-4">
              <h4 className="text-sm font-semibold text-green-300 mb-2">Legend</h4>
              <ul className="text-sm text-slate-300 space-y-1">
                <li><span className="text-blue-300">●</span> Full (live) node</li>
                <li><span className="text-slate-500">∅</span> Hollow (lazily deleted) node</li>
                <li>Dashed edge → hollow node connection</li>
                <li>Hollow nodes removed during next extract-min</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Comparison summary */}
      <div className="rounded-xl bg-slate-800/50 border border-slate-700 p-5">
        <h3 className="text-lg font-bold text-white mb-4">Structure Comparison at a Glance</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          {[
            {
              title: "🔵 Binary Heap",
              items: [
                "Single complete binary tree",
                "Parent ≤ children always",
                "1 tree at all times",
                "Height = ⌊log₂ n⌋",
                "No lazy operations",
              ],
              border: "border-blue-700/30",
              tc: "text-blue-300",
            },
            {
              title: "🟠 Fibonacci Heap",
              items: [
                "Forest of heap-ordered trees",
                "Binomial-tree-like after consolidation",
                "Multiple trees in root list",
                "Max degree = O(log n)",
                "Marked nodes track structure",
              ],
              border: "border-orange-700/30",
              tc: "text-orange-300",
            },
            {
              title: "🟢 Hollow Heap",
              items: [
                "DAG of heap-ordered trees",
                "Hollow nodes as placeholders",
                "Each node has at most 2 parents",
                "Rank-based (not degree-based)",
                "No marking mechanism needed",
              ],
              border: "border-green-700/30",
              tc: "text-green-300",
            },
          ].map(({ title, items, border, tc }) => (
            <div key={title} className={`rounded-lg border ${border} bg-slate-900/40 p-4`}>
              <h4 className={`font-semibold mb-2 ${tc}`}>{title}</h4>
              <ul className="space-y-1 text-slate-400">
                {items.map(i => <li key={i} className="flex gap-2"><span>•</span>{i}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
