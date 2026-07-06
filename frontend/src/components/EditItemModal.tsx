import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Lock, User, Globe, FileText, Key, CreditCard, RefreshCw, Eye, EyeOff, Check, Tag, Calendar, Folder, Edit2, Copy } from 'lucide-react';
import { fetchWithAuth } from '../utils/api';

type ItemType = 'LOGIN' | 'NOTE' | 'CARD' | 'API_KEY';

interface EditItemModalProps {
  isOpen: boolean;
  item: any;
  onClose: () => void;
  onSuccess: () => void;
}

const TYPE_OPTIONS: { value: ItemType; label: string; icon: React.ReactNode; color: string }[] = [
  { value: 'LOGIN',   label: 'Login',    icon: <User size={18} />,     color: 'text-cyber-primary border-cyber-primary bg-cyber-primary/10' },
  { value: 'NOTE',    label: 'Note',     icon: <FileText size={18} />, color: 'text-yellow-400 border-yellow-400 bg-yellow-400/10' },
  { value: 'CARD',    label: 'Card',     icon: <CreditCard size={18}/>, color: 'text-purple-400 border-purple-400 bg-purple-400/10' },
  { value: 'API_KEY', label: 'API Key',  icon: <Key size={18} />,      color: 'text-cyber-secondary border-cyber-secondary bg-cyber-secondary/10' },
];

const STRENGTHS = [
  { label: 'Weak',   color: 'bg-cyber-danger',  min: 0  },
  { label: 'Fair',   color: 'bg-yellow-400',    min: 30 },
  { label: 'Good',   color: 'bg-blue-400',      min: 55 },
  { label: 'Strong', color: 'bg-cyber-primary', min: 75 },
];

const scorePassword = (pwd: string): number => {
  let score = 0;
  if (!pwd) return 0;
  if (pwd.length >= 8)  score += 20;
  if (pwd.length >= 12) score += 15;
  if (pwd.length >= 16) score += 10;
  if (/[a-z]/.test(pwd)) score += 10;
  if (/[A-Z]/.test(pwd)) score += 15;
  if (/[0-9]/.test(pwd)) score += 15;
  if (/[^a-zA-Z0-9]/.test(pwd)) score += 20;
  return Math.min(score, 100);
};

const getStrengthLabel = (score: number) => {
  if (score >= 75) return 'STRONG';
  if (score >= 55) return 'GOOD';
  if (score >= 30) return 'FAIR';
  return 'WEAK';
};

const generatePassword = (length = 16): string => {
  const lower = 'abcdefghijklmnopqrstuvwxyz';
  const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const digits = '0123456789';
  const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';
  const all = lower + upper + digits + symbols;
  let pwd = [
    lower[Math.floor(Math.random() * lower.length)],
    upper[Math.floor(Math.random() * upper.length)],
    digits[Math.floor(Math.random() * digits.length)],
    symbols[Math.floor(Math.random() * symbols.length)],
  ];
  for (let i = 4; i < length; i++) {
    pwd.push(all[Math.floor(Math.random() * all.length)]);
  }
  return pwd.sort(() => Math.random() - 0.5).join('');
};

