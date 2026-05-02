import { useState, useRef, useEffect, useCallback } from "react";
import { ImageSegmenter, FilesetResolver } from "@mediapipe/tasks-vision";
import type { ImageSegmenterResult } from "@mediapipe/tasks-vision";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Download, Save, RefreshCw, ShoppingBag, Scissors,
  Sparkles, Heart, Leaf, ExternalLink, ChevronDown, ChevronUp,
  SlidersHorizontal, ChevronsLeftRight, ImageDown
} from "lucide-react";
import type { SkinAnalysisResult, ColorRecommendation, StyleRecommendation } from "@workspace/api-client-react";
import { useCreateSkinSession } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

interface ResultsStepProps {
  result: SkinAnalysisResult;
  photoBase64: string;
  gender: string;
  onReset: () => void;
}

const FACE_SHAPE_ICONS: Record<string, string> = {
  oval: "⬭", round: "○", square: "□", heart: "♡", diamond: "◇", oblong: "▭",
};

// ── Canvas-based smart colour try-on ─────────────────────────────────────────
// Converts an sRGB channel (0-255) to linear light
function toLinear(c: number): number {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

// rgb → HSL  (all 0-1)
function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rl = r / 255, gl = g / 255, bl = b / 255;
  const max = Math.max(rl, gl, bl), min = Math.min(rl, gl, bl);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rl) h = (gl - bl) / d + (gl < bl ? 6 : 0);
  else if (max === gl) h = (bl - rl) / d + 2;
  else h = (rl - gl) / d + 4;
  return [h / 6, s, l];
}

// hue helper
function hue2rgb(p: number, q: number, t: number) {
  if (t < 0) t += 1;
  if (t > 1) t -= 1;
  if (t < 1 / 6) return p + (q - p) * 6 * t;
  if (t < 1 / 2) return q;
  if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
  return p;
}

// HSL → rgb (0-255)
function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  if (s === 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
    Math.round(hue2rgb(p, q, h) * 255),
    Math.round(hue2rgb(p, q, h - 1 / 3) * 255),
  ];
}

function hexToRgb(hex: string): [number, number, number] {
  const c = hex.replace("#", "");
  return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)];
}

/**
 * BFS flood-fill background mask seeded from all border pixels.
 *
 * Grows outward from the image edges into every neighbouring pixel that is
 * "similar enough" (Euclidean RGB distance ≤ tolerance) to its parent.
 * Because the person stands in the centre of the frame, the flood fill
 * stops naturally at the silhouette edge — even if the shirt and the wall
 * behind happen to be the same grey, the wall is connected to the corners
 * while the shirt is not.
 *
 * Returns a Uint8Array (1 = background, 0 = person/foreground).
 */
function buildBgMask(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  tolerance = 42
): Uint8Array {
  const total = width * height;
  const mask    = new Uint8Array(total); // 0 foreground, 1 background
  const visited = new Uint8Array(total);

  const r = (i: number) => data[i * 4];
  const g = (i: number) => data[i * 4 + 1];
  const b = (i: number) => data[i * 4 + 2];
  const tolSq = tolerance * tolerance;

  // BFS with a pre-allocated typed-array queue for speed
  const queue = new Int32Array(total);
  let head = 0, tail = 0;

  const push = (idx: number) => {
    if (visited[idx]) return;
    visited[idx] = 1;
    mask[idx]    = 1;
    queue[tail++] = idx;
  };

  // Seed every pixel on the 4 outer borders
  for (let px = 0; px < width;  px++) push(px);                       // top row
  for (let px = 0; px < width;  px++) push((height - 1) * width + px); // bottom row
  for (let py = 1; py < height - 1; py++) push(py * width);           // left col
  for (let py = 1; py < height - 1; py++) push(py * width + width - 1); // right col

  while (head < tail) {
    const idx = queue[head++];
    const pr = r(idx), pg = g(idx), pb = b(idx);
    const x = idx % width, y = (idx / width) | 0;

    const ns = [
      y > 0          ? idx - width : -1,
      y < height - 1 ? idx + width : -1,
      x > 0          ? idx - 1     : -1,
      x < width - 1  ? idx + 1     : -1,
    ];

    for (const n of ns) {
      if (n < 0 || visited[n]) continue;
      const dr = r(n) - pr, dg = g(n) - pg, db = b(n) - pb;
      if (dr * dr + dg * dg + db * db <= tolSq) push(n);
    }
  }

  return mask;
}

