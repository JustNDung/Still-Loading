import { PetActionId } from "../types/game";

export interface PetActionDefinition {
  id: PetActionId;
  label: string;
  icon: string;
  description: string;
}

export const petActions: PetActionDefinition[] = [
  {
    id: "feed-ram",
    label: "Feed RAM",
    icon: "RAM",
    description: "Restore RAM and steady the spin.",
  },
  {
    id: "clean-cache",
    label: "Clean Cache",
    icon: "CLR",
    description: "Lower cache pressure and collect dust.",
  },
  {
    id: "comfort",
    label: "Comfort",
    icon: "OK",
    description: "Build trust and calm the buffer.",
  },
];
