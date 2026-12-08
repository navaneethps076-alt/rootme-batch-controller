type SoundControlsProps = {
  enabled: boolean;
  onToggle: () => void;
  onTest: () => void;
};

export default function SoundControls({ enabled, onToggle, onTest }: SoundControlsProps) {
  return (
    <section className="sound-card" aria-labelledby="sound-title">
      <div className="sound-copy">
        <div className="sound-icon" aria-hidden="true">♫</div>
        <div>
          <h2 id="sound-title">Batch ending tune</h2>
          <p>{enabled ? "A soft tune will play 10 seconds before a batch ends." : "Enable sound to hear a gentle reminder before each batch ends."}</p>
        </div>
      </div>
      <div className="sound-actions">
        <button className={`button ${enabled ? "button-enabled" : "button-primary"}`} type="button" onClick={onToggle} aria-pressed={enabled}>
          {enabled ? "Disable notifications" : "Enable notifications"}
        </button>
        <button className="button button-secondary" type="button" onClick={onTest} disabled={!enabled} title={enabled ? "Preview the notification tune" : "Enable notifications to preview the tune"}>
          Test tune
        </button>
      </div>
    </section>
  );
}
