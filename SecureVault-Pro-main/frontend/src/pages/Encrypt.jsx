import React, { useState, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { 
  UploadCloud, 
  File, 
  Lock, 
  Eye, 
  EyeOff, 
  CheckCircle2, 
  X, 
  ShieldAlert
} from 'lucide-react';

export const Encrypt = () => {
  const { theme, refreshData } = useAuth();
  const { showToast } = useToast();
  
  const [file, setFile] = useState(null);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [encryptedFileUrl, setEncryptedFileUrl] = useState(null);
  const [encryptedFilename, setEncryptedFilename] = useState('');
  
  const fileInputRef = useRef(null);

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      setFile(droppedFile);
      resetState();
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
      resetState();
    }
  };

  const resetState = () => {
    setEncryptedFileUrl(null);
    setEncryptedFilename('');
    setProgress(0);
    setStatusMessage('');
  };

  const handleRemoveFile = () => {
    setFile(null);
    resetState();
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleEncrypt = async (e) => {
    e.preventDefault();
    if (!file) {
      showToast('Please select a file to encrypt.', 'warning');
      return;
    }
    if (!password) {
      showToast('Please set an encryption password.', 'warning');
      return;
    }

    setIsProcessing(true);
    setProgress(10);
    setStatusMessage('Preparing file for encryption pipeline...');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('password', password);

    try {
      setStatusMessage('Encrypting payload and transferring to secure node...');
      const response = await axios.post('/api/encrypt', formData, {
        responseType: 'blob',
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          // Map upload progress from 10% to 80%
          setProgress(10 + Math.round(percentCompleted * 0.7));
        }
      });

      setProgress(90);
      setStatusMessage('Finalizing cryptography cipher blocks...');

      // Extract filename from Content-Disposition header if available
      const contentDisposition = response.headers['content-disposition'];
      let downloadName = `${file.name}.enc`;
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="(.+)"/);
        if (filenameMatch && filenameMatch[1]) {
          downloadName = filenameMatch[1];
        }
      }

      // Create download link
      const blob = new Blob([response.data], { type: 'application/octet-stream' });
      const downloadUrl = window.URL.createObjectURL(blob);
      setEncryptedFileUrl(downloadUrl);
      setEncryptedFilename(downloadName);
      
      setProgress(100);
      setStatusMessage('Encryption completed. File secured.');
      showToast('File successfully encrypted!', 'success');
      
      // Refresh global states and history trail in background
      await refreshData();

      // Auto trigger download
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', downloadName);
      document.body.appendChild(link);
      link.click();
      link.remove();

    } catch (error) {
      console.error(error);
      setProgress(0);
      setStatusMessage('');
      showToast('Encryption failed. Verify server is online and try again.', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const isDark = theme === 'dark';

  return (
    <div className="space-y-6 max-w-2xl mx-auto animate-fade-in text-left">
      <div>
        <h2 className="text-2xl font-black tracking-tight">Encrypt Mainframe</h2>
        <p className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          Safeguard your files with AES-256 cryptography. The resulting cipher blocks cannot be decrypted without the exact password.
        </p>
      </div>

      <div className={`p-6 rounded-2xl border backdrop-blur-md ${
        isDark ? 'glass-panel-dark border-white/5' : 'glass-panel-light border-black/5'
      }`}>
        <form onSubmit={handleEncrypt} className="space-y-6">
          {/* File Upload zone */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Select Target File</label>
            {!file ? (
              <div
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all ${
                  isDark 
                    ? 'border-white/10 hover:border-brand-primary/50 hover:bg-brand-primary/[0.02]' 
                    : 'border-black/10 hover:border-brand-secondary/50 hover:bg-brand-secondary/[0.02]'
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                />
                <UploadCloud size={40} className={isDark ? 'text-brand-primary/60' : 'text-brand-secondary/60'} />
                <div className="text-center">
                  <p className="text-sm font-semibold">Drag and drop file here, or click to browse</p>
                  <p className="text-xs text-gray-500 mt-1">Supports images, PDFs, ZIPs, executables, audio, video and code files up to 50MB</p>
                </div>
              </div>
            ) : (
              <div className={`p-4 rounded-xl border flex items-center justify-between ${
                isDark ? 'bg-white/5 border-white/5' : 'bg-black/5 border-black/5'
              }`}>
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className={`p-2.5 rounded-lg shrink-0 ${isDark ? 'bg-white/5 text-brand-primary' : 'bg-black/5 text-brand-secondary'}`}>
                    <File size={22} />
                  </div>
                  <div className="flex flex-col overflow-hidden text-left">
                    <span className="text-sm font-semibold truncate pr-4">{file.name}</span>
                    <span className="text-xs text-gray-500 font-medium">
                      {formatBytes(file.size)} • {file.type || 'Binary Block'}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveFile}
                  disabled={isProcessing}
                  className="p-1 rounded-lg hover:bg-red-500/10 text-red-400 transition-colors focus:outline-none"
                >
                  <X size={18} />
                </button>
              </div>
            )}
          </div>

          {/* Encryption Password */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Set Encryption Secret Phrase</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500 pointer-events-none">
                <Lock size={16} />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Secure phrase (write this down - cannot be recovered)"
                disabled={isProcessing}
                className={`w-full pl-10 pr-10 py-2.5 rounded-xl border text-sm transition-all focus:outline-none focus:ring-1 ${
                  isDark 
                    ? 'bg-black/20 border-white/10 text-slate-100 placeholder-gray-600 focus:border-brand-primary focus:ring-brand-primary/20' 
                    : 'bg-white/50 border-black/10 text-slate-800 placeholder-gray-400 focus:border-brand-secondary focus:ring-brand-secondary/20'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                disabled={isProcessing}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-300 transition-colors focus:outline-none"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <p className="text-[10px] text-gray-500 leading-normal">
              WARNING: SecureVault Pro does not store this password. If you lose this password, the file cannot be decrypted.
            </p>
          </div>

          {/* Progress Indicators */}
          {progress > 0 && (
            <div className="space-y-2 border-t border-white/5 pt-4">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-gray-400">{statusMessage}</span>
                <span className="font-bold text-brand-primary">{progress}%</span>
              </div>
              <div className="h-2 w-full bg-gray-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-brand-secondary to-brand-primary transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Trigger Button */}
          {!encryptedFileUrl ? (
            <button
              type="submit"
              disabled={!file || !password || isProcessing}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-brand-secondary to-brand-primary text-slate-900 font-extrabold text-sm uppercase tracking-wider hover:opacity-95 active:scale-[0.99] transition-all disabled:opacity-30 disabled:pointer-events-none shadow-md shadow-brand-primary/10"
            >
              {isProcessing ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
                  <span>Securing Payload...</span>
                </div>
              ) : (
                <span>Execute File Encryption</span>
              )}
            </button>
          ) : (
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <a
                href={encryptedFileUrl}
                download={encryptedFilename}
                className="flex-1 py-3 rounded-xl bg-brand-success text-slate-950 font-extrabold text-sm uppercase tracking-wider hover:opacity-95 text-center flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/10"
              >
                <CheckCircle2 size={16} />
                Download Encrypted File
              </a>
              <button
                type="button"
                onClick={handleRemoveFile}
                className={`px-6 py-3 rounded-xl border font-bold text-sm uppercase tracking-wider hover:bg-white/5 transition-all ${
                  isDark ? 'border-white/10 text-gray-300' : 'border-black/10 text-gray-600'
                }`}
              >
                Encrypt Another File
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default Encrypt;
