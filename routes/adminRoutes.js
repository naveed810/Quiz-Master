// ============================================================================
// QUIZMASTER - ADMIN ROUTES (MATCHING EXISTING SUPABASE SCHEMA)
// Uses BIGINT IDs, text correct_option, and verified admin role
// ============================================================================

const express = require('express');
const router = express.Router();
const { isConfigured, hasServiceRole, supabase, supabaseAdmin, getUserClient } = require('../config/supabase');
const mockStore = require('../config/mockDatabase');
const { authMiddleware } = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

router.use(authMiddleware);
router.use(adminMiddleware);

function getAdminClient(req) {
  return hasServiceRole && supabaseAdmin ? supabaseAdmin : getUserClient(req.token);
}

// 1. GET /api/admin/stats - Platform KPI metrics
router.get('/stats', async (req, res) => {
  try {
    if (isConfigured && supabase) {
      const client = getAdminClient(req);

      const { count: totalStudents } = await client
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'student');

      const { count: totalQuestions } = await client
        .from('questions')
        .select('*', { count: 'exact', head: true });

      const { data: attempts } = await client
        .from('quiz_attempts')
        .select('score, total_questions');

      const totalAttempts = attempts ? attempts.length : 0;
      const avgScore = totalAttempts > 0
        ? Math.round(attempts.reduce((sum, a) => {
            const totalQ = Number(a.total_questions) > 0 ? Number(a.total_questions) : 1;
            const rawScore = Math.max(0, Math.min(Number(a.score) || 0, totalQ));
            return sum + (rawScore / totalQ) * 100;
          }, 0) / totalAttempts)
        : 0;

      const { count: totalCategories } = await client
        .from('categories')
        .select('*', { count: 'exact', head: true });

      return res.json({
        success: true,
        data: {
          total_students: totalStudents || 0,
          total_attempts: totalAttempts,
          total_questions: totalQuestions || 0,
          average_score: avgScore,
          total_categories: totalCategories || 0
        }
      });
    }

    const stats = mockStore.getPlatformStats();
    return res.json({ success: true, data: stats });
  } catch (err) {
    console.error('[Admin Stats Error]:', err);
    return res.status(500).json({ success: false, error: 'Failed to load platform statistics.' });
  }
});

// 2. GET /api/admin/questions - Question Bank with Answer Keys
router.get('/questions', async (req, res) => {
  try {
    const categoryParam = req.query.category;

    if (isConfigured && supabase) {
      const client = getAdminClient(req);

      let query = client
        .from('questions')
        .select(`
          id, category_id, question_text, options, created_at,
          categories(id, name),
          answer_keys(correct_option)
        `)
        .order('id', { ascending: false });

      if (categoryParam && categoryParam !== 'all') {
        const isNum = /^\d+$/.test(String(categoryParam).trim());
        if (isNum) {
          query = query.eq('category_id', parseInt(categoryParam, 10));
        } else {
          const { data: cat } = await client
            .from('categories')
            .select('id')
            .ilike('name', String(categoryParam).trim())
            .single();
          if (cat) query = query.eq('category_id', cat.id);
        }
      }

      const { data: questions, error } = await query;
      if (error) throw error;

      const formatted = (questions || []).map(q => {
        let correctText = '';
        if (Array.isArray(q.answer_keys) && q.answer_keys.length > 0) {
          correctText = q.answer_keys[0].correct_option;
        } else if (q.answer_keys && q.answer_keys.correct_option) {
          correctText = q.answer_keys.correct_option;
        }

        return {
          id: q.id,
          category_id: q.category_id,
          category_name: q.categories?.name || 'General',
          question_text: q.question_text,
          options: q.options || [],
          correct_option: correctText,
          created_at: q.created_at
        };
      });

      return res.json({ success: true, data: formatted });
    }

    let questions = mockStore.getAllQuestionsWithAnswers();
    if (categoryParam && categoryParam !== 'all') {
      const cat = mockStore.getCategoryByIdOrName(categoryParam);
      const catId = cat ? cat.id : parseInt(categoryParam, 10);
      questions = questions.filter(q => q.category_id === catId);
    }

    const formatted = questions.map(q => {
      const cat = mockStore.getCategoryByIdOrName(q.category_id);
      return {
        ...q,
        category_name: cat ? cat.name : 'General'
      };
    });

    return res.json({ success: true, data: formatted });
  } catch (err) {
    console.error('[Admin Get Questions Error]:', err);
    return res.status(500).json({ success: false, error: 'Failed to retrieve questions.' });
  }
});

