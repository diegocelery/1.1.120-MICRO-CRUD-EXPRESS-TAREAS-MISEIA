const request = require('supertest');

let app;

describe('Login Validation Tests', () => {
  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    app = require('../server');
  });

  describe('POST /api/v1/auth/login - Input Validation', () => {
    it('should fail with invalid email format', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'invalid-email',
          password: 'password123',
        });

      expect(response.status).toBe(422);
      expect(response.body.error).toBe('ValidationError');
      expect(response.body.message).toContain('validation');
    });

    it('should fail with missing email', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          password: 'password123',
        });

      expect(response.status).toBe(422);
      expect(response.body.error).toBe('ValidationError');
    });

    it('should fail with missing password', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'test@example.com',
        });

      expect(response.status).toBe(422);
      expect(response.body.error).toBe('ValidationError');
    });

    it('should fail with short password', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'test@example.com',
          password: '123',
        });

      expect(response.status).toBe(422);
      expect(response.body.error).toBe('ValidationError');
    });

  });
});
