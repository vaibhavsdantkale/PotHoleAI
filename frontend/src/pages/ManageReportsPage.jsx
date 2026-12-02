import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Filter } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { SeverityBadge, StatusBadge } from '../components/Badges';
import { TableSkeleton } from '../components/Skeletons';
import { adminAPI } from '../services/api';
import { ACTIVE_CITY } from '../utils/constants';
import { pageTransition, listRowVariants } from '../animations/variants';

export function ManageReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchId, setSearchId] = useState('');
  const [severity, setSeverity] = useState('');
  const [status, setStatus] = useState('');
  const [area, setArea] = useState('');

  const loadReports = async () => {
    setLoading(true);
    try {
      const params = {};
      if (searchId.trim()) params.complaintId = searchId.trim();
      if (severity) params.severity = severity;
      if (status) params.status = status;
      if (area) params.area = area;
      const { data } = await adminAPI.getAllReports(params);
      setReports(Array.isArray(data) ? data : []);
    } catch {
      setReports([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [severity, status, area]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadReports();
  };

  return (
    <DashboardLayout
      title="Manage Pothole Reports"
      subtitle="Search, filter, and assign status updates across Kalaburagi"
    >
      <motion.div {...pageTransition} className="space-y-5">
        <form
          onSubmit={handleSearchSubmit}
          className="bg-white rounded-2xl border border-slate-200 p-4 shadow-civic grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
        >
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              placeholder="Search Complaint ID (e.g. KLB-2026-...)"
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#f97316]/30"
            />
          </div>

          <select
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
          >
            <option value="">All Severities</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
          </select>

          <select
            value={area}
            onChange={(e) => setArea(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
          >
            <option value="">All Kalaburagi Areas</option>
            {ACTIVE_CITY.areas.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </form>

        <div className="flex items-center justify-between text-xs text-slate-500 px-1">
          <span className="inline-flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5" />
            Showing {reports.length} report{reports.length === 1 ? '' : 's'}
          </span>
          <button
            type="button"
            onClick={() => {
              setSearchId('');
              setSeverity('');
              setStatus('');
              setArea('');
            }}
            className="font-semibold text-[#f97316] hover:underline"
          >
            Reset Filters
          </button>
        </div>

        {loading ? (
          <TableSkeleton rows={6} />
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-civic">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#f4f6f9] border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Complaint ID</th>
                    <th className="px-5 py-3.5">Location</th>
                    <th className="px-5 py-3.5">Citizen</th>
                    <th className="px-5 py-3.5">Severity</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Date</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reports.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-5 py-10 text-center text-sm text-slate-500"
                      >
                        No reports match the selected filters.
                      </td>
                    </tr>
                  ) : (
                    reports.map((r, idx) => (
                      <motion.tr
                        key={r.complaintId}
                        custom={idx}
                        variants={listRowVariants}
                        initial="hidden"
                        animate="visible"
                        className="hover:bg-slate-50/70 transition-colors"
                      >
                        <td className="px-5 py-3.5 font-bold text-[#0f2342]">
                          {r.complaintId}
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-[#0f2342]">{r.roadName}</p>
                          <p className="text-xs text-slate-500">{r.area}</p>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-600">
                          {r.reporterName || 'Citizen'}
                        </td>
                        <td className="px-5 py-3.5">
                          <SeverityBadge severity={r.severity} size="sm" />
                        </td>
                        <td className="px-5 py-3.5">
                          <StatusBadge status={r.status} size="sm" />
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-500">
                          {new Date(r.createdAt).toLocaleDateString('en-IN')}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <Link
                            to={`/admin/reports/${r.complaintId}`}
                            className="inline-flex px-3 py-1.5 rounded-lg bg-[#0f2342] text-white text-xs font-semibold hover:bg-[#1e3a5f] transition-colors"
                          >
                            Review
                          </Link>
                        </td>
                      </motion.tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </motion.div>
    </DashboardLayout>
  );
}
