// ============================================================================
// QUIZMASTER - QUIZ ROUTES (ADAPTED TO EXISTING SUPABASE SCHEMA)
// Uses BIGINT category & question IDs, text correct_option, and exact columns
// ============================================================================

const express = require('express');
const router = express.Router();
const { isConfigured, hasServiceRole, supabase, supabaseAdmin, getUserClient } = require('../config/supabase');
const mockStore = require('../config/mockDatabase');
const { authMiddleware, optionalAuthMiddleware } = require('../middleware/authMiddleware');

// Helper: Resolve category from ID (number) or Name (string)
async function resolveCategory(client, categoryParam) {
  const isNumeric = /^\d+$/.test(String(categoryParam).trim());

  if (isNumeric) {
    const id = parseInt(categoryParam, 10);
    const { data } = await client
      .from('categories')
      .select('id, name, description')
      .eq('id', id)
      .single();
    if (data) return data;
  }

  // Lookup by name (case-insensitive)
  const nameQuery = String(categoryParam).trim();
  const { data } = await client
    .from('categories')
    .select('id, name, description')
    .ilike('name', nameQuery)
    .single();

  return data || null;
}

// 1. GET /api/categories - List available quiz categories
router.get('/categories', optionalAuthMiddleware, async (req, res) => {
  try {
    if (isConfigured && supabase) {
      const client = hasServiceRole && supabaseAdmin
        ? supabaseAdmin
        : (req.token ? getUserClient(req.token) : supabase);
      const { data: categories, error } = await client
        .from('categories')
        .select('id, name, description, created_at')
        .order('id');

      if (error) throw error;

      // Question count per category
      const { data: questions } = await client
        .from('questions')
        .select('category_id');

      const countMap = {};
      if (questions) {
        questions.forEach(q => {
          countMap[q.category_id] = (countMap[q.category_id] || 0) + 1;
        });
      }

      // Default UI icons/colors mapped by category name or id
      const colorMap = {
        'html': { icon: 'file-code', color: '#f97316' },
        'css': { icon: 'palette', color: '#06b6d4' },
        'javascript': { icon: 'zap', color: '#eab308' },
        'python': { icon: 'terminal', color: '#3b82f6' }
      };

      const enriched = (categories || []).map(c => {
        const key = c.name.toLowerCase();
        const theme = colorMap[key] || { icon: 'code', color: '#8b5cf6' };
        return {
          id: c.id,
          name: c.name,
          description: c.description || `Master ${c.name} concepts`,
          question_count: countMap[c.id] || 0,
          icon: theme.icon,
          color: theme.color
        };
      });

      return res.json({ success: true, data: enriched });
    }

    const categories = mockStore.getCategories();
    return res.json({ success: true, data: categories });
  } catch (err) {
    console.error('[Get Categories Error]:', err);
    return res.status(500).json({ success: false, error: 'Failed to retrieve categories.' });
  }
});

// 2. GET /api/questions/:categoryId - Fetch questions for quiz
// SECURITY: Never returns correct_option or answer keys!
router.get('/questions/:categoryId', optionalAuthMiddleware, async (req, res) => {
  try {
    const { categoryId } = req.params;
    const limit = parseInt(req.query.limit, 10) || 10;

    if (isConfigured && supabase) {
      const client = hasServiceRole && supabaseAdmin
        ? supabaseAdmin
        : (req.token ? getUserClient(req.token) : supabase);
      const cat = await resolveCategory(client, categoryId);

      if (!cat) {
        return res.status(404).json({
          success: false,
          error: 'Category not found.'
        });
      }

      const { data: questions, error } = await client
        .from('questions')
        .select('id, category_id, question_text, options, created_at')
        .eq('category_id', cat.id)
        .order('id')
        .limit(limit);

      if (error) throw error;

      if (!questions || questions.length === 0) {
        if (!req.token && !hasServiceRole) {
          return res.status(401).json({
            success: false,
            error: 'Authentication required to load quiz questions under Supabase RLS.'
          });
        }
        return res.status(404).json({
          success: false,
          error: 'No questions currently available in this category.'
        });
      }

      // Safe questions data without answers
      const safeQuestions = questions.map(q => ({
        id: q.id,
        category_id: q.category_id,
        category_name: cat.name,
        question_text: q.question_text,
        options: q.options
      }));

      return res.json({
        success: true,
        category: cat,
        data: safeQuestions
      });
    }

    const questions = mockStore.getQuestionsByCategory(categoryId, limit);
    if (!questions || questions.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No questions found for this category.'
      });
    }

    return res.json({ success: true, data: questions });
  } catch (err) {
    console.error('[Get Questions Error]:', err);
    return res.status(500).json({ success: false, error: 'Failed to load quiz questions.' });
  }
});

