
import React, { useState, useEffect } from 'react';
import { UserProfile, WCPurchaseRequest, WithdrawalRequest } from '../types';
import { BANK_ACCOUNTS, MIN_WITHDRAWAL_WC, WITHDRAWAL_FEE_WC, NAIRA_PER_WC } from '../constants';
import { mockDb } from '../services/mockDb';

const Wallet: React.FC<{ user: UserProfile; refreshUser: () => void }> = ({ user, refreshUser }) => {
  const [tab, setTab] = useState<'buy-wc' | 'withdraw'>('buy-wc');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  
  const [accountNumber, setAccountNumber] = useState(user.account_number || '');
  const [bankName, setBankName] = useState(user.bank_name || '');
  const [accountName, setAccountName] = useState(user.account_name || '');

  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [purchaseHistory, setPurchaseHistory] = useState<WCPurchaseRequest[]>([]);
  const [withdrawalHistory, setWithdrawalHistory] = useState<WithdrawalRequest[]>([]);

  useEffect(() => {
    const fetchHistory = () => {
      const allPurchases = mockDb.getWCPurchases();
      const userPurchases = allPurchases.filter(d => d.user_id === user.id).sort((a, b) => 
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      setPurchaseHistory(userPurchases);

      const allWithdrawals = mockDb.getWithdrawals();
      const userWithdrawals = allWithdrawals.filter(w => w.user_id === user.id).sort((a, b) => 
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      setWithdrawalHistory(userWithdrawals);
    };
    fetchHistory();
    const interval = setInterval(fetchHistory, 5000);
    return () => clearInterval(interval);
  }, [user.id]);

  const handleBuyWCOfficial = (e: React.FormEvent) => {
    e.preventDefault();
    const wcAmount = Number(amount);
    if (!wcAmount || wcAmount <= 0) return;
    
    setLoading(true);
    setTimeout(() => {
      mockDb.addWCPurchase({
        id: Math.random().toString(36).substr(2, 9),
        user_id: user.id,
        email: user.email,
        amount_paid_naira: wcAmount * NAIRA_PER_WC,
        wc_requested: wcAmount,
        method: 'Opay Manual',
        status: 'pending',
        created_at: new Date().toISOString()
      });
      setMsg({ type: 'success', text: 'WC Purchase Request Sent! Admin will approve after confirming payment.' });
      setLoading(false);
      setAmount('');
    }, 1000);
  };

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    const wcAmount = Number(amount);
    
    if (!accountNumber || !bankName || !accountName) {
      setMsg({ type: 'error', text: 'Missing bank details.' });
      return;
    }
    
    if (wcAmount < MIN_WITHDRAWAL_WC) {
      setMsg({ type: 'error', text: `Minimum is ${MIN_WITHDRAWAL_WC} WC.` });
      return;
    }
    if (user.wc_balance < wcAmount) {
      setMsg({ type: 'error', text: 'Insufficient balance.' });
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const users = mockDb.getUsers();
      const u = users.find(x => x.id === user.id);
      if (u) {
        u.wc_balance -= wcAmount;
        u.account_number = accountNumber;
        u.bank_name = bankName;
        u.account_name = accountName;
        mockDb.updateUser(u);
        
        mockDb.addWithdrawal({
          id: Math.random().toString(36).substr(2, 9),
          user_id: user.id,
          email: user.email,
          amount_wc: wcAmount,
          fee_wc: WITHDRAWAL_FEE_WC,
          net_payout_naira: (wcAmount - WITHDRAWAL_FEE_WC) * NAIRA_PER_WC,
          status: 'pending',
          bank_details: `${bankName} - ${accountNumber} (${accountName})`,
          created_at: new Date().toISOString()
        });
        setMsg({ type: 'success', text: 'Withdrawal requested.' });
        refreshUser();
      }
      setLoading(false);
      setAmount('');
    }, 1000);
  };

  return (
    <div className="space-y-6 pb-8 max-w-2xl mx-auto">
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="flex bg-slate-50/50 p-1">
          {(['buy-wc', 'withdraw'] as const).map((t) => (
            <button 
              key={t}
              onClick={() => { setTab(t); setMsg(null); setAmount(''); }}
              className={`flex-1 py-3 text-sm font-bold rounded-2xl transition-all ${
                tab === t 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              {t === 'buy-wc' ? 'Buy WC' : 'Withdraw'}
            </button>
          ))}
        </div>

        <div className="p-6">
          {msg && <div className={`mb-6 p-4 rounded-2xl text-sm border animate-in zoom-in ${msg.type === 'success' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-red-50 text-red-700 border-red-100'}`}>{msg.text}</div>}

          {tab === 'buy-wc' && (
            <div className="space-y-6">
              <div className="p-6 bg-blue-600 rounded-3xl text-white text-center shadow-lg">
                <p className="text-[10px] font-black uppercase tracking-widest mb-1">Pay to Opay Account</p>
                <p className="text-2xl font-black">{BANK_ACCOUNTS.OPAY.account_number}</p>
                <p className="text-xs font-bold">{BANK_ACCOUNTS.OPAY.account_name}</p>
                <div className="mt-4 pt-4 border-t border-white/10 flex justify-between">
                  <span className="text-xs font-bold">1 WC = ₦{NAIRA_PER_WC}</span>
                  <span className="text-xs font-bold text-blue-200">Manual Approval Required</span>
                </div>
              </div>

              <form onSubmit={handleBuyWCOfficial} className="space-y-6">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">How many WC did you pay for?</label>
                  <div className="relative">
                    <input type="number" required placeholder="Enter WC Amount" className="w-full p-5 bg-slate-50 border-2 border-slate-100 rounded-2xl text-2xl font-black" value={amount} onChange={(e) => setAmount(e.target.value)} />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 font-black text-slate-300">WC</span>
                  </div>
                  {amount && (
                    <p className="mt-2 text-sm font-bold text-blue-600">Total to Pay: ₦{(Number(amount) * NAIRA_PER_WC).toLocaleString()}</p>
                  )}
                </div>
                <button disabled={loading || !amount} className="w-full py-5 bg-blue-600 text-white font-black text-lg rounded-2xl shadow-xl">
                  {loading ? 'Submitting...' : 'I Have Paid'}
                </button>
              </form>
            </div>
          )}

          {tab === 'withdraw' && (
            <form onSubmit={handleWithdraw} className="space-y-6">
              <div className="p-4 bg-yellow-50 rounded-2xl border border-yellow-100 flex justify-between">
                <span className="text-xs font-black text-yellow-700 uppercase">Min: {MIN_WITHDRAWAL_WC} WC</span>
                <span className="text-xs font-black text-yellow-700 uppercase">Fee: {WITHDRAWAL_FEE_WC} WC</span>
              </div>
              <div>
                <input type="number" placeholder="Amount to Withdraw" required className="w-full p-5 bg-slate-50 border-2 border-slate-100 rounded-2xl font-black text-2xl" value={amount} onChange={(e) => setAmount(e.target.value)} />
              </div>
              <div className="space-y-3">
                 <input type="text" placeholder="Account Name" required className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-bold" value={accountName} onChange={(e) => setAccountName(e.target.value)} />
                 <input type="text" placeholder="Account Number" required className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-bold" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} />
                 <input type="text" placeholder="Bank Name" required className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-bold" value={bankName} onChange={(e) => setBankName(e.target.value)} />
              </div>
              <button disabled={loading || !amount} className="w-full py-5 bg-slate-900 text-white font-black text-lg rounded-2xl">
                Submit Withdrawal
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <section>
          <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest mb-3">WC Purchases</h3>
          <div className="space-y-2">
            {purchaseHistory.map(p => (
              <div key={p.id} className="p-4 bg-white rounded-xl border border-slate-100 flex justify-between items-center shadow-sm">
                 <div>
                   <p className="text-sm font-black text-slate-800">{p.wc_requested} WC</p>
                   <p className="text-[9px] text-slate-400 uppercase font-bold">₦{p.amount_paid_naira.toLocaleString()}</p>
                 </div>
                 <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${p.status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>{p.status}</span>
              </div>
            ))}
          </div>
        </section>
        <section>
          <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest mb-3">Withdrawals</h3>
          <div className="space-y-2">
            {withdrawalHistory.map(w => (
              <div key={w.id} className="p-4 bg-white rounded-xl border border-slate-100 flex justify-between items-center shadow-sm">
                 <div>
                   <p className="text-sm font-black text-slate-800">{w.amount_wc} WC</p>
                   <p className="text-[9px] text-slate-400 uppercase font-bold">{new Date(w.created_at).toLocaleDateString()}</p>
                 </div>
                 <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${w.status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>{w.status}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Wallet;
