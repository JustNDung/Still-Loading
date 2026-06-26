import { initialGameState } from "../../data/initialState";
import { evolutions } from "../../data/evolutions";
import { upgrades } from "../../data/upgrades";
import { evaluateProgression } from "../achievements";
import { createInitialDialogueState, selectDialogue } from "../dialogue/DialogueSystem";
import { ensureTodayDailyStats, getTodayKey } from "../save";
import {
  createActiveCrisis99State,
  createInactiveCrisis99State,
  getCrisis99FailPercent,
  isCrisis99Active,
  shouldCompleteCrisis99,
  tickCrisis99,
} from "../minigames";
import {
  calculateUpgradeCost,
  canAffordUpgrade,
  getUpgradeLevel,
  getUpgradeModifiers,
  spendResource,
} from "../upgrades/upgradeUtils";
import { clamp } from "../../utils/clamp";
import {
  DialogueTrigger,
  GameState,
  MiniGameResult,
  PetActionId,
  PetMood,
  PetStage,
} from "../../types/game";

const milestonePercents = [25, 50, 75, 99] as const;
const balance = {
  baseCacheGain: 0.78,
  minCacheGain: 0.15,
  baseRamDecay: 0.42,
  highBufferTrustDecay: 0.18,
  baseTrustDecay: 0.035,
  highCacheBufferGain: 0.28,
  calmBufferRecovery: -0.16,
  baseLoadingSpeed: 0.26,
};

function getCurrentEvolution(state: GameState) {
  return evolutions.find((evolution) => evolution.id === state.currentEvolutionId) ?? evolutions[0];
}

function resolveMood(stats: GameState["stats"]): PetMood {
  if (stats.emotionalBuffer >= 88) {
    return "panicked";
  }

  if (stats.trust <= 24) {
    return "annoyed";
  }

  if (stats.ram <= 18) {
    return "hungry";
  }

  if (stats.cache >= 76 || stats.spinStability <= 34) {
    return "laggy";
  }

  if (stats.trust >= 74 && stats.ram >= 45) {
    return "happy";
  }

  return "neutral";
}

function resolveStage(stats: GameState["stats"], mood: PetMood): PetStage {
  if (stats.level >= 5) {
    return "evolved";
  }

  if (mood === "laggy" || stats.cache >= 82) {
    return "fragmented";
  }

  if (stats.loadingPercent < 12) {
    return "booting";
  }

  if (stats.spinStability >= 70 && stats.trust >= 55) {
    return "stable";
  }

  return "buffering";
}

function getStatusTrigger(mood: PetMood, stats: GameState["stats"]): DialogueTrigger | null {
  if (stats.spinStability <= 12 || stats.emotionalBuffer >= 94) {
    return "onNotResponding";
  }

  if (mood === "hungry") {
    return "onRamLow";
  }

  if (mood === "laggy") {
    return "onCacheHigh";
  }

  if (mood === "annoyed") {
    return "onTrustLow";
  }

  return null;
}

function getMilestoneTrigger(
  previousPercent: number,
  nextPercent: number,
  reachedMilestones: number[],
): { trigger: DialogueTrigger | null; reachedMilestones: number[]; preferredTags: string[] } {
  const crossedMilestone = milestonePercents.find(
    (milestone) =>
      previousPercent < milestone &&
      nextPercent >= milestone &&
      !reachedMilestones.includes(milestone),
  );

  if (!crossedMilestone) {
    return { trigger: null, reachedMilestones, preferredTags: [] };
  }

  return {
    trigger: crossedMilestone === 99 ? "on99Crisis" : "onIdle",
    reachedMilestones: [...reachedMilestones, crossedMilestone],
    preferredTags: crossedMilestone === 99 ? ["milestone"] : ["milestone"],
  };
}

