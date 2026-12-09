import type { Result } from "../lib/schedulers";

export default function CompareBars({ fcfs, rr }: { fcfs: Result; rr: Result }) {
  const max = Math.max(fcfs.avgWT, fcfs.avgTAT, rr.avgWT, rr.avgTAT) || 1;
  const groups = [
    { label: "Avg Waiting", a: fcfs.avgWT, b: rr.avgWT },
    { label: "Avg Turnaround", a: fcfs.avgTAT, b: rr.avgTAT },
  ];
  const bar = (v: number, color: string) => (
    <div className="h-7 rounded-md" style={{ width: `${(v / max) * 100}%`, minWidth: "3.5rem", backgroundColor: color }}>
      <span className="px-2 text-xs font-bold leading-7 text-white">{v.toFixed(2)}</span>
    </div>
  );
  const diff = Math.abs(fcfs.avgWT - rr.avgWT);
  const sentence =
    diff < 1e-9
      ? "Both algorithms have the same average waiting time."
      : `${fcfs.avgWT < rr.avgWT ? "FCFS" : "Round Robin"} has the lower average waiting time, by ${diff.toFixed(2)} time units.`;
  return (
    <div>
      <h3 className="mb-3 font-semibold">FCFS vs Round Robin</h3>
      <div className="mb-3 flex gap-4 text-sm">
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded bg-indigo-500" /> FCFS
        </span>
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded bg-emerald-500" /> Round Robin
        </span>
      </div>
      <div className="flex flex-col gap-4">
        {groups.map((g) => (
          <div key={g.label}>
            <div className="mb-1 text-sm text-slate-500 dark:text-slate-400">{g.label}</div>
            <div className="flex flex-col gap-1">
              {bar(g.a, "#6366f1")}
              {bar(g.b, "#10b981")}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm font-medium">{sentence}</p>
    </div>
  );
}
