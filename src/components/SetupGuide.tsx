import { useState } from "react";

// ── Code strings defined at top ────────────────────────────────────────────
const EXTRACT_CODE = `# Upload your ZIP via Files panel, then:
import zipfile, os

zip_path = "/content/datasets.zip"   # change to your filename
with zipfile.ZipFile(zip_path, 'r') as z:
    z.extractall("/content/")

# Verify the files are in place
for ds in ["Hongkong.road-d", "Shanghai.road-d", "Chongqing.road-d"]:
    path = f"/content/data/Data/{ds}"
    size = os.path.getsize(path) if os.path.exists(path) else 0
    print(f"{'✅' if size>0 else '❌'} {ds}  ({size:,} bytes)")`;

const QUICK_RUN = `# ══ CELL 1 — verify dependencies ══
import subprocess
subprocess.run(["pip", "install", "-q", "numpy", "matplotlib"])

# ══ CELL 2 — extract datasets (if not done yet) ══
import zipfile, os
zip_path = "/content/your_datasets.zip"     # ← change this
if os.path.exists(zip_path):
    with zipfile.ZipFile(zip_path, 'r') as z:
        z.extractall("/content/")
    print("✅ Extracted")

# ══ CELL 3 — run the script ══
%run /content/heap_dijkstra_colab.py`;

const PROMPT_EXAMPLE = `============================================================
  HEAP STRUCTURES IN DIJKSTRA'S ALGORITHM — DAA PROJECT
============================================================

  Available datasets:
    [1] Hongkong       43,620 vertices   91,542 edges  ✅
    [2] Shanghai      390,171 vertices  855,982 edges  ✅
    [3] Chongqing   1,185,464 vertices 2,428,866 edges ✅

  Enter your choice (e.g.  1  or  1,2  or  all): `;

const SAMPLE_OUTPUT = `🚀 🚀 🚀 DAA PROJECT — Heap Structures in Dijkstra's Algorithm

============================================================
  EXPERIMENT A — Static Routing  |  Hongkong
  V=43,620  E=91,542  source=0
============================================================
  [binary    ]  runtime=18.432 ms  ins=0.821 µs  ext=2.341 µs  dec=1.923 µs  h=15  trees=1   mem=0.012 MB
  [fibonacci ]  runtime=14.217 ms  ins=0.312 µs  ext=1.876 µs  dec=0.421 µs  h=12  trees=847 mem=0.010 MB
  [hollow    ]  runtime=11.893 ms  ins=0.298 µs  ext=1.654 µs  dec=0.387 µs  h=9   trees=1   mem=0.009 MB

============================================================
  EXPERIMENT B — Operation Profiling  (100,000 ops)
============================================================
  [binary    ]  ins=0.8914 µs  ext=3.2187 µs  dec=1.9832 µs
  [fibonacci ]  ins=0.3421 µs  ext=2.1043 µs  dec=0.4127 µs
  [hollow    ]  ins=0.3187 µs  ext=1.9812 µs  dec=0.3891 µs

✅  Done! All figures saved to 'daa_output/figures/'`;

// ── CodeBlock shared component ─────────────────────────────────────────────
export function CodeBlock({ code, small }: { code: string; small?: boolean }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="relative group">
      <pre className={`bg-slate-900 rounded-lg p-4 overflow-x-auto border border-slate-700 ${small ? "text-xs" : "text-sm"} text-slate-300 font-mono leading-relaxed`}>
        <code>{code}</code>
      </pre>
      <button
        onClick={copy}
        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-700 hover:bg-slate-600 text-slate-300 text-xs px-2 py-1 rounded"
      >
        {copied ? "✓ Copied" : "Copy"}
      </button>
    </div>
  );
}

// ── StepCard ───────────────────────────────────────────────────────────────
function StepCard({
  step, title, color, content,
}: {
  step: number; title: string; color: string; content: React.ReactNode;
}) {
  const colorMap: Record<string, string> = {
    blue:   "bg-blue-600",
    green:  "bg-green-600",
    orange: "bg-orange-600",
    purple: "bg-purple-600",
  };
  return (
    <div className="rounded-xl bg-slate-800/50 border border-slate-700 p-5">
      <div className="flex items-start gap-4">
        <div className={`${colorMap[color] ?? "bg-slate-600"} text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shrink-0`}>
          {step}
        </div>
        <div className="flex-1">
          <h4 className="font-semibold text-white mb-3">{title}</h4>
          {content}
        </div>
      </div>
    </div>
  );
}

