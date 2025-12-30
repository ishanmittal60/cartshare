import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Login from '../pages/Login.jsx';
import client from '../api/client.js';

const navigateMock = vi.fn();
const loginMock = vi.fn();

vi.mock('../hooks/useAuth.js', () => ({
  default: () => ({ login: loginMock, loading: false }),
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => navigateMock,
    useLocation: () => ({ state: null }),
  };
});

vi.mock('../api/client.js', () => ({
  __esModule: true,
  default: {
    post: vi.fn(),
  },
}));

describe('Login page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    client.post.mockResolvedValue({ data: { token: 'token', user: { id: '1' } } });
  });

  it('submits password login flow', async () => {
    render(<Login />);

    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByLabelText(/Password/i), { target: { value: 'secret123' } });
    fireEvent.submit(screen.getByRole('button', { name: /continue/i }));

    await waitFor(() => {
      expect(client.post).toHaveBeenCalledWith('/auth/login', {
        email: 'test@example.com',
        password: 'secret123',
      });
      expect(loginMock).toHaveBeenCalledWith('token', { id: '1' });
      expect(navigateMock).toHaveBeenCalled();
    });
  });

  it('requests OTP when in otp mode', async () => {
    render(<Login />);

    fireEvent.click(screen.getByText(/OTP Login/i));
    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'otp@example.com' } });

    client.post.mockResolvedValueOnce({ data: { otpPreview: '123456' } });
    fireEvent.click(screen.getByRole('button', { name: /send otp/i }));

    await waitFor(() => {
      expect(client.post).toHaveBeenCalledWith('/auth/request-otp', { email: 'otp@example.com' });
    });
  });
});
