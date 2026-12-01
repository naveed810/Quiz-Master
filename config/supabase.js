// ============================================================================
// QUIZMASTER - SUPABASE CLIENT CONFIGURATION
// Connects to Supabase PostgreSQL and Supabase Authentication
// ============================================================================

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Check if Supabase connection details are valid
const isConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  !supabaseUrl.includes('placeholder') &&
  !supabaseAnonKey.includes('placeholder')
);

const hasServiceRole = Boolean(
  supabaseServiceRoleKey &&
  !supabaseServiceRoleKey.includes('placeholder')
);

let supabase = null;
let supabaseAdmin = null;

if (isConfigured) {
  try {
    // 1. Client for public / student-scoped actions
    supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    // 2. Admin client with service-role key for backend operations & grading
    if (hasServiceRole) {
      supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey, {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      });
      console.log('✅ Supabase initialized with Service Role Key (full backend admin mode).');
    } else {
      // Fallback: use anon client if service role not provided
      supabaseAdmin = supabase;
      console.log('ℹ️ Supabase initialized with Anon Key.');
      console.log('👉 To enable RLS bypass for grading, set SUPABASE_SERVICE_ROLE_KEY in .env');
    }

    console.log(`📡 Connected to Supabase Project: ${supabaseUrl}`);
  } catch (err) {
    console.error('❌ Error initializing Supabase client:', err.message);
  }
} else {
  console.log('ℹ️ Supabase credentials not set or using placeholder values.');
  console.log('⚡ QuizMaster is running with the built-in development fallback store.');
}

// Scoped client for authenticated user queries under Supabase RLS
function getUserClient(token) {
  if (!token || !supabaseUrl || !supabaseAnonKey) {
    return supabaseAdmin || supabase;
  }
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    },
    global: {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  });
}

module.exports = {
  isConfigured,
  hasServiceRole,
  supabase,
  supabaseAdmin,
  getUserClient,
  supabaseUrl: isConfigured ? supabaseUrl : null,
  supabaseAnonKey: isConfigured ? supabaseAnonKey : null
};
