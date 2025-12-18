
import { SimulationConfig } from '../types';
import { 
  identityMatrix, 
  matrixAdd, 
  outerProduct, 
  vectorAdd, 
  invertMatrix, 
  dotProduct, 
  matrixVectorMult 
} from './mathUtils';

export class AgentX {
  private config: SimulationConfig;
  private A: number[][][]; // One matrix per action
  private b: number[][];   // One vector per action

  constructor(config: SimulationConfig) {
    this.config = config;
    this.A = Array.from({ length: config.numActions }, () => identityMatrix(config.contextDim));
    this.b = Array.from({ length: config.numActions }, () => Array(config.contextDim).fill(0));
  }

  public selectAction(context: number[]): { chosen: number; greedy: number } {
    let chosenAction = 0;
    let greedyAction = 0;
    let maxUCB = -Infinity;
    let maxExpected = -Infinity;

    for (let a = 0; a < this.config.numActions; a++) {
      const A_inv = invertMatrix(this.A[a]);
      if (!A_inv) continue;

      const theta = matrixVectorMult(A_inv, this.b[a]);
      const p = dotProduct(theta, context);
      
      // Confidence bound: sqrt(x^T A_inv x)
      const variance = dotProduct(context, matrixVectorMult(A_inv, context));
      const ucb = p + this.config.alpha * Math.sqrt(Math.max(0, variance));

      if (p > maxExpected) {
        maxExpected = p;
        greedyAction = a;
      }

      if (ucb > maxUCB) {
        maxUCB = ucb;
        chosenAction = a;
      }
    }

    return { chosen: chosenAction, greedy: greedyAction };
  }

  public update(action: number, context: number[], reward: number): void {
    this.A[action] = matrixAdd(this.A[action], outerProduct(context, context));
    this.b[action] = vectorAdd(this.b[action], context.map(x => x * reward));
  }
}
