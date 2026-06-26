import { achievements } from "../../data/achievements";
import { evolutions } from "../../data/evolutions";
import { skins } from "../../data/skins";
import {
  AchievementCondition,
  AchievementStats,
  EvolutionDefinition,
  GameState,
  SkinDefinition,
} from "../../types/game";

export function createInitialAchievementStats(): AchievementStats {
  return {
    playSeconds: 0,
    crisis99Survived: 0,
    perfectFeeds: 0,
    cacheFilesCleaned: 0,
    bugEventsResolved: 0,
    overfeeds: 0,
    miniGamesCompleted: 0,
    upgradesPurchased: 0,
    loadingCompletions: 0,
    philosophicalDialogues: 0,
    trustActions: 0,
    failedCrisis99: 0,
  };
}

function canUseEvolution(evolution: EvolutionDefinition, state: GameState) {
  return (
    state.stats.level >= evolution.requiredLevel &&
    state.stats.trust >= (evolution.requiredTrust ?? 0) &&
    state.resources.tinyHope >= (evolution.requiredTinyHope ?? 0)
  );
}

function canUnlockSkin(skin: SkinDefinition, state: GameState) {
  const condition = skin.unlockCondition;

  return (
    state.stats.level >= (condition.minLevel ?? 0) &&
    state.stats.trust >= (condition.minTrust ?? 0) &&
    state.resources.tinyHope >= (condition.minTinyHope ?? 0) &&
    state.resources.errorFragments >= (condition.minErrorFragments ?? 0) &&
    (!condition.achievementId || state.unlockedAchievementIds.includes(condition.achievementId)) &&
    (!condition.evolutionId || state.currentEvolutionId === condition.evolutionId)
  );
}

function meetsAchievementCondition(condition: AchievementCondition, state: GameState) {
  return (
    state.stats.level >= (condition.minLevel ?? 0) &&
    state.stats.trust >= (condition.minTrust ?? 0) &&
    state.resources.tinyHope >= (condition.minTinyHope ?? 0) &&
    state.resources.errorFragments >= (condition.minErrorFragments ?? 0) &&
    state.resources.patience >= (condition.minPatience ?? 0) &&
    state.achievementStats.playSeconds >= (condition.minPlaySeconds ?? 0) &&
    state.achievementStats.crisis99Survived >= (condition.minCrisis99Survived ?? 0) &&
    state.achievementStats.perfectFeeds >= (condition.minPerfectFeeds ?? 0) &&
    state.achievementStats.cacheFilesCleaned >= (condition.minCacheFilesCleaned ?? 0) &&
    state.achievementStats.bugEventsResolved >= (condition.minBugEventsResolved ?? 0) &&
    state.achievementStats.overfeeds >= (condition.minOverfeeds ?? 0) &&
    state.achievementStats.miniGamesCompleted >= (condition.minMiniGamesCompleted ?? 0) &&
    state.achievementStats.upgradesPurchased >= (condition.minUpgradesPurchased ?? 0) &&
    state.achievementStats.loadingCompletions >= (condition.minLoadingCompletions ?? 0) &&
    state.achievementStats.philosophicalDialogues >= (condition.minPhilosophicalDialogues ?? 0) &&
    state.achievementStats.trustActions >= (condition.minTrustActions ?? 0) &&
    state.achievementStats.failedCrisis99 >= (condition.minFailedCrisis99 ?? 0) &&
    (!condition.evolutionId || state.currentEvolutionId === condition.evolutionId) &&
    (!condition.skinId || state.unlockedSkinIds.includes(condition.skinId))
  );
}

export function evaluateProgression(state: GameState): GameState {
  const nextEvolution =
    [...evolutions].reverse().find((evolution) => canUseEvolution(evolution, state)) ?? evolutions[0];
  const evolved = nextEvolution.id !== state.currentEvolutionId;
  const unlockedSkinIds = skins
    .filter((skin) => state.unlockedSkinIds.includes(skin.id) || canUnlockSkin(skin, state))
    .map((skin) => skin.id);
  const newlyUnlockedAchievements = achievements.filter(
    (achievement) =>
      !state.unlockedAchievementIds.includes(achievement.id) &&
      meetsAchievementCondition(achievement.condition, {
        ...state,
        currentEvolutionId: nextEvolution.id,
        unlockedSkinIds,
      }),
  );

  return {
    ...state,
    currentEvolutionId: nextEvolution.id,
    evolutionModal: evolved ? nextEvolution : state.evolutionModal,
    selectedSkinId: unlockedSkinIds.includes(state.selectedSkinId)
      ? state.selectedSkinId
      : "default-spinner",
    unlockedSkinIds,
    unlockedAchievementIds: [
      ...state.unlockedAchievementIds,
      ...newlyUnlockedAchievements.map((achievement) => achievement.id),
    ],
    achievementToasts: [...state.achievementToasts, ...newlyUnlockedAchievements],
  };
}
