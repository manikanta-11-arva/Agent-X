
import { SimulationConfig, EnvironmentState } from '../types';

export class DriftingEnvironment {
  private config: SimulationConfig;
  private trueThetas: number[][];

  constructor(config: SimulationConfig) {
    this.config = config;
    this.trueThetas = Array.from({ length: config.numActions }, () => 
      this.generateUnitVector(config.contextDim)
    );
  }

  private generateUnitVector(dim: number): number[] {
    const v = Array.from({ length: dim }, () => Math.random() * 2 - 1);
    const norm = Math.sqrt(v.reduce((s, x) => s + x * x, 0));
    return v.map(x => x / norm);
  }

  public getContext(): number[] {
    return this.generateUnitVector(this.config.contextDim);
  }

  public drift(): void {
    this.trueThetas = this.trueThetas.map(theta => {
      const noise = Array.from({ length: this.config.contextDim }, () => (Math.random() * 2 - 1) * this.config.driftRate);
      const newTheta = theta.map((val, i) => val + noise[i]);
      const norm = Math.sqrt(newTheta.reduce((s, x) => s + x * x, 0));
      return newTheta.map(x => x / norm);
    });
  }

  public getReward(action: number, context: number[]): { reward: number; expected: number; bestExpected: number; bestAction: number } {
    const expectedRewards = this.trueThetas.map(theta => {
      // Scale dot product to [0, 1] range roughly
      const dot = theta.reduce((sum, val, i) => sum + val * context[i], 0);
      return Math.max(0, Math.min(1, (dot + 1) / 2));
    });

    const expected = expectedRewards[action];
    let bestAction = 0;
    let bestExpected = -Infinity;
    expectedRewards.forEach((r, idx) => {
      if (r > bestExpected) {
        bestExpected = r;
        bestAction = idx;
      }
    });

    const reward = Math.random() < expected ? 1 : 0;
    return { reward, expected, bestExpected, bestAction };
  }
}
