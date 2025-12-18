
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { SimulationConfig, StepData, ActionStat } from './types';
import { DriftingEnvironment } from './services/Environment';
import { AgentX } from './services/AgentX';
import { DashboardStats } from './components/DashboardStats';
import { Visualizer } from './components/Visualizer';
import { ActionInsights } from './components/ActionInsights';
import { invertMatrix, matrixVectorMult, dotProduct } from './services/mathUtils';

const DEFAULT_CONFIG: SimulationConfig = {
  numActions: 5,
  contextDim: 6,
  driftRate: 0.005,
  alpha: 1.2,
  stepsPerSecond: 20
};

const App: React.FC = () => {
  const [config, setConfig] = useState<SimulationConfig>(DEFAULT_CONFIG);
  const [isRunning, setIsRunning] = useState(false);
  const [history, setHistory] = useState<StepData[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [cumulativeRegret, setCumulativeRegret] = useState(0);
  const [movingAvg, setMovingAvg] = useState(0);
  const [randomMovingAvg, setRandomMovingAvg] = useState(0);

  // Simulation engine refs
  const envRef = useRef<DriftingEnvironment | null>(null);
  const agentRef = useRef<AgentX | null>(null);
  const isRunningRef = useRef(false);
  const configRef = useRef<SimulationConfig>(config);
  
  // Stats windows
  const movingAvgWindow = useRef<number[]>([]);
  const randomMovingAvgWindow = useRef<number[]>([]);

  useEffect(() => {
    configRef.current = config;
  }, [config]);

  const resetSimulation = useCallback(() => {
    setIsRunning(false);
    isRunningRef.current = false;
    envRef.current = new DriftingEnvironment(configRef.current);
    agentRef.current = new AgentX(configRef.current);
    setHistory([]);
    setCurrentStep(0);
    setCumulativeRegret(0);
    setMovingAvg(0);
    setRandomMovingAvg(0);
    movingAvgWindow.current = [];
    randomMovingAvgWindow.current = [];
  }, []);

  useEffect(() => {
    resetSimulation();
  }, [config.numActions, config.contextDim, resetSimulation]);

  const tick = useCallback(() => {
    if (!isRunningRef.current || !envRef.current || !agentRef.current) return;

    const env = envRef.current;
    const agent = agentRef.current;
    const currentCfg = configRef.current;

    env.drift();
    const context = env.getContext();
    const { chosen, greedy } = agent.selectAction(context);
    const randomAction = Math.floor(Math.random() * currentCfg.numActions);

    const agentResult = env.getReward(chosen, context);
    const randomResult = env.getReward(randomAction, context);
    const stepRegret = agentResult.bestExpected - agentResult.expected;

    agent.update(chosen, context, agentResult.reward);

    // Get internal stats for the dashboard
    const actionStats: ActionStat[] = [];
    // We can peek into the environment and agent to get true values and beliefs
    // This is for visualization only.
    const expectedRewards = env.getReward(0, context).expected; // We reuse logic to get all values
    
    for (let a = 0; a < currentCfg.numActions; a++) {
      // Re-calculate p and variance for visualization
      const A_inv = invertMatrix((agent as any).A[a]);
      let p = 0;
      let variance = 0;
      if (A_inv) {
        const theta = matrixVectorMult(A_inv, (agent as any).b[a]);
        p = dotProduct(theta, context);
        variance = dotProduct(context, matrixVectorMult(A_inv, context));
      }
      
      const trueVal = env.getReward(a, context).expected;

      actionStats.push({
        id: a,
        perceivedValue: p,
        uncertainty: currentCfg.alpha * Math.sqrt(Math.max(0, variance)),
        trueValue: trueVal
      });
    }

    movingAvgWindow.current.push(agentResult.reward);
    if (movingAvgWindow.current.length > 100) movingAvgWindow.current.shift();
    const newAgentAvg = movingAvgWindow.current.reduce((a, b) => a + b, 0) / movingAvgWindow.current.length;

    randomMovingAvgWindow.current.push(randomResult.reward);
    if (randomMovingAvgWindow.current.length > 100) randomMovingAvgWindow.current.shift();
    const newRandomAvg = randomMovingAvgWindow.current.reduce((a, b) => a + b, 0) / randomMovingAvgWindow.current.length;

    setMovingAvg(newAgentAvg);
    setRandomMovingAvg(newRandomAvg);
    
    setCumulativeRegret(prevRegret => {
      const nextTotalRegret = prevRegret + stepRegret;
      setCurrentStep(prevStep => {
        const nextStep = prevStep + 1;
        const stepData: StepData = {
          step: nextStep,
          reward: agentResult.reward,
          randomReward: randomResult.reward,
          regret: stepRegret,
          cumulativeRegret: nextTotalRegret,
          chosenAction: chosen,
          perceivedBestAction: greedy,
          bestAction: agentResult.bestAction,
          movingAvgReward: newAgentAvg,
          randomMovingAvgReward: newRandomAvg,
          actionStats
        };
        setHistory(h => [...h.slice(-499), stepData]);
        return nextStep;
      });
      return nextTotalRegret;
    });
  }, []);

  useEffect(() => {
    let intervalId: number | null = null;
    if (isRunning) {
      intervalId = window.setInterval(tick, 1000 / config.stepsPerSecond);
    }
    return () => {
      if (intervalId !== null) window.clearInterval(intervalId);
    };
  }, [isRunning, tick, config.stepsPerSecond]);

  const handleToggleRunning = () => {
    const nextState = !isRunning;
    setIsRunning(nextState);
    isRunningRef.current = nextState;
  };

  const latestData = history[history.length - 1] || null;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400 mb-2">
            AgentX Explorer
          </h1>
          <p className="text-slate-400 max-w-2xl text-sm leading-relaxed">
            A state-of-the-art <b>Contextual Multi-Armed Bandit</b> simulator. 
            AgentX uses LinUCB to balance exploration and exploitation as reward patterns drift in real-time.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={handleToggleRunning}
            className={`px-8 py-3 rounded-full font-bold flex items-center gap-2 transition-all shadow-xl active:scale-95 select-none ${
              isRunning 
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-900' 
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-900'
            }`}
          >
            {isRunning ? (
              <><PauseIcon /> PAUSE</>
            ) : (
              <><PlayIcon /> START</>
            )}
          </button>
          <button 
            onClick={resetSimulation}
            className="p-3 rounded-full font-bold bg-slate-700 hover:bg-slate-600 text-white transition-all shadow-xl active:scale-95"
            title="Reset Simulation"
          >
            <RefreshIcon />
          </button>
        </div>
      </div>

      {/* Primary Dashboard Grid */}
      <div className="flex flex-col gap-6">
        <DashboardStats 
          step={currentStep}
          avgReward={movingAvg}
          randomAvgReward={randomMovingAvg}
          totalRegret={cumulativeRegret}
          currentAction={latestData?.chosenAction ?? null}
          perceivedBest={latestData?.perceivedBestAction ?? null}
          lastReward={latestData?.reward ?? null}
        />

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Visualizations */}
          <div className="lg:col-span-3">
            <Visualizer history={history} />
          </div>

          {/* Action Insights Column */}
          <div className="flex flex-col gap-6">
            <ActionInsights 
              stats={latestData?.actionStats ?? []} 
              currentAction={latestData?.chosenAction ?? null}
            />
            
            {/* Control Panel Integration */}
            <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl shadow-lg">
              <h3 className="text-sm font-bold text-slate-300 mb-4 flex items-center gap-2">
                <SettingsIcon /> Simulation Controls
              </h3>
              <div className="space-y-5">
                <ControlSlider 
                  label="Context Drift" 
                  value={config.driftRate} 
                  min={0} max={0.02} step={0.001}
                  onChange={(val) => setConfig(prev => ({ ...prev, driftRate: val }))}
                />
                <ControlSlider 
                  label="Agent Alpha" 
                  value={config.alpha} 
                  min={0.1} max={5} step={0.1}
                  onChange={(val) => setConfig(prev => ({ ...prev, alpha: val }))}
                />
                <ControlSlider 
                  label="Speed (Hz)" 
                  value={config.stepsPerSecond} 
                  min={1} max={100} step={1}
                  onChange={(val) => setConfig(prev => ({ ...prev, stepsPerSecond: val }))}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer className="mt-12 pt-8 border-t border-slate-800 text-center text-slate-500 text-xs">
        Built with LinUCB & Drifting Contextual Environments • AgentX Simulator v2.0
      </footer>
    </div>
  );
};

// --- Helpers ---

const ControlSlider = ({ label, value, min, max, step, onChange }: any) => (
  <div>
    <div className="flex justify-between mb-1">
      <label className="text-[10px] uppercase font-bold text-slate-500">{label}</label>
      <span className="text-xs font-mono text-blue-400">{value}</span>
    </div>
    <input 
      type="range" 
      min={min} max={max} step={step} 
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-full h-1.5 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-blue-500"
    />
  </div>
);

const PlayIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.333-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" /></svg>
);
const PauseIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
);
const RefreshIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
);
const SettingsIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>
);

export default App;