function finalizeState(
  state: GameState,
  requestedTrigger: DialogueTrigger | null = null,
  preferredTags: string[] = [],
  now = Date.now(),
): GameState {
  const mood = resolveMood(state.stats);
  const stage = resolveStage(state.stats, mood);
  const dailyStats = ensureTodayDailyStats(state.dailyStats);
  const statusTrigger = getStatusTrigger(mood, state.stats);
  const shouldSayIdle = now - state.dialogueState.lastChangedAt >= 8000;
  const trigger = requestedTrigger ?? statusTrigger ?? (shouldSayIdle ? "onIdle" : null);

  if (!trigger) {
    return evaluateProgression({
      ...state,
      dailyStats,
      lastPlayedDate: getTodayKey(),
      mood,
      stage,
    });
  }

  const dialogueResult = selectDialogue(trigger, mood, state.dialogueState, {
    stats: state.stats,
    resources: state.resources,
    preferredTags,
    now,
  });

  return evaluateProgression({
    ...state,
    dailyStats,
    lastPlayedDate: getTodayKey(),
    mood,
    stage,
    currentDialogue: dialogueResult.line,
    dialogueState: dialogueResult.dialogueState,
    achievementStats: {
      ...state.achievementStats,
      philosophicalDialogues:
        state.achievementStats.philosophicalDialogues +
        (dialogueResult.line.tags?.includes("milestone") ? 1 : 0),
    },
  });
}

export function createInitialGameState(): GameState {
  const now = Date.now();
  const initialDialogue = selectDialogue("onGameStart", "neutral", createInitialDialogueState(now), {
    stats: initialGameState.stats,
    resources: initialGameState.resources,
    now,
  });

  return {
    ...initialGameState,
    stats: { ...initialGameState.stats },
    resources: { ...initialGameState.resources },
    currentDialogue: initialDialogue.line,
    dialogueState: initialDialogue.dialogueState,
    reachedMilestones: [...initialGameState.reachedMilestones],
    actionStreak: { ...initialGameState.actionStreak },
    crisis99: { ...initialGameState.crisis99 },
    upgrades: { ...initialGameState.upgrades },
    upgradeFeedback: null,
    currentEvolutionId: initialGameState.currentEvolutionId,
    evolutionModal: null,
    selectedSkinId: initialGameState.selectedSkinId,
    unlockedSkinIds: [...initialGameState.unlockedSkinIds],
    unlockedAchievementIds: [...initialGameState.unlockedAchievementIds],
    achievementToasts: [],
    achievementStats: { ...initialGameState.achievementStats },
    dailyStats: { ...initialGameState.dailyStats, moodCounts: { ...initialGameState.dailyStats.moodCounts } },
    lastPlayedDate: initialGameState.lastPlayedDate,
  };
}

