
import React from 'react';
import { UserProfile } from '../types';
import { REFERRAL_REWARD_WC } from '../constants';

const ReferralPage: React.FC<{ user: UserProfile }> = ({ user }) => {
  const copyToClipboard = () => {
    navigator.clipboard.writeText(user.referral_code);
    alert('Referral code copied!');
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <section className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 text-center space-y-4">
        <div className="inline-block p-4 bg-blue-50 text-blue-600 rounded-full mb-2">
          <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-slate-800">Invite Friends</h2>
        <p className="text-slate-500 max-w-xs mx-auto">
          Share your referral code and earn <span className="text-blue-600 font-bold">{REFERRAL_REWARD_WC} WC</span> for every friend who purchases an investment plan.
        </p>

        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 mt-6 flex items-center justify-between max-w-xs mx-auto">
          <div className="text-left">
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">My Code</p>
            <p className="text-xl font-black text-blue-700 tracking-wider leading-none mt-1">{user.referral_code}</p>
          </div>
          <button 
            onClick={copyToClipboard}
            className="p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 active:scale-95 transition-all shadow-lg shadow-blue-100 flex items-center justify-center"
            aria-label="Copy code"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
            </svg>
          </button>
        </div>
      </section>

      <section className="bg-blue-600 p-6 rounded-3xl text-white">
        <h3 className="font-bold mb-4">How it works</h3>
        <div className="space-y-4">
          <div className="flex space-x-3">
            <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center text-xs font-bold">1</div>
            <p className="text-sm">Copy and share your referral code with friends.</p>
          </div>
          <div className="flex space-x-3">
            <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center text-xs font-bold">2</div>
            <p className="text-sm">Friend registers using your code.</p>
          </div>
          <div className="flex space-x-3">
            <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center text-xs font-bold">3</div>
            <p className="text-sm font-bold">Earn {REFERRAL_REWARD_WC} WC once they purchase their first plan!</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ReferralPage;
