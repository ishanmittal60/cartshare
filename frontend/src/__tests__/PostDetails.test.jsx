import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import PostDetails from '../pages/PostDetails.jsx';
import client from '../api/client.js';

vi.mock('../api/client.js', () => ({
  __esModule: true,
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
  },
}));

vi.mock('../hooks/useAuth.js', () => ({
  __esModule: true,
  default: () => ({ user: { id: 'joiner', phone: '999' } }),
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useParams: () => ({ postId: 'post-abc' }),
  };
});

describe('PostDetails page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    client.get.mockResolvedValue({
      data: {
        _id: 'post-abc',
        status: 'open',
        gapAmount: 150,
        cartValue: 150,
        minCartValue: 300,
        deliveryApp: 'Blinkit',
        hostel: 'A',
        owner: { _id: 'owner-1', phone: '888' },
      },
    });
    client.post.mockResolvedValue({});
  });

  it('allows non-owner users to submit join requests', async () => {
    render(<PostDetails />);

    await waitFor(() => expect(client.get).toHaveBeenCalledWith('/posts/post-abc'));

    fireEvent.change(screen.getByLabelText(/Item name/i), { target: { value: 'Cookies' } });
    fireEvent.change(screen.getByLabelText(/Item link/i), { target: { value: 'https://example.com' } });
    fireEvent.change(screen.getByLabelText(/Item price/i), { target: { value: '200' } });
    fireEvent.change(screen.getByLabelText(/Note/i), { target: { value: 'Send soon' } });

    fireEvent.click(screen.getByRole('button', { name: /Send request/i }));

    await waitFor(() => {
      expect(client.post).toHaveBeenCalledWith('/posts/post-abc/join-requests', {
        itemName: 'Cookies',
        itemLink: 'https://example.com',
        itemPrice: 200,
        note: 'Send soon',
      });
    });
  });
});
