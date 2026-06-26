import { useRef, useState } from "react";
import { miniGameDefinitions } from "../../../data/minigames";
import { GameState, MiniGameId, MiniGameResult } from "../../../types/game";
import { CacheCleanerGame } from "./CacheCleanerGame";
import { FeedRamGame } from "./FeedRamGame";
import { MiniGameModal } from "./MiniGameModal";
import { PopupExorcismGame } from "./PopupExorcismGame";

interface MiniGameManagerProps {
  gameState: GameState;
  onComplete: (result: MiniGameResult) => void;
}

function getTitle(activeGameId: MiniGameId | null) {
  return miniGameDefinitions.find((game) => game.id === activeGameId)?.name ?? "Mini-game";
}

export function MiniGameManager({ gameState, onComplete }: MiniGameManagerProps) {
  const [activeGameId, setActiveGameId] = useState<MiniGameId | null>(null);
  const [resultSummary, setResultSummary] = useState<string | null>(null);
  const hasCompletedActiveGame = useRef(false);
  const isBlocked = gameState.crisis99.status === "active";

  const finishMiniGame = (result: MiniGameResult) => {
    if (hasCompletedActiveGame.current) {
      return;
    }

    hasCompletedActiveGame.current = true;
    setActiveGameId(null);
    setResultSummary(result.summary);
    onComplete(result);
  };

  return (
    <section className="panel-section" aria-labelledby="minigames-title">
      <h2 id="minigames-title">Mini Games</h2>
      <div className="minigame-launchers">
        {miniGameDefinitions.map((game) => (
          <button
            type="button"
            key={game.id}
            disabled={isBlocked}
            onClick={() => {
              hasCompletedActiveGame.current = false;
              setResultSummary(null);
              setActiveGameId(game.id);
            }}
          >
            <strong>{game.name}</strong>
            <span>{game.description}</span>
          </button>
        ))}
      </div>
      {resultSummary ? <p className="minigame-summary">{resultSummary}</p> : null}

      {activeGameId ? (
        <MiniGameModal title={getTitle(activeGameId)} onClose={() => setActiveGameId(null)}>
          {activeGameId === "cache-cleaner" ? <CacheCleanerGame onComplete={finishMiniGame} /> : null}
          {activeGameId === "feed-ram" ? <FeedRamGame onComplete={finishMiniGame} /> : null}
          {activeGameId === "popup-exorcism" ? (
            <PopupExorcismGame onComplete={finishMiniGame} />
          ) : null}
        </MiniGameModal>
      ) : null}
    </section>
  );
}
