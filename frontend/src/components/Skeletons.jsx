import { motion } from 'framer-motion';
import { EASING } from '../animations/variants';

export function CardSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, delay: idx * 0.04, ease: EASING }}
          className="bg-white rounded-2xl border border-slate-200 p-5"
        >
          <div className="h-4 w-24 skeleton-shimmer rounded mb-3" />
          <div className="h-8 w-16 skeleton-shimmer rounded mb-2" />
          <div className="h-3 w-32 bg-slate-100 rounded" />
        </motion.div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="bg-white rounded-2xl border border-slate-200 overflow-hidden"
    >
      <div className="h-12 bg-slate-100 border-b border-slate-200" />
      <div className="divide-y divide-slate-100">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="p-4 flex items-center justify-between gap-4">
            <div className="space-y-2 flex-1">
              <div className="h-4 w-40 skeleton-shimmer rounded" />
              <div className="h-3 w-64 bg-slate-100 rounded" />
            </div>
            <div className="h-6 w-20 skeleton-shimmer rounded-full" />
            <div className="h-6 w-24 skeleton-shimmer rounded-full" />
          </div>
        ))}
      </div>
    </motion.div>
  );
}
