
import React from 'react';
import { TrafficStats } from '../types';
import { BarChart3, TrendingUp, Users, Clock } from 'lucide-react';
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell } from 'recharts';

interface StatsDashboardProps {
  stats: TrafficStats;
}

const StatsDashboard: React.FC<StatsDashboardProps> = ({ stats }) => {
  // Mock history data for the chart
  const data = [
    { name: 'T-4', flow: stats.throughput * 0.8 },
    { name: 'T-3', flow: stats.throughput * 1.1 },
    { name: 'T-2', flow: stats.throughput * 0.9 },
    { name: 'T-1', flow: stats.throughput * 1.2 },
    { name: 'Now', flow: stats.throughput },
  ];

  return (
    <div className="space-y-4">
      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Efficiency</span>
          </div>
          <p className="text-2xl font-bold text-white">94%</p>
          <p className="text-[10px] text-emerald-400 mt-1">+2.4% from avg</p>
        </div>
        
        <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-4 h-4 text-blue-400" />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Processed</span>
          </div>
          <p className="text-2xl font-bold text-white">{stats.totalVehiclesProcessed}</p>
          <p className="text-[10px] text-slate-500 mt-1">Total today</p>
        </div>
      </div>

      {/* Chart Section */}
      <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl h-48">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-slate-400" />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Flow Velocity</span>
          </div>
          <span className="text-[10px] px-2 py-0.5 bg-slate-800 text-slate-400 rounded-full border border-slate-700">Real-time</span>
        </div>
        
        <div className="h-28 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <Bar dataKey="flow" radius={[4, 4, 0, 0]}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={index === 4 ? '#10b981' : '#334155'} />
                ))}
              </Bar>
              <XAxis dataKey="name" hide />
              <YAxis hide />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', fontSize: '10px' }}
                cursor={{ fill: 'transparent' }}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Wait Time Metric */}
      <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-500/10 rounded-lg">
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Avg. Queue Wait</span>
            <p className="text-lg font-bold text-white">12.4s</p>
          </div>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-rose-400 font-medium">-15% improved</span>
        </div>
      </div>
    </div>
  );
};

export default StatsDashboard;
