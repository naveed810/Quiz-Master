# QuizMaster – Full-Stack Online Quiz Application
### Web Technology and Internet Programming • Complementary Project (10 Marks)

---

## 1. Project Overview

**QuizMaster** is a full-stack, responsive web application engineered to conduct secure online technical quizzes. Designed with a modern dark **glassmorphism** visual theme, QuizMaster provides real-time timed assessments, anti-cheat server-side scoring, dynamic question palettes, comprehensive answer reviews with conceptual explanations, student performance leaderboards, and a role-protected instructor/admin portal.

### Technology Stack
- **Frontend**: Semantic HTML5, CSS3 (Modern Glassmorphism Design System, CSS Variables, Flexbox/Grid, SVG animations), Vanilla JavaScript (ES6+, Fetch API). *No heavy frontend frameworks used (React/Vue/Angular excluded as requested).*
- **Backend**: Node.js, Express.js REST API, JSON data exchange.
- **Database & Authentication**: Supabase PostgreSQL with Row Level Security (RLS) & Supabase Authentication.
- **Security & Integrity**: Answer keys are isolated in a protected relational table and evaluated exclusively on the server. Client attempts and scores cannot be tampered with.

---

## 2. Project Directory Structure

```
QuizMaster/
├── public/                      # Static client-side assets served by Express
│   ├── index.html               # Home & Student Dashboard
│   ├── login.html               # Student / Admin Login
│   ├── register.html            # Student Registration
│   ├── quiz.html                # Timed Quiz Interface with Question Palette
│   ├── result.html              # Animated Score Gauge & Detailed Review
│   ├── leaderboard.html         # Top 3 Podium & Global Rankings
│   ├── admin.html               # Admin Dashboard (Question CRUD & Audit)
│   ├── css/
│   │   └── style.css            # Master Glassmorphism Design System
│   └── js/
│       ├── app.js               # Global state, API client, Toasts, Navbar
│       ├── auth.js              # Auth controller & demo autofill
│       ├── quiz.js              # 10-min countdown timer, question jump, submit
│       ├── result.js            # SVG radial score gauge & answer review
│       ├── leaderboard.js       # Podium calculations & category filter
│       └── admin.js             # Question Bank CRUD & performance audits
├── config/
│   ├── supabase.js              # Supabase client setup (Anon & Service Role)
│   └── mockDatabase.js          # High-fidelity development fallback store
├── middleware/
│   ├── authMiddleware.js        # JWT / Supabase Auth session verifier
│   └── adminMiddleware.js       # Server-side admin role gatekeeper
├── routes/
│   ├── authRoutes.js            # /api/auth (register, login, me)
│   ├── quizRoutes.js            # /api (categories, questions, submit, results)
│   ├── leaderboardRoutes.js     # /api/leaderboard
│   └── adminRoutes.js           # /api/admin (stats, questions CRUD, attempts)
├── sql/
│   ├── schema.sql               # PostgreSQL tables, triggers, indexes
│   ├── policies.sql             # Row Level Security (RLS) security rules
│   └── seed.sql                 # 4 categories + 40 questions & answer keys
├── tests/
│   └── test_api.js              # Automated 12-suite end-to-end verification
├── .env.example                 # Environment variables specification
├── .env                         # Active configuration
├── .gitignore                   # Ignored files (node_modules, logs, etc.)
├── package.json                 # Project dependencies & scripts
├── server.js                    # Express application entry point
└── README.md                    # Project documentation & presentation guide
```

---

## 3. Installation & Local Startup

### Prerequisites
- **Node.js** (v18.x or higher)
- **npm** (v9.x or higher)

### Step 1: Install Dependencies
Open a terminal in the project directory:
```bash
npm install
```

### Step 2: Configure Environment
Copy `.env.example` to `.env` (already created for you):
```bash
cp .env.example .env
```

### Step 3: Start the Web Application
```bash
npm start
```
Or for auto-reload during development:
```bash
npm run dev
```

### Step 4: Open in Your Browser
Open your browser and navigate to:
```
http://localhost:3000
```

---

## 4. Supabase Setup Instructions (PostgreSQL & RLS)

QuizMaster comes with an intelligent dual-mode architecture:
- If Supabase credentials are not yet entered, it runs on an internal development store with all 40 questions and sample data ready for instant testing.
- Connecting your live Supabase project takes under 2 minutes:

### Step-by-Step Supabase Configuration:

