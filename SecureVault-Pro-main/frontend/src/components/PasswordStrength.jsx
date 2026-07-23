import React from 'react';
import { Check, X } from 'lucide-react';

export const PasswordStrength = ({ password = '' }) => {
  const getCriteria = (pwd) => {
    return {
      length: pwd.length >= 8,
      uppercase: /[A-Z]/.test(pwd),
      lowercase: /[a-z]/.test(pwd),
      number: /[0-9]/.test(pwd),
      special: /[^A-Za-z0-9]/.test(pwd),
    };
  };

  const criteria = getCriteria(password);
  const passedCount = Object.values(criteria).filter(Boolean).length;

  const getStrengthLabel = (count) => {
    if (count === 0) return { label: 'Empty', color: 'bg-gray-700', text: 'text-gray-500' };
    if (count <= 2) return { label: 'Weak', color: 'bg-red-500', text: 'text-red-400' };
    if (count <= 4) return { label: 'Medium', color: 'bg-amber-500', text: 'text-amber-400' };
    return { label: 'Strong', color: 'bg-emerald-500', text: 'text-emerald-400' };
  };

  const strength = getStrengthLabel(passedCount);

  return (
    <div className="mt-2 space-y-2 text-left">
      <div className="flex justify-between items-center text-xs">
        <span className="text-gray-400 dark:text-gray-400">Password Strength:</span>
        <span className={`font-semibold ${strength.text}`}>{strength.label}</span>
      </div>
      
      {/* Progress Bar */}
      <div className="h-1.5 w-full bg-gray-800 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${strength.color}`}
          style={{ width: `${(passedCount / 5) * 100}%` }}
        />
      </div>

      {/* Checklist */}
      <div className="grid grid-cols-2 gap-y-1 gap-x-2 pt-1 border-t border-white/5">
        <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
          {criteria.length ? (
            <Check size={10} className="text-emerald-400 shrink-0" />
          ) : (
            <X size={10} className="text-red-400 shrink-0" />
          )}
          <span className={criteria.length ? 'text-emerald-400/90' : ''}>8+ Characters</span>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
          {criteria.uppercase ? (
            <Check size={10} className="text-emerald-400 shrink-0" />
          ) : (
            <X size={10} className="text-red-400 shrink-0" />
          )}
          <span className={criteria.uppercase ? 'text-emerald-400/90' : ''}>Uppercase</span>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
          {criteria.lowercase ? (
            <Check size={10} className="text-emerald-400 shrink-0" />
          ) : (
            <X size={10} className="text-red-400 shrink-0" />
          )}
          <span className={criteria.lowercase ? 'text-emerald-400/90' : ''}>Lowercase</span>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
          {criteria.number ? (
            <Check size={10} className="text-emerald-400 shrink-0" />
          ) : (
            <X size={10} className="text-red-400 shrink-0" />
          )}
          <span className={criteria.number ? 'text-emerald-400/90' : ''}>Number</span>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-gray-400 col-span-2">
          {criteria.special ? (
            <Check size={10} className="text-emerald-400 shrink-0" />
          ) : (
            <X size={10} className="text-red-400 shrink-0" />
          )}
          <span className={criteria.special ? 'text-emerald-400/90' : ''}>Special Character (!@#$ etc.)</span>
        </div>
      </div>
    </div>
  );
};

export default PasswordStrength;
