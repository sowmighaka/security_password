import React, { useState, useEffect, useMemo } from 'react';
import { Users, Shield, Activity, Lock, Unlock, Trash2, AlertTriangle, Server, Key, Clock, Search, Database, Cpu, HardDrive } from 'lucide-react';
import { motion } from 'framer-motion';
import { fetchWithAuth } from '../utils/api';

export const AdminPanel = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [tab, setTab] = useState<'users' | 'monitoring' | 'logs'>('users');
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Search and Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  useEffect(() => {
    Promise.all([
      fetchWithAuth('/admin/users').then(setUsers),
      fetchWithAuth('/admin/stats').then(setStats),
      fetchWithAuth('/admin/logs').then(d => setLogs(d.logs || [])),
    ]).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleToggleLock = async (userId: string) => {
    try {
      await fetchWithAuth(`/admin/users/${userId}/lock`, { method: 'PUT' });
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, isLocked: !u.isLocked } : u));
    } catch (err) { console.error(err); }
  };

  const handleRoleChange = async (userId: string, role: string) => {
    try {
      await fetchWithAuth(`/admin/users/${userId}/role`, {
        method: 'PUT', body: JSON.stringify({ role })
      });
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role } : u));
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (userId: string) => {
    if (!window.confirm('Delete this user permanently? This will destroy their vault.')) return;
    try {
      await fetchWithAuth(`/admin/users/${userId}`, { method: 'DELETE' });
      setUsers(prev => prev.filter(u => u.id !== userId));
    } catch (err) { console.error(err); }
  };

  const filteredUsers = useMemo(() => {
    let result = users;
    if (roleFilter !== 'ALL') {
      result = result.filter(u => u.role === roleFilter);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(u => 
        (u.fullName && u.fullName.toLowerCase().includes(q)) || 
        (u.email && u.email.toLowerCase().includes(q))
      );
    }
    return result;
  }, [users, searchQuery, roleFilter]);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center h-96">
        <div className="flex flex-col items-center gap-4">
          <Shield className="animate-pulse text-cyber-danger" size={40} />
          <p className="text-gray-400 font-mono tracking-widest text-sm">AUTHENTICATING_ADMIN...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
            <Shield className="text-cyber-danger" size={28} />
            Admin Panel
          </h2>
          <p className="text-gray-400 mt-1 text-sm">System administration, access control, and platform monitoring.</p>
        </div>
      </div>

      {/* System Stats (Top Level Overview) */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          {[
            { label: 'Total Users', value: stats.userCount, icon: <Users size={20} />, color: 'text-cyber-secondary', bg: 'bg-cyber-secondary/10', border: 'border-cyber-secondary/20' },
            { label: 'Vault Items', value: stats.itemCount, icon: <Key size={20} />, color: 'text-cyber-primary', bg: 'bg-cyber-primary/10', border: 'border-cyber-primary/20' },
            { label: 'Audit Events', value: stats.logCount, icon: <Activity size={20} />, color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20' },
            { label: 'Total Logins', value: stats.loginCount, icon: <Lock size={20} />, color: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/20' },
            { label: 'Failed (24h)', value: stats.failedLogins24h, icon: <AlertTriangle size={20} />,
              color: stats.failedLogins24h > 0 ? 'text-cyber-danger' : 'text-gray-400',
              bg: stats.failedLogins24h > 0 ? 'bg-red-500/10' : 'bg-white/5',
              border: stats.failedLogins24h > 0 ? 'border-cyber-danger/30' : 'border-white/10' },
            { label: 'Locked Accts', value: stats.lockedAccounts, icon: <Lock size={20} />,
              color: stats.lockedAccounts > 0 ? 'text-yellow-400' : 'text-gray-400',
              bg: stats.lockedAccounts > 0 ? 'bg-yellow-500/10' : 'bg-white/5',
              border: stats.lockedAccounts > 0 ? 'border-yellow-400/30' : 'border-white/10' },
          ].map((c, i) => (
            <div key={i} className={`glass-panel p-4 rounded-xl border ${c.border} flex flex-col justify-between`}>
              <div className="flex items-center justify-between mb-2">
                <div className={`w-8 h-8 rounded-lg ${c.bg} ${c.color} flex items-center justify-center`}>
                  {c.icon}
                </div>
              </div>
              <div>
                <p className="text-2xl font-black text-white">{c.value}</p>
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mt-1">{c.label}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="flex p-1 bg-black/40 rounded-xl border border-white/10 w-full sm:w-auto overflow-x-auto">
        {([
          { key: 'users', label: 'User Management', icon: <Users size={16} /> },
          { key: 'monitoring', label: 'Platform Health', icon: <Server size={16} /> },
          { key: 'logs', label: 'Global Audit Logs', icon: <Activity size={16} /> },
        ] as const).map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap flex-1 sm:flex-none justify-center ${
              tab === t.key ? 'bg-white/10 text-white shadow-[0_0_10px_rgba(255,255,255,0.05)]' : 'text-gray-500 hover:text-gray-300'
            }`}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {tab === 'users' && (
        <div className="space-y-4">
          
          {/* User Controls */}
          <div className="flex flex-col sm:flex-row justify-between gap-4 p-4 rounded-xl glass-panel">
            <div className="relative flex-1 max-w-md group">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-cyber-primary transition-colors" />
              <input 
                type="text" 
                placeholder="Search by name or email..." 
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-cyber-primary focus:ring-1 focus:ring-cyber-primary transition-all"
              />
            </div>
            
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Filter Role:</span>
              <select 
                value={roleFilter}
                onChange={e => setRoleFilter(e.target.value)}
                className="bg-black/40 border border-white/10 rounded-lg text-xs text-white p-2 font-bold focus:outline-none focus:border-cyber-primary"
              >
                <option value="ALL">All Roles</option>
                <option value="USER">User</option>
                <option value="MANAGER">Manager</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
          </div>

          <div className="glass-panel rounded-2xl overflow-hidden border border-white/5">
            <div className="overflow-x-auto">
              <table className="w-full text-left whitespace-nowrap">
                <thead className="bg-black/60 backdrop-blur-md border-b border-white/10">
                  <tr className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">
                    <th className="px-6 py-4">User</th>
                    <th className="px-6 py-4">Role Privileges</th>
                    <th className="px-6 py-4">Vault Size</th>
                    <th className="px-6 py-4">Security Score</th>
                    <th className="px-6 py-4">Account Status</th>
                    <th className="px-6 py-4">Last Login</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredUsers.length === 0 ? (
                    <tr><td colSpan={7} className="p-12 text-center text-gray-500 font-bold">No users match your search criteria.</td></tr>
                  ) : filteredUsers.map(user => (
                    <tr key={user.id} className="hover:bg-white/5 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyber-primary to-emerald-500 flex items-center justify-center text-black font-black text-xs shrink-0">
                            {(user.fullName || user.email).slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-200">{user.fullName || 'No Name'}</p>
                            <p className="text-xs text-gray-500">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <select value={user.role} onChange={e => handleRoleChange(user.id, e.target.value)}
                          className={`border rounded px-2 py-1 text-[10px] font-bold uppercase tracking-wider focus:outline-none ${
                            user.role === 'ADMIN' ? 'bg-cyber-danger/10 text-cyber-danger border-cyber-danger/30 focus:border-cyber-danger' :
                            user.role === 'MANAGER' ? 'bg-blue-500/10 text-blue-400 border-blue-400/30 focus:border-blue-400' :
                            'bg-black/50 text-gray-300 border-white/10 focus:border-white/30'
                          }`}>
                          <option value="USER">User</option>
                          <option value="MANAGER">Manager</option>
                          <option value="ADMIN">Admin</option>
                        </select>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-mono text-gray-300">{user._count?.vaultItems ?? 0}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className={`text-sm font-black ${
                            user.securityScore >= 80 ? 'text-cyber-primary' : user.securityScore >= 50 ? 'text-yellow-400' : 'text-cyber-danger'
                          }`}>{user.securityScore}</span>
                          <div className="w-16 h-1.5 bg-black/50 rounded-full overflow-hidden">
                            <div className={`h-full ${
                              user.securityScore >= 80 ? 'bg-cyber-primary' : user.securityScore >= 50 ? 'bg-yellow-400' : 'bg-cyber-danger'
                            }`} style={{ width: `${user.securityScore}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 text-[10px] px-2 py-1 rounded-md font-bold uppercase tracking-wider border ${
                          user.isLocked ? 'bg-red-500/10 text-cyber-danger border-cyber-danger/30' : 'bg-green-500/10 text-cyber-primary border-cyber-primary/30'
                        }`}>
                          {user.isLocked ? <Lock size={12} /> : <CheckCircle size={12} />}
                          {user.isLocked ? 'Locked' : 'Active'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-gray-500 font-mono">
                        {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleDateString() : 'Never'}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                          <button onClick={() => handleToggleLock(user.id)} title={user.isLocked ? 'Unlock User' : 'Lock User'}
                            className="p-2 rounded-lg hover:bg-white/10 text-gray-500 hover:text-white transition-colors">
                            {user.isLocked ? <Unlock size={16} /> : <Lock size={16} />}
                          </button>
                          <button onClick={() => handleDelete(user.id)} title="Delete User"
                            className="p-2 rounded-lg hover:bg-red-500/10 text-gray-500 hover:text-cyber-danger transition-colors">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'monitoring' && stats && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Server Health (Mock UI) */}
          <div className="glass-panel p-6 rounded-2xl flex flex-col">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6 flex items-center gap-2">
              <Server size={16} className="text-cyber-primary" /> Infrastructure Health
            </h3>
            
            <div className="space-y-6 flex-1">
              <div>
                <div className="flex justify-between text-xs font-bold text-gray-300 uppercase tracking-wider mb-2">
                  <span className="flex items-center gap-2"><Cpu size={14} /> CPU Usage</span>
                  <span>14%</span>
                </div>
                <div className="w-full h-2 bg-black/50 rounded-full overflow-hidden border border-white/5">
                  <div className="h-full bg-cyber-primary w-[14%]" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-gray-300 uppercase tracking-wider mb-2">
                  <span className="flex items-center gap-2"><Database size={14} /> Memory Allocation</span>
                  <span>42%</span>
                </div>
                <div className="w-full h-2 bg-black/50 rounded-full overflow-hidden border border-white/5">
                  <div className="h-full bg-blue-400 w-[42%]" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-gray-300 uppercase tracking-wider mb-2">
                  <span className="flex items-center gap-2"><HardDrive size={14} /> Storage</span>
                  <span>8%</span>
                </div>
                <div className="w-full h-2 bg-black/50 rounded-full overflow-hidden border border-white/5">
                  <div className="h-full bg-cyber-primary w-[8%]" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
                <div>
                  <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Uptime</p>
                  <p className="text-lg font-mono text-white mt-1">99.99%</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Active Sessions</p>
                  <p className="text-lg font-mono text-white mt-1">{(stats.recentLogins ?? []).filter((l:any)=>l.success).length + 1}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Login Activity */}
          <div className="glass-panel p-6 rounded-2xl flex flex-col">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6 flex items-center gap-2">
              <Activity size={16} className="text-cyber-secondary" /> Real-time Login Feed
            </h3>
            <div className="space-y-3 flex-1 overflow-y-auto max-h-[300px] pr-2">
              {(stats.recentLogins ?? []).length === 0 ? (
                <p className="text-gray-500 text-sm font-mono text-center mt-8">NO_RECENT_ACTIVITY</p>
              ) : (
                (stats.recentLogins ?? []).map((l: any, i: number) => (
                  <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl bg-black/20 border border-white/5 gap-2">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${l.success ? 'bg-cyber-primary shadow-[0_0_8px_#00D084]' : 'bg-cyber-danger shadow-[0_0_8px_#EF4444]'}`} />
                      <span className="text-sm font-medium text-gray-200">{l.user?.email || 'Unknown User'}</span>
                    </div>
                    <div className="flex items-center gap-4 text-[10px] font-mono text-gray-500 ml-5 sm:ml-0">
                      <span className="bg-white/5 px-2 py-1 rounded border border-white/5">{l.ipAddress || '—'}</span>
                      <span>{new Date(l.createdAt).toLocaleTimeString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'logs' && (
        <div className="glass-panel rounded-2xl overflow-hidden border border-white/5">
          <div className="overflow-x-auto">
            <table className="w-full text-left whitespace-nowrap">
              <thead className="bg-black/60 backdrop-blur-md border-b border-white/10">
                <tr className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">System Action</th>
                  <th className="px-6 py-4">Resource Target</th>
                  <th className="px-6 py-4 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {logs.length === 0 ? (
                  <tr><td colSpan={4} className="p-12 text-center text-gray-500 font-bold">No global logs found.</td></tr>
                ) : logs.map((log: any) => (
                  <tr key={log.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 text-sm font-bold text-gray-300">{log.user?.email || 'SYSTEM'}</td>
                    <td className="px-6 py-4">
                      <span className="text-[10px] px-2.5 py-1 rounded bg-white/5 border border-white/10 font-bold uppercase tracking-wider text-gray-400">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 font-mono bg-black/20 rounded mx-6 my-2 inline-block px-2">{log.resource || '—'}</td>
                    <td className="px-6 py-4 text-xs text-gray-500 font-mono text-right">
                      {new Date(log.createdAt).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'medium' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </motion.div>
  );
};

// Mock CheckCircle since it wasn't imported in original
const CheckCircle = ({ size, className }: { size: number; className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
    <polyline points="22 4 12 14.01 9 11.01"></polyline>
  </svg>
);
