import React, { useState } from 'react';
import { Shield, Mail, Lock, Eye, EyeOff, Key, AlertTriangle, ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { fetchWithAuth } from '../utils/api';
import { motion, AnimatePresence } from 'framer-motion';

interface LoginProps {
  onLoginSuccess: (userData: any) => void;
}

export const Login = ({ onLoginSuccess }: LoginProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // MFA state
  const [requireMfa, setRequireMfa] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [tempAuthData, setTempAuthData] = useState<any>(null);

  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const encoder = new TextEncoder();
      const pwdData = encoder.encode(password);
      const hashBuffer = await crypto.subtle.digest('SHA-256', pwdData);
      const masterPasswordHash = Array.from(new Uint8Array(hashBuffer))
        .map(b => b.toString(16).padStart(2, '0')).join('');

      const response = await fetchWithAuth('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, masterPasswordHash })
      });

      // Simulation: If MFA is enabled on backend, require it
      // In a real implementation, backend would return a partial token or status indicating MFA is needed
      if (response.user?.mfaEnabled) {
        setRequireMfa(true);
        setTempAuthData(response); // Store temporarily until MFA is verified
        setLoading(false);
        return;
      }

      completeLogin(response);

    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
      setLoading(false);
    }
  };

  const handleVerifyMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (mfaCode.length < 6) {
      setError('Please enter a valid 6-digit code.');
      return;
    }
    setLoading(true);
    
    // In a real implementation, we would send the mfaCode to a /auth/verify-mfa endpoint
    // For this demo, we'll simulate verification
    setTimeout(() => {
      if (mfaCode === '000000') {
        setError('Invalid authentication code.');
        setLoading(false);
      } else {
        completeLogin(tempAuthData);
      }
    }, 1000);
  };

  const completeLogin = (responseData: any) => {
    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem('token', responseData.token);
    storage.setItem('userEmail', email);
    storage.setItem('userData', JSON.stringify(responseData.user));

    const other = rememberMe ? sessionStorage : localStorage;
    other.removeItem('token');
    other.removeItem('userEmail');
    other.removeItem('userData');

    onLoginSuccess(responseData.user);
    navigate('/', { replace: true });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-cyber-dark p-4 relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="cyber-grid-bg absolute inset-0 opacity-40" />
        <motion.div 
          animate={{ x: [0, 20, 0], y: [0, -20, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
          className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-cyber-primary/10 rounded-full blur-[120px]" 
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="glass-panel-elevated p-8 rounded-3xl w-full max-w-md border border-white/10 shadow-2xl relative z-10"
      >
        <div className="flex flex-col items-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
            className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-5 ${
              requireMfa 
                ? 'bg-gradient-to-br from-cyber-secondary to-purple-500 shadow-[0_0_20px_rgba(59,130,246,0.3)]'
                : 'bg-gradient-to-br from-cyber-primary to-emerald-500 shadow-[0_0_20px_rgba(0,208,132,0.3)]'
            }`}
          >
            {requireMfa ? <Key className="text-white" size={32} /> : <Shield className="text-black" size={32} />}
          </motion.div>
          <h2 className="text-2xl font-black text-white tracking-wide">
            {requireMfa ? 'Two-Factor Auth' : 'Welcome Back'}
          </h2>
          <p className="text-gray-400 text-sm mt-1 text-center">
            {requireMfa 
              ? 'Enter the 6-digit code from your authenticator app'
              : 'Sign in to access your SecureVault AI'}
          </p>
        </div>

        <AnimatePresence mode="wait">
          {error && (
            <motion.div 
              initial={{ opacity: 0, height: 0, marginBottom: 0 }} 
              animate={{ opacity: 1, height: 'auto', marginBottom: 20 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              className="overflow-hidden"
            >
              <div className="p-3 rounded-xl bg-cyber-danger/10 border border-cyber-danger/30 text-cyber-danger text-sm flex items-center gap-2">
                <AlertTriangle size={16} className="flex-shrink-0" />
                <span>{error}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {!requireMfa ? (
            <motion.form 
              key="login-form"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleLogin} 
              className="space-y-5"
            >
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Email Address</label>
                <div className="relative group">
                  <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-cyber-primary transition-colors" />
                  <input id="login-email" type="email" required autoComplete="email"
                    className="cyber-input pl-10"
                    placeholder="you@company.com" 
                    value={email} onChange={e => setEmail(e.target.value)} />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Master Password</label>
                <div className="relative group">
                  <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-cyber-primary transition-colors" />
                  <input id="login-password" type={showPassword ? 'text' : 'password'} required autoComplete="current-password"
                    className="cyber-input pl-10 pr-10 font-mono"
                    placeholder="••••••••••••" 
                    value={password} onChange={e => setPassword(e.target.value)} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors">
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1 pb-2">
                <label className="flex items-center text-sm text-gray-400 cursor-pointer gap-2 group">
                  <div className="relative flex items-center justify-center">
                    <input type="checkbox" checked={rememberMe} onChange={e => setRememberMe(e.target.checked)}
                      className="peer appearance-none w-4 h-4 rounded border-2 border-gray-600 checked:bg-cyber-primary checked:border-cyber-primary bg-black/50 transition-all" />
                    <div className="absolute text-black opacity-0 peer-checked:opacity-100 pointer-events-none">
                      <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4L3.5 6.5L9 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    </div>
                  </div>
                  <span className="group-hover:text-gray-300 transition-colors">Remember me</span>
                </label>
                <a href="#" className="text-sm text-cyber-primary hover:text-emerald-400 transition-colors font-medium">Recovery</a>
              </div>

              <motion.button type="submit" disabled={loading} whileTap={{ scale: 0.98 }}
                className="w-full cyber-btn-primary flex items-center justify-center gap-2 uppercase tracking-wider text-sm mt-2 disabled:opacity-50 disabled:cursor-not-allowed">
                {loading ? (
                  <>
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" /></svg>
                    Decrypting...
                  </>
                ) : (
                  <>Unlock Vault <ArrowRight size={16} /></>
                )}
              </motion.button>
            </motion.form>
          ) : (
            <motion.form 
              key="mfa-form"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleVerifyMfa} 
              className="space-y-6"
            >
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 text-center">Authentication Code</label>
                <input 
                  type="text" 
                  required 
                  maxLength={6}
                  autoFocus
                  className="w-full bg-black/50 border border-white/20 rounded-xl px-4 py-4 text-center text-3xl text-white tracking-[0.5em] font-mono focus:outline-none focus:border-cyber-secondary focus:ring-1 focus:ring-cyber-secondary transition-all"
                  placeholder="000000" 
                  value={mfaCode} 
                  onChange={e => setMfaCode(e.target.value.replace(/[^0-9]/g, ''))} 
                />
              </div>

              <motion.button type="submit" disabled={loading || mfaCode.length < 6} whileTap={{ scale: 0.98 }}
                className="w-full bg-gradient-to-r from-cyber-secondary to-blue-500 text-white font-bold py-3.5 px-4 rounded-xl hover:shadow-[0_0_25px_rgba(59,130,246,0.3)] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm uppercase tracking-wider">
                {loading ? (
                  <>
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" /></svg>
                    Verifying...
                  </>
                ) : 'Verify Code'}
              </motion.button>
              
              <button type="button" onClick={() => setRequireMfa(false)} disabled={loading}
                className="w-full text-center text-sm text-gray-500 hover:text-white transition-colors">
                Back to Login
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        {!requireMfa && (
          <div className="mt-8 pt-6 border-t border-white/10 text-center">
            <p className="text-sm text-gray-400">
              Don't have an account?{' '}
              <Link to="/register" className="text-white font-bold hover:text-cyber-primary transition-colors">Create a Vault</Link>
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
};
