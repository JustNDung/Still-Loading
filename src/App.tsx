import { useState } from "react";
import { evolutions } from "./data/evolutions";
import { skins } from "./data/skins";
import { GameLayout } from "./components/GameLayout";
import { ActionButtons } from "./features/pet/components/ActionButtons";
import { AchievementPanel, AchievementToasts } from "./features/achievements";
import { FeedbackToasts, SoundManager, usePolishFeedback } from "./features/feedback";
import { EvolutionModal } from "./features/pet/components/EvolutionModal";
import { LoadingPet } from "./features/pet/components/LoadingPet";
import { Crisis99Overlay, MiniGameManager } from "./features/minigames";
import { ResourcePanel } from "./features/stats/components/ResourcePanel";
import { DailyReportModal, HowToPlayModal, SettingsModal, SettingsPanel } from "./features/save";
import { StatsPanel } from "./features/stats/components/StatsPanel";
import { SkinPanel } from "./features/upgrades/components/SkinPanel";
import { UpgradePanel } from "./features/upgrades/components/UpgradePanel";
import { DialogueBubble } from "./features/dialogue/components/DialogueBubble";
import { useGameLoop } from "./hooks/useGameLoop";

export function App() {
  const {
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
  } = useGameLoop();
  const [isDailyReportOpen, setIsDailyReportOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHowToPlayOpen, setIsHowToPlayOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(SoundManager.isMuted());
  const { dismissToast, petFeedbackClass, toasts } = usePolishFeedback(gameState);
  const isCrisis99Active = gameState.crisis99.status === "active";
  const selectedSkin = skins.find((skin) => skin.id === gameState.selectedSkinId) ?? skins[0];
  const currentEvolution =
    evolutions.find((evolution) => evolution.id === gameState.currentEvolutionId) ?? evolutions[0];

  return (
    <>
      <GameLayout
        petArea={
          <>
            <LoadingPet
              progress={gameState.stats.loadingPercent}
              mood={gameState.mood}
              stage={gameState.stage}
              spinStability={gameState.stats.spinStability}
              skinClass={selectedSkin.cssClass}
              evolutionClass={currentEvolution.visualStyle}
              feedbackClass={petFeedbackClass}
            />
            <Crisis99Overlay
              crisis99={gameState.crisis99}
              onTemptationClick={triggerCrisis99Failure}
            />
          </>
        }
        statsPanel={
          <>
            <StatsPanel stats={gameState.stats} />
            <ResourcePanel resources={gameState.resources} />
          </>
        }
        actions={<ActionButtons isTempting={isCrisis99Active} onAction={performAction} />}
        miniGames={<MiniGameManager gameState={gameState} onComplete={completeMiniGame} />}
        upgradePanel={
          <>
            <SkinPanel gameState={gameState} onSelectSkin={chooseSkin} />
            <AchievementPanel gameState={gameState} />
            <SettingsPanel
              offlineMessage={offlineMessage}
              onDismissOfflineMessage={() => setOfflineMessage(null)}
              onOpenDailyReport={() => setIsDailyReportOpen(true)}
              onOpenSettings={() => setIsSettingsOpen(true)}
            />
            <UpgradePanel gameState={gameState} onBuyUpgrade={buyUpgrade} />
          </>
        }
        dialogue={<DialogueBubble line={gameState.currentDialogue} />}
      />
      <EvolutionModal evolution={gameState.evolutionModal} onClose={closeEvolutionModal} />
      <AchievementToasts
        achievements={gameState.achievementToasts}
        onDismiss={closeAchievementToast}
      />
      <FeedbackToasts toasts={toasts} onDismiss={dismissToast} />
      {isDailyReportOpen ? (
        <DailyReportModal gameState={gameState} onClose={() => setIsDailyReportOpen(false)} />
      ) : null}
      {isSettingsOpen ? (
        <SettingsModal
          isMuted={isMuted}
          onClose={() => setIsSettingsOpen(false)}
          onOpenHowToPlay={() => setIsHowToPlayOpen(true)}
          onResetSave={resetSave}
          onToggleMute={() => {
            const nextMuted = !isMuted;
            SoundManager.setMuted(nextMuted);
            setIsMuted(nextMuted);
          }}
        />
      ) : null}
      {isHowToPlayOpen ? <HowToPlayModal onClose={() => setIsHowToPlayOpen(false)} /> : null}
    </>
  );
}
