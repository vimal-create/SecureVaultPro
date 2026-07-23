import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import PasswordStrength from '../components/PasswordStrength';
import { Eye, EyeOff, Lock, User, ShieldCheck } from 'lucide-react';

export const Signup = ({ onLoginLink }) => {
  const { signup, theme } = useAuth();
  const { showToast } = useToast();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Simple validation checks on submission
  const validateForm = () => {
    if (username.length < 3) {
      showToast('Username must be at least 3 characters.', 'warning');
      return false;
    }
    if (password.length < 8) {
      showToast('Password must be at least 8 characters.', 'warning');
      return false;
    }
    if (password !== confirmPassword) {
      showToast('Passwords do not match.', 'warning');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await signup(username, password, confirmPassword);
      showToast('Account created successfully! Redirecting to login...', 'success');
      setTimeout(() => {
        onLoginLink();
      }, 1500);
    } catch (error) {
      const msg = error.response?.data?.detail || 'Registration failed. Username may be taken.';
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isDark = theme === 'dark';

  return (
    <div className={`min-h-screen w-full flex items-center justify-center p-4 transition-colors duration-300 ${
      isDark ? 'bg-bg-dark grid-bg-dark text-slate-100' : 'bg-bg-light grid-bg-light text-slate-800'
    }`}>
      {/* Background Glows */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-brand-primary/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-brand-secondary/15 rounded-full blur-[100px] pointer-events-none" />

      {/* Card */}
      <div className={`w-full max-w-md rounded-2xl border p-8 relative overflow-hidden backdrop-blur-xl transition-all duration-300 ${
        isDark ? 'glass-panel-dark border-white/5 shadow-2xl' : 'glass-panel-light border-black/5 shadow-xl'
      }`}>
        {isDark && (
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-brand-primary to-transparent animate-[scanline_3s_ease-in-out_infinite]" />
        )}

        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="p-3.5 rounded-2xl bg-gradient-to-tr from-brand-secondary to-brand-primary text-slate-900 shadow-lg shadow-brand-primary/20 mb-4">
            <ShieldCheck size={32} className="stroke-[2.2]" />
          </div>
          <h1 className="text-2xl font-black tracking-wide uppercase bg-gradient-to-r from-brand-primary to-brand-secondary bg-clip-text text-transparent">
            Create Account
          </h1>
          <p className="text-xs text-gray-500 font-semibold tracking-wider mt-1.5 uppercase">
            Enroll new operator credentials
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
              Username
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500 pointer-events-none">
                <User size={16} />
              </span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="new_operator_name"
                disabled={isSubmitting}
                className={`w-full pl-10 pr-4 py-2 rounded-xl border text-sm transition-all focus:outline-none focus:ring-1 ${
                  isDark 
                    ? 'bg-black/20 border-white/10 text-slate-100 placeholder-gray-600 focus:border-brand-primary focus:ring-brand-primary/20' 
                    : 'bg-white/50 border-black/10 text-slate-800 placeholder-gray-400 focus:border-brand-secondary focus:ring-brand-secondary/20'
                }`}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500 pointer-events-none">
                <Lock size={16} />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={isSubmitting}
                className={`w-full pl-10 pr-10 py-2 rounded-xl border text-sm transition-all focus:outline-none focus:ring-1 ${
                  isDark 
                    ? 'bg-black/20 border-white/10 text-slate-100 placeholder-gray-600 focus:border-brand-primary focus:ring-brand-primary/20' 
                    : 'bg-white/50 border-black/10 text-slate-800 placeholder-gray-400 focus:border-brand-secondary focus:ring-brand-secondary/20'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-300 transition-colors focus:outline-none"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
              Confirm Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500 pointer-events-none">
                <Lock size={16} />
              </span>
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                disabled={isSubmitting}
                className={`w-full pl-10 pr-10 py-2 rounded-xl border text-sm transition-all focus:outline-none focus:ring-1 ${
                  isDark 
                    ? 'bg-black/20 border-white/10 text-slate-100 placeholder-gray-600 focus:border-brand-primary focus:ring-brand-primary/20' 
                    : 'bg-white/50 border-black/10 text-slate-800 placeholder-gray-400 focus:border-brand-secondary focus:ring-brand-secondary/20'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-300 transition-colors focus:outline-none"
              >
                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Dynamic Password Strength Indicator */}
          {password && <PasswordStrength password={password} />}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-brand-secondary to-brand-primary text-slate-900 font-extrabold text-sm uppercase tracking-wider hover:opacity-95 active:scale-[0.99] transition-all disabled:opacity-50 disabled:pointer-events-none shadow-md shadow-brand-primary/10 mt-4"
          >
            {isSubmitting ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
                <span>Registering...</span>
              </div>
            ) : (
              <span>Register Account</span>
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-5 text-center">
          <p className="text-xs text-gray-500">
            Already registered?{' '}
            <button
              onClick={onLoginLink}
              className="font-bold text-brand-primary hover:text-brand-secondary transition-colors focus:outline-none"
            >
              Sign In Here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
