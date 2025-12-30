const request = require('supertest');
const app = require('../../app');
const { initTestDB } = require('../../test/mongo');

describe('Auth routes integration', () => {
  beforeAll(async () => {
    await initTestDB();
  });

  test('signup, login, and fetch profile', async () => {
    const signupPayload = {
      name: 'Alice',
      email: 'alice@example.com',
      phone: '9999999999',
      hostel: 'A Block',
      password: 'secret123',
    };

    const signupRes = await request(app).post('/api/auth/signup').send(signupPayload);
    expect(signupRes.statusCode).toBe(201);
    expect(signupRes.body).toHaveProperty('token');
    expect(signupRes.body.user).toMatchObject({ email: signupPayload.email });

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: signupPayload.email, password: signupPayload.password });
    expect(loginRes.statusCode).toBe(200);
    expect(loginRes.body).toHaveProperty('token');

    const profileRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${loginRes.body.token}`);
    expect(profileRes.statusCode).toBe(200);
    expect(profileRes.body.user).toHaveProperty('email', signupPayload.email);
  });
});
