import React, { useState, useEffect } from 'react';
import { FileText, Filter, ChevronLeft, ChevronRight, Shield, Key, Lock, AlertTriangle, Activity, User, Clock, Download, Laptop, Smartphone, Globe } from 'lucide-react';
import { motion } from 'framer-motion';
import { fetchWithAuth } from '../utils/api';

const ACTION_META: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  LOGIN: { label: 'Login', color: 'bg-cyber-primary/10 text-cyber-primary border-cyber-primary/30', icon: <Lock size={14} /> },
  REGISTER: { label: 'Registration', color: 'bg-blue-500/10 text-blue-400 border-blue-400/30', icon: <User size={14} /> },
  LOGIN_FAILED: { label: 'Failed Login', color: 'bg-red-500/10 text-cyber-danger border-cyber-danger/30', icon: <AlertTriangle size={14} /> },
  CREATE_ITEM: { label: 'Item Created', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-400/30', icon: <Key size={14} /> },
  UPDATE_ITEM: { label: 'Item Updated', color: 'bg-yellow-500/10 text-yellow-400 border-yellow-400/30', icon: <FileText size={14} /> },
  DELETE_ITEM: { label: 'Item Deleted', color: 'bg-red-500/10 text-red-400 border-red-400/30', icon: <AlertTriangle size={14} /> },
  UPDATE_PROFILE: { label: 'Profile Update', color: 'bg-purple-500/10 text-purple-400 border-purple-400/30', icon: <User size={14} /> },
  SHARE_ITEM: { label: 'Item Shared', color: 'bg-cyan-500/10 text-cyan-400 border-cyan-400/30', icon: <Shield size={14} /> },
  LOGOUT: { label: 'Logout', color: 'bg-gray-500/10 text-gray-400 border-gray-400/30', icon: <Lock size={14} /> },
};

const parseUserAgent = (ua: string) => {
  if (!ua) return { browser: 'Unknown', os: 'Unknown', isMobile: false };
  const isMobile = /Mobile|Android|iP(ad|hone|od)/.test(ua);
  
  let browser = 'Unknown';
  if (ua.includes('Chrome')) browser = 'Chrome';
  else if (ua.includes('Firefox')) browser = 'Firefox';
  else if (ua.includes('Safari')) browser = 'Safari';
  else if (ua.includes('Edge')) browser = 'Edge';
  
  let os = 'Unknown OS';
  if (ua.includes('Windows')) os = 'Windows';
  else if (ua.includes('Mac OS')) os = 'macOS';
  else if (ua.includes('Linux')) os = 'Linux';
  else if (ua.includes('Android')) os = 'Android';
  else if (ua.includes('iOS')) os = 'iOS';
  
  return { browser, os, isMobile };
};

