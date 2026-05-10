const request = require('supertest');

let app;

describe('API Integration Tests', () => {
  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    app = require('../server');
  });

  describe('Basic Endpoints', () => {
    it('should respond to health check', async () => {
      const response = await request(app).get('/health');
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should return API info', async () => {
      const response = await request(app).get('/');
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('Error Handling', () => {
    it('should return 404 for non-existent endpoint', async () => {
      const response = await request(app).get('/api/v1/nonexistent');
      expect(response.status).toBe(404);
      expect(response.body.error).toBe('NotFound');
    });
  });

  describe('Authentication Requirement', () => {
    it('should require authentication for /api/v1/tasks', async () => {
      const response = await request(app).get('/api/v1/tasks');
      expect(response.status).toBe(401);
      expect(response.body.error).toBe('Unauthorized');
    });

    it('should reject invalid token', async () => {
      const response = await request(app)
        .get('/api/v1/tasks')
        .set('Authorization', 'Bearer invalid-token');
      expect(response.status).toBe(401);
    });
  });

  describe('Input Validation', () => {
    it('should validate login email format', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'invalid-email',
          password: 'password123',
        });

      expect(response.status).toBe(422);
    });

    it('should require password for login', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'test@example.com',
        });

      expect(response.status).toBe(422);
    });
  });
});
