import { useEffect, useState } from 'react';
import client from '../api/client.js';

function Dashboard() {
  const [myPosts, setMyPosts] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError('');
      try {
        const [postsRes, requestsRes] = await Promise.all([
          client.get('/posts/me'),
          client.get('/join-requests/me'),
        ]);
        setMyPosts(postsRes.data.data);
        setMyRequests(requestsRes.data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) {
    return <p className="text-slate-500">Loading your activity…</p>;
  }

  if (error) {
    return <p className="text-rose-500">{error}</p>;
  }

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Your dashboard</h1>
        <p className="text-sm text-slate-500">Track your posts and join requests.</p>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">My posts</h2>
        <div className="mt-4 space-y-3">
          {myPosts.length === 0 && <p className="text-sm text-slate-500">No posts yet.</p>}
          {myPosts.map((post) => (
            <div key={post._id} className="rounded-2xl border border-slate-100 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-800">Gap ₹{post.gapAmount}</p>
                  <p className="text-xs text-slate-500">{post.deliveryApp} · {post.hostel}</p>
                </div>
                <span className="text-xs font-semibold uppercase text-slate-400">{post.status}</span>
              </div>
              {post.acceptedRequest && (
                <p className="mt-2 text-xs text-emerald-600">
                  Matched with {post.acceptedRequest.requester.name} · {post.acceptedRequest.requester.phone}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">My join requests</h2>
        <div className="mt-4 space-y-3">
          {myRequests.length === 0 && <p className="text-sm text-slate-500">No join requests yet.</p>}
          {myRequests.map((request) => (
            <div key={request._id} className="rounded-2xl border border-slate-100 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-800">{request.itemName}</p>
                  <p className="text-xs text-slate-500">₹{request.itemPrice} · {request.post.deliveryApp}</p>
                </div>
                <span className="text-xs font-semibold uppercase text-slate-400">{request.status}</span>
              </div>
              {request.post.status === 'closed' && request.status === 'accepted' && (
                <p className="mt-2 text-xs text-emerald-600">
                  Contact owner {request.post.owner.name} ({request.post.owner.hostel}) to coordinate.
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Dashboard;
