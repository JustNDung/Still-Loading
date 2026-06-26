import { clamp } from "../../utils/clamp";
import { selectDialogue } from "../dialogue";
import { DailyStats, GameState, PetMood, PetStats, ResourceState } from "../../types/game";
import { createDailyStats, ensureTodayDailyStats, getTodayKey } from "./dailyStats";

const saveKey = "still-loading-save";
const saveVersion = 1;
const maxOfflineMinutes = 120;

interface SaveEnvelope {
  version: number;
  savedAt: number;
  state: GameState;
}

export interface LoadResult {
  state: GameState;
  offlineMessage: string | null;
}

function getStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isValidEnvelope(value: unknown): value is SaveEnvelope {
  return (
    isRecord(value) &&
    value.version === saveVersion &&
    typeof value.savedAt === "number" &&
    isRecord(value.state)
  );
}

function sanitizeNumber(value: number, fallback: number, min = 0, max = Number.POSITIVE_INFINITY) {
  return Number.isFinite(value) ? clamp(value, min, max) : fallback;
}

function sanitizeStats(fallback: PetStats, savedStats: PetStats): PetStats {
  return {
    level: Math.max(1, Math.floor(sanitizeNumber(savedStats.level, fallback.level))),
    xp: sanitizeNumber(savedStats.xp, fallback.xp),
    loadingPercent: sanitizeNumber(savedStats.loadingPercent, fallback.loadingPercent, 0, 100),
    spinStability: sanitizeNumber(savedStats.spinStability, fallback.spinStability, 0, 100),
    cache: sanitizeNumber(savedStats.cache, fallback.cache, 0, 100),
    ram: sanitizeNumber(savedStats.ram, fallback.ram, 0, 100),
    trust: sanitizeNumber(savedStats.trust, fallback.trust, 0, 100),
    emotionalBuffer: sanitizeNumber(
      savedStats.emotionalBuffer,
      fallback.emotionalBuffer,
      0,
      100,
    ),
  };
}

function sanitizeResources(fallback: ResourceState, savedResources: ResourceState): ResourceState {
  return {
    patience: sanitizeNumber(savedResources.patience, fallback.patience),
    cacheDust: sanitizeNumber(savedResources.cacheDust, fallback.cacheDust),
    ramBites: sanitizeNumber(savedResources.ramBites, fallback.ramBites),
    errorFragments: sanitizeNumber(savedResources.errorFragments, fallback.errorFragments),
    tinyHope: sanitizeNumber(savedResources.tinyHope, fallback.tinyHope),
  };
}

function sanitizeDailyStats(fallback: DailyStats, savedDailyStats: DailyStats | undefined) {
  const todayStats = ensureTodayDailyStats(savedDailyStats ?? fallback);

  return {
    ...fallback,
    ...todayStats,
    moodCounts: {
      ...fallback.moodCounts,
      ...todayStats.moodCounts,
    } as Record<PetMood, number>,
  };
}

function mergeSavedState(fallback: GameState, savedState: GameState): GameState {
  return {
    ...fallback,
    ...savedState,
    stats: sanitizeStats(fallback.stats, { ...fallback.stats, ...savedState.stats }),
    resources: sanitizeResources(fallback.resources, {
      ...fallback.resources,
      ...savedState.resources,
    }),
    dialogueState: { ...fallback.dialogueState, ...savedState.dialogueState },
    actionStreak: { ...fallback.actionStreak, ...savedState.actionStreak },
    crisis99: { ...fallback.crisis99, ...savedState.crisis99, status: "inactive" },
    upgrades: { ...fallback.upgrades, ...savedState.upgrades },
    currentDialogue: savedState.currentDialogue ?? fallback.currentDialogue,
    evolutionModal: null,
    achievementToasts: [],
    achievementStats: { ...fallback.achievementStats, ...savedState.achievementStats },
    dailyStats: sanitizeDailyStats(fallback.dailyStats, savedState.dailyStats ?? createDailyStats()),
    lastPlayedDate: savedState.lastPlayedDate ?? getTodayKey(),
  };
}

function applyOfflineProgress(state: GameState, savedAt: number): LoadResult {
  const offlineMinutes = Math.floor((Date.now() - savedAt) / 60000);

  if (offlineMinutes <= 0) {
    return { state, offlineMessage: null };
  }

  const cappedMinutes = Math.min(maxOfflineMinutes, offlineMinutes);
  const patienceReward = Math.min(240, cappedMinutes * 2);
  const cacheGain = Math.min(18, cappedMinutes * 0.25);
  const dialogueResult = selectDialogue("onOfflineReturn", state.mood, state.dialogueState, {
    now: Date.now(),
    stats: state.stats,
    resources: state.resources,
    preferredTags: ["offline"],
  });

  return {
    state: {
      ...state,
      currentDialogue: dialogueResult.line,
      dialogueState: dialogueResult.dialogueState,
      resources: {
        ...state.resources,
        patience: state.resources.patience + patienceReward,
      },
      stats: {
        ...state.stats,
        cache: clamp(state.stats.cache + cacheGain, 0, 100),
      },
    },
    offlineMessage: `Bạn đã đi ${offlineMinutes} phút. Pet vẫn quay trong lúc bạn rời đi.`,
  };
}

export function loadGameState(fallback: GameState): LoadResult {
  const storage = getStorage();

  if (!storage) {
    return { state: fallback, offlineMessage: null };
  }

  try {
    const rawSave = storage.getItem(saveKey);

    if (!rawSave) {
      return { state: fallback, offlineMessage: null };
    }

    const parsed = JSON.parse(rawSave) as unknown;

    if (!isValidEnvelope(parsed)) {
      return { state: fallback, offlineMessage: null };
    }

    return applyOfflineProgress(mergeSavedState(fallback, parsed.state), parsed.savedAt);
  } catch {
    return { state: fallback, offlineMessage: null };
  }
}

export function saveGameState(state: GameState) {
  const storage = getStorage();

  if (!storage) {
    return false;
  }

  try {
    const envelope: SaveEnvelope = {
      version: saveVersion,
      savedAt: Date.now(),
      state: {
        ...state,
        evolutionModal: null,
        achievementToasts: [],
        lastPlayedDate: getTodayKey(),
      },
    };

    storage.setItem(saveKey, JSON.stringify(envelope));
    return true;
  } catch {
    return false;
  }
}

export function resetSaveData() {
  const storage = getStorage();

  if (!storage) {
    return false;
  }

  try {
    storage.removeItem(saveKey);
    return true;
  } catch {
    return false;
  }
}
