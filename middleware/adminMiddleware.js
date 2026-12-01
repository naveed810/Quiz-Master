// ============================================================================
// QUIZMASTER - ADMIN AUTHORIZATION MIDDLEWARE
// Ensures that only users with role === 'admin' can access sensitive endpoints
// ============================================================================

function adminMiddleware(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized: Authentication required before admin role check.'
    });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      error: 'Forbidden: Administrative privileges are required for this action.'
    });
  }

  next();
}

module.exports = adminMiddleware;
