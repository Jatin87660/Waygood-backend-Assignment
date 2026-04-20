const request = require('supertest');
const app = require('../server');
const University = require('../models/University');
const { connect, disconnect, clearDB } = require('./setup');

beforeAll(async () => { await connect(); });
afterAll(async () => { await disconnect(); });
beforeEach(async () => { await clearDB(); });

const sampleUniversity = {
  name: 'Apply Test University',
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
  ],
};

const getToken = async (role = 'student') => {
  const email = `${role}@test.com`;
  await request(app)
    .post('/api/auth/register')
    .send({ name: role, email, password: 'Password@123', role });
  const loginRes = await request(app)
    .post('/api/auth/login')
    .send({ email, password: 'Password@123' });
  return loginRes.body.data.token;
};

describe('Application API', () => {
  let studentToken, counselorToken, universityId, programId;

  beforeEach(async () => {
    studentToken = await getToken('student');
    counselorToken = await getToken('counselor');

    const uni = await University.create(sampleUniversity);
    universityId = uni._id.toString();
    programId = uni.programs[0]._id.toString();
  });

  describe('POST /api/applications', () => {
    it('should submit application successfully', async () => {
      const res = await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ universityId, programId, intake: 'September' });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.application.status).toBe('Applied');
      expect(res.body.data.application.statusHistory).toHaveLength(1);
    });

    it('should prevent duplicate applications', async () => {
      await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ universityId, programId, intake: 'September' });

      const res = await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ universityId, programId, intake: 'September' });

      expect(res.status).toBe(409);
    });

    it('should reject invalid intake', async () => {
      const res = await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ universityId, programId, intake: 'July' }); // not a valid enum
      expect(res.status).toBe(400);
    });

    it('should require authentication', async () => {
      const res = await request(app)
        .post('/api/applications')
        .send({ universityId, programId, intake: 'September' });
      expect(res.status).toBe(401);
    });
  });

  describe('PATCH /api/applications/:id/status', () => {
    let applicationId;

    beforeEach(async () => {
      const applyRes = await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ universityId, programId, intake: 'September' });
      applicationId = applyRes.body.data.application._id;
    });

    it('should allow counselor to advance status', async () => {
      const res = await request(app)
        .patch(`/api/applications/${applicationId}/status`)
        .set('Authorization', `Bearer ${counselorToken}`)
        .send({ status: 'Reviewing', note: 'Under review' });

      expect(res.status).toBe(200);
      expect(res.body.data.application.status).toBe('Reviewing');
      expect(res.body.data.application.statusHistory).toHaveLength(2);
    });

    it('should reject invalid status transition', async () => {
      const res = await request(app)
        .patch(`/api/applications/${applicationId}/status`)
        .set('Authorization', `Bearer ${counselorToken}`)
        .send({ status: 'Enrolled' }); // cannot jump from Applied to Enrolled

      expect(res.status).toBe(400);
    });

    it('should allow student to withdraw', async () => {
      const res = await request(app)
        .patch(`/api/applications/${applicationId}/status`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ status: 'Withdrawn' });

      expect(res.status).toBe(200);
      expect(res.body.data.application.status).toBe('Withdrawn');
    });

    it('should prevent student from setting non-Withdrawn status', async () => {
      const res = await request(app)
        .patch(`/api/applications/${applicationId}/status`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ status: 'Reviewing' });

      expect(res.status).toBe(403);
    });
  });

  describe('GET /api/applications', () => {
    it('should return only the student\'s own applications', async () => {
      await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ universityId, programId, intake: 'September' });

      const res = await request(app)
        .get('/api/applications')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(1);
    });
  });
});
