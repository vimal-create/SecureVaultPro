import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { 
  Lock, 
  Unlock, 
  FileCode, 
  History as HistoryIcon,
  ShieldCheck,
  TrendingUp,
  Activity,
  HardDrive
} from 'lucide-react';

export const Dashboard = ({ setActiveTab }) => {
  // Retrieve global user profile details and history logs synchronously from context
  const { user, history, theme } = useAuth();
  const { showToast } = useToast();

  const recentLogs = history.slice(0, 5); // Derive recent activities synchronously

  const formatBytes = (bytes) => {
    if (!bytes || bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const isDark = theme === 'dark';

  return (
    <div className="space-y-8 animate-fade-in text-left">
      {/* Welcome banner */}
      <div className={`p-6 rounded-2xl border relative overflow-hidden backdrop-blur-md ${
        isDark ? 'glass-panel-dark border-white/5' : 'glass-panel-light border-black/5'
      }`}>
        <div className="absolute right-0 bottom-0 top-0 w-1/3 bg-gradient-to-l from-brand-primary/5 to-transparent pointer-events-none" />
        <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
          System Access Granted, <span className="bg-gradient-to-r from-brand-primary to-brand-secondary bg-clip-text text-transparent font-black">{user?.username}</span>
        </h2>
        <p className={`text-xs md:text-sm mt-1.5 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          Welcome to the SecureVault cryptographic mainframe. All actions are logged and audited.
        </p>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Stat 1 */}
        <div className={`p-5 rounded-2xl border transition-all duration-300 hover:scale-[1.02] flex items-center justify-between ${
          isDark ? 'glass-panel-dark border-white/5 hover:border-glow-cyan' : 'glass-panel-light border-black/5 hover:border-glow-cyan'
        }`}>
          <div className="space-y-1">
            <span className="text-[10px] text-gray-500 font-extrabold tracking-wider uppercase block">Total Encrypted</span>
            <span className="text-3xl font-black">{user?.total_encrypted_count || 0}</span>
            <span className="text-[10px] text-brand-primary font-bold uppercase block">Secured Files</span>
          </div>
          <div className={`p-3 rounded-xl ${isDark ? 'bg-brand-primary/10 text-brand-primary' : 'bg-brand-secondary/10 text-brand-secondary'}`}>
            <Lock size={22} className="stroke-[2.2]" />
          </div>
        </div>

        {/* Stat 2 */}
        <div className={`p-5 rounded-2xl border transition-all duration-300 hover:scale-[1.02] flex items-center justify-between ${
          isDark ? 'glass-panel-dark border-white/5 hover:border-glow-green' : 'glass-panel-light border-black/5 hover:border-glow-green'
        }`}>
          <div className="space-y-1">
            <span className="text-[10px] text-gray-500 font-extrabold tracking-wider uppercase block">Total Decrypted</span>
            <span className="text-3xl font-black">{user?.total_decrypted_count || 0}</span>
            <span className="text-[10px] text-brand-success font-bold uppercase block">Unlocked Files</span>
          </div>
          <div className="p-3 rounded-xl bg-brand-success/10 text-brand-success">
            <Unlock size={22} className="stroke-[2.2]" />
          </div>
        </div>

        {/* Stat 3 */}
        <div className={`p-5 rounded-2xl border transition-all duration-300 hover:scale-[1.02] flex items-center justify-between ${
          isDark ? 'glass-panel-dark border-white/5 hover:border-glow-cyan' : 'glass-panel-light border-black/5 hover:border-glow-cyan'
        }`}>
          <div className="space-y-1">
            <span className="text-[10px] text-gray-500 font-extrabold tracking-wider uppercase block">Encrypted Volume</span>
            <span className="text-2xl font-black truncate max-w-[150px] block">{formatBytes(user?.total_encrypted_size)}</span>
            <span className="text-[10px] text-gray-500 font-bold uppercase block">Processed bytes</span>
          </div>
          <div className={`p-3 rounded-xl ${isDark ? 'bg-white/5 text-gray-400' : 'bg-black/5 text-gray-500'}`}>
            <HardDrive size={22} />
          </div>
        </div>

        {/* Stat 4 */}
        <div className={`p-5 rounded-2xl border transition-all duration-300 hover:scale-[1.02] flex items-center justify-between ${
          isDark ? 'glass-panel-dark border-white/5 hover:border-glow-green' : 'glass-panel-light border-black/5 hover:border-glow-green'
        }`}>
          <div className="space-y-1">
            <span className="text-[10px] text-gray-500 font-extrabold tracking-wider uppercase block">Decrypted Volume</span>
            <span className="text-2xl font-black truncate max-w-[150px] block">{formatBytes(user?.total_decrypted_size)}</span>
            <span className="text-[10px] text-gray-500 font-bold uppercase block">Retrieved bytes</span>
          </div>
          <div className={`p-3 rounded-xl ${isDark ? 'bg-white/5 text-gray-400' : 'bg-black/5 text-gray-500'}`}>
            <HardDrive size={22} />
          </div>
        </div>
      </div>

      {/* Main Grid Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Encrypt & Decrypt cards (Take up 2 cols on lg) */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-sm font-extrabold tracking-wider text-gray-500 uppercase flex items-center gap-2">
            <ShieldCheck size={16} className="text-brand-primary" />
            Quick Cryptographic Controls
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Encrypt Card */}
            <button
              onClick={() => setActiveTab('encrypt')}
              className={`p-6 rounded-2xl border text-left group transition-all duration-300 hover:scale-[1.02] relative overflow-hidden ${
                isDark ? 'glass-panel-dark border-white/5 hover:border-glow-cyan' : 'glass-panel-light border-black/5 hover:border-glow-cyan'
              }`}
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-brand-primary/10 to-transparent pointer-events-none rounded-bl-full transition-all group-hover:scale-110" />
              <div className={`p-3 rounded-xl w-fit mb-4 ${isDark ? 'bg-brand-primary/10 text-brand-primary' : 'bg-brand-secondary/10 text-brand-secondary'}`}>
                <Lock size={20} className="stroke-[2.2]" />
              </div>
              <h4 className="font-extrabold text-lg">Encrypt File</h4>
              <p className={`text-xs mt-1 leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Secure documents, images, code, or binaries with AES-256 encryption. Generates download block.
              </p>
              <span className="text-[10px] font-extrabold text-brand-primary uppercase tracking-wider block mt-4 group-hover:underline">
                Launch Encryptor &rarr;
              </span>
            </button>

            {/* Decrypt Card */}
            <button
              onClick={() => setActiveTab('decrypt')}
              className={`p-6 rounded-2xl border text-left group transition-all duration-300 hover:scale-[1.02] relative overflow-hidden ${
                isDark ? 'glass-panel-dark border-white/5 hover:border-glow-green' : 'glass-panel-light border-black/5 hover:border-glow-green'
              }`}
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-brand-success/10 to-transparent pointer-events-none rounded-bl-full transition-all group-hover:scale-110" />
              <div className="p-3 rounded-xl bg-brand-success/10 text-brand-success w-fit mb-4">
                <Unlock size={20} className="stroke-[2.2]" />
              </div>
              <h4 className="font-extrabold text-lg">Decrypt File</h4>
              <p className={`text-xs mt-1 leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Restore cipher file .enc backups back to their original form using the exact key phrase.
              </p>
              <span className="text-[10px] font-extrabold text-brand-success uppercase tracking-wider block mt-4 group-hover:underline">
                Launch Decryptor &rarr;
              </span>
            </button>
          </div>
        </div>

        {/* Recent Activity Log (1 col on lg) */}
        <div className="space-y-6">
          <h3 className="text-sm font-extrabold tracking-wider text-gray-500 uppercase flex items-center gap-2">
            <Activity size={16} className="text-brand-secondary" />
            Recent Activity
          </h3>

          <div className={`p-6 rounded-2xl border min-h-[220px] ${
            isDark ? 'glass-panel-dark border-white/5' : 'glass-panel-light border-black/5'
          }`}>
            {recentLogs.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center py-10 text-gray-500">
                <FileCode size={32} className="opacity-40 mb-2" />
                <p className="text-xs font-bold uppercase tracking-wider">No logged activity</p>
                <p className="text-[10px] mt-0.5">Encrypt or Decrypt files to see history log.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentLogs.map((log) => (
                  <div key={log.id} className="flex items-center justify-between border-b border-white/5 pb-3 last:border-b-0 last:pb-0">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className={`p-2 rounded-lg shrink-0 ${
                        log.operation === 'encrypt'
                          ? log.status === 'success' ? 'bg-brand-primary/10 text-brand-primary' : 'bg-red-500/10 text-red-500'
                          : log.status === 'success' ? 'bg-brand-success/10 text-brand-success' : 'bg-red-500/10 text-red-500'
                      }`}>
                        {log.operation === 'encrypt' ? <Lock size={14} /> : <Unlock size={14} />}
                      </div>
                      <div className="flex flex-col overflow-hidden text-left">
                        <span className="text-xs font-semibold truncate max-w-[120px] sm:max-w-[200px] lg:max-w-[100px]">
                          {log.filename}
                        </span>
                        <span className="text-[10px] text-gray-500">
                          {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                    <div className="text-right flex flex-col items-end">
                      <span className={`text-[10px] font-bold uppercase ${
                        log.status === 'success' ? 'text-emerald-400' : 'text-red-400'
                      }`}>
                        {log.status}
                      </span>
                      <span className="text-[10px] text-gray-500">
                        {log.file_size ? formatBytes(log.file_size) : '0 Bytes'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {recentLogs.length > 0 && (
              <button
                onClick={() => setActiveTab('history')}
                className="w-full text-center text-[10px] font-extrabold text-brand-secondary hover:text-brand-primary uppercase tracking-wider block mt-4 border-t border-white/5 pt-3"
              >
                View Full Audit Logs &rarr;
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
