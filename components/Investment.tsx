
import React, { useState } from 'react';
import { UserProfile } from '../types';
import { INVESTMENT_PLANS, NAIRA_PER_WC } from '../constants';
import { mockDb } from '../services/mockDb';

const Investment: React.FC<{ user: UserProfile; refreshUser: () => void }> = ({ user, refreshUser }) => {
  const [buying, setBuying] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const handleBuy = (planId: string) => {
    const plan = INVESTMENT_PLANS.find(p => p.id === planId);
    if (!plan) return;

    if (user.wc_balance < plan.cost_wc) {
      setMessage({ type: 'error', text: `Insufficient Wealth Coins. You need ${plan.cost_wc} WC.` });
      return;
    }

    setBuying(planId);
    
    // Simulate API delay
    setTimeout(() => {
      // Update User
      const users = mockDb.getUsers();
      const updatedUser = users.find(u => u.id === user.id);
      if (updatedUser) {
        updatedUser.wc_balance -= plan.cost_wc;
        mockDb.updateUser(updatedUser);

        // Add Active Investment
        mockDb.addInvestment({
          id: Math.random().toString(36).substr(2, 9),
          user_id: user.id,
          plan_name: plan.name,
          amount_wc: plan.cost_wc,
          daily_return_wc: plan.daily_return_wc,
          start_time: new Date().toISOString(),
          last_earning_time: new Date().toISOString(),
          total_earned_wc: 0,
          is_active: true
        });

        // Check referral
        if (user.referred_by) {
          const referrer = users.find(u => u.referral_code === user.referred_by);
          if (referrer) {
             // Only reward if not already rewarded for this specific user
             const referrals = JSON.parse(localStorage.getItem('we_referrals') || '[]');
             const exists = referrals.some((r: any) => r.referred_user_id === user.id && r.reward_paid);
             if(!exists) {
                referrer.wc_balance += 100; // 100 WC reward
                mockDb.updateUser(referrer);
                localStorage.setItem('we_referrals', JSON.stringify([...referrals, {
                  id: Date.now(),
                  referrer_id: referrer.id,
                  referred_user_id: user.id,
                  reward_paid: true
                }]));
             }
          }
        }

        setMessage({ type: 'success', text: `Successfully started ${plan.name} plan!` });
        refreshUser();
      }
      setBuying(null);
    }, 1000);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <header>
        <h2 className="text-2xl font-bold text-slate-800">Pick Your Plan</h2>
        <p className="text-slate-500 text-sm mt-1">Invest Wealth Coins and grow your capital daily.</p>
      </header>

      {message && (
        <div className={`p-4 rounded-xl text-sm font-medium border ${
          message.type === 'success' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-red-50 text-red-700 border-red-100'
        }`}>
          {message.text}
        </div>
      )}

      <div className="grid gap-6">
        {INVESTMENT_PLANS.map(plan => (
          <div key={plan.id} className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform duration-500 opacity-50"></div>
            
            <div className="relative">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-blue-700">{plan.name}</h3>
                <span className="text-sm font-bold px-3 py-1 bg-blue-100 text-blue-700 rounded-full">
                  {plan.cost_wc} WC
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-slate-50 p-3 rounded-2xl">
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Investment</p>
                  <p className="font-bold text-slate-700">₦ {plan.investment_naira.toLocaleString()}</p>
                </div>
                <div className="bg-slate-50 p-3 rounded-2xl">
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Estimated Return</p>
                  <p className="font-bold text-green-600">+ ₦ {plan.return_naira.toLocaleString()}</p>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-2xl mb-6">
                <div>
                  <p className="text-[10px] text-blue-600 uppercase font-bold">Daily Earnings</p>
                  <p className="text-sm font-bold text-blue-800">{plan.daily_return_wc} WC / Day</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-blue-600 uppercase font-bold">Total Payout</p>
                  <p className="text-sm font-bold text-blue-800">₦ {plan.total_payout_naira.toLocaleString()}</p>
                </div>
              </div>

              <button
                disabled={buying === plan.id}
                onClick={() => handleBuy(plan.id)}
                className={`w-full py-4 rounded-2xl font-bold transition-all ${
                  buying === plan.id 
                    ? 'bg-slate-200 text-slate-500' 
                    : 'bg-blue-600 text-white shadow-lg shadow-blue-100 hover:bg-blue-700 active:scale-95'
                }`}
              >
                {buying === plan.id ? 'Processing...' : `Purchase Plan`}
              </button>
            </div>
          </div>
        ))}
      </div>

      <p className="text-center text-[10px] text-slate-400 mt-6 px-4">
        * Estimated returns only, not guaranteed. Micro-investing involves risks. WealthEarn is a micro-investment tool for educational and incremental growth.
      </p>
    </div>
  );
};

export default Investment;
