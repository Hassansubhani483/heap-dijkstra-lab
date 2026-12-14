import React, { useState } from "react";
import CodeViewer from "./components/CodeViewer";
import ComplexityTable from "./components/ComplexityTable";
import ExperimentResults from "./components/ExperimentResults";
import HeapVisualizer from "./components/HeapVisualizer";
import SetupGuide from "./components/SetupGuide";

const TABS = [
  { id: "overview",    label: "📋 Overview"          },
  { id: "setup",       label: "🚀 Setup & Run"        },
  { id: "code",        label: "🐍 Python Code"        },
  { id: "complexity",  label: "📐 Complexity"         },
  { id: "results",     label: "📊 Sample Results"     },
  { id: "visualizer",  label: "🌳 Heap Visualizer"    },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-slate-100 font-sans">
      {/* ── Header ── */}
      <header className="border-b border-blue-800/40 bg-slate-900/80 backdrop-blur sticky top-0 z-50 shadow-xl">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🏗️</span>
            <div>
              <h1 className="text-lg font-bold text-white leading-tight">
                Heap Structures in Dijkstra's Algorithm
              </h1>
              <p className="text-xs text-blue-400">DAA Project — Binary · Fibonacci · Hollow Heaps</p>
            </div>
          </div>
          <div className="ml-auto flex gap-2 flex-wrap items-center">
            <Badge color="blue">Python 3.10+</Badge>
            <Badge color="green">Google Colab</Badge>
            <Badge color="purple">NumPy · Matplotlib</Badge>
            <a
              href="/heap_dijkstra_colab.py"
              download="heap_dijkstra_colab.py"
              className="ml-2 px-3 py-1.5 bg-green-600 hover:bg-green-500 text-white text-xs font-semibold rounded-lg transition-colors shadow flex items-center gap-1.5"
            >
              ⬇️ Download .py
            </a>
          </div>
        </div>

        {/* Tab bar */}
        <div className="max-w-7xl mx-auto px-4 flex gap-1 overflow-x-auto pb-0">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2 text-sm font-medium rounded-t-lg whitespace-nowrap transition-all ${
                activeTab === t.id
                  ? "bg-blue-600 text-white shadow"
                  : "text-slate-400 hover:text-white hover:bg-slate-700/50"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      {/* ── Body ── */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === "overview"   && <Overview   />}
        {activeTab === "setup"      && <SetupGuide />}
        {activeTab === "code"       && <CodeViewer />}
        {activeTab === "complexity" && <ComplexityTable />}
        {activeTab === "results"    && <ExperimentResults />}
        {activeTab === "visualizer" && <HeapVisualizer />}
      </main>

      <footer className="border-t border-blue-900/40 mt-10 py-4 text-center text-xs text-slate-500">
        DAA Project — Heap Structures in Dijkstra's Algorithm &nbsp;|&nbsp; Binary · Fibonacci · Hollow
      </footer>
    </div>
  );
}

