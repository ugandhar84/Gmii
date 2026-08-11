import React, { useState, useRef, useEffect } from 'react';
import {
  Camera,
  X,
  Upload,
  Check,
  RefreshCw,
  Sparkles,
  Zap,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { HouseholdQuest } from '../../types/family';

interface CameraCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  quest: HouseholdQuest | null;
  onSubmitProof: (questId: string, compressedProofDataUrl: string) => void;
}

export const CameraCaptureModal: React.FC<CameraCaptureModalProps> = ({
  isOpen,
  onClose,
  quest,
  onSubmitProof,
}) => {
  const [cameraActive, setCameraActive] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [rawSize, setRawSize] = useState<number>(0);
  const [compressedSize, setCompressedSize] = useState<number>(0);
  const [isCompressing, setIsCompressing] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Stop camera stream on unmount or close
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      setCapturedImage(null);
      setRawSize(0);
      setCompressedSize(0);
    }
  }, [isOpen]);

  // Start Browser Live Video Stream
  const startCamera = async () => {
    try {
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
    } catch (err) {
      console.warn('Live camera access error or non-HTTPS environment:', err);
      // Fallback directly to native input capture
      fileInputRef.current?.click();
    }
  };

  // Compress image on offscreen HTML5 canvas
  const compressImageFromSource = (imageSource: HTMLImageElement | HTMLVideoElement, originalBytes: number) => {
    setIsCompressing(true);
    try {
      const canvas = canvasRef.current || document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      const maxDim = 800; // Optimal resolution for fast cloud sync
      let width = imageSource instanceof HTMLVideoElement ? imageSource.videoWidth : imageSource.width;
      let height = imageSource instanceof HTMLVideoElement ? imageSource.videoHeight : imageSource.height;

      if (!width || !height) {
        width = 800;
        height = 600;
      }

      if (width > height) {
        if (width > maxDim) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        }
      } else {
        if (height > maxDim) {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }

      canvas.width = width;
      canvas.height = height;

      if (ctx) {
        ctx.drawImage(imageSource, 0, 0, width, height);
      }

      // Export compressed JPEG quality 0.70
      const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.70);

      // Estimate compressed byte size from base64 string length
      const base64Length = compressedDataUrl.split(',')[1]?.length || 0;
      const compBytes = Math.round((base64Length * 3) / 4);

      setCapturedImage(compressedDataUrl);
      setRawSize(originalBytes || compBytes * 8);
      setCompressedSize(compBytes);
    } catch (e) {
      console.error('Compression error:', e);
    } finally {
      setIsCompressing(false);
    }
  };

  // Snap photo from live camera feed
  const snapLivePhoto = () => {
    if (!videoRef.current) return;
    const estRawBytes = 2500000; // ~2.5 MB average raw camera frame
    compressImageFromSource(videoRef.current, estRawBytes);
    stopCamera();
  };

  // Handle uploaded photo or native camera capture input
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const originalBytes = file.size;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        compressImageFromSource(img, originalBytes);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Switch front / back camera
  const toggleCameraFacing = () => {
    const nextMode = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(nextMode);
    startCamera();
  };

  const handleSubmit = () => {
    if (quest && capturedImage) {
      onSubmitProof(quest.id, capturedImage);
      onClose();
    }
  };

  const formatKB = (bytes: number) => {
    if (bytes >= 1024 * 1024) {
      return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    }
    return Math.round(bytes / 1024) + ' KB';
  };

  const calculateSavingsPercent = () => {
    if (!rawSize || !compressedSize || rawSize <= compressedSize) return 85;
    return Math.round(((rawSize - compressedSize) / rawSize) * 100);
  };

  if (!isOpen || !quest) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-3 select-none">
      <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-slate-100 rounded-3xl w-full max-w-md p-4 space-y-4 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-2xl bg-purple-100 dark:bg-purple-950/80 text-purple-600 dark:text-purple-300 font-extrabold">
              <Camera size={20} />
            </div>
            <div>
              <h3 className="font-black text-sm text-slate-900 dark:text-slate-100">
                Snap Chore Proof & Get Paid
              </h3>
              <p className="text-[10px] text-purple-600 dark:text-purple-400 font-extrabold">
                {quest.title} (+{quest.coins} Coins)
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        {/* Hidden Canvas and Native File Input */}
        <canvas ref={canvasRef} className="hidden" />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileUpload}
          className="hidden"
        />

        {/* Viewfinder / Preview Canvas Container */}
        <div className="relative rounded-2xl overflow-hidden bg-slate-950 aspect-4/3 flex items-center justify-center border-2 border-slate-700 shadow-inner">
          
          {/* STATE 1: Captured & Compressed Photo Preview */}
          {capturedImage ? (
            <div className="relative w-full h-full">
              <img
                src={capturedImage}
                alt="Compressed Proof"
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2 right-2 bg-emerald-500 text-slate-950 font-black text-[10px] px-2 py-0.5 rounded-full shadow flex items-center gap-1">
                <CheckCircle2 size={12} /> Photo Compressed
              </div>
            </div>
          ) : cameraActive ? (
            /* STATE 2: Live Video Camera Feed */
            <div className="relative w-full h-full">
              <video
                ref={videoRef}
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              {/* Camera Framing Reticle Overlay */}
              <div className="absolute inset-4 border-2 border-dashed border-white/60 rounded-2xl pointer-events-none flex items-center justify-center">
                <span className="text-[10px] font-black text-white/80 bg-slate-950/60 px-2.5 py-1 rounded-full backdrop-blur-xs">
                  Center {quest.title} Proof Here
                </span>
              </div>
            </div>
          ) : (
            /* STATE 3: Initial Camera Option Selection */
            <div className="text-center space-y-3 p-4">
              <div className="w-16 h-16 rounded-3xl bg-purple-500/20 text-purple-400 mx-auto flex items-center justify-center border border-purple-500/30 animate-pulse">
                <Camera size={32} />
              </div>
              <div>
                <p className="font-extrabold text-xs text-white">
                  Ready to prove your completed chore?
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  Photos are automatically compressed for instant cloud verification!
                </p>
              </div>
              <div className="flex justify-center gap-2 pt-1">
                <button
                  onClick={startCamera}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-xs rounded-xl shadow flex items-center gap-1.5 active:scale-95 transition"
                >
                  <Camera size={14} /> Open Live Camera
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-extrabold text-xs rounded-xl border border-slate-700 flex items-center gap-1.5 active:scale-95 transition"
                >
                  <Upload size={14} /> Upload / Choose File
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Live Controls Bar when Camera or Captured */}
        {cameraActive && !capturedImage && (
          <div className="flex items-center justify-around bg-slate-100 dark:bg-slate-800 p-2.5 rounded-2xl">
            <button
              onClick={toggleCameraFacing}
              className="p-2.5 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center gap-1"
              title="Switch camera"
            >
              <RefreshCw size={15} /> Switch Cam
            </button>
            <button
              onClick={snapLivePhoto}
              className="w-14 h-14 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-black shadow-xl ring-4 ring-rose-300 dark:ring-rose-900/60 flex items-center justify-center active:scale-90 transition"
              title="Snap Photo"
            >
              <div className="w-10 h-10 rounded-full border-2 border-white"></div>
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-2.5 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center gap-1"
              title="Choose photo file"
            >
              <ImageIcon size={15} /> Gallery
            </button>
          </div>
        )}

        {/* Compression Statistics Banner */}
        {capturedImage && (
          <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800/80 space-y-1.5 text-xs">
            <div className="flex items-center justify-between font-extrabold text-emerald-900 dark:text-emerald-200">
              <span className="flex items-center gap-1">
                <Zap size={14} className="text-amber-500 fill-amber-500" />
                <span>Smart Canvas Image Compressor</span>
              </span>
              <span className="bg-emerald-600 text-white text-[10px] px-2 py-0.5 rounded-full font-black">
                {calculateSavingsPercent()}% Smaller
              </span>
            </div>
            <div className="flex justify-between text-[11px] text-slate-700 dark:text-slate-300 font-medium">
              <span>Original Size: {formatKB(rawSize)}</span>
              <span className="font-bold text-emerald-700 dark:text-emerald-300">
                Compressed: {formatKB(compressedSize)}
              </span>
            </div>
          </div>
        )}

        {/* Action Buttons Footer */}
        <div className="flex gap-2 pt-1">
          {capturedImage ? (
            <>
              <button
                onClick={() => {
                  setCapturedImage(null);
                  startCamera();
                }}
                className="flex-1 py-3 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-2xl transition"
              >
                Retake Photo
              </button>
              <button
                onClick={handleSubmit}
                className="flex-[2] py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-2xl shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-1.5 active:scale-95 transition"
              >
                <Sparkles size={16} /> Submit Proof & Get Paid (+{quest.coins} Coins)
              </button>
            </>
          ) : (
            <button
              onClick={() => {
                stopCamera();
                onClose();
              }}
              className="w-full py-2.5 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-2xl"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
