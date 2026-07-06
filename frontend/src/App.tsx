import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { Shield, Key, Settings, Users, Activity, Bell, LogOut, Search, Plus, BarChart3, FileText, Zap, User, Lock } from 'lucide-react';
import { motion } from 'framer-motion';

// Components
import { Landing } from './components/Landing';
import { Login } from './components/Login';
import { Register } from './components/Register';
import { Dashboard } from './components/Dashboard';
import { Vault } from './components/Vault';
import { AddItemModal } from './components/AddItemModal';
import { EditItemModal } from './components/EditItemModal';
import { PasswordGenerator } from './components/PasswordGenerator';
import { SecurityReports } from './components/SecurityReports';
import { AuditLogs } from './components/AuditLogs';
import { Profile } from './components/Profile';
import { SettingsPage } from './components/SettingsPage';
import { AdminPanel } from './components/AdminPanel';
import { isTokenValid, clearAuth, getToken } from './utils/api';

// --- Auth Helpers ---
const getStoredUser = (): { email: string; initials: string; role: string; fullName?: string } | null => {
  const token = getToken();
  const email = localStorage.getItem('userEmail') ?? sessionStorage.getItem('userEmail');
  if (!token || !email) return null;
  let userData: any = {};
  try {
    const raw = localStorage.getItem('userData') ?? sessionStorage.getItem('userData');
    if (raw) userData = JSON.parse(raw);
  } catch {}
  const name = userData.fullName || email;
  const initials = name.split('@')[0].slice(0, 2).toUpperCase();
  return { email, initials, role: userData.role || 'USER', fullName: userData.fullName };
};

// --- Sidebar ---
const Sidebar = ({ onLogout }: { onLogout: () => void }) => {
  const location = useLocation();
  const user = getStoredUser();

  const mainItems = [
    { icon: <Activity size={18} />, label: 'Dashboard', path: '/' },
    { icon: <Key size={18} />, label: 'Password Vault', path: '/vault' },
    { icon: <Zap size={18} />, label: 'Generator', path: '/generator' },
    { icon: <BarChart3 size={18} />, label: 'Security Reports', path: '/reports' },
    { icon: <FileText size={18} />, label: 'Audit Logs', path: '/audit' },
  ];

  const bottomItems = [
    { icon: <User size={18} />, label: 'Profile', path: '/profile' },
    { icon: <Settings size={18} />, label: 'Settings', path: '/settings' },
  ];

  const adminItems = user?.role === 'ADMIN' ? [
    { icon: <Shield size={18} />, label: 'Admin Panel', path: '/admin' },
  ] : [];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <div className="w-64 h-screen glass-panel border-r border-white/5 flex flex-col fixed left-0 top-0 z-20">
      {/* Brand */}
      <div className="flex items-center gap-3 px-6 h-16 border-b border-white/5 flex-shrink-0">
        <Shield className="text-cyber-primary" size={26} />
        <h1 className="text-lg font-bold tracking-wide text-white">SecureVault<span className="text-cyber-primary">AI</span></h1>
      </div>

      {/* Main Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <p className="text-[10px] uppercase tracking-widest text-gray-600 font-semibold px-3 mb-2">Main</p>
        {mainItems.map(item => (
          <Link key={item.path} to={item.path}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${
              isActive(item.path)
                ? 'bg-cyber-primary/15 text-cyber-primary font-semibold'
                : 'text-gray-400 hover:bg-white/5 hover:text-white'
            }`}>
            {item.icon}
            <span>{item.label}</span>
          </Link>
        ))}

        {adminItems.length > 0 && (
          <>
            <p className="text-[10px] uppercase tracking-widest text-gray-600 font-semibold px-3 mt-6 mb-2">Admin</p>
            {adminItems.map(item => (
              <Link key={item.path} to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${
                  isActive(item.path)
                    ? 'bg-cyber-danger/15 text-cyber-danger font-semibold'
                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                }`}>
                {item.icon}
                <span>{item.label}</span>
              </Link>
            ))}
          </>
        )}

        <p className="text-[10px] uppercase tracking-widest text-gray-600 font-semibold px-3 mt-6 mb-2">Account</p>
        {bottomItems.map(item => (
          <Link key={item.path} to={item.path}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${
              isActive(item.path)
                ? 'bg-cyber-primary/15 text-cyber-primary font-semibold'
                : 'text-gray-400 hover:bg-white/5 hover:text-white'
            }`}>
            {item.icon}
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>

      {/* User / Logout */}
      <div className="px-3 py-3 border-t border-white/5 flex-shrink-0">
        <div className="flex items-center gap-3 px-3 mb-2">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-cyber-primary to-cyber-secondary flex items-center justify-center font-bold text-black text-xs flex-shrink-0">
            {user?.initials ?? '?'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-white truncate">{user?.fullName || user?.email || 'User'}</p>
            <p className="text-[10px] text-gray-500">{user?.role}</p>
          </div>
        </div>
        <button onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-cyber-danger hover:bg-cyber-danger/10 transition-all">
          <LogOut size={16} /> Sign Out
        </button>
      </div>
    </div>
  );
};

