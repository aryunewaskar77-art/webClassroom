const express = require('express');
const {
  register,
  login,
  getMe,
  getUsers,
  createUser,
  deleteUser,
} = require('../controllers/authController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);

// Admin routes
router.get('/users', protect, authorize('admin'), getUsers);
router.post('/users', protect, authorize('admin'), createUser);
router.delete('/users/:id', protect, authorize('admin'), deleteUser);

module.exports = router;

