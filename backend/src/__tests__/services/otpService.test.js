jest.mock('axios', () => ({ post: jest.fn() }));
jest.mock('../../lib/logger', () => ({ info: jest.fn(), error: jest.fn() }));

jest.mock('../../config', () => ({
  request: { timeoutMs: 1000 },
  otp: { providerUrl: 'https://provider.example/send', providerKey: 'secret' },
  env: 'test',
}));

const axios = require('axios');
const { deliverOtp } = require('../../services/otpService');
const config = require('../../config');

describe('otpService.deliverOtp', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    config.otp.providerUrl = 'https://provider.example/send';
  });

  it('skips provider call when URL missing', async () => {
    config.otp.providerUrl = undefined;
    await expect(deliverOtp({ email: 'a@b.com', otp: '123456' })).resolves.toBeUndefined();
    expect(axios.post).not.toHaveBeenCalled();
  });

  it('invokes provider with payload', async () => {
    axios.post.mockResolvedValue({ data: 'ok' });
    await deliverOtp({ email: 'a@b.com', otp: '654321' });
    expect(axios.post).toHaveBeenCalledWith(
      'https://provider.example/send',
      { email: 'a@b.com', otp: '654321' },
      expect.objectContaining({ headers: expect.objectContaining({ 'x-api-key': 'secret' }) })
    );
  });

  it('throws AppError when provider fails', async () => {
    axios.post.mockRejectedValue(new Error('network'));
    await expect(deliverOtp({ email: 'a@b.com', otp: '000111' })).rejects.toThrow(
      'OTP service unavailable. Please try again later.'
    );
  });
});
