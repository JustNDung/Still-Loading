import { PetStats } from "../types/game";

interface StatLabel {
  key: keyof PetStats;
  label: string;
  max?: number;
  showMeter: boolean;
}

export const statLabels: StatLabel[] = [
  { key: "level", label: "Level", showMeter: false },
  { key: "xp", label: "XP", max: 100, showMeter: true },
  { key: "loadingPercent", label: "Loading", max: 100, showMeter: true },
  { key: "spinStability", label: "Spin Stability", max: 100, showMeter: true },
  { key: "cache", label: "Cache", max: 100, showMeter: true },
  { key: "ram", label: "RAM", max: 100, showMeter: true },
  { key: "trust", label: "Trust", max: 100, showMeter: true },
  { key: "emotionalBuffer", label: "Emotional Buffer", max: 100, showMeter: true },
];
