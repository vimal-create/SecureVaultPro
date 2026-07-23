import React, { useState, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { 
  UploadCloud, 
  FileCheck, 
  Unlock, 
  Eye, 
  EyeOff, 
  CheckCircle2, 
  X, 
  ShieldAlert
} from 'lucide-react';

export const Decrypt = () => {
  const { theme, refreshData } = useAuth();
  const { showToast } = useToast();
  
  const [file, setFile] = useState(null);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [decryptedFileUrl, setDecryptedFileUrl] = useState(null);
  const [decryptedFilename, setDecryptedFilename] = useState('');
  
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
      
      // Basic validation: must end in .enc
      if (!droppedFile.name.endsWith('.enc')) {
        showToast('Only .enc encrypted files are supported for decryption.', 'error');
        return;
      }
      
      setFile(droppedFile);
      resetState();
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0];
      
      if (!selectedFile.name.endsWith('.enc')) {
        showToast('Only .enc encrypted files are supported for decryption.', 'error');
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }
      
      setFile(selectedFile);
      resetState();
    }
  };

  const resetState = () => {
    setDecryptedFileUrl(null);
    setDecryptedFilename('');
    setProgress(0);
    setStatusMessage('');
  };

  const handleRemoveFile = () => {
    setFile(null);
    resetState();
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDecrypt = async (e) => {
    e.preventDefault();
    if (!file) {
      showToast('Please select an encrypted (.enc) file.', 'warning');
      return;
    }
    if (!password) {
      showToast('Please enter the decryption password.', 'warning');
      return;
    }

    setIsProcessing(true);
    setProgress(10);
    setStatusMessage('Reading secure cipher blocks...');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('password', password);

    try {
      setStatusMessage('Authenticating keys and deriving cryptographic block parameters...');
      const response = await axios.post('/api/decrypt', formData, {
        responseType: 'blob',
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setProgress(10 + Math.round(percentCompleted * 0.7));
        }
      });

      setProgress(90);
      setStatusMessage('Decrypting ciphertext and restoring bytes...');

      // Extract filename from Content-Disposition header
      const contentDisposition = response.headers['content-disposition'];
      let downloadName = file.name.endsWith('.enc') ? file.name.slice(0, -4) : `decrypted_${file.name}`;
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="(.+)"/);
        if (filenameMatch && filenameMatch[1]) {
          downloadName = filenameMatch[1];
        }
      }

      // Create blob file link
      const blob = new Blob([response.data]);
      const downloadUrl = window.URL.createObjectURL(blob);
      setDecryptedFileUrl(downloadUrl);
      setDecryptedFilename(downloadName);
      
      setProgress(100);
      setStatusMessage('Decryption successful. Payload decrypted.');
      showToast('File successfully decrypted!', 'success');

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
      
      // Since responseType is 'blob', Axios catches the error response as a Blob.
      // We can convert the blob back to JSON to read the exact backend error message!
      if (error.response && error.response.data instanceof Blob) {
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const errJson = JSON.parse(reader.result);
            showToast(errJson.detail || 'Decryption failed.', 'error');
          } catch (e) {
            showToast('Decryption failed. Incorrect password or corrupted payload.', 'error');
          }
        };
        reader.readAsText(error.response.data);
      } else {
        showToast('Decryption failed. Invalid credentials or corrupted cipher.', 'error');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const isDark = theme === 'dark';

  return (
    <div className="space-y-6 max-w-2xl mx-auto animate-fade-in text-left">
      <div>
        <h2 className="text-2xl font-black tracking-tight">Decrypt Mainframe</h2>
        <p className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          Restore encrypted `.enc` files. Decryption will only succeed if you provide the exact password used during the original encryption process.
        </p>
      </div>

      <div className={`p-6 rounded-2xl border backdrop-blur-md ${
        isDark ? 'glass-panel-dark border-white/5' : 'glass-panel-light border-black/5'
      }`}>
        <form onSubmit={handleDecrypt} className="space-y-6">
          {/* File Upload Zone */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Upload Secure Cipher File (.enc)</label>
            {!file ? (
              <div
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all ${
                  isDark 
                    ? 'border-white/10 hover:border-brand-success/50 hover:bg-brand-success/[0.02]' 
                    : 'border-black/10 hover:border-brand-success/50 hover:bg-brand-success/[0.02]'
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".enc"
                  className="hidden"
                />
                <UploadCloud size={40} className="text-brand-success/60" />
                <div className="text-center">
                  <p className="text-sm font-semibold">Drag and drop `.enc` file here, or click to browse</p>
                  <p className="text-xs text-gray-500 mt-1">Only files generated by SecureVault Pro (.enc) are supported</p>
                </div>
              </div>
            ) : (
              <div className={`p-4 rounded-xl border flex items-center justify-between ${
                isDark ? 'bg-white/5 border-white/5' : 'bg-black/5 border-black/5'
              }`}>
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="p-2.5 rounded-lg bg-brand-success/10 text-brand-success shrink-0">
                    <FileCheck size={22} />
                  </div>
                  <div className="flex flex-col overflow-hidden text-left">
                    <span className="text-sm font-semibold truncate pr-4">{file.name}</span>
                    <span className="text-xs text-gray-500 font-medium">
                      {formatBytes(file.size)} • Encrypted Blob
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

          {/* Decryption Password */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Enter Encryption Secret Phrase</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500 pointer-events-none">
                <Unlock size={16} />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password used to encrypt this file"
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
          </div>

          {/* Progress Indicators */}
          {progress > 0 && (
            <div className="space-y-2 border-t border-white/5 pt-4">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-gray-400">{statusMessage}</span>
                <span className="font-bold text-brand-success">{progress}%</span>
              </div>
              <div className="h-2 w-full bg-gray-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-brand-success transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Decrypt Button */}
          {!decryptedFileUrl ? (
            <button
              type="submit"
              disabled={!file || !password || isProcessing}
              className="w-full py-3 rounded-xl bg-brand-success text-slate-950 font-extrabold text-sm uppercase tracking-wider hover:opacity-95 active:scale-[0.99] transition-all disabled:opacity-30 disabled:pointer-events-none shadow-md shadow-brand-success/10"
            >
              {isProcessing ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  <span>Decrypting Block...</span>
                </div>
              ) : (
                <span>Execute File Decryption</span>
              )}
            </button>
          ) : (
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <a
                href={decryptedFileUrl}
                download={decryptedFilename}
                className="flex-1 py-3 rounded-xl bg-brand-primary text-slate-950 font-extrabold text-sm uppercase tracking-wider hover:opacity-95 text-center flex items-center justify-center gap-2 shadow-lg shadow-brand-primary/10"
              >
                <CheckCircle2 size={16} />
                Download Decrypted File
              </a>
              <button
                type="button"
                onClick={handleRemoveFile}
                className={`px-6 py-3 rounded-xl border font-bold text-sm uppercase tracking-wider hover:bg-white/5 transition-all ${
                  isDark ? 'border-white/10 text-gray-300' : 'border-black/10 text-gray-600'
                }`}
              >
                Decrypt Another File
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default Decrypt;
