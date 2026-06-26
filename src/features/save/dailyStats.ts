import { DailyStats, PetMood } from "../../types/game";

const moods: PetMood[] = [
  "happy",
  "neutral",
  "sleepy",
  "laggy",
  "hungry",
  "annoyed",
  "sulking",
  "panicked",
];

export function getTodayKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export function createDailyStats(date = getTodayKey()): DailyStats {
  return {
    date,
    moodCounts: moods.reduce<Record<PetMood, number>>((counts, mood) => {
      counts[mood] = 0;
      return counts;
    }, {} as Record<PetMood, number>),
    crisis99Survived: 0,
    cacheFilesCleaned: 0,
    ramFed: 0,
    perfectFeeds: 0,
    bugEventsResolved: 0,
    miniGamesCompleted: 0,
    actionsPressed: 0,
    waitSeconds: 0,
  };
}

export function ensureTodayDailyStats(dailyStats: DailyStats | undefined, today = getTodayKey()) {
  return dailyStats?.date === today ? dailyStats : createDailyStats(today);
}
