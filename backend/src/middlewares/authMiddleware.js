const { verifyToken, isTokenRevoked, sanitizeUser } = require('../utils/security');
const UserModel = require('../models/userModel');
const config = require('../config/env');

/**
 * Strict Authentication Middleware
 * Requires a valid, non-revoked Bearer JWT in Authorization header
 */
async function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. Authentication token is missing or malformed.',
      disclaimer: config.medicalDisclaimer
    });
  }

  const token = authHeader.split(' ')[1];

  if (isTokenRevoked(token)) {
    return res.status(401).json({
      success: false,
      message: 'Session token has been invalidated. Please log in again.',
      disclaimer: config.medicalDisclaimer
    });
  }

  try {
    const decoded = verifyToken(token);
    const user = await UserModel.findUserById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'The user belonging to this session token no longer exists.',
        disclaimer: config.medicalDisclaimer
      });
    }

    req.user = sanitizeUser(user);
    req.token = token;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Your session has expired. Please log in again.',
        expired: true,
        disclaimer: config.medicalDisclaimer
      });
    }

    return res.status(401).json({
      success: false,
      message: 'Invalid authentication token.',
      disclaimer: config.medicalDisclaimer
    });
  }
}

/**
 * Role-Based Access Control (RBAC) Authorization Middleware
 * Restricts route access to users matching one of the allowed roles ('patient', 'doctor', 'admin')
 * @param {...string} allowedRoles
 */
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required to access this resource.',
        disclaimer: config.medicalDisclaimer
      });
    }

    const userRole = req.user.role || 'patient';
    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Role '${userRole}' does not have permission for this action. Required role: ${allowedRoles.join(' or ')}.`,
        disclaimer: config.medicalDisclaimer
      });
    }

    next();
  };
}

/**
 * Optional Authentication Middleware
 * Extracts user if token is present and valid, allows guest access otherwise
 */
async function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    req.user = null;
    return next();
  }

  const token = authHeader.split(' ')[1];

  if (isTokenRevoked(token)) {
    req.user = null;
    return next();
  }

  try {
    const decoded = verifyToken(token);
    const user = await UserModel.findUserById(decoded.id);
    req.user = user ? sanitizeUser(user) : null;
  } catch {
    req.user = null;
  }

  next();
}

module.exports = {
  authenticate,
  authorize,
  optionalAuth
};
