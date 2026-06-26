import { PetStats } from "../../../types/game";
import { statLabels } from "../../../data/stats";

interface StatsPanelProps {
  stats: PetStats;
}

function getStatStatus(key: keyof PetStats, value: number) {
  if (key === "cache" || key === "emotionalBuffer") {
    return value >= 75 ? "danger" : value >= 50 ? "warn" : "good";
  }

  if (key === "ram" || key === "trust" || key === "spinStability") {
    return value <= 25 ? "danger" : value <= 45 ? "warn" : "good";
  }

  return "neutral";
}

export function StatsPanel({ stats }: StatsPanelProps) {
  return (
    <section className="panel-section" aria-labelledby="stats-title">
      <h2 id="stats-title">Pet Stats</h2>
      <div className="stats-list">
        {statLabels.map((stat) => {
          const value = stats[stat.key];
          const max = stat.max ?? 100;
          const percent = Math.min(100, Math.max(0, (value / max) * 100));
          const status = getStatStatus(stat.key, value);

          return (
            <div className={`stat-row stat-row--${status}`} key={stat.key}>
              <div className="stat-row__label">
                <span>{stat.label}</span>
                <strong>{Math.floor(value)}</strong>
              </div>
              {stat.showMeter ? (
                <div
                  className="stat-bar"
                  role="meter"
                  aria-label={`${stat.label}: ${Math.floor(value)} / ${max}`}
                  aria-valuemin={0}
                  aria-valuemax={max}
                  aria-valuenow={Math.floor(value)}
                >
                  <span className="stat-bar__fill" style={{ width: `${percent}%` }} />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
