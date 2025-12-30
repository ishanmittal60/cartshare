import { Link, NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Button from './ui/Button.jsx';
import useAuth from '../hooks/useAuth.js';

const linkStyles = ({ isActive }) =>
  `text-sm font-medium tracking-wide transition ${
    isActive ? 'text-tide-500' : 'text-ink-400 hover:text-tide-400'
  }`;

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="sticky top-0 z-30 border-b border-white/60 bg-gradient-to-r from-mist-100/90 via-white/90 to-canvas/80 backdrop-blur-xl"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link to="/" className="text-2xl font-semibold text-tide-500">
          CartShare
        </Link>
        <nav className="flex items-center gap-6">
          <NavLink to="/" className={linkStyles}>
            Home
          </NavLink>
          <NavLink to="/create-post" className={linkStyles}>
            Create Post
          </NavLink>
          {user && (
            <NavLink to="/dashboard" className={linkStyles}>
              Dashboard
            </NavLink>
          )}
        </nav>
        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3 rounded-pill border border-white/60 bg-white/70 px-4 py-2 text-sm text-ink-400 shadow-inner">
              <span className="font-semibold text-ink-600">Hi, {user.name.split(' ')[0]}</span>
              <button
                className="text-xs font-medium text-ink-400 underline decoration-dotted"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
              >
                Log out
              </button>
            </div>
          ) : (
            <Button as="a" href="/login" size="sm">
              Join CartShare
            </Button>
          )}
        </div>
      </div>
    </motion.header>
  );
}

export default Navbar;
