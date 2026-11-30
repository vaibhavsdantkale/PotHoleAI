import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Filter, MapPin, RefreshCw } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { PotholeMap } from '../components/PotholeMap';
import { reportsAPI } from '../services/api';
import { pageTransition } from '../animations/variants';
import { useAuth } from '../context/AuthContext';

export function InteractiveMapPage() {
  const [reports, setReports] = useState([]);
  const [severity, setSeverity] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const { isAdmin } = useAuth();

  const fetchReports = async () => {
    setLoading(true);
    try {
      const params = {};
      if (severity) params.severity = severity;
      if (status) params.status = status;
      const { data } = await reportsAPI.getPublicReports(params);
      setReports(Array.isArray(data) ? data : []);
    } catch {
      setReports([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [severity, status]);

  return (
    <motion.div
      {...pageTransition}
      className="min-h-screen flex flex-col bg-[#f4f6f9]"
    >
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-civic">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#f97316]">
              <MapPin className="w-4 h-4" />
              Kalaburagi Live Road Monitor
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#0f2342] mt-1">
              Interactive Pothole Map
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <Filter className="w-4 h-4" />
              Filters:
            </div>
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#f97316]/30"
            >
              <option value="">All Severities</option>
              <option value="HIGH">High Severity</option>
              <option value="MEDIUM">Medium Severity</option>
              <option value="LOW">Low Severity</option>
            </select>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#f97316]/30"
            >
              <option value="">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="RESOLVED">Resolved</option>
            </select>

            <button
              onClick={fetchReports}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0f2342] text-white text-sm font-medium hover:bg-[#1e3a5f] transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-1 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="w-3 h-3 rounded-full bg-red-600" /> High Severity
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="w-3 h-3 rounded-full bg-amber-500" /> Medium Severity
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="w-3 h-3 rounded-full bg-emerald-600" /> Low Severity
            </span>
          </div>
          <span className="font-semibold text-[#0f2342]">
            Showing {reports.length} reported location{reports.length === 1 ? '' : 's'}
          </span>
        </div>

        <PotholeMap
          reports={reports}
          height="580px"
          detailBasePath={isAdmin ? '/admin/reports' : '/complaints'}
        />
      </div>

      <Footer />
    </motion.div>
  );
}
