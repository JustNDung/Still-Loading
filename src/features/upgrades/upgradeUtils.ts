import { upgrades } from "../../data/upgrades";
import {
  GameState,
  ResourceState,
  UpgradeDefinition,
  UpgradeEffect,
} from "../../types/game";

export function calculateUpgradeCost(upgrade: UpgradeDefinition, currentLevel: number) {
  return Math.ceil(upgrade.baseCost * Math.pow(1.65, currentLevel));
}

export function getUpgradeLevel(upgradeLevels: GameState["upgrades"], upgradeId: string) {
  return upgradeLevels[upgradeId] ?? 0;
}

export function isUpgradeUnlocked(upgrade: UpgradeDefinition, state: GameState) {
  const condition = upgrade.unlockCondition;

  if (!condition) {
    return true;
  }

  if (condition.minLevel && state.stats.level < condition.minLevel) {
    return false;
  }

  if (condition.requiredUpgradeId) {
    const requiredLevel = condition.requiredUpgradeLevel ?? 1;

    return getUpgradeLevel(state.upgrades, condition.requiredUpgradeId) >= requiredLevel;
  }

  return true;
}

export function canAffordUpgrade(upgrade: UpgradeDefinition, state: GameState) {
  const currentLevel = getUpgradeLevel(state.upgrades, upgrade.id);

  if (currentLevel >= upgrade.maxLevel || !isUpgradeUnlocked(upgrade, state)) {
    return false;
  }

  return state.resources[upgrade.costResource] >= calculateUpgradeCost(upgrade, currentLevel);
}

export function getUpgradeModifiers(upgradeLevels: GameState["upgrades"]): Required<UpgradeEffect> {
  return upgrades.reduce<Required<UpgradeEffect>>(
    (modifiers, upgrade) => {
      const level = getUpgradeLevel(upgradeLevels, upgrade.id);

      if (level <= 0) {
        return modifiers;
      }

      return {
        patienceGain: modifiers.patienceGain + (upgrade.effect.patienceGain ?? 0) * level,
        cacheGainReduction:
          modifiers.cacheGainReduction + (upgrade.effect.cacheGainReduction ?? 0) * level,
        trustGain: modifiers.trustGain + (upgrade.effect.trustGain ?? 0) * level,
        emotionalBufferGainReduction:
          modifiers.emotionalBufferGainReduction +
          (upgrade.effect.emotionalBufferGainReduction ?? 0) * level,
        spinStabilityRecovery:
          modifiers.spinStabilityRecovery + (upgrade.effect.spinStabilityRecovery ?? 0) * level,
        notRespondingChanceReduction:
          modifiers.notRespondingChanceReduction +
          (upgrade.effect.notRespondingChanceReduction ?? 0) * level,
        tinyHopeReward: modifiers.tinyHopeReward + (upgrade.effect.tinyHopeReward ?? 0) * level,
        errorFragmentReward:
          modifiers.errorFragmentReward + (upgrade.effect.errorFragmentReward ?? 0) * level,
      };
    },
    {
      patienceGain: 0,
      cacheGainReduction: 0,
      trustGain: 0,
      emotionalBufferGainReduction: 0,
      spinStabilityRecovery: 0,
      notRespondingChanceReduction: 0,
      tinyHopeReward: 0,
      errorFragmentReward: 0,
    },
  );
}

export function spendResource(
  resources: ResourceState,
  resource: keyof ResourceState,
  amount: number,
): ResourceState {
  return {
    ...resources,
    [resource]: Math.max(0, resources[resource] - amount),
  };
}
