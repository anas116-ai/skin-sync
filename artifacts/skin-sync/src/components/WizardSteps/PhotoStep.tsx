import { useState, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Camera, Upload, X } from "lucide-react";

interface PhotoStepProps {
  photoBase64: string | null;
  setPhotoBase64: (data: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export function PhotoStep({ photoBase64, setPhotoBase64, onNext, onBack }: PhotoStepProps) {
  const { t } = useLanguage();
  const [isCameraActive, setIsCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      streamRef.current = stream;
      setIsCameraActive(true);
    } catch (err) {
      console.error("Camera access denied:", err);
      alert("Unable to access camera");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
        const base64 = dataUrl.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");
        setPhotoBase64(base64);
        stopCamera();
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        const base64 = result.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");
        setPhotoBase64(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearPhoto = () => {
    setPhotoBase64("");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-2xl mx-auto w-full flex flex-col items-center"
    >
      <div className="text-center mb-10 w-full">
        <h2 className="text-3xl md:text-4xl font-serif text-foreground mb-4">{t.step_photo}</h2>
      </div>

      <div className="w-full max-w-md mb-10">
        {photoBase64 ? (
          <div className="relative rounded-2xl overflow-hidden shadow-xl border border-border bg-black aspect-[3/4] flex items-center justify-center">
            <img 
              src={`data:image/jpeg;base64,${photoBase64}`} 
              alt="Captured" 
              className="w-full h-full object-cover" 
            />
            <Button
              variant="destructive"
              size="icon"
              className="absolute top-4 right-4 rounded-full"
              onClick={clearPhoto}
              data-testid="button-clear-photo"
            >
              <X size={20} />
            </Button>
          </div>
        ) : isCameraActive ? (
          <div className="relative rounded-2xl overflow-hidden shadow-xl border border-border bg-black aspect-[3/4]">
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              className="w-full h-full object-cover transform scale-x-[-1]" 
            />
            <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-4">
              <Button variant="outline" size="lg" onClick={stopCamera} className="bg-background/80 backdrop-blur-sm">
                {t.back_btn}
              </Button>
              <Button size="lg" onClick={capturePhoto} className="bg-primary text-primary-foreground">
                <Camera className="mr-2" size={20} /> Snap
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card 
              className="p-8 cursor-pointer transition-all border-2 border-dashed border-border hover:border-primary/50 hover:bg-card/50 flex flex-col items-center justify-center gap-4 aspect-square"
              onClick={startCamera}
              data-testid="button-start-camera"
            >
              <div className="p-4 rounded-full bg-primary/10 text-primary">
                <Camera size={32} />
              </div>
              <span className="text-lg font-medium text-foreground text-center">{t.photo_camera}</span>
            </Card>
            
            <label className="cursor-pointer h-full">
              <input 
                type="file" 
                accept="image/jpeg, image/png" 
                className="hidden" 
                onChange={handleFileUpload} 
                data-testid="input-file-upload"
              />
              <Card className="h-full p-8 transition-all border-2 border-dashed border-border hover:border-primary/50 hover:bg-card/50 flex flex-col items-center justify-center gap-4 aspect-square">
                <div className="p-4 rounded-full bg-primary/10 text-primary">
                  <Upload size={32} />
                </div>
                <span className="text-lg font-medium text-foreground text-center">{t.photo_upload}</span>
              </Card>
            </label>
          </div>
        )}
      </div>

      <div className="flex justify-between w-full">
        <Button variant="outline" size="lg" onClick={onBack} data-testid="button-back-photo">
          {t.back_btn}
        </Button>
        <Button 
          size="lg" 
          onClick={onNext} 
          disabled={!photoBase64}
          className="px-8 bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          data-testid="button-next-photo"
        >
          {t.continue_btn}
        </Button>
      </div>
    </motion.div>
  );
}
