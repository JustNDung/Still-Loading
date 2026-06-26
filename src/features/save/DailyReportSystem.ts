import { DailyStats, GameState, PetMood } from "../../types/game";

const remarks = [
  "Trạng thái hôm nay: Đang tải niềm tin độ phân giải thấp.",
  "Pet vẫn quay, nhưng ánh mắt đã có thêm nhiều log.",
  "Một ngày năng suất theo tiêu chuẩn của vòng tròn.",
  "Không ai biết pet đang tải gì, kể cả pet.",
];

const titles = [
  "Người không spam Skip đáng ngờ",
  "Chuyên viên chờ đợi bán thời gian",
  "Bếp trưởng RAM cảm xúc",
  "Lao công cache có tâm",
  "Nhà ngoại cảm popup lỗi",
];

export interface DailyReport {
  text: string;
  mainMood: PetMood;
  title: string;
  remark: string;
}

function getMainMood(dailyStats: DailyStats): PetMood {
  return Object.entries(dailyStats.moodCounts).sort(([, a], [, b]) => b - a)[0]?.[0] as PetMood;
}

function pickBySeed<T>(items: T[], seed: number) {
  return items[Math.abs(seed) % items.length];
}

export function createDailyReport(state: GameState): DailyReport {
  const mainMood = getMainMood(state.dailyStats) ?? state.mood;
  const seed =
    state.stats.level +
    state.dailyStats.cacheFilesCleaned +
    state.dailyStats.ramFed +
    state.dailyStats.crisis99Survived;
  const title = pickBySeed(titles, seed);
  const remark = pickBySeed(remarks, seed + state.dailyStats.waitSeconds);
  const text = [
    "Still Loading - Daily Report",
    `Pet name: Still Loading`,
    `Level: ${state.stats.level}`,
    `Main mood: ${mainMood}`,
    `Trust: ${Math.floor(state.stats.trust)}`,
    `Cache: ${Math.floor(state.stats.cache)}`,
    `99% Crisis survived: ${state.dailyStats.crisis99Survived}`,
    `Cache files cleaned: ${state.dailyStats.cacheFilesCleaned}`,
    `RAM fed: ${state.dailyStats.ramFed}MB`,
    remark,
    `Danh hiệu: ${title}`,
  ].join("\n");

  return {
    text,
    mainMood,
    title,
    remark,
  };
}
