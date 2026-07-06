import React from 'react';
import { Shield, Lock, Key, Zap, CheckCircle, ArrowRight, Eye, Users, BarChart3, Globe, Star, Sparkles, TrendingUp, Layers, Award, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const fadeUp = { initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 } };
const fadeIn = { initial: { opacity: 0 }, animate: { opacity: 1 } };

const AnimatedCounter = ({ value, suffix = '' }: { value: string; suffix?: string }) => (
  <motion.span
    initial={{ opacity: 0, scale: 0.5 }}
    whileInView={{ opacity: 1, scale: 1 }}
    viewport={{ once: true }}
    transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
  >
    {value}{suffix}
  </motion.span>
);

export const Landing = () => {
  return (
    <div className="min-h-screen bg-cyber-dark text-white overflow-x-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="cyber-grid-bg absolute inset-0 opacity-40" />
        <motion.div
          animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          className="absolute top-20 left-1/4 w-[500px] h-[500px] bg-cyber-primary/5 rounded-full blur-[120px]"
        />
        <motion.div
          animate={{ x: [0, -20, 0], y: [0, 30, 0] }}
          transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
          className="absolute top-60 right-1/4 w-[400px] h-[400px] bg-cyber-secondary/5 rounded-full blur-[100px]"
        />
        <motion.div
          animate={{ x: [0, 15, 0], y: [0, 15, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
          className="absolute bottom-20 left-1/2 w-[300px] h-[300px] bg-cyber-purple/5 rounded-full blur-[80px]"
        />
      </div>

      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/5 backdrop-blur-2xl bg-cyber-dark/70">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-br from-cyber-primary to-emerald-500 rounded-lg flex items-center justify-center shadow-lg shadow-cyber-primary/20">
              <Shield className="text-black" size={20} />
            </div>
            <span className="text-lg font-bold tracking-wide">SecureVault<span className="text-cyber-primary">AI</span></span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-gray-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#security" className="hover:text-white transition-colors">Security</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
            <a href="#testimonials" className="hover:text-white transition-colors">Reviews</a>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm text-gray-300 hover:text-white transition-colors px-4 py-2">Sign In</Link>
            <Link to="/register" className="text-sm bg-gradient-to-r from-cyber-primary to-emerald-500 text-black font-bold px-5 py-2 rounded-lg hover:shadow-[0_0_20px_rgba(0,208,132,0.3)] transition-all">
              Get Started Free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-24 px-6">
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <motion.div {...fadeUp} transition={{ duration: 0.6 }}>
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyber-primary/10 border border-cyber-primary/20 text-cyber-primary text-xs font-medium mb-6"
            >
              <Sparkles size={14} />
              AI-Powered Zero-Knowledge Security
              <ChevronRight size={12} />
            </motion.div>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight leading-[1.05] mb-6">
              Your Passwords,{' '}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyber-primary via-emerald-400 to-cyber-secondary animate-[gradient-shift_4s_ease_infinite] bg-[length:200%_auto]">
                Unbreakable
              </span>
            </h1>
            <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
              Enterprise-grade password management with AI threat detection, zero-knowledge encryption, and real-time breach monitoring.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/register"
                className="group flex items-center gap-2 bg-gradient-to-r from-cyber-primary to-emerald-500 text-black font-bold px-8 py-4 rounded-xl hover:shadow-[0_0_40px_rgba(0,208,132,0.3)] transition-all text-lg">
                Start Protecting Now <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/login"
                className="flex items-center gap-2 border border-white/20 text-white px-8 py-4 rounded-xl hover:bg-white/5 transition-all text-lg">
                <Eye size={20} /> View Demo
              </Link>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div {...fadeUp} transition={{ delay: 0.3, duration: 0.6 }}
            className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-5 max-w-3xl mx-auto">
            {[
              { value: '256-bit', label: 'AES Encryption' },
              { value: '0', label: 'Knowledge Stored' },
              { value: '99.9%', label: 'Uptime SLA' },
              { value: '<50ms', label: 'Decrypt Speed' },
            ].map((s, i) => (
              <motion.div key={i} whileHover={{ scale: 1.03, y: -2 }}
                className="glass-panel p-5 rounded-2xl text-center group hover:cyber-glow transition-all cursor-default">
                <p className="text-2xl font-black text-cyber-primary mb-1">
                  <AnimatedCounter value={s.value} />
                </p>
                <p className="text-xs text-gray-500 font-medium">{s.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6 relative">
        <div className="max-w-6xl mx-auto">
          <motion.div {...fadeUp} viewport={{ once: true }} className="text-center mb-16">
            <span className="text-xs uppercase tracking-[0.2em] text-cyber-primary font-semibold">Features</span>
            <h2 className="text-3xl md:text-5xl font-black mt-3 mb-4">Everything You Need to Stay Secure</h2>
            <p className="text-gray-400 max-w-xl mx-auto">A complete cybersecurity platform built for individuals and enterprises.</p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: <Lock size={24} />, title: 'Zero-Knowledge Vault', desc: 'Your passwords are encrypted locally. We never see them — ever.', color: 'from-cyber-primary to-emerald-500' },
              { icon: <Shield size={24} />, title: 'AI Threat Detection', desc: 'Proactive breach monitoring and real-time dark web scanning.', color: 'from-cyber-secondary to-blue-500' },
              { icon: <Key size={24} />, title: 'Password Generator', desc: 'Generate uncrackable passwords with configurable complexity.', color: 'from-purple-500 to-violet-500' },
              { icon: <BarChart3 size={24} />, title: 'Security Reports', desc: 'Visual dashboards showing password health and risk analysis.', color: 'from-yellow-500 to-orange-500' },
              { icon: <Users size={24} />, title: 'Team Sharing', desc: 'Securely share credentials with end-to-end encryption.', color: 'from-pink-500 to-rose-500' },
              { icon: <Globe size={24} />, title: 'Cross-Platform', desc: 'Access your vault from any device, any browser, anywhere.', color: 'from-cyan-500 to-teal-500' },
            ].map((f, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.5 }}
                whileHover={{ y: -4, scale: 1.01 }}
                className="glass-panel p-7 rounded-2xl border border-white/5 hover:border-white/15 transition-all group cursor-default">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center text-white mb-5 shadow-lg group-hover:shadow-xl transition-shadow`}>
                  {f.icon}
                </div>
                <h3 className="text-lg font-bold mb-2">{f.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section id="security" className="py-24 px-6 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-cyber-primary/3 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-5xl mx-auto relative z-10">
          <motion.div {...fadeUp} viewport={{ once: true }} className="text-center mb-16">
            <span className="text-xs uppercase tracking-[0.2em] text-cyber-primary font-semibold">Architecture</span>
            <h2 className="text-3xl md:text-5xl font-black mt-3 mb-4">Military-Grade Security</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Built with the same encryption standards used by government agencies and financial institutions.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto">
            {[
              'AES-256 encryption at rest',
              'Argon2 password hashing',
              'RSA-4096 key exchange',
              'TLS 1.3 in transit',
              'JWT with token rotation',
              'Multi-Factor Authentication',
              'Brute-force protection',
              'Zero-knowledge architecture',
            ].map((item, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="flex items-center gap-3 glass-panel p-4 rounded-xl group hover:border-cyber-primary/20 transition-all">
                <div className="w-8 h-8 rounded-lg bg-cyber-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-cyber-primary/20 transition-colors">
                  <CheckCircle size={16} className="text-cyber-primary" />
                </div>
                <span className="text-sm font-medium">{item}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div {...fadeUp} viewport={{ once: true }} className="text-center mb-16">
            <span className="text-xs uppercase tracking-[0.2em] text-cyber-primary font-semibold">Pricing</span>
            <h2 className="text-3xl md:text-5xl font-black mt-3 mb-4">Simple, Transparent Pricing</h2>
            <p className="text-gray-400">Start free, scale when you're ready.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              {
                name: 'Personal', price: 'Free', period: 'forever',
                features: ['Up to 50 passwords', 'Password generator', 'Browser autofill', 'Dark & light themes', '2FA support'],
                cta: 'Get Started Free', highlight: false
              },
              {
                name: 'Pro', price: '$4.99', period: '/month',
                features: ['Unlimited passwords', 'AI threat detection', 'Security reports', 'Priority support', 'Password sharing', 'Breach monitoring'],
                cta: 'Start Pro Trial', highlight: true
              },
              {
                name: 'Enterprise', price: '$12.99', period: '/user/mo',
                features: ['Everything in Pro', 'Admin dashboard', 'SSO integration', 'Audit compliance logs', 'Custom policies', 'Dedicated support'],
                cta: 'Contact Sales', highlight: false
              },
            ].map((plan, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`relative rounded-2xl p-7 border transition-all ${
                  plan.highlight
                    ? 'glass-panel-elevated border-cyber-primary/30 shadow-[0_0_40px_rgba(0,208,132,0.1)]'
                    : 'glass-panel border-white/5 hover:border-white/15'
                }`}>
                {plan.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-cyber-primary to-emerald-500 rounded-full text-black text-xs font-bold">
                    Most Popular
                  </div>
                )}
                <h3 className="text-lg font-bold mb-1">{plan.name}</h3>
                <div className="mb-5">
                  <span className="text-4xl font-black">{plan.price}</span>
                  <span className="text-gray-500 text-sm ml-1">{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-7">
                  {plan.features.map((f, fi) => (
                    <li key={fi} className="flex items-center gap-2 text-sm text-gray-300">
                      <CheckCircle size={14} className="text-cyber-primary flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link to="/register"
                  className={`block text-center py-3 rounded-xl font-bold text-sm transition-all ${
                    plan.highlight
                      ? 'bg-gradient-to-r from-cyber-primary to-emerald-500 text-black hover:shadow-[0_0_25px_rgba(0,208,132,0.3)]'
                      : 'border border-white/20 text-white hover:bg-white/5'
                  }`}>
                  {plan.cta}
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 px-6 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyber-secondary/3 to-transparent pointer-events-none" />
        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div {...fadeUp} viewport={{ once: true }} className="text-center mb-16">
            <span className="text-xs uppercase tracking-[0.2em] text-cyber-primary font-semibold">Testimonials</span>
            <h2 className="text-3xl md:text-5xl font-black mt-3 mb-4">Trusted by Security-First Teams</h2>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: 'Alex Chen', role: 'CTO, DataShield Inc', text: 'SecureVault AI replaced three separate security tools for our team. The AI breach detection caught a credential leak before it became an incident.', stars: 5 },
              { name: 'Sarah Mitchell', role: 'Security Lead, CloudOps', text: 'The zero-knowledge architecture gives us confidence. Even as admins, we cannot access employee passwords. That is the gold standard.', stars: 5 },
              { name: 'Marcus Okonkwo', role: 'Freelance Developer', text: 'I manage 200+ API keys and credentials. The password generator and auto-categorization saved me hours every week. Love the dark mode UI.', stars: 5 },
            ].map((t, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-panel p-6 rounded-2xl border border-white/5">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.stars }).map((_, si) => (
                    <Star key={si} size={14} className="text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-300 text-sm leading-relaxed mb-5">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyber-primary to-cyber-secondary flex items-center justify-center text-sm font-bold text-black">
                    {t.name.split(' ').map(w => w[0]).join('')}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{t.name}</p>
                    <p className="text-xs text-gray-500">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div {...fadeUp} viewport={{ once: true }}>
            <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-cyber-primary to-emerald-500 rounded-2xl flex items-center justify-center shadow-xl shadow-cyber-primary/20">
              <Shield size={40} className="text-black" />
            </div>
            <h2 className="text-3xl md:text-5xl font-black mb-4">Ready to Secure Your Digital Life?</h2>
            <p className="text-gray-400 mb-8 text-lg">Join thousands of users who trust SecureVault AI to protect their most sensitive data.</p>
            <Link to="/register"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-cyber-primary to-emerald-500 text-black font-bold px-10 py-4 rounded-xl hover:shadow-[0_0_40px_rgba(0,208,132,0.3)] transition-all text-lg">
              Create Free Account <ArrowRight size={20} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-10 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Shield size={20} className="text-cyber-primary" />
                <span className="font-bold">SecureVault<span className="text-cyber-primary">AI</span></span>
              </div>
              <p className="text-gray-500 text-sm">Enterprise-grade password management powered by AI.</p>
            </div>
            <div>
              <h4 className="text-sm font-semibold mb-3">Product</h4>
              <div className="space-y-2 text-sm text-gray-500">
                <a href="#features" className="block hover:text-white transition-colors">Features</a>
                <a href="#pricing" className="block hover:text-white transition-colors">Pricing</a>
                <a href="#security" className="block hover:text-white transition-colors">Security</a>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold mb-3">Company</h4>
              <div className="space-y-2 text-sm text-gray-500">
                <a href="#" className="block hover:text-white transition-colors">About</a>
                <a href="#" className="block hover:text-white transition-colors">Blog</a>
                <a href="#" className="block hover:text-white transition-colors">Careers</a>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold mb-3">Legal</h4>
              <div className="space-y-2 text-sm text-gray-500">
                <a href="#" className="block hover:text-white transition-colors">Privacy Policy</a>
                <a href="#" className="block hover:text-white transition-colors">Terms of Service</a>
                <a href="#" className="block hover:text-white transition-colors">GDPR</a>
              </div>
            </div>
          </div>
          <div className="border-t border-white/5 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-500">
            <span>© 2026 SecureVault AI. All rights reserved.</span>
            <div className="flex items-center gap-2">
              <Lock size={12} className="text-cyber-primary" />
              <span className="text-xs">Protected by 256-bit AES encryption</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
