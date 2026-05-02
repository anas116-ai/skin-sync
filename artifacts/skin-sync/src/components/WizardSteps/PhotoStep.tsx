import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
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
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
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
        <h2 className="text-3xl md:text-4xl font-serif text-foreground mb-2">{t.step_photo}</h2>
        <p className="text-muted-foreground text-sm">A clear selfie in natural light gives the best results</p>
      </div>

      <div className="w-full max-w-md mb-8">
        {photoBase64 ? (
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative rounded-3xl overflow-hidden shadow-2xl aspect-[3/4] border-2 border-primary/30"
          >
            <img
              src={`data:image/jpeg;base64,${photoBase64}`}
              alt="Captured"
              className="w-full h-full object-cover"
            />
            {/* Success overlay */}
            <div className="absolute inset-0 flex items-end justify-center pb-6 bg-gradient-to-t from-black/40 to-transparent">
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/90 text-white text-sm font-medium">
                <CheckCircle size={15} /> Photo ready!
              </div>
            </div>
            <Button
              variant="destructive"
              size="icon"
              className="absolute top-4 right-4 rounded-full shadow-lg"
              onClick={() => setPhotoBase64("")}
              data-testid="button-clear-photo"
            >
              <X size={18} />
            </Button>
          </motion.div>
        ) : isCameraActive ? (
          <div className="relative rounded-3xl overflow-hidden shadow-2xl aspect-[3/4] bg-black border-2 border-primary/30">
            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover scale-x-[-1]" />
            {/* Viewfinder corners */}
            {[
              "top-3 left-3 border-t-2 border-l-2 rounded-tl-lg",
              "top-3 right-3 border-t-2 border-r-2 rounded-tr-lg",
              "bottom-20 left-3 border-b-2 border-l-2 rounded-bl-lg",
              "bottom-20 right-3 border-b-2 border-r-2 rounded-br-lg",
            ].map((cls, i) => (
              <div key={i} className={`absolute w-6 h-6 border-white/60 ${cls}`} />
            ))}
            <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-4">
              <Button variant="outline" size="lg" onClick={stopCamera} className="bg-background/80 backdrop-blur-sm rounded-full px-6">
                Cancel
              </Button>
              <Button size="lg" onClick={capturePhoto} className="bg-white text-black hover:bg-white/90 rounded-full px-8">
                <Camera className="mr-2" size={18} /> Snap
              </Button>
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
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={startCamera}
              data-testid="button-start-camera"
              className="cursor-pointer rounded-2xl flex flex-col items-center justify-center gap-4 aspect-square transition-all p-6"
              style={{
                background: "linear-gradient(135deg,rgba(124,58,237,0.06),rgba(99,102,241,0.04))",
                border: "2px dashed rgba(124,58,237,0.25)",
              }}
            >
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: "rgba(124,58,237,0.12)" }}>
                <Camera size={28} className="text-violet-600" />
              </div>
              <span className="text-sm font-semibold text-foreground text-center">{t.photo_camera}</span>
              <span className="text-xs text-muted-foreground text-center">Take a selfie</span>
            </motion.div>

            {/* Upload tile */}
            <label className="cursor-pointer h-full">
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} data-testid="input-file-upload" />
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="h-full rounded-2xl flex flex-col items-center justify-center gap-4 aspect-square transition-all p-6"
                style={{
                  background: dragOver
                    ? "rgba(99,102,241,0.1)"
                    : "linear-gradient(135deg,rgba(99,102,241,0.06),rgba(79,70,229,0.04))",
                  border: `2px dashed ${dragOver ? "rgba(99,102,241,0.6)" : "rgba(99,102,241,0.25)"}`,
                }}
              >
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: "rgba(99,102,241,0.12)" }}>
                  <Upload size={28} className="text-indigo-600" />
                </div>
                <span className="text-sm font-semibold text-foreground text-center">{t.photo_upload}</span>
                <span className="text-xs text-muted-foreground text-center">Or drag & drop here</span>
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
            <div key={tip.tip} className="rounded-xl px-3 py-2 bg-muted/40 border border-border/50">
              <span className="text-lg block">{tip.emoji}</span>
              <span className="text-[11px] text-muted-foreground">{tip.tip}</span>
            </div>
          ))}
        </motion.div>
      )}

      <div className="flex justify-between w-full max-w-md">
        <Button variant="outline" size="lg" onClick={onBack} data-testid="button-back-photo">
          {t.back_btn}
        </Button>
        <Button
          size="lg"
          onClick={onNext}
          disabled={!photoBase64}
          className="px-8 bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40"
          data-testid="button-next-photo"
        >
          {t.continue_btn}
        </Button>
      </div>
    </motion.div>
  );
}