// 3. POST /api/quiz/submit - Secure Backend Score Calculation & Submission
// Evaluates answers against protected public.answer_keys table
router.post('/quiz/submit', authMiddleware, async (req, res) => {
  try {
    const { categoryId, answers } = req.body;
    const userId = req.user.id;

    if (!categoryId || !Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid submission: categoryId and answers array are required.'
      });
    }

    // A. Supabase branch
    if (isConfigured && supabase) {
      if (!hasServiceRole || !supabaseAdmin) {
        return res.status(503).json({
          success: false,
          error: 'Server grading requires SUPABASE_SERVICE_ROLE_KEY in .env to securely read answer_keys and record attempts.'
        });
      }

      const client = supabaseAdmin;
      const cat = await resolveCategory(client, categoryId);

      if (!cat) {
        return res.status(404).json({ success: false, error: 'Category not found.' });
      }

      // Deduplicate answers by questionId to satisfy unique (attempt_id, question_id)
      const dedupedMap = new Map();
      answers.forEach(a => {
        const qId = parseInt(a.questionId, 10);
        if (!Number.isNaN(qId)) {
          dedupedMap.set(qId, a);
        }
      });
      const uniqueAnswers = Array.from(dedupedMap.values());
      const questionIds = Array.from(dedupedMap.keys());

      if (questionIds.length === 0) {
        return res.status(400).json({ success: false, error: 'No valid question IDs provided.' });
      }

      // 1. Fetch questions for this category to verify ownership and resolve option text if index was provided
      const { data: questionsData, error: qErr } = await client
        .from('questions')
        .select('id, options, question_text')
        .eq('category_id', cat.id)
        .in('id', questionIds);

      if (qErr) throw qErr;

      const qMap = new Map();
      (questionsData || []).forEach(q => qMap.set(q.id, q));

      // 2. Fetch official answer keys from protected public.answer_keys
      const { data: answerKeys, error: keyError } = await client
        .from('answer_keys')
        .select('question_id, correct_option')
        .in('question_id', Array.from(qMap.keys()));

      if (keyError) throw keyError;

      const keyMap = new Map();
      (answerKeys || []).forEach(ak => keyMap.set(ak.question_id, ak.correct_option));

      // 3. Compute score securely (score = number of correct answers, never percentage)
      let correctCount = 0;
      const attemptAnswersPayload = [];

      uniqueAnswers.forEach(item => {
        const qId = parseInt(item.questionId, 10);
        const q = qMap.get(qId);
        if (!q) return;

        const correctText = keyMap.get(qId);

        // Accept selectedOption string or selectedOptionIndex integer
        let selectedText = item.selectedOption;
        if ((selectedText === undefined || selectedText === null) &&
            item.selectedOptionIndex !== undefined &&
            item.selectedOptionIndex !== null &&
            Array.isArray(q.options)) {
          selectedText = q.options[item.selectedOptionIndex];
        }

        const isCorrect = Boolean(
          selectedText !== undefined && selectedText !== null &&
          correctText !== undefined && correctText !== null &&
          String(selectedText).trim().toLowerCase() === String(correctText).trim().toLowerCase()
        );

        if (isCorrect) correctCount++;

        attemptAnswersPayload.push({
          question_id: qId,
          selected_option: selectedText !== undefined && selectedText !== null ? String(selectedText) : null,
          is_correct: isCorrect
        });
      });

      const totalQuestions = attemptAnswersPayload.length;
      if (!Number.isInteger(totalQuestions) || totalQuestions <= 0) {
        return res.status(400).json({
          success: false,
          error: 'Submitted questions do not belong to the selected category or quiz has no questions.'
        });
      }

      // Enforce DB check constraint bounds: 0 <= score <= total_questions
      const rawScore = Math.max(0, Math.min(correctCount, totalQuestions));
      const percentage = Math.round((rawScore / totalQuestions) * 100);
      const passed = percentage >= 60;

      // 4. Insert into public.quiz_attempts (score = raw correct count, total_questions > 0)
      const { data: attempt, error: attErr } = await client
        .from('quiz_attempts')
        .insert({
          user_id: userId,
          category_id: cat.id,
          score: rawScore,
          total_questions: totalQuestions
        })
        .select('id, user_id, category_id, score, total_questions, created_at')
        .single();

      if (attErr) throw attErr;

      // 5. Insert into public.quiz_attempt_answers (id: bigint, attempt_id, question_id, selected_option, is_correct)
      if (attemptAnswersPayload.length > 0) {
        const rows = attemptAnswersPayload.map(a => ({
          attempt_id: attempt.id,
          question_id: a.question_id,
          selected_option: a.selected_option,
          is_correct: a.is_correct
        }));

        const { error: ansErr } = await client.from('quiz_attempt_answers').insert(rows);
        if (ansErr) {
          // Clean up orphan attempt header if answer rows fail to save
          await client.from('quiz_attempts').delete().eq('id', attempt.id);
          throw ansErr;
        }
      }

      return res.status(201).json({
        success: true,
        message: 'Quiz evaluated and score recorded securely in database.',
        attemptId: attempt.id,
        result: {
          id: attempt.id,
          score: rawScore,
          total_questions: totalQuestions,
          correct_answers: rawScore,
          incorrect_answers: totalQuestions - rawScore,
          percentage,
          passed,
          created_at: attempt.created_at
        }
      });
    }

    // B. Fallback store branch
    const submission = mockStore.submitQuiz({
      userId,
      categoryId,
      answers
    });

    return res.status(201).json({
      success: true,
      message: 'Quiz evaluated and score recorded securely.',
      attemptId: submission.attempt.id,
      result: submission.attempt
    });
  } catch (err) {
    console.error('[Quiz Submit Error]:', err);
    return res.status(500).json({ success: false, error: 'Failed to evaluate quiz submission: ' + err.message });
  }
});

