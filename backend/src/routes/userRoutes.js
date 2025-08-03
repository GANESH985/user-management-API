const express = require('express');
const UserController = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');
const { validateUser, validateUserUpdate, validateUserId } = require('../middleware/validation');

const router = express.Router();

// Public routes
router.get('/users', UserController.getAllUsers);
router.get('/user/:id', validateUserId, UserController.getUserById);
router.get('/search', UserController.searchUsers);

// Protected routes
router.post('/users', authenticate, validateUser, UserController.createUser);
router.put('/user/:id', authenticate, validateUserId, validateUserUpdate, UserController.updateUser);
router.delete('/user/:id', authenticate, validateUserId, UserController.deleteUser);

module.exports = router;