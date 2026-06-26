import { dialogues } from "../../data/dialogues";
import {
  DialogueLine,
  DialogueState,
  DialogueTrigger,
  PetMood,
  PetStats,
  ResourceState,
} from "../../types/game";

const maxRecentDialogueIds = 8;

export interface DialogueContext {
  stats?: PetStats;
  resources?: ResourceState;
  recentDialogueIds?: string[];
  cooldowns?: Record<string, number>;
  preferredTags?: string[];
  now?: number;
}

interface DialogueResult {
  line: DialogueLine;
  dialogueState: DialogueState;
}

function isAvailable(line: DialogueLine, context: DialogueContext) {
  const now = context.now ?? Date.now();
  const cooldownUntil = context.cooldowns?.[line.id] ?? 0;

  return cooldownUntil <= now && !context.recentDialogueIds?.includes(line.id);
}

function weightedPick(lines: DialogueLine[]) {
  const totalWeight = lines.reduce((sum, line) => sum + line.weight, 0);
  let roll = Math.random() * totalWeight;

  for (const line of lines) {
    roll -= line.weight;

    if (roll <= 0) {
      return line;
    }
  }

  return lines[0];
}

function getCandidates(trigger: DialogueTrigger, mood: PetMood | undefined, context: DialogueContext) {
  const triggerLines = dialogues.filter((line) => line.trigger === trigger);
  const availableLines = triggerLines.filter((line) => isAvailable(line, context));
  const taggedLines = context.preferredTags
    ? availableLines.filter((line) => line.tags?.some((tag) => context.preferredTags?.includes(tag)))
    : [];
  const preferredLines = taggedLines.length > 0 ? taggedLines : availableLines;
  const moodMatchedLines = preferredLines.filter((line) => line.mood === mood);

  if (moodMatchedLines.length > 0) {
    return moodMatchedLines;
  }

  const genericLines = preferredLines.filter((line) => !line.mood);

  if (genericLines.length > 0) {
    return genericLines;
  }

  if (preferredLines.length > 0) {
    return preferredLines;
  }

  return [];
}

export function getDialogueByTrigger(
  trigger: DialogueTrigger,
  mood?: PetMood,
  context: DialogueContext = {},
): DialogueLine {
  const candidates = getCandidates(trigger, mood, context);

  if (candidates.length > 0) {
    return weightedPick(candidates);
  }

  const fallbackCandidates = getCandidates("onIdle", mood, context);

  if (fallbackCandidates.length > 0) {
    return weightedPick(fallbackCandidates);
  }

  return weightedPick(dialogues.filter((line) => line.trigger === "onIdle"));
}

export function createInitialDialogueState(now = Date.now()): DialogueState {
  return {
    recentDialogueIds: [],
    cooldowns: {},
    lastChangedAt: now,
  };
}

export function selectDialogue(
  trigger: DialogueTrigger,
  mood: PetMood,
  dialogueState: DialogueState,
  context: Omit<DialogueContext, "recentDialogueIds" | "cooldowns"> = {},
): DialogueResult {
  const now = context.now ?? Date.now();
  const line = getDialogueByTrigger(trigger, mood, {
    ...context,
    recentDialogueIds: dialogueState.recentDialogueIds,
    cooldowns: dialogueState.cooldowns,
    now,
  });
  const recentDialogueIds = [line.id, ...dialogueState.recentDialogueIds.filter((id) => id !== line.id)].slice(
    0,
    maxRecentDialogueIds,
  );

  return {
    line,
    dialogueState: {
      recentDialogueIds,
      cooldowns: {
        ...dialogueState.cooldowns,
        [line.id]: now + line.cooldownSeconds * 1000,
      },
      lastChangedAt: now,
    },
  };
}
