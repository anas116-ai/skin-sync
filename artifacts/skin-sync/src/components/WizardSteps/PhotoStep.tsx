import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { Camera, Upload, X, ArrowLeft, CheckCircle } from "lucide-react";

interface PhotoStepProps {
  photoBase64: string | null;
  setPhotoBase64: (data: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export function PhotoStep({ photoBase64, setPhotoBase64, onNext, onBack }: PhotoStepProps) {
  const { t } = useLanguage();
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
      if (videoRef.current) videoRef.current.srcObject = stream;
      streamRef.current = stream;
      setIsCameraActive(true);
    } catch {
      alert("Unable to access camera");
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    canvas.getContext("2d")?.drawImage(videoRef.current, 0, 0);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    setPhotoBase64(dataUrl.replace(/^data:image\/(png|jpeg|jpg);base64,/, ""));
    stopCamera();
  };

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setPhotoBase64(result.replace(/^data:image\/(png|jpeg|jpg);base64,/, ""));
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file?.type.startsWith("image/")) handleFile(file);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-2xl mx-auto w-full flex flex-col items-center"
    >
      {/* Back */}
      <div className="w-full mb-6">
        <motion.button
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={onBack}
          className="flex items-center gap-1.5 text-sm text-white/45 hover:text-white/80 transition-colors"
        >
          <ArrowLeft size={14} /> Back
        </motion.button>
      </div>

      <div className="text-center mb-8 w-full">
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-5xl mb-4 block"
        >
          📸
        </motion.div>
        <h2 className="text-3xl md:text-4xl font-serif text-white mb-2">{t.step_photo}</h2>
        <p className="text-white/45 text-sm">A clear selfie in natural light gives the best results</p>
      </div>

      <div className="w-full max-w-md mb-8">
        {photoBase64 ? (
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative rounded-3xl overflow-hidden shadow-2xl aspect-[3/4] border-2"
            style={{ borderColor: "rgba(124,58,237,0.5)" }}
          >
            <img
              src={`data:image/jpeg;base64,${photoBase64}`}
              alt="Captured"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 flex items-end justify-center pb-6 bg-gradient-to-t from-black/60 to-transparent">
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/90 text-white text-sm font-medium">
                <CheckCircle size={15} /> Photo ready!
              </div>
            </div>
            <button
              className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center bg-red-500/90 text-white shadow-lg hover:bg-red-600 transition-colors"
              onClick={() => setPhotoBase64("")}
              data-testid="button-clear-photo"
            >
              <X size={16} />
            </button>
          </motion.div>
        ) : isCameraActive ? (
          <div
            className="relative rounded-3xl overflow-hidden shadow-2xl aspect-[3/4] bg-black border-2"
            style={{ borderColor: "rgba(124,58,237,0.4)" }}
          >
            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover scale-x-[-1]" />
            {["top-3 left-3 border-t-2 border-l-2 rounded-tl-lg","top-3 right-3 border-t-2 border-r-2 rounded-tr-lg","bottom-20 left-3 border-b-2 border-l-2 rounded-bl-lg","bottom-20 right-3 border-b-2 border-r-2 rounded-br-lg"].map((cls, i) => (
              <div key={i} className={`absolute w-6 h-6 border-white/60 ${cls}`} />
            ))}
            <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-4">
              <button
                onClick={stopCamera}
                className="px-6 py-2.5 rounded-full text-sm font-medium text-white/80 border border-white/20 hover:border-white/40 transition-colors"
                style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(8px)" }}
              >
                Cancel
              </button>
              <button
                onClick={capturePhoto}
                className="px-8 py-2.5 rounded-full text-sm font-semibold flex items-center gap-2 text-black bg-white hover:bg-white/90 transition-colors"
              >
                <Camera size={16} /> Snap
              </button>
            </div>
          </div>
        ) : (
          <div
            className="grid grid-cols-2 gap-4"
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
          >
            {/* Camera tile */}
            <motion.div
              whileHover={{ scale: 1.02, borderColor: "rgba(124,58,237,0.55)" }}
              whileTap={{ scale: 0.97 }}
              onClick={startCamera}
              data-testid="button-start-camera"
              className="cursor-pointer rounded-2xl flex flex-col items-center justify-center gap-4 aspect-square transition-all p-6"
              style={{ background: "rgba(124,58,237,0.08)", border: "2px dashed rgba(124,58,237,0.3)" }}
            >
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center"
                style={{ background: "rgba(124,58,237,0.15)" }}
              >
                <Camera size={28} className="text-violet-400" />
              </div>
              <span className="text-sm font-semibold text-white/80 text-center">{t.photo_camera}</span>
              <span className="text-xs text-white/40 text-center">Take a selfie</span>
            </motion.div>

            {/* Upload tile */}
            <label className="cursor-pointer h-full">
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} data-testid="input-file-upload" />
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="h-full rounded-2xl flex flex-col items-center justify-center gap-4 aspect-square transition-all p-6"
                style={{
                  background: dragOver ? "rgba(99,102,241,0.15)" : "rgba(99,102,241,0.08)",
                  border: `2px dashed ${dragOver ? "rgba(99,102,241,0.6)" : "rgba(99,102,241,0.3)"}`,
                }}
              >
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center"
                  style={{ background: "rgba(99,102,241,0.15)" }}
                >
                  <Upload size={28} className="text-indigo-400" />
                </div>
                <span className="text-sm font-semibold text-white/80 text-center">{t.photo_upload}</span>
                <span className="text-xs text-white/40 text-center">Or drag &amp; drop here</span>
              </motion.div>
            </label>
          </div>
        )}
      </div>

      {/* Tips */}
      {!photoBase64 && !isCameraActive && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="w-full max-w-md mb-8 grid grid-cols-3 gap-2 text-center"
        >
          {[
            { emoji: "☀️", tip: "Natural light" },
            { emoji: "👀", tip: "Face forward" },
            { emoji: "🚫", tip: "No heavy filter" },
          ].map((tip) => (
            <div
              key={tip.tip}
              className="rounded-xl px-3 py-2"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
            >
              <span className="text-lg block">{tip.emoji}</span>
              <span className="text-[11px] text-white/45">{tip.tip}</span>
            </div>
          ))}
        </motion.div>
      )}

      {/* Nav */}
      <div className="flex justify-between w-full max-w-md">
        <motion.button
          onClick={onBack}
          data-testid="button-back-photo"
          className="px-6 py-2.5 rounded-full text-sm font-medium text-white/60 hover:text-white/90 border border-white/15 hover:border-white/30 transition-all"
        >
          {t.back_btn}
        </motion.button>
        <motion.button
          onClick={onNext}
          disabled={!photoBase64}
          data-testid="button-next-photo"
          whileHover={photoBase64 ? { scale: 1.04, boxShadow: "0 0 32px rgba(124,58,237,0.45)" } : {}}
          whileTap={photoBase64 ? { scale: 0.97 } : {}}
          className="px-8 py-2.5 rounded-full text-sm font-semibold text-white disabled:opacity-35 disabled:cursor-not-allowed transition-all"
          style={{ background: photoBase64 ? "linear-gradient(135deg,#7c3aed,#4f46e5)" : "rgba(255,255,255,0.1)" }}
        >
          {t.continue_btn} →
        </motion.button>
      </div>
    </motion.div>
  );
}
