jest.mock('../../models/Post', () => ({
  create: jest.fn(),
}));

const Post = require('../../models/Post');
const { createPost } = require('../../controllers/postController');
const AppError = require('../../errors/AppError');

function createMockRes() {
  return {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };
}

describe('postController.createPost', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates a post with computed gap', async () => {
    const req = {
      body: { cartValue: 100, minCartValue: 250, deliveryApp: 'Blinkit', hostel: 'A' },
      user: { _id: 'user-id', hostel: 'Default Hostel' },
    };
    const res = createMockRes();
    const next = jest.fn();
    Post.create.mockResolvedValue({ _id: 'post-id' });

    await createPost(req, res, next);

    expect(Post.create).toHaveBeenCalledWith({
      owner: 'user-id',
      cartValue: 100,
      minCartValue: 250,
      gapAmount: 150,
      deliveryApp: 'Blinkit',
      hostel: 'A',
    });
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({ _id: 'post-id' });
    expect(next).not.toHaveBeenCalled();
  });

  it('bubbles validation errors through next(AppError)', async () => {
    const req = { body: { cartValue: 200, minCartValue: 150 }, user: { _id: 'user-id', hostel: 'H' } };
    const next = jest.fn();

    await createPost(req, {}, next);

    expect(next).toHaveBeenCalledWith(expect.any(AppError));
  });
});
