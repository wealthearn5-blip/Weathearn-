
import React from 'react';
import { InvestmentPlan } from './types';

// SECURITY: ONLY THIS EMAIL AND PASSWORD CAN ACCESS ADMIN FEATURES
export const ADMIN_EMAIL = "wealthearn5@gmail.com";
export const ADMIN_PASSWORD = "WE_Admin_2025!"; // Hard-coded admin credential

// 1 WC = 10 Naira
export const NAIRA_PER_WC = 10;
export const WITHDRAWAL_FEE_WC = 100; // 1,000 Naira
export const MIN_WITHDRAWAL_WC = 1000;
export const REFERRAL_REWARD_WC = 100;

export const INVESTMENT_PLANS: InvestmentPlan[] = [
  {
    id: 'starter',
    name: 'Starter',
    investment_naira: 2500,
    return_naira: 625,
    total_payout_naira: 3125,
    cost_wc: 250,
    daily_return_wc: 62.5,
  },
  {
    id: 'basic',
    name: 'Basic',
    investment_naira: 5000,
    return_naira: 1250,
    total_payout_naira: 6250,
    cost_wc: 500,
    daily_return_wc: 125,
  },
  {
    id: 'standard',
    name: 'Standard',
    investment_naira: 7500,
    return_naira: 1875,
    total_payout_naira: 9375,
    cost_wc: 750,
    daily_return_wc: 187.5,
  },
  {
    id: 'premium',
    name: 'Premium',
    investment_naira: 10000,
    return_naira: 2500,
    total_payout_naira: 12500,
    cost_wc: 1000,
    daily_return_wc: 250,
  },
];

export const BANK_ACCOUNTS = {
  OPAY: {
    account_number: '9062716843',
    account_name: 'Kate chidiebere',
    bank_name: 'Opay Digital Services',
  }
};
