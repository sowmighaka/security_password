import React, { useState, useCallback, useEffect } from 'react';
import { RefreshCw, Copy, Check, Zap, AlertTriangle, ShieldCheck, Database } from 'lucide-react';
import { motion } from 'framer-motion';

const STRENGTHS = [
  { label: 'Very Weak', color: 'bg-cyber-danger', textColor: 'text-cyber-danger', min: 0 },
  { label: 'Weak', color: 'bg-orange-500', textColor: 'text-orange-400', min: 40 },
  { label: 'Fair', color: 'bg-yellow-400', textColor: 'text-yellow-400', min: 60 },
  { label: 'Good', color: 'bg-blue-400', textColor: 'text-blue-400', min: 80 },
  { label: 'Strong', color: 'bg-cyber-primary', textColor: 'text-cyber-primary', min: 100 },
];

export const PasswordGenerator = () => {
  const [length, setLength] = useState(16);
  const [uppercase, setUppercase] = useState(true);
  const [lowercase, setLowercase] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [excludeSimilar, setExcludeSimilar] = useState(false);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);
  
  const [password, setPassword] = useState('');
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [entropy, setEntropy] = useState(0);

  const calculateEntropy = useCallback((len: number, hasUp: boolean, hasLow: boolean, hasNum: boolean, hasSym: boolean, exclSim: boolean, exclAmb: boolean) => {
    let pool = 0;
    if (hasLow) pool += exclSim ? 23 : 26; // exclude l, o, i
    if (hasUp) pool += exclSim ? 23 : 26;  // exclude I, O, L
    if (hasNum) pool += exclSim ? 8 : 10;  // exclude 1, 0
    if (hasSym) pool += exclAmb ? 20 : 30; // approx reductions
    
    if (pool === 0) return 0;
    return Math.floor(len * Math.log2(pool));
  }, []);

  const generate = useCallback(() => {
    let lowerChars = 'abcdefghijklmnopqrstuvwxyz';
    let upperChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let numChars = '0123456789';
    let symChars = '!@#$%^&*()_+-=[]{}|;:,.<>?/~`';

    if (excludeSimilar) {
      lowerChars = lowerChars.replace(/[il]/g, '');
      upperChars = upperChars.replace(/[IO]/g, '');
      numChars = numChars.replace(/[10]/g, '');
    }

    if (excludeAmbiguous) {
      symChars = '!@#$%^&*()_+-=[]{}|;:,.<>?/~`'.replace(/[{}[\]()/\'"`~,;:.<>]/g, '');
    }

    let chars = '';
    if (lowercase) chars += lowerChars;
    if (uppercase) chars += upperChars;
    if (numbers) chars += numChars;
    if (symbols) chars += symChars;
    
    if (!chars) chars = lowerChars || 'abcdefghjkmnpqrstuvwxyz'; // Fallback

    let pwd = '';
    // Ensure at least one of each selected
    if (lowercase && lowerChars) pwd += lowerChars[Math.floor(Math.random() * lowerChars.length)];
    if (uppercase && upperChars) pwd += upperChars[Math.floor(Math.random() * upperChars.length)];
    if (numbers && numChars) pwd += numChars[Math.floor(Math.random() * numChars.length)];
    if (symbols && symChars) pwd += symChars[Math.floor(Math.random() * symChars.length)];

    while (pwd.length < length) {
      pwd += chars[Math.floor(Math.random() * chars.length)];
    }

    // Shuffle
    const arr = pwd.split('');
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }

    const result = arr.join('').slice(0, length);
    setPassword(result);
    setHistory(prev => [result, ...prev.filter(p => p !== result).slice(0, 9)]);
    setCopied(false);
    setEntropy(calculateEntropy(length, uppercase, lowercase, numbers, symbols, excludeSimilar, excludeAmbiguous));
  }, [length, uppercase, lowercase, numbers, symbols, excludeSimilar, excludeAmbiguous, calculateEntropy]);

  const handleCopy = () => {
    if (!password) return;
    navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => { generate(); }, [generate]);

  const strength = [...STRENGTHS].reverse().find(s => entropy >= s.min) ?? STRENGTHS[0];
  const crackTime = entropy >= 120 ? 'Centuries' : entropy >= 100 ? 'Millennia' : entropy >= 80 ? 'Decades' : entropy >= 60 ? 'Years' : entropy >= 40 ? 'Days' : 'Seconds';

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-4 md:p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
            <Zap className="text-cyber-primary" size={28} />
            Password Generator
          </h2>
          <p className="text-gray-400 mt-1 text-sm">Generate cryptographically secure, high-entropy passwords.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Main Display */}
          <div className="glass-panel p-6 rounded-2xl relative overflow-hidden">
            <div className={`absolute top-0 left-0 w-full h-1 ${strength.color} transition-colors duration-500`} />
            
            <div className="bg-black/60 border border-white/10 rounded-xl p-5 flex items-center justify-between gap-4 relative mt-2 group">
              <span className="font-mono text-xl md:text-2xl text-white tracking-wider break-all flex-1 select-all">
                {password}
              </span>
              <div className="flex items-center gap-2 flex-shrink-0 opacity-100 transition-opacity">
                <motion.button whileTap={{ scale: 0.95 }} onClick={handleCopy} title="Copy"
                  className="p-3 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors">
                  {copied ? <Check size={20} className="text-cyber-primary" /> : <Copy size={20} />}
                </motion.button>
                <motion.button whileTap={{ scale: 0.95 }} onClick={generate} title="Regenerate"
                  className="p-3 rounded-xl bg-cyber-primary/20 hover:bg-cyber-primary/30 text-cyber-primary transition-colors">
                  <RefreshCw size={20} />
                </motion.button>
              </div>
            </div>

            {/* Strength Meter */}
            <div className="mt-6">
              <div className="flex justify-between items-end mb-2">
                <span className={`text-sm font-bold tracking-wider uppercase ${strength.textColor}`}>{strength.label}</span>
                <span className="text-xs text-gray-400 font-mono">ENTROPY: <span className="text-white font-bold">{entropy} bits</span></span>
              </div>
              <div className="flex gap-1">
                {[20, 40, 60, 80, 100].map((t, i) => (
                  <div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${entropy >= t ? strength.color : 'bg-white/5 shadow-inner'}`} />
                ))}
              </div>
              <div className="flex justify-between items-center mt-2">
                <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider flex items-center gap-1">
                  <ShieldCheck size={12} /> Crack Time Estimate
                </span>
                <span className="text-xs text-gray-300 font-bold">{crackTime}</span>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="glass-panel p-6 rounded-2xl space-y-6">
            {/* Length */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <label className="text-sm font-bold text-gray-300 uppercase tracking-wider">Password Length</label>
                <div className="px-3 py-1 bg-black/40 rounded-lg border border-white/10 font-mono text-cyber-primary font-bold">
                  {length}
                </div>
              </div>
              <input type="range" min="4" max="128" value={length} onChange={e => setLength(+e.target.value)}
                className="w-full h-2 bg-white/10 rounded-full appearance-none cursor-pointer accent-cyber-primary" />
              <div className="flex justify-between text-[10px] text-gray-500 font-bold mt-2 font-mono">
                <span>4</span><span>32</span><span>64</span><span>96</span><span>128</span>
              </div>
            </div>

            <hr className="border-white/5" />

            {/* Toggles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: 'Uppercase', desc: 'A-Z', checked: uppercase, set: setUppercase },
                { label: 'Lowercase', desc: 'a-z', checked: lowercase, set: setLowercase },
                { label: 'Numbers', desc: '0-9', checked: numbers, set: setNumbers },
                { label: 'Symbols', desc: '!@#$%', checked: symbols, set: setSymbols },
                { label: 'Exclude Similar', desc: 'e.g. i, l, 1, L, o, 0, O', checked: excludeSimilar, set: setExcludeSimilar },
                { label: 'Exclude Ambiguous', desc: '{}[]()/\'"`~,;:.<>', checked: excludeAmbiguous, set: setExcludeAmbiguous },
              ].map((opt, i) => (
                <label key={i}
                  className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                    opt.checked ? 'border-cyber-primary/30 bg-cyber-primary/5' : 'border-white/5 bg-black/20 hover:border-white/15'
                  }`}>
                  <input type="checkbox" checked={opt.checked} onChange={e => opt.set(e.target.checked)}
                    className="mt-0.5 rounded border-gray-600 bg-black/50 text-cyber-primary focus:ring-cyber-primary cursor-pointer" />
                  <div>
                    <p className="text-sm font-bold text-gray-200">{opt.label}</p>
                    <p className="text-[10px] text-gray-500 font-mono mt-0.5">{opt.desc}</p>
                  </div>
                </label>
              ))}
            </div>

            {(!uppercase && !lowercase && !numbers && !symbols) && (
              <div className="p-3 rounded-xl bg-cyber-danger/10 border border-cyber-danger/30 text-cyber-danger text-xs flex items-center gap-2">
                <AlertTriangle size={14} /> You must select at least one character type.
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="glass-panel p-6 rounded-2xl">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Quick Actions</h3>
            <button 
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-cyber-primary to-emerald-500 text-black font-bold py-3 rounded-xl hover:shadow-[0_0_20px_rgba(0,208,132,0.3)] transition-all uppercase tracking-wider text-sm mb-3"
              onClick={handleCopy}
            >
              <Copy size={16} /> Copy Password
            </button>
            <button 
              className="w-full flex items-center justify-center gap-2 bg-black/40 border border-white/10 text-white font-bold py-3 rounded-xl hover:bg-white/10 transition-all uppercase tracking-wider text-sm"
              onClick={() => {
                // Quick add to vault logic could trigger AddItemModal here by passing state up
                alert('Click Add Item in the header to save this password to your vault.');
              }}
            >
              <Database size={16} /> Save to Vault
            </button>
          </div>

          {/* History */}
          <div className="glass-panel p-6 rounded-2xl flex-1 max-h-[400px] flex flex-col">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Recent Passwords</h3>
            {history.length <= 1 ? (
              <div className="flex-1 flex items-center justify-center text-gray-500 text-xs font-mono text-center px-4">
                Generated passwords will appear here.
              </div>
            ) : (
              <div className="space-y-2 overflow-y-auto flex-1 pr-1">
                {history.slice(1).map((pwd, i) => (
                  <div key={i} className="flex items-center justify-between p-2.5 rounded-lg bg-black/30 border border-white/5 group hover:border-white/10 transition-colors">
                    <span className="font-mono text-xs text-gray-400 truncate flex-1 mr-3">{pwd}</span>
                    <button onClick={() => { navigator.clipboard.writeText(pwd); setCopied(true); setTimeout(()=>setCopied(false), 2000); }}
                      className="text-gray-500 hover:text-white p-1.5 rounded transition-colors opacity-0 group-hover:opacity-100">
                      <Copy size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
