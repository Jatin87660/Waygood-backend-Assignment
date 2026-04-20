const { body } = require('express-validator');
const User = require('../models/User');
const { generateToken } = require('../middleware/auth');
const { success, error } = require('../utils/apiResponse');

// Validation rules
const registerRules = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
];

const loginRules = [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
];

// POST /api/auth/register
const register = async (req, res) => {
  const { name, email, password, role } = req.body;

  const existing = await User.findOne({ email });
  if (existing) return error(res, 'Email already registered', 409);

  const user = await User.create({
    name,
    email,
    password,
    role: role === 'counselor' ? 'counselor' : 'student', // only allow counselor/student on register
  });

  const token = generateToken(user._id);
  return success(res, { token, user }, 'Registration successful', 201);
};

// POST /api/auth/login
const login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return error(res, 'Invalid email or password', 401);
  }
  if (!user.isActive) return error(res, 'Account is deactivated', 403);

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  const token = generateToken(user._id);
  return success(res, { token, user }, 'Login successful');
};

// GET /api/auth/profile
const getProfile = async (req, res) => {
  return success(res, { user: req.user });
};

// PUT /api/auth/profile
const updateProfile = async (req, res) => {
  const allowedFields = ['name', 'profile'];
  const updates = {};
  allowedFields.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });
  return success(res, { user }, 'Profile updated');
};

module.exports = { register, login, getProfile, updateProfile, registerRules, loginRules };
