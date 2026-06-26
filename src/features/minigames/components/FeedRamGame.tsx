import { useMemo, useState } from "react";
import { ramFeedOptions } from "../../../data/minigames";
import { MiniGameResult } from "../../../types/game";

interface FeedRamGameProps {
  onComplete: (result: MiniGameResult) => void;
}

export function FeedRamGame({ onComplete }: FeedRamGameProps) {
  const perfectFeed = useMemo(() => 38 + Math.floor(Math.random() * 18), []);
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);

  const feedPet = () => {
    const amount = selectedAmount ?? 0;
    const difference = Math.abs(amount - perfectFeed);
    const isPerfect = difference <= 8;
    const isUnderfed = amount < perfectFeed - 12;
    const outcome = isPerfect ? "success" : difference <= 18 ? "partial" : "fail";

    onComplete({
      gameId: "feed-ram",
      outcome,
      summary: isPerfect
        ? `Perfect feed: ${amount}MB`
        : isUnderfed
          ? `Underfed: ${amount}MB, pet still hungry`
          : `Overfed: ${amount}MB, pet is emotionally overclocked`,
      statsDelta: {
        ram: isPerfect ? 24 : isUnderfed ? 8 : 16,
        trust: isPerfect ? 6 : isUnderfed ? -3 : -2,
        emotionalBuffer: isPerfect ? -4 : isUnderfed ? 5 : 12,
        spinStability: isPerfect ? 4 : 0,
      },
      resourcesDelta: {
        ramBites: isPerfect ? 4 : outcome === "partial" ? 1 : 0,
      },
      achievementDeltas: {
        perfectFeeds: isPerfect ? 1 : 0,
        overfeeds: !isUnderfed && !isPerfect ? 1 : 0,
      },
      dailyDeltas: {
        ramFed: amount,
        perfectFeeds: isPerfect ? 1 : 0,
      },
      dialogueTrigger: isUnderfed ? "onRamLow" : outcome === "fail" ? "onSpamAction" : "onFeedRam",
    });
  };

  return (
    <div className="minigame-body">
      <div className="minigame-status">
        <span>Perfect zone: around {perfectFeed}MB</span>
      </div>
      <div className="ram-feed-options">
        {ramFeedOptions.map((amount) => (
          <button
            className={selectedAmount === amount ? "ram-stick ram-stick--selected" : "ram-stick"}
            type="button"
            key={amount}
            onClick={() => setSelectedAmount(amount)}
          >
            <span style={{ height: `${amount}%` }} />
            <strong>{amount}MB</strong>
          </button>
        ))}
      </div>
      <button className="minigame-primary" type="button" disabled={selectedAmount === null} onClick={feedPet}>
        Feed Selected RAM
      </button>
    </div>
  );
}
