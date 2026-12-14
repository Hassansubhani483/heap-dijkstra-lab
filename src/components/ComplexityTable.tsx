export default function ComplexityTable() {
  return (
    <div className="space-y-8">
      <div className="rounded-2xl bg-gradient-to-r from-purple-900/50 to-pink-900/50 border border-purple-700/40 p-8">
        <h2 className="text-2xl font-bold text-white mb-2">📐 Complexity Analysis</h2>
        <p className="text-purple-200">
          Theoretical operation complexities and their impact on Dijkstra's algorithm.
          Worst-case vs amortised complexities clearly distinguished.
        </p>
      </div>

      {/* Table 3 — Operation Complexities */}
      <Section title="Table 3 — Theoretical Operation Complexities">
        <div className="overflow-x-auto rounded-xl border border-slate-700">
          <table className="w-full text-sm">
            <thead className="bg-slate-800">
              <tr>
                {["Operation", "Binary Heap", "Fibonacci Heap", "Hollow Heap"].map(h => (
                  <th key={h} className="px-5 py-3 text-left font-semibold text-slate-200">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {OPS.map(row => (
                <tr key={row.op} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-5 py-3 font-medium text-white font-mono">{row.op}</td>
                  <td className="px-5 py-3"><Complexity val={row.binary} type={row.bType} /></td>
                  <td className="px-5 py-3"><Complexity val={row.fib} type={row.fType} /></td>
                  <td className="px-5 py-3"><Complexity val={row.hollow} type={row.hType} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex gap-4 mt-2 text-xs text-slate-500">
          <span className="flex items-center gap-1"><span className="w-2 h-2 bg-blue-500 rounded-full inline-block"></span> Worst-case</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 bg-amber-500 rounded-full inline-block"></span> Amortised</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 bg-green-500 rounded-full inline-block"></span> O(1)</span>
        </div>
      </Section>

      {/* Table 4 — Dijkstra */}
      <Section title="Table 4 — Dijkstra's Algorithm Complexity per Heap">
        <div className="overflow-x-auto rounded-xl border border-slate-700">
          <table className="w-full text-sm">
            <thead className="bg-slate-800">
              <tr>
                {["Heap Type", "Overall Complexity", "Derivation"].map(h => (
                  <th key={h} className="px-5 py-3 text-left font-semibold text-slate-200">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {DIJKSTRA_ROWS.map(row => (
                <tr key={row.heap} className="hover:bg-slate-800/30 transition-colors align-top">
                  <td className="px-5 py-4 font-medium text-white whitespace-nowrap">{row.heap}</td>
                  <td className="px-5 py-4 font-mono text-amber-300 whitespace-nowrap">{row.complexity}</td>
                  <td className="px-5 py-4 text-slate-300 text-xs leading-relaxed">{row.derivation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* Step-by-step derivations */}
      <Section title="Step-by-Step Derivations">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {DERIVATIONS.map(d => (
            <div key={d.title} className={`rounded-xl border ${d.border} bg-slate-900/60 p-5`}>
              <h4 className={`font-bold mb-3 ${d.titleColor}`}>{d.title}</h4>
              <ol className="text-sm text-slate-300 space-y-2 list-decimal list-inside leading-relaxed">
                {d.steps.map((s, i) => <li key={i}>{s}</li>)}
              </ol>
              <div className={`mt-4 rounded-lg ${d.bg} p-3 font-mono text-center font-bold ${d.titleColor}`}>
                {d.result}
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Amortised analysis */}
      <Section title="Amortised Analysis — Why Fibonacci & Hollow Heaps Achieve O(1) Decrease-Key">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-xl bg-slate-800/50 border border-orange-700/30 p-5">
            <h4 className="font-bold text-orange-300 mb-3">🟠 Fibonacci Heap — Potential Method</h4>
            <ul className="text-sm text-slate-300 space-y-2">
              <li>• Potential Φ = (# trees in root list) + 2 × (# marked nodes)</li>
              <li>• <strong>insert:</strong> adds 1 tree, ΔΦ = +1 → amort. cost = O(1)+1 = O(1)</li>
              <li>• <strong>decrease-key:</strong> does ≤ 1 cut, ≤ 1 cascade; ΔΦ ≤ +2 → O(1) amort.</li>
              <li>• <strong>extract-min:</strong> links trees until each degree unique; ΔΦ ≤ O(log n) → O(log n) amort.</li>
            </ul>
          </div>
          <div className="rounded-xl bg-slate-800/50 border border-green-700/30 p-5">
            <h4 className="font-bold text-green-300 mb-3">🟢 Hollow Heap — Key Insight</h4>
            <ul className="text-sm text-slate-300 space-y-2">
              <li>• decrease-key creates a NEW node with updated key, marks old node hollow</li>
              <li>• No cascading cuts needed — old node stays in tree as a hollow placeholder</li>
              <li>• During extract-min, hollow nodes are skipped and their children re-processed</li>
              <li>• Amortised O(log n) extract-min follows from rank-based consolidation</li>
              <li>• Same asymptotic complexity as Fibonacci but simpler pointer management</li>
            </ul>
          </div>
        </div>
      </Section>

    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <h3 className="text-xl font-bold text-white border-l-4 border-purple-500 pl-3">{title}</h3>
      {children}
    </div>
  );
}

function Complexity({ val, type }: { val: string; type: "worst" | "amort" | "const" }) {
  const cls = {
    worst: "bg-blue-900/50 text-blue-200 border border-blue-700/40",
    amort: "bg-amber-900/50 text-amber-200 border border-amber-700/40",
    const: "bg-green-900/50 text-green-200 border border-green-700/40",
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded font-mono ${cls[type]}`}>{val}</span>
  );
}

const OPS = [
  { op: "insert",       binary: "O(log n)",  bType: "worst", fib: "O(1) amort.",      fType: "amort", hollow: "O(1) amort.",      hType: "amort" },
  { op: "find-min",     binary: "O(1)",       bType: "const", fib: "O(1)",             fType: "const", hollow: "O(1)",             hType: "const" },
  { op: "extract-min",  binary: "O(log n)",  bType: "worst", fib: "O(log n) amort.",  fType: "amort", hollow: "O(log n) amort.",  hType: "amort" },
  { op: "decrease-key", binary: "O(log n)",  bType: "worst", fib: "O(1) amort.",      fType: "amort", hollow: "O(1) amort.",      hType: "amort" },
  { op: "delete",       binary: "O(log n)",  bType: "worst", fib: "O(log n) amort.",  fType: "amort", hollow: "O(log n) amort.",  hType: "amort" },
] as const;

const DIJKSTRA_ROWS = [
  {
    heap: "🔵 Binary Heap",
    complexity: "O((V + E) log V)",
    derivation: "V × extract-min @ O(log V) + E × decrease-key @ O(log V) = O((V+E) log V). With E = O(V²) this is O(V² log V) worst case.",
  },
  {
    heap: "🟠 Fibonacci Heap",
    complexity: "O(V log V + E)",
    derivation: "V × extract-min @ O(log V) amort. + E × decrease-key @ O(1) amort. = O(V log V + E). Optimal for dense graphs where E >> V.",
  },
  {
    heap: "🟢 Hollow Heap",
    complexity: "O(V log V + E)",
    derivation: "Same amortised bounds as Fibonacci Heap. decrease-key O(1) amort. via lazy hollow nodes. No cascading cuts; rank-based consolidation gives O(log n) extract-min.",
  },
];

const DERIVATIONS = [
  {
    title: "🔵 Binary Heap",
    border: "border-blue-700/30",
    titleColor: "text-blue-300",
    bg: "bg-blue-900/30",
    steps: [
      "V vertices each inserted once: V × O(log n) = O(V log V)",
      "Each edge may trigger one decrease-key: E × O(log n) = O(E log V)",
      "V extract-min operations: V × O(log n) = O(V log V)",
      "Total = O(V log V) + O(E log V) = O((V+E) log V)",
    ],
    result: "O((V + E) log V)",
  },
  {
    title: "🟠 Fibonacci Heap",
    border: "border-orange-700/30",
    titleColor: "text-orange-300",
    bg: "bg-orange-900/30",
    steps: [
      "V insertions × O(1) amort. = O(V)",
      "V extract-min × O(log V) amort. = O(V log V)",
      "E decrease-key × O(1) amort. = O(E)",
      "Total = O(V log V) + O(E) = O(V log V + E)",
    ],
    result: "O(V log V + E)",
  },
  {
    title: "🟢 Hollow Heap",
    border: "border-green-700/30",
    titleColor: "text-green-300",
    bg: "bg-green-900/30",
    steps: [
      "V insertions × O(1) amort. = O(V)",
      "V extract-min × O(log V) amort. (rank-based consolidation) = O(V log V)",
      "E decrease-key × O(1) amort. (lazy hollow node) = O(E)",
      "Total = O(V log V + E) — same as Fibonacci",
    ],
    result: "O(V log V + E)",
  },
];

