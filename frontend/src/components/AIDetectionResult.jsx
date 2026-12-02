import { motion } from 'framer-motion';
import { Cpu, AlertTriangle, CheckCircle2, ScanLine } from 'lucide-react';
import { SeverityBadge } from './Badges';
import { resolveImageUrl } from '../utils/constants';
import {
  EASING,
  fastStaggerContainer,
  scaleIn,
  staggerItem,
} from '../animations/variants';

export function AIDetectionResult({ analyzing, result, previewUrl }) {
  if (analyzing) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: EASING }}
        className="relative rounded-2xl border border-navy-200 bg-white p-4 overflow-hidden shadow-civic"
      >
        <div className="relative rounded-xl overflow-hidden bg-slate-900 aspect-video max-h-72 flex items-center justify-center">
          {previewUrl && (
            <img
              src={previewUrl}
              alt="Analyzing road surface"
              className="w-full h-full object-contain opacity-65"
            />
          )}

          {/* HUD Corner Markers */}
          <div className="pointer-events-none absolute inset-4">
            <span className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-[#f97316]/80 rounded-tl" />
            <span className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-[#f97316]/80 rounded-tr" />
            <span className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-[#f97316]/80 rounded-bl" />
            <span className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-[#f97316]/80 rounded-br" />
          </div>

          {/* Laser Scan Beam */}
          <motion.div
            initial={{ y: '-5%' }}
            animate={{ y: ['0%', '260px', '0%'] }}
            transition={{ duration: 2.0, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#f97316] to-transparent shadow-[0_0_18px_5px_rgba(249,115,22,0.8)]"
          />

          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-[#0f2342]/90 backdrop-blur-xs text-white text-xs font-semibold flex items-center gap-2 shadow-lg">
            <ScanLine className="w-4 h-4 text-[#f97316] animate-pulse" />
            Running YOLO Pothole Detection...
          </div>
        </div>
      </motion.div>
    );
  }

  if (!result) return null;

  if (!result.aiAvailable) {
    return (
      <motion.div
        variants={scaleIn}
        initial="hidden"
        animate="visible"
        className="rounded-2xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3"
      >
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-amber-900">
            AI Detection Service Unavailable
          </p>
          <p className="text-xs text-amber-800 mt-1 leading-relaxed">
            {result.message ||
              'The YOLO detection service is currently offline or unconfigured. You can still select the severity manually and submit your complaint.'}
          </p>
        </div>
      </motion.div>
    );
  }

  const annotatedSrc = result.processedImageBase64
    ? `data:image/jpeg;base64,${result.processedImageBase64}`
    : resolveImageUrl(result.processedImageUrl);

  const confidencePct =
    result.confidenceScore != null ? Math.round(result.confidenceScore * 100) : null;

  return (
    <motion.div
      variants={scaleIn}
      initial="hidden"
      animate="visible"
      className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4 shadow-civic"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#0f2342]/5 flex items-center justify-center">
            <Cpu className="w-4 h-4 text-[#f97316]" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-[#0f2342]">
              YOLO AI Detection Result
            </h4>
            <p className="text-[11px] text-slate-500">
              AI-estimated metrics (you can override severity below)
            </p>
          </div>
        </div>
        {result.estimatedSeverity && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">AI Estimate:</span>
            <SeverityBadge severity={result.estimatedSeverity} />
          </div>
        )}
      </div>

      {annotatedSrc && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, ease: EASING }}
          className="rounded-xl overflow-hidden bg-slate-900 border border-slate-200 max-h-72 flex items-center justify-center"
        >
          <img
            src={annotatedSrc}
            alt="AI Detection Bounding Boxes"
            className="w-full h-full max-h-72 object-contain"
          />
        </motion.div>
      )}

      <motion.div
        variants={fastStaggerContainer}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-3 gap-3"
      >
        <motion.div
          variants={staggerItem}
          className="rounded-xl bg-[#f4f6f9] p-3 text-center"
        >
          <p className="text-[11px] font-medium text-slate-500">Potholes Found</p>
          <p className="text-lg font-extrabold text-[#0f2342] mt-0.5">
            {result.potholeCount ?? 0}
          </p>
        </motion.div>

        <motion.div
          variants={staggerItem}
          className="rounded-xl bg-[#f4f6f9] p-3 text-center"
        >
          <p className="text-[11px] font-medium text-slate-500">Top Confidence</p>
          <p className="text-lg font-extrabold text-[#0f2342] mt-0.5">
            {confidencePct != null ? `${confidencePct}%` : 'N/A'}
          </p>
          {confidencePct != null && (
            <div className="mt-1.5 h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: Math.min(1, Math.max(0, confidencePct / 100)) }}
                transition={{ duration: 0.45, delay: 0.12, ease: EASING }}
                style={{ transformOrigin: 'left' }}
                className="h-full bg-[#f97316] rounded-full"
              />
            </div>
          )}
        </motion.div>

        <motion.div
          variants={staggerItem}
          className="rounded-xl bg-[#f4f6f9] p-3 text-center"
        >
          <p className="text-[11px] font-medium text-slate-500">Status</p>
          <p className="text-xs font-bold text-emerald-700 mt-1.5 inline-flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Analyzed
          </p>
        </motion.div>
      </motion.div>

      {result.message && (
        <p className="text-xs text-slate-500">{result.message}</p>
      )}
    </motion.div>
  );
}
