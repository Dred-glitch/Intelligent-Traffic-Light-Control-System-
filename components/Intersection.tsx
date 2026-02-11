
import React from 'react';
import { Direction, LaneState, TrafficLightColor } from '../types';

interface IntersectionProps {
  lanes: LaneState[];
  currentTimer: number;
  phase: 'NS' | 'EW';
}

const Intersection: React.FC<IntersectionProps> = ({ lanes, currentTimer, phase }) => {
  const getLight = (dir: Direction) => lanes.find(l => l.direction === dir);

  return (
    <div className="w-full h-full relative p-12">
      {/* Road Markings Layer */}
      <div className="absolute inset-0 flex items-center justify-center">
        {/* Main Road Cross */}
        <div className="absolute w-1/4 h-full bg-slate-800 border-x-4 border-dashed border-slate-700/50" />
        <div className="absolute h-1/4 w-full bg-slate-800 border-y-4 border-dashed border-slate-700/50" />
        
        {/* Center Box */}
        <div className="absolute w-1/4 h-1/4 bg-slate-700/40 border-4 border-slate-600/50 flex items-center justify-center">
          <div className="w-4 h-4 bg-emerald-500/10 rounded-full blur-xl animate-pulse" />
        </div>
      </div>

      {/* Traffic Lights & Vehicle Visualizers */}
      <div className="relative w-full h-full">
        {lanes.map((lane) => {
          const isNorth = lane.direction === Direction.NORTH;
          const isSouth = lane.direction === Direction.SOUTH;
          const isEast = lane.direction === Direction.EAST;
          const isWest = lane.direction === Direction.WEST;

          let posStyle = {};
          if (isNorth) posStyle = { top: '0', left: '50%', transform: 'translateX(-50%)' };
          if (isSouth) posStyle = { bottom: '0', left: '50%', transform: 'translateX(-50%)' };
          if (isEast) posStyle = { right: '0', top: '50%', transform: 'translateY(-50%)' };
          if (isWest) posStyle = { left: '0', top: '50%', transform: 'translateY(-50%)' };

          return (
            <div key={lane.direction} className="absolute flex flex-col items-center" style={posStyle}>
              {/* Traffic Light UI */}
              <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 shadow-2xl space-y-1">
                <div className={`w-4 h-4 rounded-full border border-black ${lane.light === TrafficLightColor.RED ? 'bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.6)]' : 'bg-rose-900/30'}`} />
                <div className={`w-4 h-4 rounded-full border border-black ${currentTimer < 3 && lane.light === TrafficLightColor.GREEN ? 'bg-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.6)]' : 'bg-amber-900/30'}`} />
                <div className={`w-4 h-4 rounded-full border border-black ${lane.light === TrafficLightColor.GREEN && currentTimer >= 3 ? 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.6)]' : 'bg-emerald-900/30'}`} />
              </div>

              {/* Lane Vehicles Simulation Visual */}
              <div className={`flex flex-wrap gap-1 mt-4 max-w-[120px] justify-center`}>
                {Array.from({ length: Math.min(lane.vehicleCount, 12) }).map((_, i) => (
                  <div 
                    key={i} 
                    className={`w-4 h-6 rounded ${['bg-blue-400', 'bg-slate-400', 'bg-indigo-400', 'bg-cyan-400'][i % 4]} shadow-sm transition-all duration-700 animate-pulse`} 
                    style={{ 
                      opacity: 1 - (i * 0.05),
                      transform: lane.light === TrafficLightColor.GREEN ? `translateY(${isNorth ? 20 : isSouth ? -20 : 0}px) translateX(${isWest ? 20 : isEast ? -20 : 0}px)` : 'none'
                    }}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Grid Lines for Aesthetic */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
           style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 0)', backgroundSize: '40px 40px' }} />
    </div>
  );
};

export default Intersection;
