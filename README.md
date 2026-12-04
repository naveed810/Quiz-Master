# 🚀 QuizMaster – Full-Stack Online Quiz Application

**A Modern, Secure & Interactive Online Quiz Platform**

[![Live Demo](https://img.shields.io/badge/Live-Demo-blue?style=for-the-badge)](https://quiz-master-6byr.onrender.com)
[![GitHub](https://img.shields.io/badge/GitHub-Repository-black?style=for-the-badge&logo=github)](https://github.com/naveed810/Quiz-Master)
[![Node.js](https://img.shields.io/badge/Node.js-Backend-green?style=for-the-badge&logo=node.js)](https://nodejs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Database-3ECF8E?style=for-the-badge&logo=supabase)](https://supabase.com/)

## 📌 1. Project Overview

QuizMaster is a full-stack, responsive online quiz application developed to conduct secure online technical assessments.

The platform provides students with an interactive quiz experience featuring timed assessments, dynamic question navigation, automatic server-side evaluation, detailed answer reviews, performance tracking, and leaderboard rankings.

It also includes a role-protected administrator portal for managing quiz questions and monitoring student performance.

The application follows a modern **Dark Glassmorphism UI design** with responsive layouts and interactive components.

## ✨ 2. Key Features

### 👨‍🎓 Student Features
- Student registration and secure login.
- Multiple quiz categories: HTML, CSS, JavaScript and Python.
- Timed quiz assessments.
- Dynamic question navigation.
- Previous and next question controls.
- Question number palette.
- Automatic server-side score calculation.
- Detailed answer review with explanations.
- Individual performance tracking.
- Quiz attempt history.
- Leaderboard rankings.

### 🛡️ Admin Features
- Secure administrator authentication.
- Role-based access control.
- Add new quiz questions.
- Update existing questions.
- Delete quiz questions.
- Manage correct answers.
- View student quiz attempts.
- Monitor platform statistics.

### 🔐 Security Features
- Supabase authentication.
- Protected API routes.
- Role-based authorization.
- Database Row Level Security (RLS).
- Server-side answer evaluation.
- Protected answer keys.
- Backend score validation.
- Anti-cheat score protection.

## 🛠️ 3. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Node.js, Express.js |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Authentication |
| API | REST API, JSON |
| Security | JWT, RLS, Middleware |
| Deployment | Render |
| Version Control | Git, GitHub |

## 🏗️ 4. Project Architecture

```text
QuizMaster/
│
├── config/
│   ├── mockDatabase.js
│   └── supabase.js
│
├── middleware/
│   ├── adminMiddleware.js
│   └── authMiddleware.js
│
├── public/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── admin.js
│   │   ├── app.js
│   │   ├── auth.js
│   │   ├── leaderboard.js
│   │   ├── quiz.js
│   │   └── result.js
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── quiz.html
│   ├── result.html
│   ├── leaderboard.html
│   └── admin.html
│
├── routes/
│   ├── adminRoutes.js
│   ├── authRoutes.js
│   ├── leaderboardRoutes.js
│   └── quizRoutes.js
│
├── sql/
│   ├── schema.sql
│   ├── seed.sql
│   ├── policies.sql
│   ├── grant_permissions.sql
│   └── migration_policies_and_functions.sql
│
├── tests/
│   └── test_api.js
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── server.js
```

## ⚙️ 5. Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git
- A Supabase account

### Step 1: Clone the Repository

```bash
git clone https://github.com/naveed810/Quiz-Master.git
```

### Step 2: Navigate to the Project

```bash
cd Quiz-Master
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Configure Environment Variables

Create a `.env` file in the project root.

Configure the required environment variables using `.env.example` as a reference.

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_secret_key
```

Add any other variables required by the project configuration.

**Important:** Never upload your `.env` file or expose your Supabase service-role key publicly.

### Step 5: Configure Supabase Database

1. Create a Supabase project.
2. Open the SQL Editor.
3. Configure the database using the SQL files provided in the `sql/` directory.
4. Set up the required tables, relationships, functions and RLS policies.
5. Configure authentication and database permissions.

### Step 6: Start the Application

```bash
npm start
```

Open your browser:

```text
http://localhost:3000
```

## 📊 6. Quiz Evaluation System

QuizMaster evaluates quiz submissions on the backend.

- Correct answers are stored securely on the server.
- Student-submitted scores are never trusted.
- The backend compares submitted answers against protected answer keys.
- Scores are calculated as the number of correct answers.
- Percentages are calculated separately.

**Scoring Formula:**

```text
Score = Number of Correct Answers

Percentage = (Score / Total Questions) × 100
```

For example:

```text
Correct Answers = 8
Total Questions = 10

Score = 8/10
Percentage = 80%
```

This ensures database integrity and prevents students from manipulating their quiz scores.

## 🌐 7. Live Deployment

The application is deployed using Render.

**Live Application:**

https://quiz-master-6byr.onrender.com

**GitHub Repository:**

https://github.com/naveed810/Quiz-Master

**Supabase Dashboard:**

https://supabase.com/dashboard/project/aitqetcegfboivvkdbtj

Render automatically deploys new changes whenever updates are pushed to the connected GitHub repository.

## 🧪 8. Testing

The project includes an automated API test suite.

Run:

```bash
node tests/test_api.js
```

The tests cover application health, authentication, categories, questions, quiz submissions, results, student statistics, leaderboard functionality and administrator authorization.

## 🎯 9. Project Objectives

- Develop a complete full-stack online quiz platform.
- Implement secure authentication and authorization.
- Integrate a PostgreSQL database using Supabase.
- Build RESTful APIs using Node.js and Express.js.
- Implement secure server-side quiz evaluation.
- Provide real-time performance tracking and rankings.
- Deploy a functional web application.

## 🔮 10. Future Enhancements

- More programming and technical quiz categories.
- Advanced analytics and performance reports.
- Question difficulty levels.
- Randomized question sets.
- Certificate generation.
- Enhanced administrator dashboard.
- Additional assessment and monitoring features.

## 👨‍💻 11. Developer

**Naveed Basha Shaik**

- GitHub: [@naveed810](https://github.com/naveed810)
- Project: [QuizMaster](https://github.com/naveed810/Quiz-Master)
- Live Demo: [QuizMaster Website](https://quiz-master-6byr.onrender.com)

## 📜 12. License

This project is developed as an academic complementary project for educational and learning purposes.

---

⭐ **If you find this project interesting, consider giving the repository a star!**

**QuizMaster – Making Online Assessments Smarter, Simpler and More Secure.**
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/d000cbc7-db35-4bfd-8b48-e8008f784f8f" />
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/433ca4c0-437e-4423-8925-8d5392c54bb8" />
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/be42fca3-400d-46ca-a091-cb2d2b14cf7c" />
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/e53f28a6-85bd-49f9-aaea-aed77717bd42" />
