import type { ScheduleState } from "@/lib/timer-utils";
import { formatTime } from "@/lib/timer-utils";

export default function NextBatch({ state }: { state: ScheduleState | null }) {
  if (!state) return null;
  const next = state.kind === "running" ? state.nextBatch : state.nextBatch;
  if (!next) return null;

  return (
    <aside className="next-card">
      <div className="next-mark" aria-hidden="true">↗</div>
      <div>
        <div className="eyebrow">UP NEXT</div>
        <strong>{next.name}</strong>
      </div>
      <div className="next-time">{state.kind === "running" ? formatTime(state.endAt) : formatTime(state.nextStartAt)}</div>
    </aside>
  );
}
