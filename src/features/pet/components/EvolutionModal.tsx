import { EvolutionDefinition } from "../../../types/game";

interface EvolutionModalProps {
  evolution: EvolutionDefinition | null;
  onClose: () => void;
}

export function EvolutionModal({ evolution, onClose }: EvolutionModalProps) {
  if (!evolution) {
    return null;
  }

  return (
    <div className="evolution-modal" role="dialog" aria-modal="true" aria-label="Evolution unlocked">
      <div className="evolution-modal__panel">
        <span>Evolution unlocked</span>
        <h2>{evolution.name}</h2>
        <p>{evolution.description}</p>
        <em>{evolution.dialogueFlavor}</em>
        <button type="button" onClick={onClose}>
          Continue spinning
        </button>
      </div>
    </div>
  );
}
