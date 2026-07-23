import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
axios.defaults.baseURL = API_BASE_URL;

// Register a global Axios request interceptor to dynamically retrieve the latest token
// directly from localStorage. This prevents race conditions with asynchronous React state updates.
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('sv_token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    } else {
      delete config.headers['Authorization'];
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('sv_token'));
  const [user, setUser] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState(localStorage.getItem('sv_theme') || 'dark');

  // Helper method to fetch both profile statistics and history logs concurrently
  const refreshData = async () => {
    try {
      const [profileRes, historyRes] = await Promise.all([
        axios.get('/api/profile'),
        axios.get('/api/history')
      ]);
      setUser(profileRes.data);
      setHistory(historyRes.data);
    } catch (error) {
      console.error('Failed to sync SecureVault mainframe data:', error);
    }
  };

  const fetchProfile = async () => {
    try {
      const response = await axios.get('/api/profile');
      setUser(response.data);
    } catch (error) {
      console.error('Failed to fetch profile:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  // Configure axios authorization headers
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      localStorage.setItem('sv_token', token);
      
      // On page load/refresh, fetch all statistics and logs concurrently before resolving loading state
      if (!user || history.length === 0) {
        refreshData().finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    } else {
      delete axios.defaults.headers.common['Authorization'];
      localStorage.removeItem('sv_token');
      setUser(null);
      setHistory([]);
      setLoading(false);
    }
  }, [token]);

  // Handle theme transitions
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light-theme');
      root.style.backgroundColor = '#0a0e17';
      root.style.color = '#f8fafc';
    } else {
      root.classList.remove('dark');
      root.classList.add('light-theme');
      root.style.backgroundColor = '#f8fafc';
      root.style.color = '#0f172a';
    }
    localStorage.setItem('sv_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const login = async (username, password) => {
    // Set loading state to true during authorization transition
    setLoading(true);
    try {
      const response = await axios.post('/api/login', {
        username,
        password,
      });

      console.log("LOGIN RESPONSE:", response.data);
      const access_token = response.data.access_token;

      // Save token to localStorage immediately (synchronously) to prevent state synchronization lag
      localStorage.setItem('sv_token', access_token);

      // Configure Axios headers immediately (synchronously)
      axios.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;

      // Pre-fetch user profile and logs immediately to populate stats before redirection/rendering
      await refreshData();

      // Set token state to complete auth initialization
      setToken(access_token);

      return response.data;
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const signup = async (username, password, confirmPassword) => {
    const response = await axios.post('/api/signup', {
      username,
      password,
      confirm_password: confirmPassword,
    });
    return response.data;
  };

  const resetPassword = async (username, newPassword) => {
    const response = await axios.post('/api/reset-password', {
      username,
      new_password: newPassword,
    });
    return response.data;
  };

  const logout = () => {
    localStorage.removeItem('sv_token');
    delete axios.defaults.headers.common['Authorization'];
    setToken(null);
    setUser(null);
    setHistory([]);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        history,
        loading,
        theme,
        toggleTheme,
        login,
        signup,
        resetPassword,
        logout,
        fetchProfile,
        refreshData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
