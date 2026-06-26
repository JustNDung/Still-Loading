interface SettingsModalProps {
  isMuted: boolean;
  onClose: () => void;
  onToggleMute: () => void;
  onOpenHowToPlay: () => void;
  onResetSave: () => void;
}

export function SettingsModal({
  isMuted,
  onClose,
  onToggleMute,
  onOpenHowToPlay,
  onResetSave,
}: SettingsModalProps) {
  return (
    <div className="settings-modal" role="dialog" aria-modal="true" aria-label="Settings">
      <div className="settings-modal__panel">
        <div className="settings-modal__header">
          <h2>Settings</h2>
          <button type="button" onClick={onClose} aria-label="Close settings">
            X
          </button>
        </div>
        <div className="settings-modal__actions">
          <button type="button" onClick={onToggleMute} aria-label="Toggle sound mute">
            {isMuted ? "Unmute sound placeholder" : "Mute sound placeholder"}
          </button>
          <button type="button" onClick={onOpenHowToPlay}>
            How to Play
          </button>
          <button type="button" className="settings-actions__danger" onClick={onResetSave}>
            Reset Save
          </button>
        </div>
        <p className="credits">Made for people who have stared at 99% and changed as a person.</p>
      </div>
    </div>
  );
}
