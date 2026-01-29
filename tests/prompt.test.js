const request = require('supertest');
const app = require('../index');
const mongoose = require('mongoose');
const Prompt = require('../models/Prompt');

describe('Prompt Enhancement API', () => {
  let promptId;

  beforeAll(async () => {
    // Connect to test database if not already connected
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/blogging-test');
    }
  });

  afterAll(async () => {
    // Clean up test data
    await Prompt.deleteMany({});
    await mongoose.connection.close();
  });

  describe('POST /api/v1/prompts/enhance', () => {
    it('should enhance a valid prompt', async () => {
      const response = await request(app)
        .post('/api/v1/prompts/enhance')
        .send({
          prompt: 'Write a blog post about artificial intelligence',
          targetAudience: 'technical',
          outputFormat: 'detailed',
          includeExamples: true
        })
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data).toHaveProperty('original');
      expect(response.body.data).toHaveProperty('enhanced');
      expect(response.body.data).toHaveProperty('improvements');
      expect(response.body.data).toHaveProperty('analysis');
      expect(response.body.data).toHaveProperty('improvementScore');
      expect(response.body.data.improvements).toBeInstanceOf(Array);
      expect(response.body.data.improvements.length).toBeGreaterThan(0);

      // Save promptId for later tests
      promptId = response.body.data.id;
    });

    it('should reject prompt that is too short', async () => {
      const response = await request(app)
        .post('/api/v1/prompts/enhance')
        .send({
          prompt: 'Short',
          targetAudience: 'general',
          outputFormat: 'detailed'
        })
        .expect(400);

      expect(response.body.status).toBe('error');
      expect(response.body.errors).toBeDefined();
    });

    it('should reject prompt that is too long', async () => {
      const longPrompt = 'a'.repeat(5001);
      const response = await request(app)
        .post('/api/v1/prompts/enhance')
        .send({
          prompt: longPrompt,
          targetAudience: 'general',
          outputFormat: 'detailed'
        })
        .expect(400);

      expect(response.body.status).toBe('error');
    });

    it('should reject invalid target audience', async () => {
      const response = await request(app)
        .post('/api/v1/prompts/enhance')
        .send({
          prompt: 'Write a blog post about AI',
          targetAudience: 'invalid',
          outputFormat: 'detailed'
        })
        .expect(400);

      expect(response.body.status).toBe('error');
    });

    it('should reject invalid output format', async () => {
      const response = await request(app)
        .post('/api/v1/prompts/enhance')
        .send({
          prompt: 'Write a blog post about AI',
          targetAudience: 'general',
          outputFormat: 'invalid'
        })
        .expect(400);

      expect(response.body.status).toBe('error');
    });

    it('should handle optional context parameter', async () => {
      const response = await request(app)
        .post('/api/v1/prompts/enhance')
        .send({
          prompt: 'Write a blog post about AI',
          context: 'This is for a tech blog targeting developers',
          targetAudience: 'technical',
          outputFormat: 'detailed'
        })
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data.enhanced).toContain('Context:');
    });

    it('should enhance prompts with different audiences', async () => {
      const audiences = ['general', 'technical', 'creative', 'business', 'academic'];
      
      for (const audience of audiences) {
        const response = await request(app)
          .post('/api/v1/prompts/enhance')
          .send({
            prompt: 'Explain machine learning concepts',
            targetAudience: audience,
            outputFormat: 'detailed'
          })
          .expect(200);

        expect(response.body.status).toBe('success');
        expect(response.body.data.metadata.targetAudience).toBe(audience);
      }
    });

    it('should enhance prompts with different output formats', async () => {
      const formats = ['detailed', 'concise', 'structured', 'conversational'];
      
      for (const format of formats) {
        const response = await request(app)
          .post('/api/v1/prompts/enhance')
          .send({
            prompt: 'Explain machine learning concepts',
            targetAudience: 'general',
            outputFormat: format
          })
          .expect(200);

        expect(response.body.status).toBe('success');
        expect(response.body.data.metadata.outputFormat).toBe(format);
      }
    });
  });

  describe('POST /api/v1/prompts/analyze', () => {
    it('should analyze a prompt without enhancement', async () => {
      const response = await request(app)
        .post('/api/v1/prompts/analyze')
        .send({
          prompt: 'Write a blog post about artificial intelligence'
        })
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data).toHaveProperty('prompt');
      expect(response.body.data).toHaveProperty('analysis');
      expect(response.body.data.analysis).toHaveProperty('clarity');
      expect(response.body.data.analysis).toHaveProperty('wordCount');
      expect(response.body.data.analysis).toHaveProperty('issues');
      expect(response.body.data.analysis).toHaveProperty('strengths');
    });

    it('should reject prompt that is too short for analysis', async () => {
      const response = await request(app)
        .post('/api/v1/prompts/analyze')
        .send({
          prompt: 'Short'
        })
        .expect(400);

      expect(response.body.status).toBe('error');
    });
  });

  describe('GET /api/v1/prompts/:id', () => {
    it('should get a specific prompt by ID', async () => {
      if (!promptId) {
        // Create a prompt first
        const createResponse = await request(app)
          .post('/api/v1/prompts/enhance')
          .send({
            prompt: 'Test prompt for retrieval',
            targetAudience: 'general',
            outputFormat: 'detailed'
          });
        promptId = createResponse.body.data.id;
      }

      const response = await request(app)
        .get(`/api/v1/prompts/${promptId}`)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data.prompt).toBeDefined();
      expect(response.body.data.prompt._id).toBe(promptId);
    });

    it('should return 404 for non-existent prompt', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app)
        .get(`/api/v1/prompts/${fakeId}`)
        .expect(404);

      expect(response.body.status).toBe('error');
      expect(response.body.message).toBe('Prompt not found');
    });
  });

  describe('POST /api/v1/prompts/:id/rate', () => {
    it('should rate a prompt enhancement', async () => {
      if (!promptId) {
        // Create a prompt first
        const createResponse = await request(app)
          .post('/api/v1/prompts/enhance')
          .send({
            prompt: 'Test prompt for rating',
            targetAudience: 'general',
            outputFormat: 'detailed'
          });
        promptId = createResponse.body.data.id;
      }

      const response = await request(app)
        .post(`/api/v1/prompts/${promptId}/rate`)
        .send({
          rating: 5,
          feedback: 'Excellent enhancement!'
        })
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data.rating).toBe(5);
      expect(response.body.data.feedback).toBe('Excellent enhancement!');
    });

    it('should reject invalid rating (too low)', async () => {
      if (!promptId) {
        const createResponse = await request(app)
          .post('/api/v1/prompts/enhance')
          .send({
            prompt: 'Test prompt',
            targetAudience: 'general',
            outputFormat: 'detailed'
          });
        promptId = createResponse.body.data.id;
      }

      const response = await request(app)
        .post(`/api/v1/prompts/${promptId}/rate`)
        .send({
          rating: 0
        })
        .expect(400);

      expect(response.body.status).toBe('error');
    });

    it('should reject invalid rating (too high)', async () => {
      if (!promptId) {
        const createResponse = await request(app)
          .post('/api/v1/prompts/enhance')
          .send({
            prompt: 'Test prompt',
            targetAudience: 'general',
            outputFormat: 'detailed'
          });
        promptId = createResponse.body.data.id;
      }

      const response = await request(app)
        .post(`/api/v1/prompts/${promptId}/rate`)
        .send({
          rating: 6
        })
        .expect(400);

      expect(response.body.status).toBe('error');
    });
  });

  describe('GET /api/v1/prompts/popular', () => {
    it('should get popular prompts', async () => {
      const response = await request(app)
        .get('/api/v1/prompts/popular')
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data.prompts).toBeInstanceOf(Array);
    });

    it('should respect limit parameter', async () => {
      const response = await request(app)
        .get('/api/v1/prompts/popular?limit=5')
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data.prompts.length).toBeLessThanOrEqual(5);
    });
  });

  describe('GET /api/v1/prompts/analytics', () => {
    it('should get prompt analytics', async () => {
      const response = await request(app)
        .get('/api/v1/prompts/analytics')
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data.analytics).toBeDefined();
      expect(response.body.data.analytics).toHaveProperty('totalPrompts');
      expect(response.body.data.analytics).toHaveProperty('avgImprovementScore');
      expect(response.body.data.analytics).toHaveProperty('byAudience');
      expect(response.body.data.analytics).toHaveProperty('byFormat');
    });
  });

  describe('Rate Limiting', () => {
    it('should enforce rate limiting on enhance endpoint', async () => {
      // Make multiple requests to trigger rate limit
      const requests = [];
      for (let i = 0; i < 12; i++) {
        requests.push(
          request(app)
            .post('/api/v1/prompts/enhance')
            .send({
              prompt: `Test prompt number ${i} for rate limiting`,
              targetAudience: 'general',
              outputFormat: 'detailed'
            })
        );
      }

      const responses = await Promise.all(requests);
      const rateLimitedResponses = responses.filter(r => r.status === 429);
      
      // Should have at least one rate-limited response
      expect(rateLimitedResponses.length).toBeGreaterThan(0);
    }, 30000); // Increase timeout for this test
  });
});
