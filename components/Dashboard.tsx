
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserProfile, ActiveInvestment } from '../types';
import { mockDb } from '../services/mockDb';
import { WalletIcon, ChartIcon } from './Icons';

const Dashboard: React.FC<{ user: UserProfile; refreshUser: () => void }> = ({ user, refreshUser }) => {
  const [activeInvestments, setActiveInvestments] = useState<ActiveInvestment[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const invs = mockDb.getInvestments().filter(i => i.user_id === user.id && i.is_active);
    setActiveInvestments(invs);
  }, [user.id]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Live Status Indicator */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
          </span>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">System Live • v1.0.0</span>
        </div>
        <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest bg-blue-50 px-2 py-0.5 rounded-full">Server: NG-Lagos-01</span>
      </div>

      {/* Balances Card */}
      <section className="fintech-gradient p-8 rounded-[2.5rem] text-white shadow-2xl shadow-blue-200 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <WalletIcon className="w-32 h-32" />
        </div>
        
        <div className="relative z-10">
          <p className="text-blue-100 text-xs font-black uppercase tracking-[0.2em] mb-1">Total Wealth Coins</p>
          <h2 className="text-5xl font-black mt-1 tracking-tight">{user.wc_balance.toLocaleString()} <span className="text-xl font-medium opacity-60">WC</span></h2>
          
          <div className="mt-10 grid grid-cols-2 gap-4">
            <div className="bg-white/10 backdrop-blur-md p-5 rounded-3xl border border-white/10">
              <p className="text-[10px] text-blue-100 uppercase font-black tracking-widest mb-1">Naira Value</p>
              <p className="text-xl font-black">₦ {(user.wc_balance * 10).toLocaleString()}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-5 rounded-3xl border border-white/10">
              <p className="text-[10px] text-blue-100 uppercase font-black tracking-widest mb-1">Active Plans</p>
              <p className="text-xl font-black">{activeInvestments.length}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="grid grid-cols-2 gap-4">
        <button 
          onClick={() => navigate('/wallet')}
          className="bg-white p-5 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col gap-3 hover:border-blue-300 transition-all active:scale-95 group"
        >
          <div className="w-12 h-12 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center group-hover:bg-green-100 transition-colors">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
          </div>
          <div className="text-left">
            <p className="text-xs font-black text-slate-800 uppercase tracking-tight leading-none">Add Funds</p>
            <p className="text-[10px] text-slate-400 font-bold mt-1">Buy Wealth Coins</p>
          </div>
        </button>
        <button 
          onClick={() => navigate('/invest')}
          className="bg-white p-5 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col gap-3 hover:border-blue-300 transition-all active:scale-95 group"
        >
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center group-hover:bg-blue-100 transition-colors">
             <ChartIcon className="w-6 h-6" />
          </div>
          <div className="text-left">
            <p className="text-xs font-black text-slate-800 uppercase tracking-tight leading-none">New Plan</p>
            <p className="text-[10px] text-slate-400 font-bold mt-1">Grow your wealth</p>
          </div>
        </button>
      </section>

      {/* Active Investments */}
      <section>
        <div className="flex items-center justify-between mb-5 px-1">
          <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Active Investments</h3>
          <button 
            onClick={() => navigate('/invest')}
            className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline"
          >
            Manage Plans
          </button>
        </div>

        {activeInvestments.length === 0 ? (
          <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2.5rem] p-10 text-center">
            <div className="inline-block p-5 bg-white rounded-3xl mb-4 shadow-sm">
              <ChartIcon className="text-slate-200 w-10 h-10" />
            </div>
            <p className="text-slate-800 font-black text-sm uppercase tracking-tight">No Active Plans</p>
            <p className="text-xs text-slate-400 mt-2 max-w-[200px] mx-auto font-medium">Your Wealth Coins are sitting idle. Start a plan to earn daily.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {activeInvestments.map(inv => {
              const nextEarning = new Date(new Date(inv.last_earning_time).getTime() + 24 * 60 * 60 * 1000);
              const progress = Math.min(100, Math.max(0, (Date.now() - new Date(inv.last_earning_time).getTime()) / (24 * 60 * 60 * 1000) * 100));

              return (
                <div key={inv.id} className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 hover:border-blue-100 transition-all group">
                  <div className="flex justify-between items-start mb-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center font-black text-xs">
                        {inv.plan_name[0]}
                      </div>
                      <div>
                        <h4 className="font-black text-slate-800 text-sm uppercase tracking-tight">{inv.plan_name} Plan</h4>
                        <p className="text-[10px] text-slate-400 font-black uppercase">Earned: <span className="text-green-600">{inv.total_earned_wc} WC</span></p>
                      </div>
                    </div>
                    <span className="flex items-center gap-1 bg-green-50 text-green-700 text-[9px] font-black px-2 py-1 rounded-full uppercase tracking-tighter">
                      <span className="w-1 h-1 bg-green-500 rounded-full animate-pulse"></span>
                      Active
                    </span>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                      <span className="text-slate-400">Next Payout</span>
                      <span className="text-blue-600">{Math.round(progress)}%</span>
                    </div>
                    <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-600 rounded-full transition-all duration-1000" style={{ width: `${progress}%` }}></div>
                    </div>
                    <div className="flex justify-between items-center pt-1">
                       <p className="text-[10px] text-slate-500 font-black uppercase tracking-tighter">Daily: {inv.daily_return_wc} WC</p>
                       <p className="text-[10px] text-slate-400 font-bold italic">Next: {nextEarning.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Security Badge */}
      <div className="flex items-center justify-center gap-2 p-4 bg-slate-900 rounded-2xl text-white">
        <svg className="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M2.166 4.9L10 1.55l7.834 3.35a1 1 0 01.555.915v3.383a9.54 9.54 0 01-4.244 8.021l-4.04 2.59a1 1 0 01-1.1 0l-4.04-2.59a9.54 9.54 0 01-4.244-8.021V5.815a1 1 0 01.555-.915zM10 3.361L3.89 5.974v2.774c0 1.83.67 3.593 1.884 4.965l.006.007 4.22 2.704 4.22-2.704.006-.007c1.214-1.372 1.884-3.135 1.884-4.965V5.974L10 3.361z" clipRule="evenodd" />
        </svg>
        <p className="text-[10px] font-black uppercase tracking-widest opacity-80">Secured with 256-bit AES Encryption</p>
      </div>
    </div>
  );
};

export default Dashboard;
