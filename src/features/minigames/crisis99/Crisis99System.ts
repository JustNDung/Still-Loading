import { Crisis99State, GameState } from "../../../types/game";

export function createInactiveCrisis99State(): Crisis99State {
  return {
    status: "inactive",
    duration: 0,
    timeRemaining: 0,
    temptationCount: 0,
    tauntLevel: 0,
  };
}

export function createActiveCrisis99State(level: number): Crisis99State {
  const duration = 10 + Math.min(14, Math.max(0, level - 1) * 2);

  return {
    status: "active",
    duration,
    timeRemaining: duration,
    temptationCount: 1 + Math.min(4, Math.floor(level / 2)),
    tauntLevel: Math.max(1, level),
  };
}

export function tickCrisis99(crisis99: Crisis99State): Crisis99State {
  if (crisis99.status !== "active") {
    return crisis99;
  }

  return {
    ...crisis99,
    timeRemaining: Math.max(0, crisis99.timeRemaining - 1),
  };
}

export function shouldCompleteCrisis99(crisis99: Crisis99State) {
  return crisis99.status === "active" && crisis99.timeRemaining <= 0;
}

export function getCrisis99FailPercent() {
  return Math.floor(3 + Math.random() * 28);
}

export function isCrisis99Active(state: GameState) {
  return state.crisis99.status === "active";
}
