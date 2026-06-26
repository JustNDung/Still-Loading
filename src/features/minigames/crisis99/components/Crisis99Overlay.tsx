import { Crisis99State } from "../../../../types/game";

interface Crisis99OverlayProps {
  crisis99: Crisis99State;
  onTemptationClick: () => void;
}

const temptationLabels = [
  "Bấm để tải nhanh hơn",
  "Turbo 100% miễn phí",
  "Tin tôi đi, nút này ổn",
  "Chỉ một click thôi",
  "Tăng tốc bằng niềm tin",
];

export function Crisis99Overlay({ crisis99, onTemptationClick }: Crisis99OverlayProps) {
  if (crisis99.status !== "active") {
    return null;
  }

  const progress = crisis99.duration > 0 ? crisis99.timeRemaining / crisis99.duration : 0;
  const visibleTemptations = temptationLabels.slice(0, crisis99.temptationCount);

  return (
    <div className="crisis99-overlay" role="alert" aria-live="assertive">
      <div className="crisis99-panel">
        <div className="crisis99-panel__header">
          <span>99% Crisis</span>
          <strong>{crisis99.timeRemaining}s</strong>
        </div>
        <div className="crisis99-bar" aria-label="99 percent crisis timer">
          <span style={{ transform: `scaleX(${progress})` }} />
        </div>
        <p>Đừng bấm gì hết. Pet đang thương lượng với 1% cuối cùng.</p>
      </div>

      <div className="crisis99-temptations">
        {visibleTemptations.map((label, index) => (
          <button
            className={`crisis99-popup crisis99-popup--${index + 1}`}
            type="button"
            key={label}
            onClick={onTemptationClick}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
