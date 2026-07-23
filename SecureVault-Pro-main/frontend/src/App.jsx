import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './components/Toast';
import Layout from './components/Layout';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import Encrypt from './pages/Encrypt';
import Decrypt from './pages/Decrypt';
import History from './pages/History';
import Profile from './pages/Profile';

const AppContent = () => {
  const { token, loading } = useAuth();
  const [authScreen, setAuthScreen] = useState('login'); // 'login' | 'signup' | 'forgot'
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'encrypt' | 'decrypt' | 'history' | 'profile'

  if (loading) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#0a0e17] text-white">
        <div className="w-10 h-10 border-4 border-brand-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-gray-500 font-bold tracking-widest uppercase mt-4">Initializing Vault Systems...</p>
      </div>
    );
  }

  // Guest view routing
  if (!token) {
    if (authScreen === 'signup') {
      return <Signup onLoginLink={() => setAuthScreen('login')} />;
    }
    if (authScreen === 'forgot') {
      return <ForgotPassword onLoginLink={() => setAuthScreen('login')} />;
    }
    return (
      <Login 
        onSignupLink={() => setAuthScreen('signup')} 
        onForgotLink={() => setAuthScreen('forgot')}
        onLoginSuccess={() => setActiveTab('dashboard')} 
      />
    );
  }

  // Authenticated view routing
  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {activeTab === 'dashboard' && <Dashboard setActiveTab={setActiveTab} />}
      {activeTab === 'encrypt' && <Encrypt />}
      {activeTab === 'decrypt' && <Decrypt />}
      {activeTab === 'history' && <History />}
      {activeTab === 'profile' && <Profile />}
    </Layout>
  );
};

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