/**
 * Smart clothing-only colour try-on.
 *
 * Pixel is recoloured only when it passes ALL THREE gates:
 *
 * GATE 1 — FLOOD-FILL BACKGROUND MASK
 *   Built by tracing outward from every border pixel.  Background walls,
 *   sky, buildings — even if grey — are marked and skipped.  The person
 *   silhouette blocks the flood fill naturally.
 *
 * GATE 2 — SATURATION CHECK
 *   Only near-neutral pixels (HSL sat < 0.22) are candidates.  Skin, hair,
 *   green plants, and any vivid background area are protected.
 *
 * GATE 3 — SPATIAL SHIRT ZONE (soft elliptical mask)
 *   • Vertical: skips the top 32 % (face / head / sky above person).
 *   • Horizontal: cosine⁴ bell centred on frame — drops to ≈ 0 beyond
 *     ±36 % from centre so side backgrounds are blocked.
 */
function applySmartColour(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  targetHex: string,
  width: number,
  height: number
) {
  ctx.drawImage(img, 0, 0, width, height);
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  // Gate 1: flood-fill background mask
  const bgMask = buildBgMask(data, width, height, 42);

  const [tr, tg, tb] = hexToRgb(targetHex);
  const [th, ts]     = rgbToHsl(tr, tg, tb);

  for (let py = 0; py < height; py++) {
    // Gate 3a — vertical zone (exclude face/head)
    const ny = py / height;
    let vWeight: number;
    if      (ny < 0.32)  continue;
    else if (ny < 0.46)  vWeight = (ny - 0.32) / 0.14;
    else if (ny <= 0.88) vWeight = 1.0;
    else                 vWeight = Math.max(0, (1.0 - ny) / 0.12);
    if (vWeight < 0.02) continue;

    for (let px = 0; px < width; px++) {
      const idx = py * width + px;

      // Gate 1 — skip confirmed background pixels
      if (bgMask[idx]) continue;

      // Gate 3b — horizontal bell (centre-only)
      const hDist = Math.abs(px / width - 0.5) * 2;
      if (hDist >= 0.95) continue;
      const hWeight = Math.pow(Math.cos((hDist * Math.PI) / 2), 4);
      const spatialWeight = hWeight * vWeight;
      if (spatialWeight < 0.04) continue;

      // Gate 2 — saturation check
      const i = idx * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const [, pixSat, pixLit] = rgbToHsl(r, g, b);
      if (pixSat >= 0.22) continue;

      const satBlend   = 1.0 - pixSat / 0.22;
      const totalBlend = spatialWeight * satBlend;
      if (totalBlend < 0.02) continue;

      // Recolour: keep lightness, apply target hue + saturation
      const litFactor = Math.max(0, 1 - Math.abs(pixLit - 0.5) * 1.3);
      const newSat    = Math.min(1, ts * litFactor);
      const [nr, ng, nb] = hslToRgb(th, newSat, pixLit);

      data[i]     = Math.round(r + (nr - r) * totalBlend);
      data[i + 1] = Math.round(g + (ng - g) * totalBlend);
      data[i + 2] = Math.round(b + (nb - b) * totalBlend);
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

// ── MediaPipe segmenter singleton ─────────────────────────────────────────────
// Loaded once, reused for every try-on in the session.
// Class indices for selfie_multiclass_256x256:
//   0 background | 1 hair | 2 body-skin | 3 face-skin | 4 clothes | 5 others
let _segmenterPromise: Promise<ImageSegmenter> | null = null;
function getSegmenter(): Promise<ImageSegmenter> {
  if (!_segmenterPromise) {
    _segmenterPromise = (async () => {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
      );
      return ImageSegmenter.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/1/selfie_multiclass_256x256.tflite",
          delegate: "GPU",
        },
        runningMode: "IMAGE",
        outputCategoryMask: false,
        outputConfidenceMasks: true,
      });
    })().catch((err) => {
      // Reset so a retry is possible next time
      _segmenterPromise = null;
      throw err;
    });
  }
  return _segmenterPromise;
}

