export type PetMood =
  | "happy"
  | "neutral"
  | "sleepy"
  | "laggy"
  | "hungry"
  | "annoyed"
  | "sulking"
  | "panicked";

export type PetStage = "booting" | "buffering" | "stable" | "fragmented" | "evolved";

export type PetActionId = "feed-ram" | "clean-cache" | "comfort";

export type MiniGameId = "cache-cleaner" | "feed-ram" | "popup-exorcism";

export type MiniGameOutcome = "success" | "partial" | "fail";

export type SkinRarity = "common" | "rare" | "legendary";

export type UpgradeBranch =
  | "Spin Mastery"
  | "Emotional Firmware"
  | "Cache Management"
  | "Error Handling";

export type DialogueTrigger =
  | "onGameStart"
  | "onIdle"
  | "onFeedRam"
  | "onCleanCache"
  | "onComfort"
  | "onSpamAction"
  | "onCacheHigh"
  | "onRamLow"
  | "onTrustLow"
  | "on99Crisis"
  | "on99CrisisSuccess"
  | "on99CrisisFail"
  | "onNotResponding"
  | "onLevelUp"
  | "onEvolution"
  | "onLoadingComplete"
  | "onOfflineReturn";

export interface PetStats {
  level: number;
  xp: number;
  loadingPercent: number;
  spinStability: number;
  cache: number;
  ram: number;
  trust: number;
  emotionalBuffer: number;
}

export interface ResourceState {
  patience: number;
  cacheDust: number;
  ramBites: number;
  errorFragments: number;
  tinyHope: number;
}

export interface MiniGameResult {
  gameId: MiniGameId;
  outcome: MiniGameOutcome;
  summary: string;
  statsDelta: Partial<PetStats>;
  resourcesDelta: Partial<ResourceState>;
  dialogueTrigger?: DialogueTrigger;
  achievementDeltas?: Partial<AchievementStats>;
  dailyDeltas?: Partial<Omit<DailyStats, "date" | "moodCounts">>;
}

export interface EvolutionStatModifier {
  spinStabilityRecovery?: number;
  trustGain?: number;
  cacheResistance?: number;
}

export interface EvolutionDefinition {
  id: string;
  name: string;
  requiredLevel: number;
  visualStyle: string;
  description: string;
  dialogueFlavor: string;
  statModifier?: EvolutionStatModifier;
  requiredTrust?: number;
  requiredTinyHope?: number;
}

export interface SkinUnlockCondition {
  minLevel?: number;
  minTrust?: number;
  minTinyHope?: number;
  minErrorFragments?: number;
  achievementId?: string;
  evolutionId?: string;
}

export interface UpgradeEffect {
  patienceGain?: number;
  cacheGainReduction?: number;
  trustGain?: number;
  emotionalBufferGainReduction?: number;
  spinStabilityRecovery?: number;
  notRespondingChanceReduction?: number;
  tinyHopeReward?: number;
  errorFragmentReward?: number;
}

export interface UpgradeUnlockCondition {
  minLevel?: number;
  requiredUpgradeId?: string;
  requiredUpgradeLevel?: number;
}

export interface DialogueLine {
  id: string;
  text: string;
  mood?: PetMood;
  trigger: DialogueTrigger;
  weight: number;
  cooldownSeconds: number;
  tags?: string[];
}

export interface DialogueState {
  recentDialogueIds: string[];
  cooldowns: Record<string, number>;
  lastChangedAt: number;
}

export interface ActionStreak {
  actionId: PetActionId | null;
  count: number;
}

export interface Crisis99State {
  status: "inactive" | "active";
  duration: number;
  timeRemaining: number;
  temptationCount: number;
  tauntLevel: number;
}

export interface AchievementStats {
  playSeconds: number;
  crisis99Survived: number;
  perfectFeeds: number;
  cacheFilesCleaned: number;
  bugEventsResolved: number;
  overfeeds: number;
  miniGamesCompleted: number;
  upgradesPurchased: number;
  loadingCompletions: number;
  philosophicalDialogues: number;
  trustActions: number;
  failedCrisis99: number;
}

export interface DailyStats {
  date: string;
  moodCounts: Record<PetMood, number>;
  crisis99Survived: number;
  cacheFilesCleaned: number;
  ramFed: number;
  perfectFeeds: number;
  bugEventsResolved: number;
  miniGamesCompleted: number;
  actionsPressed: number;
  waitSeconds: number;
}

export interface AchievementCondition {
  minLevel?: number;
  minTrust?: number;
  minTinyHope?: number;
  minErrorFragments?: number;
  minPatience?: number;
  minPlaySeconds?: number;
  minCrisis99Survived?: number;
  minPerfectFeeds?: number;
  minCacheFilesCleaned?: number;
  minBugEventsResolved?: number;
  minOverfeeds?: number;
  minMiniGamesCompleted?: number;
  minUpgradesPurchased?: number;
  minLoadingCompletions?: number;
  minPhilosophicalDialogues?: number;
  minTrustActions?: number;
  minFailedCrisis99?: number;
  evolutionId?: string;
  skinId?: string;
}

export interface GameState {
  stats: PetStats;
  resources: ResourceState;
  mood: PetMood;
  stage: PetStage;
  currentDialogue: DialogueLine;
  dialogueState: DialogueState;
  reachedMilestones: number[];
  actionStreak: ActionStreak;
  crisis99: Crisis99State;
  upgrades: Record<string, number>;
  upgradeFeedback: string | null;
  currentEvolutionId: string;
  evolutionModal: EvolutionDefinition | null;
  selectedSkinId: string;
  unlockedSkinIds: string[];
  unlockedAchievementIds: string[];
  achievementToasts: AchievementDefinition[];
  achievementStats: AchievementStats;
  dailyStats: DailyStats;
  lastPlayedDate: string;
}

export interface UpgradeDefinition {
  id: string;
  name: string;
  description: string;
  branch: UpgradeBranch;
  maxLevel: number;
  baseCost: number;
  costResource: keyof ResourceState;
  effect: UpgradeEffect;
  unlockCondition?: UpgradeUnlockCondition;
}

export interface AchievementDefinition {
  id: string;
  name: string;
  description: string;
  isHidden: boolean;
  condition: AchievementCondition;
}

export interface SkinDefinition {
  id: string;
  name: string;
  rarity: SkinRarity;
  description: string;
  unlockCondition: SkinUnlockCondition;
  cssClass: string;
}
