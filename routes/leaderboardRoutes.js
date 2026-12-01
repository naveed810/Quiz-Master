// ============================================================================
// QUIZMASTER - LEADERBOARD ROUTES (MATCHING EXISTING SCHEMA)
// Retrieves student rankings based on quiz_attempts and profiles
// ============================================================================

const express = require('express');
const router = express.Router();
const { isConfigured, hasServiceRole, supabase, supabaseAdmin } = require('../config/supabase');
const mockStore = require('../config/mockDatabase');

// GET /api/leaderboard
router.get('/leaderboard', async (req, res) => {
  try {
    const categoryParam = req.query.category || 'all';

    // A. Supabase branch
    if (isConfigured && supabase) {
      const client = hasServiceRole && supabaseAdmin ? supabaseAdmin : supabase;

      // 1. Resolve category filter if specified
      let categoryIdFilter = null;
      if (categoryParam !== 'all') {
        const isNum = /^\d+$/.test(String(categoryParam).trim());
        if (isNum) {
          categoryIdFilter = parseInt(categoryParam, 10);
        } else {
          const { data: cat } = await client
            .from('categories')
            .select('id')
            .ilike('name', String(categoryParam).trim())
            .single();
          if (!cat) {
            return res.json({ success: true, data: [] });
          }
          categoryIdFilter = cat.id;
        }
      }

      // 2. Fetch attempts (note: user_id FK points to auth.users, so fetch profiles separately)
      let query = client
        .from('quiz_attempts')
        .select('user_id, category_id, score, total_questions, created_at');

      if (categoryIdFilter) {
        query = query.eq('category_id', categoryIdFilter);
      }

      const { data: attempts, error } = await query;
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

      // 3. Aggregate by student (quiz_attempts.score is raw correct answers, percentage = score / total_questions * 100)
      const studentMap = new Map();
      (attempts || []).forEach(att => {
        const uid = att.user_id;
        const prof = profileMap.get(uid);
        if (!studentMap.has(uid)) {
          studentMap.set(uid, {
            user_id: uid,
            full_name: prof?.full_name || 'Student',
            role: prof?.role || 'student',
            quizzes_taken: 0,
            total_score: 0,
            total_percentage: 0,
            correct_answers: 0,
            highest_score: 0,
            last_active: att.created_at
          });
        }

        const entry = studentMap.get(uid);
        const totalQ = Number(att.total_questions) > 0 ? Number(att.total_questions) : 1;
        const rawScore = Math.max(0, Math.min(Number(att.score) || 0, totalQ));
        const pct = Math.round((rawScore / totalQ) * 100);

        entry.quizzes_taken += 1;
        entry.total_score += rawScore;
        entry.correct_answers += rawScore;
        entry.total_percentage += pct;
        if (pct > entry.highest_score) {
          entry.highest_score = pct;
        }
        if (new Date(att.created_at) > new Date(entry.last_active)) {
          entry.last_active = att.created_at;
        }
      });

      const list = Array.from(studentMap.values()).map(s => ({
        user_id: s.user_id,
        full_name: s.full_name,
        role: s.role,
        quizzes_taken: s.quizzes_taken,
        total_score: s.total_score,
        correct_answers: s.correct_answers,
        highest_score: s.highest_score,
        average_score: s.quizzes_taken > 0 ? Math.round(s.total_percentage / s.quizzes_taken) : 0,
        last_active: s.last_active
      }));

      // Sort by highest percentage desc, then total correct answers desc, then average desc
      list.sort((a, b) => b.highest_score - a.highest_score || b.total_score - a.total_score || b.average_score - a.average_score);

      const ranked = list.map((item, idx) => ({
        rank: idx + 1,
        ...item
      }));

      return res.json({ success: true, data: ranked });
    }

    // B. Fallback store branch
    const leaderboard = mockStore.getLeaderboard(categoryParam);
    return res.json({ success: true, data: leaderboard });
  } catch (err) {
    console.error('[Leaderboard Error]:', err);
    return res.status(500).json({ success: false, error: 'Failed to generate leaderboard.' });
  }
});

module.exports = router;