// 3. POST /api/admin/questions - Add question
router.post('/questions', async (req, res) => {
  try {
    const { category_id, question_text, options, correct_option } = req.body;

    if (!category_id || !question_text || !Array.isArray(options) || options.length !== 4) {
      return res.status(400).json({
        success: false,
        error: 'Validation error: category_id, question_text, and exactly 4 options are required.'
      });
    }

    if (!correct_option) {
      return res.status(400).json({
        success: false,
        error: 'Validation error: correct_option (text) is required.'
      });
    }

    const catIdNum = parseInt(category_id, 10);

    if (isConfigured && supabase) {
      const client = getAdminClient(req);

      // 1. Insert question
      const { data: qData, error: qErr } = await client
        .from('questions')
        .insert({
          category_id: catIdNum,
          question_text,
          options
        })
        .select()
        .single();

      if (qErr) throw qErr;

      // 2. Insert answer key
      const { error: keyErr } = await client
        .from('answer_keys')
        .insert({
          question_id: qData.id,
          correct_option: String(correct_option).trim()
        });

      if (keyErr) throw keyErr;

      return res.status(201).json({
        success: true,
        message: 'Question added successfully.',
        data: {
          ...qData,
          correct_option
        }
      });
    }

    const created = mockStore.addQuestion(
      { category_id: catIdNum, question_text, options },
      correct_option
    );

    return res.status(201).json({
      success: true,
      message: 'Question added successfully.',
      data: created
    });
  } catch (err) {
    console.error('[Admin Add Question Error]:', err);
    return res.status(500).json({ success: false, error: 'Failed to create question: ' + err.message });
  }
});

// 4. PUT /api/admin/questions/:id - Update question
router.put('/questions/:id', async (req, res) => {
  try {
    const qIdNum = parseInt(req.params.id, 10);
    const { category_id, question_text, options, correct_option } = req.body;

    if (isConfigured && supabase) {
      const client = getAdminClient(req);

      const updateData = {};
      if (category_id) updateData.category_id = parseInt(category_id, 10);
      if (question_text) updateData.question_text = question_text;
      if (options && Array.isArray(options)) updateData.options = options;

      const { data: updatedQ, error: qErr } = await client
        .from('questions')
        .update(updateData)
        .eq('id', qIdNum)
        .select()
        .single();

      if (qErr) throw qErr;

      if (correct_option) {
        const { error: keyErr } = await client
          .from('answer_keys')
          .upsert(
            {
              question_id: qIdNum,
              correct_option: String(correct_option).trim()
            },
            { onConflict: 'question_id' }
          );
        if (keyErr) throw keyErr;
      }

      return res.json({
        success: true,
        message: 'Question updated successfully.',
        data: updatedQ
      });
    }

    const updated = mockStore.updateQuestion(qIdNum, req.body, correct_option);
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Question not found.' });
    }

    return res.json({
      success: true,
      message: 'Question updated successfully.',
      data: updated
    });
  } catch (err) {
    console.error('[Admin Update Question Error]:', err);
    return res.status(500).json({ success: false, error: 'Failed to update question: ' + err.message });
  }
});

// 5. DELETE /api/admin/questions/:id - Delete question
router.delete('/questions/:id', async (req, res) => {
  try {
    const qIdNum = parseInt(req.params.id, 10);

    if (isConfigured && supabase) {
      const client = getAdminClient(req);

      // answer_keys has ON DELETE CASCADE from questions
      const { error } = await client
        .from('questions')
        .delete()
        .eq('id', qIdNum);

      if (error) {
        if (error.code === '23503') {
          return res.status(409).json({
            success: false,
            error: 'Cannot delete this question because it is referenced by existing student quiz attempts.'
          });
        }
        throw error;
      }

      return res.json({
        success: true,
        message: 'Question deleted successfully.'
      });
    }

    const deleted = mockStore.deleteQuestion(qIdNum);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Question not found.' });
    }

    return res.json({
      success: true,
      message: 'Question deleted successfully.'
    });
  } catch (err) {
    console.error('[Admin Delete Question Error]:', err);
    return res.status(500).json({ success: false, error: 'Failed to delete question: ' + err.message });
  }
});

