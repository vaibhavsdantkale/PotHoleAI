import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  User,
  Send,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { SeverityBadge, StatusBadge } from '../components/Badges';
import { PotholeMap } from '../components/PotholeMap';
import { adminAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import { resolveImageUrl } from '../utils/constants';
import { pageTransition, listRowVariants } from '../animations/variants';

export function AdminReportDetailsPage() {
  const { id } = useParams();
  const { addToast } = useToast();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newStatus, setNewStatus] = useState('PENDING');
  const [statusNote, setStatusNote] = useState('');
  const [remarkText, setRemarkText] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [addingRemark, setAddingRemark] = useState(false);

  const fetchReport = async () => {
    try {
      const { data } = await adminAPI.getReportById(id);
      setReport(data);
      setNewStatus(data.status);
    } catch {
      setReport(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setUpdatingStatus(true);
    try {
      const { data } = await adminAPI.updateReportStatus(id, {
        status: newStatus,
        note: statusNote.trim(),
      });
      setReport(data);
      setStatusNote('');
      addToast(`Status updated to ${newStatus.replace('_', ' ')}`, 'success');
    } catch (err) {
      addToast(
        err.response?.data?.message || 'Failed to update status.',
        'error'
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleAddRemark = async (e) => {
    e.preventDefault();
    if (!remarkText.trim()) return;
    setAddingRemark(true);
    try {
      const { data } = await adminAPI.addRemark(id, {
        remark: remarkText.trim(),
      });
      setReport(data);
      setRemarkText('');
      addToast('Administrative remark added.', 'success');
    } catch (err) {
      addToast(
        err.response?.data?.message || 'Failed to add remark.',
        'error'
      );
    } finally {
      setAddingRemark(false);
    }
  };

  return (
    <DashboardLayout
      title={`Admin Review — ${id}`}
      subtitle="Update repair status and record municipal engineering remarks"
    >
      <motion.div {...pageTransition} className="space-y-6">
        <Link
          to="/admin/reports"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0f2342] hover:text-[#f97316]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Manage Reports
        </Link>

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
            Loading report...
          </div>
        ) : !report ? (
          <div className="bg-white rounded-2xl border border-red-200 p-8 text-center text-sm text-red-600">
            Report not found.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Evidence & Map */}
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
                    <User className="w-4 h-4 text-[#f97316]" />
                    {report.reporterName} ({report.reporterEmail})
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#f97316]" />
                    {new Date(report.createdAt).toLocaleString('en-IN')}
                  </span>
                </div>

                {report.description && (
                  <p className="text-sm text-slate-700 bg-[#f4f6f9] rounded-xl p-4">
                    {report.description}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {report.originalImageUrl && (
                    <div>
                      <p className="text-xs font-semibold text-slate-500 mb-1.5">
                        Citizen Photo
                      </p>
                      <img
                        src={resolveImageUrl(report.originalImageUrl)}
                        alt="Original"
                        className="w-full h-48 object-cover rounded-xl border border-slate-200"
                      />
                    </div>
                  )}
                  {report.processedImageUrl && (
                    <div>
                      <p className="text-xs font-semibold text-slate-500 mb-1.5">
                        YOLO AI Annotated
                      </p>
                      <img
                        src={resolveImageUrl(report.processedImageUrl)}
                        alt="AI Processed"
                        className="w-full h-48 object-cover rounded-xl border border-slate-200"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-civic space-y-3">
                <h3 className="text-sm font-bold text-[#0f2342]">
                  Exact Map Coordinates ({report.latitude}, {report.longitude})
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

            {/* Right: Admin Controls */}
            <div className="lg:col-span-5 space-y-6">
              {/* Update Status */}
              <form
                onSubmit={handleStatusUpdate}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-civic space-y-4"
              >
                <h3 className="text-base font-bold text-[#0f2342] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#f97316]" />
                  Update Complaint Status
                </h3>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    Status
                  </label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="PENDING">Pending</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="RESOLVED">Resolved</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    Status Update Note
                  </label>
                  <input
                    type="text"
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="e.g., Dispatched road repair crew to Sedam Road"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={updatingStatus}
                  className="w-full py-2.5 rounded-xl bg-[#0f2342] hover:bg-[#1e3a5f] text-white text-sm font-semibold transition-colors disabled:opacity-60"
                >
                  {updatingStatus ? 'Updating...' : 'Save Status Update'}
                </button>
              </form>

              {/* Add Remark */}
              <form
                onSubmit={handleAddRemark}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-civic space-y-4"
              >
                <h3 className="text-base font-bold text-[#0f2342]">
                  Add Administrative Remark
                </h3>
                <textarea
                  rows={3}
                  value={remarkText}
                  onChange={(e) => setRemarkText(e.target.value)}
                  placeholder="Write an official inspection or repair update..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <button
                  type="submit"
                  disabled={addingRemark || !remarkText.trim()}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white text-sm font-semibold transition-colors disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  {addingRemark ? 'Posting...' : 'Post Remark'}
                </button>

                {report.remarks && report.remarks.length > 0 && (
                  <div className="pt-3 border-t border-slate-100 space-y-2.5">
                    {report.remarks.map((rem, idx) => (
                      <div
                        key={rem.id || idx}
                        className="rounded-xl bg-[#f4f6f9] p-3 text-xs space-y-1"
                      >
                        <div className="flex justify-between text-slate-500">
                          <span className="font-bold text-[#0f2342]">
                            {rem.adminName || 'Admin'}
                          </span>
                          <span>
                            {new Date(rem.createdAt).toLocaleDateString('en-IN')}
                          </span>
                        </div>
                        <p className="text-slate-700">{rem.remark}</p>
                      </div>
                    ))}
                  </div>
                )}
              </form>

              {/* History */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-civic space-y-3">
                <h3 className="text-base font-bold text-[#0f2342] flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#f97316]" />
                  Audit History
                </h3>
                <div className="space-y-3">
                  {(report.statusHistory || []).map((entry, idx) => (
                    <motion.div
                      key={entry.id || idx}
                      custom={idx}
                      variants={listRowVariants}
                      initial="hidden"
                      animate="visible"
                      className="pl-4 border-l-2 border-slate-200 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <StatusBadge status={entry.newStatus} size="sm" />
                        <span className="text-slate-400">
                          {new Date(entry.changedAt).toLocaleString('en-IN')}
                        </span>
                      </div>
                      {entry.note && (
                        <p className="text-slate-600 mt-1">{entry.note}</p>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </DashboardLayout>
  );
}
