import { motion, AnimatePresence } from 'framer-motion';
import Button from './Button.jsx';

function Modal({ open, title, children, onClose, primaryAction }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-400/40 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.35 }}
            className="w-full max-w-lg rounded-[24px] border border-white/70 bg-mist-100/95 p-8 shadow-card"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-ink-600">{title}</h3>
              <button
                className="rounded-pill border border-transparent px-3 py-1 text-sm text-ink-400 hover:border-ink-400/40"
                onClick={onClose}
              >
                Close
              </button>
            </div>
            <div className="mt-4 text-sm text-ink-400">{children}</div>
            {primaryAction && (
              <div className="mt-6 flex justify-end">
                <Button size="sm" onClick={primaryAction.onClick}>
                  {primaryAction.label}
                </Button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default Modal;
