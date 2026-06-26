import { useEffect, useRef, useState } from "react";
import {
  applyPetAction,
  applyMiniGameResult,
  createInitialGameState,
  dismissAchievementToast,
  dismissEvolutionModal,
  failCrisis99,
  purchaseUpgrade,
  selectSkin,
  tickGameState,
} from "../features/pet/gameLogic";
import { loadGameState, resetSaveData, saveGameState } from "../features/save";
import { GameState, MiniGameResult, PetActionId } from "../types/game";

export function useGameLoop() {
  const [loadResult] = useState(() => loadGameState(createInitialGameState()));
  const [gameState, setGameState] = useState<GameState>(() => loadResult.state);
  const [offlineMessage, setOfflineMessage] = useState<string | null>(loadResult.offlineMessage);
  const gameStateRef = useRef(gameState);

  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  useEffect(() => {
    const loopId = window.setInterval(() => {
      setGameState((currentState) => tickGameState(currentState));
    }, 1000);

    return () => window.clearInterval(loopId);
  }, []);

  useEffect(() => {
    const saveId = window.setInterval(() => {
      saveGameState(gameStateRef.current);
    }, 5000);

    return () => window.clearInterval(saveId);
  }, []);

  const updateAndSave = (updater: (currentState: GameState) => GameState) => {
    setGameState((currentState) => {
      const nextState = updater(currentState);
      saveGameState(nextState);
      return nextState;
    });
  };

  const performAction = (actionId: PetActionId) => {
    updateAndSave((currentState) => applyPetAction(currentState, actionId));
  };

  const buyUpgrade = (upgradeId: string) => {
    updateAndSave((currentState) => purchaseUpgrade(currentState, upgradeId));
  };

  const triggerCrisis99Failure = () => {
    updateAndSave((currentState) => failCrisis99(currentState));
  };

  const completeMiniGame = (result: MiniGameResult) => {
    updateAndSave((currentState) => applyMiniGameResult(currentState, result));
  };

  const chooseSkin = (skinId: string) => {
    updateAndSave((currentState) => selectSkin(currentState, skinId));
  };

  const closeEvolutionModal = () => {
    updateAndSave((currentState) => dismissEvolutionModal(currentState));
  };

  const closeAchievementToast = (achievementId: string) => {
    updateAndSave((currentState) => dismissAchievementToast(currentState, achievementId));
  };

  const resetSave = () => {
    if (!window.confirm("Reset save và bắt đầu lại từ đầu?")) {
      return;
    }

    resetSaveData();
    const freshState = createInitialGameState();
    saveGameState(freshState);
    setOfflineMessage(null);
    setGameState(freshState);
  };

  return {
    gameState,
    buyUpgrade,
    chooseSkin,
    closeAchievementToast,
    closeEvolutionModal,
    completeMiniGame,
    offlineMessage,
    performAction,
    resetSave,
    setOfflineMessage,
    triggerCrisis99Failure,
  };
}
