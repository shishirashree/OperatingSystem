export type Proc = { id: string; arrival: number; burst: number };
export type Slice = { id: string; start: number; end: number }; // id "IDLE" = CPU idle
export type Ev = { t: number; text: string };
export type Row = { id: string; arrival: number; burst: number; completion: number; turnaround: number; waiting: number; response: number };
export type Result = { gantt: Slice[]; rows: Row[]; events: Ev[]; avgWT: number; avgTAT: number; avgRT: number; cpuUtil: number; throughput: number; makespan: number };

const order = (a: Proc, b: Proc) => a.arrival - b.arrival || a.id.localeCompare(b.id, undefined, { numeric: true });

function finalize(procs: Proc[], gantt: Slice[], events: Ev[], first: Record<string, number>, comp: Record<string, number>): Result {
  const rows: Row[] = [...procs]
    .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }))
    .map((p) => {
      const completion = comp[p.id];
      const turnaround = completion - p.arrival;
      return { id: p.id, arrival: p.arrival, burst: p.burst, completion, turnaround, waiting: turnaround - p.burst, response: first[p.id] - p.arrival };
    });
  const n = rows.length;
  const avg = (k: "waiting" | "turnaround" | "response") => rows.reduce((s, r) => s + r[k], 0) / n;
  const makespan = Math.max(...rows.map((r) => r.completion));
  const busy = rows.reduce((s, r) => s + r.burst, 0);
  return { gantt, rows, events, avgWT: avg("waiting"), avgTAT: avg("turnaround"), avgRT: avg("response"), cpuUtil: (busy / makespan) * 100, throughput: n / makespan, makespan };
}

export function fcfs(procs: Proc[]): Result {
  const list = [...procs].sort(order);
  let t = 0;
  const gantt: Slice[] = [], events: Ev[] = [];
  const first: Record<string, number> = {}, comp: Record<string, number> = {};
  for (const p of list) {
    if (t < p.arrival) {
      gantt.push({ id: "IDLE", start: t, end: p.arrival });
      events.push({ t, text: `CPU idle until t=${p.arrival}` });
      t = p.arrival;
    }
    events.push({ t: p.arrival, text: `${p.id} arrives and joins the ready queue` });
    events.push({ t, text: `${p.id} starts running (non-preemptive, runs ${p.burst} units)` });
    first[p.id] = t;
    gantt.push({ id: p.id, start: t, end: t + p.burst });
    t += p.burst;
    comp[p.id] = t;
    events.push({ t, text: `${p.id} completes` });
  }
  events.sort((a, b) => a.t - b.t);
  return finalize(procs, gantt, events, first, comp);
}

export function roundRobin(procs: Proc[], q: number): Result {
  const list = [...procs].sort(order);
  const rem: Record<string, number> = {};
  list.forEach((p) => (rem[p.id] = p.burst));
  const queue: string[] = [];
  const gantt: Slice[] = [], events: Ev[] = [];
  const first: Record<string, number> = {}, comp: Record<string, number> = {};
  let t = 0, i = 0, done = 0;
  // arrivals up to and including time t enter the queue (BEFORE a preempted process is re-queued)
  const admit = () => {
    while (i < list.length && list[i].arrival <= t) {
      queue.push(list[i].id);
      events.push({ t: list[i].arrival, text: `${list[i].id} arrives and joins the ready queue` });
      i++;
    }
  };
  admit();
  while (done < list.length) {
    if (queue.length === 0) {
      const next = list[i].arrival;
      gantt.push({ id: "IDLE", start: t, end: next });
      events.push({ t, text: `CPU idle until t=${next}` });
      t = next;
      admit();
      continue;
    }
    const id = queue.shift()!;
    if (first[id] === undefined) first[id] = t;
    const run = Math.min(q, rem[id]);
    const start = t;
    events.push({ t, text: `${id} gets the CPU for ${run} unit(s)` });
    t += run;
    rem[id] -= run;
    gantt.push({ id, start, end: t });
    admit();
    if (rem[id] === 0) {
      comp[id] = t;
      done++;
      events.push({ t, text: `${id} completes` });
    } else {
      queue.push(id);
      events.push({ t, text: `${id} preempted after ${run} unit(s), ${rem[id]} left, moved to back of queue` });
    }
  }
  return finalize(procs, gantt, events, first, comp);
}

// State of every process at time t (used by the live playback view)
export function snapshotAt(procs: Proc[], r: Result, t: number) {
  const executed: Record<string, number> = {}, lastEnd: Record<string, number> = {};
  let running: string | null = null;
  for (const s of r.gantt) {
    if (s.id === "IDLE") continue;
    const upto = Math.min(s.end, t);
    if (upto > s.start) executed[s.id] = (executed[s.id] ?? 0) + (upto - s.start);
    if (s.end <= t) lastEnd[s.id] = s.end;
    if (s.start <= t && t < s.end) running = s.id;
  }
  const info = procs.map((p) => {
    const remaining = p.burst - (executed[p.id] ?? 0);
    const state = p.arrival > t ? "Not Arrived" : remaining === 0 ? "Completed" : p.id === running ? "Running" : "Ready";
    return { ...p, remaining, state };
  });
  const queue = info
    .filter((x) => x.state === "Ready")
    .sort((a, b) => (lastEnd[a.id] ?? a.arrival) - (lastEnd[b.id] ?? b.arrival) || (lastEnd[a.id] !== undefined ? 1 : 0) - (lastEnd[b.id] !== undefined ? 1 : 0) || a.id.localeCompare(b.id, undefined, { numeric: true }))
    .map((x) => x.id);
  return { running, info, queue };
}
