import { batches, type Batch } from "./batch-config.ts";

export type ScheduleState =
  | { kind: "running"; batch: Batch; startAt: Date; endAt: Date; progress: number; remainingSeconds: number; nextBatch: Batch | null }
  | { kind: "upcoming" | "finished"; nextBatch: Batch; nextStartAt: Date; remainingSeconds: number };

export function getScheduleState(now: Date): ScheduleState {
  const secondsToday = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  for (let index = 0; index < batches.length; index += 1) {
    const batch = batches[index];
    const startSeconds = batch.startHour * 3600;
    const endSeconds = batch.endHour * 3600;
    if (secondsToday >= startSeconds && secondsToday < endSeconds) {
      const startAt = new Date(dayStart);
      startAt.setHours(batch.startHour, 0, 0, 0);
      const endAt = new Date(dayStart);
      endAt.setHours(batch.endHour, 0, 0, 0);
      const elapsed = secondsToday - startSeconds;
      const duration = endSeconds - startSeconds;
      return {
        kind: "running",
        batch,
        startAt,
        endAt,
        progress: (elapsed / duration) * 100,
        remainingSeconds: endSeconds - secondsToday,
        nextBatch: batches[index + 1] ?? null,
      };
    }
  }

  const upcoming = secondsToday < batches[0].startHour * 3600;
  const nextBatch = upcoming ? batches[0] : batches[0];
  const nextStartAt = new Date(dayStart);
  if (!upcoming) nextStartAt.setDate(nextStartAt.getDate() + 1);
  nextStartAt.setHours(nextBatch.startHour, 0, 0, 0);
  const remainingSeconds = Math.max(0, Math.floor((nextStartAt.getTime() - now.getTime()) / 1000));

  return {
    kind: upcoming ? "upcoming" : "finished",
    nextBatch,
    nextStartAt,
    remainingSeconds,
  };
}

export function formatDuration(totalSeconds: number): string {
  const safeSeconds = Math.max(0, totalSeconds);
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;
  return [hours, minutes, seconds].map((part) => String(part).padStart(2, "0")).join(":");
}

export function batchNotificationTimes(day: Date) {
  const dayStart = new Date(day.getFullYear(), day.getMonth(), day.getDate());
  return batches.map((batch) => {
    const endAt = new Date(dayStart);
    endAt.setHours(batch.endHour, 0, 0, 0);
    const notifyAt = new Date(endAt.getTime() - 10_000);
    const dateKey = `${dayStart.getFullYear()}-${String(dayStart.getMonth() + 1).padStart(2, "0")}-${String(dayStart.getDate()).padStart(2, "0")}`;
    return { batch, endAt, notifyAt, key: `${dateKey}-batch-${batch.id}` };
  });
}

export function formatClock(date: Date): string {
  return date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}
