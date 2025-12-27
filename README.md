# WealthEarn - Micro-Investment Platform

A high-performance, mobile-first micro-investment application tailored for the Nigerian market. WealthEarn allows users to purchase Wealth Coins (WC), invest in tiered plans, and earn daily returns.

## 🚀 Deployment Instructions

### Deployment to GitHub Pages
1. Create a new repository on GitHub named `wealthearn`.
2. Push the files in this project to the `main` branch.
3. In the repository settings, navigate to **Pages**.
4. Select the `main` branch and the `/ (root)` folder as the source.
5. Your app will be live at `https://[your-username].github.io/wealthearn/`.

### Deployment to Vercel/Netlify
Simply drag and drop the project folder into the Vercel or Netlify dashboard. The `index.html` and `index.tsx` structure is pre-configured for modern ESM-capable browsers.

## 🔐 Security & Administration

### Admin Access
The Admin Panel is located at `/admin`. It is visible to all but strictly locked behind an authorization gate.
- **Admin Email:** `wealthearn5@gmail.com`
- **Admin Password:** `WE_Admin_2025!`

### System Rules
1. **Permanent Accounts:** Once a user registers, their email and password are required for all future logins. There is no "demo" bypass for registered emails.
2. **WC Approval Workflow:** Users "buy" WC by transferring to the listed Opay account. Admin must verify the payment in the **WC Purchases** tab to credit the user's balance.
3. **Audit Trail:** Every financial action (credits, approvals, withdrawals) is recorded in the system audit log for forensic tracking.
4. **Exchange Rate:** Fixed at 1 WC = 10 Naira.

## 📈 Features
- **Tiered Investment Plans:** Starter to Premium options with automated 24-hour return cycles.
- **Referral System:** Automated tracking and WC rewards upon friend's first plan purchase.
- **Wallet Management:** Secure deposit requests and withdrawal management with built-in fee handling.
- **Real-time Monitoring:** Live countdown timers for investment returns.

## 🛠 Tech Stack
- **Frontend:** React 19 (ESM Modules)
- **Styling:** Tailwind CSS (Mobile-First Utility)
- **Database:** Browser Storage (MockDB) - easily swappable for Supabase/Firebase.
- **Icons:** Custom SVG Fintech Icon Set
