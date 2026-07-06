import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Search, Plus, FileText, Key, MoreVertical, Shield, Clock, Tag, ExternalLink, Copy, Eye, EyeOff, AlertTriangle, Trash2, Globe, Star, StarOff, Check, CreditCard, Edit2 } from 'lucide-react';
import { fetchWithAuth } from '../utils/api';
import { motion, AnimatePresence } from 'framer-motion';

interface VaultItem {
  id: string;
  type: string;
  titleEncrypted: string;
  usernameEncrypted?: string;
  passwordEncrypted?: string;
  url?: string;
  isFavorite: boolean;
  categoryId?: string;
  tags?: string;
  expiryDate?: string;
  passwordStrength?: string;
  createdAt: string;
  lastModified: string;
  category?: { id: string; name: string; color: string };
}

interface VaultProps {
  refreshKey?: number;
  onAddItem?: () => void;
  // We will handle onEditItem via a callback later, but for now we'll just mock the click
  onEditItem?: (item: VaultItem) => void;
}

const TYPE_ICON: Record<string, React.ReactNode> = {
  LOGIN:   <Key size={16} className="text-cyber-primary" />,
  NOTE:    <FileText size={16} className="text-yellow-400" />,
  CARD:    <CreditCard size={16} className="text-purple-400" />,
  API_KEY: <Shield size={16} className="text-cyber-secondary" />,
};

const TYPE_BADGE: Record<string, string> = {
  LOGIN:   'text-cyber-primary bg-cyber-primary/10 border-cyber-primary/30',
  NOTE:    'text-yellow-400 bg-yellow-400/10 border-yellow-400/30',
  CARD:    'text-purple-400 bg-purple-400/10 border-purple-400/30',
  API_KEY: 'text-cyber-secondary bg-cyber-secondary/10 border-cyber-secondary/30',
};

