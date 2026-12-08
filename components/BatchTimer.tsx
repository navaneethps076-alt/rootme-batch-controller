import type { ScheduleState } from "@/lib/timer-utils";
import { formatDuration } from "@/lib/timer-utils";
import ProgressBar from "@/components/ProgressBar";

export default function BatchTimer({ state }: { state: ScheduleState | null }) {
  if (!state) {
    return <section className="timer-panel" aria-busy="true"><div className="eyebrow">TIME REMAINING</div><div className="countdown">--:--:--</div></section>;
  }

  const running = state.kind === "running";
  const title = running ? state.batch.name : state.kind === "upcoming" ? `${state.nextBatch.name} starts soon` : "Done for today";
  const range = running ? state.batch.label : "No batch is running right now";

  return (
    <section className="timer-panel" aria-live="polite">
      <div className="eyebrow">{running ? "TIME REMAINING" : state.kind === "upcoming" ? "STARTS IN" : "NEXT BATCH IN"}</div>
      <h1 className="batch-name">{title}</h1>
      <p className="batch-range">{range}</p>
      <div className="countdown" aria-label={`${formatDuration(state.remainingSeconds)} remaining`}>
        {formatDuration(state.remainingSeconds)}
      </div>
      {running ? <ProgressBar value={state.progress} /> : <p className="idle-copy">Your schedule will switch automatically when the next batch begins.</p>}
    </section>
  );
}
