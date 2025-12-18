
export interface SimulationConfig {
  numActions: number;
  contextDim: number;
  driftRate: number;
  alpha: number; // Exploration parameter
  stepsPerSecond: number;
}

export interface ActionStat {
  id: number;
  perceivedValue: number;
  uncertainty: number;
  trueValue: number;
}

export interface StepData {
  step: number;
  reward: number;
  randomReward: number;
  regret: number;
  cumulativeRegret: number;
  chosenAction: number;
  perceivedBestAction: number;
  bestAction: number;
  movingAvgReward: number;
  randomMovingAvgReward: number;
  actionStats: ActionStat[];
}

export interface EnvironmentState {
  context: number[];
  trueThetas: number[][]; // Hidden true weights for each action
}
