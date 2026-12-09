import { card } from "../App";

export default function HowItWorks() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className={card}>
        <h3 className="mb-2 text-lg font-semibold">FCFS (First Come, First Served)</h3>
        <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">
          <li>Non-preemptive: a process keeps the CPU until it finishes.</li>
          <li>Simple: processes run in the order they arrive.</li>
          <li>Convoy effect: short jobs wait behind one long job.</li>
        </ul>
      </div>
      <div className={card}>
        <h3 className="mb-2 text-lg font-semibold">Round Robin</h3>
        <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">
          <li>Preemptive: each process runs for at most one time quantum, then goes to the back of the queue.</li>
          <li>Fair sharing of the CPU between all ready processes.</li>
          <li>Too small a quantum means many context switches; too large behaves like FCFS.</li>
        </ul>
      </div>
    </div>
  );
}
