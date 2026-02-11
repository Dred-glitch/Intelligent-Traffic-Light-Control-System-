
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Direction, TrafficLightColor, LaneState, TrafficStats } from './types';
import { getTrafficOptimization } from './services/geminiService';
import Intersection from './components/Intersection';
import StatsDashboard from './components/StatsDashboard';
import { Activity, Brain, Settings, AlertTriangle, RefreshCw } from 'lucide-react';

const INITIAL_GREEN_DURATION = 15;
const YELLOW_DURATION = 3;

const App: React.FC = () => {
  const [lanes, setLanes] = useState<LaneState[]>([
    { direction: Direction.NORTH, light: TrafficLightColor.GREEN, vehicleCount: 5, waitingTime: 0, greenDuration: INITIAL_GREEN_DURATION },
    { direction: Direction.SOUTH, light: TrafficLightColor.GREEN, vehicleCount: 5, waitingTime: 0, greenDuration: INITIAL_GREEN_DURATION },
    { direction: Direction.EAST, light: TrafficLightColor.RED, vehicleCount: 8, waitingTime: 0, greenDuration: INITIAL_GREEN_DURATION },
    { direction: Direction.WEST, light: TrafficLightColor.RED, vehicleCount: 8, waitingTime: 0, greenDuration: INITIAL_GREEN_DURATION },
  ]);

  const [phase, setPhase] = useState<'NS' | 'EW'>('NS');
  const [timer, setTimer] = useState(INITIAL_GREEN_DURATION);
  const [isAiEnabled, setIsAiEnabled] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [lastAiResponse, setLastAiResponse] = useState<any>(null);
  const [stats, setStats] = useState<TrafficStats>({
    throughput: 0,
    averageWaitTime: 0,
    totalVehiclesProcessed: 0,
    congestionLevel: 0
  });

  const timerRef = useRef<number | null>(null);

  // Simulation Logic: Add vehicles periodically
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setLanes(prev => prev.map(lane => ({
        ...lane,
        vehicleCount: lane.vehicleCount + (Math.random() > 0.7 ? 1 : 0),
        waitingTime: lane.light === TrafficLightColor.RED ? lane.waitingTime + 1 : lane.waitingTime
      })));
    }, 2000);
    return () => clearInterval(interval);
  }, [isPaused]);

  // Main Traffic Controller Loop
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setTimer(t => {
        if (t <= 0) {
          handlePhaseSwitch();
          return 0; // Temporary, will be reset by switch logic
        }
        return t - 1;
      });

      // Process vehicles in green lanes
      setLanes(prev => prev.map(lane => {
        if (lane.light === TrafficLightColor.GREEN && lane.vehicleCount > 0) {
          setStats(s => ({
            ...s,
            totalVehiclesProcessed: s.totalVehiclesProcessed + 1,
            throughput: Math.floor((s.totalVehiclesProcessed + 1) / 10) // Mock calculation
          }));
          return { ...lane, vehicleCount: lane.vehicleCount - 1, waitingTime: 0 };
        }
        return lane;
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, [isPaused, phase]);

  const handlePhaseSwitch = useCallback(async () => {
    const nextPhase = phase === 'NS' ? 'EW' : 'NS';
    
    // AI Optimization Hook
    if (isAiEnabled) {
      const optimization = await getTrafficOptimization(lanes);
      if (optimization) {
        setLastAiResponse(optimization);
        const durations = optimization.recommendedDurations;
        setLanes(prev => prev.map(l => ({
          ...l,
          greenDuration: durations[l.direction] || INITIAL_GREEN_DURATION
        })));
      }
    }

    setPhase(nextPhase);
    
    const currentLane = lanes.find(l => 
      nextPhase === 'NS' ? l.direction === Direction.NORTH : l.direction === Direction.EAST
    );
    setTimer(currentLane?.greenDuration || INITIAL_GREEN_DURATION);

    setLanes(prev => prev.map(lane => {
      const isNextActive = (nextPhase === 'NS' && (lane.direction === Direction.NORTH || lane.direction === Direction.SOUTH)) ||
                           (nextPhase === 'EW' && (lane.direction === Direction.EAST || lane.direction === Direction.WEST));
      return {
        ...lane,
        light: isNextActive ? TrafficLightColor.GREEN : TrafficLightColor.RED
      };
    }));
  }, [phase, lanes, isAiEnabled]);

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-950">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 bg-slate-900/50 border-b border-slate-800 backdrop-blur-md z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/10 rounded-lg">
            <Activity className="w-6 h-6 text-emerald-400" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white">SmartFlow <span className="text-emerald-400">AI</span></h1>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 rounded-full border border-slate-700">
            <div className={`w-2 h-2 rounded-full animate-pulse ${isPaused ? 'bg-amber-500' : 'bg-emerald-500'}`} />
            <span className="text-xs font-medium text-slate-300 uppercase tracking-wider">
              {isPaused ? 'Paused' : 'Live System Active'}
            </span>
          </div>
          
          <button 
            onClick={() => setIsAiEnabled(!isAiEnabled)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 font-medium ${
              isAiEnabled 
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
              : 'bg-slate-800 text-slate-400 border border-slate-700'
            }`}
          >
            <Brain className="w-4 h-4" />
            {isAiEnabled ? 'AI Optimization ON' : 'AI Mode Disabled'}
          </button>

          <button 
            onClick={() => setIsPaused(!isPaused)}
            className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 transition-colors"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Grid */}
      <main className="flex-1 grid grid-cols-12 gap-6 p-6 overflow-hidden">
        {/* Left Side: Stats and Info */}
        <div className="col-span-3 flex flex-col gap-6">
          <StatsDashboard stats={stats} />
          
          <div className="flex-1 bg-slate-900/50 border border-slate-800 rounded-2xl p-5 overflow-y-auto">
            <h3 className="text-sm font-semibold text-slate-400 mb-4 flex items-center gap-2">
              <Brain className="w-4 h-4 text-blue-400" />
              AI Reasoning Engine
            </h3>
            {lastAiResponse ? (
              <div className="space-y-4">
                <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                  <p className="text-xs text-blue-100 leading-relaxed italic">
                    "{lastAiResponse.optimizationReasoning}"
                  </p>
                </div>
                <div className="space-y-2">
                  <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">Congestion Report</p>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {lastAiResponse.congestionReport}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center text-slate-500 space-y-2 opacity-60">
                <RefreshCw className="w-8 h-8 animate-spin-slow mb-2" />
                <p className="text-xs">Waiting for first traffic cycle to optimize...</p>
              </div>
            )}
          </div>
        </div>

        {/* Center: The Simulation View */}
        <div className="col-span-6 relative bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
          <Intersection lanes={lanes} currentTimer={timer} phase={phase} />
          
          {/* Overlay Timer */}
          <div className="absolute top-8 left-1/2 -translate-x-1/2 z-20">
            <div className="bg-slate-950/80 backdrop-blur-xl border border-white/10 px-8 py-4 rounded-3xl flex flex-col items-center shadow-2xl">
              <span className="text-[10px] uppercase tracking-[0.3em] font-bold text-slate-500 mb-1">
                {phase === 'NS' ? 'North-South Bound' : 'East-West Bound'}
              </span>
              <span className="text-5xl font-mono font-bold text-white tabular-nums">
                {String(timer).padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>

        {/* Right Side: Lane Details */}
        <div className="col-span-3 space-y-4">
          <h3 className="text-sm font-semibold text-slate-400 flex items-center gap-2 px-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            Detection Nodes
          </h3>
          <div className="grid grid-cols-1 gap-3 overflow-y-auto">
            {lanes.map((lane) => (
              <div key={lane.direction} className="p-4 bg-slate-900/50 border border-slate-800 rounded-2xl group transition-all hover:bg-slate-800/80">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest">{lane.direction}</h4>
                    <p className="text-lg font-bold text-white">{lane.vehicleCount} <span className="text-xs font-normal text-slate-500">waiting</span></p>
                  </div>
                  <div className={`w-3 h-3 rounded-full ${lane.light === TrafficLightColor.GREEN ? 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.5)]' : 'bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.5)]'}`} />
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div 
                    className="bg-emerald-400 h-full transition-all duration-500 ease-out" 
                    style={{ width: `${Math.min((lane.vehicleCount / 20) * 100, 100)}%` }}
                  />
                </div>
                <div className="flex justify-between mt-3 text-[10px] text-slate-500 font-mono">
                  <span>WAIT: {lane.waitingTime}s</span>
                  <span>FLOW: {lane.greenDuration}s</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
