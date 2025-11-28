import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import express from 'express';
import { createAuthRateLimiter, createPasswordResetRateLimiter } from '../rate-limit';

describe('Rate Limit Middleware', () => {
  let app: express.Application;

  beforeEach(() => {
    app = express();
    app.use(express.json());
  });

  it('should allow requests under the limit', async () => {
    const limiter = createAuthRateLimiter();
    app.post('/test', limiter, (req, res) => res.json({ success: true }));

    const response = await request(app).post('/test').send({});
    expect(response.status).toBe(200);
  });

  it('should block requests over the limit', async () => {
    const limiter = createAuthRateLimiter({ windowMs: 1000, max: 2 });
    app.post('/test', limiter, (req, res) => res.json({ success: true }));

    // Make 2 requests (should succeed)
    await request(app).post('/test').send({});
    await request(app).post('/test').send({});

    // 3rd request should fail
    const response = await request(app).post('/test').send({});
    expect(response.status).toBe(429);
    expect(response.body.message).toContain('Too many attempts');
  });

  it('should have stricter limits for password reset', async () => {
    const authLimiter = createAuthRateLimiter({ windowMs: 1000, max: 5 });
    const resetLimiter = createPasswordResetRateLimiter({ windowMs: 1000, max: 3 });

    // Auth endpoints allow 5
    app.post('/auth', authLimiter, (req, res) => res.json({ success: true }));
    // Reset endpoints allow 3
    app.post('/reset', resetLimiter, (req, res) => res.json({ success: true }));

    // Make 4 auth requests (should succeed)
    for (let i = 0; i < 4; i++) {
      const res = await request(app).post('/auth').send({});
      expect(res.status).toBe(200);
    }

    // Make 3 reset requests, 3rd should fail
    await request(app).post('/reset').send({});
    await request(app).post('/reset').send({});
    const res = await request(app).post('/reset').send({});
    expect(res.status).toBe(429);
  });
});