export const EditItemModal = ({ isOpen, item, onClose, onSuccess }: EditItemModalProps) => {
  const [type, setType] = useState<ItemType>('LOGIN');
  const [title, setTitle] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [url, setUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [tags, setTags] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);

  useEffect(() => {
    if (isOpen) {
      fetchWithAuth('/vault/categories').then(data => setCategories(data)).catch(console.error);
    }
  }, [isOpen]);

  useEffect(() => {
    if (item && isOpen) {
      setType(item.type as ItemType || 'LOGIN');
      setTitle(item.titleEncrypted || '');
      setUsername(item.usernameEncrypted || '');
      setPassword(item.passwordEncrypted || '');
      setUrl(item.url || '');
      setNotes(item.notesEncrypted || '');
      setCategoryId(item.categoryId || '');
      setTags(item.tags || '');
      setExpiryDate(item.expiryDate ? item.expiryDate.split('T')[0] : '');
      setError('');
    }
  }, [item, isOpen]);

  const pwdScore = scorePassword(password);
  const strength = [...STRENGTHS].reverse().find(s => pwdScore >= s.min) ?? STRENGTHS[0];

  const handleGenerate = () => {
    setPassword(generatePassword(18));
    setShowPwd(true);
  };

  const handleCopyPassword = () => {
    navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { setError('Title is required.'); return; }
    setError('');
    setLoading(true);
    try {
      await fetchWithAuth(`/vault/items/${item.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          type,
          titleEncrypted: title.trim(),
          usernameEncrypted: username.trim() || undefined,
          passwordEncrypted: password || undefined,
          notesEncrypted: notes.trim() || undefined,
          url: url.trim() || undefined,
          categoryId: categoryId || undefined,
          tags: tags.trim() || undefined,
          expiryDate: expiryDate || undefined,
          passwordStrength: password ? getStrengthLabel(pwdScore) : undefined,
        }),
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to update item.');
    } finally {
      setLoading(false);
    }
  };

  if (!item) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            key="modal"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              className="glass-panel-elevated w-full max-w-2xl rounded-2xl border border-white/10 shadow-2xl pointer-events-auto overflow-hidden flex flex-col max-h-[90vh]"
              onClick={e => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-5 border-b border-white/10 bg-black/20">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-cyber-primary/10 border border-cyber-primary/20 flex items-center justify-center text-cyber-primary">
                    <Edit2 size={20} />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">Edit Vault Item</h2>
                    <p className="text-xs text-gray-400 mt-0.5">Update stored credential details</p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="text-gray-500 hover:text-white hover:bg-white/10 transition-colors p-2 rounded-lg"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="px-6 py-5 overflow-y-auto flex-1">
                {/* Type Selector (Readonly in Edit mode generally, but allow change) */}
                <div className="grid grid-cols-4 gap-3 mb-6">
                  {TYPE_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setType(opt.value)}
                      className={`flex flex-col items-center gap-2 py-3 rounded-xl border text-xs font-bold uppercase tracking-wider transition-all ${
                        type === opt.value
                          ? opt.color + ' shadow-[0_0_15px_rgba(0,208,132,0.15)]'
                          : 'border-white/5 bg-black/20 text-gray-500 hover:border-white/20 hover:text-gray-300'
                      }`}
                    >
                      {opt.icon}
                      {opt.label}
                    </button>
                  ))}
                </div>

                {error && (
                  <div className="mb-6 p-3 rounded-xl bg-cyber-danger/10 border border-cyber-danger/30 text-cyber-danger text-sm flex items-center gap-2">
                    <AlertTriangle size={16} /> {error}
                  </div>
                )}

                <form id="edit-item-form" onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Title */}
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Title *</label>
                      <input
                        type="text" required value={title} onChange={e => setTitle(e.target.value)}
                        placeholder="e.g. Google Account"
                        className="cyber-input"
                      />
                    </div>

                    {/* URL */}
                    {(type === 'LOGIN') && (
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Website URL</label>
                        <div className="relative group">
                          <Globe size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-cyber-primary transition-colors" />
                          <input
                            type="url" value={url} onChange={e => setUrl(e.target.value)}
                            placeholder="https://example.com"
                            className="cyber-input pl-10"
                          />
                        </div>
                      </div>
                    )}

                    {/* Username */}
                    {(type === 'LOGIN' || type === 'API_KEY') && (
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                          {type === 'API_KEY' ? 'Key ID / Label' : 'Username / Email'}
                        </label>
                        <div className="relative group">
                          <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-cyber-primary transition-colors" />
                          <input
                            type="text" value={username} onChange={e => setUsername(e.target.value)}
                            className="cyber-input pl-10"
                          />
                        </div>
                      </div>
                    )}

                    {/* Password */}
                    {type !== 'NOTE' && (
                      <div className={type === 'LOGIN' || type === 'API_KEY' ? 'col-span-1' : 'md:col-span-2'}>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                          {type === 'API_KEY' ? 'API Secret' : type === 'CARD' ? 'Card Number' : 'Password'}
                        </label>
                        <div className="relative group">
                          <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-cyber-primary transition-colors" />
                          <input
                            type={showPwd ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                            className="cyber-input pl-10 pr-24 font-mono"
                          />
                          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                            {password && (
                              <button type="button" onClick={handleCopyPassword} className="p-1.5 text-gray-500 hover:text-white transition-colors">
                                {copied ? <Check size={14} className="text-cyber-primary" /> : <Copy size={14} />}
                              </button>
                            )}
                            <button type="button" onClick={() => setShowPwd(!showPwd)} className="p-1.5 text-gray-500 hover:text-gray-300 transition-colors">
                              {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
                            </button>
                            {(type === 'LOGIN' || type === 'API_KEY') && (
                              <button type="button" onClick={handleGenerate} className="p-1.5 text-gray-500 hover:text-cyber-primary transition-colors">
                                <RefreshCw size={14} />
                              </button>
                            )}
                          </div>
                        </div>
                        {type === 'LOGIN' && password && (
                          <div className="mt-2">
                            <div className="flex gap-1 mb-1">
                              {[25, 50, 75, 100].map((threshold, i) => (
                                <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${pwdScore >= threshold ? strength.color : 'bg-white/10'}`} />
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Metadata Section */}
                    <div className="md:col-span-2 border-t border-white/5 pt-5 grid grid-cols-1 md:grid-cols-3 gap-5">
                      {/* Category */}
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Category</label>
                        <div className="relative group">
                          <Folder size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-cyber-primary transition-colors" />
                          <select 
                            value={categoryId} onChange={e => setCategoryId(e.target.value)}
                            className="cyber-input pl-10 appearance-none bg-black/40"
                          >
                            <option value="">No Category</option>
                            {categories.map(c => (
                              <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Tags */}
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Tags (comma separated)</label>
                        <div className="relative group">
                          <Tag size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-cyber-primary transition-colors" />
                          <input
                            type="text" value={tags} onChange={e => setTags(e.target.value)}
                            placeholder="work, prod, social"
                            className="cyber-input pl-10"
                          />
                        </div>
                      </div>

                      {/* Expiry Date */}
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Expiry Date</label>
                        <div className="relative group">
                          <Calendar size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-cyber-primary transition-colors" />
                          <input
                            type="date" value={expiryDate} onChange={e => setExpiryDate(e.target.value)}
                            className="cyber-input pl-10 [color-scheme:dark]"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Notes */}
                    <div className="md:col-span-2 border-t border-white/5 pt-5">
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Notes</label>
                      <textarea
                        value={notes} onChange={e => setNotes(e.target.value)} rows={3}
                        placeholder="Secure notes..."
                        className="cyber-input resize-none"
                      />
                    </div>
                  </div>
                </form>
              </div>

              {/* Footer */}
              <div className="px-6 py-4 border-t border-white/10 bg-black/20 flex items-center justify-end gap-3 shrink-0">
                <button
                  type="button" onClick={onClose}
                  className="px-5 py-2.5 rounded-xl text-sm font-bold text-gray-400 hover:text-white hover:bg-white/10 transition-all uppercase tracking-wider"
                >
                  Cancel
                </button>
                <motion.button
                  whileTap={{ scale: 0.97 }} type="submit" form="edit-item-form" disabled={loading}
                  className="px-6 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-cyber-primary to-emerald-500 text-black hover:from-emerald-400 hover:to-cyber-primary transition-all disabled:opacity-50 shadow-[0_0_15px_rgba(0,208,132,0.2)] uppercase tracking-wider flex items-center gap-2"
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </motion.button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
