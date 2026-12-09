import type { Result } from "../lib/schedulers";

const f2 = (n: number) => n.toFixed(2);

export default function ResultsPanel({ title, result }: { title: string; result: Result }) {
  const th = "px-3 py-2 text-left font-semibold";
  const td = "px-3 py-2";
  const stats: [string, string][] = [
    ["Avg Waiting Time", f2(result.avgWT)],
    ["Avg Turnaround Time", f2(result.avgTAT)],
    ["Avg Response Time", f2(result.avgRT)],
    ["CPU Utilization", `${f2(result.cpuUtil)}%`],
    ["Throughput", `${f2(result.throughput)} proc/unit`],
  ];
  return (
    <div>
      <h3 className="mb-3 font-semibold">{title}</h3>
      <div className="overflow-x-auto rounded-xl">
        <table className="w-full text-sm">
          <thead className="bg-slate-200 dark:bg-slate-800">
            <tr>
              {["Process", "Arrival", "Burst", "Completion", "Turnaround", "Waiting", "Response"].map((h) => (
                <th key={h} className={th}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {result.rows.map((r) => (
              <tr key={r.id} className="odd:bg-slate-100/60 dark:odd:bg-slate-800/40">
                <td className={`${td} font-semibold`}>{r.id}</td>
                <td className={td}>{r.arrival}</td>
                <td className={td}>{r.burst}</td>
                <td className={td}>{r.completion}</td>
                <td className={td}>{r.turnaround}</td>
                <td className={td}>{r.waiting}</td>
                <td className={td}>{r.response}</td>
              </tr>
            ))}
            <tr className="bg-slate-200 font-bold dark:bg-slate-800">
              <td className={td} colSpan={4}>
                Average
              </td>
              <td className={td}>{f2(result.avgTAT)}</td>
              <td className={td}>{f2(result.avgWT)}</td>
              <td className={td}>{f2(result.avgRT)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {stats.map(([label, value]) => (
          <div key={label} className="rounded-xl border border-slate-200 bg-slate-100 p-3 dark:border-slate-700 dark:bg-slate-800/60">
            <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
            <div className="mt-1 text-lg font-bold">{value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
