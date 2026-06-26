import { AchievementDefinition } from "../../../types/game";

interface AchievementToastsProps {
  achievements: AchievementDefinition[];
  onDismiss: (achievementId: string) => void;
}

export function AchievementToasts({ achievements, onDismiss }: AchievementToastsProps) {
  if (achievements.length === 0) {
    return null;
  }

  return (
    <div className="achievement-toasts" aria-live="polite">
      {achievements.slice(0, 3).map((achievement) => (
        <button type="button" key={achievement.id} onClick={() => onDismiss(achievement.id)}>
          <span>Achievement unlocked</span>
          <strong>{achievement.name}</strong>
        </button>
      ))}
    </div>
  );
}
