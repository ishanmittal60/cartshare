import { motion } from 'framer-motion';

const cx = (...classes) => classes.filter(Boolean).join(' ');

const baseClasses =
  'inline-flex items-center justify-center rounded-pill font-semibold transition shadow-soft focus-visible:outline-none focus-visible:ring-0';

const sizeClasses = {
  sm: 'text-xs px-4 py-2',
  md: 'text-sm px-5 py-2.5',
  lg: 'text-base px-6 py-3',
};

const variants = {
  primary: 'text-white bg-gradient-to-r from-sage-400 to-lavender-300 hover:opacity-95',
  subtle: 'text-ink-600 bg-white/70 hover:bg-white shadow-card',
  ghost: 'text-ink-400 bg-transparent hover:bg-white/60',
};

function Button({ as = 'button', children, size = 'md', variant = 'primary', className, ...props }) {
  const Component = motion[as] || motion.button;

  return (
    <Component
      whileTap={{ scale: 0.97 }}
      whileHover={{ y: -1 }}
      className={cx(baseClasses, sizeClasses[size], variants[variant], className)}
      {...props}
    >
      {children}
    </Component>
  );
}

export default Button;
