interface HowToPlayModalProps {
  onClose: () => void;
}

export function HowToPlayModal({ onClose }: HowToPlayModalProps) {
  return (
    <div className="settings-modal" role="dialog" aria-modal="true" aria-label="How to play">
      <div className="settings-modal__panel">
        <div className="settings-modal__header">
          <h2>How to Play</h2>
          <button type="button" onClick={onClose} aria-label="Close how to play">
            X
          </button>
        </div>
        <ul className="how-to-play-list">
          <li>Keep RAM, cache, trust, and emotional buffer under control.</li>
          <li>Use Feed RAM, Clean Cache, and Comfort when the pet actually needs it.</li>
          <li>At 99%, do not press anything. The game will lie to you.</li>
          <li>Play mini-games for resources, upgrades, skins, and achievements.</li>
        </ul>
      </div>
    </div>
  );
}
