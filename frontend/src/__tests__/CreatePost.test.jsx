import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import CreatePost from '../pages/CreatePost.jsx';
import client from '../api/client.js';

const navigateMock = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

vi.mock('../api/client.js', () => ({
  __esModule: true,
  default: {
    post: vi.fn(),
  },
}));

describe('CreatePost page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    client.post.mockResolvedValue({ data: { _id: 'post-123' } });
  });

  it('submits new post data', async () => {
    render(<CreatePost />);

    fireEvent.change(screen.getByLabelText(/Current cart value/i), { target: { value: '200' } });
    fireEvent.change(screen.getByLabelText(/Minimum required value/i), { target: { value: '400' } });
    fireEvent.change(screen.getByLabelText(/Delivery app/i), { target: { value: 'Zepto' } });
    fireEvent.change(screen.getByLabelText(/Hostel/i), { target: { value: 'Maple' } });

    fireEvent.click(screen.getByRole('button', { name: /Publish Post/i }));

    await waitFor(() => {
      expect(client.post).toHaveBeenCalledWith('/posts', {
        cartValue: '200',
        minCartValue: '400',
        deliveryApp: 'Zepto',
        hostel: 'Maple',
      });
      expect(navigateMock).toHaveBeenCalledWith('/posts/post-123');
    });
  });
});
