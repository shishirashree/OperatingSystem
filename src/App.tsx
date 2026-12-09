import { useEffect, useMemo, useState } from "react";
import { Cpu, Moon, Sun } from "lucide-react";
import { fcfs, roundRobin, type Proc, type Result } from "./lib/schedulers";
import InputCard, { validateDraft } from "./components/InputCard";
import PlaybackControls from "./components/PlaybackControls";
import GanttChart from "./components/GanttChart";
import LiveView from "./components/LiveView";
import EventLog from "./components/EventLog";
import ResultsPanel from "./components/ResultsPanel";
import CompareBars from "./components/CompareBars";
import HowItWorks from "./components/HowItWorks";

export type Algo = "fcfs" | "rr" | "both";
export type Draft = { procs: { arrival: number | ""; burst: number | "" }[]; quantum: number | ""; algo: Algo };
export type Applied = { procs: Proc[]; quantum: number; algo: Algo };

export const card =
  "rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-xl backdrop-blur dark:border-slate-800 dark:bg-slate-900/60";

const EXAMPLE: Draft = {
  procs: [
    { arrival: 0, burst: 5 },
    { arrival: 1, burst: 3 },
    { arrival: 2, burst: 8 },
    { arrival: 3, burst: 6 },
  ],
  quantum: 3,
  algo: "both",
};

function toApplied(d: Draft): Applied {
  return {
    procs: d.procs.map((p, i) => ({ id: `P${i + 1}`, arrival: Number(p.arrival), burst: Number(p.burst) })),
    quantum: Number(d.quantum) || 3,
    algo: d.algo,
  };
}

function compute(a: Applied): { f: Result | null; r: Result | null } {
  return {
    f: a.algo !== "rr" ? fcfs(a.procs) : null,
    r: a.algo !== "fcfs" ? roundRobin(a.procs, a.quantum) : null,
  };
}

const maxOf = (f: Result | null, r: Result | null) => Math.max(f?.makespan ?? 0, r?.makespan ?? 0);

export default function App() {
  const [draft, setDraft] = useState<Draft>(EXAMPLE);
  const [applied, setApplied] = useState<Applied>(() => toApplied(EXAMPLE));
  const [dark, setDark] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [currentTime, setCurrentTime] = useState(() => {
    const { f, r } = compute(toApplied(EXAMPLE));
    return maxOf(f, r);
  });

  const fcfsResult = useMemo(() => (applied.algo !== "rr" ? fcfs(applied.procs) : null), [applied]);
  const rrResult = useMemo(
    () => (applied.algo !== "fcfs" ? roundRobin(applied.procs, applied.quantum) : null),
    [applied],
  );
  const maxTime = maxOf(fcfsResult, rrResult);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setCurrentTime((c) => Math.min(c + 1, maxTime)), 800 / speed);
    return () => clearInterval(id);
  }, [playing, speed, maxTime]);

  useEffect(() => {
    if (playing && currentTime >= maxTime) setPlaying(false);
  }, [playing, currentTime, maxTime]);

  const runWith = (d: Draft) => {
    setApplied(toApplied(d));
    setCurrentTime(0);
    setPlaying(true);
  };

  const run = () => {
    if (validateDraft(draft).ok) runWith(draft);
  };
  const loadExample = () => {
    setDraft(EXAMPLE);
    runWith(EXAMPLE);
  };
  const reset = () => {
    const d: Draft = { procs: [{ arrival: 0, burst: 1 }], quantum: 3, algo: "both" };
    setDraft(d);
    setApplied(toApplied(d));
    setCurrentTime(0);
    setPlaying(false);
  };

  const togglePlay = () => {
    if (playing) return setPlaying(false);
    if (currentTime >= maxTime) setCurrentTime(0);
    setPlaying(true);
  };
  const step = (d: number) => {
    setPlaying(false);
    setCurrentTime((c) => Math.max(0, Math.min(maxTime, c + d)));
  };

  const shown = [
    fcfsResult && { key: "fcfs", title: "FCFS", result: fcfsResult },
    rrResult && { key: "rr", title: `Round Robin (q=${applied.quantum})`, result: rrResult },
  ].filter(Boolean) as { key: string; title: string; result: Result }[];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto max-w-6xl p-4 md:p-8">
        <header className="mb-6 flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <Cpu className="h-10 w-10 shrink-0 text-indigo-400" />
            <div>
              <h1 className="bg-gradient-to-r from-indigo-400 via-sky-400 to-emerald-400 bg-clip-text text-3xl font-extrabold text-transparent md:text-4xl">
                CPU Scheduling Simulator
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Simulate and animate FCFS and Round Robin scheduling side by side.
              </p>
            </div>
          </div>
          <button
            onClick={() => setDark(!dark)}
            aria-label="Toggle theme"
            className="rounded-xl bg-slate-200 px-4 py-2 font-medium transition hover:bg-slate-300 active:scale-95 dark:bg-slate-800 dark:hover:bg-slate-700"
          >
            {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </header>

        <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
          <div>
            <InputCard draft={draft} setDraft={setDraft} onRun={run} onExample={loadExample} onReset={reset} />
          </div>
          <div className="flex min-w-0 flex-col gap-6">
            <PlaybackControls
              currentTime={currentTime}
              maxTime={maxTime}
              playing={playing}
              speed={speed}
              onToggle={togglePlay}
              onStep={step}
              onRestart={() => {
                setPlaying(false);
                setCurrentTime(0);
              }}
              onEnd={() => {
                setPlaying(false);
                setCurrentTime(maxTime);
              }}
              onSpeed={setSpeed}
              onSeek={(t) => setCurrentTime(t)}
            />
            <section className={card}>
              <h2 className="mb-4 text-lg font-semibold">Gantt Chart</h2>
              <div className="flex flex-col gap-6">
                {shown.map((s) => (
                  <GanttChart key={s.key} title={s.title} result={s.result} maxTime={maxTime} currentTime={currentTime} />
                ))}
              </div>
            </section>
            <section className={card}>
              <h2 className="mb-4 text-lg font-semibold">Live View</h2>
              <div className="grid gap-6 xl:grid-cols-2">
                {shown.map((s) => (
                  <LiveView key={s.key} title={s.title} procs={applied.procs} result={s.result} currentTime={currentTime} />
                ))}
              </div>
            </section>
            <section className={card}>
              <h2 className="mb-4 text-lg font-semibold">Event Log</h2>
              <div className="grid gap-6 xl:grid-cols-2">
                {shown.map((s) => (
                  <EventLog key={s.key} title={s.title} result={s.result} currentTime={currentTime} />
                ))}
              </div>
            </section>
            <section className={card}>
              <h2 className="mb-4 text-lg font-semibold">Results</h2>
              <div className="flex flex-col gap-8">
                {shown.map((s) => (
                  <ResultsPanel key={s.key} title={s.title} result={s.result} />
                ))}
                {fcfsResult && rrResult && <CompareBars fcfs={fcfsResult} rr={rrResult} />}
              </div>
            </section>
          </div>
        </div>

        <div className="mt-6">
          <HowItWorks />
        </div>
      </div>
    </div>
  );
}
