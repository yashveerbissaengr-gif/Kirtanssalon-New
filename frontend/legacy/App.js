import React, { useState, useEffect, createContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import '@/App.css';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import BookingPage from './pages/BookingPage';
import CustomerDashboard from './pages/CustomerDashboard';
import DashboardPage from './pages/DashboardPage';
import FeedbackPage from './pages/FeedbackPage';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const AuthContext = createContext(null);

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initData();
    checkAuth();
  }, []);

  const initData = async () => {
    try { await axios.post(`${API}/init-data`); } catch (e) { /* already seeded */ }
  };

  const checkAuth = async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const res = await axios.get(`${API}/auth/me`, { headers: { Authorization: `Bearer ${token}` } });
        setUser(res.data);
      } catch { localStorage.removeItem('token'); }
    }
    setLoading(false);
  };

  const login = (token, userData) => {
    localStorage.setItem('token', token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    toast.success('Logged out');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F9F5EF]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-[#008F53] border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-[#999] tracking-widest uppercase">Loading</span>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, checkAuth }}>
      <div className="App">
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={user ? <Navigate to="/my-account" /> : <LoginPage />} />
            <Route path="/signup" element={user ? <Navigate to="/my-account" /> : <SignupPage />} />
            <Route path="/book" element={user ? <BookingPage /> : <Navigate to="/login" />} />
            <Route path="/my-account" element={user ? <CustomerDashboard /> : <Navigate to="/login" />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/feedback" element={<FeedbackPage />} />
          </Routes>
        </BrowserRouter>
        <Toaster position="top-right" richColors />
      </div>
    </AuthContext.Provider>
  );
}

export default App;