1. **Create Project**: Go to [https://supabase.com](https://supabase.com) and create a free project.
2. **Execute Database Migrations in SQL Editor**:
   - In your Supabase dashboard, click **SQL Editor** on the left menu.
   - Run the contents of `sql/schema.sql` (Creates `profiles`, `categories`, `questions`, `answer_keys`, `quiz_attempts`, `quiz_attempt_answers`, triggers, and indexes).
   - Run the contents of `sql/policies.sql` (Enables Row Level Security on all tables and configures access control policies).
   - Run the contents of `sql/seed.sql` (Inserts HTML5, CSS3, JavaScript, Python categories, along with 40 vetted questions and answer keys).
3. **Copy API Credentials**:
   - Go to **Project Settings** -> **API**.
   - Copy **Project URL** -> paste as `SUPABASE_URL` in `.env`.
   - Copy **Project API Key (anon/public)** -> paste as `SUPABASE_ANON_KEY` in `.env`.
   - Copy **Project API Key (service_role/secret)** -> paste as `SUPABASE_SERVICE_ROLE_KEY` in `.env`.
4. **Restart Server**:
   ```bash
   npm start
   ```
   The console will display:
   ```
   ✅ Supabase client successfully initialized with provided credentials.
   ```

---

## 5. Security & Anti-Cheat Architecture

1. **Separation of Concerns for Answer Keys**:
   - Questions in `public.questions` store only `question_text`, `options` (array of 4), `explanation`, and `difficulty`.
   - Correct options are stored exclusively in the separate table `public.answer_keys`.
   - Row Level Security (RLS) forbids any public or regular student query on `answer_keys`.
2. **Server-Side Score Calculation**:
   - The browser sends only `{ categoryId, answers: [ { questionId, selectedOptionIndex } ], timeSpentSeconds }`.
   - The backend checks each question against `answer_keys` using the elevated `service_role` client.
   - Percentage, points, and pass/fail status are computed on the server. No client score is ever trusted.
3. **Role-Based Server Authorization**:
   - Admin routes (`/api/admin/*`) are defended by `adminMiddleware.js`.
   - Attempting to access admin routes with a student token or unauthorized header yields `403 Forbidden`.
4. **Duplicate Submission Prevention**:
   - UI locks the submission button and sets a submission mutex flag to prevent accidental multiple submissions.

---

## 6. Pre-Configured Demo Credentials

For instant faculty evaluation and grading without manual sign-up:

| Role | Email | Password | Pre-loaded Access |
| :--- | :--- | :--- | :--- |
| **Student** | `student@quizmaster.edu` | `password123` | Take quizzes, view dashboard stats, view personal attempts |
| **Admin** | `admin@quizmaster.edu` | `password123` | Question Bank CRUD, audit all student attempts, platform KPIs |

*Note: On `login.html`, click **"Student Demo"** or **"Admin Demo"** to autofill these credentials with a single click.*

---

## 7. Automated Testing Suite

To run the automated 12-suite end-to-end test runner:
```bash
node tests/test_api.js
```

### Verified Test Cases:
1. `GET /api/health` -> System health and database configuration.
2. `GET /api/categories` -> 4 domains (HTML, CSS, JS, Python) with question counts.
3. `GET /api/questions/javascript` -> Returns 10 questions with 4 choices; confirms `correct_option_index` is omitted.
4. `POST /api/auth/register` -> Creates new student profile and generates JWT.
5. `POST /api/auth/login` -> Authenticates student credentials.
6. `POST /api/auth/login` (Admin) -> Authenticates instructor account with `admin` role.
7. `POST /api/quiz/submit` -> Evaluates answers server-side, records attempt, calculates accuracy.
8. `GET /api/results/:attemptId` -> Retrieves attempt result and answers review.
9. `GET /api/user/attempts` & `GET /api/user/stats` -> Verifies student dashboard aggregation.
10. `GET /api/leaderboard` -> Generates rankings and supports category filtering.
11. Admin Security Guard -> Validates that student receives `403 Forbidden` on `/api/admin/stats`.
12. Admin Question CRUD -> Verifies creating, updating, and deleting questions.

---

## 8. Faculty Presentation & Viva Guide (10 Marks Project)

Use these talking points when presenting to your college examiner:

### Q1: What makes this project full-stack?
> *"QuizMaster integrates a modern presentation layer using HTML5, CSS3 glassmorphism, and Vanilla JS with a Node.js/Express REST API backend and a Supabase PostgreSQL relational database with Row Level Security."*

### Q2: Why did you not use React or Vue?
> *"Under the Web Technology curriculum, demonstrating core mastery of Vanilla JavaScript DOM manipulation, asynchronous Fetch APIs, CSS Custom Properties, Flexbox, CSS Grid, and semantic HTML5 shows deeper foundational understanding than relying on abstracted framework runtimes."*

### Q3: How do you prevent cheating on the frontend?
> *"We decoupled the question data from the answer keys. When a student requests a quiz via `GET /api/questions/:categoryId`, the SQL schema and RLS policies guarantee that correct answer indices are never delivered to the client. Upon completion, the student's selections are sent to `POST /api/quiz/submit`, where the server evaluates the answers against the protected `answer_keys` table and writes the immutable score."*

### Q4: How is security handled on the Admin panel?
> *"Admin security is enforced on the server via `adminMiddleware.js`, not just by hiding UI buttons. Any request to `/api/admin/*` must include a valid JWT token associated with an account whose role in the `profiles` table is strictly `'admin'`. A student attempting to POST or DELETE questions receives an immediate HTTP 403 Forbidden error."*

---

*QuizMaster is developed for academic evaluation under the Web Technology & Internet Programming curriculum.*
