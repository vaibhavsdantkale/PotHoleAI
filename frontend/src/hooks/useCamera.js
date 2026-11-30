import { useState, useRef, useCallback, useEffect } from 'react';

export function useCamera() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const [isOpen, setIsOpen] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [facingMode, setFacingMode] = useState('environment');
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchEnabled, setTorchEnabled] = useState(false);
  const [capturedPreview, setCapturedPreview] = useState(null);
  const [capturedFile, setCapturedFile] = useState(null);
  const [error, setError] = useState(null);
  const [hasMultipleCameras, setHasMultipleCameras] = useState(false);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // ignore stop errors
        }
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setTorchEnabled(false);
    setTorchSupported(false);
  }, []);

  const startStream = useCallback(
    async (mode = facingMode) => {
      setError(null);
      setIsStarting(true);

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError(
          'Camera API is unavailable in this browser or requires an HTTPS connection.'
        );
        setIsStarting(false);
        return false;
      }

      stopStream();

      try {
        const constraints = {
          video: {
            facingMode: { ideal: mode },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: false,
        };

        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }

        const videoTrack = stream.getVideoTracks()[0];
        if (videoTrack && typeof videoTrack.getCapabilities === 'function') {
          const caps = videoTrack.getCapabilities();
          setTorchSupported(Boolean(caps.torch));
        }

        if (navigator.mediaDevices.enumerateDevices) {
          const devices = await navigator.mediaDevices.enumerateDevices();
          const videoInputs = devices.filter((d) => d.kind === 'videoinput');
          setHasMultipleCameras(videoInputs.length > 1);
        }

        setIsStarting(false);
        return true;
      } catch (err) {
        stopStream();
        setIsStarting(false);
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          setError(
            'Camera permission was denied. Please allow camera access in your browser settings or upload an image from your gallery.'
          );
        } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          setError(
            'No camera device was found on this system. Please upload a road image from your gallery instead.'
          );
        } else if (err.name === 'NotReadableError') {
          setError(
            'Camera is currently in use by another application. Close other apps and try again.'
          );
        } else {
          setError(`Unable to access camera: ${err.message || 'Unknown error'}`);
        }
        return false;
      }
    },
    [facingMode, stopStream]
  );

  const openCamera = useCallback(async () => {
    setCapturedPreview(null);
    setCapturedFile(null);
    setIsOpen(true);
    await startStream(facingMode);
  }, [facingMode, startStream]);

  const closeCamera = useCallback(() => {
    stopStream();
    setIsOpen(false);
    setCapturedPreview(null);
    setCapturedFile(null);
    setError(null);
  }, [stopStream]);

  const switchCamera = useCallback(async () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
    await startStream(nextMode);
  }, [facingMode, startStream]);

  const toggleTorch = useCallback(async () => {
    const stream = streamRef.current;
    if (!stream) return;
    const track = stream.getVideoTracks()[0];
    if (!track) return;
    const next = !torchEnabled;
    try {
      await track.applyConstraints({ advanced: [{ torch: next }] });
      setTorchEnabled(next);
    } catch {
      setTorchSupported(false);
    }
  }, [torchEnabled]);

  const capturePhoto = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const width = video.videoWidth || 1280;
    const height = video.videoHeight || 720;
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, width, height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    setCapturedPreview(dataUrl);

    canvas.toBlob(
      (blob) => {
        if (blob) {
          const file = new File([blob], `pothole-capture-${Date.now()}.jpg`, {
            type: 'image/jpeg',
          });
          setCapturedFile(file);
        }
      },
      'image/jpeg',
      0.92
    );
  }, []);

  const retakePhoto = useCallback(() => {
    setCapturedPreview(null);
    setCapturedFile(null);
  }, []);

  // Ensure tracks are always stopped on unmount
  useEffect(() => {
    return () => {
      stopStream();
    };
  }, [stopStream]);

  return {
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
    openCamera,
    closeCamera,
    switchCamera,
    toggleTorch,
    capturePhoto,
    retakePhoto,
  };
}
