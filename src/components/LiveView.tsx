import { ChevronsRight } from "lucide-react";
import { snapshotAt, type Proc, type Result } from "../lib/schedulers";
import { colorOfId } from "../lib/colors";

const badge: Record<string, string> = {
  "Not Arrived": "bg-slate-500/20 text-slate-500 dark:text-slate-400",
  Ready: "bg-amber-500/20 text-amber-600 dark:text-amber-400",
  Running: "bg-indigo-500/20 text-indigo-600 animate-pulse dark:text-indigo-300",
  Completed: "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400",
};

type Props = { title: string; procs: Proc[]; result: Result; currentTime: number };

export default function LiveView({ title, procs, result, currentTime }: Props) {
  const { running, info, queue } = snapshotAt(procs, result, currentTime);
  return (
    <div className="min-w-0">
      <h3 className="mb-3 font-semibold">{title}</h3>
      <div className="mb-3 flex items-center gap-3">
        <span className="w-24 text-sm text-slate-500 dark:text-slate-400">CPU</span>
        {running ? (
          <span
            key={running}
            className="slide-in rounded-xl px-5 py-2 text-xl font-bold text-white"
            style={{ backgroundColor: colorOfId(running) }}
          >
            {running}
          </span>
        ) : (
          <span className="rounded-xl bg-slate-300 px-5 py-2 text-xl font-bold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
            Idle
          </span>
        )}
      </div>
      <div className="mb-4 flex items-center gap-3">
        <span className="w-24 shrink-0 text-sm text-slate-500 dark:text-slate-400">Ready Queue</span>
        <div className="flex min-h-10 flex-wrap items-center gap-1">
          {queue.length === 0 && <span className="text-sm text-slate-400">(empty)</span>}
          {queue.map((id, i) => (
            <span key={id} className="slide-in flex items-center gap-1">
              {i > 0 && <ChevronsRight className="h-4 w-4 text-slate-400" />}
              <span className="rounded-lg px-3 py-1 text-sm font-bold text-white" style={{ backgroundColor: colorOfId(id) }}>
                {id}
              </span>
            </span>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        {info.map((p) => {
          const color = colorOfId(p.id);
          return (
            <div key={p.id} className="flex items-center gap-2 text-sm">
              <span className="flex w-10 items-center gap-1.5 font-semibold">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
                {p.id}
              </span>
              <span className={`w-24 rounded-full px-2 py-0.5 text-center text-xs font-medium ${badge[p.state]}`}>
                {p.state}
              </span>
              <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full transition-[width] duration-300"
                  style={{ width: `${((p.burst - p.remaining) / p.burst) * 100}%`, backgroundColor: color }}
                />
              </div>
              <span className="w-12 text-right font-mono text-xs">
                {p.remaining} / {p.burst}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