// ── Bilinear mask sampling for smooth clothing edges ─────────────────────────
function sampleMaskBilinear(
  mask: Float32Array, mw: number, mh: number,
  u: number, v: number  // normalised 0-1
): number {
  const x  = Math.max(0, Math.min(mw - 1, u * (mw - 1)));
  const y  = Math.max(0, Math.min(mh - 1, v * (mh - 1)));
  const x0 = Math.floor(x), x1 = Math.min(x0 + 1, mw - 1);
  const y0 = Math.floor(y), y1 = Math.min(y0 + 1, mh - 1);
  const fx = x - x0, fy = y - y0;
  return (
    mask[y0 * mw + x0] * (1 - fx) * (1 - fy) +
    mask[y0 * mw + x1] *      fx  * (1 - fy) +
    mask[y1 * mw + x0] * (1 - fx) *      fy  +
    mask[y1 * mw + x1] *      fx  *      fy
  );
}

// Smooth-step so edges feather gracefully instead of hard-cutting
function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Colour-recolour using the AI clothes-confidence mask.
 *  • Bilinear interpolation → sub-pixel smooth edges
 *  • Smooth-step feathering → gradual blend at clothing boundary
 *  • intensity 0-1 → user-controlled overlay strength
 */
function applySegmentedColour(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  targetHex: string,
  width: number,
  height: number,
  clothesMask: Float32Array,
  maskWidth: number,
  maskHeight: number,
  intensity = 1.0
) {
  ctx.drawImage(img, 0, 0, width, height);
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  const [tr, tg, tb] = hexToRgb(targetHex);
  const [th, ts]     = rgbToHsl(tr, tg, tb);

  for (let py = 0; py < height; py++) {
    const v = py / (height - 1);
    for (let px = 0; px < width; px++) {
      const u    = px / (width - 1);
      // Bilinear sample → smoother than nearest-neighbour
      const conf = sampleMaskBilinear(clothesMask, maskWidth, maskHeight, u, v);
      if (conf < 0.15) continue;

      // Feather the edge: smooth ramp 0.15→0.45 instead of hard cut
      const feathered = smoothstep(0.15, 0.45, conf);
      const blend     = feathered * intensity;
      if (blend < 0.01) continue;

      const i = (py * width + px) * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const [, , pixLit] = rgbToHsl(r, g, b);

      // Preserve original texture/shading via lightness
      const litFactor = Math.max(0, 1 - Math.abs(pixLit - 0.5) * 1.2);
      const newSat    = Math.min(1, ts * litFactor);
      const [nr, ng, nb] = hslToRgb(th, newSat, pixLit);

      data[i]     = Math.round(r + (nr - r) * blend);
      data[i + 1] = Math.round(g + (ng - g) * blend);
      data[i + 2] = Math.round(b + (nb - b) * blend);
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

// ── Try-on panel: before/after slider + intensity + download ─────────────────
type SegMask = { data: Float32Array; w: number; h: number };

const CANVAS_W = 400;
const CANVAS_H = 533;

function TryOnPanel({
  photoBase64,
  selectedColor,
}: {
  photoBase64: string;
  selectedColor: ColorRecommendation | null;
}) {
  const origCanvasRef   = useRef<HTMLCanvasElement>(null);
  const tintedCanvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef          = useRef<HTMLImageElement | null>(null);
  const maskRef         = useRef<SegMask | null>(null);
  const containerRef    = useRef<HTMLDivElement>(null);

  const [imgLoaded,  setImgLoaded]  = useState(false);
  const [segLoading, setSegLoading] = useState(false);
  const [segReady,   setSegReady]   = useState(false);
  const [segFailed,  setSegFailed]  = useState(false);

  const [sliderPct,  setSliderPct]  = useState(50);   // before/after divider 0-100
  const [intensity,  setIntensity]  = useState(85);   // colour strength 0-100

  const isDragging = useRef(false);

  // ── Load image + AI segmentation ─────────────────────────────────────────
  useEffect(() => {
    maskRef.current = null;
    setImgLoaded(false);
    setSegReady(false);
    setSegFailed(false);
    setSegLoading(false);

    const img = new Image();
    img.onload = async () => {
      imgRef.current = img;
      setImgLoaded(true);
      setSegLoading(true);
      try {
        const segmenter = await getSegmenter();
        const result: ImageSegmenterResult = segmenter.segment(img);
        const chan = result.confidenceMasks?.[4];   // 4 = clothes
        if (chan) {
          maskRef.current = {
            data: chan.getAsFloat32Array().slice(),
            w: chan.width,
            h: chan.height,
          };
        }
        result.close();
        setSegReady(true);
      } catch {
        setSegFailed(true);
        setSegReady(true);
      } finally {
        setSegLoading(false);
      }
    };
    img.onerror = () => { setSegFailed(true); setSegReady(true); };
    img.src = `data:image/jpeg;base64,${photoBase64}`;
  }, [photoBase64]);

  // ── Draw original canvas (always just the photo) ──────────────────────────
  useEffect(() => {
    const canvas = origCanvasRef.current;
    const img    = imgRef.current;
    if (!canvas || !img || !imgLoaded) return;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0, CANVAS_W, CANVAS_H);
  }, [imgLoaded]);

  // ── Draw tinted canvas ────────────────────────────────────────────────────
  useEffect(() => {
    const canvas = tintedCanvasRef.current;
    const img    = imgRef.current;
    if (!canvas || !img || !imgLoaded) return;
    const ctx = canvas.getContext("2d")!;

    if (!selectedColor) {
      ctx.drawImage(img, 0, 0, CANVAS_W, CANVAS_H);
      return;
    }

    const mask = maskRef.current;
    if (mask && !segFailed) {
      applySegmentedColour(
        ctx, img, selectedColor.hex,
        CANVAS_W, CANVAS_H,
        mask.data, mask.w, mask.h,
        intensity / 100
      );
    } else {
      applySmartColour(ctx, img, selectedColor.hex, CANVAS_W, CANVAS_H);
    }
  }, [imgLoaded, selectedColor, segReady, segFailed, intensity]);

  // ── Before/after drag handlers ────────────────────────────────────────────
  const updateSlider = useCallback((clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    setSliderPct(pct);
  }, []);

  const onMouseDown = (e: React.MouseEvent) => { isDragging.current = true; updateSlider(e.clientX); };
  const onMouseMove = useCallback((e: MouseEvent) => { if (isDragging.current) updateSlider(e.clientX); }, [updateSlider]);
  const onMouseUp   = useCallback(() => { isDragging.current = false; }, []);
  const onTouchMove = useCallback((e: TouchEvent) => {
    if (isDragging.current) updateSlider(e.touches[0].clientX);
  }, [updateSlider]);

  useEffect(() => {
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup",   onMouseUp);
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend",  onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup",   onMouseUp);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend",  onMouseUp);
    };
  }, [onMouseMove, onMouseUp, onTouchMove]);

  // ── Download recolored photo ──────────────────────────────────────────────
  const handleDownloadPhoto = useCallback(() => {
    const canvas = tintedCanvasRef.current;
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "skin-sync-tryon.png";
    a.click();
  }, []);

  const showSlider = !!selectedColor;

  return (
    <div className="space-y-3">
      {/* Canvas comparison area */}
      <div
        ref={containerRef}
        className="relative overflow-hidden rounded-xl bg-black select-none"
        style={{ aspectRatio: `${CANVAS_W}/${CANVAS_H}`, cursor: showSlider ? "col-resize" : "default" }}
        onMouseDown={showSlider ? onMouseDown : undefined}
        onTouchStart={showSlider ? (e) => { isDragging.current = true; updateSlider(e.touches[0].clientX); } : undefined}
      >
        {/* Original (behind) */}
        <canvas
          ref={origCanvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Tinted (clipped to right of slider) */}
        <canvas
          ref={tintedCanvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          className="absolute inset-0 w-full h-full object-cover"
          style={showSlider
            ? { clipPath: `inset(0 0 0 ${sliderPct}%)` }
            : {}
          }
        />

        {/* Slider divider */}
        {showSlider && (
          <div
            className="absolute inset-y-0 flex flex-col items-center justify-center pointer-events-none"
            style={{ left: `${sliderPct}%`, transform: "translateX(-50%)" }}
          >
            <div className="w-0.5 h-full bg-white/80 shadow-[0_0_4px_rgba(0,0,0,0.6)]" />
            <div className="absolute top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white shadow-lg flex items-center justify-center">
              <ChevronsLeftRight size={14} className="text-gray-700" />
            </div>
          </div>
        )}

        {/* Before / After labels */}
        {showSlider && (
          <>
            <span className="absolute top-3 left-3 text-[10px] font-semibold uppercase tracking-widest bg-black/50 text-white px-2 py-0.5 rounded-full pointer-events-none">
              Before
            </span>
            <span className="absolute top-3 right-3 text-[10px] font-semibold uppercase tracking-widest bg-black/50 text-white px-2 py-0.5 rounded-full pointer-events-none">
              After
            </span>
          </>
        )}

        {/* AI detecting badge */}
        {segLoading && (
          <div className="absolute inset-0 flex items-end justify-center pb-3 pointer-events-none">
            <span className="text-xs bg-black/60 text-white px-3 py-1 rounded-full flex items-center gap-1.5 animate-pulse">
              <RefreshCw size={10} className="animate-spin" /> Detecting clothing…
            </span>
          </div>
        )}

        {/* Colour label overlay */}
        {selectedColor && !segLoading && (
          <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/80 to-transparent text-white pointer-events-none">
            <p className="text-[10px] uppercase tracking-widest mb-1 opacity-70">Live Try-On</p>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full border border-white/40" style={{ backgroundColor: selectedColor.hex }} />
              <p className="text-base font-serif">{selectedColor.name}</p>
            </div>
            <p className="text-[10px] font-mono opacity-60">{selectedColor.hex}</p>
          </div>
        )}

        {!selectedColor && (
          <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/60 to-transparent text-white pointer-events-none">
            <p className="text-xs italic opacity-70 text-center">← Tap a colour to try it on</p>
          </div>
        )}
      </div>

      {/* Controls — only shown when a colour is active */}
      {selectedColor && (
        <div className="space-y-2 px-1">
          {/* Intensity slider */}
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={13} className="text-muted-foreground flex-shrink-0" />
            <span className="text-[11px] text-muted-foreground w-16">Intensity</span>
            <input
              type="range" min={20} max={100} value={intensity}
              onChange={(e) => setIntensity(Number(e.target.value))}
              className="flex-1 h-1.5 accent-primary rounded-full cursor-pointer"
            />
            <span className="text-[11px] text-muted-foreground w-7 text-right">{intensity}%</span>
          </div>

          {/* Download recolored photo */}
          <Button
            variant="outline" size="sm"
            className="w-full text-xs gap-1.5"
            onClick={handleDownloadPhoto}
          >
            <ImageDown size={13} /> Save try-on photo
          </Button>
        </div>
      )}
    </div>
  );
}

// ── Shopping links ────────────────────────────────────────────────────────────
function ShoppingLinks({ color }: { color: ColorRecommendation }) {
  const [open, setOpen] = useState(false);

  const platformColors: Record<string, string> = {
    Amazon: "bg-orange-50 text-orange-700 border-orange-200",
    Flipkart: "bg-blue-50 text-blue-700 border-blue-200",
    "Nykaa Fashion": "bg-pink-50 text-pink-700 border-pink-200",
    Ajio: "bg-purple-50 text-purple-700 border-purple-200",
  };

  return (
    <div className="mt-2">
      <button
        onClick={(e) => { e.stopPropagation(); setOpen((v) => !v); }}
        className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-primary transition-colors w-full"
      >
        <ShoppingBag size={10} />
        <span>Shop this color</span>
        {open ? <ChevronUp size={10} className="ml-auto" /> : <ChevronDown size={10} className="ml-auto" />}
      </button>
      {open && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="mt-2 space-y-1"
          onClick={(e) => e.stopPropagation()}
        >
          {color.shoppingLinks.map((link) => (
            <a
              key={link.platform}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center justify-between gap-1 text-[10px] px-2 py-1 rounded border ${platformColors[link.platform] ?? "bg-muted text-muted-foreground border-border"}`}
            >
              <span className="font-medium">{link.platform}</span>
              <ExternalLink size={9} />
            </a>
          ))}
        </motion.div>
      )}
    </div>
  );
}

// ── Style card ────────────────────────────────────────────────────────────────
function StyleCard({ rec, icon }: { rec: StyleRecommendation; icon: React.ReactNode }) {
  return (
    <div className="flex gap-3 p-4 rounded-xl bg-muted/40 border border-border/50">
      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 text-primary">
        {icon}
      </div>
      <div>
        <p className="font-medium text-sm leading-tight mb-1">{rec.title}</p>
        <p className="text-xs text-muted-foreground leading-relaxed">{rec.description}</p>
      </div>
    </div>
  );
}

function StyleSection({ title, icon, items }: { title: string; icon: React.ReactNode; items: StyleRecommendation[] }) {
  if (!items || items.length === 0) return null;
  return (
    <div>
      <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
        {icon}{title}
      </h4>
      <div className="space-y-2">
        {items.map((rec, i) => <StyleCard key={i} rec={rec} icon={icon} />)}
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export function ResultsStep({ result, photoBase64, gender, onReset }: ResultsStepProps) {
  const { t, language } = useLanguage();
  const { toast } = useToast();
  const [selectedColor, setSelectedColor] = useState<ColorRecommendation | null>(null);

  const createSession = useCreateSkinSession();

  const handleSave = () => {
    createSession.mutate(
      { data: { imageBase64: photoBase64, gender, language, result } },
      {
        onSuccess: () => toast({ title: t.saved, description: "Session saved to history." }),
        onError: () => toast({ title: "Error", description: t.error_generic, variant: "destructive" }),
      }
    );
  };

  const handleDownload = () => {
    const styles = result.styleRecommendations;
    const allStyles = [
      ...(styles.hairstyles ?? []),
      ...(styles.beardStyles ?? []),
      ...(styles.makeupTips ?? []),
      ...(styles.lipstickShades ?? []),
      ...(styles.eyebrowTips ?? []),
      ...(styles.skincareTips ?? []),
    ];

    const html = `<!DOCTYPE html>
<html>
<head>
  <title>Skin Sync Report</title>
  <style>
    body{font-family:Georgia,serif;max-width:860px;margin:0 auto;padding:48px 32px;color:#2d1e14;background:#fdf8f3}
    h1{font-size:2.4rem;margin-bottom:4px}h2{font-size:1.4rem;margin-top:36px;border-bottom:1px solid #e4d5c3;padding-bottom:8px}
    .swatch{width:80px;height:80px;border-radius:50%;display:inline-block;border:2px solid rgba(0,0,0,.08)}
    .tone-row{display:flex;align-items:center;gap:20px;margin:16px 0}
    .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:16px;margin-top:16px}
    .card{border:1px solid #e4d5c3;border-radius:10px;overflow:hidden;background:white}
    .card-swatch{height:80px;width:100%}.card-body{padding:12px;font-size:13px}
    .score-bar{height:4px;border-radius:2px;margin:6px 0}
    .style-item{background:#fff8f3;border:1px solid #e4d5c3;border-radius:8px;padding:12px 14px;margin:8px 0}
    .tag{display:inline-block;background:#f0e8de;padding:2px 10px;border-radius:20px;font-size:12px;margin-right:6px}
  </style>
</head>
<body>
  <h1>Skin Sync Report</h1>
  <p style="color:#888;font-size:13px">Generated by Skin Sync AI</p>
  <h2>Your Skin Profile</h2>
  <div class="tone-row">
    <div class="swatch" style="background:${result.skinTone.hex}"></div>
    <div>
      <strong style="font-size:1.3rem">${result.skinTone.name}</strong>
      <div style="margin-top:6px"><span class="tag">${result.undertone} undertone</span><span class="tag">${result.faceShape} face</span></div>
      <p style="font-size:13px;margin-top:8px;color:#555">${result.description}</p>
    </div>
  </div>
  <h2>Colors to Embrace</h2>
  <div class="grid">${result.bestColors.map(c => `
    <div class="card"><div class="card-swatch" style="background:${c.hex}"></div>
    <div class="card-body"><strong>${c.name}</strong><span style="font-size:11px;color:#888">${c.hex} · Score:${c.score}%</span>
    <div class="score-bar" style="background:#22c55e;width:${c.score}%"></div>
    <p style="font-size:12px;color:#666;margin:4px 0">${c.reason}</p></div></div>`).join("")}
  </div>
  <h2>Colors to Avoid</h2>
  <div class="grid">${result.avoidColors.map(c => `
    <div class="card"><div class="card-swatch" style="background:${c.hex}"></div>
    <div class="card-body"><strong>${c.name}</strong><p style="font-size:12px;color:#666;margin:4px 0">${c.reason}</p></div></div>`).join("")}
  </div>
  ${allStyles.length > 0 ? `<h2>Style Recommendations</h2>${allStyles.map(s => `<div class="style-item"><strong>${s.title}</strong><p style="font-size:13px;color:#555;margin:0">${s.description}</p></div>`).join("")}` : ""}
</body></html>`;

    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "skin-sync-report.html"; a.click();
    URL.revokeObjectURL(url);
  };

  const styles = result.styleRecommendations;
  const hasStyles =
    (styles.hairstyles?.length ?? 0) > 0 ||
    (styles.beardStyles?.length ?? 0) > 0 ||
    (styles.makeupTips?.length ?? 0) > 0 ||
    (styles.lipstickShades?.length ?? 0) > 0 ||
    (styles.eyebrowTips?.length ?? 0) > 0 ||
    (styles.skincareTips?.length ?? 0) > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-5xl mx-auto w-full"
    >
      <div className="flex flex-col lg:flex-row gap-8">

        {/* ── Left Column ── */}
        <div className="w-full lg:w-1/3 space-y-5">

          {/* Skin tone card */}
          <Card className="p-6">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4">{t.detected_tone}</h3>
            <div className="flex items-center gap-4 mb-3">
              <div
                className="w-16 h-16 rounded-full shadow-inner border border-black/10 flex-shrink-0"
                style={{ backgroundColor: result.skinTone.hex }}
              />
              <div>
                <h4 className="text-xl font-serif leading-tight">{result.skinTone.name}</h4>
                <div className="flex flex-wrap gap-1 mt-2">
                  <Badge variant="outline" className="capitalize text-[10px]">{result.undertone} undertone</Badge>
                  <Badge variant="outline" className="capitalize text-[10px]">
                    {FACE_SHAPE_ICONS[result.faceShape] ?? ""} {result.faceShape} face
                  </Badge>
                </div>
              </div>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{result.description}</p>
          </Card>

          {/* Smart Try-On Panel */}
          <TryOnPanel photoBase64={photoBase64} selectedColor={selectedColor} />

          {/* Action buttons */}
          <div className="flex flex-col gap-2">
            <Button className="w-full" size="lg" onClick={handleSave} disabled={createSession.isPending}>
              {createSession.isPending
                ? <><RefreshCw className="mr-2 animate-spin" size={16} />{t.saving}</>
                : <><Save className="mr-2" size={16} />{t.save_session}</>}
            </Button>
            <Button variant="outline" className="w-full" size="lg" onClick={handleDownload}>
              <Download className="mr-2" size={16} />{t.download_report}
            </Button>
            <Button variant="ghost" className="w-full text-muted-foreground" onClick={onReset}>
              Start Over
            </Button>
          </div>
        </div>

        {/* ── Right Column ── */}
        <div className="w-full lg:w-2/3 space-y-10">

          {/* Best Colors */}
          <div>
            <h3 className="text-2xl font-serif mb-5 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500" />{t.best_colors}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {result.bestColors.map((color, i) => (
                <motion.div
                  key={color.hex}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  onClick={() => setSelectedColor(color.hex === selectedColor?.hex ? null : color)}
                  className={`group cursor-pointer rounded-xl overflow-hidden border transition-all hover:-translate-y-1 hover:shadow-lg ${
                    selectedColor?.hex === color.hex
                      ? "ring-2 ring-primary border-primary shadow-md"
                      : "border-border/50"
                  }`}
                >
                  <div className="h-20 w-full relative" style={{ backgroundColor: color.hex }}>
                    {selectedColor?.hex === color.hex && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                        <div className="w-6 h-6 rounded-full bg-white/90 flex items-center justify-center">
                          <span className="text-[10px] font-bold text-primary">✓</span>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="p-3 bg-card">
                    <p className="font-medium text-sm leading-tight">{color.name}</p>
                    <p className="text-[10px] text-muted-foreground font-mono mb-2">{color.hex}</p>
                    <div className="w-full h-1 bg-muted rounded-full overflow-hidden mb-1">
                      <div className="h-full bg-green-500 rounded-full" style={{ width: `${color.score}%` }} />
                    </div>
                    <p className="text-[10px] text-muted-foreground leading-tight mb-1">{color.reason}</p>
                    {color.shoppingLinks?.length > 0 && <ShoppingLinks color={color} />}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Avoid Colors */}
          <div>
            <h3 className="text-2xl font-serif mb-5 flex items-center gap-2 text-muted-foreground">
              <span className="w-2 h-2 rounded-full bg-destructive/60" />{t.avoid_colors}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {result.avoidColors.map((color, i) => (
                <motion.div
                  key={color.hex}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: (result.bestColors.length + i) * 0.06 }}
                  onClick={() => setSelectedColor(color.hex === selectedColor?.hex ? null : color)}
                  className={`cursor-pointer rounded-xl overflow-hidden border transition-all hover:shadow-md opacity-75 hover:opacity-100 ${
                    selectedColor?.hex === color.hex
                      ? "ring-2 ring-destructive/50 border-destructive/50"
                      : "border-border/50 bg-muted/20"
                  }`}
                >
                  <div className="h-14 w-full" style={{ backgroundColor: color.hex }} />
                  <div className="p-3">
                    <p className="font-medium text-xs leading-tight">{color.name}</p>
                    <p className="text-[10px] text-muted-foreground leading-tight mt-1">{color.reason}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Style Recommendations */}
          {hasStyles && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
              <h3 className="text-2xl font-serif mb-6 flex items-center gap-2">
                <Sparkles size={20} className="text-primary" />Style Recommendations
              </h3>
              <div className="space-y-6">
                <StyleSection title="Hairstyles for Your Face Shape" icon={<Scissors size={14} />} items={styles.hairstyles ?? []} />
                {gender === "male" && <StyleSection title="Beard Styles" icon={<span className="text-xs">✦</span>} items={styles.beardStyles ?? []} />}
                {gender === "female" && <StyleSection title="Makeup Tips" icon={<Sparkles size={14} />} items={styles.makeupTips ?? []} />}
                {gender === "female" && <StyleSection title="Lipstick Shades" icon={<Heart size={14} />} items={styles.lipstickShades ?? []} />}
                {gender === "female" && <StyleSection title="Eyebrow Shaping" icon={<span className="text-xs">⌒</span>} items={styles.eyebrowTips ?? []} />}
                <StyleSection title="Skincare for Your Tone" icon={<Leaf size={14} />} items={styles.skincareTips ?? []} />
              </div>
            </motion.div>
          )}

        </div>
      </div>
    </motion.div>
  );
}
