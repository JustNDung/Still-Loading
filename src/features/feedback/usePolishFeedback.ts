import { useEffect, useRef, useState } from "react";
import { GameState } from "../../types/game";
import { SoundEventName, SoundManager } from "./SoundManager";

export interface FeedbackToast {
  id: string;
  label: string;
  detail: string;
  tone: "good" | "warn" | "info";
}

interface PolishFeedback {
  petFeedbackClass: string;
  toasts: FeedbackToast[];
  dismissToast: (toastId: string) => void;
}

const triggerClassMap: Record<string, { className: string; sound: SoundEventName; label: string }> = {
  onFeedRam: { className: "pet-feedback-feed", sound: "feedRam", label: "RAM served" },
  onCleanCache: { className: "pet-feedback-clean", sound: "cleanCache", label: "Cache cleaned" },
  onComfort: { className: "pet-feedback-comfort", sound: "comfort", label: "Pet comforted" },
  onLevelUp: { className: "pet-feedback-level", sound: "levelUp", label: "Level up" },
  onLoadingComplete: { className: "pet-feedback-success", sound: "crisisSuccess", label: "Loading complete" },
  on99CrisisSuccess: { className: "pet-feedback-success", sound: "crisisSuccess", label: "99% crisis survived" },
  on99CrisisFail: { className: "pet-feedback-fail", sound: "crisisFail", label: "99% crisis failed" },
  onNotResponding: { className: "pet-feedback-error", sound: "notResponding", label: "Not responding" },
};

function getResourceDiff(previous: GameState, next: GameState) {
  return Object.entries(next.resources)
    .map(([key, value]) => ({
      key,
      diff: Math.floor(value - previous.resources[key as keyof GameState["resources"]]),
    }))
    .filter((entry) => entry.diff > 0 && (entry.key !== "patience" || entry.diff >= 5));
}

export function usePolishFeedback(gameState: GameState): PolishFeedback {
  const previousState = useRef<GameState | null>(null);
  const [petFeedbackClass, setPetFeedbackClass] = useState("");
  const [toasts, setToasts] = useState<FeedbackToast[]>([]);

  const dismissToast = (toastId: string) => {
    setToasts((currentToasts) => currentToasts.filter((toast) => toast.id !== toastId));
  };

  useEffect(() => {
    const previous = previousState.current;
    previousState.current = gameState;

    if (!previous) {
      return;
    }

    const nextToasts: FeedbackToast[] = [];
    const triggerFeedback = triggerClassMap[gameState.currentDialogue.trigger];

    if (triggerFeedback && previous.currentDialogue.id !== gameState.currentDialogue.id) {
      setPetFeedbackClass(triggerFeedback.className);
      SoundManager.play(triggerFeedback.sound);
      window.setTimeout(() => setPetFeedbackClass(""), 720);
    }

    getResourceDiff(previous, gameState).forEach((entry) => {
      nextToasts.push({
        id: `resource-${entry.key}-${Date.now()}`,
        label: `+${entry.diff} ${entry.key}`,
        detail: "Resource gained",
        tone: "good",
      });
    });

    if (gameState.upgradeFeedback && gameState.upgradeFeedback !== previous.upgradeFeedback) {
      SoundManager.play("upgrade");
      nextToasts.push({
        id: `upgrade-${Date.now()}`,
        label: "Upgrade purchased",
        detail: gameState.upgradeFeedback,
        tone: "info",
      });
    }

    if (gameState.unlockedSkinIds.length > previous.unlockedSkinIds.length) {
      SoundManager.play("skin");
      nextToasts.push({
        id: `skin-${Date.now()}`,
        label: "New skin unlocked",
        detail: "Check the Skin panel",
        tone: "good",
      });
    }

    if (gameState.achievementToasts.length > previous.achievementToasts.length) {
      SoundManager.play("achievement");
    }

    if (gameState.evolutionModal && gameState.evolutionModal.id !== previous.evolutionModal?.id) {
      SoundManager.play("evolution");
      setPetFeedbackClass("pet-feedback-evolution");
      window.setTimeout(() => setPetFeedbackClass(""), 900);
    }

    if (nextToasts.length > 0) {
      setToasts((currentToasts) => [...nextToasts, ...currentToasts].slice(0, 5));
    }
  }, [gameState]);

  return {
    petFeedbackClass,
    toasts,
    dismissToast,
  };
}
