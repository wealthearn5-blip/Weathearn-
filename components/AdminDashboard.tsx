
import React, { useState, useEffect } from 'react';
import { mockDb } from '../services/mockDb';
import { WCPurchaseRequest, WithdrawalRequest, UserProfile, ActiveInvestment, Referral, ActivityLog } from '../types';
import { ADMIN_EMAIL } from '../constants';

const AdminDashboard: React.FC = () => {
  const [purchases, setPurchases] = useState<WCPurchaseRequest[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [investments, setInvestments] = useState<ActiveInvestment[]>([]);
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  
  const [activeTab, setActiveTab] = useState<'users' | 'purchases' | 'withdrawals' | 'investments' | 'referrals' | 'logs' | 'tools'>('users');

  // Manual Credit State
  const [creditEmail, setCreditEmail] = useState('');
  const [creditAmount, setCreditAmount] = useState('');
  const [toolMsg, setToolMsg] = useState<{type: 'success'|'error', text: string} | null>(null);

  const refreshData = () => {
    setPurchases(mockDb.getWCPurchases().sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
    setWithdrawals(mockDb.getWithdrawals().sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
    setUsers(mockDb.getUsers());
    setInvestments(mockDb.getInvestments());
    setReferrals(mockDb.getReferrals());
    setLogs(mockDb.getLogs());
  };

  useEffect(() => {
    refreshData();
    const interval = setInterval(refreshData, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleApprovePurchase = (id: string) => {
    mockDb.updateWCPurchase(id, 'approved');
    refreshData();
  };

  const handleRejectPurchase = (id: string) => {
    mockDb.updateWCPurchase(id, 'rejected');
    refreshData();
  };

  const handleApproveWithdrawal = (id: string) => {
    mockDb.updateWithdrawal(id, 'approved');
    refreshData();
  };

  const handleRejectWithdrawal = (id: string) => {
    mockDb.updateWithdrawal(id, 'rejected');
    refreshData();
  };

  const handleManualCredit = (e: React.FormEvent) => {
    e.preventDefault();
    const success = mockDb.manualCredit(creditEmail, Number(creditAmount));
    if (success) {
      setToolMsg({ type: 'success', text: `Successfully credited ${creditAmount} WC to ${creditEmail}` });
      setCreditEmail('');
      setCreditAmount('');
      refreshData();
    } else {
      setToolMsg({ type: 'error', text: 'User email not found.' });
    }
  };

  const tabs = [
    { id: 'users', label: 'Users', icon: '👤' },
    { id: 'purchases', label: 'WC Purchases', icon: '💎' },
    { id: 'withdrawals', label: 'Withdrawals', icon: '💸' },
    { id: 'investments', label: 'Investments', icon: '📈' },
    { id: 'referrals', label: 'Referrals', icon: '🤝' },
    { id: 'logs', label: 'Activity Log', icon: '🧾' },
    { id: 'tools', label: 'Tools', icon: '🛠️' },
  ] as const;

  return (
    <div className="space-y-6 pb-20 max-w-[1200px] mx-auto">
      <header className="bg-slate-900 text-white p-8 rounded-[2rem] shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <svg className="w-40 h-40" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M2.166 4.9L10 1.55l7.834 3.35a1 1 0 01.555.915v3.383a9.54 9.54 0 01-4.244 8.021l-4.04 2.59a1 1 0 01-1.1 0l-4.04-2.59a9.54 9.54 0 01-4.244-8.021V5.815a1 1 0 01.555-.915zM10 3.361L3.89 5.974v2.774c0 1.83.67 3.593 1.884 4.965l.006.007 4.22 2.704 4.22-2.704.006-.007c1.214-1.372 1.884-3.135 1.884-4.965V5.974L10 3.361z" clipRule="evenodd" /></svg>
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <span className="px-2 py-0.5 bg-blue-500 rounded text-[10px] font-black tracking-widest uppercase">Admin Active</span>
            <span className="text-slate-400 text-xs font-mono">{ADMIN_EMAIL}</span>
          </div>
          <h2 className="text-4xl font-black tracking-tight">System Control Panel</h2>
        </div>
      </header>

      <div className="flex overflow-x-auto gap-2 p-1 bg-white rounded-2xl border border-slate-100 shadow-sm scrollbar-hide">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-black whitespace-nowrap transition-all ${
              activeTab === tab.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'text-slate-400 hover:bg-slate-50'
            }`}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-100 shadow-xl overflow-hidden min-h-[500px]">
        {activeTab === 'users' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50/50 border-b border-slate-100">
                <tr>
                  <th className="p-6 text-xs font-black text-slate-400 uppercase tracking-widest">User Info</th>
                  <th className="p-6 text-xs font-black text-slate-400 uppercase tracking-widest text-center">Balances</th>
                  <th className="p-6 text-xs font-black text-slate-400 uppercase tracking-widest">Referral</th>
                  <th className="p-6 text-xs font-black text-slate-400 uppercase tracking-widest">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-slate-50/50">
                    <td className="p-6">
                      <p className="font-black text-slate-800">{u.email}</p>
                      <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-700 uppercase`}>{u.role}</span>
                    </td>
                    <td className="p-6 text-center">
                      <div className="flex justify-center gap-4">
                        <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase">WC</p>
                          <p className="text-sm font-black text-blue-600">{u.wc_balance.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase">₦ Naira</p>
                          <p className="text-sm font-black text-green-600">{u.naira_balance.toLocaleString()}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-6 text-xs">
                      <p className="font-bold text-slate-600">Code: <span className="text-blue-600">{u.referral_code}</span></p>
                      {u.referred_by && <p className="text-[10px] text-slate-400">By: {u.referred_by}</p>}
                    </td>
                    <td className="p-6 text-xs text-slate-500">{new Date(u.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'purchases' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50/50 border-b border-slate-100">
                <tr>
                  <th className="p-6 text-xs font-black text-slate-400 uppercase tracking-widest">User</th>
                  <th className="p-6 text-xs font-black text-slate-400 uppercase tracking-widest">Paid (₦)</th>
                  <th className="p-6 text-xs font-black text-slate-400 uppercase tracking-widest">Requested WC</th>
                  <th className="p-6 text-xs font-black text-slate-400 uppercase tracking-widest">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {purchases.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50/50">
                    <td className="p-6 font-bold text-slate-700">{p.email}</td>
                    <td className="p-6 font-black text-green-600">₦{p.amount_paid_naira.toLocaleString()}</td>
                    <td className="p-6 font-black text-blue-600">{p.wc_requested} WC</td>
                    <td className="p-6">
                      {p.status === 'pending' ? (
                        <div className="flex gap-2">
                          <button onClick={() => handleApprovePurchase(p.id)} className="px-3 py-1.5 bg-green-600 text-white text-[10px] font-black rounded-lg">APPROVE</button>
                          <button onClick={() => handleRejectPurchase(p.id)} className="px-3 py-1.5 bg-red-600 text-white text-[10px] font-black rounded-lg">REJECT</button>
                        </div>
                      ) : <span className="text-[10px] font-black uppercase text-slate-400">{p.status}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'withdrawals' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50/50 border-b border-slate-100">
                <tr>
                  <th className="p-6 text-xs font-black text-slate-400 uppercase tracking-widest">User</th>
                  <th className="p-6 text-xs font-black text-slate-400 uppercase tracking-widest">WC Amount</th>
                  <th className="p-6 text-xs font-black text-slate-400 uppercase tracking-widest">Bank Details</th>
                  <th className="p-6 text-xs font-black text-slate-400 uppercase tracking-widest">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {withdrawals.map(w => (
                  <tr key={w.id} className="hover:bg-slate-50/50">
                    <td className="p-6 font-bold text-slate-700">{w.email}</td>
                    <td className="p-6 font-black text-slate-800">{w.amount_wc} WC</td>
                    <td className="p-6 text-[10px] text-slate-500 font-bold max-w-[200px]">{w.bank_details}</td>
                    <td className="p-6">
                      {w.status === 'pending' ? (
                        <div className="flex gap-2">
                          <button onClick={() => handleApproveWithdrawal(w.id)} className="px-3 py-1.5 bg-blue-600 text-white text-[10px] font-black rounded-lg">MARK PAID</button>
                          <button onClick={() => handleRejectWithdrawal(w.id)} className="px-3 py-1.5 bg-red-600 text-white text-[10px] font-black rounded-lg">REJECT</button>
                        </div>
                      ) : <span className="text-[10px] font-black uppercase text-slate-400">{w.status}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'logs' && (
          <div className="p-6 space-y-3 max-h-[600px] overflow-y-auto custom-scrollbar">
            {logs.map(log => (
              <div key={log.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex justify-between items-center">
                <div>
                   <div className="flex items-center gap-2">
                     <span className="text-xs font-black text-slate-800 uppercase">{log.action_type.replace(/_/g, ' ')}</span>
                     <span className="text-[10px] font-bold text-slate-400">• {log.user_email}</span>
                   </div>
                   <p className="text-[11px] text-slate-600 font-medium">{log.details}</p>
                </div>
                <div className="text-right">
                  <p className="text-[9px] font-bold text-slate-400 uppercase">{new Date(log.timestamp).toLocaleTimeString()}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'tools' && (
          <div className="p-10 max-w-lg mx-auto space-y-8">
            <section>
              <h3 className="text-xl font-black text-slate-800 mb-6 text-center">Manual WC Credit</h3>
              {toolMsg && <div className={`mb-4 p-4 rounded-xl text-xs font-bold border ${toolMsg.type === 'success' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-red-50 text-red-700 border-red-100'}`}>{toolMsg.text}</div>}
              <form onSubmit={handleManualCredit} className="space-y-4">
                <input type="email" placeholder="User Email" required className="w-full p-4 rounded-xl border-2 border-slate-100 font-bold" value={creditEmail} onChange={(e) => setCreditEmail(e.target.value)} />
                <input type="number" placeholder="WC Amount" required className="w-full p-4 rounded-xl border-2 border-slate-100 font-bold" value={creditAmount} onChange={(e) => setCreditAmount(e.target.value)} />
                <button type="submit" className="w-full py-4 bg-slate-900 text-white font-black rounded-xl">EXECUTE CREDIT</button>
              </form>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