export const AuditLogs = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filter, setFilter] = useState('');
  const [loginHistory, setLoginHistory] = useState<any[]>([]);
  const [tab, setTab] = useState<'logs' | 'logins'>('logs');
  const [loading, setLoading] = useState(true);

  const loadLogs = async (p: number, action?: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(p), limit: '15' });
      if (action) params.set('action', action);
      const data = await fetchWithAuth(`/audit/logs?${params}`);
      setLogs(data.logs);
      setTotal(data.total);
      setTotalPages(data.totalPages);
      setPage(data.page);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const loadLoginHistory = async () => {
    try {
      const data = await fetchWithAuth('/audit/login-history');
      setLoginHistory(data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { loadLogs(1); loadLoginHistory(); }, []);

  const handleFilter = (action: string) => {
    const newFilter = filter === action ? '' : action;
    setFilter(newFilter);
    loadLogs(1, newFilter || undefined);
  };

  const handleExportCSV = () => {
    const isLogsTab = tab === 'logs';
    const dataToExport = isLogsTab ? logs : loginHistory;
    if (!dataToExport.length) return;

    let csvContent = "data:text/csv;charset=utf-8,";
    
    if (isLogsTab) {
      csvContent += "ID,Action,Resource,IP Address,Date\n";
      dataToExport.forEach(log => {
        csvContent += `${log.id},${log.action},${log.resource || ''},${log.ipAddress || ''},${new Date(log.createdAt).toISOString()}\n`;
      });
    } else {
      csvContent += "ID,Success,IP Address,User Agent,Date\n";
      dataToExport.forEach(h => {
        csvContent += `${h.id},${h.success},${h.ipAddress || ''},"${h.userAgent || ''}",${new Date(h.createdAt).toISOString()}\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `securevault_${tab}_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-4 md:p-8 max-w-7xl mx-auto flex flex-col h-full space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
            <Activity className="text-cyber-primary" size={28} />
            Audit Logs
          </h2>
          <p className="text-gray-400 mt-1 text-sm">Complete tamper-evident trail for security compliance.</p>
        </div>
        <motion.button 
          whileTap={{ scale: 0.97 }} 
          onClick={handleExportCSV}
          className="flex shrink-0 items-center gap-2 bg-black/40 border border-white/10 text-white font-bold py-2.5 px-6 rounded-xl hover:bg-white/10 transition-all uppercase tracking-wider text-sm"
        >
          <Download size={16} /> Export CSV
        </motion.button>
      </div>

      {/* Tabs */}
      <div className="flex p-1 bg-black/40 rounded-xl border border-white/10 max-w-max">
        {(['logs', 'logins'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-6 py-2 rounded-lg text-sm font-bold uppercase tracking-wider transition-all ${
              tab === t ? 'bg-white/10 text-white shadow-[0_0_10px_rgba(255,255,255,0.05)]' : 'text-gray-500 hover:text-gray-300'
            }`}>
            {t === 'logs' ? 'Activity Logs' : 'Login History'}
          </button>
        ))}
      </div>

      {tab === 'logs' ? (
        <div className="flex flex-col flex-1 space-y-4">
          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2 items-center bg-black/20 p-3 rounded-xl border border-white/5">
            <Filter size={16} className="text-gray-500 mr-2" />
            {Object.entries(ACTION_META).map(([key, meta]) => (
              <button key={key} onClick={() => handleFilter(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider border transition-all flex items-center gap-1.5 ${
                  filter === key ? `${meta.color}` : 'border-white/5 bg-white/5 text-gray-500 hover:text-gray-300 hover:bg-white/10'
                }`}>
                {filter === key && <Check size={12} />} {meta.label}
              </button>
            ))}
            {filter && (
              <button onClick={() => setFilter('')} className="ml-auto text-xs font-bold text-gray-500 hover:text-white uppercase tracking-wider">
                Clear Filters
              </button>
            )}
          </div>

          {/* Logs Table */}
          <div className="glass-panel rounded-2xl overflow-hidden flex-1 flex flex-col border border-white/5">
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left whitespace-nowrap">
                <thead className="sticky top-0 bg-black/60 backdrop-blur-md">
                  <tr className="border-b border-white/10 text-[10px] text-gray-500 font-bold uppercase tracking-widest">
                    <th className="px-6 py-4 w-[25%]">Action Taken</th>
                    <th className="px-6 py-4 w-[35%]">Resource Affected</th>
                    <th className="px-6 py-4 w-[20%]">IP Address</th>
                    <th className="px-6 py-4 w-[20%] text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {loading ? (
                    <tr><td colSpan={4} className="p-12 text-center text-gray-500 font-mono tracking-widest text-sm">LOADING_LOGS...</td></tr>
                  ) : logs.length === 0 ? (
                    <tr><td colSpan={4} className="p-12 text-center text-gray-500 font-bold">No activity logs found.</td></tr>
                  ) : logs.map(log => {
                    const meta = ACTION_META[log.action] ?? { label: log.action, color: 'bg-gray-500/10 text-gray-400 border-gray-400/30', icon: <Activity size={14} /> };
                    return (
                      <tr key={log.id} className="hover:bg-white/5 transition-colors group">
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${meta.color}`}>
                            {meta.icon} {meta.label}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {log.resource ? (
                            <span className="text-sm font-mono text-gray-300 bg-white/5 px-2 py-1 rounded border border-white/5 group-hover:border-white/10 transition-colors">
                              {log.resource}
                            </span>
                          ) : (
                            <span className="text-gray-600 font-mono text-sm">—</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <Globe size={14} className="text-gray-600" />
                            <span className="text-sm text-gray-400 font-mono">{log.ipAddress || '—'}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500 text-right font-mono">
                          {new Date(log.createdAt).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'medium' })}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-white/5 bg-black/20 shrink-0">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">{total} Total Events</span>
                <div className="flex items-center gap-3">
                  <button onClick={() => loadLogs(page - 1, filter || undefined)} disabled={page <= 1}
                    className="p-2 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 border border-white/5 transition-all">
                    <ChevronLeft size={16} />
                  </button>
                  <span className="text-xs font-bold text-gray-400 font-mono tracking-widest">
                    {page} / {totalPages}
                  </span>
                  <button onClick={() => loadLogs(page + 1, filter || undefined)} disabled={page >= totalPages}
                    className="p-2 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 border border-white/5 transition-all">
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Login History */
        <div className="glass-panel rounded-2xl overflow-hidden flex-1 flex flex-col border border-white/5">
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left whitespace-nowrap">
              <thead className="sticky top-0 bg-black/60 backdrop-blur-md">
                <tr className="border-b border-white/10 text-[10px] text-gray-500 font-bold uppercase tracking-widest">
                  <th className="px-6 py-4 w-[15%]">Status</th>
                  <th className="px-6 py-4 w-[25%]">IP Address</th>
                  <th className="px-6 py-4 w-[40%]">Device / Browser</th>
                  <th className="px-6 py-4 w-[20%] text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loginHistory.length === 0 ? (
                  <tr><td colSpan={4} className="p-12 text-center text-gray-500 font-bold">No login history recorded.</td></tr>
                ) : loginHistory.map(h => {
                  const uaInfo = parseUserAgent(h.userAgent);
                  return (
                    <tr key={h.id} className="hover:bg-white/5 transition-colors group">
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${
                          h.success ? 'bg-cyber-primary/10 text-cyber-primary border-cyber-primary/30' : 'bg-red-500/10 text-cyber-danger border-cyber-danger/30'
                        }`}>
                          {h.success ? <Shield size={14} /> : <AlertTriangle size={14} />}
                          {h.success ? 'Success' : 'Failed'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Globe size={14} className="text-gray-600" />
                          <span className="text-sm text-gray-300 font-mono">{h.ipAddress || '—'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 shrink-0">
                            {uaInfo.isMobile ? <Smartphone size={16} /> : <Laptop size={16} />}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-200">{uaInfo.os}</p>
                            <p className="text-[10px] font-medium text-gray-500 uppercase tracking-widest mt-0.5">{uaInfo.browser}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 text-right font-mono">
                        {new Date(h.createdAt).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'medium' })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </motion.div>
  );
};
