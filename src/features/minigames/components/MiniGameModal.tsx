import { ReactNode } from "react";

interface MiniGameModalProps {
  title: string;
  children: ReactNode;
  onClose: () => void;
}

export function MiniGameModal({ title, children, onClose }: MiniGameModalProps) {
  return (
    <div className="minigame-modal" role="dialog" aria-modal="true" aria-label={title}>
      <div className="minigame-modal__panel">
        <div className="minigame-modal__header">
          <h2>{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close mini-game">
            X
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
