const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');
const User = require('../models/User');

// Test database
const MONGODB_URI = process.env.MONGODB_URI

describe('User Management API', () => {
  let authToken;
  let userId;

  beforeAll(async () => {
    await mongoose.connect(MONGODB_URI);
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    // Clean up database before each test
    await User.deleteMany({});
  });

  describe('Authentication', () => {
    test('POST /api/auth/register - should register a new user', async () => {
      const userData = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        age: 25
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(userData.email);
      expect(response.body.data.token).toBeDefined();
    });

    test('POST /api/auth/login - should login with valid credentials', async () => {
      // Create a user first
      const user = new User({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        age: 25
      });
      await user.save();

      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password123'
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.token).toBeDefined();
      
      authToken = response.body.data.token;
      userId = response.body.data.user._id;
    });
  });

  describe('User Management', () => {
    beforeEach(async () => {
      // Create and login a user for protected routes
      const user = new User({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        age: 25
      });
      await user.save();

      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password123'
        });

      authToken = loginResponse.body.data.token;
      userId = loginResponse.body.data.user._id;
    });

    test('GET /api/users - should get all users', async () => {
      const response = await request(app)
        .get('/api/users')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    test('GET /api/user/:id - should get user by ID', async () => {
      const response = await request(app)
        .get(`/api/user/${userId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data._id).toBe(userId);
    });

    test('POST /api/users - should create new user (authenticated)', async () => {
      const newUser = {
        name: 'New User',
        email: 'newuser@example.com',
        password: 'password123',
        age: 30
      };

      const response = await request(app)
        .post('/api/users')
        .set('Authorization', `Bearer ${authToken}`)
        .send(newUser)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.email).toBe(newUser.email);
    });

    test('GET /api/search - should search users by name', async () => {
      const response = await request(app)
        .get('/api/search?name=Test')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('Error Handling', () => {
    test('POST /api/auth/register - should fail with invalid email', async () => {
      const userData = {
        name: 'Test User',
        email: 'invalid-email',
        password: 'password123'
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    test('GET /api/user/invalid-id - should fail with invalid ID', async () => {
      const response = await request(app)
        .get('/api/user/invalid-id')
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });
});