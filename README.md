# 💎 SpendWise — Smart Expense & Budget Planner

[![Node.js](https://img.shields.io/badge/Node.js-v20+-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://react.dev/)
[![Express](https://img.shields.io/badge/Express-4.21-black.svg)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-emerald.svg)](https://www.mongodb.com/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v3.4-38bdf8.svg)](https://tailwindcss.com/)
[![JWT](https://img.shields.io/badge/Auth-JWT%20%26%20bcrypt-orange.svg)](https://jwt.io/)

**SpendWise** is a modern, production-quality full-stack personal finance management web application engineered as a high-end fintech SaaS platform. SpendWise helps individuals master their money by tracking multi-category income and expenses, creating dynamic budgets with real-time threshold warnings, calculating automated savings goal requirements, visualizing trends through interactive charts, and receiving proactive algorithmic insights.

---

## 🌟 Key Highlights & Why I Built SpendWise

SpendWise was built to bridge the gap between basic toy CRUD budget trackers and true production-grade fintech SaaS systems. It demonstrates core engineering competence across:

1. **Full-Stack SaaS Architecture**: Clean separation of concerns with modular controllers, services, middleware, and domain models.
2. **Strict User Data Isolation**: Zero-knowledge architecture where User A can never view or modify User B's financial data. Every single query is strictly scoped via verified JWT identity.
3. **Multi-Step Authentication Flow**: 3-step registration capturing demographic and income benchmarks, real-time password strength validation, secure bcrypt hashing, and password recovery.
4. **Algorithmic Insights Engine**: A reusable server-side analytics service evaluating spending surges, category anomalies, and savings shifts against historical benchmarks without fake data.
5. **Dynamic Savings Goal Mathematics**: Time-based milestone engine calculating exact required monthly savings based on target dates and live balances.
6. **Polished Fintech UI/UX**: Deep obsidian dark mode, glassmorphism, responsive Recharts data visualizations, skeleton loaders, and instant demo account seeding.

---

## 🏗️ System Architecture

```mermaid
graph TD
    subgraph Client ["Frontend (React + Vite + Tailwind CSS)"]
        UI["Modern Glassmorphic UI"]
        AuthContext["Auth & JWT State Manager"]
        AxiosInterceptor["Axios Interceptor (Bearer Token)"]
        RechartsComp["Interactive Visualizations (Recharts)"]
    end

    subgraph Backend ["Backend API (Node.js + Express.js)"]
        Router["Express REST Router"]
        AuthMiddleware["JWT Verification & User Guard"]
        Controllers["Controllers (CRUD + Analytics)"]
        InsightEngine["Smart Insights & Anomaly Engine"]
        AiService["Modular AI Financial Advisor"]
    end

    subgraph Database ["Database Layer (MongoDB / Atlas)"]
        UserCol[("Users")]
        TxCol[("Transactions")]
        BudgetCol[("Budgets")]
        GoalCol[("SavingsGoals")]
        TokenCol[("PasswordResetTokens")]
    end

    UI --> AuthContext
    AuthContext --> AxiosInterceptor
    AxiosInterceptor -->|HTTP / REST with Bearer Token| Router
    Router --> AuthMiddleware
    AuthMiddleware --> Controllers
    Controllers --> InsightEngine
    Controllers --> AiService
    Controllers --> UserCol
    Controllers --> TxCol
    Controllers --> BudgetCol
    Controllers --> GoalCol
    Controllers --> TokenCol
```

---

## 🚀 Complete Feature Suite

### 1. 🔐 Authentication & Account Management
- **Multi-Step Registration**: Step 1 collects Name, Age, Gender, Occupation, City, Monthly Income, and Currency; Step 2 enforces strong password criteria (8+ chars, uppercase, lowercase, number) with interactive strength meter; Step 3 delivers personalized confirmation.
- **JWT & bcryptjs Authentication**: 30-day encrypted tokens, password salt hashing, and auto-logout upon session expiration.
- **Forgot & Reset Password**: Secure token generation with 1-hour expiration and validation.
- **Demo Account Access**: Instant one-click demo login (`demo@spendwise.com` / `Demo@12345`) pre-seeded with 6 months of historical transactions.

### 2. 📊 Executive Dashboard
- **Greeting & Overview**: Dynamic time-of-day greeting referencing the authenticated user's name.
- **4 Key Metric Cards**:
  - **Total Balance**: Real-time all-time cumulative cash balance.
  - **Monthly Income**: Current month total inflows.
  - **Monthly Expenses**: Current month total recorded spend.
  - **Monthly Savings**: `Income - Expenses` with calculated savings rate percentage badge.
- **Interactive Visuals**: Mini cash flow trend area chart, expense category donut distribution, recent ledger entries, budget watch widgets, and active savings progress.

### 3. 💳 Financial Ledger (`/transactions`)
- Multi-category income and expense logging with transaction date, amount, description, and payment mode (Cash, UPI, Credit Card, Debit Card, Bank Transfer, Other).
- **Search & Multi-Filter**: Real-time search across descriptions and categories, filter by type, category, date range, and payment method.
- **Sorting & Pagination**: Sort by newest, oldest, amount high-to-low, and amount low-to-high.
- **CSV Export**: One-click download of filtered financial records.

### 4. 🎯 Category Budget Planner (`/budgets`)
- Monthly category limits with Month & Year navigation.
- **Automated Threshold Warnings**:
  - **Safe (< 80%)**: Emerald progress bar.
  - **Warning (80% - 99%)**: Amber alert banner: `⚠️ You are approaching your Food budget.`
  - **Breached (>= 100%)**: Rose alert banner: `🚨 Your Food budget has been exceeded.`

### 5. 🏆 Savings Goals (`/goals`)
- Target milestone planning with target amount, current amount, and target completion date.
- **Automated Required Savings Math**: Calculates `Remaining Amount` and exact `Monthly Required Saving` (`You need to save ₹X/month to reach your goal by [Date]`).
- **Deposit Flow**: Quick "+₹1,000", "+₹5,000", "+₹10,000" or custom deposit modal.

### 6. 📈 Financial Analytics (`/analytics`)
- **6 to 12 Month Cash Flow Trends**: Bar charts comparing monthly inflows vs outflows.
- **Category Allocation**: Donut charts and ranked table showing percentage share of wallet.
- **Month-over-Month Comparison**: Previous month vs Current month expense delta, percentage shift, and trend badge (Increasing, Decreasing, Stable).

### 7. 💡 Smart Insights Engine (`/insights`)
- Algorithmic evaluation of live records:
  - Category spending surges (e.g. `Food spending increased by 33% this month`)
  - Above-average discretionary spend alerts
  - Savings rate improvements and drop alerts
  - Budget utilization notices

### 8. 🧠 Modular AI Financial Advisor
- Natural language query answering backed by real user transactions:
  - *"Where am I spending the most?"*
  - *"How can I save ₹5,000 this month?"*
  - *"Why did my expenses increase?"*
  - *"Can I afford a ₹40,000 laptop?"*
  - *"What category should I reduce?"*

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend Framework** | React.js (v18) + Vite (v6) | Lightning-fast rendering and modular component design |
| **Styling** | Tailwind CSS (v3.4) + Custom CSS | Glassmorphism, deep dark mode, curated palette |
| **Charts** | Recharts (v2.15) | Responsive AreaCharts, BarCharts, and PieCharts |
| **Icons** | Lucide React | Clean, scalable fintech iconography |
| **HTTP Client** | Axios (v1.7) | Auth headers and centralized 401 error interceptors |
| **Backend Framework** | Node.js + Express.js (v4.21) | RESTful API server and modular service routing |
| **Database & ODM** | MongoDB + Mongoose (v8.9) | Schema validation, indexing, and aggregation pipelines |
| **Authentication** | JWT + bcryptjs (v3.0) | Tokenized sessions and one-way password hashing |
| **Dev Database Fallback** | mongodb-memory-server | Instant standalone local execution with zero config |

---

## 📂 Project Architecture

```
spendwise/
├── package.json               # Root workspace runner scripts
├── README.md                  # Complete documentation
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB Atlas + In-Memory Fallback connector
│   ├── controllers/
│   │   ├── authController.js        # Register, Login, Me, Password recovery
│   │   ├── userController.js        # Profile and account deletion
│   │   ├── transactionController.js # Scoped ledger CRUD & filters
│   │   ├── budgetController.js      # Budget thresholds & calculations
│   │   ├── goalController.js        # Savings milestones & required math
│   │   ├── analyticsController.js   # Monthly aggregations & comparisons
│   │   ├── insightController.js     # Insights endpoint
│   │   └── aiController.js          # AI Assistant endpoint
│   ├── middleware/
│   │   ├── authMiddleware.js        # Strict JWT verification & user guard
│   │   ├── errorMiddleware.js       # 404 and global error formatting
│   │   └── validationMiddleware.js  # express-validator handler
│   ├── models/
│   │   ├── User.js                  # User schema & password hashing
│   │   ├── Transaction.js           # Income & Expense records
│   │   ├── Budget.js                # Category budget schema
│   │   ├── SavingsGoal.js           # Goals & deposit schema
│   │   └── PasswordResetToken.js    # Temporary token schema
│   ├── routes/                      # Modular REST route definitions
│   ├── services/
│   │   ├── insightService.js        # Algorithmic anomaly rule engine
│   │   └── aiAssistantService.js    # Contextual financial advisor engine
│   ├── utils/
│   │   └── seedData.js              # Realistic 6-month demo user seeder
│   ├── .env.example                 # Environment variable template
│   ├── package.json
│   └── server.js                    # Express bootstrap & auto-seeder
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   │   ├── layouts/             # MainLayout, AuthLayout, ProtectedRoute
    │   │   ├── modals/              # TransactionModal, BudgetModal, GoalModal, etc.
    │   │   └── ui/                  # Button, Input, Select, Modal, Card, Toast, etc.
    │   ├── context/                 # AuthContext, ThemeContext
    │   ├── pages/                   # All 12 application views
    │   ├── services/                # Axios API instance
    │   ├── utils/                   # Formatters, Currency & Category configs
    │   ├── App.jsx                  # Main routing definition
    │   ├── index.css                # Glassmorphism & design tokens
    │   └── main.jsx
    ├── index.html
    ├── tailwind.config.js
    ├── vite.config.js
    └── package.json
```

---

## 📡 REST API Documentation

### Authentication
- `POST /api/auth/register` — Create user account with Step 1 & 2 details.
- `POST /api/auth/login` — Authenticate credentials and receive JWT.
- `GET /api/auth/me` — Retrieve current authenticated user profile.
- `POST /api/auth/forgot-password` — Generate temporary password reset token.
- `POST /api/auth/reset-password` — Reset password using verified token.
- `POST /api/auth/change-password` — Update password while logged in.

### User Profile
- `GET /api/users/profile` — Get full user profile.
- `PUT /api/users/profile` — Update demographics, monthly income, currency, and preferences.
- `DELETE /api/users/account` — Purge user account and all personal financial records.

### Transactions
- `GET /api/transactions` — Get scoped transactions with search, category, type, date range filters, and pagination.
- `POST /api/transactions` — Add new income or expense.
- `PUT /api/transactions/:id` — Update transaction.
- `DELETE /api/transactions/:id` — Delete transaction.

### Budgets
- `GET /api/budgets?month=&year=` — Get category budgets with live spent, usage %, and 80%/100% alert status.
- `POST /api/budgets` — Create category budget limit.
- `PUT /api/budgets/:id` — Update budget amount.
- `DELETE /api/budgets/:id` — Delete budget limit.

### Savings Goals
- `GET /api/goals` — Get savings goals with calculated progress and required monthly savings.
- `POST /api/goals` — Create savings milestone.
- `PUT /api/goals/:id` — Update goal details.
- `POST /api/goals/:id/deposit` — Deposit money into goal.
- `DELETE /api/goals/:id` — Delete goal.

### Analytics & Insights
- `GET /api/analytics/summary` — Top-level cards (Balance, Income, Expenses, Savings).
- `GET /api/analytics/monthly?months=6` — 6 to 12 month cash flow aggregations.
- `GET /api/analytics/categories?timeframe=month` — Category share breakdown.
- `GET /api/analytics/month-comparison` — Month-over-month differential and percentage shift.
- `GET /api/insights` — Dynamic algorithmic anomaly insights.
- `POST /api/ai/ask` — Contextual AI financial advisor assistant.

---

## ⚙️ Installation & Running Locally

### 1. Prerequisites
- **Node.js**: v18 or later
- **npm**: v9 or later
- *(Optional)* **MongoDB**: Local MongoDB or MongoDB Atlas URI (if omitted, SpendWise automatically initializes an embedded in-memory MongoDB database).

### 2. Clone and Setup

```bash
git clone <repo-url>
cd "Budget Tracking System"
```

### 3. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

*Configure `backend/.env` (optional, defaults provided):*
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/spendwise
JWT_SECRET=spendwise_super_secure_jwt_secret_key_2026_finance_app
CLIENT_URL=http://localhost:5173
```

Start the backend:
```bash
npm start
```
*Backend runs on `http://localhost:5000` and automatically seeds the demo account on first start.*

### 4. Frontend Setup

In a new terminal:
```bash
cd frontend
npm install
npm run dev
```
*Frontend runs on `http://localhost:5173`.*

---

## 🔒 Security Architecture

1. **One-Way Password Hashing**: Passwords hashed with `bcryptjs` using a salt work factor of 10. Passwords are never stored or logged in plain text.
2. **Strict Identity Scoping**: Every database lookup, insertion, update, and deletion is constrained to `userId: req.user._id` derived from the cryptographically verified JWT.
3. **CORS Protection**: Access restricted to authorized client origins.
4. **Input Sanitization & Validation**: `express-validator` checks all inputs for email validity, password complexity, numeric bounds, and sanitizes strings.
5. **No Data Leakage**: User JSON transformations automatically strip password hashes from all responses.

---

## 🚀 Deployment Guide

### Deploying Frontend to Vercel
1. Set root directory to `frontend`.
2. Framework preset: **Vite**.
3. Build command: `npm run build`.
4. Output directory: `dist`.
5. Environment variable: `VITE_API_URL=https://your-backend.onrender.com/api`.

### Deploying Backend to Render
1. Create a Web Service pointing to the `backend` folder.
2. Build command: `npm install`.
3. Start command: `node server.js`.
4. Environment variables:
   - `MONGO_URI`: Your MongoDB Atlas connection string.
   - `JWT_SECRET`: A long random secret key.
   - `NODE_ENV`: `production`.
   - `CLIENT_URL`: Your Vercel frontend URL.

---

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).