export function tickGameState(state: GameState): GameState {
  const modifiers = getUpgradeModifiers(state.upgrades);
  const evolutionModifier = getCurrentEvolution(state).statModifier;
  if (isCrisis99Active(state)) {
    const crisis99 = tickCrisis99(state.crisis99);
    const shouldTaunt =
      crisis99.status === "active" &&
      crisis99.timeRemaining > 0 &&
      crisis99.timeRemaining % Math.max(3, 6 - Math.min(3, crisis99.tauntLevel)) === 0;
    const tickingState = {
      ...state,
      crisis99,
      stats: {
        ...state.stats,
        loadingPercent: 99,
      },
      resources: {
        ...state.resources,
        patience: state.resources.patience + 1 + modifiers.patienceGain,
      },
      achievementStats: {
        ...state.achievementStats,
        playSeconds: state.achievementStats.playSeconds + 1,
      },
      dailyStats: {
        ...ensureTodayDailyStats(state.dailyStats),
        waitSeconds: ensureTodayDailyStats(state.dailyStats).waitSeconds + 1,
        moodCounts: {
          ...ensureTodayDailyStats(state.dailyStats).moodCounts,
          [state.mood]: ensureTodayDailyStats(state.dailyStats).moodCounts[state.mood] + 1,
        },
      },
    };

    if (shouldCompleteCrisis99(crisis99)) {
      return completeCrisis99(tickingState);
    }

    return finalizeState(tickingState, shouldTaunt ? "on99Crisis" : null, ["taunt"]);
  }

  if (state.stats.loadingPercent >= 100) {
    return finalizeState(
      {
        ...state,
        stats: {
          ...state.stats,
          loadingPercent: 0,
        },
        reachedMilestones: [],
      },
      "onLoadingComplete",
      ["progress"],
    );
  }

  const previousLoading = state.stats.loadingPercent;
  const stabilityDrag = state.stats.cache * 0.026 + (100 - state.stats.ram) * 0.018;
  const stabilityRecovery =
    (state.stats.cache < 45 && state.stats.ram > 38 ? 0.9 : 0.2) +
    modifiers.spinStabilityRecovery +
    (evolutionModifier?.spinStabilityRecovery ?? 0);
  const spinStability = clamp(
    state.stats.spinStability + stabilityRecovery - stabilityDrag,
    0,
    100,
  );
  const loadingSpeed = clamp(
    balance.baseLoadingSpeed + spinStability / 280 - state.stats.cache / 520,
    0.04,
    0.82,
  );
  let loadingPercent = previousLoading + loadingSpeed;
  let xp = state.stats.xp;
  let level = state.stats.level;
  let eventTrigger: DialogueTrigger | null = null;
  let reachedMilestones = state.reachedMilestones;
  const previousLevel = state.stats.level;
  const previousStage = state.stage;
  const milestoneResult = getMilestoneTrigger(previousLoading, loadingPercent, reachedMilestones);
  eventTrigger = eventTrigger ?? milestoneResult.trigger;
  const enteringCrisis99 = loadingPercent >= 99 && !state.reachedMilestones.includes(99);

  if (enteringCrisis99) {
    loadingPercent = 99;
    reachedMilestones = [...new Set([...milestoneResult.reachedMilestones, 99])];
    eventTrigger = "on99Crisis";
  }

  const nextCache = clamp(
    state.stats.cache +
      Math.max(
        balance.minCacheGain,
        balance.baseCacheGain -
          modifiers.cacheGainReduction -
          (evolutionModifier?.cacheResistance ?? 0),
      ),
    0,
    100,
  );
  const baseEmotionalDelta =
    state.stats.cache > 78 ? balance.highCacheBufferGain : balance.calmBufferRecovery;
  const nextEmotionalBuffer = clamp(
    state.stats.emotionalBuffer +
      (baseEmotionalDelta > 0
        ? Math.max(0.04, baseEmotionalDelta - modifiers.emotionalBufferGainReduction)
        : baseEmotionalDelta),
    0,
    100,
  );
  const notRespondingSeverity =
    nextEmotionalBuffer >= 94 || spinStability <= 12
      ? 1 - Math.min(0.75, modifiers.notRespondingChanceReduction)
      : 0;
  const resolvedBugEvent = notRespondingSeverity > 0 && Math.random() < notRespondingSeverity * 0.25;

  const nextState = {
    ...state,
    stats: {
      ...state.stats,
      level,
      xp,
      loadingPercent,
      spinStability,
      cache: nextCache,
      ram: clamp(state.stats.ram - balance.baseRamDecay, 0, 100),
      trust: clamp(
        state.stats.trust -
          (state.stats.emotionalBuffer > 76
            ? balance.highBufferTrustDecay
            : balance.baseTrustDecay),
        0,
        100,
      ),
      emotionalBuffer: nextEmotionalBuffer,
    },
    resources: {
      ...state.resources,
      patience: state.resources.patience + 1 + modifiers.patienceGain,
      errorFragments:
        state.resources.errorFragments + (resolvedBugEvent ? 1 + modifiers.errorFragmentReward : 0),
    },
    achievementStats: {
      ...state.achievementStats,
      playSeconds: state.achievementStats.playSeconds + 1,
      bugEventsResolved:
        state.achievementStats.bugEventsResolved + (resolvedBugEvent ? 1 : 0),
    },
    dailyStats: {
      ...ensureTodayDailyStats(state.dailyStats),
      waitSeconds: ensureTodayDailyStats(state.dailyStats).waitSeconds + 1,
      moodCounts: {
        ...ensureTodayDailyStats(state.dailyStats).moodCounts,
        [state.mood]: ensureTodayDailyStats(state.dailyStats).moodCounts[state.mood] + 1,
      },
    },
    reachedMilestones,
    crisis99: enteringCrisis99 ? createActiveCrisis99State(state.stats.level) : state.crisis99,
  };
  const previewMood = resolveMood(nextState.stats);
  const previewStage = resolveStage(nextState.stats, previewMood);

  if (level > previousLevel) {
    eventTrigger = "onLevelUp";
  }

  if (previewStage === "evolved" && previousStage !== "evolved") {
    eventTrigger = "onEvolution";
  }

  return finalizeState(
    {
      ...nextState,
      mood: previewMood,
      stage: previewStage,
    },
    eventTrigger,
    milestoneResult.preferredTags,
  );
}

