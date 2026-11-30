import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Camera,
  Upload,
  Trash2,
  Navigation,
  MapPin,
  Cpu,
  Send,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { CameraCapture } from '../components/CameraCapture';
import { AIDetectionResult } from '../components/AIDetectionResult';
import { PotholeMap } from '../components/PotholeMap';
import { useCamera } from '../hooks/useCamera';
import { useGeolocation } from '../hooks/useGeolocation';
import { reportsAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import { ACTIVE_CITY, SEVERITY_CONFIG } from '../utils/constants';
import { pageTransition } from '../animations/variants';

export function ReportPotholePage() {
  const camera = useCamera();
  const geo = useGeolocation();
  const fileInputRef = useRef(null);
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const [analyzing, setAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState(null);

  const [selectedLocation, setSelectedLocation] = useState(null);
  const [roadName, setRoadName] = useState('');
  const [area, setArea] = useState(ACTIVE_CITY.areas[0]);
  const [severity, setSeverity] = useState('MEDIUM');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Sync GPS coordinates when obtained
  useEffect(() => {
    if (geo.coords) {
      setSelectedLocation({ lat: geo.coords.lat, lng: geo.coords.lng });
      addToast('GPS coordinates captured!', 'success');
    }
  }, [geo.coords, addToast]);

  const runAIDetection = async (file) => {
    setAnalyzing(true);
    setAiResult(null);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const { data } = await reportsAPI.analyzeImage(formData);
      setAiResult(data);
      if (data.aiAvailable && data.estimatedSeverity) {
        setSeverity(data.estimatedSeverity);
        addToast(
          `AI detected ${data.potholeCount ?? 0} pothole(s) — estimated ${data.estimatedSeverity} severity.`,
          'info'
        );
      } else if (!data.aiAvailable) {
        addToast(
          'AI service unavailable. Please select severity manually.',
          'warning'
        );
      }
    } catch {
      setAiResult({
        aiAvailable: false,
        message:
          'Could not reach AI detection service. You can still select severity manually and submit your complaint.',
      });
      addToast('AI detection unavailable. Manual severity enabled.', 'warning');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSelectedFile = (file) => {
    if (!file) return;
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!validTypes.includes(file.type)) {
      addToast('Only JPG, JPEG, and PNG images are supported.', 'error');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      addToast('Image size must be under 10 MB.', 'error');
      return;
    }
    const url = URL.createObjectURL(file);
    setImageFile(file);
    setPreviewUrl(url);
    runAIDetection(file);
  };

  const handleCameraConfirm = (file, dataUrl) => {
    setImageFile(file);
    setPreviewUrl(dataUrl);
    runAIDetection(file);
  };

  const removeImage = () => {
    setImageFile(null);
    setPreviewUrl(null);
    setAiResult(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleSelectedFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!imageFile) {
      addToast('Please capture or upload a pothole image first.', 'warning');
      return;
    }
    if (!selectedLocation?.lat || !selectedLocation?.lng) {
      addToast(
        'Please capture GPS location or click on the map to set the pothole coordinates.',
        'warning'
      );
      return;
    }
    if (!roadName.trim()) {
      addToast('Please enter the road or street name.', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('image', imageFile);
      formData.append('roadName', roadName.trim());
      formData.append('area', area);
      formData.append('city', 'Kalaburagi');
      formData.append('latitude', String(selectedLocation.lat));
      formData.append('longitude', String(selectedLocation.lng));
      formData.append('severity', severity);
      formData.append('description', description.trim());

      const { data } = await reportsAPI.createReport(formData);
      addToast(
        `Report ${data.complaintId} submitted successfully!`,
        'success',
        5000
      );
      navigate(`/complaints/${data.complaintId}`);
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        'Failed to submit complaint. Please verify your inputs and try again.';
      addToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title="Report a Pothole"
      subtitle="Capture or upload road damage in Kalaburagi for AI analysis"
    >
      <motion.div {...pageTransition} className="max-w-5xl mx-auto">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Step 1: Image Capture or Gallery Upload */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-civic space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#0f2342]">
                  1. Road Damage Photo
                </h2>
                <p className="text-xs text-slate-500">
                  Capture live via camera or upload JPG/PNG from your device.
                </p>
              </div>
              {imageFile && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={camera.openCamera}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-[#0f2342]"
                  >
                    Retake with Camera
                  </button>
                  <button
                    type="button"
                    onClick={removeImage}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-50 hover:bg-red-100 text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              )}
            </div>

            {!previewUrl ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={camera.openCamera}
                  className="flex flex-col items-center justify-center gap-3 p-8 rounded-2xl border-2 border-dashed border-[#0f2342]/25 bg-[#0f2342]/[0.02] hover:bg-[#0f2342]/[0.05] hover:border-[#f97316] transition-all group"
                >
                  <div className="w-14 h-14 rounded-2xl bg-[#0f2342] text-white flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Camera className="w-7 h-7 text-[#f97316]" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-bold text-[#0f2342]">
                      Open Live Camera
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Rear camera preferred • Torch &amp; flip supported
                    </p>
                  </div>
                </button>

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`cursor-pointer flex flex-col items-center justify-center gap-3 p-8 rounded-2xl border-2 border-dashed transition-all ${
                    dragActive
                      ? 'border-[#f97316] bg-orange-50/50'
                      : 'border-slate-300 bg-[#f4f6f9]/60 hover:border-[#0f2342]/40'
                  }`}
                >
                  <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center shadow-sm">
                    <Upload className="w-6 h-6 text-[#0f2342]" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-bold text-[#0f2342]">
                      Upload from Gallery
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Drag &amp; drop or click to browse (JPG, JPEG, PNG)
                    </p>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                    onChange={(e) => handleSelectedFile(e.target.files?.[0])}
                    className="hidden"
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
                <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-950 max-h-72 flex items-center justify-center">
                  <img
                    src={previewUrl}
                    alt="Selected pothole preview"
                    className="w-full h-full max-h-72 object-contain"
                  />
                </div>
                <AIDetectionResult
                  analyzing={analyzing}
                  result={aiResult}
                  previewUrl={previewUrl}
                />
              </div>
            )}
          </div>

          {/* Step 2: GPS & Map Location */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-civic space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#0f2342]">
                  2. Exact Location in Kalaburagi
                </h2>
                <p className="text-xs text-slate-500">
                  Capture GPS coordinates or click directly on the map below.
                </p>
              </div>
              <button
                type="button"
                onClick={geo.requestLocation}
                disabled={geo.loading}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0f2342] hover:bg-[#1e3a5f] text-white text-xs sm:text-sm font-semibold transition-colors disabled:opacity-60"
              >
                <Navigation
                  className={`w-4 h-4 text-[#f97316] ${geo.loading ? 'animate-spin' : ''}`}
                />
                {geo.loading ? 'Locating GPS...' : 'Use My GPS Location'}
              </button>
            </div>

            {geo.error && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 flex items-start gap-2.5 text-xs text-amber-800">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>{geo.error}</span>
              </div>
            )}

            {selectedLocation ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 flex items-center justify-between text-xs text-emerald-800">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Location pinned: {selectedLocation.lat}, {selectedLocation.lng}
                </span>
                <span className="text-emerald-700 hidden sm:inline">
                  Click anywhere on the map to adjust
                </span>
              </div>
            ) : (
              <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 flex items-center gap-2 text-xs text-slate-600">
                <MapPin className="w-4 h-4 text-[#f97316]" />
                No coordinates selected yet. Click &ldquo;Use My GPS Location&rdquo; or
                tap on the Kalaburagi map.
              </div>
            )}

            <PotholeMap
              height="320px"
              selectable={true}
              selectedPosition={selectedLocation}
              onSelectLocation={(pos) => setSelectedLocation(pos)}
              detailBasePath={null}
            />
          </div>

          {/* Step 3: Road Details & Severity */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-civic space-y-5">
            <h2 className="text-base font-bold text-[#0f2342]">
              3. Road Details &amp; Severity
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Road / Street Name *
                </label>
                <input
                  type="text"
                  required
                  value={roadName}
                  onChange={(e) => setRoadName(e.target.value)}
                  placeholder="e.g., Sedam Road near Central Bus Stand"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#f97316]/30 focus:border-[#f97316]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Area / Locality (Kalaburagi) *
                </label>
                <select
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#f97316]/30 focus:border-[#f97316]"
                >
                  {ACTIVE_CITY.areas.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Damage Severity *
                </label>
                {aiResult?.aiAvailable && aiResult?.estimatedSeverity && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0f2342]">
                    <Cpu className="w-3.5 h-3.5 text-[#f97316]" />
                    AI Suggested: <strong>{aiResult.estimatedSeverity}</strong>
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(['LOW', 'MEDIUM', 'HIGH']).map((level) => {
                  const cfg = SEVERITY_CONFIG[level];
                  const active = severity === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setSeverity(level)}
                      className={`text-left p-3.5 rounded-xl border-2 transition-all ${
                        active
                          ? 'border-[#0f2342] bg-[#0f2342]/[0.03] shadow-sm'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-[#0f2342]">
                          {cfg.label}
                        </span>
                        <span className={`w-3 h-3 rounded-full ${cfg.dot}`} />
                      </div>
                      <p className="text-xs text-slate-500 mt-1">{cfg.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Additional Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe traffic impact, waterlogging, or nearby landmarks..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#f97316]/30 focus:border-[#f97316]"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={submitting || analyzing}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white font-semibold text-sm shadow-civic transition-colors disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Submitting Complaint...' : 'Submit Pothole Report'}
              </button>
            </div>
          </div>
        </form>
      </motion.div>

      <CameraCapture camera={camera} onConfirm={handleCameraConfirm} />
    </DashboardLayout>
  );
}
