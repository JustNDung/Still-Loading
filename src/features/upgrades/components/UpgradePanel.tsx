import { upgrades } from "../../../data/upgrades";
import { GameState, UpgradeBranch, UpgradeDefinition } from "../../../types/game";
import {
  calculateUpgradeCost,
  canAffordUpgrade,
  getUpgradeLevel,
  isUpgradeUnlocked,
} from "../upgradeUtils";

const upgradeBranches: UpgradeBranch[] = [
  "Spin Mastery",
  "Emotional Firmware",
  "Cache Management",
  "Error Handling",
];

interface UpgradePanelProps {
  gameState: GameState;
  onBuyUpgrade: (upgradeId: string) => void;
}

function getLockText(upgrade: UpgradeDefinition) {
  const condition = upgrade.unlockCondition;

  if (!condition) {
    return "Unlocked";
  }

  if (condition.minLevel) {
    return `Requires pet level ${condition.minLevel}`;
  }

  if (condition.requiredUpgradeId) {
    return `Requires ${condition.requiredUpgradeId} Lv.${condition.requiredUpgradeLevel ?? 1}`;
  }

  return "Locked";
}

export function UpgradePanel({ gameState, onBuyUpgrade }: UpgradePanelProps) {
  return (
    <section className="panel-section upgrade-panel" aria-labelledby="upgrades-title">
      <div className="panel-heading">
        <h2 id="upgrades-title">Upgrades</h2>
        {gameState.upgradeFeedback ? <span>{gameState.upgradeFeedback}</span> : null}
      </div>

      <div className="upgrade-branches">
        {upgradeBranches.map((branch) => (
          <section className="upgrade-branch" key={branch} aria-label={branch}>
            <h3>{branch}</h3>
            <div className="upgrade-list">
              {upgrades
                .filter((upgrade) => upgrade.branch === branch)
                .map((upgrade) => {
                  const level = getUpgradeLevel(gameState.upgrades, upgrade.id);
                  const cost = calculateUpgradeCost(upgrade, level);
                  const isMaxed = level >= upgrade.maxLevel;
                  const isUnlocked = isUpgradeUnlocked(upgrade, gameState);
                  const canBuy = canAffordUpgrade(upgrade, gameState);

                  return (
                    <article className="upgrade-card" key={upgrade.id}>
                      <div className="upgrade-card__topline">
                        <strong>{upgrade.name}</strong>
                        <span>
                          Lv.{level}/{upgrade.maxLevel}
                        </span>
                      </div>
                      <p>{upgrade.description}</p>
                      <div className="upgrade-card__meta">
                        <span>{isUnlocked ? `${cost} ${upgrade.costResource}` : getLockText(upgrade)}</span>
                      </div>
                      <button
                        type="button"
                        disabled={!canBuy}
                        onClick={() => onBuyUpgrade(upgrade.id)}
                      >
                        {isMaxed ? "Maxed" : "Buy"}
                      </button>
                    </article>
                  );
                })}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}
