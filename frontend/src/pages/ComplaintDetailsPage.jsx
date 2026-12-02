import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Cpu,
  Clock,
  MessageSquare,
} from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { SeverityBadge, StatusBadge } from '../components/Badges';
import { PotholeMap } from '../components/PotholeMap';
import { reportsAPI } from '../services/api';
import { resolveImageUrl } from '../utils/constants';
import { pageTransition, listRowVariants } from '../animations/variants';

export function ComplaintDetailsPage() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    reportsAPI
      .getReportById(id)
      .then(({ data }) => {
        if (mounted) setReport(data);
      })
      .catch((err) => {
        if (mounted) {
          setError(err.response?.data?.message || 'Complaint not found.');
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [id]);

  return (
    <DashboardLayout
      title={`Complaint ${id}`}
      subtitle="Detailed inspection, AI metrics, and resolution timeline"
    >
      <motion.div {...pageTransition} className="space-y-6">
        <Link
          to="/my-complaints"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0f2342] hover:text-[#f97316]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to My Complaints
        </Link>

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
            Loading complaint details...
          </div>
        ) : error || !report ? (
          <div className="bg-white rounded-2xl border border-red-200 p-8 text-center text-sm text-red-600">
            {error || 'Unable to load complaint.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-civic space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-extrabold text-[#0f2342] bg-[#f4f6f9] px-3 py-1 rounded-lg">
                    {report.complaintId}
                  </span>
                  <div className="flex items-center gap-2">
                    <SeverityBadge severity={report.severity} />
                    <StatusBadge status={report.status} />
                  </div>
                </div>

                <h2 className="text-xl font-extrabold text-[#0f2342]">
                  {report.roadName}
                </h2>

                <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#f97316]" />
                    {report.area}, {report.city}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#f97316]" />
                    {new Date(report.createdAt).toLocaleString('en-IN')}
                  </span>
                </div>

                {report.description && (
                  <p className="text-sm text-slate-700 bg-[#f4f6f9] rounded-xl p-4 leading-relaxed">
                    {report.description}
                  </p>
                )}

                {/* Images */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  {report.originalImageUrl && (
                    <div>
                      <p className="text-xs font-semibold text-slate-500 mb-1.5">
                        Original Photo
                      </p>
                      <img
                        src={resolveImageUrl(report.originalImageUrl)}
                        alt="Original road"
                        className="w-full h-48 object-cover rounded-xl border border-slate-200"
                      />
                    </div>
                  )}
                  {report.processedImageUrl && (
                    <div>
                      <p className="text-xs font-semibold text-slate-500 mb-1.5">
                        AI Annotated Detection
                      </p>
                      <img
                        src={resolveImageUrl(report.processedImageUrl)}
                        alt="AI processed"
                        className="w-full h-48 object-cover rounded-xl border border-slate-200"
                      />
                    </div>
                  )}
                </div>

                {/* AI Summary */}
                <div className="rounded-xl border border-slate-200 p-4 bg-slate-50/70 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <Cpu className="w-5 h-5 text-[#f97316]" />
                    <div>
                      <p className="text-xs font-bold text-[#0f2342]">
                        AI Vision Analysis
                      </p>
                      <p className="text-xs text-slate-500">
                        {report.aiDetected
                          ? `${report.potholeCount ?? 0} pothole(s) detected • ${Math.round((report.confidenceScore || 0) * 100)}% confidence`
                          : 'Submitted with manual severity assessment'}
                      </p>
                    </div>
                  </div>
                  {report.aiSeverityEstimate && (
                    <span className="text-xs font-semibold text-slate-600">
                      AI Estimate: {report.aiSeverityEstimate}
                    </span>
                  )}
                </div>
              </div>

              {/* Map */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-civic space-y-3">
                <h3 className="text-sm font-bold text-[#0f2342]">
                  GPS Location ({report.latitude}, {report.longitude})
                </h3>
                <PotholeMap
                  reports={[report]}
                  center={[report.latitude, report.longitude]}
                  zoom={15}
                  height="280px"
                  detailBasePath={null}
                />
              </div>
            </div>

            {/* Right Column: History & Remarks */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-civic space-y-4">
                <h3 className="text-base font-bold text-[#0f2342] flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#f97316]" />
                  Status History
                </h3>
                <div className="space-y-4">
                  {(report.statusHistory || []).map((entry, idx) => (
                    <motion.div
                      key={entry.id || idx}
                      custom={idx}
                      variants={listRowVariants}
                      initial="hidden"
                      animate="visible"
                      className="relative pl-5 border-l-2 border-slate-200 pb-1"
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-[#f97316] absolute -left-[6px] top-1.5" />
                      <div className="flex items-center justify-between gap-2">
                        <StatusBadge status={entry.newStatus} size="sm" />
                        <span className="text-[11px] text-slate-400">
                          {new Date(entry.changedAt).toLocaleString('en-IN')}
                        </span>
                      </div>
                      {entry.note && (
                        <p className="text-xs text-slate-600 mt-1.5">{entry.note}</p>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-civic space-y-4">
                <h3 className="text-base font-bold text-[#0f2342] flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-[#f97316]" />
                  Official Remarks
                </h3>
                {!report.remarks || report.remarks.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No municipal remarks added yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {report.remarks.map((rem, idx) => (
                      <div
                        key={rem.id || idx}
                        className="rounded-xl bg-[#f4f6f9] p-3.5 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between text-slate-500">
                          <span className="font-semibold text-[#0f2342]">
                            {rem.adminName || 'Municipal Admin'}
                          </span>
                          <span>
                            {new Date(rem.createdAt).toLocaleDateString('en-IN')}
                          </span>
                        </div>
                        <p className="text-slate-700 leading-relaxed">{rem.remark}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </DashboardLayout>
  );
}
