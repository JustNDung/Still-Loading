import { useEffect, useMemo, useState } from "react";
import { garbageFileNames } from "../../../data/minigames";
import { MiniGameResult } from "../../../types/game";

interface CacheCleanerGameProps {
  onComplete: (result: MiniGameResult) => void;
}

interface JunkFile {
  id: string;
  name: string;
}

export function CacheCleanerGame({ onComplete }: CacheCleanerGameProps) {
  const initialFiles = useMemo<JunkFile[]>(
    () =>
      garbageFileNames.slice(0, 7).map((name, index) => ({
        id: `${name}-${index}`,
        name,
      })),
    [],
  );
  const [files, setFiles] = useState(initialFiles);
  const [removedCount, setRemovedCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20);

  useEffect(() => {
    if (timeLeft <= 0 || files.length === 0) {
      const missedCount = files.length;
      const outcome = missedCount === 0 ? "success" : removedCount >= 4 ? "partial" : "fail";

      onComplete({
        gameId: "cache-cleaner",
        outcome,
        summary: `Cache Cleaner: removed ${removedCount}, missed ${missedCount}`,
        statsDelta: {
          cache: missedCount > 4 ? 8 : -removedCount * 3,
          trust: removedCount >= 5 ? 3 : 0,
        },
        resourcesDelta: {
          cacheDust: removedCount * 2,
        },
        achievementDeltas: {
          cacheFilesCleaned: removedCount,
        },
        dailyDeltas: {
          cacheFilesCleaned: removedCount,
        },
        dialogueTrigger: outcome === "fail" ? "onCacheHigh" : "onCleanCache",
      });
      return;
    }

    const timerId = window.setTimeout(() => setTimeLeft((current) => current - 1), 1000);

    return () => window.clearTimeout(timerId);
  }, [files.length, onComplete, removedCount, timeLeft]);

  const removeFile = (fileId: string) => {
    setFiles((currentFiles) => currentFiles.filter((file) => file.id !== fileId));
    setRemovedCount((currentCount) => currentCount + 1);
  };

  return (
    <div className="minigame-body">
      <div className="minigame-status">
        <span>{timeLeft}s</span>
        <strong>{removedCount} cleaned</strong>
      </div>
      <div className="cache-cleaner-area">
        <div className="junk-files">
          {files.map((file) => (
            <button type="button" className="junk-file" key={file.id} onClick={() => removeFile(file.id)}>
              {file.name}
            </button>
          ))}
        </div>
        <div className="trash-bin">TRASH</div>
      </div>
    </div>
  );
}
