import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Note from '../models/Note.js';
import WatchHistory from '../models/WatchHistory.js';
import QuizResult from '../models/QuizResult.js';

// Helper to generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'smartstream_jwt_secret_dev_key_2026', {
    expiresIn: process.env.JWT_EXPIRES_IN || '30d'
  });
};

// @desc    Register a new student
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res, next) => {
  try {
    const { name, email, password, university, department, semester } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password'
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email already exists'
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      university: university || 'Nova Technical University',
      department: department || 'Computer Science & Software Engineering',
      semester: semester || '6th Semester'
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        bio: user.bio,
        university: user.university,
        department: user.department,
        semester: user.semester,
        learningGoals: user.learningGoals
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login student
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password'
      });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        bio: user.bio,
        university: user.university,
        department: user.department,
        semester: user.semester,
        learningGoals: user.learningGoals
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user profile & stats
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Compute user learning summary
    const notesCount = await Note.countDocuments({ user: user._id });
    const completedCount = await WatchHistory.countDocuments({ user: user._id, isCompleted: true });
    const inProgressCount = await WatchHistory.countDocuments({ user: user._id, isCompleted: false, lastPosition: { $gt: 5 } });
    
    // Quiz stats
    const quizResults = await QuizResult.find({ user: user._id });
    const quizAttempts = quizResults.length;
    const averageScore = quizAttempts > 0 
      ? Math.round(quizResults.reduce((acc, curr) => acc + curr.score, 0) / quizAttempts) 
      : 0;

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        bio: user.bio,
        university: user.university,
        department: user.department,
        semester: user.semester,
        learningGoals: user.learningGoals,
        createdAt: user.createdAt
      },
      stats: {
        notesCount,
        completedCount,
        inProgressCount,
        quizAttempts,
        averageScore
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
export const updateProfile = async (req, res, next) => {
  try {
    const { name, bio, university, department, semester, learningGoals, avatar } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (name) user.name = name.trim();
    if (bio !== undefined) user.bio = bio;
    if (university) user.university = university;
    if (department) user.department = department;
    if (semester) user.semester = semester;
    if (avatar) user.avatar = avatar;
    if (Array.isArray(learningGoals)) user.learningGoals = learningGoals;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        bio: user.bio,
        university: user.university,
        department: user.department,
        semester: user.semester,
        learningGoals: user.learningGoals
      }
    });
  } catch (error) {
    next(error);
  }
};
