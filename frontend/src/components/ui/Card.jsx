import { motion } from 'framer-motion';

function Card({ children, className = '', inset = false, ...props }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className={`rounded-[1.5rem] border border-white/60 bg-white/80 shadow-soft backdrop-blur ${
        inset ? 'p-6' : 'p-8'
      } ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export default Card;
