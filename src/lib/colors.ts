export const PROC_COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ec4899", "#06b6d4", "#a855f7", "#ef4444", "#84cc16"];

export const colorOf = (index: number) => PROC_COLORS[((index % PROC_COLORS.length) + PROC_COLORS.length) % PROC_COLORS.length];

/** Color for a process id like "P3" (index 2). */
export const colorOfId = (id: string) => colorOf(parseInt(id.replace(/\D/g, ""), 10) - 1);

export const IDLE_STRIPES =
  "repeating-linear-gradient(45deg, #64748b 0px, #64748b 6px, #94a3b8 6px, #94a3b8 12px)";
