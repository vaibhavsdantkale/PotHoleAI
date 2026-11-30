import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera,
  RefreshCw,
  X,
  Zap,
  ZapOff,
  Check,
  RotateCcw,
  AlertCircle,
} from 'lucide-react';

export function CameraCapture({ camera, onConfirm }) {
  const {
    videoRef,
    canvasRef,
    isOpen,
    isStarting,
    facingMode,
    torchSupported,
    torchEnabled,
    hasMultipleCameras,
    capturedPreview,
    capturedFile,
    error,
    closeCamera,
    switchCamera,
    toggleTorch,
    capturePhoto,
    retakePhoto,
  } = camera;

  const handleUsePhoto = () => {
    if (capturedFile && capturedPreview) {
      onConfirm(capturedFile, capturedPreview);
      closeCamera();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-2xl bg-[#0f2342] rounded-2xl overflow-hidden shadow-2xl border border-white/10"
          >
            {/* Header */}
            <div className="px-4 py-3 flex items-center justify-between border-b border-white/10 bg-black/20">
              <div className="flex items-center gap-2 text-white">
                <Camera className="w-5 h-5 text-[#f97316]" />
                <span className="text-sm font-semibold">
                  Live Pothole Camera ({facingMode === 'environment' ? 'Rear' : 'Front'})
                </span>
              </div>
              <button
                type="button"
                onClick={closeCamera}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Close camera"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Viewport */}
            <div className="relative bg-black aspect-[4/3] w-full flex items-center justify-center overflow-hidden">
              {error ? (
                <div className="p-6 text-center max-w-md">
                  <AlertCircle className="w-12 h-12 text-amber-400 mx-auto mb-3" />
                  <p className="text-white font-semibold mb-1">Camera Unavailable</p>
                  <p className="text-sm text-slate-300 leading-relaxed">{error}</p>
                  <button
                    type="button"
                    onClick={closeCamera}
                    className="mt-4 px-4 py-2 rounded-xl bg-white/10 text-white text-sm font-medium hover:bg-white/20 transition-colors"
                  >
                    Close &amp; Use Gallery Upload
                  </button>
                </div>
              ) : capturedPreview ? (
                <motion.img
                  key="captured"
                  initial={{ opacity: 0, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.22 }}
                  src={capturedPreview}
                  alt="Captured pothole"
                  className="w-full h-full object-contain"
                />
              ) : (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                  {isStarting && (
                    <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center gap-2 text-white">
                      <div className="w-8 h-8 border-3 border-white/30 border-t-[#f97316] rounded-full animate-spin" />
                      <span className="text-xs font-medium">Starting camera...</span>
                    </div>
                  )}
                  {/* Viewfinder reticle */}
                  <div className="pointer-events-none absolute inset-6 border-2 border-dashed border-white/25 rounded-xl" />
                </>
              )}
              <canvas ref={canvasRef} className="hidden" />
            </div>

            {/* Controls */}
            {!error && (
              <div className="px-5 py-4 bg-black/30 flex items-center justify-between gap-3">
                {capturedPreview ? (
                  <>
                    <button
                      type="button"
                      onClick={retakePhoto}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 text-white text-sm font-semibold hover:bg-white/20 transition-colors"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Retake
                    </button>
                    <button
                      type="button"
                      onClick={handleUsePhoto}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#f97316] text-white text-sm font-semibold hover:bg-[#ea580c] transition-colors"
                    >
                      <Check className="w-4 h-4" />
                      Use Photo
                    </button>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2">
                      {torchSupported && (
                        <button
                          type="button"
                          onClick={toggleTorch}
                          className={`p-2.5 rounded-xl transition-colors ${
                            torchEnabled
                              ? 'bg-[#f97316] text-white'
                              : 'bg-white/10 text-slate-200 hover:bg-white/20'
                          }`}
                          title="Toggle Flashlight"
                        >
                          {torchEnabled ? (
                            <Zap className="w-5 h-5" />
                          ) : (
                            <ZapOff className="w-5 h-5" />
                          )}
                        </button>
                      )}
                      {hasMultipleCameras && (
                        <button
                          type="button"
                          onClick={switchCamera}
                          className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/10 text-slate-200 hover:bg-white/20 text-xs font-medium transition-colors"
                          title="Switch Camera"
                        >
                          <RefreshCw className="w-4 h-4" />
                          Flip
                        </button>
                      )}
                    </div>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.92 }}
                      onClick={capturePhoto}
                      disabled={isStarting}
                      className="w-14 h-14 rounded-full bg-white border-4 border-[#f97316] flex items-center justify-center shadow-lg hover:scale-105 transition-transform disabled:opacity-50"
                      aria-label="Capture photo"
                    >
                      <span className="w-10 h-10 rounded-full bg-[#f97316]" />
                    </motion.button>

                    <button
                      type="button"
                      onClick={closeCamera}
                      className="px-3.5 py-2.5 rounded-xl bg-white/10 text-slate-200 hover:bg-white/20 text-xs font-medium transition-colors"
                    >
                      Cancel
                    </button>
                  </>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
