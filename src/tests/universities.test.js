const request = require('supertest');
const app = require('../server');
const University = require('../models/University');
const { connect, disconnect, clearDB } = require('./setup');

beforeAll(async () => { await connect(); });
afterAll(async () => { await disconnect(); });
beforeEach(async () => { await clearDB(); });

const sampleUniversity = {
  name: 'Test University',
  country: 'Canada',
  city: 'Toronto',
  ranking: 1,
  worldRanking: 50,
  type: 'Public',
  avgLivingCost: 15000,
  acceptanceRate: 50,
  programs: [
    {
      name: 'MSc CS',
      degree: 'Master',
      field: 'Computer Science',
      duration: '2 years',
      tuitionFee: 20000,
      intakes: ['September'],
      requirements: { ieltsMin: 6.5, gpaMin: 3.0 },
    },
    {
      name: 'BSc Engineering',
      degree: 'Bachelor',
      field: 'Engineering',
      duration: '4 years',
      tuitionFee: 30000,
      intakes: ['September', 'January'],
      requirements: { ieltsMin: 6.0, gpaMin: 2.8 },
    },
  ],
};

describe('University API', () => {
  beforeEach(async () => {
    await University.create(sampleUniversity);
  });

  describe('GET /api/universities', () => {
    it('should return list of universities', async () => {
      const res = await request(app).get('/api/universities');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
      expect(res.body.pagination).toBeDefined();
    });

    it('should filter by country', async () => {
      await University.create({ ...sampleUniversity, name: 'UK Uni', country: 'UK', ranking: 2 });
      const res = await request(app).get('/api/universities?country=Canada');
      expect(res.status).toBe(200);
      res.body.data.forEach(u => expect(u.country).toBe('Canada'));
    });

    it('should filter by field of study', async () => {
      const res = await request(app).get('/api/universities?field=Computer+Science');
      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThan(0);
    });

    it('should support pagination', async () => {
      const res = await request(app).get('/api/universities?page=1&limit=1');
      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(1);
      expect(res.body.pagination.limit).toBe(1);
    });

    it('should support sorting by ranking', async () => {
      await University.create({ ...sampleUniversity, name: 'Uni B', ranking: 5 });
      const res = await request(app).get('/api/universities?sort=ranking');
      expect(res.status).toBe(200);
      const rankings = res.body.data.map(u => u.ranking);
      expect(rankings[0]).toBeLessThanOrEqual(rankings[rankings.length - 1]);
    });
  });

  describe('GET /api/universities/:id', () => {
    it('should return a university by id', async () => {
      const uni = await University.findOne({ name: 'Test University' });
      const res = await request(app).get(`/api/universities/${uni._id}`);
      expect(res.status).toBe(200);
      expect(res.body.data.university.name).toBe('Test University');
    });

    it('should return 404 for invalid id', async () => {
      const res = await request(app).get('/api/universities/000000000000000000000000');
      expect(res.status).toBe(404);
    });
  });

  describe('GET /api/universities/countries', () => {
    it('should return list of countries', async () => {
      const res = await request(app).get('/api/universities/countries');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data.countries)).toBe(true);
    });
  });
});