export function applyPetAction(state: GameState, actionId: PetActionId): GameState {
  if (isCrisis99Active(state)) {
    return failCrisis99(state);
  }

  const modifiers = getUpgradeModifiers(state.upgrades);
  const evolutionModifier = getCurrentEvolution(state).statModifier;
  const trustBonus = modifiers.trustGain + (evolutionModifier?.trustGain ?? 0);
  const streakCount = state.actionStreak.actionId === actionId ? state.actionStreak.count + 1 : 1;
  const nextStreak = {
    actionId,
    count: streakCount,
  };
  const isSpamming = streakCount >= 4;

  if (actionId === "feed-ram") {
    const emotionalPenalty = isSpamming ? 9 : streakCount >= 3 ? 4 : 0;

    return finalizeState(
      {
        ...state,
        upgradeFeedback: null,
        stats: {
          ...state.stats,
          ram: clamp(state.stats.ram + 18, 0, 100),
          spinStability: clamp(state.stats.spinStability + 5, 0, 100),
          trust: clamp(state.stats.trust + 1 + trustBonus, 0, 100),
          emotionalBuffer: clamp(
            state.stats.emotionalBuffer +
              Math.max(0, emotionalPenalty - modifiers.emotionalBufferGainReduction),
            0,
            100,
          ),
        },
        resources: {
          ...state.resources,
          ramBites: state.resources.ramBites + (state.stats.ram <= 60 && !isSpamming ? 2 : 0),
        },
      actionStreak: nextStreak,
        achievementStats: {
          ...state.achievementStats,
          trustActions: state.achievementStats.trustActions + 1,
        },
        dailyStats: {
          ...ensureTodayDailyStats(state.dailyStats),
          actionsPressed: ensureTodayDailyStats(state.dailyStats).actionsPressed + 1,
          ramFed: ensureTodayDailyStats(state.dailyStats).ramFed + 18,
        },
      },
      isSpamming ? "onSpamAction" : "onFeedRam",
    );
  }

  if (actionId === "clean-cache") {
    return finalizeState(
      {
        ...state,
        upgradeFeedback: null,
        stats: {
          ...state.stats,
          cache: clamp(state.stats.cache - 22, 0, 100),
          spinStability: clamp(state.stats.spinStability + 2, 0, 100),
          trust: clamp(state.stats.trust + 3 + trustBonus, 0, 100),
        },
        resources: {
          ...state.resources,
          cacheDust: state.resources.cacheDust + 4,
        },
      actionStreak: nextStreak,
        achievementStats: {
          ...state.achievementStats,
          trustActions: state.achievementStats.trustActions + 1,
        },
        dailyStats: {
          ...ensureTodayDailyStats(state.dailyStats),
          actionsPressed: ensureTodayDailyStats(state.dailyStats).actionsPressed + 1,
        },
      },
      "onCleanCache",
    );
  }

  return finalizeState(
    {
      ...state,
      upgradeFeedback: null,
      stats: {
        ...state.stats,
        trust: clamp(state.stats.trust + (isSpamming ? -8 : 10 + trustBonus), 0, 100),
        emotionalBuffer: clamp(
          state.stats.emotionalBuffer +
            (isSpamming
              ? Math.max(0, 10 - modifiers.emotionalBufferGainReduction)
              : -12),
          0,
          100,
        ),
      },
      resources: {
        ...state.resources,
        tinyHope: state.resources.tinyHope + (isSpamming ? 0 : 1),
        errorFragments: state.resources.errorFragments + (isSpamming ? 1 : 0),
      },
      actionStreak: nextStreak,
      achievementStats: {
        ...state.achievementStats,
        trustActions: state.achievementStats.trustActions + (isSpamming ? 0 : 1),
      },
      dailyStats: {
        ...ensureTodayDailyStats(state.dailyStats),
        actionsPressed: ensureTodayDailyStats(state.dailyStats).actionsPressed + 1,
      },
    },
    isSpamming ? "onSpamAction" : "onComfort",
  );
}

