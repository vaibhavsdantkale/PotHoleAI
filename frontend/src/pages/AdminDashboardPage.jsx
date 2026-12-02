import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  FileText,
  Clock,
  Wrench,
  CheckCircle2,
  AlertOctagon,
  TrendingUp,
  ArrowRight,
} from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { CardSkeleton } from '../components/Skeletons';
import { SeverityBadge, StatusBadge } from '../components/Badges';
import { adminAPI } from '../services/api';
import { useCountUp } from '../hooks/useCountUp';
import {
  staggerContainer,
  staggerItem,
  pageTransition,
  fadeInUp,
  cardHover,
  listRowVariants,
  EASING,
} from '../animations/variants';

const PIE_COLORS = {
  HIGH: '#dc2626',
  MEDIUM: '#f59e0b',
  LOW: '#16a34a',
};

function AdminStatCard({ label, value, suffix = '', icon: Icon, color = 'text-[#f97316]' }) {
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
        <Icon className={`w-5 h-5 ${color}`} />
      </div>
      <p className="text-2xl sm:text-3xl font-extrabold text-[#0f2342] mt-2">
        {animated}
        {suffix}
      </p>
    </motion.div>
  );
}

export function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [recentReports, setRecentReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      adminAPI.getDashboardStats(),
      adminAPI.getAnalytics(),
      adminAPI.getAllReports({ limit: 5 }),
    ])
      .then(([statsRes, analyticsRes, reportsRes]) => {
        if (!mounted) return;
        setStats(statsRes.data);
        setAnalytics(analyticsRes.data);
        setRecentReports(Array.isArray(reportsRes.data) ? reportsRes.data.slice(0, 5) : []);
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const severityData = (analytics?.severityDistribution || []).map((item) => ({
    name: item.severity,
    value: item.count,
  }));

  return (
    <DashboardLayout
      title="Municipal Admin Dashboard"
      subtitle="Kalaburagi Road Infrastructure Analytics & Grievance Control"
    >
      <motion.div {...pageTransition} className="space-y-6">
        {loading || !stats ? (
          <CardSkeleton count={6} />
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4"
          >
            <AdminStatCard
              label="Total"
              value={stats.totalComplaints}
              icon={FileText}
              color="text-[#0f2342]"
            />
            <AdminStatCard
              label="Pending"
              value={stats.pendingComplaints}
              icon={Clock}
              color="text-slate-600"
            />
            <AdminStatCard
              label="In Progress"
              value={stats.inProgressComplaints}
              icon={Wrench}
              color="text-[#f97316]"
            />
            <AdminStatCard
              label="Resolved"
              value={stats.resolvedComplaints}
              icon={CheckCircle2}
              color="text-emerald-600"
            />
            <AdminStatCard
              label="High Severity"
              value={stats.highSeverityComplaints}
              icon={AlertOctagon}
              color="text-red-600"
            />
            <AdminStatCard
              label="Resolution %"
              value={Math.round(stats.resolutionPercentage || 0)}
              suffix="%"
              icon={TrendingUp}
              color="text-emerald-600"
            />
          </motion.div>
        )}

        {/* Charts Grid */}
        {analytics && (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Monthly Trends */}
            <motion.div
              variants={staggerItem}
              className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 shadow-civic"
            >
              <h3 className="text-sm font-bold text-[#0f2342] mb-4">
                Monthly Complaint &amp; Resolution Trends
              </h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analytics.monthlyTrends || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="total"
                      name="Reported"
                      stroke="#0f2342"
                      fill="#0f2342"
                      fillOpacity={0.14}
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="resolved"
                      name="Resolved"
                      stroke="#f97316"
                      fill="#f97316"
                      fillOpacity={0.2}
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Severity Distribution */}
            <motion.div
              variants={staggerItem}
              className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-civic"
            >
              <h3 className="text-sm font-bold text-[#0f2342] mb-4">
                Severity Distribution
              </h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={severityData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={84}
                      paddingAngle={4}
                    >
                      {severityData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={PIE_COLORS[entry.name] || '#64748b'}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Area-wise Reports */}
            <motion.div
              variants={staggerItem}
              className="lg:col-span-12 bg-white rounded-2xl border border-slate-200 p-5 shadow-civic"
            >
              <h3 className="text-sm font-bold text-[#0f2342] mb-4">
                Area-Wise Reports in Kalaburagi
              </h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.areaReports || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="area" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar
                      dataKey="count"
                      name="Reports"
                      fill="#0f2342"
                      radius={[8, 8, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Recent Queue */}
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
          className="bg-white rounded-2xl border border-slate-200 p-5 shadow-civic space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#0f2342]">
              Latest Citizen Reports
            </h3>
            <Link
              to="/admin/reports"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#f97316] hover:underline"
            >
              Manage All Reports <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#f4f6f9] text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Road &amp; Area</th>
                  <th className="px-4 py-3">Severity</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentReports.map((r, idx) => (
                  <motion.tr
                    key={r.complaintId}
                    custom={idx}
                    variants={listRowVariants}
                    initial="hidden"
                    animate="visible"
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-4 py-3 font-bold text-[#0f2342]">
                      {r.complaintId}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#0f2342]">{r.roadName}</p>
                      <p className="text-xs text-slate-500">{r.area}</p>
                    </td>
                    <td className="px-4 py-3">
                      <SeverityBadge severity={r.severity} size="sm" />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={r.status} size="sm" />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to={`/admin/reports/${r.complaintId}`}
                        className="text-xs font-semibold text-[#f97316] hover:underline"
                      >
                        Inspect &rarr;
                      </Link>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </motion.div>
    </DashboardLayout>
  );
}
