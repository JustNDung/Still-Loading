import { achievements } from "../../../data/achievements";
import { GameState } from "../../../types/game";

interface AchievementPanelProps {
  gameState: GameState;
}

export function AchievementPanel({ gameState }: AchievementPanelProps) {
  return (
    <section className="panel-section achievement-panel" aria-labelledby="achievements-title">
      <h2 id="achievements-title">Achievements</h2>
      <div className="achievement-list">
        {achievements.map((achievement) => {
          const unlocked = gameState.unlockedAchievementIds.includes(achievement.id);

          return (
            <article className={unlocked ? "achievement-card achievement-card--unlocked" : "achievement-card"} key={achievement.id}>
              <strong>{achievement.name}</strong>
              <span>{unlocked ? achievement.description : achievement.isHidden ? "Hidden" : achievement.description}</span>
            </article>
          );
        })}
      </div>
    </section>
  );
}
