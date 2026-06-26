import { GameState, PetStats, ResourceState } from "../types/game";
import { createInitialAchievementStats } from "../features/achievements";
import { createInactiveCrisis99State } from "../features/minigames/crisis99/Crisis99System";
import { createDailyStats, getTodayKey } from "../features/save";
import { dialogues } from "./dialogues";

export const initialPetStats: PetStats = {
  level: 1,
  xp: 0,
  loadingPercent: 0,
  spinStability: 68,
  cache: 20,
  ram: 72,
  trust: 55,
  emotionalBuffer: 28,
};

export const initialResources: ResourceState = {
  patience: 22,
  cacheDust: 6,
  ramBites: 8,
  errorFragments: 4,
  tinyHope: 1,
};

export const initialGameState: GameState = {
  stats: initialPetStats,
  resources: initialResources,
  mood: "neutral",
  stage: "booting",
  currentDialogue: dialogues[0],
  dialogueState: {
    recentDialogueIds: [],
    cooldowns: {},
    lastChangedAt: 0,
  },
  reachedMilestones: [],
  actionStreak: {
    actionId: null,
    count: 0,
  },
  crisis99: createInactiveCrisis99State(),
  upgrades: {},
  upgradeFeedback: null,
  currentEvolutionId: "baby-loader",
  evolutionModal: null,
  selectedSkinId: "default-spinner",
  unlockedSkinIds: ["default-spinner"],
  unlockedAchievementIds: [],
  achievementToasts: [],
  achievementStats: createInitialAchievementStats(),
  dailyStats: createDailyStats(),
  lastPlayedDate: getTodayKey(),
};
