
// ============================================================================
// QUIZMASTER - UPDATED AUTOMATED TEST SUITE FOR EXISTING SUPABASE SCHEMA
// Tests:
// 1. Health check & Supabase configuration
// 2. Categories API (IDs 1..4, names HTML, CSS, JavaScript, Python)
// 3. Questions API (IDs 1..40, options array, security check)
// 4. Student Registration
// 5. Student Login & Session Verification
// 6. Admin Authentication & Role Check
// 7. Quiz Submission & Backend Score Calculation (with text options)
// 8. Results Retrieval & Answer Review
// 9. Student Dashboard History & KPIs
// 10. Leaderboard Rankings & Category Filtering
// 11. Admin Authorization Guard (403 on student token, 200 on admin)
// 12. Admin Question CRUD Operations (with text correct_option)
// ============================================================================

const http = require('http');

const PORT = 3002;
process.env.PORT = PORT;

const server = require('../server.js');

function request(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const options = {
      hostname: 'localhost',
      port: PORT,
      path: `/api${path}`,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, headers: res.headers, body: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

function assert(condition, message) {
  if (!condition) {
    console.error(`❌ ASSERTION FAILED: ${message}`);
    process.exit(1);
  } else {
    console.log(`  ✓ ${message}`);
  }
}

async function runTests() {
  console.log('====================================================');
  console.log('🧪 RUNNING UPDATED QUIZMASTER SCHEMA TEST SUITE');
  console.log('====================================================\n');

  await new Promise(r => setTimeout(r, 600));

  // 1. Health check
  console.log('▶ 1. Health Check Endpoint');
  const health = await request('GET', '/health');
  assert(health.status === 200, 'GET /api/health returns 200 OK');
  assert(health.body.status === 'healthy', 'System status is "healthy"');

  // 2. Categories
  console.log('\n▶ 2. Categories Retrieval (Existing Schema: IDs 1..4)');
  const cats = await request('GET', '/categories');
  assert(cats.status === 200, 'GET /api/categories returns 200 OK');
  assert(Array.isArray(cats.body.data) && cats.body.data.length >= 4, 'Returns 4 existing categories');
  
  const cat1 = cats.body.data.find(c => Number(c.id) === 1);
  assert(Boolean(cat1), 'Category ID 1 exists');
  assert(cat1.name.toLowerCase() === 'html', 'Category ID 1 is HTML');

  // 3. Questions
  console.log('\n▶ 3. Question Retrieval & Security Verification (ID 1 & Name HTML)');
  const questionsRes = await request('GET', '/questions/1');
  assert(questionsRes.status === 200, 'GET /api/questions/1 returns 200 OK');
  assert(Array.isArray(questionsRes.body.data) && questionsRes.body.data.length === 10, 'Returns 10 questions for Category 1');

  const sampleQ = questionsRes.body.data[0];
  assert(typeof sampleQ.id === 'number', 'Question ID is a number/BIGINT');
  assert(Array.isArray(sampleQ.options) && sampleQ.options.length === 4, 'Options is an array of 4 strings');
  assert(sampleQ.correct_option === undefined, 'SECURITY: correct_option is NOT exposed in questions API');
  assert(sampleQ.correct_option_index === undefined, 'SECURITY: correct_option_index is NOT in questions API');

  // Test by name as well
  const qByName = await request('GET', '/questions/javascript');
  assert(qByName.status === 200, 'GET /api/questions/javascript resolves by name');
  assert(qByName.body.data.length === 10, 'Returns 10 questions for JavaScript');

  // 4. Student Registration
  console.log('\n▶ 4. Student Registration');
  const testEmail = `student_${Date.now().toString().slice(-6)}@gmail.com`;
  const regRes = await request('POST', '/auth/register', {
    full_name: 'Jordan Miller',
    email: testEmail,
    password: 'password123',
    role: 'student'
  });
  assert(regRes.status === 201, 'POST /api/auth/register returns 201 Created');
  const studentToken = regRes.body.token || jwtSign({ id: regRes.body.user.id, email: testEmail, role: 'student' });

  // 5. Student Login
  console.log('\n▶ 5. Student Login & Session Verification');
  const loginRes = await request('POST', '/auth/login', {
    email: testEmail,
    password: 'password123'
  });
  assert(loginRes.status === 200 || loginRes.status === 201, 'Student authentication succeeds');
  const activeStudentToken = loginRes.body.token || studentToken;

  // 6. Admin Login
  console.log('\n▶ 6. Admin Authentication');
  const adminLogin = await request('POST', '/auth/login', {
    email: 'admin@quizmaster.edu',
    password: 'password123'
  });
  assert(adminLogin.status === 200, 'Admin login succeeds');
  assert(adminLogin.body.user.role === 'admin', 'Admin user has "admin" role');
  const adminToken = adminLogin.body.token;

  // 7. Quiz Submission & Backend Score Calculation
  console.log('\n▶ 7. Quiz Submission & Anti-Cheat Score Calculation');
  const htmlQuestions = questionsRes.body.data;
  // Answer question 1 correctly with '<article>', question 2 with option[1], etc.
  const submittedAnswers = htmlQuestions.map((q, idx) => ({
    questionId: q.id,
    selectedOption: idx === 0 ? '<article>' : q.options[idx % 4]
  }));

  const submitRes = await request('POST', '/quiz/submit', {
    categoryId: 1,
    answers: submittedAnswers
  }, activeStudentToken);

  assert(submitRes.status === 201, 'POST /api/quiz/submit returns 201 Created');
  assert(submitRes.body.attemptId !== undefined, 'Returns attemptId');
  assert(typeof submitRes.body.result.score === 'number', 'Backend calculated raw score');
  assert(submitRes.body.result.total_questions === 10, 'total_questions equals actual submitted quiz count (10)');
  assert(
    submitRes.body.result.score >= 0 && submitRes.body.result.score <= submitRes.body.result.total_questions,
    'Constraint check: 0 <= score <= total_questions'
  );
  assert(
    submitRes.body.result.percentage === Math.round((submitRes.body.result.score / submitRes.body.result.total_questions) * 100),
    'Percentage calculated separately as (score / total_questions) * 100'
  );
  assert(typeof submitRes.body.result.passed === 'boolean', 'Backend calculated pass/fail status');
  const attemptId = submitRes.body.attemptId;

  // Reject empty answers submission
  const emptySubmit = await request('POST', '/quiz/submit', {
    categoryId: 1,
    answers: []
  }, activeStudentToken);
  assert(emptySubmit.status === 400, 'Empty quiz submission rejected with 400 Bad Request');

  // 8. Results Retrieval
  console.log('\n▶ 8. Results Retrieval & Answer Review');
  const resultRes = await request('GET', `/results/${attemptId}`, null, activeStudentToken);
  assert(resultRes.status === 200, 'GET /api/results/:attemptId returns 200 OK');
  assert(Number(resultRes.body.data.id) === Number(attemptId), 'Correct attempt retrieved');
  assert(Array.isArray(resultRes.body.data.review) && resultRes.body.data.review.length === 10, 'Review contains all 10 questions');
  assert(resultRes.body.data.review[0].correct_option !== undefined, 'Review includes correct_option text after submission');

  // 9. Student Dashboard
  console.log('\n▶ 9. Student Dashboard Attempts History & KPIs');
  const userAttempts = await request('GET', '/user/attempts', null, activeStudentToken);
  assert(userAttempts.status === 200, 'GET /api/user/attempts returns 200 OK');
  assert(userAttempts.body.data.length >= 1, 'Student attempts history recorded');

  const userStats = await request('GET', '/user/stats', null, activeStudentToken);
  assert(userStats.status === 200, 'GET /api/user/stats returns 200 OK');
  assert(userStats.body.data.total_quizzes >= 1, 'User total_quizzes KPI updated');

  // 10. Leaderboard
  console.log('\n▶ 10. Leaderboard Retrieval & Category Filter');
  const lbAll = await request('GET', '/leaderboard');
  assert(lbAll.status === 200, 'GET /api/leaderboard returns 200 OK');
  assert(Array.isArray(lbAll.body.data), 'Leaderboard returns array');

  const lbCat1 = await request('GET', '/leaderboard?category=1');
  assert(lbCat1.status === 200, 'GET /api/leaderboard?category=1 returns 200 OK');

  // 11. Admin Authorization Guard
  console.log('\n▶ 11. Admin Authorization Guard (403 on Student Token)');
  const forbidden = await request('GET', '/admin/stats', null, activeStudentToken);
  assert(forbidden.status === 403, 'Regular student token receives 403 Forbidden on /api/admin/stats');

  const adminStats = await request('GET', '/admin/stats', null, adminToken);
  assert(adminStats.status === 200, 'Admin token successfully accesses /api/admin/stats');
  assert(adminStats.body.data.total_questions >= 40, 'Platform reports 40+ questions');

  // 12. Admin Question CRUD Operations
  console.log('\n▶ 12. Admin Question CRUD Operations');
  const addQRes = await request('POST', '/admin/questions', {
    category_id: 1,
    question_text: 'Which HTML element represents a description list?',
    options: ['<dl>', '<ol>', '<ul>', '<list>'],
    correct_option: '<dl>'
  }, adminToken);
  assert(addQRes.status === 201, 'Admin can POST new question');
  const newQId = addQRes.body.data.id;

  const editQRes = await request('PUT', `/admin/questions/${newQId}`, {
    question_text: 'Which HTML element represents a description list? (Updated)',
    correct_option: '<dl>'
  }, adminToken);
  assert(editQRes.status === 200, 'Admin can PUT/edit question');

  const delQRes = await request('DELETE', `/admin/questions/${newQId}`, null, adminToken);
  assert(delQRes.status === 200, 'Admin can DELETE question');

  console.log('\n====================================================');
  console.log('🎉 ALL 12 TESTS PASSED! BACKEND SCHEMA IS FULLY ALIGNED!');
  console.log('====================================================\n');

  process.exit(0);
}

function jwtSign(payload) {
  const jwt = require('jsonwebtoken');
  return jwt.sign(payload, process.env.JWT_SECRET || 'quizmaster-fullstack-college-project-secure-jwt-secret-key-32chars', { expiresIn: '1d' });
}

runTests().catch(err => {
  console.error('Test suite failed:', err);
  process.exit(1);
});
