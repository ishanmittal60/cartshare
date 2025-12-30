import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import client from '../api/client.js';
import useAuth from '../hooks/useAuth.js';
import JoinRequestCard from '../components/JoinRequestCard.jsx';

function PostDetails() {
  const { postId } = useParams();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ itemName: '', itemLink: '', itemPrice: '', note: '' });
  const [successMessage, setSuccessMessage] = useState('');
  const isOwner = user && post && post.owner && (post.owner._id || post.owner.id) === user.id;
  const canRequest = user && !isOwner && post?.status === 'open';

  async function fetchPost() {
    try {
      const { data } = await client.get(`/posts/${postId}`);
      setPost(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load post');
    }
  }

  async function fetchRequests() {
    if (!isOwner) return;
    try {
      const { data } = await client.get(`/posts/${postId}/join-requests`);
      setRequests(data.data);
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    async function init() {
      setLoading(true);
      await fetchPost();
      setLoading(false);
    }
    init();
  }, [postId]);

  useEffect(() => {
    if (isOwner) {
      fetchRequests();
    }
  }, [isOwner]);

  async function submitJoinRequest(e) {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    try {
      await client.post(`/posts/${postId}/join-requests`, {
        itemName: form.itemName,
        itemLink: form.itemLink,
        itemPrice: Number(form.itemPrice),
        note: form.note,
      });
      setSuccessMessage('Request sent to post owner!');
      setForm({ itemName: '', itemLink: '', itemPrice: '', note: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send request');
    }
  }

  async function handleAction(nextStatus, requestId) {
    try {
      const { data } = await client.patch(`/join-requests/${requestId}`, { status: nextStatus });
      setRequests((prev) => prev.map((item) => (item._id === requestId ? data.joinRequest : item)));
      await fetchPost();
      if (data.contactInfo) {
        setSuccessMessage(
          `Contact shared! Owner: ${data.contactInfo.ownerPhone}, Requester: ${data.contactInfo.requesterPhone}`
        );
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update request');
    }
  }

  if (loading) {
    return <p className="text-slate-500">Loading post…</p>;
  }

  if (!post) {
    return <p className="text-rose-500">{error || 'Post not found'}</p>;
  }

  return (
    <section className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-400">{post.deliveryApp}</p>
            <h1 className="text-3xl font-bold text-slate-900">Need ₹{post.gapAmount}</h1>
            <p className="text-slate-500">
              Cart ₹{post.cartValue} / Min ₹{post.minCartValue} · Hostel {post.hostel}
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-4 py-1 text-sm font-semibold text-slate-500">
            {post.status.toUpperCase()}
          </span>
        </div>
        {post.contactInfo && (
          <div className="mt-4 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-700">
            Order matched! Owner {post.contactInfo.ownerPhone} ↔ Requester {post.contactInfo.requesterPhone}
          </div>
        )}
      </div>

      {canRequest && (
        <form className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm" onSubmit={submitJoinRequest}>
          <h2 className="text-xl font-semibold text-slate-900">Send join request</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <label className="text-sm text-slate-600">
              Item name
              <input
                className="mt-1 w-full rounded-2xl border border-slate-200 px-3 py-2"
                value={form.itemName}
                onChange={(e) => setForm({ ...form, itemName: e.target.value })}
                required
              />
            </label>
            <label className="text-sm text-slate-600">
              Item link
              <input
                className="mt-1 w-full rounded-2xl border border-slate-200 px-3 py-2"
                value={form.itemLink}
                onChange={(e) => setForm({ ...form, itemLink: e.target.value })}
                placeholder="https://"
              />
            </label>
            <label className="text-sm text-slate-600">
              Item price (₹)
              <input
                type="number"
                min={post.gapAmount}
                className="mt-1 w-full rounded-2xl border border-slate-200 px-3 py-2"
                value={form.itemPrice}
                onChange={(e) => setForm({ ...form, itemPrice: e.target.value })}
                required
              />
            </label>
            <label className="text-sm text-slate-600">
              Note
              <input
                className="mt-1 w-full rounded-2xl border border-slate-200 px-3 py-2"
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder="Add instructions"
              />
            </label>
          </div>
          {error && <p className="mt-2 text-sm text-rose-500">{error}</p>}
          {successMessage && <p className="mt-2 text-sm text-emerald-600">{successMessage}</p>}
          <button
            className="mt-4 w-full rounded-2xl bg-brand-600 px-4 py-2 text-base font-semibold text-white"
          >
            Send request
          </button>
        </form>
      )}

      {!user && post.status === 'open' && (
        <p className="rounded-2xl border border-dashed border-brand-200 bg-brand-50 p-4 text-sm text-brand-700">
          Login to send a join request.
        </p>
      )}

      {isOwner && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">Join requests</h2>
          <div className="mt-4 space-y-3">
            {requests.length === 0 && <p className="text-sm text-slate-500">No requests yet.</p>}
            {requests.map((request) => (
              <JoinRequestCard key={request._id} request={request} onAction={handleAction} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default PostDetails;
