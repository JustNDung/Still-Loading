import { ReactNode } from "react";
import { createPortal } from "react-dom";

interface MiniGameModalProps {
  title: string;
  children: ReactNode;
  onClose: () => void;
}

export function MiniGameModal({ title, children, onClose }: MiniGameModalProps) {
  return createPortal(
    <div className="minigame-modal" role="dialog" aria-modal="true" aria-label={title}>
      <div className="minigame-modal__panel">
        <div className="minigame-modal__header">
          <h2>{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close mini-game">
            ✕
          </button>
        </div>
        <div className="minigame-modal__body">{children}</div>
      </div>
    </div>,
    document.body,
  );
}