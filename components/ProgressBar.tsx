export default function ProgressBar({ value }: { value: number }) {
  const progress = Math.min(100, Math.max(0, value));
  return (
    <div className="progress-wrap">
      <div
        className="progress-track"
        role="progressbar"
        aria-label="Batch progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.floor(progress)}
      >
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>
      <div className="progress-meta">
        <span>SESSION PROGRESS</span>
        <strong>{Math.floor(progress)}%</strong>
      </div>
    </div>
  );
}
