const express = require('express');
const AuthController = require('../controllers/authController');
const { validateUser, validateLogin } = require('../middleware/validation');

const router = express.Router();

router.post('/login', validateLogin, AuthController.login);
router.post('/register', validateUser, AuthController.register);

module.exports = router;