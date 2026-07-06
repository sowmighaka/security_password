import React, { useState, useEffect } from 'react';
import { Key, Shield, Activity, AlertTriangle, Clock, Lock, FileText, CreditCard, Zap, ArrowRight, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { fetchWithAuth } from '../utils/api';
import { Link } from 'react-router-dom';

interface DashboardStats {
  total: number; weak: number; fair: number; strong: number;
  expired: number; favorites: number; score: number;
  typeCounts: Record<string, number>;
  strengthCounts: Record<string, number>;
  recentActivity: any[];
}

const ACTION_LABELS: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  LOGIN: { label: 'Logged in', color: 'text-cyber-primary', icon: <Lock size={14} /> },
  REGISTER: { label: 'Account created', color: 'text-cyber-secondary', icon: <Shield size={14} /> },
  LOGIN_FAILED: { label: 'Failed login attempt', color: 'text-cyber-danger', icon: <AlertTriangle size={14} /> },
  CREATE_ITEM: { label: 'Created vault item', color: 'text-emerald-400', icon: <Key size={14} /> },
  UPDATE_ITEM: { label: 'Updated vault item', color: 'text-yellow-400', icon: <FileText size={14} /> },
  DELETE_ITEM: { label: 'Deleted vault item', color: 'text-cyber-danger', icon: <AlertTriangle size={14} /> },
  UPDATE_PROFILE: { label: 'Updated profile', color: 'text-purple-400', icon: <Activity size={14} /> },
};

const ProgressRing = ({ value, size = 140, stroke = 12, gradientId = "scoreGrad" }: { value: number; size?: number; stroke?: number; gradientId?: string }) => {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;
  
  const startColor = value >= 80 ? '#00D084' : value >= 50 ? '#F59E0B' : '#EF4444';
  const endColor = value >= 80 ? '#34E89E' : value >= 50 ? '#FBBF24' : '#F87171';

  return (
    <svg width={size} height={size} className="transform -rotate-90 filter drop-shadow-[0_0_10px_rgba(0,0,0,0.5)]">
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={startColor} />
          <stop offset="100%" stopColor={endColor} />
        </linearGradient>
      </defs>
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={stroke} />
      <motion.circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={`url(#${gradientId})`} strokeWidth={stroke}
        strokeLinecap="round" strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1.5, ease: 'easeOut' }}
      />
    </svg>
  );
};

const DonutChart = ({ data, size = 160, stroke = 24 }: { data: { value: number, color: string }[], size?: number, stroke?: number }) => {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  
  let currentOffset = 0;
  const total = data.reduce((sum, d) => sum + d.value, 0) || 1; // Prevent div by 0

  return (
    <svg width={size} height={size} className="transform -rotate-90">
      <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={stroke} />
      {data.map((slice, i) => {
        const percentage = slice.value / total;
        const dashArray = `${percentage * circumference} ${circumference}`;
        const dashOffset = currentOffset;
        currentOffset -= (percentage * circumference);

        if (slice.value === 0) return null;

        return (
          <motion.circle
            key={i}
            cx={size / 2} cy={size / 2} r={radius}
            fill="none"
            stroke={slice.color}
            strokeWidth={stroke}
            strokeDasharray={dashArray}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 1.5, ease: 'easeOut', delay: i * 0.1 }}
          />
        );
      })}
    </svg>
  );
};

const Sparkline = ({ points, color = "#00D084" }: { points: number[], color?: string }) => {
  const max = Math.max(...points, 100);
  const min = Math.min(...points, 0);
  const range = max - min;
  
  // Create path string
  const w = 100;
  const h = 30;
  const dx = w / (points.length - 1 || 1);
  
  const pathData = points.map((p, i) => {
    const x = i * dx;
    const y = h - ((p - min) / (range || 1)) * h;
    return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
  }).join(' ');

  return (
    <svg viewBox={`0 -5 ${w} ${h + 10}`} className="w-full h-8 mt-2 overflow-visible">
      <motion.path 
        d={pathData} 
        fill="none" 
        stroke={color} 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
      />
      {points.length > 0 && (
        <motion.circle 
          cx={w} 
          cy={h - ((points[points.length-1] - min) / (range || 1)) * h} 
          r="3" 
          fill={color}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.5 }}
        />
      )}
    </svg>
  );
};

