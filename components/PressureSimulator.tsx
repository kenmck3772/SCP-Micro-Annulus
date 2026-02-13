
import React, { useState, useEffect, useRef } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend, Brush } from 'recharts';
import { AlertTriangle, Activity, ShieldCheck, Thermometer, Play, RotateCcw, Settings2, Info, Eye, BookOpen, ChevronRight, X, History, Trash2, HelpCircle, ArrowDownCircle, CircleOff, Timer, Maximize2 } from 'lucide-react';
import { SimulationState, SimulationScenario } from '../types';

interface DataPoint {
  time: number;
  pressure: number;
}

interface SavedRun {
  id: string;
  timestamp: string;
  scenario: SimulationScenario;
  data: DataPoint[];
  status: SimulationState;
}

export const PressureSimulator: React.FC = () => {
  const [scenario, setScenario] = useState<SimulationScenario>('leak');
  const [data, setData] = useState<DataPoint[]>([{ time: 0, pressure: 1500 }]);
  const [simState, setSimState] = useState<SimulationState>(SimulationState.IDLE);
  const [valveOpen, setValveOpen] = useState(false);
  const [pressure, setPressure] = useState(1500);
  const [temperature, setTemperature] = useState(70); // Degrees F
  const [time, setTime] = useState(0);
  const [monitoringStartTime, setMonitoringStartTime] = useState<number | null>(null);
  const [hoveredComponent, setHoveredComponent] = useState<string | null>(null);
  const [showScenarioTooltip, setShowScenarioTooltip] = useState(false);
  
  // History State
  const [history, setHistory] = useState<SavedRun[]>([]);
  const [showHistoryOverlay, setShowHistoryOverlay] = useState(false);
  
  const intervalRef = useRef<number | null>(null);
  const tooltipTimerRef = useRef<number | null>(null);
  const BLEED_RATE = 150;
  const BASE_TEMP = 70;

  const resetSim = (newScenario?: SimulationScenario) => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    const targetScenario = newScenario || scenario;
    
    // Show tooltip when scenario changes manually
    if (newScenario && newScenario !== scenario) {
      setShowScenarioTooltip(true);
      if (tooltipTimerRef.current) clearTimeout(tooltipTimerRef.current);
      tooltipTimerRef.current = window.setTimeout(() => setShowScenarioTooltip(false), 6000);
    }

    setScenario(targetScenario);
    const initialP = 1500;
    setData([{ time: 0, pressure: initialP }]);
    setSimState(SimulationState.IDLE);
    setValveOpen(false);
    setPressure(initialP);
    setTemperature(BASE_TEMP);
    setTime(0);
    setMonitoringStartTime(null);
  };

  const startBleedDown = () => {
    if (simState !== SimulationState.IDLE) return;
    setSimState(SimulationState.BLEEDING);
    setValveOpen(true);
    setShowScenarioTooltip(false);
  };

  const closeValve = () => {
    if (simState !== SimulationState.BLEEDING || !valveOpen) return;
    setValveOpen(false);
  };

  const startMonitoring = () => {
    if (simState !== SimulationState.BLEEDING || valveOpen) return;
    setSimState(SimulationState.MONITORING);
    setMonitoringStartTime(time);
  };

  const saveRun = (finalState: SimulationState) => {
    const newRun: SavedRun = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      scenario,
      data: [...data],
      status: finalState
    };
    setHistory(prev => [newRun, ...prev].slice(0, 5)); // Keep last 5
  };

  const clearHistory = () => {
    setHistory([]);
  };

  useEffect(() => {
    if (simState === SimulationState.IDLE || simState === SimulationState.SAFE || simState === SimulationState.FAIL) return;

    intervalRef.current = window.setInterval(() => {
      setTime((prev) => prev + 1);

      setPressure((prevP) => {
        let newP = prevP;
        
        if (valveOpen) {
          newP = Math.max(0, prevP - BLEED_RATE);
        } 
        else if (simState === SimulationState.MONITORING) {
            if (scenario === 'leak') {
                const reservoirP = 1200; 
                newP = prevP + ((reservoirP - prevP) * 0.05);
            } 
            
            const thermalEffect = (temperature - BASE_TEMP) * 12;
            if (scenario === 'healthy') {
                 newP = Math.max(0, thermalEffect);
            } else {
                 newP += (thermalEffect * 0.01); 
            }
        }
        return newP;
      });
    }, 500);

    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [simState, valveOpen, scenario, temperature]);

  useEffect(() => {
    if (simState !== SimulationState.IDLE && simState !== SimulationState.SAFE && simState !== SimulationState.FAIL) {
        // Increase storage to 500 points to allow better zooming/panning of full history
        setData(prev => [...prev, { time, pressure: Math.round(pressure) }].slice(-500));
    }
    
    if (simState === SimulationState.MONITORING && monitoringStartTime !== null && (time - monitoringStartTime) > 30) {
        if (scenario === 'leak' && pressure > 250) {
            setSimState(SimulationState.FAIL);
            saveRun(SimulationState.FAIL);
        } else if (scenario === 'healthy' && pressure < 250) {
            setSimState(SimulationState.SAFE);
            saveRun(SimulationState.SAFE);
        }
    }
  }, [time, pressure, simState, scenario, monitoringStartTime]);

  const components = {
    casing: { name: "Production Casing", desc: "Heavy-duty steel pipe (L-80 or P-110 grade) that provides the primary structural conduit for fluid production." },
    cement: { name: "Cement Sheath", desc: "Specifically engineered cement slurry pumped to create a hydraulic seal between the casing and the rock formation." },
    microannulus: { name: "Micro-Annulus Gap", desc: "A hairline debonding (microns thick) typically caused by thermal cycling or excessive internal pressure contraction." },
    formation: { name: "Permeable Formation", desc: "Geological layer (e.g., sandstone) that may contain pressurized hydrocarbons capable of migrating." }
  };

  const isBleedEnabled = simState === SimulationState.IDLE;
  const isCloseEnabled = simState === SimulationState.BLEEDING && valveOpen;
  const isMonitorEnabled = simState === SimulationState.BLEEDING && !valveOpen;

  return (
    <div className="flex flex-col gap-8 w-full max-w-6xl mx-auto animate-in fade-in duration-700 pb-12">
      
      {/* Top Banner: Status Indicators */}
      <div className="flex flex-wrap gap-4 items-center justify-between bg-white dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-700/50 backdrop-blur-sm shadow-sm transition-colors">
        <div className="flex items-center gap-4">
            <div className={`w-3 h-3 rounded-full ${simState === SimulationState.IDLE ? 'bg-slate-300 dark:bg-slate-600' : 'bg-green-500 animate-pulse'}`}></div>
            <span className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">System Telemetry: Online</span>
        </div>
        <div className="flex gap-2">
            <span className={`text-[10px] font-bold px-2 py-1 rounded-md border transition-colors ${valveOpen ? 'bg-red-500/10 border-red-500 text-red-500' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400'}`}>
                BLEED VALVE: {valveOpen ? 'OPEN' : 'CLOSED'}
            </span>
            <span className={`text-[10px] font-bold px-2 py-1 rounded-md border transition-colors ${simState === SimulationState.MONITORING ? 'bg-blue-500/10 border-blue-500 text-blue-500' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400'}`}>
                MONITORING: {simState === SimulationState.MONITORING ? 'ACTIVE' : 'INACTIVE'}
            </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Controls & Configuration */}
        <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-xl flex flex-col gap-6 relative transition-colors">
                
                {/* Scenario Tooltip Popup */}
                {showScenarioTooltip && (
                  <div className={`absolute -top-4 left-1/2 -translate-x-1/2 -translate-y-full w-full max-w-[320px] p-5 rounded-2xl border-2 shadow-2xl z-30 animate-in zoom-in slide-in-from-bottom-4 duration-300 ${
                    scenario === 'leak' 
                      ? 'bg-red-50 dark:bg-slate-900 border-red-500/50 text-red-900 dark:text-red-100' 
                      : 'bg-green-50 dark:bg-slate-900 border-green-500/50 text-green-900 dark:text-green-100'
                  }`}>
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-2">
                        {scenario === 'leak' ? <AlertTriangle className="w-4 h-4 text-red-500" /> : <ShieldCheck className="w-4 h-4 text-green-500" />}
                        <span className="text-xs font-black uppercase tracking-widest">
                          {scenario === 'leak' ? 'SCP Detected' : 'Barrier Intact'}
                        </span>
                      </div>
                      <button onClick={() => setShowScenarioTooltip(false)} className="p-1 hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-colors">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs leading-relaxed font-semibold mb-2">
                      {scenario === 'leak' ? 'Failed primary barrier detected.' : 'Wellbore structural integrity verified.'}
                    </p>
                    <p className="text-[11px] leading-relaxed opacity-80">
                      {scenario === 'leak' 
                        ? 'Pressure recharges from the formation via micro-annulus flow paths. This signifies a failed seal that requires mechanical remediation.' 
                        : 'Pressure is purely thermal or residual fluid expansion. It stabilizes immediately after bleed-down, proving zero reservoir communication.'}
                    </p>
                    <div className={`absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-full w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent ${
                      scenario === 'leak' ? 'border-t-[10px] border-t-red-500/50' : 'border-t-[10px] border-t-green-500/50'
                    }`}></div>
                  </div>
                )}

                <div>
                    <h3 className="text-slate-900 dark:text-slate-200 text-sm font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
                        <Settings2 className="w-4 h-4 text-blue-500 dark:text-blue-400" /> Scenario Selection
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                        <div className="relative group/btn">
                          <button 
                              onClick={() => resetSim('healthy')}
                              className={`w-full p-3 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${scenario === 'healthy' ? 'bg-green-500/10 border-green-500 text-green-600 dark:text-green-400' : 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500 hover:border-slate-300 dark:hover:border-slate-600'}`}
                          >
                              <ShieldCheck className={`w-5 h-5 ${scenario === 'healthy' ? 'text-green-500' : ''}`} />
                              <span className="text-[10px] font-black uppercase">Barrier Intact</span>
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); setScenario('healthy'); setShowScenarioTooltip(true); }}
                            className="absolute top-2 right-2 text-slate-400 hover:text-green-500 transition-colors p-1"
                          >
                            <HelpCircle className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="relative group/btn">
                          <button 
                              onClick={() => resetSim('leak')}
                              className={`w-full p-3 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${scenario === 'leak' ? 'bg-red-500/10 border-red-500 text-red-600 dark:text-red-400' : 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500 hover:border-slate-300 dark:hover:border-slate-600'}`}
                          >
                              <AlertTriangle className={`w-5 h-5 ${scenario === 'leak' ? 'text-red-500' : ''}`} />
                              <span className="text-[10px] font-black uppercase">SCP Active</span>
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); setScenario('leak'); setShowScenarioTooltip(true); }}
                            className="absolute top-2 right-2 text-slate-400 hover:text-red-500 transition-colors p-1"
                          >
                            <HelpCircle className="w-3 h-3" />
                          </button>
                        </div>
                    </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-700">
                    <div className="flex justify-between items-center">
                        <h3 className="text-slate-900 dark:text-slate-200 text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                            <Thermometer className="w-4 h-4 text-orange-500 dark:text-orange-400" /> Wellhead Temp
                        </h3>
                        <span className="text-sm font-mono font-bold text-orange-600 dark:text-orange-400">{temperature}°F</span>
                    </div>
                    <input 
                        type="range" 
                        min="70" 
                        max="180" 
                        value={temperature} 
                        onChange={(e) => setTemperature(parseInt(e.target.value))}
                        className="w-full h-1.5 bg-slate-200 dark:bg-slate-900 rounded-lg appearance-none cursor-pointer accent-orange-500"
                    />
                </div>

                {/* Diagnostic Step Sequence */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-700 flex flex-col gap-4">
                    <h4 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Diagnostic Sequence</h4>
                    
                    <button 
                        onClick={startBleedDown}
                        disabled={!isBleedEnabled}
                        className={`w-full py-3 px-4 rounded-xl flex items-center gap-4 transition-all border-2 ${
                            isBleedEnabled 
                                ? 'bg-blue-600/10 border-blue-500 text-blue-600 dark:text-blue-400 hover:bg-blue-600 hover:text-white shadow-lg shadow-blue-500/10' 
                                : 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 text-slate-300 dark:text-slate-600 cursor-not-allowed opacity-40'
                        }`}
                    >
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black ${isBleedEnabled ? 'bg-blue-500 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'}`}>1</div>
                        <div className="flex flex-col items-start">
                            <span className="text-[10px] font-black uppercase tracking-widest">Step 01</span>
                            <span className="text-xs font-bold flex items-center gap-2">
                                <ArrowDownCircle className="w-3.5 h-3.5" /> Start Bleed Down
                            </span>
                        </div>
                    </button>

                    <button 
                        onClick={closeValve}
                        disabled={!isCloseEnabled}
                        className={`w-full py-3 px-4 rounded-xl flex items-center gap-4 transition-all border-2 ${
                            isCloseEnabled 
                                ? 'bg-red-600/10 border-red-500 text-red-600 dark:text-red-400 hover:bg-red-600 hover:text-white shadow-lg shadow-red-500/10' 
                                : 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 text-slate-300 dark:text-slate-600 cursor-not-allowed opacity-40'
                        }`}
                    >
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black ${isCloseEnabled ? 'bg-red-500 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'}`}>2</div>
                        <div className="flex flex-col items-start">
                            <span className="text-[10px] font-black uppercase tracking-widest">Step 02</span>
                            <span className="text-xs font-bold flex items-center gap-2">
                                <CircleOff className="w-3.5 h-3.5" /> Close Valve
                            </span>
                        </div>
                    </button>

                    <button 
                        onClick={startMonitoring}
                        disabled={!isMonitorEnabled}
                        className={`w-full py-3 px-4 rounded-xl flex items-center gap-4 transition-all border-2 ${
                            isMonitorEnabled 
                                ? 'bg-amber-600/10 border-amber-500 text-amber-600 dark:text-amber-400 hover:bg-amber-600 hover:text-white shadow-lg shadow-amber-500/10' 
                                : 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 text-slate-300 dark:text-slate-600 cursor-not-allowed opacity-40'
                        }`}
                    >
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black ${isMonitorEnabled ? 'bg-amber-500 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'}`}>3</div>
                        <div className="flex flex-col items-start">
                            <span className="text-[10px] font-black uppercase tracking-widest">Step 03</span>
                            <span className="text-xs font-bold flex items-center gap-2">
                                <Timer className="w-3.5 h-3.5" /> Monitor Pressure
                            </span>
                        </div>
                    </button>

                    <button 
                        onClick={() => resetSim()}
                        className="w-full mt-2 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-blue-500 transition-colors flex items-center justify-center gap-2"
                    >
                        <RotateCcw className="w-3 h-3" /> Reset Sequence
                    </button>
                </div>
            </div>

            {/* Run Logs / History Section */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-xl flex flex-col gap-4 transition-colors">
                <div className="flex justify-between items-center">
                    <h3 className="text-slate-900 dark:text-slate-200 text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                        <History className="w-4 h-4 text-indigo-500" /> Run Logs
                    </h3>
                    {history.length > 0 && (
                        <button onClick={clearHistory} className="text-slate-400 hover:text-red-500 transition-colors">
                            <Trash2 className="w-4 h-4" />
                        </button>
                    )}
                </div>
                
                <div className="space-y-2 max-h-[180px] overflow-y-auto custom-scrollbar pr-2">
                    {history.length === 0 ? (
                        <p className="text-[11px] text-slate-400 italic text-center py-4">No completed diagnostic runs yet.</p>
                    ) : (
                        history.map((run) => (
                            <div key={run.id} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700">
                                <div className="flex items-center gap-2">
                                    <div className={`w-2 h-2 rounded-full ${run.status === SimulationState.FAIL ? 'bg-red-500' : 'bg-green-500'}`}></div>
                                    <div>
                                        <p className="text-[10px] font-bold text-slate-700 dark:text-slate-200 uppercase">{run.scenario === 'leak' ? 'SCP Test' : 'Barrier Test'}</p>
                                        <p className="text-[9px] text-slate-400">{run.timestamp}</p>
                                    </div>
                                </div>
                                <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${run.status === SimulationState.FAIL ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' : 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'}`}>
                                    {run.status}
                                </span>
                            </div>
                        ))
                    )}
                </div>

                {history.length > 0 && (
                    <button 
                        onClick={() => setShowHistoryOverlay(!showHistoryOverlay)}
                        className={`w-full py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                            showHistoryOverlay 
                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' 
                                : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600'
                        }`}
                    >
                        {showHistoryOverlay ? 'Hide Historical Comparison' : 'Compare Previous Runs'}
                    </button>
                )}
            </div>
        </div>

        {/* Right Column: Visualizer & Schematic */}
        <div className="lg:col-span-8 flex flex-col gap-8">
            
            {/* Chart Area */}
            <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-2xl h-[550px] transition-colors relative">
                <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-3">
                        <Activity className="w-5 h-5 text-blue-500 dark:text-blue-400" />
                        <h3 className="text-slate-900 dark:text-slate-200 text-sm font-bold uppercase tracking-widest">Diagnostic Pressure Trend</h3>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 px-2 py-1 bg-slate-100 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700">
                             <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
                             <span className="text-[9px] font-bold text-slate-400 uppercase">Zoom & Pan Enabled</span>
                        </div>
                        {showHistoryOverlay && (
                            <div className="flex items-center gap-2 px-2 py-1 bg-indigo-500/10 rounded-lg border border-indigo-500/20">
                                <span className="text-[9px] font-bold text-indigo-500 uppercase tracking-widest">Historical Overlay ON</span>
                            </div>
                        )}
                        {simState === SimulationState.MONITORING && (
                            <div className="flex items-center gap-2 text-blue-500 dark:text-blue-400 text-xs font-bold animate-pulse">
                                <Timer className="w-4 h-4" /> MONITORING WINDOW: {Math.max(0, 30 - (time - (monitoringStartTime || 0)))}s
                            </div>
                        )}
                    </div>
                </div>
                
                <div className="h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-slate-100 dark:text-slate-700" vertical={false} />
                            <XAxis 
                                dataKey="time" 
                                stroke="currentColor" 
                                className="text-slate-400 dark:text-slate-600" 
                                fontSize={10}
                                tickFormatter={(val) => `${val}s`}
                            />
                            <YAxis 
                                stroke="currentColor" 
                                className="text-slate-400 dark:text-slate-600" 
                                fontSize={10} 
                                domain={[0, 'auto']} 
                                tickFormatter={(val) => `${val} PSI`} 
                            />
                            <RechartsTooltip 
                                contentStyle={{ 
                                    backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                                    border: 'none', 
                                    borderRadius: '12px', 
                                    color: '#fff'
                                }}
                                itemStyle={{ fontWeight: 'bold' }}
                            />
                            <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', paddingTop: '10px', textTransform: 'uppercase', fontWeight: 'bold' }} />
                            
                            <Line 
                                name="Current Session"
                                type="monotone" 
                                dataKey="pressure" 
                                stroke="#3b82f6" 
                                strokeWidth={4} 
                                dot={false} 
                                animationDuration={300} 
                                isAnimationActive={false} 
                            />
                            
                            {showHistoryOverlay && history.map((run, idx) => (
                                <Line 
                                    key={run.id}
                                    name={`Run: ${run.timestamp}`}
                                    data={run.data}
                                    type="monotone" 
                                    dataKey="pressure" 
                                    stroke={run.status === SimulationState.FAIL ? `rgba(239, 68, 68, ${0.4 - idx * 0.05})` : `rgba(34, 197, 94, ${0.4 - idx * 0.05})`}
                                    strokeWidth={2}
                                    strokeDasharray="5 5"
                                    dot={false}
                                    isAnimationActive={true}
                                />
                            ))}

                            {/* Brush component for Zoom and Pan functionality */}
                            <Brush 
                                dataKey="time" 
                                height={30} 
                                stroke="#3b82f6"
                                fill="transparent"
                                travellerWidth={10}
                                gap={1}
                            >
                                <LineChart>
                                    <Line type="monotone" dataKey="pressure" stroke="#3b82f6" dot={false} />
                                </LineChart>
                            </Brush>
                        </LineChart>
                    </ResponsiveContainer>
                </div>
                <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-700/50 flex items-center justify-between">
                    <p className="text-[10px] text-slate-500 italic flex items-center gap-2">
                        <Info className="w-3.5 h-3.5" />
                        Drag the handles on the timeline bar below the chart to zoom into specific pressure events.
                    </p>
                    <button onClick={() => resetSim()} className="text-[10px] font-black text-blue-500 hover:text-blue-400 uppercase tracking-widest transition-colors">
                        Reset View
                    </button>
                </div>
            </div>

            {/* Wellbore Schematic and Analysis */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-slate-50 dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-700 p-8 flex flex-col items-center justify-center relative group shadow-sm transition-colors">
                    <div className="absolute top-4 left-6 flex items-center gap-2">
                        <Eye className="w-4 h-4 text-blue-500 dark:text-blue-400" />
                        <span className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-widest">Wellbore Section View</span>
                    </div>

                    <div className="relative w-48 h-80">
                        <svg viewBox="0 0 100 200" className="w-full h-full rounded-2xl">
                            <rect 
                                x="0" y="0" width="100" height="200" fill="currentColor" 
                                className="text-slate-200 dark:text-slate-800 cursor-help"
                                onMouseEnter={() => setHoveredComponent('formation')}
                                onMouseLeave={() => setHoveredComponent(null)}
                            />
                            <path d="M0,50 L100,60 M0,120 L100,110 M0,180 L100,190" stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth="1" />
                            <rect 
                                x="15" y="0" width="70" height="200" fill="currentColor" 
                                className="text-slate-400 dark:text-slate-600 cursor-help transition-colors hover:text-slate-300 dark:hover:text-slate-500"
                                onMouseEnter={() => setHoveredComponent('cement')}
                                onMouseLeave={() => setHoveredComponent(null)}
                            />
                            {scenario === 'leak' && (
                                <rect 
                                    x="28" y="0" width="2" height="200" 
                                    fill={simState === SimulationState.MONITORING || (simState === SimulationState.BLEEDING && !valveOpen) ? "#ef4444" : "#451a1a"}
                                    onMouseEnter={() => setHoveredComponent('microannulus')}
                                    onMouseLeave={() => setHoveredComponent(null)}
                                    className={`cursor-help transition-all duration-1000 ${simState === SimulationState.MONITORING ? 'animate-pulse' : ''}`}
                                />
                            )}
                            <rect 
                                x="30" y="0" width="40" height="200" fill="currentColor" 
                                className="text-slate-50 dark:text-slate-400 cursor-help hover:text-slate-400 dark:hover:text-slate-300 transition-colors"
                                onMouseEnter={() => setHoveredComponent('casing')}
                                onMouseLeave={() => setHoveredComponent(null)}
                            />
                            <rect x="35" y="0" width="30" height="200" fill="currentColor" className="text-white dark:text-slate-950" />
                            {scenario === 'leak' && (simState === SimulationState.MONITORING || (simState === SimulationState.BLEEDING && !valveOpen)) && (
                                <g className="animate-[bounce_3s_infinite]">
                                    <circle cx="29" cy="180" r="1.5" fill="#3b82f6" className="animate-pulse" />
                                    <circle cx="29" cy="120" r="1.5" fill="#3b82f6" />
                                    <circle cx="29" cy="60" r="1.5" fill="#3b82f6" className="animate-pulse" />
                                </g>
                            )}
                        </svg>

                        <div className="absolute inset-0 pointer-events-none flex flex-col justify-around px-2">
                             {hoveredComponent === 'casing' && <div className="bg-blue-600 text-white text-[8px] p-1 rounded self-end translate-x-12">CASING LAYER</div>}
                             {hoveredComponent === 'cement' && <div className="bg-blue-600 text-white text-[8px] p-1 rounded self-start -translate-x-12">CEMENT SHEATH</div>}
                             {hoveredComponent === 'microannulus' && <div className="bg-red-600 text-white text-[8px] p-1 rounded self-start -translate-x-16">MICRO-ANNULUS</div>}
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 p-8 flex flex-col justify-center transition-colors shadow-sm">
                    <h3 className="text-blue-500 dark:text-blue-400 text-xs font-black uppercase tracking-widest mb-4">Interactive Component Data</h3>
                    {hoveredComponent ? (
                        <div className="animate-in slide-in-from-left-2 duration-300">
                            <h4 className="text-slate-900 dark:text-white font-bold text-lg mb-2">{components[hoveredComponent as keyof typeof components].name}</h4>
                            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                                {components[hoveredComponent as keyof typeof components].desc}
                            </p>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center text-center gap-4 py-8">
                            <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-full border border-slate-100 dark:border-slate-700">
                                <Activity className="w-8 h-8 text-slate-300 dark:text-slate-700" />
                            </div>
                            <p className="text-slate-400 dark:text-slate-500 text-sm italic">
                                Hover over the wellbore schematic to analyze component integrity.
                            </p>
                        </div>
                    )}
                    
                    <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-700">
                        <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${simState === SimulationState.FAIL ? 'bg-red-500/20 text-red-600 dark:text-red-400' : simState === SimulationState.SAFE ? 'bg-green-500/20 text-green-600 dark:text-green-400' : 'bg-slate-50 dark:bg-slate-900 text-slate-400 dark:text-slate-600'}`}>
                                {simState === SimulationState.FAIL ? <AlertTriangle className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
                            </div>
                            <div>
                                <h4 className="text-xs font-bold text-slate-900 dark:text-slate-200 uppercase tracking-wider">Analysis Result</h4>
                                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                                    {simState === SimulationState.IDLE ? "Ready for diagnostic test" : 
                                     simState === SimulationState.BLEEDING ? (valveOpen ? "Bleeding to zero..." : "Valve closed, ready to monitor") : 
                                     simState === SimulationState.MONITORING ? "Analyzing recharge signature..." : 
                                     simState === SimulationState.FAIL ? "Integrity Failure: SCP Detected" : 
                                     "Healthy Barrier: Thermal Stabilized"}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};
