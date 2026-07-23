import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import PasswordStrength from '../components/PasswordStrength';
import { 
  User, 
  Calendar, 
  Shield, 
  Activity, 
  KeyRound, 
  Eye, 
  EyeOff,
  CheckCircle,
  HardDrive
} from 'lucide-react';

export const Profile = () => {
  const { user, history, theme } = useAuth();
  const { showToast } = useToast();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  
  const isDark = theme === 'dark';

  // Derive stats synchronously from the global history context state
  const totalFiles = history.length;
  const successRate = history.length > 0
    ? Math.round((history.filter(l => l.status === 'success').length / history.length) * 100)
    : 100;

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!newPassword || !confirmPassword) {
      showToast('Please fill out both password fields.', 'warning');
      return;
    }
    if (newPassword.length < 8) {
      showToast('Password must be at least 8 characters.', 'warning');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('Passwords do not match.', 'warning');
      return;
    }

    setIsUpdating(true);
    try {
      await axios.post('/api/reset-password', {
        username: user.username,
        new_password: newPassword
      });
      showToast('Credentials updated successfully!', 'success');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      showToast(error.response?.data?.detail || 'Failed to update credentials.', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  const formatBytes = (bytes) => {
    if (!bytes || bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="space-y-8 animate-fade-in text-left">
      <div>
        <h2 className="text-2xl font-black tracking-tight">Operator Profile</h2>
        <p className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          View metadata statistics and manage your active security credentials.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Card: User Badge & Details */}
        <div className={`p-6 rounded-2xl border flex flex-col items-center text-center ${
          isDark ? 'glass-panel-dark border-white/5' : 'glass-panel-light border-black/5'
        }`}>
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center font-black text-2xl text-slate-900 shadow-xl mb-4 relative">
            {user?.username?.substring(0, 2).toUpperCase()}
            <span className="absolute bottom-0 right-0 w-5 h-5 bg-emerald-500 rounded-full border-2 border-[#0a0e17] flex items-center justify-center">
              <CheckCircle size={10} className="text-slate-900 stroke-[3]" />
            </span>
          </div>
          <h3 className="text-lg font-black">{user?.username}</h3>
          <span className="text-[10px] text-brand-primary font-extrabold uppercase tracking-wider mt-1 px-2.5 py-0.5 rounded-full bg-brand-primary/10 border border-brand-primary/20">
            System Administrator
          </span>

          <div className="w-full border-t border-white/5 my-6 pt-4 space-y-4 text-left">
            <div className="flex items-center gap-3 text-xs">
              <Calendar size={16} className="text-gray-500" />
              <div className="flex flex-col">
                <span className="text-gray-500 font-bold uppercase text-[9px] tracking-wider">Registered Since</span>
                <span className="font-semibold">{formatDate(user?.created_at)}</span>
              </div>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <Shield size={16} className="text-gray-500" />
              <div className="flex flex-col">
                <span className="text-gray-500 font-bold uppercase text-[9px] tracking-wider">Clearance Status</span>
                <span className="font-semibold">ACTIVE L3</span>
              </div>
            </div>
          </div>
        </div>

        {/* Middle Card: Statistics Summary */}
        <div className={`p-6 rounded-2xl border md:col-span-2 space-y-6 ${
          isDark ? 'glass-panel-dark border-white/5' : 'glass-panel-light border-black/5'
        }`}>
          <h3 className="text-sm font-extrabold tracking-wider text-gray-400 uppercase flex items-center gap-2">
            <Activity size={16} className="text-brand-secondary" />
            Mainframe Operational Summary
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className={`p-4 rounded-xl border ${isDark ? 'bg-white/[0.02] border-white/5' : 'bg-black/[0.02] border-black/5'}`}>
              <span className="text-[10px] text-gray-500 font-extrabold tracking-wider uppercase block">Secured Volume</span>
              <span className="text-xl font-black mt-1 block">{formatBytes(user?.total_encrypted_size)}</span>
              <span className="text-[10px] text-gray-500 mt-1 block">Total encrypted file sizes</span>
            </div>

            <div className={`p-4 rounded-xl border ${isDark ? 'bg-white/[0.02] border-white/5' : 'bg-black/[0.02] border-black/5'}`}>
              <span className="text-[10px] text-gray-500 font-extrabold tracking-wider uppercase block">Unlocked Volume</span>
              <span className="text-xl font-black mt-1 block">{formatBytes(user?.total_decrypted_size)}</span>
              <span className="text-[10px] text-gray-500 mt-1 block">Total decrypted file sizes</span>
            </div>

            <div className={`p-4 rounded-xl border ${isDark ? 'bg-white/[0.02] border-white/5' : 'bg-black/[0.02] border-black/5'}`}>
              <span className="text-[10px] text-gray-500 font-extrabold tracking-wider uppercase block">Total Operations</span>
              <span className="text-xl font-black mt-1 block">{totalFiles}</span>
              <span className="text-[10px] text-gray-500 mt-1 block">Total processed transactions</span>
            </div>

            <div className={`p-4 rounded-xl border ${isDark ? 'bg-white/[0.02] border-white/5' : 'bg-black/[0.02] border-black/5'}`}>
              <span className="text-[10px] text-gray-500 font-extrabold tracking-wider uppercase block">Success Rate</span>
              <span className="text-xl font-black mt-1 block">{successRate}%</span>
              <div className="h-1 w-full bg-gray-800 rounded-full mt-2 overflow-hidden">
                <div 
                  className={`h-full transition-all ${successRate > 90 ? 'bg-emerald-500' : 'bg-amber-500'}`} 
                  style={{ width: `${successRate}%` }} 
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Password Reset form */}
      <div className={`p-6 rounded-2xl border max-w-xl ${
        isDark ? 'glass-panel-dark border-white/5' : 'glass-panel-light border-black/5'
      }`}>
        <h3 className="text-sm font-extrabold tracking-wider text-gray-400 uppercase flex items-center gap-2 mb-4">
          <KeyRound size={16} className="text-brand-primary" />
          Update Security Credentials
        </h3>

        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">New Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={isUpdating}
                  className={`w-full pl-3 pr-10 py-2 rounded-xl border text-sm transition-all focus:outline-none focus:ring-1 ${
                    isDark 
                      ? 'bg-black/20 border-white/10 text-slate-100 placeholder-gray-600 focus:border-brand-primary' 
                      : 'bg-white/50 border-black/10 text-slate-800 placeholder-gray-400 focus:border-brand-secondary'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 focus:outline-none"
                >
                  {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Confirm New Password</label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={isUpdating}
                  className={`w-full pl-3 pr-10 py-2 rounded-xl border text-sm transition-all focus:outline-none focus:ring-1 ${
                    isDark 
                      ? 'bg-black/20 border-white/10 text-slate-100 placeholder-gray-600 focus:border-brand-primary' 
                      : 'bg-white/50 border-black/10 text-slate-800 placeholder-gray-400 focus:border-brand-secondary'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 focus:outline-none"
                >
                  {showConfirmPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>
          </div>

          {newPassword && <PasswordStrength password={newPassword} />}

          <button
            type="submit"
            disabled={!newPassword || !confirmPassword || isUpdating}
            className="w-fit px-6 py-2.5 rounded-xl bg-gradient-to-r from-brand-secondary to-brand-primary text-slate-900 font-extrabold text-xs uppercase tracking-wider hover:opacity-95 active:scale-[0.99] transition-all disabled:opacity-30 disabled:pointer-events-none shadow-md shadow-brand-primary/10"
          >
            {isUpdating ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
