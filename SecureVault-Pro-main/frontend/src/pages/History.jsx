import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { 
  Search, 
  Lock, 
  Unlock, 
  Trash2, 
  FileCode,
  Calendar,
  Layers,
  ChevronDown
} from 'lucide-react';

export const History = () => {
  const { history, refreshData, theme } = useAuth();
  const { showToast } = useToast();
  
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterOperation, setFilterOperation] = useState('all');

  const handleRefresh = async () => {
    try {
      setLoading(true);
      await refreshData();
      showToast('Audit trail refreshed successfully.', 'success');
    } catch (error) {
      showToast('Could not refresh transaction logs.', 'error');
    } finally {
      setLoading(false);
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
    const options = { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // Filter & Search Logic derived directly from global history state
  const filteredLogs = history.filter((log) => {
    const matchesSearch = log.filename.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterOperation === 'all' || log.operation === filterOperation;
    return matchesSearch && matchesFilter;
  });

  const isDark = theme === 'dark';

  return (
    <div className="space-y-6 animate-fade-in text-left">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight">Audit Logs</h2>
          <p className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            Audit trail of all cryptographic transformations completed under your authorization token.
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={loading}
          className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all ${
            isDark 
              ? 'bg-white/5 border-white/10 hover:bg-white/10 text-brand-primary' 
              : 'bg-black/5 border-black/10 hover:bg-black/10 text-brand-secondary'
          }`}
        >
          {loading ? 'Refreshing...' : 'Refresh Audit Trail'}
        </button>
      </div>

      {/* Filters bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500 pointer-events-none">
            <Search size={16} />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter by filename..."
            className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm transition-all focus:outline-none focus:ring-1 ${
              isDark 
                ? 'bg-black/20 border-white/10 text-slate-100 placeholder-gray-600 focus:border-brand-primary focus:ring-brand-primary/20' 
                : 'bg-white/50 border-black/10 text-slate-800 placeholder-gray-400 focus:border-brand-secondary focus:ring-brand-secondary/20'
            }`}
          />
        </div>

        {/* Filter Operations */}
        <div className="relative">
          <select
            value={filterOperation}
            onChange={(e) => setFilterOperation(e.target.value)}
            className={`pl-4 pr-10 py-2.5 rounded-xl border text-sm appearance-none font-semibold transition-all focus:outline-none focus:ring-1 ${
              isDark 
                ? 'bg-black/20 border-white/10 text-slate-100 focus:border-brand-primary focus:ring-brand-primary/20' 
                : 'bg-white/50 border-black/10 text-slate-800 focus:border-brand-secondary focus:ring-brand-secondary/20'
            }`}
          >
            <option value="all">All Operations</option>
            <option value="encrypt">Encrypt Only</option>
            <option value="decrypt">Decrypt Only</option>
          </select>
          <span className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 pointer-events-none">
            <ChevronDown size={14} />
          </span>
        </div>
      </div>

      {/* Audit Logs Table */}
      <div className={`rounded-2xl border overflow-hidden ${
        isDark ? 'glass-panel-dark border-white/5 bg-[#0a0e17]/40' : 'glass-panel-light border-black/5 bg-white/40'
      }`}>
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Accessing Logs...</p>
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-20 text-gray-500">
            <FileCode size={40} className="opacity-40 mb-3" />
            <p className="text-sm font-bold uppercase tracking-wider">No matching operations</p>
            <p className="text-xs mt-1">Try expanding your search criteria or perform file operations first.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className={`border-b text-[10px] font-bold uppercase tracking-widest ${
                  isDark ? 'bg-white/[0.02] border-white/5 text-gray-500' : 'bg-black/[0.02] border-black/5 text-gray-400'
                }`}>
                  <th className="px-6 py-4">Filename</th>
                  <th className="px-6 py-4">Operation</th>
                  <th className="px-6 py-4">File Size</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className={`transition-colors ${
                    isDark ? 'hover:bg-white/[0.01]' : 'hover:bg-black/[0.01]'
                  }`}>
                    <td className="px-6 py-4 font-semibold truncate max-w-[200px] sm:max-w-[300px]">
                      {log.filename}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border ${
                        log.operation === 'encrypt'
                          ? 'bg-brand-primary/10 border-brand-primary/20 text-brand-primary'
                          : 'bg-brand-success/10 border-brand-success/20 text-brand-success'
                      }`}>
                        {log.operation === 'encrypt' ? <Lock size={10} /> : <Unlock size={10} />}
                        {log.operation}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs">
                      {log.file_size ? formatBytes(log.file_size) : '0 Bytes'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-bold uppercase ${
                        log.status === 'success' ? 'text-emerald-400' : 'text-red-400'
                      }`}>
                        {log.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-500 font-medium">
                      {formatDate(log.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default History;