// 6. GET /api/admin/attempts - View all student attempts
router.get('/attempts', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 50;

    if (isConfigured && supabase) {
      const client = getAdminClient(req);

      const { data: attempts, error } = await client
        .from('quiz_attempts')
        .select(`
          id, user_id, category_id, score, total_questions, created_at,
          categories(id, name)
        `)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;

      const userIds = Array.from(new Set((attempts || []).map(a => a.user_id).filter(Boolean)));
      const profileMap = new Map();

      if (userIds.length > 0) {
        const { data: profiles } = await client
          .from('profiles')
          .select('id, full_name, role')
          .in('id', userIds);

        (profiles || []).forEach(p => profileMap.set(p.id, p));
      }

      const formatted = (attempts || []).map(a => {
        const prof = profileMap.get(a.user_id);
        const totalQ = Number(a.total_questions) > 0 ? Number(a.total_questions) : 1;
        const rawScore = Math.max(0, Math.min(Number(a.score) || 0, totalQ));
        const percentage = Math.round((rawScore / totalQ) * 100);
        return {
          id: a.id,
          category_name: a.categories?.name || 'Quiz',
          student_name: prof?.full_name || 'Student',
          score: rawScore,
          percentage,
          passed: percentage >= 60,
          total_questions: totalQ,
          created_at: a.created_at
        };
      });

      return res.json({ success: true, data: formatted });
    }

    const attempts = mockStore.getAllAttempts(limit);
    return res.json({ success: true, data: attempts });
  } catch (err) {
    console.error('[Admin Attempts Error]:', err);
    return res.status(500).json({ success: false, error: 'Failed to retrieve student attempts.' });
  }
});

// 7. Category Management Endpoints (POST, PUT, DELETE /api/admin/categories)
router.post('/categories', async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name || !String(name).trim()) {
      return res.status(400).json({ success: false, error: 'Category name is required.' });
    }

    if (isConfigured && supabase) {
      const client = getAdminClient(req);
      const { data, error } = await client
        .from('categories')
        .insert({ name: String(name).trim(), description: description ? String(description).trim() : null })
        .select('id, name, description, created_at')
        .single();

      if (error) throw error;
      return res.status(201).json({ success: true, message: 'Category created successfully.', data });
    }

    return res.status(501).json({ success: false, error: 'Category creation requires Supabase database.' });
  } catch (err) {
    console.error('[Admin Create Category Error]:', err);
    return res.status(500).json({ success: false, error: 'Failed to create category: ' + err.message });
  }
});

router.put('/categories/:id', async (req, res) => {
  try {
    const catId = parseInt(req.params.id, 10);
    const { name, description } = req.body;

    if (isConfigured && supabase) {
      const client = getAdminClient(req);
      const updates = {};
      if (name !== undefined) updates.name = String(name).trim();
      if (description !== undefined) updates.description = String(description).trim();

      const { data, error } = await client
        .from('categories')
        .update(updates)
        .eq('id', catId)
        .select('id, name, description, created_at')
        .single();

      if (error) throw error;
      return res.json({ success: true, message: 'Category updated successfully.', data });
    }

    return res.status(501).json({ success: false, error: 'Category update requires Supabase database.' });
  } catch (err) {
    console.error('[Admin Update Category Error]:', err);
    return res.status(500).json({ success: false, error: 'Failed to update category: ' + err.message });
  }
});

router.delete('/categories/:id', async (req, res) => {
  try {
    const catId = parseInt(req.params.id, 10);

    if (isConfigured && supabase) {
      const client = getAdminClient(req);
      const { error } = await client
        .from('categories')
        .delete()
        .eq('id', catId);

      if (error) {
        if (error.code === '23503') {
          return res.status(409).json({
            success: false,
            error: 'Cannot delete category with existing quiz attempts.'
          });
        }
        throw error;
      }

      return res.json({ success: true, message: 'Category deleted successfully.' });
    }

    return res.status(501).json({ success: false, error: 'Category deletion requires Supabase database.' });
  } catch (err) {
    console.error('[Admin Delete Category Error]:', err);
    return res.status(500).json({ success: false, error: 'Failed to delete category: ' + err.message });
  }
});

module.exports = router;