// --- Header ---
const Header = ({ onAddItem }: { onAddItem: () => void }) => {
  return (
    <header className="h-16 border-b border-white/5 flex items-center justify-between px-6 sticky top-0 z-10 backdrop-blur-xl bg-cyber-dark/80">
      <div className="relative w-80 group">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-cyber-primary transition-colors" />
        <input type="text" placeholder="Search vault..."
          className="w-full bg-black/40 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-cyber-primary focus:ring-1 focus:ring-cyber-primary transition-all" />
      </div>
      <div className="flex items-center gap-4">
        <button className="text-gray-400 hover:text-white relative p-2 hover:bg-white/5 rounded-lg transition-colors">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-cyber-danger rounded-full" />
        </button>
        <motion.button whileTap={{ scale: 0.97 }} onClick={onAddItem}
          className="flex items-center gap-2 bg-gradient-to-r from-cyber-primary to-emerald-500 text-black font-bold py-2 px-4 rounded-lg text-sm hover:shadow-[0_0_15px_rgba(0,208,132,0.3)] transition-all">
          <Plus size={16} /> Add Item
        </motion.button>
      </div>
    </header>
  );
};

// --- Main App ---
function App() {
  const [isAuthenticated, setIsAuthenticated] = React.useState<boolean>(() => isTokenValid());
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editModalOpen, setEditModalOpen] = React.useState(false);
  const [itemToEdit, setItemToEdit] = React.useState<any>(null);
  const [vaultRefreshKey, setVaultRefreshKey] = React.useState(0);
  const [theme, setTheme] = React.useState(() => {
    try {
      const ud = localStorage.getItem('userData') ?? sessionStorage.getItem('userData');
      return ud ? JSON.parse(ud).theme || 'dark' : 'dark';
    } catch { return 'dark'; }
  });

  const handleLogout = () => { clearAuth(); setIsAuthenticated(false); };
  const handleLoginSuccess = (userData?: any) => {
    setIsAuthenticated(true);
    if (userData?.theme) setTheme(userData.theme);
  };
  const handleAddItem = () => setModalOpen(true);
  const handleEditItem = (item: any) => {
    setItemToEdit(item);
    setEditModalOpen(true);
  };
  const handleModalSuccess = () => setVaultRefreshKey(k => k + 1);
  const handleThemeChange = (t: string) => setTheme(t);

  const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    if (!isTokenValid()) { clearAuth(); return <Navigate to="/login" replace />; }
    return <>{children}</>;
  };

  return (
    <div className={theme === 'light' ? 'light-theme' : ''}>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/landing" element={<Landing />} />
          <Route path="/login" element={
            isAuthenticated ? <Navigate to="/" replace /> : <Login onLoginSuccess={handleLoginSuccess} />
          } />
          <Route path="/register" element={
            isAuthenticated ? <Navigate to="/" replace /> : <Register />
          } />

          {/* Protected App Routes */}
          <Route path="/*" element={
            <ProtectedRoute>
              <div className="flex min-h-screen bg-cyber-dark text-white font-sans">
                <Sidebar onLogout={handleLogout} />
                <div className="flex-1 ml-64 flex flex-col">
                  <Header onAddItem={handleAddItem} />
                  <main className="flex-1 overflow-y-auto">
                    <Routes>
                      <Route path="/" element={<Dashboard />} />
                      <Route path="/vault" element={<Vault refreshKey={vaultRefreshKey} onAddItem={handleAddItem} onEditItem={handleEditItem} />} />
                      <Route path="/generator" element={<PasswordGenerator />} />
                      <Route path="/reports" element={<SecurityReports />} />
                      <Route path="/audit" element={<AuditLogs />} />
                      <Route path="/profile" element={<Profile />} />
                      <Route path="/settings" element={<SettingsPage onThemeChange={handleThemeChange} />} />
                      <Route path="/admin" element={<AdminPanel />} />
                    </Routes>
                  </main>
                </div>
                <AddItemModal isOpen={modalOpen} onClose={() => setModalOpen(false)} onSuccess={handleModalSuccess} />
                <EditItemModal isOpen={editModalOpen} item={itemToEdit} onClose={() => setEditModalOpen(false)} onSuccess={handleModalSuccess} />
              </div>
            </ProtectedRoute>
          } />
        </Routes>
      </Router>
    </div>
  );
}

export default App;
