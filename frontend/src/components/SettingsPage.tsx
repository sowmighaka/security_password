import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Moon, Sun, Shield, Bell, Lock, Monitor, Save, ToggleLeft, ToggleRight, Smartphone, Mail, Globe, Zap, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import { fetchWithAuth } from '../utils/api';

interface SettingsProps {
  onThemeChange?: (theme: string) => void;
}

export const SettingsPage = ({ onThemeChange }: SettingsProps) => {
  const [theme, setTheme] = useState('dark');
  const [mfaEnabled, setMfaEnabled] = useState(false);
  const [autoLock, setAutoLock] = useState(true);
  const [autoLockTimeout, setAutoLockTimeout] = useState('5');
  const [notifications, setNotifications] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [clipboardClear, setClipboardClear] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchWithAuth('/profile').then(data => {
      setTheme(data.theme || 'dark');
      setMfaEnabled(data.mfaEnabled || false);
    }).catch(console.error);
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await fetchWithAuth('/profile/settings', {
        method: 'PUT',
        body: JSON.stringify({ theme, mfaEnabled })
      });
      onThemeChange?.(theme);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  const Toggle = ({ enabled, onToggle, label, desc, icon, iconColor }: {
    enabled: boolean; onToggle: () => void; label: string; desc: string; icon: React.ReactNode; iconColor?: string;
  }) => (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl bg-black/20 border border-white/5 hover:border-white/10 transition-colors gap-4">
      <div className="flex items-start gap-4">
        <div className={`w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 ${iconColor || 'text-gray-400'}`}>
          {icon}
        </div>
        <div>
          <p className="text-sm font-bold text-gray-200">{label}</p>
          <p className="text-[10px] text-gray-500 font-medium uppercase tracking-widest mt-1 leading-relaxed">{desc}</p>
        </div>
      </div>
      <button onClick={onToggle} className="transition-colors sm:self-center self-end">
        {enabled
          ? <ToggleRight size={36} className="text-cyber-primary drop-shadow-[0_0_8px_rgba(0,208,132,0.5)]" />
          : <ToggleLeft size={36} className="text-gray-600" />
        }
      </button>
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-4 md:p-8 max-w-4xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
            <SettingsIcon className="text-cyber-primary" size={28} />
            Preferences
          </h2>
          <p className="text-gray-400 mt-1 text-sm">Customize your vault experience and security settings.</p>
        </div>
        <motion.button 
          whileTap={{ scale: 0.97 }} 
          onClick={handleSave} 
          disabled={saving}
          className="hidden md:flex items-center gap-2 bg-gradient-to-r from-cyber-primary to-emerald-500 text-black font-bold py-2.5 px-6 rounded-xl disabled:opacity-50 hover:shadow-[0_0_15px_rgba(0,208,132,0.3)] transition-all uppercase tracking-wider text-sm"
        >
          <Save size={16} /> {saved ? 'Saved ✓' : saving ? 'Saving...' : 'Apply Changes'}
        </motion.button>
      </div>

      <div className="space-y-6">
        
        {/* Appearance */}
        <div className="glass-panel p-6 rounded-2xl">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2 mb-5">
            <Monitor size={14} className="text-cyber-secondary" /> Appearance & Theme
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { value: 'dark', label: 'Cyber Dark', icon: <Moon size={24} />, desc: 'High-contrast neon UI' },
              { value: 'light', label: 'Clean Light', icon: <Sun size={24} />, desc: 'Bright & minimalist' },
            ].map(t => (
              <button key={t.value} onClick={() => setTheme(t.value)}
                className={`p-5 rounded-2xl border text-left transition-all flex items-center gap-4 group ${
                  theme === t.value
                    ? 'border-cyber-primary/40 bg-cyber-primary/5 shadow-[0_0_20px_rgba(0,208,132,0.1)]'
                    : 'border-white/5 bg-black/20 hover:border-white/20'
                }`}>
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
                  theme === t.value ? 'bg-cyber-primary/20 text-cyber-primary shadow-inner' : 'bg-white/5 text-gray-500'
                }`}>{t.icon}</div>
                <div>
                  <p className={`font-bold ${theme === t.value ? 'text-white' : 'text-gray-300'}`}>{t.label}</p>
                  <p className="text-[10px] text-gray-500 font-medium uppercase tracking-widest mt-1">{t.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Security Settings */}
        <div className="glass-panel p-6 rounded-2xl">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2 mb-5">
            <Shield size={14} className="text-cyber-primary" /> Security Policies
          </h3>
          <div className="space-y-4">
            <Toggle enabled={mfaEnabled} onToggle={() => setMfaEnabled(!mfaEnabled)}
              label="Two-Factor Authentication (2FA)" desc="Require an authenticator code when logging in" 
              icon={<Shield size={18} />} iconColor={mfaEnabled ? 'text-cyber-primary' : undefined} />
              
            <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl bg-black/20 border border-white/5 gap-4">
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 ${autoLock ? 'text-yellow-400' : 'text-gray-400'}`}>
                  <Lock size={18} />
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-200">Auto-Lock Vault</p>
                  <p className="text-[10px] text-gray-500 font-medium uppercase tracking-widest mt-1 leading-relaxed">Lock the vault automatically after a period of inactivity</p>
                </div>
              </div>
              <div className="flex items-center gap-3 sm:self-center self-end">
                <select 
                  value={autoLockTimeout} 
                  onChange={e => setAutoLockTimeout(e.target.value)}
                  disabled={!autoLock}
                  className="bg-black/40 border border-white/10 rounded-lg text-xs text-white p-2 outline-none focus:border-cyber-primary disabled:opacity-50"
                >
                  <option value="1">1 minute</option>
                  <option value="5">5 minutes</option>
                  <option value="15">15 minutes</option>
                  <option value="30">30 minutes</option>
                </select>
                <button onClick={() => setAutoLock(!autoLock)} className="transition-colors">
                  {autoLock
                    ? <ToggleRight size={36} className="text-cyber-primary drop-shadow-[0_0_8px_rgba(0,208,132,0.5)]" />
                    : <ToggleLeft size={36} className="text-gray-600" />
                  }
                </button>
              </div>
            </div>

            <Toggle enabled={clipboardClear} onToggle={() => setClipboardClear(!clipboardClear)}
              label="Clear Clipboard" desc="Automatically clear copied passwords after 30 seconds" 
              icon={<Zap size={18} />} />
          </div>
        </div>

        {/* Notifications */}
        <div className="glass-panel p-6 rounded-2xl">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2 mb-5">
            <Bell size={14} className="text-blue-400" /> Notifications & Alerts
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Toggle enabled={notifications} onToggle={() => setNotifications(!notifications)}
              label="In-App Security Alerts" desc="Show alerts for compromised passwords" 
              icon={<Globe size={18} />} />
            <Toggle enabled={emailAlerts} onToggle={() => setEmailAlerts(!emailAlerts)}
              label="Email Notifications" desc="Receive login alerts to your inbox" 
              icon={<Mail size={18} />} />
          </div>
        </div>

        {/* Mobile Save Button */}
        <motion.button 
          whileTap={{ scale: 0.97 }} 
          onClick={handleSave} 
          disabled={saving}
          className="md:hidden w-full flex items-center justify-center gap-2 bg-gradient-to-r from-cyber-primary to-emerald-500 text-black font-bold py-3 px-6 rounded-xl disabled:opacity-50 shadow-[0_0_15px_rgba(0,208,132,0.2)] transition-all uppercase tracking-wider text-sm"
        >
          <Save size={16} /> {saved ? 'Saved ✓' : saving ? 'Saving...' : 'Apply Changes'}
        </motion.button>
      </div>
    </motion.div>
  );
};
