import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Camera,
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  MapPin,
} from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { SeverityBadge, StatusBadge } from '../components/Badges';
import { CardSkeleton, TableSkeleton } from '../components/Skeletons';
import { reportsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCountUp } from '../hooks/useCountUp';
import {
  staggerContainer,
  staggerItem,
  pageTransition,
  cardHover,
  listRowVariants,
  scaleIn,
} from '../animations/variants';

function MetricCard({ label, value, icon: Icon, accent = 'text-[#f97316]' }) {
  const animated = useCountUp(value);
  return (
    <motion.div
      variants={staggerItem}
      whileHover={cardHover}
      className="bg-white rounded-2xl border border-slate-200 p-5 shadow-civic hover:shadow-civic-lg transition-shadow"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {label}
        </span>
        <div className="w-9 h-9 rounded-xl bg-[#f4f6f9] flex items-center justify-center">
          <Icon className={`w-5 h-5 ${accent}`} />
        </div>
      </div>
      <p className="text-3xl font-extrabold text-[#0f2342] mt-3">{animated}</p>
    </motion.div>
  );
}

export function CitizenDashboardPage() {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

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

  const total = reports.length;
  const pending = reports.filter((r) => r.status === 'PENDING').length;
  const inProgress = reports.filter((r) => r.status === 'IN_PROGRESS').length;
  const resolved = reports.filter((r) => r.status === 'RESOLVED').length;

  return (
    <DashboardLayout
      title={`Welcome, ${user?.fullName || 'Citizen'}`}
      subtitle="Track your road damage reports and help keep Kalaburagi safe"
    >
      <motion.div {...pageTransition} className="space-y-6">
        {/* Quick CTA Banner */}
        <div className="rounded-2xl bg-[#0f2342] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-civic-lg">
          <div>
            <h2 className="text-lg sm:text-xl font-bold">
              Spotted a pothole in Kalaburagi?
            </h2>
            <p className="text-sm text-slate-300 mt-1">
              Use live camera or gallery upload for instant YOLO AI severity detection.
            </p>
          </div>
          <Link
            to="/report"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white font-semibold text-sm shrink-0 transition-colors"
          >
            <Camera className="w-4 h-4" />
            Report a Pothole
          </Link>
        </div>

        {/* Metrics */}
        {loading ? (
          <CardSkeleton count={4} />
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            <MetricCard label="My Total Reports" value={total} icon={FileText} />
            <MetricCard
              label="Pending Review"
              value={pending}
              icon={Clock}
              accent="text-slate-600"
            />
            <MetricCard
              label="In Progress"
              value={inProgress}
              icon={AlertTriangle}
              accent="text-[#f97316]"
            />
            <MetricCard
              label="Resolved"
              value={resolved}
              icon={CheckCircle2}
              accent="text-emerald-600"
            />
          </motion.div>
        )}

        {/* Recent Complaints */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#0f2342]">Recent Submissions</h3>
            <Link
              to="/my-complaints"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#f97316] hover:underline"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <TableSkeleton rows={4} />
          ) : reports.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
              <MapPin className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-semibold text-[#0f2342]">
                No complaints submitted yet
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Submit your first pothole report to start tracking municipal repairs.
              </p>
              <Link
                to="/report"
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#f97316] text-white text-xs font-semibold"
              >
                <Camera className="w-4 h-4" />
                Submit First Report
              </Link>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-civic">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#f4f6f9] border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-5 py-3.5">Complaint ID</th>
                      <th className="px-5 py-3.5">Road &amp; Area</th>
                      <th className="px-5 py-3.5">Severity</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5">Submitted</th>
                      <th className="px-5 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {reports.slice(0, 5).map((r, idx) => (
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
                        <td className="px-5 py-3.5">
                          <SeverityBadge severity={r.severity} size="sm" />
                        </td>
                        <td className="px-5 py-3.5">
                          <StatusBadge status={r.status} size="sm" />
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-500">
                          {new Date(r.createdAt).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <Link
                            to={`/complaints/${r.complaintId}`}
                            className="text-xs font-semibold text-[#f97316] hover:underline"
                          >
                            Details &rarr;
                          </Link>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </DashboardLayout>
  );
}
