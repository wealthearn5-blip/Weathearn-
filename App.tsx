
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { SpeedInsights } from '@vercel/speed-insights/react';
import Layout from './components/Layout';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import Investment from './components/Investment';
import ReferralPage from './components/ReferralPage';
import Wallet from './components/Wallet';
import AdminDashboard from './components/AdminDashboard';
import AdminLogin from './components/AdminLogin';
import { UserProfile } from './types';
import { mockDb } from './services/mockDb';
import { ADMIN_EMAIL } from './constants';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    mockDb.init();
    const storedUser = localStorage.getItem('we_current_user');
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }
    
    // Check for admin session
    const storedAdmin = sessionStorage.getItem('we_admin_session');
    if (storedAdmin === 'active') {
      setIsAdminLoggedIn(true);
    }

    setLoading(false);

    // Initial earnings check
    mockDb.processEarnings();
    
    // Check earnings every 1 minute for the demo
    const interval = setInterval(() => {
      mockDb.processEarnings();
      // Update UI if current user is logged in
      if (storedUser) {
        const uId = JSON.parse(storedUser).id;
        const freshUser = mockDb.getUsers().find(u => u.id === uId);
        if (freshUser) {
          setCurrentUser(freshUser);
        }
      }
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const handleLogin = (user: UserProfile) => {
    setCurrentUser(user);
    localStorage.setItem('we_current_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('we_current_user');
  };

  const handleAdminAuth = () => {
    setIsAdminLoggedIn(true);
    sessionStorage.setItem('we_admin_session', 'active');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-blue-700">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-700 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="font-semibold">Loading WealthEarn...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <Layout user={currentUser} onLogout={handleLogout}>
        <Routes>
          <Route path="/" element={currentUser ? <Navigate to="/dashboard" /> : <Auth onLogin={handleLogin} />} />
          
          {currentUser && (
            <>
              <Route path="/dashboard" element={<Dashboard user={currentUser} refreshUser={() => {
                 const u = mockDb.getUsers().find(x => x.id === currentUser.id);
                 if(u) setCurrentUser(u);
              }} />} />
              <Route path="/invest" element={<Investment user={currentUser} refreshUser={() => {
                 const u = mockDb.getUsers().find(x => x.id === currentUser.id);
                 if(u) setCurrentUser(u);
              }} />} />
              <Route path="/referrals" element={<ReferralPage user={currentUser} />} />
              <Route path="/wallet" element={<Wallet user={currentUser} refreshUser={() => {
                 const u = mockDb.getUsers().find(x => x.id === currentUser.id);
                 if(u) setCurrentUser(u);
              }} />} />
            </>
          )}

          {/* ADMIN ROUTES - VISIBLE BUT LOCKED */}
          <Route 
            path="/admin" 
            element={isAdminLoggedIn ? <AdminDashboard /> : <AdminLogin onSuccess={handleAdminAuth} />} 
          />
          <Route 
            path="/admin/reports" 
            element={isAdminLoggedIn ? <AdminDashboard /> : <AdminLogin onSuccess={handleAdminAuth} />} 
          />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Layout>
      <SpeedInsights />
    </Router>
  );
};

export default App;
