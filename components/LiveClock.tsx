import { formatClock } from "@/lib/timer-utils";

export default function LiveClock({ now }: { now: Date | null }) {
  return (
    <div className="live-clock" aria-label={now ? `Local time ${formatClock(now)}` : "Reading local time"}>
      <span className="live-dot" aria-hidden="true" />
      <span>LOCAL TIME</span>
      <time>{now ? formatClock(now) : "--:--:--"}</time>
    </div>
  );
}
