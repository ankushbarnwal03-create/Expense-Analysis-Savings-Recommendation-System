# Expense Analysis & Savings Recommendation System 💰📊

A complete, production-grade Full Stack Web Application built with **React.js**, **Node.js**, **Express.js**, and a local **SQLite** database. Engineered specifically as a capstone project for final-year Computer Science students, with clean separation of concerns, robust security practices, and a deterministic rule-based financial recommendation engine.

---

## 📑 Table of Contents
1. [Project Introduction](#project-introduction)
2. [Problem Statement](#problem-statement)
3. [Project Objectives](#project-objectives)
4. [Technology Stack](#technology-stack)
5. [System Architecture](#system-architecture)
6. [Key Features](#key-features)
7. [Database Design & Schema](#database-design--schema)
8. [Smart Savings Recommendation Engine](#smart-savings-recommendation-engine)
9. [Project Folder Structure](#project-folder-structure)
10. [REST API Documentation](#rest-api-documentation)
11. [Installation & Execution Guide](#installation--execution-guide)
12. [Interview & Viva Preparation Notes](#interview--viva-preparation-notes)
13. [Future Enhancements](#future-enhancements)

---

## 1. Project Introduction

Personal budgeting is often cumbersome and prone to abandonment due to complex spreadsheets or opaque automated tools. The **Expense Analysis & Savings Recommendation System** bridges this gap by providing an intuitive, privacy-preserving, and visually engaging web application. It empowers individuals to record their cash flows, visually inspect spending patterns across categories, track progress towards monthly savings goals, and receive actionable, mathematically sound recommendations to curb unnecessary discretionary expenditures.

---

## 2. Problem Statement

Modern consumers frequently encounter:
* **Impulsive Discretionary Spending**: Lack of awareness regarding micro-transactions and impulse buys (online shopping, dining out, entertainment subscriptions).
* **Unrealistic Financial Goal Setting**: Setting savings targets that either fail to account for mandatory living costs (rent, utilities, healthcare) or exceed disposable income.
* **Complex or Paid Tools**: Existing enterprise finance software often requires paid cloud subscriptions, exposes personal financial records to third-party cloud servers, or uses complex machine learning models that lack explainability.

**Solution**: A local-first, zero-cloud-cost financial management platform featuring transparent, rule-based recommendations that clearly explain *why* and *how much* to reduce in flexible spending categories.

---

## 3. Project Objectives

1. **Secure Multi-User Accounting**: Allow users to register, securely authenticate via encrypted credentials (bcrypt), and isolate individual financial ledgers.
2. **Automated Balance & Ledger Computation**: Accurately calculate financial totals in real-time (`Current Balance = Total Income - Total Expenses`) directly using parameterized SQL queries.
3. **Multi-Dimensional Categorization**: Support 8 standardized expense categories (`Food`, `Travel`, `Shopping`, `Education`, `Bills`, `Healthcare`, `Entertainment`, `Other`).
4. **Interactive Financial Visualizations**: Render responsive charts (Donut Chart for category share, Grouped Bar Chart for income vs. expenses, Line Chart for savings trends) using Recharts.
5. **Deterministic Recommendation Engine**: Implement a rule-based algorithm in JavaScript that identifies high discretionary spends, tests goal viability, and outputs safe reductions without reducing category spending below zero.

---

## 4. Technology Stack

### Frontend
* **React.js 18**: Component-based UI architecture with functional components and hooks (`useState`, `useEffect`, `useContext`).
* **Vite**: High-speed build tool and modern development server with hot module replacement.
* **Recharts**: Composable charting library built on SVG and React components.
* **Lucide React**: Clean, lightweight icons for financial dashboards.
* **Vanilla CSS (Design Tokens)**: Modern, responsive dark slate theme with glassmorphism cards and smooth micro-interactions.

### Backend
* **Node.js (v20+ / v22+ / v24+)**: Asynchronous JavaScript runtime environment.
* **Express.js**: Fast, minimalist web framework for RESTful routing and middleware pipeline.
* **JWT (JSON Web Tokens)**: Stateless token-based user authentication.
* **bcryptjs**: Pure-JavaScript password hashing (enforcing 10 salt rounds with zero native build dependencies).

### Database
* **SQLite (Local Database File)**: Zero-configuration, serverless, transactional SQL engine. Uses Node.js native `node:sqlite` standard library with parameterized prepared statements and foreign key constraint enforcement (`PRAGMA foreign_keys = ON;`).

---

## 5. System Architecture

```mermaid
graph TD
    User([User Browser]) <--> |HTTP / JSON REST API| ViteClient[React.js Frontend Client]
    ViteClient <--> |JWT Bearer Tokens| ExpressServer[Express.js REST API Server]
    
    subgraph ExpressServer
        AuthMW[JWT Auth Middleware]
        AuthRoutes[Auth Routes]
        IncomeRoutes[Income Routes]
        ExpenseRoutes[Expense Routes]
        GoalRoutes[Goals Routes]
        DashboardRoutes[Dashboard Routes]
        AnalysisRoutes[Analysis Routes]
        RecRoutes[Recommendation Engine]
    end
    
    ExpressServer <--> |Parameterized Prepared Statements| SQLiteDB[(Local SQLite Database)]
```

---

## 6. Key Features

1. **Authentication & User Isolation**:
   - Secure registration and login with bcrypt hashing.
   - JWT tokens stored securely in client local storage with automatic expiry handling.
   - Database queries strictly scoped by `WHERE user_id = ?`.

2. **Real-Time Financial Dashboard**:
   - 5 Key Performance Cards: Total Income, Total Expenses, Current Balance, Total Savings, Monthly Savings Target.
   - Visual progress bar tracking savings percentage towards target.
   - Category spending snapshot and recent transactions feed.

3. **Income & Expense Management**:
   - Full CRUD (Create, Read, Update, Delete) with interactive modal dialogs.
   - Filter records by specific month (`YYYY-MM`) or category.
   - Instant search by title or description.

4. **Expense Analytics with Recharts**:
   - **Pie/Donut Chart**: Category-wise distribution with custom formatted tooltips.
   - **Grouped Bar Chart**: Month-by-month Income vs. Expense comparison for the past 6 months.
   - **Line Chart**: Net savings trajectory over time.
   - Graceful empty-state feedback when transactions have not yet been recorded.

5. **Smart Rule-Based Recommendation Engine**:
   - Compares user's actual savings against their target.
   - Categorizes expenses into **Essential** (Bills, Healthcare, Education) vs. **Discretionary** (Shopping, Entertainment, Food, Travel, Other).
   - Generates realistic, capped reduction suggestions.
   - Identifies unrealistic targets and explains why.
   - Shows projected savings if the recommendations are followed.

6. **Unified Transaction History & CSV Export**:
   - Consolidated ledger of both income and expenses.
   - Search by keyword, filter by type, month, and category.
   - One-click **Export to CSV** for local spreadsheet analysis.

---

## 7. Database Design & Schema

The database automatically initializes upon backend startup (`backend/database/expense_system.sqlite`) with foreign key enforcement and indexes.

```mermaid
erDiagram
    USERS ||--o{ INCOME : "earns"
    USERS ||--o{ EXPENSES : "spends"
    USERS ||--o{ SAVINGS_GOALS : "targets"

    USERS {
        int id PK
        string name
        string email UK
        string password
        datetime created_at
    }

    INCOME {
        int id PK
        int user_id FK
        string source
        real amount
        string date
        string description
        datetime created_at
    }

    EXPENSES {
        int id PK
        int user_id FK
        string category
        real amount
        string date
        string description
        datetime created_at
    }

    SAVINGS_GOALS {
        int id PK
        int user_id FK
        string month
        real target_amount
        datetime created_at
        datetime updated_at
    }
```

### Table Definitions

```sql
-- 1. Users Table
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Income Table
CREATE TABLE income (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  source TEXT NOT NULL,
  amount REAL NOT NULL CHECK(amount > 0),
  date TEXT NOT NULL,
  description TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. Expenses Table
CREATE TABLE expenses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  category TEXT NOT NULL CHECK(category IN ('Food', 'Travel', 'Shopping', 'Education', 'Bills', 'Healthcare', 'Entertainment', 'Other')),
  amount REAL NOT NULL CHECK(amount > 0),
  date TEXT NOT NULL,
  description TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 4. Savings Goals Table
CREATE TABLE savings_goals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  month TEXT NOT NULL, -- Format: YYYY-MM
  target_amount REAL NOT NULL CHECK(target_amount >= 0),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, month),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

---

## 8. Smart Savings Recommendation Engine

The recommendation system is implemented in pure JavaScript using **deterministic heuristic rules** (zero external paid APIs, zero cloud latency, 100% auditable):

### Algorithm Workflow
1. **Financial Baseline Calculation**:
   $$\text{Monthly Savings} = \text{Monthly Income} - \text{Monthly Expenses}$$
   $$\text{Shortfall} = \max(0, \text{Savings Goal} - \text{Monthly Savings})$$

2. **Categorization & Essential Protection**:
   * **Essential**: `Bills`, `Healthcare`, `Education` (Never recommended to cut essential health/education, capped at 0% reduction).
   * **Discretionary / Flexible**: `Shopping` (max cut 40%), `Entertainment` (max cut 45%), `Food` (max cut 25%), `Travel` (max cut 25%), `Other` (max cut 30%).

3. **Viability & Realistic Goal Checks**:
   * **Rule 1 (Exceeds Income)**: If $\text{Savings Goal} > \text{Monthly Income}$, flag as unachievable without supplementary revenue.
   * **Rule 2 (Violates Essentials)**: If $\text{Monthly Income} - \text{Essential Expenses} < \text{Savings Goal}$, warn user that reaching the goal would compromise survival necessities.
   * **Rule 3 (Goal Achieved)**: If $\text{Current Savings} \ge \text{Savings Goal}$, praise user and recommend building an emergency reserve or long-term index investment.

4. **Proportional Trimming Calculation**:
   * Discretionary categories are sorted by highest expenditure.
   * For each category $C$ with spend $S_C$ and maximum cut ratio $R_C$:
     $$\text{Suggested Cut} = \min(\lfloor S_C \times R_C \rfloor, \text{Remaining Shortfall})$$
   * Expense amounts are strictly bounded so that new expense $\ge 0$.

5. **Impact Estimation**:
   $$\text{Projected Savings} = \text{Current Savings} + \sum \text{Suggested Cuts}$$
   $$\text{Projected Goal Completion} = \min\left(100, \frac{\text{Projected Savings}}{\text{Savings Goal}} \times 100\right)$$

---

## 9. Project Folder Structure

```
expense-analysis-system/
├── backend/
│   ├── database/
│   │   ├── db.js                 # node:sqlite database wrapper & prepared statements
│   │   ├── init.js               # Table schemas and indices initialization
│   │   └── seed.js               # Demo dataset seeding script
│   ├── middleware/
│   │   └── auth.js               # JWT verification middleware
│   ├── routes/
│   │   ├── auth.js               # User registration, login, and profile lookup
│   │   ├── income.js             # Income CRUD & month filtering
│   │   ├── expenses.js           # Expense CRUD, category & month filtering
│   │   ├── goals.js              # Monthly savings targets
│   │   ├── dashboard.js          # Consolidated dashboard metrics
│   │   ├── analysis.js           # Recharts analytics data aggregation
│   │   ├── recommendations.js    # Rule-based recommendation engine
│   │   └── transactions.js       # Unified transaction ledger
│   ├── .env.example              # Sample environment variables
│   ├── package.json              # Backend dependencies & scripts
│   └── server.js                 # Express server configuration
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ConfirmModal.jsx  # Deletion confirmation dialog
│   │   │   ├── ExpenseModal.jsx  # Add/Edit expense modal
│   │   │   ├── GoalModal.jsx     # Set savings target modal
│   │   │   ├── IncomeModal.jsx   # Add/Edit income modal
│   │   │   ├── Modal.jsx         # Accessible modal shell
│   │   │   ├── Navbar.jsx        # Top application header & quick action buttons
│   │   │   ├── ProgressBar.jsx   # Animated savings target progress indicator
│   │   │   ├── Sidebar.jsx       # Responsive navigation sidebar
│   │   │   └── StatCard.jsx      # Animated financial KPI card
│   │   ├── context/
│   │   │   └── AuthContext.jsx   # React Context for authentication & user state
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── ExpenseAnalysis.jsx
│   │   │   ├── ExpenseManagement.jsx
│   │   │   ├── IncomeManagement.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── SavingsRecommendations.jsx
│   │   │   └── TransactionHistory.jsx
│   │   ├── services/
│   │   │   └── api.js            # Centralized API service client
│   │   ├── App.jsx               # Main application routing and shell
│   │   ├── index.css             # Design tokens, CSS variables, and layout styles
│   │   └── main.jsx              # React DOM entry point
│   ├── index.html                # HTML5 template with Google Fonts
│   ├── package.json              # Frontend dependencies
│   └── vite.config.js            # Vite configuration with API reverse proxy
├── .gitignore
├── package.json                  # Root convenience scripts
└── README.md                     # Documentation
```

---

## 10. REST API Documentation

All routes except `/api/auth/register` and `/api/auth/login` require an `Authorization: Bearer <token>` header.

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register new user (`name`, `email`, `password`) |
| `POST` | `/api/auth/login` | Login user and receive JWT |
| `GET` | `/api/auth/me` | Fetch authenticated user details |
| `GET` | `/api/income?month=YYYY-MM` | Fetch income records (optional month filter) |
| `POST` | `/api/income` | Add income (`source`, `amount`, `date`, `description`) |
| `PUT` | `/api/income/:id` | Update income record |
| `DELETE` | `/api/income/:id` | Delete income record |
| `GET` | `/api/expenses?month=YYYY-MM&category=Cat` | Fetch expense records with filters |
| `POST` | `/api/expenses` | Add expense (`category`, `amount`, `date`, `description`) |
| `PUT` | `/api/expenses/:id` | Update expense record |
| `DELETE` | `/api/expenses/:id` | Delete expense record |
| `GET` | `/api/goals/current?month=YYYY-MM` | Get savings goal and progress for month |
| `POST` | `/api/goals` | Set/update monthly savings target (`month`, `target_amount`) |
| `GET` | `/api/dashboard/summary` | Consolidated dashboard KPIs and recent transactions |
| `GET` | `/api/analysis?month=YYYY-MM` | Category breakdown, monthly comparison, and trends |
| `GET` | `/api/recommendations?month=YYYY-MM` | Rule-based savings recommendations and impact |
| `GET` | `/api/transactions` | Unified transaction ledger with filters and search |

---

## 11. Installation & Execution Guide

### Prerequisites
* **Node.js**: Version 20.x, 22.x, or 24.x installed on your computer.
* **npm**: Version 9.x or higher.

### Step 1: Clone or Navigate to the Workspace
```bash
cd "expense-analysis-system"
```

### Step 2: Install Backend Dependencies
```bash
cd backend
npm install
```

### Step 3: Install Frontend Dependencies
```bash
cd ../frontend
npm install
```

### Step 4: Seed Demo Data (Optional for Quick Demo)
To immediately populate the database with a realistic demo scenario (Income: ₹25,000, Expenses: ₹20,000, Goal: ₹8,000):
```bash
cd ../backend
npm run seed
```
*Demo Credentials:*
* **Email**: `student@btech.edu`
* **Password**: `student123`

### Step 5: Start the Backend Server
```bash
cd ../backend
npm start
```
The server will run at: `http://localhost:5000`

### Step 6: Start the Frontend Application
In a separate terminal window:
```bash
cd frontend
npm run dev
```
Open your browser and navigate to: `http://localhost:5173`

---

## 12. Interview & Viva Preparation Notes

When explaining this project to technical interviewers or college examiners:

1. **Why SQLite instead of MongoDB or MySQL?**
   > *"SQLite is an embedded, transactional SQL engine that stores data in a single local file. It requires zero cloud configuration, enforces ACID compliance, and executes with sub-millisecond latency. For a personal budgeting application, keeping data on the client device guarantees maximum privacy."*

2. **How does the recommendation system differ from Machine Learning?**
   > *"Rather than using a black-box ML model that requires large training datasets and cloud API calls, we implemented a deterministic rule-based heuristic engine. It categorizes expenses into essential and discretionary buckets, prevents suggestions that violate essential living costs, and caps reductions to realistic thresholds (e.g. 40% on Shopping). This provides explainability and transparency to the user."*

3. **How is user data isolated?**
   > *"Every incoming API request is verified by our JWT authentication middleware. The extracted `userId` is bound to every database query using parameterized SQL statements (`WHERE user_id = ?`). Users cannot read, edit, or delete transactions belonging to another account."*

4. **Why use bcryptjs instead of plain text or MD5?**
   > *"Plain text exposes passwords if the database is breached, and MD5/SHA256 are susceptible to fast rainbow table lookups. Bcrypt incorporates a cryptographic salt and configurable work factor (10 rounds in our app) to make brute-force attacks computationally infeasible."*

---

## 13. Future Enhancements

* **Receipt Scanning with OCR**: Extract receipt totals and dates automatically from uploaded images.
* **Recurring Subscriptions Tracker**: Automated alerts for upcoming monthly bills.
* **Budget Alerts**: Browser push notifications when a user spends over 80% of their category budget.
* **Multi-Currency Support**: Exchange rate conversion for international currencies.
