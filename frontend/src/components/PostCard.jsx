import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { SparklesIcon } from '@heroicons/react/24/outline';

function PostCard({ post }) {
  const statusStyles =
    post.status === 'open'
      ? 'bg-sage-50 text-sage-400'
      : 'bg-ink-400/5 text-ink-400';

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="group rounded-[28px] border border-white/70 bg-white/80 p-6 shadow-card backdrop-blur"
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-ink-400/60">
            <SparklesIcon className="h-4 w-4 text-lavender-300" />
            {post.deliveryApp}
          </div>
          <h3 className="mt-3 text-2xl font-semibold text-ink-600">Gap ₹{post.gapAmount}</h3>
          <p className="text-sm text-ink-400">Cart ₹{post.cartValue} · Needs ₹{post.minCartValue}</p>
        </div>
        <span className={`rounded-pill px-4 py-1 text-xs font-semibold ${statusStyles}`}>
          {post.status}
        </span>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-ink-400">
        <span className="rounded-pill bg-mist-200/60 px-3 py-1">Hostel {post.hostel}</span>
        <span className="rounded-pill bg-canvas/60 px-3 py-1">{post.owner?.name}</span>
      </div>
      <Link
        to={`/posts/${post._id}`}
        className="mt-6 inline-flex items-center text-sm font-semibold text-tide-400"
      >
        View details →
      </Link>
    </motion.article>
  );
}

export default PostCard;