export function completeCrisis99(state: GameState): GameState {
  const modifiers = getUpgradeModifiers(state.upgrades);
  const evolutionModifier = getCurrentEvolution(state).statModifier;
  const xp = state.stats.xp + 55;
  const level = Math.floor(xp / 100) + 1;

  return finalizeState(
    {
      ...state,
      crisis99: createInactiveCrisis99State(),
      stats: {
        ...state.stats,
        xp,
        level,
        loadingPercent: 100,
        trust: clamp(
          state.stats.trust + 8 + modifiers.trustGain + (evolutionModifier?.trustGain ?? 0),
          0,
          100,
        ),
        emotionalBuffer: clamp(state.stats.emotionalBuffer - 10, 0, 100),
      },
      resources: {
        ...state.resources,
        tinyHope: state.resources.tinyHope + 2 + modifiers.tinyHopeReward,
      },
      actionStreak: {
        actionId: null,
        count: 0,
      },
      reachedMilestones: [],
      achievementStats: {
        ...state.achievementStats,
        crisis99Survived: state.achievementStats.crisis99Survived + 1,
        loadingCompletions: state.achievementStats.loadingCompletions + 1,
      },
      dailyStats: {
        ...ensureTodayDailyStats(state.dailyStats),
        crisis99Survived: ensureTodayDailyStats(state.dailyStats).crisis99Survived + 1,
      },
    },
    "on99CrisisSuccess",
    ["success"],
  );
}

export function failCrisis99(state: GameState): GameState {
  if (!isCrisis99Active(state)) {
    return state;
  }

  const modifiers = getUpgradeModifiers(state.upgrades);

  return finalizeState(
    {
      ...state,
      crisis99: createInactiveCrisis99State(),
      stats: {
        ...state.stats,
        loadingPercent: getCrisis99FailPercent(),
        trust: clamp(state.stats.trust - 12, 0, 100),
        emotionalBuffer: clamp(state.stats.emotionalBuffer + 18, 0, 100),
        spinStability: clamp(state.stats.spinStability - 10, 0, 100),
      },
      resources: {
        ...state.resources,
        errorFragments: state.resources.errorFragments + 1 + modifiers.errorFragmentReward,
      },
      actionStreak: {
        actionId: "comfort",
        count: 4,
      },
      reachedMilestones: state.reachedMilestones.filter((milestone) => milestone !== 99),
      achievementStats: {
        ...state.achievementStats,
        failedCrisis99: state.achievementStats.failedCrisis99 + 1,
      },
    },
    "on99CrisisFail",
    ["fail"],
  );
}

