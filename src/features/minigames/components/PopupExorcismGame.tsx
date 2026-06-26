import { useEffect, useState } from "react";
import { popupDefinitions } from "../../../data/minigames";
import { MiniGameResult } from "../../../types/game";

interface PopupExorcismGameProps {
  onComplete: (result: MiniGameResult) => void;
}

export function PopupExorcismGame({ onComplete }: PopupExorcismGameProps) {
  const [closedRealCount, setClosedRealCount] = useState(0);
  const [wrongClickCount, setWrongClickCount] = useState(0);
  const [remainingPopupIds, setRemainingPopupIds] = useState(() =>
    popupDefinitions.map((popup) => popup.id),
  );
  const [timeLeft, setTimeLeft] = useState(18);

  useEffect(() => {
    const realPopupsLeft = popupDefinitions.some(
      (popup) => popup.isRealError && remainingPopupIds.includes(popup.id),
    );

    if (timeLeft <= 0 || !realPopupsLeft) {
      const outcome = closedRealCount >= 3 && wrongClickCount === 0 ? "success" : closedRealCount >= 2 ? "partial" : "fail";

      onComplete({
        gameId: "popup-exorcism",
        outcome,
        summary: `Popup Exorcism: closed ${closedRealCount} real errors, ${wrongClickCount} cursed clicks`,
        statsDelta: {
          emotionalBuffer: wrongClickCount > 0 ? wrongClickCount * 7 : -6,
          trust: wrongClickCount > 0 ? -wrongClickCount * 4 : 4,
          spinStability: closedRealCount * 2,
        },
        resourcesDelta: {
          errorFragments: closedRealCount * 3,
        },
        achievementDeltas: {
          bugEventsResolved: closedRealCount,
        },
        dailyDeltas: {
          bugEventsResolved: closedRealCount,
        },
        dialogueTrigger: outcome === "fail" ? "onSpamAction" : "onNotResponding",
      });
      return;
    }

    const timerId = window.setTimeout(() => setTimeLeft((current) => current - 1), 1000);

    return () => window.clearTimeout(timerId);
  }, [closedRealCount, onComplete, remainingPopupIds, timeLeft, wrongClickCount]);

  const closePopup = (popupId: string) => {
    const popup = popupDefinitions.find((candidate) => candidate.id === popupId);

    if (!popup) {
      return;
    }

    setRemainingPopupIds((currentIds) => currentIds.filter((id) => id !== popupId));

    if (popup.isRealError) {
      setClosedRealCount((currentCount) => currentCount + 1);
    } else {
      setWrongClickCount((currentCount) => currentCount + 1);
    }
  };

  return (
    <div className="minigame-body">
      <div className="minigame-status">
        <span>{timeLeft}s</span>
        <strong>{closedRealCount} real errors closed</strong>
      </div>
      <div className="popup-field">
        {popupDefinitions.map((popup, index) =>
          remainingPopupIds.includes(popup.id) ? (
            <article className={`exorcism-popup exorcism-popup--${index + 1}`} key={popup.id}>
              <div>
                <strong>{popup.title}</strong>
                <button type="button" onClick={() => closePopup(popup.id)}>
                  X
                </button>
              </div>
              <p>{popup.message}</p>
            </article>
          ) : null,
        )}
      </div>
    </div>
  );
}
