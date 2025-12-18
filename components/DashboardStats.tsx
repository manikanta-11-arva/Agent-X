
import React from 'react';

interface Props {
  step: number;
  avgReward: number;
  randomAvgReward: number;
  totalRegret: number;
  currentAction: number | null;
  perceivedBest: number | null;
  lastReward: number | null;
}

export const DashboardStats: React.FC<Props> = ({ 
  step, 
  avgReward, 
  randomAvgReward, 
  totalRegret, 
  currentAction, 
  perceivedBest, 
  lastReward 
}) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mb-6">
      <StatCard label="Total Steps" value={step.toLocaleString()} color="text-blue-400" />
      <StatCard label="AgentX Avg" value={(avgReward * 100).toFixed(1) + '%'} color="text-green-400" />
      <StatCard label="Random Avg" value={(randomAvgReward * 100).toFixed(1) + '%'} color="text-slate-400" />
      <StatCard label="Cumul. Regret" value={totalRegret.toFixed(2)} color="text-red-400" />
      <StatCard label="Chosen Action" value={currentAction !== null ? `Action ${currentAction}` : '---'} color="text-purple-400" />
      <StatCard 
        label="Perceived Best" 
        value={perceivedBest !== null ? `Action ${perceivedBest}` : '---'} 
        color="text-amber-400" 
        tooltip="The action AgentX thinks is best."
      />
      <StatCard 
        label="Last Reward" 
        value={lastReward === 1 ? 'SUCCESS' : lastReward === 0 ? 'FAILURE' : '---'} 
        color={lastReward === 1 ? 'text-green-500 font-bold' : 'text-slate-400'} 
      />
    </div>
  );
};

const StatCard = ({ label, value, color, tooltip }: { label: string; value: string; color: string; tooltip?: string }) => (
  <div className="bg-slate-800 border border-slate-700 p-4 rounded-xl shadow-lg relative group" title={tooltip}>
    <p className="text-slate-400 text-[10px] uppercase tracking-wider mb-1 font-semibold">{label}</p>
    <p className={`text-xl font-mono ${color}`}>{value}</p>
  </div>
);
