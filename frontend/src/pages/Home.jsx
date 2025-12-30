import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { HeartIcon, BellAlertIcon } from '@heroicons/react/24/outline';
import client from '../api/client.js';
import PostCard from '../components/PostCard.jsx';
import FilterBar from '../components/FilterBar.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';

const heroStats = [
  { label: 'Carts rescued today', value: '42' },
  { label: 'Avg. gap saved', value: '₹68' },
  { label: 'Trusted buddies', value: '310+' },
];

function Home() {
  const [posts, setPosts] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ hostel: '', app: '', minGap: '', maxGap: '' });
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    async function fetchPosts() {
      setLoading(true);
      setError(null);
      try {
        const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''));
        const { data } = await client.get('/posts', { params });
        if (isMounted) {
          setPosts(data.data);
          setMeta(data.meta);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || 'We could not load gentle carts.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchPosts();
    return () => {
      isMounted = false;
    };
  }, [filters]);

  const heroGradient = useMemo(
    () => ({
      background: 'radial-gradient(circle at top, rgba(167,210,236,0.6), rgba(247,243,237,0.4))',
    }),
    []
  );

  return (
    <section className="space-y-10 pb-16">
      <Card className="relative overflow-hidden" inset>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          style={heroGradient}
          className="rounded-[26px] p-8"
        >
          <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl space-y-4">
              <p className="inline-flex items-center gap-2 rounded-pill bg-white/70 px-4 py-1 text-xs font-semibold text-tide-500">
                <HeartIcon className="h-4 w-4" /> Gentle savings for hostel buddies
              </p>
              <h1 className="text-4xl font-semibold text-ink-600">
                A safe nook to share small-cart gaps and feel supported.
              </h1>
              <p className="text-base text-ink-400">
                CartShare pairs you with nearby students looking to complete orders. Everything feels calm, transparent,
                and respectful so you can focus on your studies.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button as="a" href="/create-post" size="lg">
                  Offer my cart
                </Button>
                <Button as="a" href="/login" variant="subtle" size="lg">
                  Sign in quietly
                </Button>
              </div>
            </div>
            <motion.ul className="flex w-full flex-col gap-3 md:max-w-xs">
              {heroStats.map((stat) => (
                <li
                  key={stat.label}
                  className="rounded-[20px] border border-white/80 bg-white/80 px-6 py-4 text-ink-400 shadow-soft"
                >
                  <p className="text-xs uppercase tracking-[0.25em] text-ink-400/60">{stat.label}</p>
                  <p className="mt-1 text-2xl font-semibold text-ink-600">{stat.value}</p>
                </li>
              ))}
            </motion.ul>
          </div>
        </motion.div>
      </Card>

      <FilterBar filters={filters} onChange={setFilters} />

      <div className="space-y-3">
        {loading && <p className="text-ink-400">Softly gathering matches…</p>}
        {error && <p className="text-rose-400">{error}</p>}
        {!loading && !error && posts.length === 0 && (
          <div className="rounded-[28px] border border-dashed border-tide-100 bg-white/70 p-8 text-center text-ink-400">
            <BellAlertIcon className="mx-auto h-10 w-10 text-tide-200" />
            <p className="mt-3 font-medium">No gentle gaps match yet. Refresh soon or adjust filters.</p>
          </div>
        )}
        {!loading && !error && meta && (
          <p className="text-xs uppercase tracking-widest text-ink-300">{meta.total} gentle posts</p>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {posts.map((post) => (
          <PostCard key={post._id} post={post} />
        ))}
      </div>
    </section>
  );
}

export default Home;