export const Vault = ({ refreshKey = 0, onAddItem, onEditItem }: VaultProps) => {
  const [items, setItems] = useState<VaultItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());
  
  // Filters and Sort
  const [filterType, setFilterType] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'strength'>('date');
  const [sortAsc, setSortAsc] = useState(false);

  const loadVaultItems = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchWithAuth('/vault/items');
      setItems(data);
    } catch (error) {
      console.error('Failed to load vault items', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVaultItems();
  }, [loadVaultItems, refreshKey]);

  const handleCopy = (item: VaultItem, type: 'password' | 'username') => {
    const text = type === 'password' ? item.passwordEncrypted : item.usernameEncrypted;
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedId(`${item.id}-${type}`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleToggleFavorite = async (item: VaultItem) => {
    try {
      await fetchWithAuth(`/vault/items/${item.id}`, {
        method: 'PUT',
        body: JSON.stringify({ isFavorite: !item.isFavorite }),
      });
      setItems(prev => prev.map(i => i.id === item.id ? { ...i, isFavorite: !i.isFavorite } : i));
    } catch (err) {
      console.error('Failed to toggle favorite', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this item? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      await fetchWithAuth(`/vault/items/${id}`, { method: 'DELETE' });
      setItems(prev => prev.filter(i => i.id !== id));
    } catch (err) {
      console.error('Failed to delete item', err);
    } finally {
      setDeletingId(null);
    }
  };

  const toggleReveal = (id: string) => {
    setRevealedIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      return newSet;
    });
  };

  // Filter and Sort Logic
  const processedItems = useMemo(() => {
    let result = items;

    // Search filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(i => 
        i.titleEncrypted.toLowerCase().includes(q) ||
        i.usernameEncrypted?.toLowerCase().includes(q) ||
        i.url?.toLowerCase().includes(q) ||
        i.tags?.toLowerCase().includes(q)
      );
    }

    // Type filter
    if (filterType !== 'ALL') {
      result = result.filter(i => i.type === filterType);
    }

    // URL parameter filter (e.g. ?filter=weak)
    const urlParams = new URLSearchParams(window.location.search);
    const urlFilter = urlParams.get('filter');
    if (urlFilter === 'weak') {
      result = result.filter(i => i.passwordStrength === 'WEAK');
    } else if (urlFilter === 'expired') {
      result = result.filter(i => i.expiryDate && new Date(i.expiryDate) < new Date());
    }

    // Sort
    result = [...result].sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'name') {
        comparison = a.titleEncrypted.localeCompare(b.titleEncrypted);
      } else if (sortBy === 'date') {
        comparison = new Date(a.lastModified).getTime() - new Date(b.lastModified).getTime();
      } else if (sortBy === 'strength') {
        const val = { WEAK: 1, FAIR: 2, GOOD: 3, STRONG: 4 };
        comparison = (val[a.passwordStrength as keyof typeof val] || 0) - (val[b.passwordStrength as keyof typeof val] || 0);
      }
      return sortAsc ? comparison : -comparison;
    });

    return result;
  }, [items, filterType, searchQuery, sortBy, sortAsc]);

  const counts: Record<string, number> = items.reduce((acc, i) => {
    acc[i.type] = (acc[i.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto flex flex-col h-full">
      {/* Header row */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4 mb-6">
        <div>
          <h2 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
            <Key className="text-cyber-primary" size={28} />
            Password Vault
          </h2>
          <p className="text-gray-400 mt-1 text-sm">{items.length} item{items.length !== 1 ? 's' : ''} stored securely</p>
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64 group">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-cyber-primary transition-colors" />
            <input 
              type="text" 
              placeholder="Search by name, url, tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-cyber-primary focus:ring-1 focus:ring-cyber-primary transition-all" 
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white">
                <Plus size={14} className="rotate-45" />
              </button>
            )}
          </div>
          
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={onAddItem}
            id="vault-add-item-btn"
            className="flex shrink-0 items-center gap-2 bg-gradient-to-r from-cyber-primary to-emerald-500 text-black font-bold py-2.5 px-5 rounded-xl hover:shadow-[0_0_15px_rgba(0,208,132,0.3)] transition-all"
          >
            <Plus size={18} /> Add Item
          </motion.button>
        </div>
      </div>

      {/* Filters & Sort */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="flex flex-wrap gap-2">
          {['ALL', 'LOGIN', 'NOTE', 'CARD', 'API_KEY'].map(t => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                filterType === t
                  ? t === 'ALL'
                    ? 'bg-white/10 text-white border-white/20'
                    : TYPE_BADGE[t]
                  : 'text-gray-500 border-white/5 hover:border-white/15 hover:text-gray-300 hover:bg-white/5'
              }`}
            >
              {t === 'ALL' ? `All (${items.length})` : `${t} (${counts[t] ?? 0})`}
            </button>
          ))}
        </div>
        
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <span className="text-xs font-semibold uppercase tracking-wider">Sort:</span>
          <select 
            className="bg-transparent border-none text-white focus:ring-0 cursor-pointer"
            value={`${sortBy}-${sortAsc}`}
            onChange={(e) => {
              const [b, a] = e.target.value.split('-');
              setSortBy(b as any);
              setSortAsc(a === 'true');
            }}
          >
            <option value="date-false" className="bg-cyber-surface text-white">Newest First</option>
            <option value="date-true" className="bg-cyber-surface text-white">Oldest First</option>
            <option value="name-true" className="bg-cyber-surface text-white">Name (A-Z)</option>
            <option value="name-false" className="bg-cyber-surface text-white">Name (Z-A)</option>
            <option value="strength-true" className="bg-cyber-surface text-white">Weakest First</option>
          </select>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 min-h-[400px]">
        {loading ? (
          <div className="glass-panel rounded-2xl h-full flex flex-col items-center justify-center gap-4 text-gray-500">
            <svg className="animate-spin h-8 w-8 text-cyber-primary" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            <p className="text-sm font-mono tracking-widest">LOADING_VAULT...</p>
          </div>
        ) : processedItems.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel rounded-2xl h-full flex flex-col items-center justify-center gap-5 text-center p-8"
          >
            <div className="w-20 h-20 rounded-2xl bg-cyber-primary/5 flex items-center justify-center border border-cyber-primary/20">
              <Key size={36} className="text-cyber-primary opacity-50" />
            </div>
            <div>
              <p className="text-white font-bold text-lg">{searchQuery ? 'No matching items found' : 'Your vault is empty'}</p>
              <p className="text-gray-500 text-sm mt-1">{searchQuery ? 'Try a different search term or clear the filter.' : 'Click "Add Item" to securely store your first credential.'}</p>
            </div>
            {!searchQuery && (
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={onAddItem}
                className="flex items-center gap-2 bg-cyber-primary/10 border border-cyber-primary/30 text-cyber-primary font-bold py-2.5 px-6 rounded-xl hover:bg-cyber-primary/20 transition-all mt-2"
              >
                <Plus size={16} /> Add Your First Item
              </motion.button>
            )}
          </motion.div>
        ) : (
          <div className="glass-panel rounded-2xl overflow-hidden border border-white/5 flex flex-col max-h-[calc(100vh-250px)]">
            <div className="overflow-x-auto overflow-y-auto flex-1">
              <table className="w-full text-left border-collapse whitespace-nowrap">
                <thead className="sticky top-0 z-10 backdrop-blur-md bg-black/60 shadow-sm">
                  <tr className="border-b border-white/10 text-gray-400 text-[10px] uppercase font-bold tracking-widest">
                    <th className="px-5 py-4 w-1/4">Name / Type</th>
                    <th className="px-5 py-4 w-1/4">Credentials</th>
                    <th className="px-5 py-4 hidden md:table-cell">Details</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  <AnimatePresence>
                    {processedItems.map((item, idx) => {
                      const isRevealed = revealedIds.has(item.id);
                      const isExpired = item.expiryDate && new Date(item.expiryDate) < new Date();
                      const isWeak = item.passwordStrength === 'WEAK';
                      
                      return (
                        <motion.tr
                          key={item.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 10 }}
                          transition={{ delay: idx * 0.02 }}
                          className="hover:bg-white/5 transition-colors group"
                        >
                          {/* Name & Type */}
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-xl bg-black/40 border border-white/5 flex items-center justify-center flex-shrink-0 shadow-inner group-hover:border-white/20 transition-colors">
                                {item.url ? (
                                  <img
                                    src={`https://www.google.com/s2/favicons?domain=${item.url}&sz=32`}
                                    alt=""
                                    className="w-5 h-5 rounded"
                                    onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                                  />
                                ) : (
                                  TYPE_ICON[item.type] ?? <Key size={16} />
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  <p className="font-bold text-sm text-white truncate">{item.titleEncrypted}</p>
                                  {item.isFavorite && <Star size={12} className="text-yellow-400 fill-yellow-400 shrink-0" />}
                                </div>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${TYPE_BADGE[item.type] ?? ''}`}>
                                    {item.type}
                                  </span>
                                  {item.category && (
                                    <span className="text-[10px] text-gray-500 font-medium truncate max-w-[100px] flex items-center gap-1">
                                      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: item.category.color }} />
                                      {item.category.name}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Credentials */}
                          <td className="px-5 py-4">
                            <div className="flex flex-col gap-1.5 min-w-[200px]">
                              {/* Username */}
                              <div className="flex items-center group/cred">
                                <span className="text-xs text-gray-400 w-16 shrink-0 font-medium">User</span>
                                <span className="text-sm text-gray-200 truncate flex-1">{item.usernameEncrypted || '—'}</span>
                                {item.usernameEncrypted && (
                                  <button onClick={() => handleCopy(item, 'username')} className="opacity-0 group-hover/cred:opacity-100 p-1 text-gray-500 hover:text-white transition-all ml-1">
                                    {copiedId === `${item.id}-username` ? <Check size={14} className="text-cyber-primary" /> : <Copy size={14} />}
                                  </button>
                                )}
                              </div>
                              
                              {/* Password */}
                              {item.passwordEncrypted && (
                                <div className="flex items-center group/cred">
                                  <span className="text-xs text-gray-400 w-16 shrink-0 font-medium">Pass</span>
                                  <div className="flex-1 flex items-center gap-2">
                                    <span className="text-sm text-white font-mono tracking-wider truncate">
                                      {isRevealed ? item.passwordEncrypted : '••••••••••••'}
                                    </span>
                                    <button onClick={() => toggleReveal(item.id)} className="opacity-0 group-hover/cred:opacity-100 p-1 text-gray-500 hover:text-white transition-all">
                                      {isRevealed ? <EyeOff size={14} /> : <Eye size={14} />}
                                    </button>
                                  </div>
                                  <button onClick={() => handleCopy(item, 'password')} className="opacity-0 group-hover/cred:opacity-100 p-1 text-gray-500 hover:text-white transition-all ml-1">
                                    {copiedId === `${item.id}-password` ? <Check size={14} className="text-cyber-primary" /> : <Copy size={14} />}
                                  </button>
                                </div>
                              )}
                            </div>
                          </td>

                          {/* Details (Tags, URL, Expiry, Strength) */}
                          <td className="px-5 py-4 hidden md:table-cell">
                            <div className="flex flex-col gap-1.5 items-start">
                              {item.url && (
                                <a href={item.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-cyber-secondary text-xs hover:text-blue-400 hover:underline max-w-[200px] truncate">
                                  <Globe size={12} className="shrink-0" /> {new URL(item.url).hostname}
                                </a>
                              )}
                              
                              <div className="flex flex-wrap gap-1.5">
                                {isWeak && (
                                  <span className="px-1.5 py-0.5 rounded bg-cyber-danger/10 text-cyber-danger border border-cyber-danger/20 text-[10px] font-bold uppercase flex items-center gap-1">
                                    <AlertTriangle size={10} /> Weak
                                  </span>
                                )}
                                {isExpired && (
                                  <span className="px-1.5 py-0.5 rounded bg-yellow-400/10 text-yellow-400 border border-yellow-400/20 text-[10px] font-bold uppercase flex items-center gap-1">
                                    <Clock size={10} /> Expired
                                  </span>
                                )}
                                {item.tags && item.tags.split(',').map(tag => (
                                  <span key={tag} className="px-1.5 py-0.5 rounded bg-white/5 text-gray-400 border border-white/10 text-[10px] font-medium flex items-center gap-1">
                                    <Tag size={10} /> {tag.trim()}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </td>

                          {/* Actions */}
                          <td className="px-5 py-4">
                            <div className="flex items-center justify-end gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                              <button onClick={() => onEditItem?.(item)} title="Edit item" className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-all">
                                <Edit2 size={16} />
                              </button>
                              <button onClick={() => handleToggleFavorite(item)} title={item.isFavorite ? 'Remove from favorites' : 'Add to favorites'} className="p-2 text-gray-400 hover:text-yellow-400 hover:bg-yellow-400/10 rounded-lg transition-all">
                                {item.isFavorite ? <Star size={16} className="text-yellow-400 fill-yellow-400" /> : <StarOff size={16} />}
                              </button>
                              <button onClick={() => handleDelete(item.id)} disabled={deletingId === item.id} title="Delete" className="p-2 text-gray-400 hover:text-cyber-danger hover:bg-cyber-danger/10 rounded-lg transition-all disabled:opacity-50">
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
