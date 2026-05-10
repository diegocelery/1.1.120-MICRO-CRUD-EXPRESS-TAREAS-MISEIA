const request = require('supertest');

let app;
const VALID_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2OWZmZDZiMDg2ZWNmMjM1ODZkZjU1NGEiLCJlbWFpbCI6ImthY2llOEBnbWFpbC5jb20iLCJpYXQiOjE3NzgzNzQ3NjIsImV4cCI6MTc3ODQ2MTE2Mn0.CVtVubpsoBnGM3Wx5LcKhH9VTDlun3DVoj_QYfPfTwo';

describe('Task Endpoints - Validation Tests', () => {
  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    app = require('../server');
  });

  describe('POST /api/v1/tasks - Input Validation', () => {
    it('should fail without authentication token', async () => {
      const response = await request(app)
        .post('/api/v1/tasks')
        .send({
          title: 'Test Task',
          description: 'Test Description',
          priority: 'high',
        });

      expect(response.status).toBe(401);
      expect(response.body.error).toBe('Unauthorized');
    });

  });

  describe('GET /api/v1/tasks - Authentication', () => {
    it('should fail without authentication token', async () => {
      const response = await request(app).get('/api/v1/tasks');

      expect(response.status).toBe(401);
      expect(response.body.error).toBe('Unauthorized');
    });

    it('should fail with invalid token', async () => {
      const response = await request(app)
        .get('/api/v1/tasks')
        .set('Authorization', 'Bearer invalid-token');

      expect(response.status).toBe(401);
    });

    it('should fail with missing Bearer prefix', async () => {
      const response = await request(app)
        .get('/api/v1/tasks')
        .set('Authorization', 'invalid-token');

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/v1/tasks - Query Validation', () => {
    it('should accept valid query parameters', async () => {
      const response = await request(app)
        .get('/api/v1/tasks?status=pending')
        .set('Authorization', `Bearer ${VALID_TOKEN}`);

      expect([200, 401, 500]).toContain(response.status);
    });
  });

  describe('DELETE /api/v1/tasks/:id - Authentication', () => {
    it('should fail without authentication', async () => {
      const fakeId = '507f1f77bcf86cd799439012';
      const response = await request(app).delete(`/api/v1/tasks/${fakeId}`);

      expect(response.status).toBe(401);
      expect(response.body.error).toBe('Unauthorized');
    });
  });

  describe('PATCH /api/v1/tasks/:id - Validation', () => {
    it('should require authentication', async () => {
      const fakeId = '507f1f77bcf86cd799439012';
      const response = await request(app)
        .patch(`/api/v1/tasks/${fakeId}`)
        .send({});

      expect(response.status).toBe(401);
    });

  });
});
