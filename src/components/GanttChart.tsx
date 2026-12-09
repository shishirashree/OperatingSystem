import type { Result } from "../lib/schedulers";
import { IDLE_STRIPES, colorOfId } from "../lib/colors";

type Props = { title: string; result: Result; maxTime: number; currentTime: number };

export default function GanttChart({ title, result, maxTime, currentTime }: Props) {
  const { gantt, makespan } = result;
  const last = gantt.length - 1;
  return (
    <div>
      <h3 className="mb-2 font-semibold">{title}</h3>
      <div className="overflow-x-auto pb-2">
        <div className="relative" style={{ minWidth: maxTime * 18 }}>
          <div className="flex" style={{ height: 56 }}>
            {gantt.map((s, i) => {
              const idle = s.id === "IDLE";
              const color = idle ? "#94a3b8" : colorOfId(s.id);
              const frac = Math.min(Math.max((currentTime - s.start) / (s.end - s.start), 0), 1);
              return (
                <div
                  key={i}
                  className={`relative overflow-hidden border-r border-slate-950 ${i === 0 ? "rounded-l-lg" : ""} ${
                    i === last ? "rounded-r-lg" : ""
                  }`}
                  style={{ flexGrow: s.end - s.start, flexBasis: 0, backgroundColor: `${color}26` }}
                >
                  <div className="absolute inset-0 border border-dashed" style={{ borderColor: `${color}80` }} />
                  <div
                    className="absolute left-0 top-0 h-full"
                    style={{
                      width: `${frac * 100}%`,
                      ...(idle ? { backgroundImage: IDLE_STRIPES } : { backgroundColor: color }),
                    }}
                  />
                  <div className="relative z-10 flex h-full items-center justify-center text-sm font-bold text-white drop-shadow">
                    {idle ? "Idle" : s.id}
                  </div>
                </div>
              );
            })}
            {maxTime > makespan && <div style={{ flexGrow: maxTime - makespan, flexBasis: 0 }} />}
          </div>
          <div className="relative h-6">
            {gantt.map((s, i) => (
              <span
                key={i}
                className="absolute top-1 text-xs text-slate-400"
                style={{ left: `${(s.start / maxTime) * 100}%` }}
              >
                {s.start}
              </span>
            ))}
            <span
              className="absolute top-1 text-xs text-slate-400"
              style={{ left: `${(makespan / maxTime) * 100}%`, transform: "translateX(-100%)" }}
            >
              {makespan}
            </span>
          </div>
          <div
            className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-indigo-500 transition-[left] duration-300 ease-linear"
            style={{ left: `calc(${(currentTime / maxTime) * 100}% - 2px)` }}
          />
        </div>
      </div>
    </div>
  );
}
