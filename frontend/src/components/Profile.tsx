import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, Shield, Clock, Key, Save, Camera, Lock, CheckCircle, AlertTriangle, Download, QrCode, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { fetchWithAuth } from '../utils/api';

const STRENGTHS = [
  { label: 'Weak', color: 'bg-cyber-danger', min: 0 },
  { label: 'Fair', color: 'bg-yellow-400', min: 30 },
  { label: 'Good', color: 'bg-blue-400', min: 55 },
  { label: 'Strong', color: 'bg-cyber-primary', min: 75 },
];

const scorePassword = (pwd: string): number => {
  let score = 0;
  if (!pwd) return 0;
  if (pwd.length >= 8) score += 20;
  if (pwd.length >= 12) score += 15;
  if (/[a-z]/.test(pwd)) score += 10;
  if (/[A-Z]/.test(pwd)) score += 15;
  if (/[0-9]/.test(pwd)) score += 15;
  if (/[^a-zA-Z0-9]/.test(pwd)) score += 20;
  return Math.min(score, 100);
};

export const Profile = () => {
  const [profile, setProfile] = useState<any>(null);
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [mobile, setMobile] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdError, setPwdError] = useState('');
  const [pwdSuccess, setPwdSuccess] = useState('');
  const [changingPwd, setChangingPwd] = useState(false);

  // MFA State
  const [mfaSetupOpen, setMfaSetupOpen] = useState(false);
  const [mfaCode, setMfaCode] = useState('');

  useEffect(() => {
    fetchWithAuth('/profile').then(data => {
      setProfile(data);
      setFullName(data.fullName || '');
      setUsername(data.username || '');
      setMobile(data.mobileNumber || '');
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await fetchWithAuth('/profile', {
        method: 'PUT',
        body: JSON.stringify({ fullName, username, mobileNumber: mobile })
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setPwdError("New passwords don't match");
      return;
    }
    if (scorePassword(newPassword) < 55) {
      setPwdError("Please use a stronger password");
      return;
    }
    
    setChangingPwd(true);
    setPwdError('');
    try {
      // API call to change password would go here
      // await fetchWithAuth('/auth/change-password', { method: 'POST', body: JSON.stringify({ currentPassword, newPassword }) });
      await new Promise(resolve => setTimeout(resolve, 1000)); // Mock delay
      setPwdSuccess('Password changed successfully.');
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
      setTimeout(() => setPwdSuccess(''), 3000);
    } catch (err: any) {
      setPwdError(err.message || 'Failed to change password');
    } finally {
      setChangingPwd(false);
    }
  };

  const handleMfaSetup = () => {
    // Mock MFA setup success
    setProfile({ ...profile, mfaEnabled: true });
    setMfaSetupOpen(false);
  };

  const handleExportData = () => {
    // Mock export
    alert("Exporting your vault data to an encrypted ZIP file...");
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center h-96">
        <div className="flex flex-col items-center gap-4">
          <svg className="animate-spin h-8 w-8 text-cyber-primary" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
          </svg>
          <p className="text-gray-400 font-mono tracking-widest text-sm">LOADING_PROFILE...</p>
        </div>
      </div>
    );
  }

  const initials = (fullName || profile?.email || '?').slice(0, 2).toUpperCase();
  const pwdScore = scorePassword(newPassword);
  const strength = [...STRENGTHS].reverse().find(s => pwdScore >= s.min) ?? STRENGTHS[0];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
      
      {/* Header */}
      <div>
        <h2 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
          <User className="text-cyber-primary" size={28} />
          User Profile
        </h2>
        <p className="text-gray-400 mt-1 text-sm">Manage your personal information, security settings, and data.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Avatar & Quick Info */}
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-2xl flex flex-col items-center text-center">
            <div className="relative mb-4">
              <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-cyber-primary to-emerald-500 flex items-center justify-center text-3xl font-black text-black shadow-[0_0_20px_rgba(0,208,132,0.3)]">
                {initials}
              </div>
              <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-black border border-white/20 flex items-center justify-center hover:bg-white/10 transition-colors shadow-lg">
                <Camera size={14} className="text-gray-300" />
              </button>
            </div>
            
            <h3 className="text-xl font-bold text-white">{fullName || profile?.email}</h3>
            <p className="text-gray-400 text-sm mb-4">{profile?.email}</p>
            
            <div className="flex flex-wrap justify-center gap-2 mb-6">
              <span className="text-[10px] px-2.5 py-1 rounded font-bold uppercase tracking-wider bg-cyber-primary/10 text-cyber-primary border border-cyber-primary/30">
                {profile?.role}
              </span>
              {profile?.mfaEnabled && (
                <span className="text-[10px] px-2.5 py-1 rounded font-bold uppercase tracking-wider bg-green-500/10 text-green-400 border border-green-500/30 flex items-center gap-1">
                  <Shield size={10} /> MFA Active
                </span>
              )}
            </div>

            <div className="w-full grid grid-cols-2 gap-4 border-t border-white/10 pt-4">
              <div className="text-center">
                <p className="text-2xl font-black text-cyber-primary">{profile?.securityScore ?? 100}</p>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-1">Health Score</p>
              </div>
              <div className="text-center border-l border-white/10">
                <p className="text-2xl font-black text-white">{profile?._count?.vaultItems ?? 0}</p>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-1">Vault Items</p>
              </div>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-2xl bg-gradient-to-br from-black/60 to-black/30">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Account Metadata</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-gray-500">Account Created</span>
                <span className="text-gray-300 font-mono text-xs">{new Date(profile?.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-gray-500">Last Login</span>
                <span className="text-gray-300 font-mono text-xs">{profile?.lastLoginAt ? new Date(profile.lastLoginAt).toLocaleString() : 'N/A'}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-500">Data Location</span>
                <span className="text-gray-300 font-mono text-xs text-cyber-secondary">US-East-1 (Encrypted)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Settings */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Edit Form */}
          <div className="glass-panel p-6 rounded-2xl">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-5">
              <User size={18} className="text-cyber-primary" /> Personal Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Full Name</label>
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input type="text" value={fullName} onChange={e => setFullName(e.target.value)}
                    className="cyber-input pl-10" placeholder="Your name" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Username</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 text-sm font-bold">@</span>
                  <input type="text" value={username} onChange={e => setUsername(e.target.value)}
                    className="cyber-input pl-10" placeholder="username" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Email (read-only)</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input type="email" value={profile?.email || ''} readOnly
                    className="cyber-input pl-10 bg-black/60 text-gray-500 cursor-not-allowed border-dashed" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Mobile Number</label>
                <div className="relative">
                  <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input type="tel" value={mobile} onChange={e => setMobile(e.target.value)}
                    className="cyber-input pl-10" placeholder="+1 (555) 000-0000" />
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <motion.button whileTap={{ scale: 0.97 }} onClick={handleSave} disabled={saving}
                className="flex items-center gap-2 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold py-2.5 px-6 rounded-xl disabled:opacity-50 transition-all uppercase tracking-wider text-sm">
                <Save size={16} className={saved ? 'text-cyber-primary' : ''} /> {saved ? 'Saved Successfully' : saving ? 'Saving...' : 'Update Profile'}
              </motion.button>
            </div>
          </div>

          {/* Security & Authentication */}
          <div className="glass-panel p-6 rounded-2xl">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-5">
              <Lock size={18} className="text-cyber-secondary" /> Authentication & Security
            </h3>

            <div className="space-y-6">
              {/* Change Password */}
              <div className="border border-white/5 bg-black/20 rounded-xl p-5">
                <h4 className="text-sm font-bold text-gray-200 mb-4">Change Master Password</h4>
                
                {pwdError && <div className="mb-4 p-3 rounded-xl bg-cyber-danger/10 border border-cyber-danger/30 text-cyber-danger text-xs flex items-center gap-2"><AlertTriangle size={14} /> {pwdError}</div>}
                {pwdSuccess && <div className="mb-4 p-3 rounded-xl bg-cyber-primary/10 border border-cyber-primary/30 text-cyber-primary text-xs flex items-center gap-2"><CheckCircle size={14} /> {pwdSuccess}</div>}
                
                <form onSubmit={handleChangePassword} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Current Password</label>
                      <input type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} required
                        className="cyber-input font-mono" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">New Password</label>
                      <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required
                        className="cyber-input font-mono" />
                      {newPassword && (
                        <div className="mt-2 flex gap-1">
                          {[25, 50, 75, 100].map((t, i) => (
                            <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${pwdScore >= t ? strength.color : 'bg-white/10'}`} />
                          ))}
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Confirm New Password</label>
                      <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required
                        className="cyber-input font-mono" />
                    </div>
                  </div>
                  <div className="flex justify-end pt-2">
                    <button type="submit" disabled={changingPwd || !currentPassword || !newPassword || !confirmPassword}
                      className="flex items-center gap-2 bg-gradient-to-r from-cyber-secondary to-blue-500 text-black font-bold py-2 px-5 rounded-lg disabled:opacity-50 hover:shadow-[0_0_15px_rgba(0,208,132,0.2)] transition-all text-xs uppercase tracking-wider">
                      {changingPwd ? 'Updating...' : 'Change Password'}
                    </button>
                  </div>
                </form>
              </div>

              {/* MFA */}
              <div className="border border-white/5 bg-black/20 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h4 className="text-sm font-bold text-gray-200 flex items-center gap-2">
                    <Shield size={16} className="text-cyber-primary" /> Two-Factor Authentication (2FA)
                  </h4>
                  <p className="text-xs text-gray-500 mt-1 max-w-md leading-relaxed">
                    Add an extra layer of security to your vault. Require a time-based code from your authenticator app when logging in.
                  </p>
                </div>
                
                {profile?.mfaEnabled ? (
                  <button className="shrink-0 px-4 py-2 border border-cyber-danger text-cyber-danger rounded-lg text-xs font-bold hover:bg-cyber-danger/10 transition-colors uppercase tracking-wider">
                    Disable 2FA
                  </button>
                ) : (
                  <button onClick={() => setMfaSetupOpen(true)} className="shrink-0 px-4 py-2 bg-cyber-primary/10 border border-cyber-primary/30 text-cyber-primary rounded-lg text-xs font-bold hover:bg-cyber-primary/20 transition-colors uppercase tracking-wider">
                    Set up 2FA
                  </button>
                )}
              </div>

              {/* Mock MFA Setup UI */}
              {mfaSetupOpen && !profile?.mfaEnabled && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="border border-cyber-primary/30 bg-cyber-primary/5 rounded-xl p-5">
                  <div className="flex flex-col md:flex-row gap-6 items-center">
                    <div className="w-32 h-32 bg-white rounded-xl p-2 flex items-center justify-center shrink-0">
                      <QrCode size={112} className="text-black" />
                    </div>
                    <div className="flex-1 space-y-4">
                      <div>
                        <p className="text-sm font-bold text-white mb-1">1. Scan QR Code</p>
                        <p className="text-xs text-gray-400">Scan this code with Google Authenticator or Authy.</p>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white mb-2">2. Enter Code</p>
                        <div className="flex gap-2">
                          <input type="text" placeholder="000000" maxLength={6} value={mfaCode} onChange={e => setMfaCode(e.target.value)}
                            className="cyber-input w-32 font-mono text-center tracking-widest text-lg" />
                          <button onClick={handleMfaSetup} disabled={mfaCode.length !== 6}
                            className="bg-cyber-primary text-black font-bold px-4 rounded-lg hover:bg-emerald-400 disabled:opacity-50 text-sm">
                            Verify
                          </button>
                          <button onClick={() => setMfaSetupOpen(false)} className="text-gray-500 hover:text-white px-2">Cancel</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Export Data */}
              <div className="border border-white/5 bg-black/20 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h4 className="text-sm font-bold text-gray-200">Export Vault Data</h4>
                  <p className="text-xs text-gray-500 mt-1 max-w-md leading-relaxed">
                    Download an encrypted ZIP file containing all your passwords, secure notes, and metadata in JSON format.
                  </p>
                </div>
                <button onClick={handleExportData} className="shrink-0 flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 text-white rounded-lg text-xs font-bold hover:bg-white/10 transition-colors uppercase tracking-wider">
                  <Download size={14} /> Export Data
                </button>
              </div>

            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
