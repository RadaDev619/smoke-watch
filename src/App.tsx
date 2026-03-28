import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Minus, History, Trash2, DollarSign, Cigarette, Activity, AlertCircle } from 'lucide-react';

// --- Types ---

interface DayData {
  date: string; // YYYY-MM-DD
  smoked: number;
  bought: number;
  spent: number;
}

interface AppState {
  history: DayData[];
}

// --- Constants ---

const STORAGE_KEY = 'lungs-watch-data';
const MAX_CIGS_FOR_FULL_DAMAGE = 20; // Visual threshold for "full" damage in a day

// --- Components ---

const LungCard = ({ smoked, lastUpdate }: { smoked: number, lastUpdate: number }) => {
  const damage = Math.min(smoked / MAX_CIGS_FOR_FULL_DAMAGE, 1);
  
  return (
    <div className="glass-panel p-8 flex flex-col items-center justify-center relative overflow-hidden min-h-[400px] h-full">
      <div className="absolute top-4 left-6">
        <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/30">Biological Status</div>
        <div className={`text-sm font-bold mt-1 tracking-tight ${damage > 0.7 ? 'text-red-500' : damage > 0.3 ? 'text-orange-500' : 'text-green-500'}`}>
          {damage === 0 ? "PRISTINE" : damage < 0.3 ? "IRRITATED" : damage < 0.7 ? "DAMAGED" : "CRITICAL"}
        </div>
      </div>

      <div className="relative w-full max-w-[320px] aspect-square">
        {/* Breathing Glow */}
        <motion.div
          className="absolute inset-0 rounded-full blur-[80px] pointer-events-none"
          animate={{
            backgroundColor: damage > 0.7 ? 'rgba(239, 68, 68, 0.15)' : damage > 0.3 ? 'rgba(249, 115, 22, 0.1)' : 'rgba(34, 197, 94, 0.05)',
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />

        {/* Pulse Effect on Update */}
        <AnimatePresence mode="wait">
          <motion.div
            key={lastUpdate}
            initial={{ scale: 1, opacity: 0 }}
            animate={{ scale: [1, 1.2, 1], opacity: [0, 0.3, 0] }}
            transition={{ duration: 0.4 }}
            className="absolute inset-0 bg-red-500/20 rounded-full blur-3xl pointer-events-none"
          />
        </AnimatePresence>

        {/* Left Lung */}
        <motion.svg
          key={`left-${lastUpdate}`}
          viewBox="0 0 200 300"
          className="absolute left-0 top-0 w-[48%] h-full"
          initial={{ x: 0 }}
          animate={{
            scale: [1, 1.03, 1],
            x: lastUpdate ? [0, -8, 0] : 0,
          }}
          transition={{
            scale: { duration: 4, repeat: Infinity, ease: "easeInOut" },
            x: { duration: 0.3, ease: "easeOut" }
          }}
        >
          <path
            d="M180,50 C150,20 80,20 50,80 C20,140 20,250 80,280 C140,310 180,250 180,150 Z"
            fill={damage > 0.5 ? `rgb(${255 - damage * 200}, ${150 - (damage - 0.5) * 200}, ${150 - (damage - 0.5) * 200})` : `rgb(255, ${180 - damage * 60}, ${180 - damage * 60})`}
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="2"
          />
          {Array.from({ length: Math.floor(damage * 12) }).map((_, i) => (
            <circle
              key={i}
              cx={60 + Math.random() * 80}
              cy={80 + Math.random() * 150}
              r={4 + Math.random() * 8}
              fill="rgba(0,0,0,0.5)"
            />
          ))}
        </motion.svg>

        {/* Right Lung */}
        <motion.svg
          key={`right-${lastUpdate}`}
          viewBox="0 0 200 300"
          className="absolute right-0 top-0 w-[48%] h-full"
          initial={{ x: 0 }}
          animate={{
            scale: [1, 1.03, 1],
            x: lastUpdate ? [0, 8, 0] : 0,
          }}
          transition={{
            scale: { duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.5 },
            x: { duration: 0.3, ease: "easeOut" }
          }}
        >
          <path
            d="M20,50 C50,20 120,20 150,80 C180,140 180,250 120,280 C60,310 20,250 20,150 Z"
            fill={damage > 0.5 ? `rgb(${255 - damage * 200}, ${150 - (damage - 0.5) * 200}, ${150 - (damage - 0.5) * 200})` : `rgb(255, ${180 - damage * 60}, ${180 - damage * 60})`}
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="2"
          />
          {Array.from({ length: Math.floor(damage * 12) }).map((_, i) => (
            <circle
              key={i}
              cx={60 + Math.random() * 80}
              cy={80 + Math.random() * 150}
              r={4 + Math.random() * 8}
              fill="rgba(0,0,0,0.5)"
            />
          ))}
        </motion.svg>
        
        {/* Smoke overlay */}
        <motion.div 
          className="absolute inset-0 bg-black/30 rounded-full blur-3xl pointer-events-none"
          animate={{ opacity: damage * 0.7 }}
        />
      </div>

      <div className="mt-8 w-full">
        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
          <motion.div 
            className={`h-full ${damage > 0.7 ? 'bg-red-500' : damage > 0.3 ? 'bg-orange-500' : 'bg-green-500'}`}
            initial={{ width: 0 }}
            animate={{ width: `${damage * 100}%` }}
          />
        </div>
        <div className="flex justify-between mt-2 text-[10px] font-mono text-white/20 uppercase tracking-widest">
          <span>Safe</span>
          <span>Critical</span>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [history, setHistory] = useState<DayData[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(0);

  const todayStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as AppState;
        setHistory(parsed.history || []);
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ history }));
    }
  }, [history, isLoaded]);

  const todayData = useMemo(() => {
    const found = history.find(d => d.date === todayStr);
    return found || { date: todayStr, smoked: 0, bought: 0, spent: 0 };
  }, [history, todayStr]);

  const updateToday = (updates: Partial<DayData>) => {
    setLastUpdate(Date.now());
    setHistory(prev => {
      const existingIndex = prev.findIndex(d => d.date === todayStr);
      if (existingIndex >= 0) {
        const newHistory = [...prev];
        newHistory[existingIndex] = { ...newHistory[existingIndex], ...updates };
        return newHistory;
      } else {
        return [...prev, { ...todayData, ...updates }];
      }
    });
  };

  const stats = useMemo(() => {
    const total = history.reduce((acc, day) => ({
      smoked: acc.smoked + day.smoked,
      bought: acc.bought + day.bought,
      spent: acc.spent + day.spent
    }), { smoked: 0, bought: 0, spent: 0 });

    const peakDay = history.length > 0 
      ? [...history].sort((a, b) => b.smoked - a.smoked)[0]
      : null;

    return { total, peakDay };
  }, [history]);

  if (!isLoaded) return null;

  return (
    <div className="min-h-screen text-white font-sans selection:bg-orange-500/30">
      <div className="max-w-7xl mx-auto p-4 md:p-8 lg:p-12">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12 md:mb-16">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-orange-500 flex items-center justify-center shadow-2xl shadow-orange-500/40">
                <Cigarette className="text-white" size={24} />
              </div>
              <h1 className="text-2xl md:text-3xl font-display font-black tracking-tighter uppercase italic">LUNGS WATCH</h1>
            </div>
            <p className="text-white/40 text-[10px] md:text-xs font-mono uppercase tracking-[0.4em] ml-1">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex gap-3 w-full md:w-auto"
          >
            <button 
              onClick={() => setShowHistory(!showHistory)}
              className="glass-panel flex-1 md:flex-none px-6 py-4 flex items-center justify-center gap-3 hover:bg-white/10 transition-all active:scale-95 text-xs font-bold uppercase tracking-[0.2em]"
            >
              {showHistory ? <Activity size={18} className="text-orange-500" /> : <History size={18} className="text-orange-500" />}
              {showHistory ? 'Dashboard' : 'Analytics'}
            </button>
          </motion.div>
        </header>

        <main>
          <AnimatePresence mode="wait">
            {!showHistory ? (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-start"
              >
                {/* Left Column: Controls and Actions */}
                <div className="lg:col-span-7 space-y-6 order-1">
                  {/* Smoked Counter */}
                  <div className="glass-panel p-6 md:p-10 flex flex-col items-center justify-center text-center">
                    <h2 className="text-white/40 text-[10px] font-mono uppercase mb-6 tracking-[0.3em]">Cigarettes Today</h2>
                    <div className="relative">
                      <motion.div 
                        key={todayData.smoked}
                        initial={{ scale: 0.5, opacity: 0, filter: 'blur(10px)' }}
                        animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
                        transition={{ type: "spring", damping: 15 }}
                        className="text-8xl md:text-[10rem] font-display font-black leading-none tabular-nums tracking-tighter"
                      >
                        {todayData.smoked}
                      </motion.div>
                    </div>
                    
                    <div className="flex gap-4 md:gap-8 mt-8">
                      <button 
                        onClick={() => updateToday({ smoked: Math.max(0, todayData.smoked - 1) })}
                        className="w-16 h-16 md:w-20 md:h-20 rounded-[1.5rem] border border-white/10 flex items-center justify-center hover:bg-white/5 transition-all active:scale-90 text-white/40 hover:text-white"
                      >
                        <Minus size={24} />
                      </button>
                      <button 
                        onClick={() => updateToday({ smoked: todayData.smoked + 1 })}
                        className="w-16 h-16 md:w-20 md:h-20 rounded-[1.5rem] bg-white text-black flex items-center justify-center hover:bg-white/90 transition-all active:scale-90 shadow-2xl shadow-white/20"
                      >
                        <Plus size={24} />
                      </button>
                    </div>

                    {todayData.smoked >= MAX_CIGS_FOR_FULL_DAMAGE && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-12 px-4 py-2 rounded-full bg-red-500/10 border border-red-500/20 flex items-center gap-2 text-red-500 text-[10px] font-bold uppercase tracking-widest"
                      >
                        <AlertCircle size={14} />
                        Critical Damage Threshold
                      </motion.div>
                    )}
                  </div>

                  {/* Inventory & Spending */}
                  <div className="glass-panel p-6 md:p-10">
                    <h2 className="text-white/40 text-[10px] font-mono uppercase mb-8 tracking-[0.3em]">Inventory & Spending</h2>
                    <div className="space-y-10">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                        <div className="flex items-center gap-6">
                          <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500">
                            <Cigarette size={24} />
                          </div>
                          <div>
                            <div className="text-base font-bold uppercase tracking-wider">Brought</div>
                            <div className="text-[10px] text-white/30 font-mono">Quantity Today</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-start">
                          <button onClick={() => updateToday({ 
                            bought: Math.max(0, todayData.bought - 1),
                            spent: Math.max(0, todayData.spent - 360)
                          })} className="p-2 hover:text-orange-500 transition-colors"><Minus size={20} /></button>
                          <span className="text-3xl font-display font-black w-12 text-center tabular-nums">{todayData.bought}</span>
                          <button onClick={() => updateToday({ 
                            bought: todayData.bought + 1,
                            spent: todayData.spent + 360
                          })} className="p-2 hover:text-orange-500 transition-colors"><Plus size={20} /></button>
                        </div>
                      </div>

                      <div className="h-px bg-white/5 w-full" />

                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                        <div className="flex items-center gap-6">
                          <div className="w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center text-green-500">
                            <DollarSign size={24} />
                          </div>
                          <div>
                            <div className="text-base font-bold uppercase tracking-wider">Spending</div>
                            <div className="text-[10px] text-white/30 font-mono">Total Nu</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                          <span className="text-green-500 font-display font-black text-lg">Nu</span>
                          <input 
                            type="number"
                            value={todayData.spent || ''}
                            onChange={(e) => updateToday({ spent: parseFloat(e.target.value) || 0 })}
                            placeholder="0"
                            className="w-full sm:w-28 bg-transparent border-b-2 border-white/5 focus:border-orange-500 outline-none text-right font-display font-black text-2xl py-2 transition-all tabular-nums"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Visual Anchor */}
                <div className="lg:col-span-5 lg:sticky lg:top-8 space-y-6 order-2">
                  <LungCard smoked={todayData.smoked} lastUpdate={lastUpdate} />
                  
                  <div className="glass-panel p-6 md:p-8">
                    <h2 className="text-white/40 text-[10px] font-mono uppercase mb-4 tracking-[0.2em]">Lifetime Impact</h2>
                    <div className="space-y-4">
                      <div className="flex justify-between items-end">
                        <span className="text-[10px] text-white/30 uppercase font-mono tracking-widest">Total Smoked</span>
                        <span className="text-2xl font-display font-black tabular-nums">{stats.total.smoked}</span>
                      </div>
                      <div className="h-px bg-white/5 w-full" />
                      <div className="flex justify-between items-end">
                        <span className="text-[10px] text-white/30 uppercase font-mono tracking-widest">Total Spent</span>
                        <span className="text-2xl font-display font-black text-green-500 tabular-nums">Nu {stats.total.spent.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="history"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    { label: 'Total Expenditure', value: `Nu ${stats.total.spent.toLocaleString()}`, color: 'text-green-500' },
                    { label: 'Peak Smoking Day', value: stats.peakDay ? `${stats.peakDay.smoked} cigs` : '0', color: 'text-orange-500', sub: stats.peakDay?.date },
                    { label: 'Daily Average', value: history.length > 0 ? (stats.total.smoked / history.length).toFixed(1) : '0', sub: 'Cigarettes / Day' }
                  ].map((item, i) => (
                    <motion.div 
                      key={item.label}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="glass-panel p-8"
                    >
                      <div className="text-white/30 text-[10px] font-mono uppercase tracking-widest mb-2">{item.label}</div>
                      <div className={`text-2xl font-display font-black tabular-nums ${item.color || ''}`}>{item.value}</div>
                      {item.sub && <div className="text-[10px] text-white/20 font-mono mt-1 uppercase tracking-wider">{item.sub}</div>}
                    </motion.div>
                  ))}
                </div>

                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="glass-panel p-6 md:p-10"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                    <h2 className="text-xl font-black uppercase italic tracking-tight">Historical Log</h2>
                    <button 
                      onClick={() => {
                        if (confirm('Wipe all historical data? This cannot be undone.')) {
                          setHistory([]);
                        }
                      }}
                      className="text-red-500/40 hover:text-red-500 flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.2em] transition-all hover:tracking-[0.3em]"
                    >
                      <Trash2 size={14} />
                      Wipe Records
                    </button>
                  </div>

                  <div className="overflow-x-auto -mx-6 px-6">
                    <table className="w-full text-left border-collapse min-w-[600px]">
                      <thead>
                        <tr className="text-white/20 text-[10px] font-mono uppercase tracking-[0.3em]">
                          <th className="pb-6 font-medium">Timeline</th>
                          <th className="pb-6 font-medium">Smoked</th>
                          <th className="pb-6 font-medium">Brought</th>
                          <th className="pb-6 font-medium">Cost</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {history.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="py-24 text-center text-white/10 italic font-mono uppercase tracking-[0.4em]">No data points recorded</td>
                          </tr>
                        ) : (
                          history.sort((a, b) => b.date.localeCompare(a.date)).map((day, i) => (
                            <motion.tr 
                              key={day.date}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.4 + i * 0.05 }}
                              className="group hover:bg-white/[0.02] transition-colors"
                            >
                              <td className="py-6 font-mono text-xs text-white/60">{day.date === todayStr ? 'TODAY' : day.date}</td>
                              <td className="py-6">
                                <div className="flex items-center gap-3">
                                  <span className="text-xl font-display font-black tabular-nums">{day.smoked}</span>
                                  {stats.peakDay?.date === day.date && day.smoked > 0 && (
                                    <span className="text-[8px] bg-orange-500 text-white font-black px-2 py-1 rounded uppercase tracking-tighter shadow-lg shadow-orange-500/20">Peak</span>
                                  )}
                                </div>
                              </td>
                              <td className="py-6 font-display font-bold text-white/60 tabular-nums">{day.bought}</td>
                              <td className="py-6 font-display font-black text-green-500 tabular-nums">Nu {day.spent.toFixed(2)}</td>
                            </motion.tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <footer className="mt-20 text-center">
          <div className="inline-block px-4 py-2 rounded-full bg-white/5 text-[10px] font-mono text-white/20 uppercase tracking-[0.4em]">
            Lungs Watch &copy; 2026 • Health Awareness Tool
          </div>
        </footer>
      </div>
    </div>
  );
}



