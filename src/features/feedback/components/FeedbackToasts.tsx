import { FeedbackToast } from "../usePolishFeedback";

interface FeedbackToastsProps {
  toasts: FeedbackToast[];
  onDismiss: (toastId: string) => void;
}

export function FeedbackToasts({ toasts, onDismiss }: FeedbackToastsProps) {
  if (toasts.length === 0) {
    return null;
  }

  return (
    <div className="feedback-toasts" aria-live="polite">
      {toasts.map((toast) => (
        <button
          type="button"
          className={`feedback-toast feedback-toast--${toast.tone}`}
          key={toast.id}
          onClick={() => onDismiss(toast.id)}
        >
          <strong>{toast.label}</strong>
          <span>{toast.detail}</span>
        </button>
      ))}
    </div>
  );
}
