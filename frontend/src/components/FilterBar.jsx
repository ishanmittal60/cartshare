import { motion } from 'framer-motion';
import Input from './ui/Input.jsx';
import Button from './ui/Button.jsx';

const apps = ['Blinkit', 'Zepto', 'Instamart', 'Swiggy', 'Other'];

function FilterBar({ filters, onChange }) {
  const clearFilters = () => onChange({ hostel: '', app: '', minGap: '', maxGap: '' });

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="rounded-[26px] border border-white/80 bg-white/70 p-6 shadow-soft backdrop-blur"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-ink-400">Filter gentle matches</p>
          <p className="text-xs text-ink-400/70">Narrow by hostel, app, or a comfort-level budget.</p>
        </div>
        <Button variant="ghost" size="sm" onClick={clearFilters}>
          Reset
        </Button>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-4">
        <Input
          label="Hostel"
          placeholder="Any"
          value={filters.hostel}
          onChange={(e) => onChange({ ...filters, hostel: e.target.value })}
        />
        <label className="text-sm font-medium text-ink-400">
          <span className="mb-2 block text-xs uppercase tracking-[0.25em] text-ink-400/70">Delivery app</span>
          <select
            value={filters.app}
            onChange={(e) => onChange({ ...filters, app: e.target.value })}
            className="w-full rounded-[18px] border border-white/80 bg-white/80 px-4 py-3 text-sm text-ink-600 shadow-inner focus:border-sage-200 focus:bg-white focus:outline-none"
          >
            <option value="">Any</option>
            {apps.map((app) => (
              <option key={app} value={app}>
                {app}
              </option>
            ))}
          </select>
        </label>
        <Input
          label="Min gap (₹)"
          type="number"
          min="0"
          value={filters.minGap}
          onChange={(e) => onChange({ ...filters, minGap: e.target.value })}
        />
        <Input
          label="Max gap (₹)"
          type="number"
          min="0"
          value={filters.maxGap}
          onChange={(e) => onChange({ ...filters, maxGap: e.target.value })}
        />
      </div>
    </motion.div>
  );
}

export default FilterBar;
