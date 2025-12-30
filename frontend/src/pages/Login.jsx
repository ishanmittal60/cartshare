import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import client from '../api/client.js';
import useAuth from '../hooks/useAuth.js';

function Login() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    hostel: '',
    password: '',
    otp: '',
  });
  const [requestingOtp, setRequestingOtp] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const handleChange = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const redirectTo = location.state?.from?.pathname || '/';

  async function loginUser(endpoint, payload) {
    const { data } = await client.post(endpoint, payload);
    login(data.token, data.user);
    navigate(redirectTo, { replace: true });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      if (mode === 'signup') {
        await loginUser('/auth/signup', form);
      } else if (mode === 'login') {
        await loginUser('/auth/login', { email: form.email, password: form.password });
      } else {
        await loginUser('/auth/login-otp', { email: form.email, otp: form.otp });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    }
  }

  async function handleRequestOtp() {
    setRequestingOtp(true);
    setMessage('');
    setError('');
    try {
      const { data } = await client.post('/auth/request-otp', { email: form.email });
      setMessage(data.otpPreview ? `OTP (dev only): ${data.otpPreview}` : 'OTP sent to email');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to request OTP');
    } finally {
      setRequestingOtp(false);
    }
  }

  return (
    <section className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">
      <div className="flex flex-wrap gap-3">
        {['login', 'signup', 'otp'].map((entry) => (
          <button
            key={entry}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              mode === entry ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'
            }`}
            onClick={() => setMode(entry)}
          >
            {entry === 'login' && 'Password Login'}
            {entry === 'signup' && 'Create Account'}
            {entry === 'otp' && 'OTP Login'}
          </button>
        ))}
      </div>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        {mode === 'signup' && (
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm text-slate-600">
              Name
              <input
                className="mt-1 w-full rounded-2xl border border-slate-200 px-3 py-2"
                value={form.name}
                onChange={(e) => handleChange('name', e.target.value)}
                required
              />
            </label>
            <label className="text-sm text-slate-600">
              Hostel / Block
              <input
                className="mt-1 w-full rounded-2xl border border-slate-200 px-3 py-2"
                value={form.hostel}
                onChange={(e) => handleChange('hostel', e.target.value)}
                placeholder="Jasmine A"
              />
            </label>
            <label className="text-sm text-slate-600">
              Phone
              <input
                className="mt-1 w-full rounded-2xl border border-slate-200 px-3 py-2"
                value={form.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                required
              />
            </label>
          </div>
        )}

        <label className="text-sm text-slate-600">
          Email
          <input
            type="email"
            className="mt-1 w-full rounded-2xl border border-slate-200 px-3 py-2"
            value={form.email}
            onChange={(e) => handleChange('email', e.target.value)}
            required
          />
        </label>

        {(mode === 'login' || mode === 'signup') && (
          <label className="text-sm text-slate-600">
            Password
            <input
              type="password"
              className="mt-1 w-full rounded-2xl border border-slate-200 px-3 py-2"
              value={form.password}
              onChange={(e) => handleChange('password', e.target.value)}
              required
            />
          </label>
        )}

        {mode === 'otp' && (
          <div className="space-y-3">
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleRequestOtp}
                disabled={requestingOtp || !form.email}
                className="rounded-2xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {requestingOtp ? 'Sending…' : 'Send OTP'}
              </button>
              {message && <span className="text-xs text-slate-500">{message}</span>}
            </div>
            <label className="text-sm text-slate-600">
              Enter OTP
              <input
                className="mt-1 w-full rounded-2xl border border-slate-200 px-3 py-2"
                value={form.otp}
                onChange={(e) => handleChange('otp', e.target.value)}
                required
              />
            </label>
          </div>
        )}

        {error && <p className="text-sm text-rose-500">{error}</p>}

        <button
          type="submit"
          className="w-full rounded-2xl bg-brand-600 px-4 py-2 text-base font-semibold text-white"
        >
          {mode === 'signup' ? 'Create account' : 'Continue'}
        </button>
      </form>
    </section>
  );
}

export default Login;
