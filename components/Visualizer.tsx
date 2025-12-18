
import React from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, Legend 
} from 'recharts';
import { StepData } from '../types';

interface Props {
  history: StepData[];
}

export const Visualizer: React.FC<Props> = ({ history }) => {
  const displayHistory = history.slice(-200);

  return (
    <div className="flex flex-col gap-6">
      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AgentX Individual Plot */}
        <div className="bg-slate-800 border border-slate-700 p-4 rounded-xl shadow-lg h-[300px]">
          <h3 className="text-slate-200 text-sm font-bold mb-4 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-400"></div>
            AgentX Reward (Moving Avg)
          </h3>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={displayHistory}>
                <defs>
                  <linearGradient id="colorReward" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4ade80" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#4ade80" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="step" hide />
                <YAxis domain={[0, 1]} stroke="#94a3b8" fontSize={10} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569' }}
                  itemStyle={{ color: '#f1f5f9' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="movingAvgReward" 
                  stroke="#4ade80" 
                  fillOpacity={1} 
                  fill="url(#colorReward)" 
                  strokeWidth={2}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Random Agent Individual Plot */}
        <div className="bg-slate-800 border border-slate-700 p-4 rounded-xl shadow-lg h-[300px]">
          <h3 className="text-slate-200 text-sm font-bold mb-4 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-slate-400"></div>
            Random Baseline (Moving Avg)
          </h3>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={displayHistory}>
                <defs>
                  <linearGradient id="colorRandom" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#94a3b8" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="step" hide />
                <YAxis domain={[0, 1]} stroke="#94a3b8" fontSize={10} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569' }}
                  itemStyle={{ color: '#f1f5f9' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="randomMovingAvgReward" 
                  stroke="#94a3b8" 
                  fillOpacity={1} 
                  fill="url(#colorRandom)" 
                  strokeWidth={2}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Regret Plot */}
        <div className="bg-slate-800 border border-slate-700 p-4 rounded-xl shadow-lg h-[300px]">
          <h3 className="text-slate-200 text-sm font-bold mb-4 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-red-400"></div>
            Cumulative Regret (AgentX Efficiency)
          </h3>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={displayHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="step" hide />
                <YAxis stroke="#94a3b8" fontSize={10} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569' }}
                  itemStyle={{ color: '#f1f5f9' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="cumulativeRegret" 
                  stroke="#f87171" 
                  strokeWidth={2} 
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Comparison Plot */}
        <div className="bg-slate-800 border border-slate-700 p-4 rounded-xl shadow-lg h-[300px]">
          <h3 className="text-slate-200 text-sm font-bold mb-4 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-400"></div>
            Adaptive vs. Static Performance
          </h3>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={displayHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="step" hide />
                <YAxis domain={[0, 1]} stroke="#94a3b8" fontSize={10} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569' }}
                  itemStyle={{ color: '#f1f5f9' }}
                />
                <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{fontSize: '10px'}}/>
                <Line 
                  name="AgentX"
                  type="monotone" 
                  dataKey="movingAvgReward" 
                  stroke="#4ade80" 
                  strokeWidth={3} 
                  dot={false}
                  isAnimationActive={false}
                />
                <Line 
                  name="Random Agent"
                  type="monotone" 
                  dataKey="randomMovingAvgReward" 
                  stroke="#94a3b8" 
                  strokeWidth={2} 
                  strokeDasharray="5 5"
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
