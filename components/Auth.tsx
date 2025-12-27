
import React, { useState } from 'react';
import { UserProfile } from '../types';
import { mockDb } from '../services/mockDb';

interface AuthProps {
  onLogin: (user: UserProfile) => void;
}

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [refCode, setRefCode] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const users = mockDb.getUsers();
    const existingUser = users.find(u => u.email === email);

    if (isLogin) {
      if (existingUser) {
        if (existingUser.password === password) {
          mockDb.addLog({
             user_email: email,
             action_type: 'login',
             details: `User logged in successfully`
          });
          onLogin(existingUser);
        } else {
          setError('Incorrect password for this email. (Permanent Account Rule)');
        }
      } else {
        setError('This is a demo. Please register first to create your permanent account.');
      }
    } else {
      if (!termsAccepted) {
        setError('You must accept the Terms & Conditions to create an account.');
        return;
      }

      if (existingUser) {
        setError('Email already exists. Please login instead.');
        return;
      }

      const newUser: UserProfile = {
        id: Math.random().toString(36).substr(2, 9),
        email,
        password,
        role: 'user',
        wc_balance: 0,
        naira_balance: 0,
        referral_code: email.split('@')[0].toUpperCase() + Math.floor(100 + Math.random() * 900),
        referred_by: refCode || undefined,
        terms_accepted: true,
        terms_accepted_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
      };

      const updatedUsers = [...users, newUser];
      localStorage.setItem('we_users', JSON.stringify(updatedUsers));
      mockDb.addLog({
         user_email: email,
         action_type: 'registration',
         details: `New user registered with permanent password`
      });
      onLogin(newUser);
    }
  };

  return (
    <div className="min-h-[90vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-[2rem] shadow-2xl overflow-hidden border border-slate-100 transition-all duration-500">
        <div className="fintech-gradient p-10 text-white text-center relative">
          <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-10 pointer-events-none">
             <div className="absolute -top-10 -left-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
             <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
          </div>
          <h2 className="text-4xl font-black tracking-tight mb-2">WealthEarn</h2>
          <div className="space-y-2 relative z-10">
            {isLogin ? (
              <p className="text-blue-50 opacity-90 text-sm font-semibold tracking-wide uppercase">Welcome back to WealthEarn</p>
            ) : (
              <>
                <p className="text-blue-50 opacity-90 text-sm font-semibold tracking-wide uppercase">Join the Future of Wealth</p>
                <div className="pt-4 flex flex-col items-center gap-2">
                   <div className="flex items-center gap-2 text-[10px] font-black bg-white/10 px-3 py-1 rounded-full border border-white/20">
                      <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
                      DAILY EARNINGS
                   </div>
                   <p className="text-xs text-blue-100 max-w-[250px] font-medium leading-relaxed">
                     Once registered, your email and password are permanent. Please use valid credentials.
                   </p>
                </div>
              </>
            )}
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-xs font-bold border border-red-100 animate-in fade-in slide-in-from-top-2">
              <span className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                {error}
              </span>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
            <input
              type="email"
              required
              className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 focus:outline-none focus:border-blue-500 transition-all font-bold text-slate-700 placeholder:font-normal"
              placeholder="e.g. name@domain.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Password</label>
            <input
              type="password"
              required
              className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 focus:outline-none focus:border-blue-500 transition-all font-bold text-slate-700 placeholder:font-normal"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {!isLogin && (
            <>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Referral Code (Optional)</label>
                <input
                  type="text"
                  className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 focus:outline-none focus:border-blue-500 transition-all font-black text-blue-600 uppercase tracking-widest placeholder:font-normal placeholder:tracking-normal"
                  placeholder="e.g. WEAL500"
                  value={refCode}
                  onChange={(e) => setRefCode(e.target.value)}
                />
              </div>

              <div className="flex items-start space-x-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="flex items-center h-5 mt-0.5">
                  <input
                    id="terms"
                    type="checkbox"
                    required
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="w-5 h-5 text-blue-600 border-slate-300 rounded-lg focus:ring-blue-500 cursor-pointer"
                  />
                </div>
                <label htmlFor="terms" className="text-[11px] font-semibold text-slate-500 leading-tight">
                  I confirm that I am at least 18 years old and I agree to the{' '}
                  <button 
                    type="button"
                    onClick={() => setShowTermsModal(true)}
                    className="text-blue-600 font-black hover:underline decoration-2 underline-offset-2"
                  >
                    WealthEarn Terms & Conditions
                  </button>
                </label>
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={!isLogin && !termsAccepted}
            className={`w-full py-5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-black text-lg rounded-2xl shadow-xl shadow-blue-100 transition-all active:scale-95 disabled:opacity-50 disabled:shadow-none disabled:active:scale-100 flex items-center justify-center gap-2`}
          >
            {isLogin ? 'Log In to Dashboard' : 'Create My Account'}
            {!isLogin && <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>}
          </button>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
                setTermsAccepted(false);
              }}
              className="text-xs text-slate-400 hover:text-blue-600 font-black uppercase tracking-widest transition-colors flex items-center justify-center gap-2 mx-auto"
            >
              {isLogin ? (
                <>New to WealthEarn? <span className="text-blue-600">Sign Up Free</span></>
              ) : (
                <>Already have an account? <span className="text-blue-600">Log In</span></>
              )}
            </button>
          </div>
        </form>

        {!isLogin && (
          <div className="p-6 bg-slate-50 border-t border-slate-100 grid grid-cols-2 gap-4 text-center">
             <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Withdrawals</p>
                <p className="text-xs font-bold text-slate-700">Daily Fast-Payout</p>
             </div>
             <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Exchange Rate</p>
                <p className="text-xs font-bold text-slate-700">1 WC = ₦10</p>
             </div>
          </div>
        )}
      </div>

      {/* Terms and Conditions Modal (same content as before) */}
      {showTermsModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
           <div className="bg-white w-full max-w-xl rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[85vh] border border-slate-200">
            {/* ... Content truncated for brevity, same as previous T&C text ... */}
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Terms & Conditions</h3>
                <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mt-1">Version 1.2 • Nigerian Legal Compliance</p>
              </div>
              <button onClick={() => setShowTermsModal(false)} className="p-2.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-2xl shadow-sm transition-all active:scale-90">
                <svg className="w-5 h-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-10 space-y-8 text-slate-600 custom-scrollbar">
               {/* Simplified T&C sections for this code block */}
               <section><h4 className="font-black text-slate-800 text-sm uppercase mb-2">1. Permanent Accounts</h4><p className="text-xs">Once registered, your password cannot be reset in this demo. Please memorize it.</p></section>
               <section><h4 className="font-black text-slate-800 text-sm uppercase mb-2">2. Digital Currency</h4><p className="text-xs">1 WC = 10 Naira. WC is internal only.</p></section>
               {/* Rest of full T&C text here... */}
            </div>
            <div className="p-8 bg-slate-50 border-t border-slate-100">
              <button onClick={() => {setTermsAccepted(true); setShowTermsModal(false);}} className="w-full py-5 bg-blue-600 text-white font-black text-lg rounded-2xl shadow-xl hover:bg-blue-700 transition-all">I AGREE & CONTINUE</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Auth;
