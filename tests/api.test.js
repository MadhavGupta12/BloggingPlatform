process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://localhost:27017/test';
process.env.JWT_SECRET = 'test-secret';

const request = require('supertest');
const express = require('express');

const app = require('../index'); 

describe('Blogging Platform API Integration Tests', () => {
  
  test('GET /api/v1/info should return system metadata and success status', async () => {
    const response = await request(app).get('/api/v1/info');
    
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('success');
    expect(response.body.data).toHaveProperty('app', 'Blogging Platform API');
    expect(response.body.data).toHaveProperty('version');
    expect(response.body.data).toHaveProperty('cluster');
    expect(response.body.data).toHaveProperty('system');
  });

  test('All responses should include X-Request-Id header', async () => {
    const response = await request(app).get('/api/v1/info');
    expect(response.headers).toHaveProperty('x-request-id');
    // Check if it's a valid UUID
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    expect(response.headers['x-request-id']).toMatch(uuidRegex);
  });

  test('Invalid API routes should return 404 with JSON error and requestId', async () => {
    const response = await request(app).get('/api/v1/non-existent-route');
    
    expect(response.status).toBe(404);
    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('API endpoint not found');
    expect(response.body).toHaveProperty('requestId');
  });

  test('Fallback /api route should work same as /api/v1', async () => {
    const responseV1 = await request(app).get('/api/v1/info');
    const responseFallback = await request(app).get('/api/info');
    
    expect(responseFallback.status).toBe(200);
    expect(responseFallback.body.data.app).toBe(responseV1.body.data.app);
  });

  test('Security headers should be present (Helmet)', async () => {
    const response = await request(app).get('/api/v1/info');
    expect(response.headers).toHaveProperty('x-content-type-options', 'nosniff');
    expect(response.headers).toHaveProperty('x-frame-options');
  });
});
