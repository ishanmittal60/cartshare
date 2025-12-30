import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client.js';

function CreatePost() {
  const [form, setForm] = useState({
    cartValue: '',
    minCartValue: '',
    deliveryApp: 'Blinkit',
    hostel: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const gap = Math.max(Number(form.minCartValue || 0) - Number(form.cartValue || 0), 0);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await client.post('/posts', form);
      navigate(`/posts/${data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">
      <h2 className="text-2xl font-bold text-slate-900">Create Cart Gap Post</h2>
      <p className="mt-1 text-sm text-slate-500">Share your small-cart gap with hostelmates.</p>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="text-sm text-slate-600">
            Current cart value (₹)
            <input
              type="number"
              min="0"
              className="mt-1 w-full rounded-2xl border border-slate-200 px-3 py-2"
              value={form.cartValue}
              onChange={(e) => setForm({ ...form, cartValue: e.target.value })}
              required
            />
          </label>
          <label className="text-sm text-slate-600">
            Minimum required value (₹)
            <input
              type="number"
              min="0"
              className="mt-1 w-full rounded-2xl border border-slate-200 px-3 py-2"
              value={form.minCartValue}
              onChange={(e) => setForm({ ...form, minCartValue: e.target.value })}
              required
            />
          </label>
        </div>

        <p className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
          Gap you need to cover: <span className="font-semibold text-brand-600">₹{gap}</span>
        </p>

        <label className="text-sm text-slate-600">
          Delivery app
          <select
            className="mt-1 w-full rounded-2xl border border-slate-200 px-3 py-2"
            value={form.deliveryApp}
            onChange={(e) => setForm({ ...form, deliveryApp: e.target.value })}
          >
            {['Blinkit', 'Zepto', 'Instamart', 'Swiggy', 'Other'].map((app) => (
              <option key={app} value={app}>
                {app}
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm text-slate-600">
          Hostel / Block (optional)
          <input
            className="mt-1 w-full rounded-2xl border border-slate-200 px-3 py-2"
            value={form.hostel}
            onChange={(e) => setForm({ ...form, hostel: e.target.value })}
            placeholder="A Block"
          />
        </label>

        {error && <p className="text-sm text-rose-500">{error}</p>}

        <button
          className="w-full rounded-2xl bg-brand-600 px-4 py-2 text-base font-semibold text-white disabled:opacity-50"
          disabled={loading}
        >
          {loading ? 'Publishing…' : 'Publish Post'}
        </button>
      </form>
    </section>
  );
}

export default CreatePost;
