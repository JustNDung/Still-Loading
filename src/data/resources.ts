import { ResourceState } from "../types/game";

interface ResourceLabel {
  key: keyof ResourceState;
  label: string;
}

export const resourceLabels: ResourceLabel[] = [
  { key: "patience", label: "Patience" },
  { key: "cacheDust", label: "Cache Dust" },
  { key: "ramBites", label: "RAM Bites" },
  { key: "errorFragments", label: "Error Fragments" },
  { key: "tinyHope", label: "Tiny Hope" },
];
