import { DialogueLine } from "../../../types/game";

interface DialogueBubbleProps {
  line: DialogueLine;
}

export function DialogueBubble({ line }: DialogueBubbleProps) {
  return (
    <aside className="dialogue-bubble" aria-live="polite">
      <p>{line.text}</p>
      <span>{line.trigger}</span>
    </aside>
  );
}
