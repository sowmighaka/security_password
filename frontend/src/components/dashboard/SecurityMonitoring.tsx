import React from 'react';
import { ShieldAlert, Activity, Monitor, MapPin } from 'lucide-react';

export const SecurityMonitoring = () => {
  return (
    <div className="glass-panel p-6 rounded-xl border border-white/5 w-full max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2"><ShieldAlert className="text-cyber-danger" /> Security Monitoring</h2>
      
      {/* Input / Filter Section */}
      <div className="flex gap-4 mb-8 bg-black/40 p-4 rounded-lg border border-white/5">
        <input type="date" className="bg-black/50 border border-white/10 rounded px-3 py-1 text-white text-sm" />
        <select className="bg-black/50 border border-white/10 rounded px-3 py-1 text-white text-sm">
          <option>All Devices</option>
          <option>Windows</option>
          <option>MacOS</option>
          <option>iOS</option>
        </select>
        <select className="bg-black/50 border border-white/10 rounded px-3 py-1 text-white text-sm">
          <option>All Events</option>
          <option>Failed Logins</option>
          <option>Success Logins</option>
        </select>
        <button className="bg-cyber-danger/20 text-cyber-danger border border-cyber-danger/50 px-4 py-1 rounded text-sm hover:bg-cyber-danger hover:text-white transition-colors">Apply Filters</button>
      </div>

      {/* Display Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-black/40 p-4 rounded-lg border border-white/5">
          <h4 className="text-sm text-gray-400 mb-2 flex items-center gap-2"><Monitor className="w-4 h-4" /> Device Information</h4>
          <p className="font-mono text-sm">Chrome 114.0.0 (Windows 11)</p>
          <p className="font-mono text-xs text-cyber-primary mt-1">IP: 192.168.1.104</p>
        </div>
        
        <div className="bg-black/40 p-4 rounded-lg border border-white/5">
          <h4 className="text-sm text-gray-400 mb-2 flex items-center gap-2"><MapPin className="w-4 h-4" /> Location</h4>
          <p className="font-mono text-sm">San Francisco, CA, USA</p>
          <p className="font-mono text-xs text-gray-500 mt-1">Lat: 37.7749, Long: -122.4194</p>
        </div>

        <div className="bg-black/40 p-4 rounded-lg border border-cyber-danger/30 col-span-1 md:col-span-2">
          <h4 className="text-sm text-cyber-danger mb-2 flex items-center gap-2"><Activity className="w-4 h-4" /> Recent Activity Alerts</h4>
          <div className="space-y-2">
            <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
              <span className="text-cyber-danger">Failed Login Attempt</span>
              <span className="font-mono text-xs text-gray-400">Today, 14:32:01 UTC</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-cyber-primary">Successful Login</span>
              <span className="font-mono text-xs text-gray-400">Today, 09:15:22 UTC</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