// 4. GET /api/results/:attemptId - Results & Answer Review
router.get('/results/:attemptId', authMiddleware, async (req, res) => {
  try {
    const { attemptId } = req.params;
    const userId = req.user.id;
    const isAdmin = req.user.role === 'admin';
    const numAttemptId = parseInt(attemptId, 10);

    // A. Supabase branch
    if (isConfigured && supabase) {
      const client = hasServiceRole && supabaseAdmin ? supabaseAdmin : getUserClient(req.token);

      const { data: attempt, error: attError } = await client
        .from('quiz_attempts')
        .select(`
          id, user_id, category_id, score, total_questions, created_at,
          categories(id, name)
        `)
        .eq('id', numAttemptId)
        .single();

      if (attError || !attempt) {
        return res.status(404).json({ success: false, error: 'Quiz attempt not found.' });
      }

      // Security check
      if (attempt.user_id !== userId && !isAdmin) {
        return res.status(403).json({ success: false, error: 'Access denied to this attempt result.' });
      }

      // Fetch student profile name (important when admin inspects another student's attempt)
      let studentName = attempt.user_id === userId ? (req.user.full_name || 'Student') : 'Student';
      const { data: studentProfile } = await client
        .from('profiles')
        .select('full_name')
        .eq('id', attempt.user_id)
        .single();
      if (studentProfile?.full_name) {
        studentName = studentProfile.full_name;
      }

      // Query student answers with questions
      const { data: userAnswers, error: uaErr } = await client
        .from('quiz_attempt_answers')
        .select(`
          question_id, selected_option, is_correct,
          questions(id, question_text, options)
        `)
        .eq('attempt_id', numAttemptId);

      if (uaErr) throw uaErr;

      // Query correct answer keys for the review (requires service role on backend)
      const questionIds = (userAnswers || []).map(a => a.question_id);
      let keyMap = new Map();
      if (questionIds.length > 0 && hasServiceRole && supabaseAdmin) {
        const { data: answerKeys } = await supabaseAdmin
          .from('answer_keys')
          .select('question_id, correct_option')
          .in('question_id', questionIds);
        (answerKeys || []).forEach(ak => keyMap.set(ak.question_id, ak.correct_option));
      }

      const review = (userAnswers || []).map(ua => ({
        question_id: ua.question_id,
        question_text: ua.questions?.question_text || '',
        options: ua.questions?.options || [],
        selected_option: ua.selected_option,
        correct_option: keyMap.get(ua.question_id) || '',
        is_correct: ua.is_correct
      }));

      const totalQuestions = attempt.total_questions > 0
        ? attempt.total_questions
        : (review.length > 0 ? review.length : 1);
      const rawScore = Math.max(0, Math.min(Number(attempt.score) || 0, totalQuestions));
      const correctAnswers = review.length > 0 ? review.filter(r => r.is_correct).length : rawScore;
      const percentage = totalQuestions > 0 ? Math.round((rawScore / totalQuestions) * 100) : 0;
      const passed = percentage >= 60;

      return res.json({
        success: true,
        data: {
          id: attempt.id,
          user_id: attempt.user_id,
          category_id: attempt.category_id,
          category_name: attempt.categories?.name || 'Quiz',
          student_name: studentName,
          score: rawScore,
          percentage,
          passed,
          total_questions: totalQuestions,
          correct_answers: correctAnswers,
          incorrect_answers: Math.max(0, totalQuestions - correctAnswers),
          created_at: attempt.created_at,
          review
        }
      });
    }

    // B. Fallback store branch
    const result = mockStore.getAttemptResult(attemptId);
    if (!result) {
      return res.status(404).json({ success: false, error: 'Quiz attempt not found.' });
    }

    if (result.user_id !== userId && !isAdmin) {
      return res.status(403).json({ success: false, error: 'Access denied to this attempt result.' });
    }

    return res.json({ success: true, data: result });
  } catch (err) {
    console.error('[Get Results Error]:', err);
    return res.status(500).json({ success: false, error: 'Failed to retrieve quiz result.' });
  }
});

