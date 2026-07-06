import React, { useState, useEffect } from 'react';
import { Shield, AlertTriangle, TrendingUp, RefreshCw, CheckCircle, Clock, Lock, Zap, ArrowRight, Activity, PieChart } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchWithAuth } from '../utils/api';

const BarChart = ({ data, max }: { data: { label: string; value: number; color: string }[]; max: number }) => {
  return (
    <div className="flex items-end justify-between h-40 gap-2 w-full pt-4">
      {data.map((item, i) => {
        const heightPct = max > 0 ? (item.value / max) * 100 : 0;
        return (
          <div key={i} className="flex flex-col items-center flex-1 gap-2 group">
            <div className="relative w-full h-full flex items-end justify-center">
              {/* Tooltip */}
              <div className="absolute -top-8 bg-black/80 px-2 py-1 rounded text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity border border-white/10 z-10">
                {item.value}
              </div>
              {/* Bar */}
              <motion.div 
                className={`w-full max-w-[40px] rounded-t-sm ${item.color} shadow-[0_0_10px_currentColor] opacity-80 group-hover:opacity-100 transition-opacity`}
                initial={{ height: 0 }}
                animate={{ height: `${heightPct}%` }}
                transition={{ duration: 1, delay: i * 0.1, ease: 'easeOut' }}
              />
            </div>
            <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider truncate w-full text-center">{item.label}</span>
          </div>
        );
      })}
    </div>
  );
};

const MiniDonut = ({ percentage, color, label }: { percentage: number, color: string, label: string }) => {
  const size = 60;
  const stroke = 6;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative">
        <svg width={size} height={size} className="transform -rotate-90">
          <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={stroke} />
          <motion.circle cx={size/2} cy={size/2} r={radius} fill="none" stroke={color} strokeWidth={stroke}
            strokeLinecap="round" strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-bold">{Math.round(percentage)}%</span>
        </div>
      </div>
      <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">{label}</span>
    </div>
  );
};