export function applyMiniGameResult(state: GameState, result: MiniGameResult): GameState {
  const nextStats = {
    ...state.stats,
    level: state.stats.level + (result.statsDelta.level ?? 0),
    xp: Math.max(0, state.stats.xp + (result.statsDelta.xp ?? 0)),
    loadingPercent: clamp(
      state.stats.loadingPercent + (result.statsDelta.loadingPercent ?? 0),
      0,
      100,
    ),
    spinStability: clamp(
      state.stats.spinStability + (result.statsDelta.spinStability ?? 0),
      0,
      100,
    ),
    cache: clamp(state.stats.cache + (result.statsDelta.cache ?? 0), 0, 100),
    ram: clamp(state.stats.ram + (result.statsDelta.ram ?? 0), 0, 100),
    trust: clamp(state.stats.trust + (result.statsDelta.trust ?? 0), 0, 100),
    emotionalBuffer: clamp(
      state.stats.emotionalBuffer + (result.statsDelta.emotionalBuffer ?? 0),
      0,
      100,
    ),
  };
  const nextResources = {
    ...state.resources,
    patience: Math.max(0, state.resources.patience + (result.resourcesDelta.patience ?? 0)),
    cacheDust: Math.max(0, state.resources.cacheDust + (result.resourcesDelta.cacheDust ?? 0)),
    ramBites: Math.max(0, state.resources.ramBites + (result.resourcesDelta.ramBites ?? 0)),
    errorFragments: Math.max(
      0,
      state.resources.errorFragments + (result.resourcesDelta.errorFragments ?? 0),
    ),
    tinyHope: Math.max(0, state.resources.tinyHope + (result.resourcesDelta.tinyHope ?? 0)),
  };

  return finalizeState(
    {
      ...state,
      stats: {
        ...nextStats,
        level: Math.floor(nextStats.xp / 100) + 1,
      },
      resources: nextResources,
      actionStreak: {
        actionId: null,
        count: 0,
      },
      achievementStats: {
        ...state.achievementStats,
        miniGamesCompleted: state.achievementStats.miniGamesCompleted + 1,
        playSeconds:
          state.achievementStats.playSeconds + (result.achievementDeltas?.playSeconds ?? 0),
        crisis99Survived:
          state.achievementStats.crisis99Survived +
          (result.achievementDeltas?.crisis99Survived ?? 0),
        perfectFeeds:
          state.achievementStats.perfectFeeds + (result.achievementDeltas?.perfectFeeds ?? 0),
        cacheFilesCleaned:
          state.achievementStats.cacheFilesCleaned +
          (result.achievementDeltas?.cacheFilesCleaned ?? 0),
        bugEventsResolved:
          state.achievementStats.bugEventsResolved +
          (result.achievementDeltas?.bugEventsResolved ?? 0),
        overfeeds: state.achievementStats.overfeeds + (result.achievementDeltas?.overfeeds ?? 0),
        upgradesPurchased:
          state.achievementStats.upgradesPurchased +
          (result.achievementDeltas?.upgradesPurchased ?? 0),
        loadingCompletions:
          state.achievementStats.loadingCompletions +
          (result.achievementDeltas?.loadingCompletions ?? 0),
        philosophicalDialogues:
          state.achievementStats.philosophicalDialogues +
          (result.achievementDeltas?.philosophicalDialogues ?? 0),
        trustActions:
          state.achievementStats.trustActions + (result.achievementDeltas?.trustActions ?? 0),
        failedCrisis99:
          state.achievementStats.failedCrisis99 + (result.achievementDeltas?.failedCrisis99 ?? 0),
      },
      dailyStats: {
        ...ensureTodayDailyStats(state.dailyStats),
        miniGamesCompleted: ensureTodayDailyStats(state.dailyStats).miniGamesCompleted + 1,
        cacheFilesCleaned:
          ensureTodayDailyStats(state.dailyStats).cacheFilesCleaned +
          (result.dailyDeltas?.cacheFilesCleaned ?? 0),
        ramFed: ensureTodayDailyStats(state.dailyStats).ramFed + (result.dailyDeltas?.ramFed ?? 0),
        perfectFeeds:
          ensureTodayDailyStats(state.dailyStats).perfectFeeds +
          (result.dailyDeltas?.perfectFeeds ?? 0),
        bugEventsResolved:
          ensureTodayDailyStats(state.dailyStats).bugEventsResolved +
          (result.dailyDeltas?.bugEventsResolved ?? 0),
      },
    },
    result.dialogueTrigger ?? (result.outcome === "fail" ? "onSpamAction" : "onIdle"),
  );
}

export function purchaseUpgrade(state: GameState, upgradeId: string): GameState {
  const upgrade = upgrades.find((candidate) => candidate.id === upgradeId);

  if (!upgrade || !canAffordUpgrade(upgrade, state)) {
    return {
      ...state,
      upgradeFeedback: "Chua du tai nguyen hoac upgrade chua mo khoa.",
    };
  }

  const currentLevel = getUpgradeLevel(state.upgrades, upgrade.id);
  const cost = calculateUpgradeCost(upgrade, currentLevel);

  return evaluateProgression({
    ...state,
    resources: spendResource(state.resources, upgrade.costResource, cost),
    upgrades: {
      ...state.upgrades,
      [upgrade.id]: currentLevel + 1,
    },
    upgradeFeedback: `Da mua ${upgrade.name} Lv.${currentLevel + 1}`,
    achievementStats: {
      ...state.achievementStats,
      upgradesPurchased: state.achievementStats.upgradesPurchased + 1,
    },
  });
}

export function selectSkin(state: GameState, skinId: string): GameState {
  if (!state.unlockedSkinIds.includes(skinId)) {
    return state;
  }

  return {
    ...state,
    selectedSkinId: skinId,
  };
}

export function dismissEvolutionModal(state: GameState): GameState {
  return {
    ...state,
    evolutionModal: null,
  };
}

export function dismissAchievementToast(state: GameState, achievementId: string): GameState {
  return {
    ...state,
    achievementToasts: state.achievementToasts.filter(
      (achievement) => achievement.id !== achievementId,
    ),
  };
}
