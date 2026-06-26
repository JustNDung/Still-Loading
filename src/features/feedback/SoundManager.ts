export type SoundEventName =
  | "feedRam"
  | "cleanCache"
  | "comfort"
  | "levelUp"
  | "achievement"
  | "evolution"
  | "crisisSuccess"
  | "crisisFail"
  | "notResponding"
  | "upgrade"
  | "skin";

let muted = false;

export const SoundManager = {
  setMuted(nextMuted: boolean) {
    muted = nextMuted;
  },
  isMuted() {
    return muted;
  },
  play(eventName: SoundEventName) {
    if (muted) {
      return;
    }

    console.info(`[sound placeholder] ${eventName}`);
  },
};
