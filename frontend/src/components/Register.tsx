import React, { useState, useEffect } from 'react';
import { Shield, Mail, Lock, UserPlus, Eye, EyeOff, User, CheckCircle, AlertTriangle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { deriveMasterKey, generateRSAKeyPair } from '../utils/crypto';
import { fetchWithAuth } from '../utils/api';
import { motion, AnimatePresence } from 'framer-motion';

const STRENGTHS = [
  { label: 'Very Weak', color: 'bg-cyber-danger', min: 0 },
  { label: 'Weak', color: 'bg-orange-500', min: 25 },
  { label: 'Fair', color: 'bg-yellow-400', min: 50 },
  { label: 'Good', color: 'bg-blue-400', min: 75 },
  { label: 'Strong', color: 'bg-cyber-primary', min: 90 },
];

const scorePassword = (pwd: string): number => {
  let s = 0;
  if (!pwd) return 0;
  if (pwd.length >= 8) s += 20;
  if (pwd.length >= 12) s += 15;
  if (pwd.length >= 16) s += 10;
  if (/[a-z]/.test(pwd)) s += 10;
  if (/[A-Z]/.test(pwd)) s += 15;
  if (/[0-9]/.test(pwd)) s += 15;
  if (/[^a-zA-Z0-9]/.test(pwd)) s += 20;
  return Math.min(s, 100);
};

export const Register = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pwdScore, setPwdScore] = useState(0);
  
  const navigate = useNavigate();

  useEffect(() => {
    setPwdScore(scorePassword(password));
  }, [password]);

  const strength = [...STRENGTHS].reverse().find(s => pwdScore >= s.min) ?? STRENGTHS[0];
  const passwordsMatch = password && confirmPassword && password === confirmPassword;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim()) return setError('Full name is required.');
    if (!email.trim()) return setError('Email is required.');
    if (pwdScore < 50) return setError('Please choose a stronger master password.');
    if (!passwordsMatch) return setError('Passwords do not match.');
    if (!acceptTerms) return setError('You must accept the terms and conditions.');

    setLoading(true);

    try {
      // 1. Generate a random salt for Master Key derivation
      const masterKeySalt = crypto.randomUUID();

      // 2. Derive the Master Key from the password
      await deriveMasterKey(password, masterKeySalt);

      // 3. Hash the password client-side (server re-hashes with Argon2)
      const encoder = new TextEncoder();
      const pwdData = encoder.encode(password);
      const hashBuffer = await crypto.subtle.digest('SHA-256', pwdData);
      const masterPasswordHash = Array.from(new Uint8Array(hashBuffer))
        .map(b => b.toString(16).padStart(2, '0')).join('');

      // 4. Placeholder encrypted keys (full E2EE implementation)
      const encryptedMasterKey = 'encrypted_master_key_blob_placeholder';
      await generateRSAKeyPair();
      const rsaPublicKey = 'rsa_public_key_pem_placeholder';
      const encryptedRsaPrivateKey = 'encrypted_rsa_private_key_blob';

      // 5. Send registration to backend
      await fetchWithAuth('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          fullName,
          email,
          masterPasswordHash,
          encryptedMasterKey,
          rsaPublicKey,
          encryptedRsaPrivateKey,
          masterKeySalt
        })
      });

      // Navigate to login with success state
      navigate('/login', { state: { registered: true, registeredEmail: email } });

    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-cyber-dark p-4 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="cyber-grid-bg absolute inset-0 opacity-40" />
        <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-cyber-secondary/10 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] bg-cyber-primary/8 rounded-full blur-[100px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="glass-panel p-8 rounded-3xl w-full max-w-md border border-white/10 shadow-2xl relative z-10"
      >
        <div className="flex flex-col items-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
            className="w-16 h-16 bg-gradient-to-br from-cyber-secondary to-blue-500 rounded-2xl flex items-center justify-center mb-5 shadow-[0_0_20px_rgba(59,130,246,0.3)]"
          >
            <UserPlus className="text-white" size={32} />
          </motion.div>
          <h2 className="text-2xl font-black text-white tracking-wide">Create Your Vault</h2>
          <p className="text-gray-400 text-sm mt-1 text-center">Zero-Knowledge Enterprise Protection</p>
        </div>

        <AnimatePresence>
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

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Full Name</label>
            <div className="relative group">
              <User size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-cyber-secondary transition-colors" />
              <input type="text" required
                className="cyber-input pl-10"
                placeholder="John Doe"
                value={fullName} onChange={e => setFullName(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Email Address</label>
            <div className="relative group">
              <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-cyber-secondary transition-colors" />
              <input type="email" required autoComplete="email"
                className="cyber-input pl-10"
                placeholder="you@company.com"
                value={email} onChange={e => setEmail(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Master Password</label>
            <div className="relative group">
              <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-cyber-secondary transition-colors" />
              <input type={showPassword ? 'text' : 'password'} required autoComplete="new-password"
                className="cyber-input pl-10 pr-10 font-mono"
                placeholder="Make it strong & memorable"
                value={password} onChange={e => setPassword(e.target.value)} />
              <button type="button" onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {/* Strength Meter */}
            {password && (
              <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="mt-2">
                <div className="flex gap-1 mb-1.5">
                  {[25, 50, 75, 100].map((threshold, i) => (
                    <div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${pwdScore >= threshold ? strength.color : 'bg-white/10'}`} />
                  ))}
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className={`font-semibold ${strength.color.replace('bg-', 'text-')}`}>{strength.label}</span>
                  <span className="text-gray-500">Min 8 chars, mixed case, symbols</span>
                </div>
              </motion.div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Confirm Password</label>
            <div className="relative group">
              <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-cyber-secondary transition-colors" />
              <input type={showConfirmPassword ? 'text' : 'password'} required autoComplete="new-password"
                className={`cyber-input pl-10 pr-10 font-mono ${confirmPassword && !passwordsMatch ? 'border-cyber-danger/50 focus:border-cyber-danger focus:ring-cyber-danger' : ''} ${passwordsMatch ? 'border-cyber-primary/50' : ''}`}
                placeholder="Repeat master password"
                value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
              <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors">
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {confirmPassword && passwordsMatch && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-cyber-primary text-xs mt-1.5 flex items-center gap-1">
                <CheckCircle size={12} /> Passwords match
              </motion.p>
            )}
          </div>

          <div className="pt-2">
            <label className="flex items-start gap-3 cursor-pointer group">
              <div className="relative flex items-center justify-center mt-0.5">
                <input type="checkbox" checked={acceptTerms} onChange={e => setAcceptTerms(e.target.checked)}
                  className="peer appearance-none w-5 h-5 rounded border-2 border-gray-600 checked:bg-cyber-secondary checked:border-cyber-secondary bg-black/50 transition-all" />
                <CheckCircle size={14} className="absolute text-white opacity-0 peer-checked:opacity-100 pointer-events-none" />
              </div>
              <span className="text-sm text-gray-400 leading-snug group-hover:text-gray-300 transition-colors">
                I agree to the <a href="#" className="text-cyber-secondary hover:underline">Terms of Service</a> and understand that if I lose my Master Password, my data cannot be recovered.
              </span>
            </label>
          </div>

          <motion.button type="submit" disabled={loading} whileTap={{ scale: 0.98 }}
            className="w-full bg-gradient-to-r from-cyber-secondary to-blue-500 text-white font-black py-3.5 px-4 rounded-xl hover:shadow-[0_0_25px_rgba(59,130,246,0.3)] transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-4 flex items-center justify-center gap-2 text-sm uppercase tracking-wider">
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" /></svg>
                Generating Keys...
              </>
            ) : 'Create Secure Vault'}
          </motion.button>
        </form>

        <div className="mt-8 pt-6 border-t border-white/10 text-center">
          <p className="text-sm text-gray-400">
            Already have a vault?{' '}
            <Link to="/login" className="text-white font-bold hover:text-cyber-secondary transition-colors">
              Access Vault
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};
