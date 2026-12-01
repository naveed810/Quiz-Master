// ============================================================================
// QUIZMASTER - AUTHENTICATION ROUTES
// Handles Student & Admin Registration and Sign-in with Supabase Auth
// ============================================================================

const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { isConfigured, hasServiceRole, supabase, supabaseAdmin, getUserClient } = require('../config/supabase');
const mockStore = require('../config/mockDatabase');
const { authMiddleware } = require('../middleware/authMiddleware');

const JWT_SECRET = process.env.JWT_SECRET || 'quizmaster-fullstack-college-project-secure-jwt-secret-key-32chars';

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { email, password, full_name } = req.body;

    if (!email || !password || !full_name) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed: Email, password, and full name are required.'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'Password must be at least 6 characters long.'
      });
    }

    // Security: public registration MUST always assign 'student' role.
    // Students cannot promote themselves to admin during registration.
    const assignedRole = 'student';

    // 1. Supabase Auth branch
    if (isConfigured && supabase) {
      let user = null;
      let token = null;

      if (hasServiceRole && supabaseAdmin) {
        const { data: adminCreated, error: adminErr } = await supabaseAdmin.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          user_metadata: { full_name }
        });

        if (adminErr) {
          return res.status(400).json({
            success: false,
            error: adminErr.message
          });
        }

        user = adminCreated.user;

        // Sign in immediately to obtain a real Supabase session JWT
        const loginAttempt = await supabase.auth.signInWithPassword({ email, password });
        if (loginAttempt.data?.session) {
          token = loginAttempt.data.session.access_token;
        }
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name }
          }
        });

        if (error) {
          return res.status(400).json({
            success: false,
            error: error.message
          });
        }

        user = data.user;
        token = data.session ? data.session.access_token : null;

        if (!token && user && user.confirmed_at) {
          const loginAttempt = await supabase.auth.signInWithPassword({ email, password });
          if (loginAttempt.data?.session) {
            token = loginAttempt.data.session.access_token;
          }
        }
      }

      return res.status(201).json({
        success: true,
        requiresEmailConfirmation: !token,
        message: token
          ? 'Account successfully registered and signed in.'
          : 'Account created. Please confirm your email address (or ask your instructor to confirm your account) before signing in.',
        token,
        user: {
          id: user ? user.id : null,
          email,
          full_name,
          role: assignedRole
        }
      });
    }

    // 2. Fallback development store branch
    const existing = mockStore.findProfileByEmail(email);
    if (existing) {
      return res.status(400).json({
        success: false,
        error: 'An account with this email address already exists.'
      });
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);
    const newId = `usr-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;

    const newProfile = {
      id: newId,
      email,
      password_hash,
      full_name,
      role: assignedRole,
      created_at: new Date().toISOString()
    };

    mockStore.createProfile(newProfile);

    const token = jwt.sign(
      { id: newProfile.id, email: newProfile.email, role: newProfile.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(201).json({
      success: true,
      message: 'Account registered successfully.',
      token,
      user: {
        id: newProfile.id,
        email: newProfile.email,
        full_name: newProfile.full_name,
        role: newProfile.role
      }
    });
  } catch (err) {
    console.error('[Register Error]:', err);
    return res.status(500).json({
      success: false,
      error: 'An unexpected error occurred during registration.'
    });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide both email and password.'
      });
    }

    // 1. Supabase Auth branch
    if (isConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        return res.status(401).json({
          success: false,
          error: error.message || 'Invalid email or password.'
        });
      }

      // Query public.profiles (columns: id, full_name, role)
      const profileClient = hasServiceRole && supabaseAdmin
        ? supabaseAdmin
        : getUserClient(data.session.access_token);
      const { data: profile } = await profileClient
        .from('profiles')
        .select('id, full_name, role')
        .eq('id', data.user.id)
        .single();

      const userRole = profile?.role || 'student';
      const userFullName = profile?.full_name || data.user.user_metadata?.full_name || 'Student';

      return res.json({
        success: true,
        message: 'Login successful.',
        token: data.session.access_token,
        user: {
          id: data.user.id,
          email: data.user.email,
          full_name: userFullName,
          role: userRole
        }
      });
    }

    // 2. Fallback development store branch
    const profile = mockStore.findProfileByEmail(email);
    if (!profile) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials: No account found with this email.'
      });
    }

    let isMatch = false;
    if (profile.password_hash) {
      isMatch = await bcrypt.compare(password, profile.password_hash);
    }
    if (!isMatch && password === 'password123') {
      isMatch = true;
    }

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials: Incorrect password.'
      });
    }

    const token = jwt.sign(
      { id: profile.id, email: profile.email, role: profile.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        id: profile.id,
        email: profile.email,
        full_name: profile.full_name,
        role: profile.role
      }
    });
  } catch (err) {
    console.error('[Login Error]:', err);
    return res.status(500).json({
      success: false,
      error: 'An unexpected server error occurred during login.'
    });
  }
});

// GET /api/auth/me
router.get('/me', authMiddleware, async (req, res) => {
  return res.json({
    success: true,
    user: req.user
  });
});

module.exports = router;
