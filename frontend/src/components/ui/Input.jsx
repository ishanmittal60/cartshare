import { forwardRef } from 'react';

const Input = forwardRef(function Input({ label, hint, className = '', ...props }, ref) {
  return (
    <label className={`text-sm font-medium text-ink-400 ${className}`}>
      {label && <span className="mb-2 block text-xs uppercase tracking-[0.25em] text-ink-400/70">{label}</span>}
      <input
        ref={ref}
        className="w-full rounded-[18px] border border-white/80 bg-white/70 px-4 py-3 text-sm text-ink-600 shadow-inner shadow-white/30 transition focus:border-sage-200 focus:bg-white focus:shadow-none focus:outline-none focus-visible:ring-0"
        {...props}
      />
      {hint && <span className="mt-2 block text-xs text-ink-400/70">{hint}</span>}
    </label>
  );
});

export default Input;