export const Dashboard = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  // Simulated historical data for the sparkline (would normally come from API)
  const healthHistory = [70, 75, 73, 85, 82, 90, 88];

  useEffect(() => {
    fetchWithAuth('/vault/stats')
      .then(data => setStats(data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center h-96">
        <div className="flex flex-col items-center gap-4">
          <svg className="animate-spin h-8 w-8 text-cyber-primary" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
          </svg>
          <p className="text-gray-400 text-sm font-mono tracking-wider">DECRYPTING_VAULT_STATS...</p>
        </div>
      </div>
    );
  }

  const s = stats ?? { total: 0, weak: 0, fair: 0, strong: 0, expired: 0, favorites: 0, score: 100, typeCounts: {}, strengthCounts: {}, recentActivity: [] };
  const scoreColor = s.score >= 80 ? '#00D084' : s.score >= 50 ? '#F59E0B' : '#EF4444';
  
  // Data for Donut Chart
  const donutData = [
    { value: s.strengthCounts?.STRONG ?? 0, color: '#00D084' },
    { value: s.strengthCounts?.GOOD ?? 0, color: '#3B82F6' },
    { value: s.strengthCounts?.FAIR ?? 0, color: '#FBBF24' },
    { value: s.strengthCounts?.WEAK ?? 0, color: '#EF4444' },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
      className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-black text-white tracking-tight">Security Command Center</h2>
          <p className="text-gray-400 mt-1">Real-time overview of your identity protection status.</p>
        </div>
        <Link to="/vault" className="cyber-btn-primary flex items-center gap-2 text-sm max-w-max">
          <Key size={16} /> Open Vault
        </Link>
      </div>

      {/* Top Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
        {[
          { label: 'Total Passwords', value: s.total, icon: <Key size={24} />, gradient: 'from-blue-500/10 to-transparent', iconBg: 'bg-blue-500/20', iconColor: 'text-cyber-secondary', border: '' },
          { label: 'Weak Passwords', value: s.weak, icon: <AlertTriangle size={24} />, gradient: 'from-red-500/10 to-transparent', iconBg: 'bg-red-500/20', iconColor: 'text-cyber-danger', border: s.weak > 0 ? 'border-cyber-danger/30 cyber-glow' : '' },
          { label: 'Strong Passwords', value: s.strong, icon: <Shield size={24} />, gradient: 'from-green-500/10 to-transparent', iconBg: 'bg-green-500/20', iconColor: 'text-cyber-primary', border: '' },
          { label: 'Expired', value: s.expired, icon: <Clock size={24} />, gradient: 'from-yellow-500/10 to-transparent', iconBg: 'bg-yellow-500/20', iconColor: 'text-yellow-400', border: s.expired > 0 ? 'border-yellow-400/30' : '' },
        ].map((c, i) => (
          <motion.div key={i} whileHover={{ scale: 1.02 }}
            className={`glass-panel p-5 rounded-2xl flex items-center justify-between relative overflow-hidden group border ${c.border || 'border-white/5'}`}>
            <div className={`absolute inset-0 bg-gradient-to-br ${c.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
            <div className="relative z-10">
              <p className="text-gray-400 text-[10px] sm:text-xs mb-1 font-bold uppercase tracking-widest">{c.label}</p>
              <p className="text-3xl font-black tracking-tight text-white">{c.value}</p>
            </div>
            <div className={`w-12 h-12 rounded-xl ${c.iconBg} flex items-center justify-center ${c.iconColor} relative z-10 shadow-lg`}>{c.icon}</div>
          </motion.div>
        ))}
      </div>

      {/* Middle Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Security Score */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col items-center justify-center gap-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-white/5 to-transparent rounded-bl-full pointer-events-none" />
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest w-full text-center">Overall Security Score</h3>
          
          <div className="relative mt-2">
            <ProgressRing value={s.score} />
            <div className="absolute inset-0 flex items-center justify-center flex-col">
              <span className="text-4xl font-black tracking-tighter" style={{ color: scoreColor }}>{s.score}</span>
              <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Out of 100</span>
            </div>
          </div>
          
          <div className="w-full mt-2">
            <div className="flex justify-between text-[10px] uppercase font-bold text-gray-500 tracking-widest mb-1">
              <span>Health Trend</span>
              <span style={{ color: scoreColor }}>{s.score}%</span>
            </div>
            <Sparkline points={[...healthHistory, s.score]} color={scoreColor} />
          </div>
        </div>

        {/* Strength Distribution Donut */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col items-center">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest w-full text-left mb-6">Password Strength</h3>
          
          <div className="flex flex-col sm:flex-row items-center gap-8 w-full justify-center flex-1">
            <div className="relative">
              <DonutChart data={donutData} />
              <div className="absolute inset-0 flex items-center justify-center">
                <Lock className="text-gray-600" size={32} />
              </div>
            </div>
            
            <div className="space-y-3 w-full sm:w-auto">
              {[
                { label: 'Strong', count: s.strengthCounts?.STRONG ?? 0, color: 'bg-cyber-primary' },
                { label: 'Good', count: s.strengthCounts?.GOOD ?? 0, color: 'bg-blue-400' },
                { label: 'Fair', count: s.strengthCounts?.FAIR ?? 0, color: 'bg-yellow-400' },
                { label: 'Weak', count: s.strengthCounts?.WEAK ?? 0, color: 'bg-cyber-danger' },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${item.color} shadow-[0_0_8px_currentColor]`} />
                    <span className="text-sm text-gray-300">{item.label}</span>
                  </div>
                  <span className="text-sm font-bold">{item.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Vault Composition */}
        <div className="glass-panel p-6 rounded-2xl">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-5">Vault Composition</h3>
          <div className="space-y-3">
            {[
              { type: 'LOGIN', label: 'Logins & Passwords', icon: <Key size={16} />, color: 'text-cyber-primary' },
              { type: 'NOTE', label: 'Secure Notes', icon: <FileText size={16} />, color: 'text-yellow-400' },
              { type: 'CARD', label: 'Credit Cards', icon: <CreditCard size={16} />, color: 'text-purple-400' },
              { type: 'API_KEY', label: 'API & SSH Keys', icon: <Zap size={16} />, color: 'text-cyan-400' },
            ].map((t, i) => (
              <motion.div key={t.type} 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="group flex items-center justify-between p-3 rounded-xl bg-black/20 hover:bg-black/40 border border-white/5 hover:border-white/10 transition-all cursor-default">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center ${t.color} group-hover:scale-110 transition-transform`}>
                    {t.icon}
                  </div>
                  <span className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors">{t.label}</span>
                </div>
                <span className="text-sm font-black text-white">{s.typeCounts?.[t.type] ?? 0}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Actionable Alerts + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Alerts */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
              <Zap size={14} className="text-cyber-secondary" /> Action Required
            </h3>
            {s.weak > 0 || s.expired > 0 ? (
              <span className="px-2 py-1 rounded text-[10px] font-bold bg-cyber-danger/20 text-cyber-danger border border-cyber-danger/30">
                {s.weak + s.expired} Alerts
              </span>
            ) : (
              <span className="px-2 py-1 rounded text-[10px] font-bold bg-cyber-primary/20 text-cyber-primary border border-cyber-primary/30">
                Secure
              </span>
            )}
          </div>
          
          <div className="space-y-3 flex-1">
            {s.weak > 0 && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-red-500/5 border border-cyber-danger/20">
                <div className="flex items-start gap-3">
                  <AlertTriangle size={18} className="text-cyber-danger mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-white">{s.weak} Weak Password{s.weak > 1 ? 's' : ''}</p>
                    <p className="text-xs text-gray-400 mt-0.5">Easily guessable passwords put your accounts at risk.</p>
                  </div>
                </div>
                <Link to="/vault?filter=weak" className="shrink-0 text-xs font-bold px-3 py-1.5 rounded bg-cyber-danger/10 text-cyber-danger hover:bg-cyber-danger hover:text-white border border-cyber-danger/30 transition-all text-center">
                  Fix Now
                </Link>
              </div>
            )}
            
            {s.expired > 0 && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-yellow-500/5 border border-yellow-400/20">
                <div className="flex items-start gap-3">
                  <Clock size={18} className="text-yellow-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-white">{s.expired} Expired Password{s.expired > 1 ? 's' : ''}</p>
                    <p className="text-xs text-gray-400 mt-0.5">Older passwords are more likely to be in data breaches.</p>
                  </div>
                </div>
                <Link to="/vault?filter=expired" className="shrink-0 text-xs font-bold px-3 py-1.5 rounded bg-yellow-400/10 text-yellow-400 hover:bg-yellow-400 hover:text-black border border-yellow-400/30 transition-all text-center">
                  Rotate
                </Link>
              </div>
            )}
            
            {s.weak === 0 && s.expired === 0 && (
              <div className="flex flex-col items-center justify-center flex-1 py-8 text-center border border-dashed border-white/10 rounded-xl bg-white/5">
                <div className="w-12 h-12 rounded-full bg-cyber-primary/10 flex items-center justify-center mb-3">
                  <CheckCircle size={24} className="text-cyber-primary" />
                </div>
                <p className="text-sm font-bold text-white mb-1">All Systems Secure</p>
                <p className="text-xs text-gray-400 max-w-[250px]">No vulnerabilities detected in your vault. Keep up the good work!</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
              <Activity size={14} className="text-cyber-secondary" /> Audit Log
            </h3>
            <Link to="/logs" className="text-[10px] font-bold text-gray-500 hover:text-white uppercase tracking-wider transition-colors flex items-center gap-1">
              View All <ArrowRight size={10} />
            </Link>
          </div>
          
          <div className="space-y-1 relative before:absolute before:inset-y-2 before:left-[19px] before:w-px before:bg-white/10">
            {s.recentActivity.length === 0 ? (
              <p className="text-gray-600 text-sm text-center py-6 font-mono">NO_ACTIVITY_DETECTED</p>
            ) : (
              s.recentActivity.slice(0, 5).map((log: any, i: number) => {
                const meta = ACTION_LABELS[log.action] ?? { label: log.action, color: 'text-gray-400', icon: <Activity size={14} /> };
                return (
                  <motion.div 
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    key={log.id} 
                    className="flex items-start gap-4 p-2 rounded-lg hover:bg-white/5 transition-colors relative z-10 group"
                  >
                    <div className={`w-10 h-10 shrink-0 rounded-full bg-cyber-dark border-4 border-cyber-dark flex items-center justify-center ${meta.color} bg-opacity-20 shadow-[0_0_10px_currentColor] opacity-80 group-hover:opacity-100 transition-opacity`}>
                      {meta.icon}
                    </div>
                    <div className="flex-1 min-w-0 pt-1">
                      <p className="text-sm font-medium text-gray-200 truncate">{meta.label}</p>
                      <p className="text-[10px] text-gray-500 font-mono mt-0.5">{new Date(log.createdAt).toLocaleString()}</p>
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
