// ============================================================================
// QUIZMASTER - SERVER ENTRY POINT
// Express.js REST API with Supabase PostgreSQL & Auth integration
// ============================================================================

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');

const { isConfigured, supabaseUrl, supabaseAnonKey } = require('./config/supabase');

const authRoutes = require('./routes/authRoutes');
const quizRoutes = require('./routes/quizRoutes');
const leaderboardRoutes = require('./routes/leaderboardRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Static Frontend Files
app.use(express.static(path.join(__dirname, 'public')));

// 1. Health check endpoint (Required by prompt)
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    application: 'QuizMaster - Online Quiz Application',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: {
      supabase_configured: isConfigured,
      mode: isConfigured ? 'supabase_postgresql_rls' : 'local_development_store',
      supabase_url: isConfigured ? supabaseUrl : 'Offline / Not set (Active local mock store)',
      status: 'operational'
    }
  });
});

// 2. Client configuration endpoint (Safe public info only)
app.get('/api/config', (req, res) => {
  res.json({
    supabaseConfigured: isConfigured,
    supabaseUrl: isConfigured ? supabaseUrl : null,
    supabaseAnonKey: isConfigured ? supabaseAnonKey : null
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api', quizRoutes);
app.use('/api', leaderboardRoutes);
app.use('/api/admin', adminRoutes);

// Fallback for HTML routing
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({
      success: false,
      error: `API route not found: ${req.method} ${req.path}`
    });
  }
  next();
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Unhandled Server Error]:', err);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal server error occurred.'
  });
});

// Start Express Server
app.listen(PORT, () => {
  console.log('====================================================');
  console.log(`🚀 QuizMaster Server is running!`);
  console.log(`📡 URL: http://localhost:${PORT}`);
  console.log(`🗄️ Database mode: ${isConfigured ? 'Supabase PostgreSQL' : 'Local Development Store'}`);
  console.log('====================================================');
});
