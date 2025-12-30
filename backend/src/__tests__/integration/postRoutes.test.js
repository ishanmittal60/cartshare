const request = require('supertest');
const app = require('../../app');
const { initTestDB } = require('../../test/mongo');

async function createUser(overrides = {}) {
  const payload = {
    name: 'User',
    email: `user${Date.now()}${Math.random()}@example.com`,
    phone: `${Math.floor(Math.random() * 9000000000) + 1000000000}`,
    hostel: 'A Block',
    password: 'secret123',
    ...overrides,
  };
  const res = await request(app).post('/api/auth/signup').send(payload);
  return { token: res.body.token, user: res.body.user };
}

describe('Post & join routes integration', () => {
  beforeAll(async () => {
    await initTestDB();
  });

  test('allows creating posts and handling join requests', async () => {
    const owner = await createUser({ email: 'owner@example.com' });
    const postRes = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ cartValue: 200, minCartValue: 500, deliveryApp: 'Blinkit', hostel: 'A' });
    expect(postRes.statusCode).toBe(201);

    const listRes = await request(app).get('/api/posts');
    expect(listRes.statusCode).toBe(200);
    expect(Array.isArray(listRes.body.data)).toBe(true);
    expect(listRes.body.meta).toHaveProperty('total');

    const joiner = await createUser({ email: 'joiner@example.com' });
    const joinRes = await request(app)
      .post(`/api/posts/${postRes.body._id}/join-requests`)
      .set('Authorization', `Bearer ${joiner.token}`)
      .send({ itemName: 'Snacks', itemLink: 'https://example.com', itemPrice: 400 });
    expect(joinRes.statusCode).toBe(201);

    const requestList = await request(app)
      .get(`/api/posts/${postRes.body._id}/join-requests`)
      .set('Authorization', `Bearer ${owner.token}`);
    expect(requestList.statusCode).toBe(200);
    expect(requestList.body.data).toHaveLength(1);

    const joinRequestId = requestList.body.data[0]._id;
    const patchRes = await request(app)
      .patch(`/api/join-requests/${joinRequestId}`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ status: 'accepted' });
    expect(patchRes.statusCode).toBe(200);
    expect(patchRes.body.joinRequest.status).toBe('accepted');
    expect(patchRes.body).toHaveProperty('contactInfo');
  });
});
