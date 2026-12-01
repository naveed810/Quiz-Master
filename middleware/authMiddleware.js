// ============================================================================
// QUIZMASTER - AUTHENTICATION MIDDLEWARE
// Verifies Supabase Auth Bearer JWT or development token
// Matches public.profiles schema (id, full_name, role)
// ============================================================================

const jwt = require('jsonwebtoken');
const { isConfigured, hasServiceRole, supabase, supabaseAdmin, getUserClient } = require('../config/supabase');
const mockStore = require('../config/mockDatabase');

const JWT_SECRET = process.env.JWT_SECRET || 'quizmaster-fullstack-college-project-secure-jwt-secret-key-32chars';

async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized: Authentication token is missing or malformed.'
      });
    }

    const token = authHeader.split(' ')[1];

    // Path A: Supabase Auth Verification
    if (isConfigured && supabase) {
      // Verify Supabase JWT using auth.getUser
      const authClient = hasServiceRole && supabaseAdmin ? supabaseAdmin : supabase;
      const { data: { user }, error } = await authClient.auth.getUser(token);

      if (error || !user) {
        return res.status(401).json({
          success: false,
          error: 'Unauthorized: Invalid or expired Supabase authentication session.'
        });
      }

      // Query public.profiles (columns: id, full_name, role)
      // Use service-role if configured, otherwise the user's scoped client so RLS (auth.uid() = id) passes
      const profileClient = hasServiceRole && supabaseAdmin ? supabaseAdmin : getUserClient(token);
      const { data: profile } = await profileClient
        .from('profiles')
        .select('id, full_name, role')
        .eq('id', user.id)
        .single();

      req.user = {
        id: user.id,
        email: user.email,
        full_name: profile?.full_name || user.user_metadata?.full_name || 'Student',
        role: profile?.role || 'student'
      };
      req.token = token;

      return next();
    }

    // Path B: Fallback development mode
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      const profile = mockStore.findProfileById(decoded.id);
      if (!profile) {
        return res.status(401).json({
          success: false,
          error: 'Unauthorized: Student account not found.'
        });
      }

      req.user = {
        id: profile.id,
        email: profile.email,
        full_name: profile.full_name,
        role: profile.role
      };
      return next();
    } catch (err) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized: Session signature has expired or is invalid.'
      });
    }
  } catch (err) {
    console.error('[authMiddleware Error]:', err);
    return res.status(500).json({
      success: false,
      error: 'Internal server error validating credentials.'
    });
  }
}

async function optionalAuthMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    req.user = null;
    req.token = null;
    return next();
  }

  const token = authHeader.split(' ')[1];
  try {
    if (isConfigured && supabase) {
      const authClient = hasServiceRole && supabaseAdmin ? supabaseAdmin : supabase;
      const { data: { user }, error } = await authClient.auth.getUser(token);
      if (!error && user) {
        const profileClient = hasServiceRole && supabaseAdmin ? supabaseAdmin : getUserClient(token);
        const { data: profile } = await profileClient
          .from('profiles')
          .select('id, full_name, role')
          .eq('id', user.id)
          .single();

        req.user = {
          id: user.id,
          email: user.email,
          full_name: profile?.full_name || user.user_metadata?.full_name || 'Student',
          role: profile?.role || 'student'
        };
        req.token = token;
        return next();
      }
    }
  } catch (_) {}

  req.user = null;
  req.token = null;
  return next();
}

module.exports = {
  authMiddleware,
  optionalAuthMiddleware
};
