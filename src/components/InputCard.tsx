import { Plus, Trash2 } from "lucide-react";
import { card, type Algo, type Draft } from "../App";

const isInt = (v: number | "", min: number) => v !== "" && Number.isInteger(v) && v >= min;

export function validateDraft(d: Draft) {
  const arrivalBad = d.procs.map((p) => !isInt(p.arrival, 0));
  const burstBad = d.procs.map((p) => !isInt(p.burst, 1));
  const needQ = d.algo !== "fcfs";
  const quantumBad = needQ && !isInt(d.quantum, 1);
  let message = "";
  if (d.procs.length === 0) message = "Add at least one process.";
  else if (arrivalBad.some(Boolean)) message = "Arrival time must be a whole number ≥ 0.";
  else if (burstBad.some(Boolean)) message = "Burst time must be a whole number ≥ 1.";
  else if (quantumBad) message = "Time quantum must be a whole number ≥ 1.";
  return { ok: message === "", message, arrivalBad, burstBad, quantumBad };
}

const input =
  "w-full rounded-lg border bg-slate-100 px-2 py-1.5 outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800";
const ok = "border-slate-300 dark:border-slate-700";
const bad = "border-red-500 dark:border-red-500";
const btn = "rounded-xl px-4 py-2 font-medium transition active:scale-95";
const primary = `${btn} bg-indigo-600 text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-indigo-600 disabled:active:scale-100`;
const secondary = `${btn} bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700`;

const toVal = (s: string): number | "" => (s === "" ? "" : Number(s));

type Props = {
  draft: Draft;
  setDraft: (d: Draft) => void;
  onRun: () => void;
  onExample: () => void;
  onReset: () => void;
};

export default function InputCard({ draft, setDraft, onRun, onExample, onReset }: Props) {
  const v = validateDraft(draft);
  const setProc = (i: number, k: "arrival" | "burst", val: number | "") =>
    setDraft({ ...draft, procs: draft.procs.map((p, j) => (j === i ? { ...p, [k]: val } : p)) });
  const algos: [Algo, string][] = [
    ["fcfs", "FCFS"],
    ["rr", "Round Robin"],
    ["both", "Compare Both"],
  ];

  return (
    <section className={card}>
      <h2 className="mb-4 text-lg font-semibold">Processes</h2>
      <div className="overflow-x-auto rounded-xl">
        <table className="w-full text-sm">
          <thead className="bg-slate-200 dark:bg-slate-800">
            <tr>
              <th className="px-2 py-2 text-left">Process</th>
              <th className="px-2 py-2 text-left">Arrival Time</th>
              <th className="px-2 py-2 text-left">Burst Time</th>
              <th className="w-10" />
            </tr>
          </thead>
          <tbody>
            {draft.procs.map((p, i) => (
              <tr key={i} className="odd:bg-slate-100/60 dark:odd:bg-slate-800/40">
                <td className="px-2 py-1.5 font-semibold">P{i + 1}</td>
                <td className="px-1 py-1.5">
                  <input
                    type="number"
                    value={p.arrival}
                    onChange={(e) => setProc(i, "arrival", toVal(e.target.value))}
                    className={`${input} ${v.arrivalBad[i] ? bad : ok}`}
                  />
                </td>
                <td className="px-1 py-1.5">
                  <input
                    type="number"
                    value={p.burst}
                    onChange={(e) => setProc(i, "burst", toVal(e.target.value))}
                    className={`${input} ${v.burstBad[i] ? bad : ok}`}
                  />
                </td>
                <td className="px-1 text-center">
                  <button
                    aria-label={`Delete P${i + 1}`}
                    onClick={() => setDraft({ ...draft, procs: draft.procs.filter((_, j) => j !== i) })}
                    className="rounded-lg p-1.5 text-slate-500 transition hover:bg-red-500/10 hover:text-red-500 active:scale-90"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button
        onClick={() => setDraft({ ...draft, procs: [...draft.procs, { arrival: 0, burst: 1 }] })}
        className={`${secondary} mt-3 inline-flex items-center gap-2`}
      >
        <Plus className="h-4 w-4" /> Add Process
      </button>
      {!v.ok && <p className="mt-3 text-sm text-red-500">{v.message}</p>}

      <h3 className="mb-2 mt-5 text-sm font-semibold text-slate-500 dark:text-slate-400">Algorithm</h3>
      <div className="flex flex-wrap gap-2">
        {algos.map(([a, label]) => (
          <button
            key={a}
            onClick={() => setDraft({ ...draft, algo: a })}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition active:scale-95 ${
              draft.algo === a
                ? "bg-indigo-600 text-white"
                : "bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {draft.algo !== "fcfs" && (
        <div className="mt-4">
          <label className="mb-1 block text-sm font-semibold text-slate-500 dark:text-slate-400">Time Quantum</label>
          <input
            type="number"
            min={1}
            value={draft.quantum}
            onChange={(e) => setDraft({ ...draft, quantum: toVal(e.target.value) })}
            className={`${input} ${v.quantumBad ? bad : ok}`}
          />
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-2">
        <button onClick={onRun} disabled={!v.ok} className={primary}>
          Run Simulation
        </button>
        <button onClick={onExample} className={secondary}>
          Load Example
        </button>
        <button onClick={onReset} className={secondary}>
          Reset
        </button>
      </div>
    </section>
  );
}
