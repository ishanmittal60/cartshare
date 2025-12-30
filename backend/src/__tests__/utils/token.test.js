jest.mock('../../config', () => ({
  security: {
    jwtSecrets: ['secret-primary', 'secret-legacy'],
    jwtExpiry: '1h',
    audience: 'cartshare-users',
    issuer: 'cartshare-api',
  },
}));

const { generateToken, verifyToken } = require('../../utils/token');

describe('token utils', () => {
  test('generates verifiable JWTs', () => {
    const token = generateToken('user-id');
    const payload = verifyToken(token);
    expect(payload.sub).toBe('user-id');
    expect(payload.aud).toBe('cartshare-users');
    expect(payload.iss).toBe('cartshare-api');
  });

  test('throws for invalid token', () => {
    expect(() => verifyToken('invalid.token.value')).toThrow();
  });
});
