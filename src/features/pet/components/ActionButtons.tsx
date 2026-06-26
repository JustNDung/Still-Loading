import { petActions } from "../../../data/actions";
import { PetActionId } from "../../../types/game";

interface ActionButtonsProps {
  isTempting?: boolean;
  onAction: (actionId: PetActionId) => void;
}

export function ActionButtons({ isTempting = false, onAction }: ActionButtonsProps) {
  return (
    <section className="panel-section" aria-labelledby="actions-title">
      <h2 id="actions-title">Care Actions</h2>
      <div className="action-grid">
        {petActions.map((action) => (
          <button
            className={`action-button${isTempting ? " action-button--tempting" : ""}`}
            type="button"
            key={action.id}
            onClick={() => onAction(action.id)}
            title={action.description}
            aria-label={`${action.label}. ${action.description}`}
          >
            <span className="action-button__icon" aria-hidden="true">
              {action.icon}
            </span>
            <span className="action-button__copy">
              <strong>{action.label}</strong>
              <small>{action.description}</small>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