function InfoCard({ title, color, children }: { title: string; color: string; children: React.ReactNode }) {
  const borderMap: Record<string, string> = {
    blue:   "border-blue-700/40",
    purple: "border-purple-700/40",
  };
  return (
    <div className={`rounded-xl bg-slate-800/50 border ${borderMap[color] ?? "border-slate-700"} p-5`}>
      <h4 className="font-semibold text-white mb-3">{title}</h4>
      {children}
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────
export default function SetupGuide() {
  const steps = [
    {
      title: "Upload the Python Script",
      color: "blue",
      content: (
        <div className="space-y-3">
          <p className="text-slate-300 text-sm">
            Upload <code className="bg-slate-700 px-1 rounded text-blue-300">heap_dijkstra_colab.py</code> to
            Colab using the Files panel (left sidebar → 📁 → Upload icon).
          </p>
          <p className="text-slate-400 text-sm">
            Alternatively, copy the entire script content and paste it into a Colab code cell.
          </p>
        </div>
      ),
    },
    {
      title: "Upload & Extract Your Dataset ZIP",
      color: "green",
      content: (
        <div className="space-y-3">
          <p className="text-slate-300 text-sm">Upload your dataset ZIP, then extract it:</p>
          <CodeBlock code={EXTRACT_CODE} small />
        </div>
      ),
    },
    {
      title: "Run the Script",
      color: "orange",
      content: (
        <div className="space-y-3">
          <p className="text-slate-300 text-sm">Execute in a new cell:</p>
          <CodeBlock code={`%run /content/heap_dijkstra_colab.py`} small />
          <p className="text-slate-400 text-sm">Or use the quick-run template below.</p>
        </div>
      ),
    },
    {
      title: "View Results & Download",
      color: "purple",
      content: (
        <div className="space-y-3">
          <ul className="text-sm text-slate-400 space-y-1 list-disc list-inside">
            <li>Report printed to console and saved to <code className="text-blue-300">daa_output/performance_report.txt</code></li>
            <li>Figures saved to <code className="text-blue-300">daa_output/figures/</code></li>
            <li>ZIP auto-downloaded as <code className="text-blue-300">DAA_Heaps_Output.zip</code></li>
          </ul>
          <CodeBlock code={`# Show a figure inline\nfrom IPython.display import Image\nImage("daa_output/figures/exp_a_runtime.png")`} small />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-8">
      <div className="rounded-2xl bg-gradient-to-r from-green-900/50 to-teal-900/50 border border-green-700/40 p-8">
        <h2 className="text-2xl font-bold text-white mb-2">🚀 Setup & Run in Google Colab</h2>
        <p className="text-green-200">
          Complete step-by-step guide to run the DAA project in Google Colab with your road-network datasets.
        </p>
      </div>

      {/* Steps */}
      <div className="space-y-4">
        {steps.map((s, i) => <StepCard key={i} step={i + 1} {...s} />)}
      </div>

      {/* File structure */}
      <div className="rounded-xl bg-slate-800/60 border border-slate-700 p-6">
        <h3 className="text-lg font-bold text-white mb-4">📁 Expected File Structure in Colab</h3>
        <CodeBlock small code={`/content/
├── heap_dijkstra_colab.py        ← main script (upload this)
└── data/
    └── Data/
        ├── Hongkong.road-d       ← dataset 1  (1.8 MB)
        ├── Shanghai.road-d       ← dataset 2  (19.2 MB)
        └── Chongqing.road-d      ← dataset 3  (55.9 MB)

After running, outputs appear in:
/content/
├── daa_output/
│   ├── performance_report.txt    ← auto-generated report
│   └── figures/
│       ├── exp_a_runtime.png
│       ├── exp_a_deckey_mem.png
│       ├── exp_a_trees.png
│       ├── exp_b_operations.png
│       ├── radar_comparison.png
│       ├── complexity_table.png
│       └── dijkstra_complexity.png
└── DAA_Heaps_Output.zip          ← auto-downloaded`} />
      </div>

      {/* Quick run block */}
      <div className="rounded-xl bg-slate-800/60 border border-slate-700 p-6">
        <h3 className="text-lg font-bold text-white mb-4">⚡ One-Cell Quick Run Template</h3>
        <CodeBlock code={QUICK_RUN} />
      </div>

      {/* Prompt + input examples */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <InfoCard title="📌 Dataset Selection Prompt" color="blue">
          <p className="text-slate-400 text-xs mb-3">What you see when the script starts:</p>
          <CodeBlock small code={PROMPT_EXAMPLE} />
        </InfoCard>
        <InfoCard title="📌 Valid Input Examples" color="purple">
          <ul className="text-sm text-slate-300 space-y-2">
            {[
              ["1",     "Hong Kong only"],
              ["2",     "Shanghai only"],
              ["3",     "Chongqing only"],
              ["1,2",   "Hong Kong + Shanghai"],
              ["all",   "All three datasets"],
              ["1,2,3", "All three datasets"],
            ].map(([inp, desc]) => (
              <li key={inp} className="flex gap-3 items-center">
                <code className="bg-slate-700 px-2 py-0.5 rounded text-blue-300 text-xs shrink-0">{inp}</code>
                <span className="text-slate-400">{desc}</span>
              </li>
            ))}
          </ul>
        </InfoCard>
      </div>

      {/* Sample output */}
      <div className="rounded-xl bg-slate-800/60 border border-slate-700 p-6">
        <h3 className="text-lg font-bold text-white mb-4">📄 Sample Console Output</h3>
        <CodeBlock code={SAMPLE_OUTPUT} />
      </div>
    </div>
  );
}
