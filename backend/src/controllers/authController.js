const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');

class AuthController {
  static generateToken(userId) {
    return jwt.sign(
      { userId },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );
  }

  static async login(req, res, next) {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          status: 'error',
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { email, password } = req.body;
      
      // Validate user credentials
      const user = await User.validatePassword(email, password);
      if (!user) {
        return res.status(401).json({
          status: 'error',
          message: 'Invalid email or password'
        });
      }
      
      // Generate JWT token
      const token = AuthController.generateToken(user.id || user._id);
      
      res.status(200).json({
        status: 'success',
        message: 'Login successful',
        data: {
          user,
          token
        }
      });
    } catch (error) {
      next(error);
    }
  }

  static async register(req, res, next) {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          status: 'error',
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { name, email, password } = req.body;
      
      // Create user
      const user = await User.create({ name, email, password });
      
      // Generate JWT token
      const token = AuthController.generateToken(user.id || user._id);
      
      res.status(201).json({
        status: 'success',
        message: 'Registration successful',
        data: {
          user,
          token
        }
      });
    } catch (error) {
      if (error.statusCode === 409) {
        return res.status(409).json({
          status: 'error',
          message: error.message
        });
      }
      next(error);
    }
  }
}

module.exports = AuthController;