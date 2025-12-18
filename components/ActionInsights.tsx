
import React from 'react';
import { ActionStat } from '../types';

interface Props {
  stats: ActionStat[];
  currentAction: number | null;
}

export const ActionInsights: React.FC<Props> = ({ stats, currentAction }) => {
  return (
    <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl shadow-lg">
      <h3 className="text-lg font-bold text-slate-100 mb-4 flex items-center gap-2">
        <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        Action Confidence & Estimates
      </h3>
      <div className="space-y-4">
        {stats.map((stat) => (
          <div 
            key={stat.id} 
            className={`p-3 rounded-lg border transition-all ${
              currentAction === stat.id 
                ? 'bg-slate-700/50 border-purple-500/50 scale-[1.02]' 
                : 'bg-slate-900/30 border-slate-700'
            }`}
          >
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-bold text-slate-300">Action {stat.id}</span>
              <div className="flex gap-2">
                 {currentAction === stat.id && (
                   <span className="text-[10px] bg-purple-500/20 text-purple-400 px-1.5 py-0.5 rounded border border-purple-500/30 animate-pulse">
                     SELECTED
                   </span>
                 )}
              </div>
            </div>
            
            {/* Perceived Reward Bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[10px]">
                <span className="text-slate-400">Agent Perception (UCB)</span>
                <span className="text-emerald-400 font-mono">{(stat.perceivedValue + stat.uncertainty).toFixed(3)}</span>
              </div>
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden flex">
                <div 
                  className="h-full bg-emerald-500/80" 
                  style={{ width: `${Math.min(100, stat.perceivedValue * 100)}%` }}
                />
                <div 
                  className="h-full bg-blue-500/40" 
                  style={{ width: `${Math.min(100, stat.uncertainty * 100)}%` }}
                  title="Uncertainty (Exploration Bonus)"
                />
              </div>
              
              {/* True Reward Dot (Simulated "Hidden Reality") */}
              <div className="flex justify-between text-[10px]">
                <span className="text-slate-500">True Environment Mean</span>
                <span className="text-slate-400 font-mono">{stat.trueValue.toFixed(3)}</span>
              </div>
              <div className="relative h-1 w-full bg-slate-800/50 rounded-full">
                <div 
                  className="absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.6)]"
                  style={{ left: `${stat.trueValue * 100}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 flex gap-4 text-[10px]">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-emerald-500/80"></div>
          <span className="text-slate-400">Estimated Value</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-blue-500/40"></div>
          <span className="text-slate-400">Uncertainty</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-red-400"></div>
          <span className="text-slate-400">True Value</span>
        </div>
      </div>
    </div>
  );
};
