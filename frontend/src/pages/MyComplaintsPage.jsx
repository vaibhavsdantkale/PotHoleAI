import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, FileText, MapPin } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { SeverityBadge, StatusBadge } from '../components/Badges';
import { TableSkeleton } from '../components/Skeletons';
import { reportsAPI } from '../services/api';
import {
  pageTransition,
  staggerContainer,
  staggerItem,
  cardHover,
} from '../animations/variants';

export function MyComplaintsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    let mounted = true;
    reportsAPI
      .getMyReports()
      .then(({ data }) => {
        if (mounted) setReports(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (mounted) setReports([]);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = reports.filter((r) => {
    const matchesStatus = !statusFilter || r.status === statusFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      r.complaintId?.toLowerCase().includes(q) ||
      r.roadName?.toLowerCase().includes(q) ||
      r.area?.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <DashboardLayout
      title="My Complaints"
      subtitle="View all pothole complaints you have submitted"
    >
      <motion.div {...pageTransition} className="space-y-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between shadow-civic">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by Complaint ID, road, or area..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#f97316]/30"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#f97316]/30"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </div>

        {loading ? (
          <TableSkeleton rows={6} />
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-[#0f2342]">
              No matching complaints found
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Try adjusting your search or submit a new pothole report.
            </p>
          </div>
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {filtered.map((item) => (
              <motion.div
                key={item.complaintId}
                variants={staggerItem}
                whileHover={cardHover}
              >
                <Link
                  to={`/complaints/${item.complaintId}`}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-civic hover:border-[#f97316] hover:shadow-civic-lg transition-all block"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-extrabold text-[#0f2342] bg-[#f4f6f9] px-2.5 py-1 rounded-lg">
                      {item.complaintId}
                    </span>
                    <div className="flex items-center gap-2">
                      <SeverityBadge severity={item.severity} size="sm" />
                      <StatusBadge status={item.status} size="sm" />
                    </div>
                  </div>
                  <h3 className="text-base font-bold text-[#0f2342] truncate">
                    {item.roadName}
                  </h3>
                  <p className="text-xs text-slate-500 inline-flex items-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-[#f97316]" />
                    {item.area}, {item.city || 'Kalaburagi'}
                  </p>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span>
                      Submitted{' '}
                      {new Date(item.createdAt).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                    <span className="font-semibold text-[#f97316]">
                      Track Status &rarr;
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </motion.div>
    </DashboardLayout>
  );
}
