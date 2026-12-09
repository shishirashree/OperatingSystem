import { useEffect, useRef } from "react";
import type { Result } from "../lib/schedulers";

type Props = { title: string; result: Result; currentTime: number };

export default function EventLog({ title, result, currentTime }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [currentTime]);
  const events = result.events.filter((e) => e.t <= currentTime);
  return (
    <div className="min-w-0">
      <h3 className="mb-2 font-semibold">{title}</h3>
      <div
        ref={ref}
        className="max-h-56 overflow-y-auto rounded-xl bg-slate-100 p-3 font-mono text-xs dark:bg-slate-800/60"
      >
        {events.length === 0 && <div className="text-slate-400">No events yet.</div>}
        {events.map((e, i) => (
          <div key={i} className="whitespace-pre-wrap py-0.5">
            t={e.t}
            {"  "}
            {e.text}
          </div>
        ))}
      </div>
    </div>
  );
}
