
import { 
  UserProfile, 
  WCPurchaseRequest, 
  WithdrawalRequest, 
  ActiveInvestment, 
  Referral,
  ActivityLog
} from '../types';
import { ADMIN_EMAIL, ADMIN_PASSWORD } from '../constants';

const KEYS = {
  USERS: 'we_users',
  PURCHASES: 'we_wc_purchases',
  WITHDRAWALS: 'we_withdrawals',
  INVESTMENTS: 'we_investments',
  REFERRALS: 'we_referrals',
  LOGS: 'we_activity_logs'
};

const get = (key: string) => JSON.parse(localStorage.getItem(key) || '[]');
const set = (key: string, data: any) => localStorage.setItem(key, JSON.stringify(data));

export const mockDb = {
  init: () => {
    if (!localStorage.getItem(KEYS.USERS)) {
      const admin: UserProfile = {
        id: 'admin-owner',
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        role: 'admin',
        wc_balance: 999999,
        naira_balance: 0,
        referral_code: 'MASTER',
        terms_accepted: true,
        terms_accepted_at: new Date().toISOString(),
        created_at: new Date().toISOString()
      };
      set(KEYS.USERS, [admin]);
    }
    if (!localStorage.getItem(KEYS.LOGS)) set(KEYS.LOGS, []);
  },

  getUsers: (): UserProfile[] => get(KEYS.USERS),
  
  updateUser: (user: UserProfile) => {
    const users = mockDb.getUsers();
    const idx = users.findIndex(u => u.id === user.id);
    if (idx > -1) {
      users[idx] = user;
      set(KEYS.USERS, users);
    }
  },

  addLog: (log: Omit<ActivityLog, 'id' | 'timestamp'>) => {
    const logs = get(KEYS.LOGS);
    const newLog: ActivityLog = {
      ...log,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString()
    };
    set(KEYS.LOGS, [newLog, ...logs]);
  },

  getLogs: (): ActivityLog[] => get(KEYS.LOGS),

  getWCPurchases: (): WCPurchaseRequest[] => get(KEYS.PURCHASES),
  addWCPurchase: (req: WCPurchaseRequest) => {
    set(KEYS.PURCHASES, [...get(KEYS.PURCHASES), req]);
    mockDb.addLog({
      user_email: req.email,
      action_type: 'wc_purchase_request',
      details: `User requested ${req.wc_requested} WC for ₦${req.amount_paid_naira.toLocaleString()}`,
      amount: `${req.wc_requested} WC`
    });
  },
  updateWCPurchase: (id: string, status: 'approved' | 'rejected') => {
    const purchases = mockDb.getWCPurchases();
    const req = purchases.find(p => p.id === id);
    if (req) {
      req.status = status;
      set(KEYS.PURCHASES, purchases);
      
      if (status === 'approved') {
        const users = mockDb.getUsers();
        const user = users.find(u => u.id === req.user_id);
        if (user) {
          user.wc_balance += req.wc_requested;
          mockDb.updateUser(user);
          mockDb.addLog({
            user_email: req.email,
            action_type: 'wc_purchase_approve',
            details: `Admin approved ${req.wc_requested} WC purchase`,
            amount: `${req.wc_requested} WC`
          });
        }
      } else {
        mockDb.addLog({
          user_email: req.email,
          action_type: 'wc_purchase_reject',
          details: `Admin rejected WC purchase request of ₦${req.amount_paid_naira.toLocaleString()}`
        });
      }
    }
  },

  getWithdrawals: (): WithdrawalRequest[] => get(KEYS.WITHDRAWALS),
  addWithdrawal: (w: WithdrawalRequest) => {
    set(KEYS.WITHDRAWALS, [...get(KEYS.WITHDRAWALS), w]);
    mockDb.addLog({
      user_email: w.email,
      action_type: 'withdrawal_request',
      details: `User requested withdrawal of ${w.amount_wc} WC`,
      amount: `${w.amount_wc} WC`
    });
  },
  updateWithdrawal: (id: string, status: 'approved' | 'rejected') => {
    const ws = mockDb.getWithdrawals();
    const w = ws.find(item => item.id === id);
    if (w) {
      w.status = status;
      set(KEYS.WITHDRAWALS, ws);
      if (status === 'approved') {
        mockDb.addLog({
          user_email: w.email,
          action_type: 'withdrawal_approve',
          details: `Admin approved withdrawal of ${w.amount_wc} WC`,
          amount: `${w.amount_wc} WC`
        });
      } else if (status === 'rejected') {
        const users = mockDb.getUsers();
        const user = users.find(u => u.id === w.user_id);
        if (user) {
          user.wc_balance += w.amount_wc;
          mockDb.updateUser(user);
          mockDb.addLog({
            user_email: w.email,
            action_type: 'withdrawal_reject',
            details: `Admin rejected withdrawal. Funds returned.`
          });
        }
      }
    }
  },

  manualCredit: (email: string, amount_wc: number) => {
    const users = mockDb.getUsers();
    const user = users.find(u => u.email === email);
    if (user) {
      user.wc_balance += amount_wc;
      mockDb.updateUser(user);
      mockDb.addLog({
        user_email: email,
        action_type: 'wc_credit',
        details: `ADMIN MANUAL CREDIT: Added ${amount_wc} WC`,
        amount: `${amount_wc} WC`
      });
      return true;
    }
    return false;
  },

  getInvestments: (): ActiveInvestment[] => get(KEYS.INVESTMENTS),
  addInvestment: (inv: ActiveInvestment) => {
    set(KEYS.INVESTMENTS, [...get(KEYS.INVESTMENTS), inv]);
    const users = mockDb.getUsers();
    const user = users.find(u => u.id === inv.user_id);
    if (user) {
       mockDb.addLog({
         user_email: user.email,
         action_type: 'investment_purchase',
         details: `User purchased ${inv.plan_name} plan`,
         amount: `${inv.amount_wc} WC`
       });
    }
  },
  
  getReferrals: (): Referral[] => get(KEYS.REFERRALS),

  processEarnings: () => {
    const investments = mockDb.getInvestments();
    const now = new Date();
    let updated = false;

    investments.forEach(inv => {
      if (inv.is_active) {
        const last = new Date(inv.last_earning_time);
        const diffMs = now.getTime() - last.getTime();
        const diffHours = diffMs / (1000 * 60 * 60);

        if (diffHours >= 24) {
          const periods = Math.floor(diffHours / 24);
          const totalReward = periods * inv.daily_return_wc;
          inv.total_earned_wc += totalReward;
          inv.last_earning_time = new Date(last.getTime() + periods * 24 * 60 * 60 * 1000).toISOString();
          
          const users = mockDb.getUsers();
          const user = users.find(u => u.id === inv.user_id);
          if (user) {
            user.wc_balance += totalReward;
            mockDb.updateUser(user);
          }
          updated = true;
        }
      }
    });

    if (updated) {
      set(KEYS.INVESTMENTS, investments);
    }
  }
};
