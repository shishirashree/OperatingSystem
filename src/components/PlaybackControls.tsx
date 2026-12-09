import { Pause, Play, RotateCcw, SkipBack, SkipForward, ChevronsRight } from "lucide-react";
import { card } from "../App";

type Props = {
  currentTime: number;
  maxTime: number;
  playing: boolean;
  speed: number;
  onToggle: () => void;
  onStep: (d: number) => void;
  onRestart: () => void;
  onEnd: () => void;
  onSpeed: (s: number) => void;
  onSeek: (t: number) => void;
};

const btn =
  "rounded-xl bg-slate-200 px-4 py-2 font-medium transition hover:bg-slate-300 active:scale-95 dark:bg-slate-800 dark:hover:bg-slate-700";

export default function PlaybackControls(p: Props) {
  return (
    <section className={card}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="font-mono text-2xl font-bold">Current Time: t = {p.currentTime}</div>
        <label className="flex items-center gap-2 text-sm">
          Speed
          <select
            value={p.speed}
            onChange={(e) => p.onSpeed(Number(e.target.value))}
            className="rounded-lg border border-slate-300 bg-slate-100 px-2 py-1.5 outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800"
          >
            {[0.5, 1, 2, 4].map((s) => (
              <option key={s} value={s}>
                {s}x
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          onClick={p.onToggle}
          aria-label={p.playing ? "Pause" : "Play"}
          className="rounded-xl bg-indigo-600 px-4 py-2 font-medium text-white transition hover:bg-indigo-500 active:scale-95"
        >
          {p.playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
        </button>
        <button onClick={() => p.onStep(-1)} aria-label="Step back" className={btn}>
          <SkipBack className="h-5 w-5" />
        </button>
        <button onClick={() => p.onStep(1)} aria-label="Step forward" className={btn}>
          <SkipForward className="h-5 w-5" />
        </button>
        <button onClick={p.onRestart} aria-label="Restart" className={btn}>
          <RotateCcw className="h-5 w-5" />
        </button>
        <button onClick={p.onEnd} aria-label="Skip to end" className={btn}>
          <ChevronsRight className="h-5 w-5" />
        </button>
      </div>
      <input
        type="range"
        min={0}
        max={p.maxTime}
        step={1}
        value={p.currentTime}
        onChange={(e) => p.onSeek(Number(e.target.value))}
        className="mt-4 w-full accent-indigo-500"
      />
    </section>
  );
}
