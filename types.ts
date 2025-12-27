
export type Status = 'pending' | 'approved' | 'rejected' | 'completed';

export interface UserProfile {
  id: string;
  email: string;
  password?: string;
  role: 'user' | 'admin';
  wc_balance: number;
  naira_balance: number;
  referral_code: string;
  referred_by?: string;
  bank_name?: string;
  account_number?: string;
  account_name?: string;
  terms_accepted: boolean;
  terms_accepted_at?: string;
  created_at: string;
}

export interface InvestmentPlan {
  id: string;
  name: string;
  investment_naira: number;
  return_naira: number;
  total_payout_naira: number;
  cost_wc: number;
  daily_return_wc: number;
}

export interface ActiveInvestment {
  id: string;
  user_id: string;
  plan_name: string;
  amount_wc: number;
  daily_return_wc: number;
  start_time: string;
  last_earning_time: string;
  total_earned_wc: number;
  is_active: boolean;
}

export interface WCPurchaseRequest {
  id: string;
  user_id: string;
  email: string;
  amount_paid_naira: number;
  wc_requested: number;
  method: string;
  status: Status;
  created_at: string;
}

export interface WithdrawalRequest {
  id: string;
  user_id: string;
  email: string;
  amount_wc: number;
  fee_wc: number;
  net_payout_naira: number;
  status: Status;
  bank_details: string;
  created_at: string;
}

export interface Referral {
  id: string;
  referrer_id: string;
  referrer_email?: string;
  referred_user_id: string;
  referred_email?: string;
  status: 'pending' | 'completed';
  reward_paid: boolean;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  user_email: string;
  action_type: 'login' | 'registration' | 'wc_purchase_request' | 'wc_purchase_approve' | 'wc_purchase_reject' | 'wc_credit' | 'investment_purchase' | 'withdrawal_request' | 'withdrawal_approve' | 'withdrawal_reject' | 'referral_reward';
  details: string;
  amount?: string;
  timestamp: string;
}
