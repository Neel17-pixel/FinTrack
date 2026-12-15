# 💰 FinTrack — Personal Finance Management System

[![MERN Stack](https://img.shields.io/badge/Stack-MERN-16A34A.svg)](#%EF%B8%8F-technology-stack)
[![React](https://img.shields.io/badge/Frontend-React_19_%2B_Vite-61dafb.svg)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind_CSS-38BDF8.svg)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js_%2B_Express_5-green.svg)](https://nodejs.org/)
[![Database](https://img.shields.io/badge/Database-MongoDB_Atlas-47A248.svg)](https://www.mongodb.com/atlas)
[![Authentication](https://img.shields.io/badge/Security-JWT_%2B_Bcrypt-red.svg)](#%F0%9F%94%92-security--data-privacy)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## 🌐 Live Demo

**Try StudyMate:** [https://fintrack-mu-three.vercel.app/](https://fintrack-mu-three.vercel.app/)

> **FinTrack** is a modern, light-theme personal finance management SaaS application built on the MERN stack with **MongoDB Atlas** cloud persistence. Designed for clarity across desktop, tablet, and mobile screens, FinTrack helps users track income and expenses, enforce monthly category budgets with overspending alerts, fund long-term savings goals, and inspect multi-month financial analytics.

---

## 🌟 Core Features

### 1. 📊 Interactive Financial Dashboard
- **Real-Time Summary KPIs**: Displays `Total Balance`, `Monthly Income`, `Monthly Expenses`, and `Total Savings` scoped to the selected month and year.
- **Income vs. Expenses Trend**: 6-month line chart built with Recharts showing monthly cashflow trajectory.
- **Expense Category Breakdown**: Interactive donut chart with category percentages and formatted currency totals.
- **Live Widgets**: Recent transactions feed, monthly budget progress bars, savings goal progress, and a quick-start **Load Sample Data** option for new accounts.

### 2. 🔄 Unified Transactions Ledger
- View all income and expense entries in one searchable, paginated ledger.
- Filter by transaction type (`All`, `Income`, `Expenses`), category, and custom date ranges (`startDate` / `endDate`).
- Sort ascending or descending by **Date** or **Amount**, with responsive desktop tables and mobile transaction cards.

### 3. 📈 Income & 📉 Expense Management
- **Income Tracking**: Log, edit, and delete earnings across categories (`Salary`, `Freelancing`, `Business`, `Investments`, `Rental`, `Other`) with monthly and primary-source summaries.
- **Expense Tracking**: Log, edit, and delete purchases across categories (`Food`, `Shopping`, `Travel`, `Bills`, `Healthcare`, `Entertainment`, `Education`, `Other`) with payment methods (`UPI`, `Credit Card`, `Debit Card`, `Net Banking`, `Cash`, `Bank Transfer`).
- Modal-based add/edit workflows, form validation, loading skeletons, toast notifications, and confirmation dialogs before deletion.

### 4. 🎯 Monthly Budgets & Smart Alerts
- Assign monthly spending limits per expense category and compare budgeted vs. actual spending in real time.
- Color-coded progress bars and status badges: **On track**, **Near limit** (`>= 80%`), and **Exceeded** (`>= 100%`).
- Live header notification popover surfacing budget warnings and upcoming savings goal deadlines.

### 5. 🏦 Savings Goals & Contributions
- Create and manage financial milestones (`Emergency Fund`, `New Car`, `Travel`, `New Laptop`, `Home Purchase`, `Education`, `Retirement`, `Other`).
- Track target amounts, saved balances, target dates with days-remaining counters, completion percentages, and 1-click **Add Funds** contributions.

### 6. 📑 Reports & Financial Analytics
- Year-at-a-glance KPI cards (`Total Income`, `Total Expenses`, `Net Savings`, `Savings Rate %`).
- Month-by-month Income vs. Expenses comparison bar chart and Net Savings area trend chart.
- Category-wise spending distribution bars with transaction counts and percentage shares, filterable by year or custom date range.

### 7. ⚙️ Authentication, Multi-Currency & Settings
- Clean centered **Login**, **Register**, and **Forgot / Reset Password** pages with password visibility toggles and validation.
- Profile management, password updates, and multi-currency formatting (`INR ₹` default, plus `USD`, `EUR`, `GBP`, `AED`, `CAD`, `AUD`).

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite, Tailwind CSS, React Router DOM, Axios, Recharts, Lucide React |
| **Backend** | Node.js, Express 5 (REST API), ES Modules (`import`/`export`) |
| **Database** | MongoDB Atlas (Cloud Cluster), Mongoose ODM |
| **Security & Auth** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` password hashing (12 rounds) |
| **Tooling** | Zero-dependency monorepo launcher (`start-dev.js`) |

---

## 🏗️ Architecture & Project Structure

```
FinTrack/
├── client/                         # Frontend React + Vite + Tailwind CSS application
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js            # Axios instance with JWT interceptor & error helper
│   │   ├── components/
│   │   │   ├── auth/               # AuthLayout, ProtectedRoute
│   │   │   ├── budgets/            # BudgetModal
│   │   │   ├── charts/             # Shared Recharts ChartTooltip
│   │   │   ├── goals/              # GoalModal, ContributeModal
│   │   │   ├── layout/             # AppLayout, Sidebar, TopHeader
│   │   │   ├── transactions/       # TransactionModal (Add/Edit Income & Expense)
│   │   │   └── ui/                 # Button, Card, StatCard, Input, Modal, ConfirmDialog, etc.
│   │   ├── constants/
│   │   │   └── finance.js          # Categories, payment methods, currencies, chart palette
│   │   ├── context/                # AuthContext, ToastContext
│   │   ├── pages/
│   │   │   ├── auth/               # LoginPage, RegisterPage, ForgotPasswordPage
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── TransactionsPage.jsx
│   │   │   ├── IncomePage.jsx
│   │   │   ├── ExpensesPage.jsx
│   │   │   ├── BudgetsPage.jsx
│   │   │   ├── SavingsGoalsPage.jsx
│   │   │   ├── ReportsPage.jsx
│   │   │   └── SettingsPage.jsx
│   │   ├── utils/
│   │   │   └── formatters.js       # Multi-currency, date, initials, and countdown helpers
│   │   ├── App.jsx                 # Lazy-loaded routes and layout shell
│   │   ├── index.css               # Tailwind layers & light scrollbar styles
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js              # Vite dev proxy (/api -> http://localhost:5000)
│
├── server/                         # Backend Express 5 REST API
│   ├── config/
│   │   └── db.js                   # MongoDB Atlas connection setup
│   ├── controllers/                # Auth, Transactions, Budgets, Goals, Dashboard, Reports, Seed
│   ├── middleware/
│   │   ├── auth.js                 # JWT signing & Bearer token protection middleware
│   │   └── errorHandler.js         # Centralized 404 & Mongoose error formatting
│   ├── models/                     # User, Transaction, Budget, SavingsGoal schemas
│   ├── routes/                     # Express routers mounted under /api/*
│   ├── utils/
│   │   ├── dateRange.js            # UTC month/year range & pagination helpers
│   │   └── sampleData.js           # 6-month realistic sample dataset generator
│   ├── .env.example
│   ├── package.json
│   ├── seed.js                     # CLI script to seed demo user & financial data
│   └── server.js                   # Express app & server bootstrap
│
├── .gitignore
├── package.json                    # Root orchestrator (npm run dev / install:all / seed / build)
├── start-dev.js                    # Concurrent server & client launcher with clean shutdown
└── README.md
```

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher (tested on v22)
- **npm**: v9.0.0 or higher
- **MongoDB Atlas Account**: A cloud cluster from [MongoDB Atlas](https://www.mongodb.com/atlas)

---

### 2. Installation

Clone the repository and install dependencies for both `server/` and `client/` from the root directory:

```bash
git clone https://github.com/your-username/FinTrack.git
cd FinTrack
npm run install:all
```

---

### 3. Environment Configuration

Create `server/.env` from the template:

```bash
cp server/.env.example server/.env
```

Fill in your credentials inside `server/.env`:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/fintrack?retryWrites=true&w=majority
JWT_SECRET=your_long_random_jwt_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

*(Optional)* If deploying frontend and backend on separate origins, copy `client/.env.example` to `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

> **Security Note:** `.env` files are excluded by `.gitignore`. Never commit database credentials or JWT secrets to version control.

---

### 4. Running the Application

Start both the Express API server (`http://localhost:5000`) and Vite frontend (`http://localhost:5173`) with a single command from the project root:

```bash
npm run dev
```

- **Frontend Application:** `http://localhost:5173`
- **Backend API Server:** `http://localhost:5000`
- **Health Check Endpoint:** `http://localhost:5000/api/health`

To build the frontend for production:

```bash
npm run build
```

---

### 5. Optional Sample Data

You can populate realistic sample financial data in either of two ways:

- **In the UI:** Register a new account and click **Load Sample Data** on the Dashboard (or **Populate Sample Data** in **Settings**).
- **Via CLI:** Run the seed script from the root folder:
  ```bash
  npm run seed
  ```
  This creates or refreshes the demo account `demo@fintrack.app` (password: `DemoUser@123`) with 6 months of transactions, monthly budgets, and savings goals.

---

## 📡 API Reference Overview

| Endpoint | Method | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `/api/health` | `GET` | Service health check | No |
| `/api/auth/register` | `POST` | Register a new user account | No |
| `/api/auth/login` | `POST` | Sign in and receive a JWT | No |
| `/api/auth/forgot-password` | `POST` | Generate a 15-minute password reset token | No |
| `/api/auth/reset-password` | `POST` | Reset password using a valid token | No |
| `/api/auth/me` | `GET` | Retrieve the authenticated user profile | Yes |
| `/api/auth/profile` | `PUT` | Update name, email, occupation, and currency | Yes |
| `/api/auth/password` | `PUT` | Change account password | Yes |
| `/api/dashboard/summary` | `GET` | Monthly KPIs, 6-month trend, category split, recent items | Yes |
| `/api/dashboard/alerts` | `GET` | Budget threshold warnings & upcoming goal deadlines | Yes |
| `/api/transactions` | `GET`, `POST` | List (filtered/sorted/paginated) or create a transaction | Yes |
| `/api/transactions/:id` | `PUT`, `DELETE` | Update or delete a transaction | Yes |
| `/api/budgets` | `GET`, `POST` | List monthly budgets with spent totals, or create a budget | Yes |
| `/api/budgets/:id` | `PUT`, `DELETE` | Update or delete a monthly budget | Yes |
| `/api/goals` | `GET`, `POST` | List or create savings goals | Yes |
| `/api/goals/:id` | `PUT`, `DELETE` | Update or delete a savings goal | Yes |
| `/api/goals/:id/contribute` | `PATCH` | Add funds to an existing savings goal | Yes |
| `/api/reports` | `GET` | Yearly KPIs, 12-month comparisons, and category analytics | Yes |
| `/api/seed/sample` | `POST` | Populate sample records for the authenticated user | Yes |

---

## 🔒 Security & Data Privacy

1. **Password Hashing**: User passwords are salted and hashed with `bcryptjs` (12 salt rounds) via a Mongoose pre-save hook before persistence.
2. **JWT Authentication**: Protected endpoints validate `Authorization: Bearer <token>` headers and attach the authenticated user to every request.
3. **Response Sanitization**: Password hashes and reset tokens use `select: false` at the schema level and are omitted from serialized user responses.
4. **Strict Per-User Isolation**: Every query, aggregation pipeline, update, and deletion filters strictly by `{ user: req.user._id }` so users can only access their own financial records.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