function Badge({ children, color }: { children: React.ReactNode; color: string }) {
  const cls: Record<string, string> = {
    blue:   "bg-blue-900/60 text-blue-300 border-blue-700",
    green:  "bg-green-900/60 text-green-300 border-green-700",
    purple: "bg-purple-900/60 text-purple-300 border-purple-700",
    orange: "bg-orange-900/60 text-orange-300 border-orange-700",
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded border ${cls[color] ?? cls.blue}`}>
      {children}
    </span>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Overview Tab
// ─────────────────────────────────────────────────────────────────────────────
function Overview() {
  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-900/60 to-indigo-900/60 border border-blue-700/40 p-8">
        <h2 className="text-2xl font-bold text-white mb-2">Project Overview</h2>
        <p className="text-blue-200 max-w-3xl">
          A comparative case study analysing <strong>Binary Heap</strong>,{" "}
          <strong>Fibonacci Heap</strong>, and <strong>Hollow Heap</strong> as priority
          queues inside Dijkstra's all-pairs shortest path algorithm — benchmarked on
          real Chinese road-network datasets (Hong Kong, Shanghai, Chongqing).
        </p>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <HeapCard
          emoji="🔵"
          title="Binary Heap"
          color="blue"
          complexities={[
            ["Insert",       "O(log n)"],
            ["Extract-Min",  "O(log n)"],
            ["Decrease-Key", "O(log n)"],
          ]}
          pros={["Simple implementation","Great cache locality","Low constant factors"]}
          cons={["O(log n) decrease-key limits Dijkstra","Worst Dijkstra: O((V+E) log V)"]}
        />
        <HeapCard
          emoji="🟠"
          title="Fibonacci Heap"
          color="orange"
          complexities={[
            ["Insert",       "O(1) amort."],
            ["Extract-Min",  "O(log n) amort."],
            ["Decrease-Key", "O(1) amort."],
          ]}
          pros={["O(1) amort. decrease-key","Optimal Dijkstra O(V log V + E)","Lazy consolidation"]}
          cons={["High constant factors","Complex pointer structure","Cascading cuts overhead"]}
        />
        <HeapCard
          emoji="🟢"
          title="Hollow Heap"
          color="green"
          complexities={[
            ["Insert",       "O(1) amort."],
            ["Extract-Min",  "O(log n) amort."],
            ["Decrease-Key", "O(1) amort."],
          ]}
          pros={["No cascading cuts","Lazy deletion via hollow nodes","Better cache than Fibonacci"]}
          cons={["Hollow node space overhead","Slightly more complex than Binary","Relatively newer — less studied"]}
        />
      </div>

      {/* Datasets */}
      <div>
        <h3 className="text-xl font-bold text-white mb-4">📂 Graph Datasets</h3>
        <div className="overflow-x-auto rounded-xl border border-slate-700">
          <table className="w-full text-sm">
            <thead className="bg-slate-800 text-slate-300">
              <tr>
                {["Dataset","File","Vertices","Edges","Size","Density"].map(h => (
                  <th key={h} className="px-4 py-3 text-left font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {[
                ["🇭🇰 Hong Kong",  "Hongkong.road-d",  "43,620",    "91,542",    "1.8 MB",  "Sparse"],
                ["🇨🇳 Shanghai",   "Shanghai.road-d",  "390,171",   "855,982",   "19.2 MB", "Medium"],
                ["🇨🇳 Chongqing",  "Chongqing.road-d", "1,185,464", "2,428,866", "55.9 MB", "Dense"],
              ].map(([ds, file, v, e, sz, dens]) => (
                <tr key={ds as string} className="hover:bg-slate-800/50 transition-colors">
                  <td className="px-4 py-3 font-medium text-white">{ds}</td>
                  <td className="px-4 py-3 font-mono text-blue-400 text-xs">{file}</td>
                  <td className="px-4 py-3 text-emerald-400">{v}</td>
                  <td className="px-4 py-3 text-emerald-400">{e}</td>
                  <td className="px-4 py-3 text-slate-400">{sz}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      dens === "Sparse" ? "bg-green-900/50 text-green-300" :
                      dens === "Dense"  ? "bg-red-900/50 text-red-300"    :
                                          "bg-yellow-900/50 text-yellow-300"
                    }`}>{dens}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Learning Objectives */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-xl bg-slate-800/50 border border-slate-700 p-6">
          <h3 className="text-lg font-bold text-white mb-3">🎯 Learning Objectives</h3>
          <ul className="space-y-2 text-slate-300 text-sm">
            {[
              "Implement three priority queue structures from scratch",
              "Compare theoretical vs empirical performance",
              "Integrate heaps into Dijkstra via a generic PriorityQueue interface",
              "Evaluate insert, extract-min, and decrease-key operations",
              "Record structural stats: height, tree count, consolidation",
              "Produce analytical insights across different graph workloads",
            ].map((o, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-blue-400 mt-0.5">▸</span>
                <span>{o}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl bg-slate-800/50 border border-slate-700 p-6">
          <h3 className="text-lg font-bold text-white mb-3">📦 Deliverables</h3>
          <ul className="space-y-2 text-slate-300 text-sm">
            {[
              "Complete heap implementations (Binary, Fibonacci, Hollow)",
              "Dijkstra integration with generic interface",
              "Performance measurement for all operations",
              "Auto-generated output text file with tables",
              "Matplotlib plots saved in figures/ folder",
              "ZIP archive with all outputs ready to submit",
            ].map((o, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-green-400 mt-0.5">✓</span>
                <span>{o}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function HeapCard({
  emoji, title, color, complexities, pros, cons,
}: {
  emoji: string; title: string; color: string;
  complexities: [string, string][];
  pros: string[]; cons: string[];
}) {
  const colorMap: Record<string, string> = {
    blue:   "border-blue-700/50 from-blue-900/40",
    orange: "border-orange-700/50 from-orange-900/40",
    green:  "border-green-700/50 from-green-900/40",
  };
  const tagMap: Record<string, string> = {
    blue:   "bg-blue-800/60 text-blue-200",
    orange: "bg-orange-800/60 text-orange-200",
    green:  "bg-green-800/60 text-green-200",
  };
  return (
    <div className={`rounded-xl border bg-gradient-to-b ${colorMap[color]} to-slate-900/60 p-5 space-y-4`}>
      <h3 className="text-lg font-bold text-white">{emoji} {title}</h3>
      <div className="space-y-1">
        {complexities.map(([op, c]) => (
          <div key={op} className="flex justify-between text-sm">
            <span className="text-slate-400">{op}</span>
            <span className={`font-mono text-xs px-2 py-0.5 rounded ${tagMap[color]}`}>{c}</span>
          </div>
        ))}
      </div>
      <div>
        <p className="text-xs font-semibold text-green-400 mb-1">Pros</p>
        <ul className="text-xs text-slate-300 space-y-0.5">
          {pros.map(p => <li key={p}>✓ {p}</li>)}
        </ul>
      </div>
      <div>
        <p className="text-xs font-semibold text-red-400 mb-1">Cons</p>
        <ul className="text-xs text-slate-300 space-y-0.5">
          {cons.map(c => <li key={c}>✗ {c}</li>)}
        </ul>
      </div>
    </div>
  );
}