export const SecurityReports = () => {
  const [reports, setReports] = useState<any[]>([]);
  const [current, setCurrent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchWithAuth('/audit/security-reports')
      .then(data => {
        setReports(data);
        if (data.length > 0) setCurrent(data[0]);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const generateReport = async () => {
    setGenerating(true);
    try {
      const report = await fetchWithAuth('/audit/security-report', { method: 'POST' });
      setCurrent(report);
      setReports(prev => {
        const updated = [report, ...prev];
        return updated;
      });
    } catch (err) { console.error(err); }
    finally { setGenerating(false); }
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center h-96">
        <div className="flex flex-col items-center gap-4">
          <RefreshCw className="animate-spin text-cyber-primary" size={32} />
          <p className="text-gray-400 font-mono tracking-widest text-sm">LOADING_REPORTS...</p>
        </div>
      </div>
    );
  }

  const active = current;
  const recs: string[] = active?.recommendations ? JSON.parse(active.recommendations) : [];

  const barData = active ? [
    { label: 'Strong', value: active.strongPasswords || 0, color: 'bg-cyber-primary' },
    { label: 'Weak', value: active.weakPasswords || 0, color: 'bg-cyber-danger' },
    { label: 'Reused', value: active.reusedPasswords || 0, color: 'bg-yellow-400' },
    { label: 'Expired', value: active.expiredPasswords || 0, color: 'bg-orange-400' },
  ] : [];

  const maxBarValue = Math.max(...barData.map(d => d.value), 10); // Ensure max is at least 10 for scale

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
            <PieChart className="text-cyber-primary" size={28} />
            Security Reports
          </h2>
          <p className="text-gray-400 mt-1 text-sm">AI-powered security analysis of your vault.</p>
        </div>
        <motion.button 
          whileTap={{ scale: 0.97 }} 
          onClick={generateReport} 
          disabled={generating}
          className="flex shrink-0 items-center gap-2 bg-gradient-to-r from-cyber-primary to-emerald-500 text-black font-bold py-2.5 px-6 rounded-xl disabled:opacity-50 hover:shadow-[0_0_15px_rgba(0,208,132,0.3)] transition-all uppercase tracking-wider text-sm"
        >
          <RefreshCw size={16} className={generating ? 'animate-spin' : ''} />
          {generating ? 'Analyzing Vault...' : 'Run New Scan'}
        </motion.button>
      </div>

      {active ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Top Score & Summary */}
            <div className="glass-panel p-6 rounded-2xl relative overflow-hidden flex flex-col sm:flex-row items-center gap-8">
              <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-white/5 to-transparent rounded-full pointer-events-none -mr-32 -mt-32" />
              
              {/* Score Circle */}
              <div className="relative shrink-0">
                <svg width="140" height="140" className="transform -rotate-90">
                  <circle cx="70" cy="70" r="60" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="12" />
                  <motion.circle cx="70" cy="70" r="60" fill="none" 
                    stroke={active.securityScore >= 80 ? '#00D084' : active.securityScore >= 50 ? '#F59E0B' : '#EF4444'} 
                    strokeWidth="12" strokeLinecap="round" 
                    strokeDasharray={2 * Math.PI * 60}
                    initial={{ strokeDashoffset: 2 * Math.PI * 60 }}
                    animate={{ strokeDashoffset: (2 * Math.PI * 60) - ((active.securityScore / 100) * 2 * Math.PI * 60) }}
                    transition={{ duration: 1.5, ease: 'easeOut' }}
                    className="drop-shadow-[0_0_10px_currentColor]"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className={`text-4xl font-black tracking-tighter ${
                    active.securityScore >= 80 ? 'text-cyber-primary' : active.securityScore >= 50 ? 'text-yellow-400' : 'text-cyber-danger'
                  }`}>{active.securityScore}</span>
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-1">Score</span>
                </div>
              </div>

              {/* Status Details */}
              <div className="flex-1 text-center sm:text-left">
                <h3 className="text-2xl font-black text-white mb-2">
                  {active.securityScore >= 80 ? 'Excellent Health' : active.securityScore >= 50 ? 'Needs Attention' : 'Critical Vulnerabilities'}
                </h3>
                <p className="text-gray-400 text-sm mb-4">
                  Report generated on {new Date(active.generatedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                </p>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4">
                  <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-xs font-bold flex items-center gap-2">
                    <Lock size={12} className="text-cyber-secondary" /> {active.totalPasswords} Total Items
                  </span>
                  <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-xs font-bold flex items-center gap-2">
                    <Activity size={12} className="text-cyber-primary" /> AI Analysis Complete
                  </span>
                </div>
              </div>
            </div>

            {/* Metrics Breakdown */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Strong', value: active.strongPasswords, icon: <Shield size={18} />, color: 'text-cyber-primary', bg: 'bg-cyber-primary/10', border: 'border-cyber-primary/20' },
                { label: 'Weak', value: active.weakPasswords, icon: <AlertTriangle size={18} />, color: 'text-cyber-danger', bg: 'bg-cyber-danger/10', border: 'border-cyber-danger/20' },
                { label: 'Reused', value: active.reusedPasswords, icon: <RefreshCw size={18} />, color: 'text-yellow-400', bg: 'bg-yellow-400/10', border: 'border-yellow-400/20' },
                { label: 'Expired', value: active.expiredPasswords, icon: <Clock size={18} />, color: 'text-orange-400', bg: 'bg-orange-400/10', border: 'border-orange-400/20' },
              ].map((c, i) => (
                <div key={i} className={`glass-panel p-4 rounded-xl border ${c.border} relative overflow-hidden group hover:bg-white/5 transition-colors`}>
                  <div className={`w-8 h-8 rounded-lg ${c.bg} ${c.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                    {c.icon}
                  </div>
                  <p className="text-3xl font-black text-white">{c.value}</p>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-1">{c.label} Passwords</p>
                </div>
              ))}
            </div>

            {/* Recommendations */}
            <div className="glass-panel p-6 rounded-2xl">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 rounded-lg bg-cyber-secondary/10 text-cyber-secondary flex items-center justify-center">
                  <Zap size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-200 uppercase tracking-wider">AI Security Recommendations</h3>
                  <p className="text-[10px] text-gray-500 uppercase tracking-widest mt-0.5">Prioritized Action Items</p>
                </div>
              </div>
              
              {recs.length > 0 ? (
                <div className="space-y-3">
                  {recs.map((r, i) => {
                    // Simple heuristic for severity
                    const isCritical = r.toLowerCase().includes('critical') || r.toLowerCase().includes('immediate') || r.toLowerCase().includes('breach');
                    const isWarning = r.toLowerCase().includes('weak') || r.toLowerCase().includes('reuse') || r.toLowerCase().includes('expired');
                    
                    const bg = isCritical ? 'bg-red-500/10' : isWarning ? 'bg-yellow-500/10' : 'bg-blue-500/10';
                    const border = isCritical ? 'border-cyber-danger/30' : isWarning ? 'border-yellow-400/30' : 'border-blue-400/30';
                    const iconColor = isCritical ? 'text-cyber-danger' : isWarning ? 'text-yellow-400' : 'text-blue-400';
                    const icon = isCritical ? <AlertTriangle size={18} /> : isWarning ? <AlertTriangle size={18} /> : <CheckCircle size={18} />;

                    return (
                      <motion.div 
                        initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                        key={i} className={`flex items-start gap-4 p-4 rounded-xl border ${bg} ${border}`}
                      >
                        <div className={`mt-0.5 shrink-0 ${iconColor}`}>{icon}</div>
                        <div className="flex-1">
                          <p className="text-sm text-gray-200 leading-relaxed font-medium">{r}</p>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 bg-black/20 rounded-xl border border-dashed border-white/10">
                  <Shield size={32} className="text-cyber-primary mx-auto mb-3 opacity-50" />
                  <p className="text-sm font-bold text-gray-400">No recommendations. Your vault is perfectly secure.</p>
                </div>
              )}
            </div>

          </div>

          {/* Sidebar Area */}
          <div className="space-y-6">
            
            {/* Visual Charts */}
            <div className="glass-panel p-6 rounded-2xl">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">Vault Composition</h3>
              
              {/* Bar Chart */}
              <div className="mb-8">
                <BarChart data={barData} max={maxBarValue} />
              </div>

              <hr className="border-white/5 my-6" />

              {/* Mini Donuts */}
              <div className="flex justify-around">
                <MiniDonut 
                  percentage={active.totalPasswords > 0 ? (active.strongPasswords / active.totalPasswords) * 100 : 0} 
                  color="#00D084" 
                  label="Strong %" 
                />
                <MiniDonut 
                  percentage={active.totalPasswords > 0 ? (active.weakPasswords / active.totalPasswords) * 100 : 0} 
                  color="#EF4444" 
                  label="Weak %" 
                />
              </div>
            </div>

            {/* History */}
            {reports.length > 1 && (
              <div className="glass-panel p-6 rounded-2xl flex flex-col max-h-[400px]">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Past Scans</h3>
                <div className="space-y-2 overflow-y-auto pr-2 flex-1">
                  {reports.map((r) => {
                    const isActive = active?.id === r.id;
                    return (
                      <button 
                        key={r.id} 
                        onClick={() => setCurrent(r)}
                        className={`w-full flex flex-col p-3 rounded-xl border transition-all text-left group ${
                          isActive ? 'border-cyber-primary/40 bg-cyber-primary/10' : 'border-white/5 hover:border-white/20 hover:bg-white/5'
                        }`}
                      >
                        <div className="flex justify-between items-center w-full mb-1">
                          <span className={`text-[10px] font-bold uppercase tracking-wider ${isActive ? 'text-cyber-primary' : 'text-gray-400 group-hover:text-gray-300'}`}>
                            {new Date(r.generatedAt).toLocaleDateString()}
                          </span>
                          <span className={`text-xs font-black ${r.securityScore >= 80 ? 'text-cyber-primary' : r.securityScore >= 50 ? 'text-yellow-400' : 'text-cyber-danger'}`}>
                            {r.securityScore}/100
                          </span>
                        </div>
                        <div className="flex items-center gap-3 mt-1">
                          <div className="flex-1 h-1 bg-black/40 rounded-full overflow-hidden">
                            <div className={`h-full ${r.securityScore >= 80 ? 'bg-cyber-primary' : r.securityScore >= 50 ? 'bg-yellow-400' : 'bg-cyber-danger'}`} style={{ width: `${r.securityScore}%` }} />
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="glass-panel p-16 rounded-2xl text-center max-w-2xl mx-auto mt-12 border-dashed border-white/10">
          <div className="w-24 h-24 rounded-full bg-cyber-primary/5 flex items-center justify-center mx-auto mb-6 border border-cyber-primary/20">
            <PieChart size={40} className="text-cyber-primary opacity-50" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">No Reports Generated</h3>
          <p className="text-gray-400 text-sm mb-6 max-w-sm mx-auto">
            Analyze your vault to discover weak passwords, track your security score, and get AI-powered recommendations.
          </p>
          <motion.button 
            whileTap={{ scale: 0.97 }} 
            onClick={generateReport} 
            disabled={generating}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-cyber-primary to-emerald-500 text-black font-bold py-3 px-8 rounded-xl shadow-[0_0_15px_rgba(0,208,132,0.2)] hover:shadow-[0_0_25px_rgba(0,208,132,0.4)] transition-all uppercase tracking-wider text-sm"
          >
            {generating ? <RefreshCw className="animate-spin" size={18} /> : <Zap size={18} />}
            {generating ? 'Running First Scan...' : 'Run First Scan'}
          </motion.button>
        </div>
      )}
    </motion.div>
  );
};
