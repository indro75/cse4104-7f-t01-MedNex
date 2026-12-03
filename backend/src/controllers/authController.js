const UserModel = require('../models/userModel');
const HealthActivityModel = require('../models/healthActivityModel');
const {
  hashPassword,
  comparePassword,
  generateToken,
  revokeToken,
  sanitizeUser
} = require('../utils/security');
const {
  validateRegisterInput,
  validateLoginInput,
  validateProfileUpdate
} = require('../utils/validators');
const config = require('../config/env');

const DEMO_ACCOUNTS = {
  patient: {
    name: 'Tanvir Hasan',
    email: 'demo.patient@mednex.org',
    password: 'DemoPatient@123',
    role: 'patient',
    phone: '01711000000',
    age: 34,
    gender: 'Male',
    blood_group: 'B+',
    city: 'Khulna',
    emergency_contact: '01811000000',
    allergies: ['Penicillin', 'Dust'],
    chronic_conditions: ['Mild Asthma']
  },
  admin: {
    name: 'System Admin (BMDC Governance)',
    email: 'admin@mednex.org',
    password: 'AdminMedNex@123',
    role: 'admin',
    phone: '01700000001',
    age: 38,
    gender: 'Male',
    blood_group: 'O+',
    city: 'Khulna',
    emergency_contact: '999',
    allergies: [],
    chronic_conditions: []
  },
  doctor: {
    name: 'Prof. Dr. M. A. Hasan',
    email: 'dr.hasan@mednex.org',
    password: 'DoctorMedNex@123',
    role: 'doctor',
    phone: '+8801711223344',
    age: 52,
    gender: 'Male',
    blood_group: 'A+',
    city: 'Khulna',
    emergency_contact: '041-761535',
    allergies: [],
    chronic_conditions: []
  }
};

/**
 * Register a new patient account
 * @route POST /api/auth/register
 */
async function register(req, res, next) {
  try {
    const { isValid, errors } = validateRegisterInput(req.body);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors,
        disclaimer: config.medicalDisclaimer
      });
    }

    const {
      name,
      email,
      password,
      phone,
      age,
      gender,
      blood_group,
      city,
      emergency_contact,
      allergies,
      chronic_conditions
    } = req.body;

    const existingUser = await UserModel.findUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists. Please log in.',
        disclaimer: config.medicalDisclaimer
      });
    }

    const password_hash = await hashPassword(password);

    // Public signup is strictly scoped to 'patient' role to prevent privilege escalation
    const newUser = await UserModel.createUser({
      name,
      email,
      password_hash,
      role: 'patient',
      phone,
      age,
      gender,
      blood_group,
      city: city || 'Khulna',
      emergency_contact,
      allergies: allergies || [],
      chronic_conditions: chronic_conditions || []
    });

    await HealthActivityModel.createActivity({
      user_id: newUser.id,
      type: 'account_registered',
      title: 'MedNex Health Account Registered',
      summary: `Patient account created for ${newUser.city} Division clinical triage portal.`,
      tag: 'Account',
      severity: 'Normal'
    }).catch(() => {});

    const token = generateToken({
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role || 'patient'
    });

    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user: sanitizeUser(newUser),
      disclaimer: config.medicalDisclaimer
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Authenticate returning user and return JWT
 * @route POST /api/auth/login
 */
async function login(req, res, next) {
  try {
    const { isValid, errors } = validateLoginInput(req.body);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors,
        disclaimer: config.medicalDisclaimer
      });
    }

    const { email, password } = req.body;

    const user = await UserModel.findUserByEmail(email);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
        disclaimer: config.medicalDisclaimer
      });
    }

    const isMatch = await comparePassword(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
        disclaimer: config.medicalDisclaimer
      });
    }

    const token = generateToken({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role || 'patient'
    });

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: sanitizeUser(user),
      disclaimer: config.medicalDisclaimer
    });
  } catch (err) {
    next(err);
  }
}

/**
 * 1-Click Demo Login (defaults to Demo Patient; optionally accepts role: 'patient' | 'doctor' | 'admin')
 * @route POST /api/auth/demo-login
 */
async function demoLogin(req, res, next) {
  try {
    const requestedRole = req.body && req.body.role ? String(req.body.role).toLowerCase() : 'patient';
    const template = DEMO_ACCOUNTS[requestedRole] || DEMO_ACCOUNTS.patient;

    let demoUser = await UserModel.findUserByEmail(template.email);

    if (!demoUser) {
      const password_hash = await hashPassword(template.password);
      demoUser = await UserModel.createUser({
        ...template,
        password_hash
      });
    }

    const token = generateToken({
      id: demoUser.id,
      email: demoUser.email,
      name: demoUser.name,
      role: demoUser.role || template.role
    });

    return res.status(200).json({
      success: true,
      message: `Logged in as Demo ${template.role.charAt(0).toUpperCase() + template.role.slice(1)}.`,
      token,
      user: sanitizeUser(demoUser),
      isDemo: true,
      disclaimer: config.medicalDisclaimer
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Get current authenticated user profile
 * @route GET /api/auth/profile
 */
async function getProfile(req, res) {
  return res.status(200).json({
    success: true,
    user: req.user,
    disclaimer: config.medicalDisclaimer
  });
}

/**
 * Update authenticated user profile
 * @route PUT /api/auth/profile
 */
async function updateProfile(req, res, next) {
  try {
    const { isValid, errors } = validateProfileUpdate(req.body);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors,
        disclaimer: config.medicalDisclaimer
      });
    }

    const updatedUser = await UserModel.updateUserProfile(req.user.id, req.body);
    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found.',
        disclaimer: config.medicalDisclaimer
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: sanitizeUser(updatedUser),
      disclaimer: config.medicalDisclaimer
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Logout current session and invalidate Bearer JWT if supplied
 * @route POST /api/auth/logout
 */
async function logout(req, res) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    revokeToken(token);
  }

  return res.status(200).json({
    success: true,
    message: 'Logged out successfully. Session token invalidated.',
    disclaimer: config.medicalDisclaimer
  });
}

module.exports = {
  register,
  login,
  demoLogin,
  getProfile,
  updateProfile,
  logout
};