// 5. GET /api/user/attempts - Student attempts history
router.get('/user/attempts', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;

    if (isConfigured && supabase) {
      const client = hasServiceRole && supabaseAdmin ? supabaseAdmin : getUserClient(req.token);
      const { data: attempts, error } = await client
        .from('quiz_attempts')
        .select(`
          id, category_id, score, total_questions, created_at,
          categories(id, name)
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formatted = (attempts || []).map(a => {
        const totalQ = Number(a.total_questions) > 0 ? Number(a.total_questions) : 1;
        const rawScore = Math.max(0, Math.min(Number(a.score) || 0, totalQ));
        const percentage = Math.round((rawScore / totalQ) * 100);
        return {
          id: a.id,
          category_id: a.category_id,
          category_name: a.categories?.name || 'Quiz',
          score: rawScore,
          percentage,
          passed: percentage >= 60,
          total_questions: totalQ,
          created_at: a.created_at
        };
      });

      return res.json({ success: true, data: formatted });
    }

    const attempts = mockStore.getUserAttempts(userId);
    return res.json({ success: true, data: attempts });
  } catch (err) {
    console.error('[User Attempts Error]:', err);
    return res.status(500).json({ success: false, error: 'Failed to retrieve attempt history.' });
  }
});

// 6. GET /api/user/stats - Student dashboard summary KPIs
router.get('/user/stats', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    let attempts = [];

    if (isConfigured && supabase) {
      const client = hasServiceRole && supabaseAdmin ? supabaseAdmin : getUserClient(req.token);
      const { data } = await client
        .from('quiz_attempts')
        .select('score, total_questions, created_at')
        .eq('user_id', userId);
      attempts = data || [];
    } else {
      attempts = mockStore.getUserAttempts(userId);
    }

    const percentages = attempts.map(a => {
      if (a.percentage !== undefined) return Number(a.percentage) || 0;
      const totalQ = Number(a.total_questions) > 0 ? Number(a.total_questions) : 1;
      return Math.round(((Number(a.score) || 0) / totalQ) * 100);
    });

    const totalQuizzes = attempts.length;
    const avgScore = totalQuizzes > 0
      ? Math.round(percentages.reduce((sum, pct) => sum + pct, 0) / totalQuizzes)
      : 0;
    const bestScore = totalQuizzes > 0
      ? Math.max(...percentages)
      : 0;
    const passedCount = percentages.filter(pct => pct >= 60).length;

    return res.json({
      success: true,
      data: {
        total_quizzes: totalQuizzes,
        average_score: avgScore,
        best_score: bestScore,
        passed_count: passedCount
      }
    });
  } catch (err) {
    console.error('[User Stats Error]:', err);
    return res.status(500).json({ success: false, error: 'Failed to compute user stats.' });
  }
});

module.exports = router;
