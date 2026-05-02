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
  SlidersHorizontal, ImageDown, Shirt, FileImage, FileText, FileType,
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

// ── Curated style image library ───────────────────────────────────────────────
const HAIRSTYLE_IMAGES: Record<string, { male: string[]; female: string[] }> = {
  oval: {
    male: [
      "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=200&h=200&fit=crop&q=80",
      "https://images.unsplash.com/photo-1552374196-c4e7ffc6e126?w=200&h=200&fit=crop&q=80",
      "https://images.unsplash.com/photo-1534308143481-c55f00be8bd7?w=200&h=200&fit=crop&q=80",
    ],
    female: [
      "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=200&h=200&fit=crop&q=80",
      "https://images.unsplash.com/photo-1504703395950-b89145a5425b?w=200&h=200&fit=crop&q=80",
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop&q=80",
    ],
  },
  round: {
    male: [
      "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=200&h=200&fit=crop&q=80",
      "https://images.unsplash.com/photo-1612774412771-005bf24d7da7?w=200&h=200&fit=crop&q=80",
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&h=200&fit=crop&q=80",
    ],
    female: [
      "https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=200&h=200&fit=crop&q=80",
      "https://images.unsplash.com/photo-1485178575877-1a13bf489dfe?w=200&h=200&fit=crop&q=80",
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop&q=80",
    ],
  },
  square: {
    male: [
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&h=200&fit=crop&q=80",
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop&q=80",
      "https://images.unsplash.com/photo-1567894340315-735d7c361db0?w=200&h=200&fit=crop&q=80",
    ],
    female: [
      "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=200&h=200&fit=crop&q=80",
      "https://images.unsplash.com/photo-1504703395950-b89145a5425b?w=200&h=200&fit=crop&q=80",
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&q=80",
    ],
  },
  heart: {
    male: [
      "https://images.unsplash.com/photo-1567894340315-735d7c361db0?w=200&h=200&fit=crop&q=80",
      "https://images.unsplash.com/photo-1552374196-c4e7ffc6e126?w=200&h=200&fit=crop&q=80",
      "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=200&h=200&fit=crop&q=80",
    ],
    female: [
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&q=80",
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop&q=80",
      "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=200&h=200&fit=crop&q=80",
    ],
  },
  diamond: {
    male: [
      "https://images.unsplash.com/photo-1552374196-c4e7ffc6e126?w=200&h=200&fit=crop&q=80",
      "https://images.unsplash.com/photo-1534308143481-c55f00be8bd7?w=200&h=200&fit=crop&q=80",
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop&q=80",
    ],
    female: [
      "https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=200&h=200&fit=crop&q=80",
      "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=200&h=200&fit=crop&q=80",
      "https://images.unsplash.com/photo-1485178575877-1a13bf489dfe?w=200&h=200&fit=crop&q=80",
    ],
  },
  oblong: {
    male: [
      "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=200&h=200&fit=crop&q=80",
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&h=200&fit=crop&q=80",
      "https://images.unsplash.com/photo-1552374196-c4e7ffc6e126?w=200&h=200&fit=crop&q=80",
    ],
    female: [
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop&q=80",
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop&q=80",
      "https://images.unsplash.com/photo-1504703395950-b89145a5425b?w=200&h=200&fit=crop&q=80",
    ],
  },
};

const BEARD_IMAGES = [
  "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=200&h=200&fit=crop&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop&q=80",
  "https://images.unsplash.com/photo-1607746882042-944635dfe10e?w=200&h=200&fit=crop&q=80",
];

const SKINCARE_IMAGES = [
  "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=200&h=200&fit=crop&q=80",
  "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=200&h=200&fit=crop&q=80",
  "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=200&h=200&fit=crop&q=80",
  "https://images.unsplash.com/photo-1576426863848-c21f53c60b19?w=200&h=200&fit=crop&q=80",
  "https://images.unsplash.com/photo-1600428853876-fb4bce5e9f37?w=200&h=200&fit=crop&q=80",
];

const MAKEUP_IMAGES = [
  "https://images.unsplash.com/photo-1526045431048-f857369baa0f?w=200&h=200&fit=crop&q=80",
  "https://images.unsplash.com/photo-1571781926291-c226a68b4da8?w=200&h=200&fit=crop&q=80",
  "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=200&h=200&fit=crop&q=80",
];

const LIPSTICK_IMAGES = [
  "https://images.unsplash.com/photo-1586495777744-4e6232bf2463?w=200&h=200&fit=crop&q=80",
  "https://images.unsplash.com/photo-1519415387722-a1c3bbef716c?w=200&h=200&fit=crop&q=80",
];

// ── Canvas-based smart colour try-on ─────────────────────────────────────────
function toLinear(c: number): number {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}
// suppress unused warning – kept for future luminance math
void toLinear;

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

function hue2rgb(p: number, q: number, t: number) {
  if (t < 0) t += 1;
  if (t > 1) t -= 1;
  if (t < 1 / 6) return p + (q - p) * 6 * t;
  if (t < 1 / 2) return q;
  if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
  return p;
}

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

function rgbToHex(r: number, g: number, b: number): string {
  return "#" + [r, g, b].map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0")).join("");
}

/**
 * BFS flood-fill background mask seeded from all border pixels.
 * Returns a Uint8Array (1 = background, 0 = person/foreground).
 */
function buildBgMask(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  tolerance = 42
): Uint8Array {
  const total = width * height;
  const mask    = new Uint8Array(total);
  const visited = new Uint8Array(total);

  const r = (i: number) => data[i * 4];
  const g = (i: number) => data[i * 4 + 1];
  const b = (i: number) => data[i * 4 + 2];
  const tolSq = tolerance * tolerance;

  const queue = new Int32Array(total);
  let head = 0, tail = 0;

  const push = (idx: number) => {
    if (visited[idx]) return;
    visited[idx] = 1;
    mask[idx]    = 1;
    queue[tail++] = idx;
  };

  for (let px = 0; px < width;  px++) push(px);
  for (let px = 0; px < width;  px++) push((height - 1) * width + px);
  for (let py = 1; py < height - 1; py++) push(py * width);
  for (let py = 1; py < height - 1; py++) push(py * width + width - 1);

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

  const bgMask = buildBgMask(data, width, height, 42);

  const [tr, tg, tb] = hexToRgb(targetHex);
  const [th, ts]     = rgbToHsl(tr, tg, tb);

  for (let py = 0; py < height; py++) {
    const ny = py / height;
    let vWeight: number;
    if      (ny < 0.32)  continue;
    else if (ny < 0.46)  vWeight = (ny - 0.32) / 0.14;
    else if (ny <= 0.88) vWeight = 1.0;
    else                 vWeight = Math.max(0, (1.0 - ny) / 0.12);
    if (vWeight < 0.02) continue;

    for (let px = 0; px < width; px++) {
      const idx = py * width + px;
      if (bgMask[idx]) continue;

      const hDist = Math.abs(px / width - 0.5) * 2;
      if (hDist >= 0.95) continue;
      const hWeight = Math.pow(Math.cos((hDist * Math.PI) / 2), 4);
      const spatialWeight = hWeight * vWeight;
      if (spatialWeight < 0.04) continue;

      const i = idx * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const [, pixSat, pixLit] = rgbToHsl(r, g, b);
      if (pixSat >= 0.22) continue;

      const satBlend   = 1.0 - pixSat / 0.22;
      const totalBlend = spatialWeight * satBlend;
      if (totalBlend < 0.02) continue;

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
      _segmenterPromise = null;
      throw err;
    });
  }
  return _segmenterPromise;
}

function sampleMaskBilinear(
  mask: Float32Array, mw: number, mh: number,
  u: number, v: number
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

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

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
      const conf = sampleMaskBilinear(clothesMask, maskWidth, maskHeight, u, v);
      if (conf < 0.15) continue;

      const feathered = smoothstep(0.15, 0.45, conf);
      const blend     = feathered * intensity;
      if (blend < 0.01) continue;

      const i = (py * width + px) * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const [, , pixLit] = rgbToHsl(r, g, b);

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

// ── Hair colour try-on ────────────────────────────────────────────────────────
function applyHairColour(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  targetHex: string,
  width: number,
  height: number,
  hairMask: Float32Array,
  maskWidth: number,
  maskHeight: number,
  intensity = 0.9
) {
  ctx.drawImage(img, 0, 0, width, height);
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const [tr, tg, tb] = hexToRgb(targetHex);
  const [th, ts, tl] = rgbToHsl(tr, tg, tb);
  for (let py = 0; py < height; py++) {
    const v = py / (height - 1);
    for (let px = 0; px < width; px++) {
      const u = px / (width - 1);
      const conf = sampleMaskBilinear(hairMask, maskWidth, maskHeight, u, v);
      if (conf < 0.25) continue;
      const feathered = smoothstep(0.25, 0.55, conf);
      const blend = feathered * intensity;
      if (blend < 0.01) continue;
      const i = (py * width + px) * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const [, , pixLit] = rgbToHsl(r, g, b);
      // Keep relative lightness (highlights/shadows) — blend 65% original + 35% target
      const blendedLit = pixLit * 0.65 + tl * 0.35;
      const newSat = Math.min(1, ts * 0.85);
      const [nr, ng, nb] = hslToRgb(th, newSat, blendedLit);
      data[i]     = Math.round(r + (nr - r) * blend);
      data[i + 1] = Math.round(g + (ng - g) * blend);
      data[i + 2] = Math.round(b + (nb - b) * blend);
    }
  }
  ctx.putImageData(imageData, 0, 0);
}

// ── Beard colour try-on ───────────────────────────────────────────────────────
function applyBeardColour(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  targetHex: string,
  width: number,
  height: number,
  faceSkinMask: Float32Array,
  maskWidth: number,
  maskHeight: number,
  intensity = 0.75
) {
  ctx.drawImage(img, 0, 0, width, height);
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const [tr, tg, tb] = hexToRgb(targetHex);
  const [th, ts] = rgbToHsl(tr, tg, tb);
  for (let py = 0; py < height; py++) {
    const ny = py / height;
    // Beard occupies lower face: ~50%-93% of image height
    if (ny < 0.50 || ny > 0.93) continue;
    // Vertical weight — increases toward chin, softer at upper lip
    const vWeight = smoothstep(0.50, 0.68, ny) * smoothstep(0.93, 0.80, ny);
    if (vWeight < 0.05) continue;
    const v = py / (height - 1);
    for (let px = 0; px < width; px++) {
      const nx = px / width;
      // Horizontal: beard in centre 72% of width
      const hDist = Math.abs(nx - 0.5) * 2;
      if (hDist > 0.72) continue;
      const hWeight = Math.pow(1 - hDist / 0.72, 0.6);
      const u = px / (width - 1);
      const conf = sampleMaskBilinear(faceSkinMask, maskWidth, maskHeight, u, v);
      if (conf < 0.28) continue;
      const feathered = smoothstep(0.28, 0.55, conf);
      const blend = feathered * vWeight * hWeight * intensity;
      if (blend < 0.02) continue;
      const i = (py * width + px) * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const [, , pixLit] = rgbToHsl(r, g, b);
      // Beards look natural when capped darker
      const cappedLit = Math.min(pixLit, 0.48);
      const litFactor = Math.max(0.35, 1 - pixLit * 0.6);
      const newSat = Math.min(0.75, ts * litFactor);
      const [nr, ng, nb] = hslToRgb(th, newSat, cappedLit);
      data[i]     = Math.round(r + (nr - r) * blend);
      data[i + 1] = Math.round(g + (ng - g) * blend);
      data[i + 2] = Math.round(b + (nb - b) * blend);
    }
  }
  ctx.putImageData(imageData, 0, 0);
}

// ── Hair & beard colour palettes ──────────────────────────────────────────────
const HAIR_COLORS: { hex: string; name: string }[] = [
  // Natural blacks & browns
  { hex: "#0A0A0A", name: "Jet Black" },
  { hex: "#1C0A00", name: "Blue-Black" },
  { hex: "#2C1503", name: "Darkest Brown" },
  { hex: "#3B1F0A", name: "Dark Brown" },
  { hex: "#5C3317", name: "Medium Brown" },
  { hex: "#7B4F2E", name: "Light Brown" },
  { hex: "#9B6B3A", name: "Warm Brown" },
  // Blonde
  { hex: "#B8864E", name: "Dark Blonde" },
  { hex: "#C8A96E", name: "Dirty Blonde" },
  { hex: "#DBC08A", name: "Honey Blonde" },
  { hex: "#E8D5A3", name: "Golden Blonde" },
  { hex: "#F5ECD4", name: "Platinum Blonde" },
  // Auburn & reds
  { hex: "#6B2737", name: "Deep Burgundy" },
  { hex: "#7B2D2D", name: "Dark Auburn" },
  { hex: "#8B3A2A", name: "Auburn" },
  { hex: "#A0522D", name: "Copper Auburn" },
  { hex: "#B5651D", name: "Copper" },
  // Gray & silver
  { hex: "#A8A8A8", name: "Light Gray" },
  { hex: "#808080", name: "Medium Gray" },
  { hex: "#5A5A5A", name: "Dark Gray" },
  { hex: "#F0F0F0", name: "Silver White" },
  // Fashion colours
  { hex: "#4A0E8F", name: "Deep Violet" },
  { hex: "#B5179E", name: "Magenta" },
  { hex: "#F72585", name: "Hot Pink" },
  { hex: "#FF4500", name: "Fire Red" },
  { hex: "#1B4332", name: "Forest Green" },
  { hex: "#0066CC", name: "Electric Blue" },
  { hex: "#00B4D8", name: "Teal Blue" },
];

const BEARD_COLORS: { hex: string; name: string }[] = [
  { hex: "#0A0A0A", name: "Jet Black" },
  { hex: "#2C1503", name: "Dark Brown" },
  { hex: "#5C3317", name: "Medium Brown" },
  { hex: "#9B6B3A", name: "Light Brown" },
  { hex: "#B8860B", name: "Golden Brown" },
  { hex: "#8B3A2A", name: "Auburn" },
  { hex: "#B5651D", name: "Red Copper" },
  { hex: "#808080", name: "Salt & Pepper" },
  { hex: "#5A5A5A", name: "Dark Gray" },
  { hex: "#F0F0F0", name: "White Silver" },
];

// ── Lip colour try-on ─────────────────────────────────────────────────────────
function applyLipColour(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  targetHex: string,
  width: number,
  height: number,
  faceSkinMask: Float32Array,
  maskWidth: number,
  maskHeight: number,
  intensity = 0.88
) {
  ctx.drawImage(img, 0, 0, width, height);
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const [tr, tg, tb] = hexToRgb(targetHex);
  const [th, ts, tl] = rgbToHsl(tr, tg, tb);
  for (let py = 0; py < height; py++) {
    const ny = py / height;
    // Lip zone: 62%–83% of face height
    if (ny < 0.61 || ny > 0.83) continue;
    // Bell-curve weight centred at 72%
    const vDist = Math.abs(ny - 0.72) / 0.075;
    const vWeight = Math.exp(-vDist * vDist * 0.8);
    if (vWeight < 0.05) continue;
    const v = py / (height - 1);
    for (let px = 0; px < width; px++) {
      const nx = px / width;
      // Lips span ~36% of width centred
      const hDist = Math.abs(nx - 0.5) / 0.18;
      if (hDist > 1.0) continue;
      const hWeight = Math.pow(Math.max(0, 1 - hDist * hDist), 1.5);
      if (hWeight < 0.05) continue;
      const u = px / (width - 1);
      const conf = sampleMaskBilinear(faceSkinMask, maskWidth, maskHeight, u, v);
      if (conf < 0.22) continue;
      const feathered = smoothstep(0.22, 0.50, conf);
      const blend = feathered * vWeight * hWeight * intensity;
      if (blend < 0.03) continue;
      const i = (py * width + px) * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const [, , pixLit] = rgbToHsl(r, g, b);
      // Vivid lip colour: 45% original lightness + 55% target
      const blendedLit = pixLit * 0.45 + tl * 0.55;
      const newSat = Math.min(1, ts * 1.05);
      const [nr, ng, nb] = hslToRgb(th, newSat, blendedLit);
      data[i]     = Math.round(r + (nr - r) * blend);
      data[i + 1] = Math.round(g + (ng - g) * blend);
      data[i + 2] = Math.round(b + (nb - b) * blend);
    }
  }
  ctx.putImageData(imageData, 0, 0);
}

// ── Lip colour palette ────────────────────────────────────────────────────────
const LIP_COLORS: { hex: string; name: string }[] = [
  // Nudes
  { hex: "#EFC4B0", name: "Bare Nude" },
  { hex: "#E8A882", name: "Warm Nude" },
  { hex: "#D4956A", name: "Medium Nude" },
  { hex: "#C07850", name: "Deep Nude" },
  { hex: "#B87060", name: "Mocha Nude" },
  { hex: "#9B7060", name: "Taupe Nude" },
  // Pinks
  { hex: "#FFAEC9", name: "Baby Pink" },
  { hex: "#E8799A", name: "Blush Pink" },
  { hex: "#D6527A", name: "Rose Pink" },
  { hex: "#C93B6B", name: "Hot Pink" },
  { hex: "#D4485A", name: "Watermelon" },
  { hex: "#C06080", name: "Dusty Rose Lip" },
  // Reds
  { hex: "#C8001A", name: "Classic Red" },
  { hex: "#AA0010", name: "Deep Red" },
  { hex: "#CC2200", name: "Tomato Red" },
  { hex: "#B03040", name: "Berry Red" },
  { hex: "#D43858", name: "Rose Red" },
  // Berries & plums
  { hex: "#882250", name: "Deep Berry" },
  { hex: "#6A1840", name: "Dark Plum" },
  { hex: "#9A2850", name: "Cherry" },
  { hex: "#7A3058", name: "Mauve Berry" },
  // Corals & oranges
  { hex: "#E86050", name: "Coral" },
  { hex: "#D05038", name: "Burnt Coral" },
  { hex: "#C85A38", name: "Terracotta Lip" },
  // Browns
  { hex: "#8B4A38", name: "Dark Chocolate" },
  { hex: "#9A5A42", name: "Cinnamon" },
  { hex: "#B06848", name: "Cognac" },
  // Fashion
  { hex: "#E84A80", name: "Fuchsia" },
  { hex: "#C800A0", name: "Magenta" },
  { hex: "#A0005A", name: "Dark Magenta" },
];

// ── Authentic 12-season palette library (decoded from colorwise.me) ───────────
const SEASON_PALETTES: Record<string, {
  group: "Spring" | "Summer" | "Autumn" | "Winter";
  badge: string;
  palette: string[];   // 25 authentic swatches
  description: string;
}> = {
  "Clear Spring": {
    group: "Spring", badge: "🌸",
    palette: ["#FFF9D7","#FCE300","#FDD26E","#FFCD00","#FFB81C","#FDAA63","#FF8200","#FF8D6D","#DA291C","#E40046","#D539B5","#A77BCA","#963CBD","#84329B","#00558C","#007FA3","#0087AE","#008EAA","#00A499","#77C5D5","#D0DF00","#A6631B","#BE5400","#5C462B","#453536"],
    description: "You radiate warm, vivid clarity — bright yellows, vivid oranges, clear corals, electric aquas, and deep jewel blues all ignite on you.",
  },
  "Warm Spring": {
    group: "Spring", badge: "🌸",
    palette: ["#FCE300","#FDD26E","#FFCD00","#FFB81C","#F0B323","#D4C304","#C4D600","#A9C23F","#A8AD00","#74AA50","#6CC24A","#009F4D","#00A499","#2DCCD3","#6DCDB8","#9595D2","#963CBD","#DA291C","#B46A55","#EC5037","#A6631B","#FF8200","#FF8F1C","#FDAA63","#FFA38B"],
    description: "Your warmth glows — golden yellows, fresh warm greens, vibrant oranges, peachy corals, and aqua blues all come alive on your sun-kissed complexion.",
  },
  "Light Spring": {
    group: "Spring", badge: "🌸",
    palette: ["#FFF9D7","#F1EB9C","#F5E1A4","#F8CFA9","#FCC89B","#D9EA9A","#D0DEBB","#A5DFD3","#A4DBE8","#9BCBEB","#C5B4E3","#D7A9E3","#FBDB65","#CAC7A7","#D3BC8D","#D9B48F","#FDAA63","#CDA077","#C0A392","#FF8D6D","#FAAA8D","#9595D2","#2DCCD3","#6DCDB8","#6CC24A"],
    description: "Your delicate warmth shines through pastels — creamy ivories, soft peaches, pale aquas, light mints, and warm lavenders form your ethereal palette.",
  },
  "Soft Summer": {
    group: "Summer", badge: "☁️",
    palette: ["#F1BDC8","#FFA3B5","#9BCBEB","#6DCDB8","#9CAF88","#A39382","#C4A4A7","#D592AA","#F65275","#808286","#A277A6","#A05EB5","#A15A95","#86647A","#7C6992","#57728B","#5C82A5","#779FB5","#9BB8D3","#71C5E8","#A7A2C3","#9595D2","#009CA6","#484A51","#A83D72"],
    description: "Your cool softness is your strength — muted roses, dusty mauves, powder blues, grayed lavenders, and soft teals blend with quiet sophistication.",
  },
  "Cool Summer": {
    group: "Summer", badge: "☁️",
    palette: ["#F395C7","#BCBDBE","#C4A4A7","#F57EB6","#E277CD","#C964CF","#A277A6","#808286","#00A376","#00B0B9","#00A9E0","#71C5E8","#57728B","#0077C8","#7965B2","#963CBD","#93328E","#AC145A","#BF0D3E","#E31C79","#EF60A3","#007681","#006F62","#484A51","#003057"],
    description: "Your true cool beauty shines in pinks, lavenders, deep plums, cool blues, and teal-greens — never warm or golden, always crisp and cool.",
  },
  "Light Summer": {
    group: "Summer", badge: "☁️",
    palette: ["#C6DAE7","#99D6EA","#9BCBEB","#B8C9E1","#ECB3CB","#DD9CDF","#C4BFB6","#CDB5A7","#A39382","#F67599","#F57EB6","#CF92B7","#AD96DC","#9595D2","#6787B7","#808286","#C964CF","#A05EB5","#57728B","#3E6991","#9BB8D3","#71C5E8","#5BC2E7","#6DCDB8","#26D07C"],
    description: "You are ethereally light and cool — powder blues, pale pinks, soft seafoam, light lavenders, and misty periwinkles flatter your delicate, porcelain-cool coloring.",
  },
  "Soft Autumn": {
    group: "Autumn", badge: "🍂",
    palette: ["#F5E1A4","#FCD299","#DFD1A7","#BBC592","#A3AA83","#A09958","#899064","#94795D","#B58150","#DB864E","#AE8A79","#C26E60","#956C58","#946037","#C05131","#7C4D3A","#52463F","#487A7B","#507F70","#009F4D","#6BCABA","#CDA788","#D9B48F","#FDAA63","#CBA052"],
    description: "Your warmth is gentle and muted — warm taupes, dusty golds, terracotta, soft jade, and muted earth tones blend with graceful, understated richness.",
  },
  "Warm Autumn": {
    group: "Autumn", badge: "🍂",
    palette: ["#FFCD00","#B4A91F","#B89D18","#A09958","#8F993E","#5E7E29","#7A7256","#A07400","#A6631B","#946037","#9D4815","#7C4D3A","#9A3324","#5C462B","#C4622D","#EC5037","#EF7200","#F68D2E","#D69A2D","#6BCABA","#00BFB3","#009F4D","#00778B","#046A38","#205C40"],
    description: "Rich, golden, and earthy — golden yellows, warm rusts, bronze, olive greens, and spice tones bring out your warm autumn glow to perfection.",
  },
  "Deep Autumn": {
    group: "Autumn", badge: "🍂",
    palette: ["#C4D600","#DAAA00","#FF8200","#C4622D","#BE4D00","#EC5037","#7C4D3A","#9A3324","#63513D","#5C462B","#5D6439","#67823A","#009F4D","#00A3AD","#0087AE","#007FA3","#007680","#005A70","#963CBD","#890C58","#643335","#7C2529","#5C068C","#A07400","#00594C"],
    description: "Deep, intense, and earthy — rich oranges, deep rusts, hunter greens, dark teal, warm browns, and spice burgundy reveal the full intensity of your deep warm coloring.",
  },
  "Clear Winter": {
    group: "Winter", badge: "❄️",
    palette: ["#FEFEFE","#C8D8EB","#F395C7","#00A3E1","#0096CA","#0087AE","#0086D6","#0077C8","#0057B8","#004B87","#003DA5","#2D389B","#87189D","#A51890","#AA0061","#C6007E","#E00885","#E3006D","#E40046","#CE0037","#C724B1","#963CBD","#009775","#00594C","#131413"],
    description: "Brilliantly cool and vivid — icy white, sky blue, vivid pink, cobalt, true blue, fuchsia, emerald, and pure black create your striking high-contrast palette.",
  },
  "Cool Winter": {
    group: "Winter", badge: "❄️",
    palette: ["#FEFEFE","#99D6EA","#F8E59A","#F395C7","#59CBE8","#9BB8D3","#00A3E1","#808286","#009775","#00B0B9","#0082BA","#0086D6","#0072CE","#0057B8","#004B87","#484A51","#84329B","#963CBD","#C724B1","#DA1884","#E3006D","#CE0037","#AA0061","#890C58","#131413"],
    description: "Icy and cool with rosy depth — soft icy blues, cool pinks, deep plums, cobalt, midnight navy, and crisp whites define your true cool winter beauty.",
  },
  "Deep Winter": {
    group: "Winter", badge: "❄️",
    palette: ["#FEFEFE","#B8C9E1","#0096CA","#0086D6","#007FA3","#00617F","#0057B8","#004B87","#84329B","#963CBD","#C724B1","#DA1884","#E3006D","#CE0037","#AA0061","#991E68","#890C58","#5C068C","#009775","#009F4D","#00594C","#002D72","#001E62","#131413","#341902"],
    description: "Dramatically deep and cool — deep navy, dark teal, rich purple, midnight blue, emerald, and stark white create your powerful, high-contrast winter intensity.",
  },
};

// ── 12-season classifier ───────────────────────────────────────────────────────
function getColorSeason(undertone: string, hex: string): {
  season: "Spring" | "Summer" | "Autumn" | "Winter";
  subSeason: string;
  badge: string;
  palette: string[];
  description: string;
} {
  const [r, g, b] = hexToRgb(hex);
  const lum  = 0.2126 * (r / 255) + 0.7152 * (g / 255) + 0.0722 * (b / 255);
  const [, sat] = rgbToHsl(r, g, b);

  const isLight  = lum > 0.46;
  const isDeep   = lum < 0.22;
  const isBright = sat > 0.40;
  const isMuted  = sat < 0.22;

  let key: string;

  if (undertone === "warm") {
    if (isDeep)         key = "Deep Autumn";
    else if (isMuted)   key = "Soft Autumn";
    else if (isLight && isBright) key = "Clear Spring";
    else if (isLight)   key = "Light Spring";
    else if (isBright)  key = "Warm Spring";
    else                key = "Warm Autumn";
  } else if (undertone === "cool") {
    if (isDeep)         key = "Deep Winter";
    else if (isBright)  key = "Clear Winter";
    else if (isLight && isMuted)  key = "Light Summer";
    else if (isLight)   key = "Cool Summer";
    else if (isMuted)   key = "Soft Summer";
    else                key = "Cool Winter";
  } else {
    // neutral — lean by luminance + saturation
    if (isDeep && !isMuted)        key = "Deep Winter";
    else if (isDeep)               key = "Deep Autumn";
    else if (isLight && isBright)  key = "Clear Spring";
    else if (isLight && isMuted)   key = "Light Summer";
    else if (isLight)              key = "Light Spring";
    else if (isBright)             key = "Warm Spring";
    else if (isMuted)              key = "Soft Summer";
    else                           key = "Soft Autumn";
  }

  const s = SEASON_PALETTES[key];
  return { season: s.group, subSeason: key, badge: s.badge, palette: s.palette, description: s.description };
}

// ── Smart pants coordination — hue-based, 6 unique suggestions per shirt ─────
function computePantsColors(
  shirtHex: string,
  undertone: "warm" | "cool" | "neutral"
): Array<{ hex: string; name: string; description: string }> {
  const [r, g, b] = hexToRgb(shirtHex);
  const [h] = rgbToHsl(r, g, b);
  const hDeg = Math.round(h * 360);

  // Hue buckets → curated matching pants
  type PantsSuggestion = { hex: string; name: string; description: string };
  let suggestions: PantsSuggestion[];

  if (hDeg >= 330 || hDeg < 20) {
    // Red / deep pink shirts
    suggestions = [
      { hex: "#1F2D3D", name: "Deep Navy",       description: "Classic contrast — navy is red's perfect partner" },
      { hex: "#F5F0E8", name: "Cream / Ivory",   description: "Soft, feminine pairing — brightens the red" },
      { hex: "#2E2E2E", name: "Charcoal Grey",   description: "Sophisticated, urban combination" },
      { hex: "#4A3728", name: "Dark Chocolate",  description: "Warm earthy depth for a rich autumn look" },
      { hex: "#8B7355", name: "Khaki Tan",       description: "Relaxed, military-casual style" },
      { hex: "#191970", name: "Midnight Blue",   description: "Bold jewel-tone pairing for evening" },
    ];
  } else if (hDeg >= 20 && hDeg < 45) {
    // Orange / burnt orange shirts
    suggestions = [
      { hex: "#1F2D3D", name: "Deep Navy",       description: "Cool navy anchors the warm orange perfectly" },
      { hex: "#2E2E2E", name: "Charcoal",        description: "Urban & grounded — lets the orange pop" },
      { hex: "#4A3728", name: "Dark Brown",      description: "Earthy autumn harmony" },
      { hex: "#F5F5DC", name: "Cream / Beige",  description: "Fresh, warm pairing for casual days" },
      { hex: "#036B52", name: "Forest Green",   description: "Nature-inspired contrast — unexpected & stylish" },
      { hex: "#5C4827", name: "Warm Chocolate", description: "Rich warm tonal look" },
    ];
  } else if (hDeg >= 45 && hDeg < 75) {
    // Yellow / golden shirts
    suggestions = [
      { hex: "#1A1A1A", name: "Black",           description: "High-fashion contrast — yellow on black is iconic" },
      { hex: "#1F2D3D", name: "Deep Navy",       description: "Classic nautical-inspired pairing" },
      { hex: "#2E2E2E", name: "Charcoal Grey",   description: "Modern, editorial combination" },
      { hex: "#3D2B1F", name: "Warm Brown",      description: "Natural, earthy harmony" },
      { hex: "#4A5568", name: "Slate Grey",      description: "Understated cool base for a bright top" },
      { hex: "#036B52", name: "Olive Green",     description: "Analogous warm palette — effortlessly stylish" },
    ];
  } else if (hDeg >= 75 && hDeg < 150) {
    // Green family shirts
    suggestions = [
      { hex: "#3D2B1F", name: "Rich Brown",      description: "Natural earthy pairing — green on brown is iconic" },
      { hex: "#8B7355", name: "Camel / Tan",     description: "Safari-inspired warmth — always elegant" },
      { hex: "#1F2D3D", name: "Navy Blue",       description: "Complementary contrast — nautical & fresh" },
      { hex: "#F5F0E8", name: "Cream White",     description: "Clean, airy combination" },
      { hex: "#4A3728", name: "Dark Chocolate",  description: "Deep earthy balance" },
      { hex: "#2E2E2E", name: "Charcoal",        description: "Sophisticated neutral anchor" },
    ];
  } else if (hDeg >= 150 && hDeg < 200) {
    // Teal / turquoise shirts
    suggestions = [
      { hex: "#F5F0E8", name: "Cream / White",   description: "Crisp, fresh contrast with teal" },
      { hex: "#3D2B1F", name: "Warm Brown",      description: "Earthy contrast brings warmth" },
      { hex: "#9B8B6F", name: "Warm Khaki",      description: "Relaxed, beach-inspired style" },
      { hex: "#2E2E2E", name: "Charcoal",        description: "Urban sophistication" },
      { hex: "#1A1A1A", name: "Black",           description: "Bold, high-contrast statement" },
      { hex: "#8B7355", name: "Sandy Tan",       description: "Tropical, effortless combination" },
    ];
  } else if (hDeg >= 200 && hDeg < 265) {
    // Blue family shirts
    suggestions = [
      { hex: "#F5F0E8", name: "Cream / Beige",  description: "Timeless blue-and-beige pairing" },
      { hex: "#8B7355", name: "Khaki Tan",       description: "Preppy, polished look" },
      { hex: "#2E2E2E", name: "Charcoal Grey",   description: "Monochromatic sleek combination" },
      { hex: "#3D2B1F", name: "Brown",           description: "Warm richness against cool blue" },
      { hex: "#F5F5DC", name: "Light Linen",     description: "Casual summer-ready style" },
      { hex: "#1A1A1A", name: "Black",           description: "Classic blue and black — forever stylish" },
    ];
  } else if (hDeg >= 265 && hDeg < 300) {
    // Purple / violet shirts
    suggestions = [
      { hex: "#1F2D3D", name: "Deep Navy",       description: "Cool-toned elegance — navy meets purple" },
      { hex: "#2E2E2E", name: "Charcoal Grey",   description: "Sophisticated, muted base" },
      { hex: "#1A1A1A", name: "Black",           description: "Dramatic, fashion-forward pairing" },
      { hex: "#F5F5DC", name: "Cream / Ivory",  description: "Soft romantic combination" },
      { hex: "#4A5568", name: "Cool Slate",      description: "Tonal cool harmony" },
      { hex: "#8B7355", name: "Warm Tan",        description: "Grounded earthy contrast" },
    ];
  } else {
    // Pink / magenta / fuchsia shirts
    suggestions = [
      { hex: "#1F2D3D", name: "Deep Navy",       description: "Cooling navy anchors vibrant pink" },
      { hex: "#2E2E2E", name: "Charcoal Grey",   description: "Neutral grounding for bold pinks" },
      { hex: "#F5F5DC", name: "Cream / White",   description: "Soft, feminine pairing" },
      { hex: "#1A1A1A", name: "Black",           description: "Graphic, high-contrast statement" },
      { hex: "#4A5568", name: "Cool Slate",      description: "Muted tonal cool pairing" },
      { hex: "#8B7355", name: "Warm Tan",        description: "Unexpected warmth against cool pink" },
    ];
  }

  // If shirt is very dark/neutral (low sat), swap in undertone-specific neutrals
  const [, sat, lum] = rgbToHsl(r, g, b);
  if (sat < 0.15 || lum < 0.18) {
    return undertone === "warm"
      ? [
          { hex: "#8B7355", name: "Camel Tan",       description: "Warm complementary neutral" },
          { hex: "#3D2B1F", name: "Chocolate Brown",  description: "Tonal rich warmth" },
          { hex: "#F5F0E8", name: "Cream",            description: "Bright contrast for dark tops" },
          { hex: "#4A3728", name: "Warm Saddle Brown",description: "Earthy depth" },
          { hex: "#036B52", name: "Forest Green",     description: "Fresh organic accent" },
          { hex: "#FFCD00", name: "Warm Gold",        description: "Pop of seasonal colour" },
        ]
      : [
          { hex: "#1F2D3D", name: "Deep Navy",        description: "Timeless cool pairing" },
          { hex: "#4A5568", name: "Slate Grey",       description: "Sophisticated tonal base" },
          { hex: "#FEFEFE", name: "Pure White",       description: "Crisp, clean contrast" },
          { hex: "#002D72", name: "Midnight Navy",    description: "Formal, polished look" },
          { hex: "#F395C7", name: "Rose Pink",        description: "Unexpected soft pop" },
          { hex: "#009775", name: "Emerald Teal",     description: "Fresh, bold accent" },
        ];
  }

  return suggestions;
}

// ── Unified try-on section (clothing + hair + beard) ─────────────────────────
type SegMask = { data: Float32Array; w: number; h: number };
type AllMasks = { clothes: SegMask | null; hair: SegMask | null; faceSkin: SegMask | null };
type TryOnMode = "clothing" | "hair" | "beard" | "lip";

const CANVAS_W = 400;
const CANVAS_H = 533;

function TryOnSection({
  photoBase64,
  selectedColor,
  gender,
}: {
  photoBase64: string;
  selectedColor: ColorRecommendation | null;
  gender: string;
}) {
  const origCanvasRef   = useRef<HTMLCanvasElement>(null);
  const tintedCanvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef          = useRef<HTMLImageElement | null>(null);
  const masksRef        = useRef<AllMasks>({ clothes: null, hair: null, faceSkin: null });

  const [imgLoaded,  setImgLoaded]  = useState(false);
  const [segLoading, setSegLoading] = useState(false);
  const [segReady,   setSegReady]   = useState(false);
  const [segFailed,  setSegFailed]  = useState(false);
  const [intensity,  setIntensity]  = useState(85);
  const [mode,       setMode]       = useState<TryOnMode>("clothing");
  const [hairColor,  setHairColor]  = useState<{ hex: string; name: string } | null>(null);
  const [beardColor, setBeardColor] = useState<{ hex: string; name: string } | null>(null);
  const [lipColor,   setLipColor]   = useState<{ hex: string; name: string } | null>(null);

  // ── Load image + run segmentation ONCE, extract all 3 masks ───────────────
  useEffect(() => {
    masksRef.current = { clothes: null, hair: null, faceSkin: null };
    setImgLoaded(false); setSegReady(false); setSegFailed(false); setSegLoading(false);

    const img = new Image();
    img.onload = async () => {
      imgRef.current = img;
      setImgLoaded(true);
      setSegLoading(true);
      try {
        const segmenter = await getSegmenter();
        const result: ImageSegmenterResult = segmenter.segment(img);
        const extract = (idx: number): SegMask | null => {
          const ch = result.confidenceMasks?.[idx];
          if (!ch) return null;
          return { data: ch.getAsFloat32Array().slice(), w: ch.width, h: ch.height };
        };
        masksRef.current = { clothes: extract(4), hair: extract(1), faceSkin: extract(3) };
        result.close();
        setSegReady(true);
      } catch {
        setSegFailed(true); setSegReady(true);
      } finally {
        setSegLoading(false);
      }
    };
    img.onerror = () => { setSegFailed(true); setSegReady(true); };
    img.src = `data:image/jpeg;base64,${photoBase64}`;
  }, [photoBase64]);

  // ── Draw original ─────────────────────────────────────────────────────────
  useEffect(() => {
    const canvas = origCanvasRef.current, img = imgRef.current;
    if (!canvas || !img || !imgLoaded) return;
    canvas.getContext("2d")!.drawImage(img, 0, 0, CANVAS_W, CANVAS_H);
  }, [imgLoaded]);

  // ── Draw try-on — reacts to mode, colors, segmentation ───────────────────
  const activeColor =
    mode === "clothing" ? selectedColor :
    mode === "hair"     ? hairColor     :
    mode === "beard"    ? beardColor    :
                          lipColor;

  useEffect(() => {
    const canvas = tintedCanvasRef.current, img = imgRef.current;
    if (!canvas || !img || !imgLoaded) return;
    const ctx = canvas.getContext("2d")!;

    if (!activeColor) {
      ctx.drawImage(img, 0, 0, CANVAS_W, CANVAS_H);
      ctx.fillStyle = "rgba(0,0,0,0.42)";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.fillStyle = "rgba(255,255,255,0.82)";
      ctx.font = "bold 16px sans-serif";
      ctx.textAlign = "center";
      const hints: Record<TryOnMode, string> = {
        clothing: "Select a clothing color",
        hair: "Pick a hair colour",
        beard: "Pick a beard colour",
        lip: "Pick a lip colour",
      };
      const subs: Record<TryOnMode, string> = {
        clothing: "from Best Colors below",
        hair: "from the palette below",
        beard: "from the palette below",
        lip: "from the palette below",
      };
      ctx.fillText(hints[mode], CANVAS_W / 2, CANVAS_H / 2 - 8);
      ctx.font = "13px sans-serif";
      ctx.fillStyle = "rgba(255,255,255,0.5)";
      ctx.fillText(subs[mode], CANVAS_W / 2, CANVAS_H / 2 + 16);
      return;
    }

    const masks = masksRef.current;
    if (mode === "clothing") {
      const m = masks.clothes;
      if (m && !segFailed) applySegmentedColour(ctx, img, activeColor.hex, CANVAS_W, CANVAS_H, m.data, m.w, m.h, intensity / 100);
      else applySmartColour(ctx, img, activeColor.hex, CANVAS_W, CANVAS_H);
    } else if (mode === "hair") {
      const m = masks.hair;
      if (m && segReady && !segFailed) applyHairColour(ctx, img, activeColor.hex, CANVAS_W, CANVAS_H, m.data, m.w, m.h, intensity / 100);
      else ctx.drawImage(img, 0, 0, CANVAS_W, CANVAS_H);
    } else if (mode === "beard") {
      const m = masks.faceSkin;
      if (m && segReady && !segFailed) applyBeardColour(ctx, img, activeColor.hex, CANVAS_W, CANVAS_H, m.data, m.w, m.h, intensity / 100);
      else ctx.drawImage(img, 0, 0, CANVAS_W, CANVAS_H);
    } else {
      // lip
      const m = masks.faceSkin;
      if (m && segReady && !segFailed) applyLipColour(ctx, img, activeColor.hex, CANVAS_W, CANVAS_H, m.data, m.w, m.h, intensity / 100);
      else ctx.drawImage(img, 0, 0, CANVAS_W, CANVAS_H);
    }
  }, [imgLoaded, activeColor, mode, segReady, segFailed, intensity]);

  const handleDownload = useCallback(() => {
    const canvas = tintedCanvasRef.current;
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `skin-sync-${mode}-tryon.png`;
    a.click();
  }, [mode]);

  return (
    <div className="space-y-4">
      {/* ── Mode tabs ── */}
      <div className="flex items-center gap-2 flex-wrap">
        {(["clothing", "hair", "lip", ...(gender === "male" ? ["beard"] : [])] as TryOnMode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border ${
              mode === m
                ? "bg-primary text-primary-foreground border-primary shadow-sm"
                : "bg-muted/60 text-muted-foreground border-border hover:border-primary/40 hover:text-foreground"
            }`}
          >
            {m === "clothing" && <Shirt size={12} />}
            {m === "hair" && <Scissors size={12} />}
            {m === "beard" && <span className="text-[11px]">✦</span>}
            {m === "lip" && <span className="text-[11px]">💋</span>}
            {m === "clothing" ? "Clothing" : m === "hair" ? "Hair Color" : m === "beard" ? "Beard Color" : "Lip Color"}
          </button>
        ))}
        {segLoading && (
          <span className="text-[10px] text-muted-foreground flex items-center gap-1 ml-1">
            <RefreshCw size={9} className="animate-spin" /> AI detecting…
          </span>
        )}
      </div>

      {/* ── Side-by-side canvases ── */}
      <div className="grid grid-cols-2 gap-3">
        <div className="relative rounded-2xl overflow-hidden bg-black shadow-lg">
          <canvas ref={origCanvasRef} width={CANVAS_W} height={CANVAS_H} className="w-full h-auto block" />
          <span className="absolute top-2 left-2 text-[10px] font-bold uppercase tracking-widest bg-black/60 text-white px-2.5 py-1 rounded-full backdrop-blur-sm">Original</span>
        </div>
        <div className="relative rounded-2xl overflow-hidden bg-black shadow-lg">
          <canvas ref={tintedCanvasRef} width={CANVAS_W} height={CANVAS_H} className="w-full h-auto block" />
          <span className="absolute top-2 right-2 text-[10px] font-bold uppercase tracking-widest bg-black/60 text-white px-2.5 py-1 rounded-full backdrop-blur-sm">Try-On</span>
          {activeColor && !segLoading && (
            <div className="absolute bottom-0 inset-x-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
              <div className="flex items-center gap-1.5">
                <div className="w-3.5 h-3.5 rounded-full border border-white/40 flex-shrink-0" style={{ backgroundColor: activeColor.hex }} />
                <p className="text-white text-xs font-semibold truncate">{activeColor.name}</p>
              </div>
              <p className="text-white/50 text-[10px] font-mono">{activeColor.hex}</p>
            </div>
          )}
        </div>
      </div>

      {/* ── Hair colour palette ── */}
      {mode === "hair" && (
        <div className="space-y-2">
          <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Hair Colours</p>
          <div className="flex flex-wrap gap-2">
            {HAIR_COLORS.map((c) => (
              <button
                key={c.hex}
                onClick={() => setHairColor(hairColor?.hex === c.hex ? null : c)}
                title={c.name}
                style={{ backgroundColor: c.hex, boxShadow: hairColor?.hex === c.hex ? `0 0 0 3px white, 0 0 0 5px ${c.hex}` : undefined }}
                className={`w-8 h-8 rounded-full border border-white/50 transition-all hover:scale-110 shadow-sm ${
                  hairColor?.hex === c.hex ? "scale-110" : ""
                }`}
              />
            ))}
          </div>
          {hairColor && (
            <p className="text-xs text-muted-foreground">
              <span className="font-semibold">{hairColor.name}</span>
              <span className="font-mono text-[10px] ml-1.5 opacity-60">{hairColor.hex}</span>
            </p>
          )}
        </div>
      )}

      {/* ── Beard colour palette ── */}
      {mode === "beard" && (
        <div className="space-y-2">
          <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Beard Colours</p>
          <div className="flex flex-wrap gap-2">
            {BEARD_COLORS.map((c) => (
              <button
                key={c.hex}
                onClick={() => setBeardColor(beardColor?.hex === c.hex ? null : c)}
                title={c.name}
                style={{ backgroundColor: c.hex, boxShadow: beardColor?.hex === c.hex ? `0 0 0 3px white, 0 0 0 5px ${c.hex}` : undefined }}
                className={`w-8 h-8 rounded-full border border-white/50 transition-all hover:scale-110 shadow-sm ${
                  beardColor?.hex === c.hex ? "scale-110" : ""
                }`}
              />
            ))}
          </div>
          {beardColor && (
            <p className="text-xs text-muted-foreground">
              <span className="font-semibold">{beardColor.name}</span>
              <span className="font-mono text-[10px] ml-1.5 opacity-60">{beardColor.hex}</span>
            </p>
          )}
        </div>
      )}

      {/* ── Lip colour palette ── */}
      {mode === "lip" && (
        <div className="space-y-2">
          <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Lip Colours — works for everyone</p>
          <div className="flex flex-wrap gap-2">
            {LIP_COLORS.map((c) => (
              <button
                key={c.hex}
                onClick={() => setLipColor(lipColor?.hex === c.hex ? null : c)}
                title={c.name}
                style={{ backgroundColor: c.hex, boxShadow: lipColor?.hex === c.hex ? `0 0 0 3px white, 0 0 0 5px ${c.hex}` : undefined }}
                className={`w-8 h-8 rounded-full border border-white/50 transition-all hover:scale-110 shadow-sm ${
                  lipColor?.hex === c.hex ? "scale-110" : ""
                }`}
              />
            ))}
          </div>
          {lipColor && (
            <p className="text-xs text-muted-foreground">
              <span className="font-semibold">{lipColor.name}</span>
              <span className="font-mono text-[10px] ml-1.5 opacity-60">{lipColor.hex}</span>
            </p>
          )}
        </div>
      )}

      {mode === "clothing" && (
        <p className="text-[11px] text-muted-foreground flex items-center gap-1">
          <Shirt size={11} /> Tap a color in the <strong>Best Colors</strong> section below to try it on
        </p>
      )}

      {/* ── Intensity + download ── */}
      {activeColor && (
        <div className="space-y-2 px-1">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={13} className="text-muted-foreground flex-shrink-0" />
            <span className="text-[11px] text-muted-foreground w-14">Intensity</span>
            <input
              type="range" min={20} max={100} value={intensity}
              onChange={(e) => setIntensity(Number(e.target.value))}
              className="flex-1 h-1.5 accent-primary rounded-full cursor-pointer"
            />
            <span className="text-[11px] text-muted-foreground w-7 text-right">{intensity}%</span>
          </div>
          <Button variant="outline" size="sm" className="w-full text-xs gap-1.5" onClick={handleDownload}>
            <ImageDown size={13} /> Save try-on photo
          </Button>
        </div>
      )}
    </div>
  );
}

// ── Pants coordinator ─────────────────────────────────────────────────────────
function PantsCoordinator({
  selectedColor,
  undertone,
  gender,
}: {
  selectedColor: ColorRecommendation;
  undertone: string;
  gender: string;
}) {
  const pants = computePantsColors(selectedColor.hex, undertone as "warm" | "cool" | "neutral");
  const label = gender === "female" ? "Matching Bottoms" : "Matching Pants";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-border/60 bg-card p-5 shadow-sm"
    >
      <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-2">
        <Shirt size={13} /> Complete Your Look — {label}
      </h4>
      <p className="text-[11px] text-muted-foreground mb-4">
        Wearing <span className="font-semibold" style={{ color: selectedColor.hex }}>{selectedColor.name}</span> on top? 
        These pants/bottoms create a perfect outfit combination.
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {pants.map((p) => (
          <div key={p.hex} className="text-center">
            <div
              className="w-full aspect-square rounded-xl mb-2 shadow-inner border border-black/10"
              style={{ backgroundColor: p.hex }}
            />
            <p className="text-xs font-semibold leading-tight">{p.name}</p>
            <p className="text-[10px] text-muted-foreground font-mono">{p.hex}</p>
            <p className="text-[10px] text-muted-foreground leading-tight mt-1">{p.description}</p>
          </div>
        ))}
      </div>
    </motion.div>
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

// ── Style card with image ─────────────────────────────────────────────────────
function StyleCard({
  rec,
  icon,
  imageUrl,
}: {
  rec: StyleRecommendation;
  icon: React.ReactNode;
  imageUrl?: string;
}) {
  return (
    <div className="flex gap-3 p-4 rounded-xl bg-muted/40 border border-border/50 hover:border-primary/30 transition-colors">
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={rec.title}
          className="w-16 h-16 rounded-xl object-cover flex-shrink-0 shadow-sm"
          loading="lazy"
          onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
        />
      ) : (
        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 text-primary">
          {icon}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm leading-tight mb-1">{rec.title}</p>
        <p className="text-xs text-muted-foreground leading-relaxed">{rec.description}</p>
      </div>
    </div>
  );
}

function StyleSection({
  title,
  icon,
  items,
  images,
}: {
  title: string;
  icon: React.ReactNode;
  items: StyleRecommendation[];
  images?: string[];
}) {
  if (!items || items.length === 0) return null;
  return (
    <div>
      <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
        {icon}{title}
      </h4>
      <div className="space-y-2">
        {items.map((rec, i) => (
          <StyleCard
            key={i}
            rec={rec}
            icon={icon}
            imageUrl={images?.[i % images.length]}
          />
        ))}
      </div>
    </div>
  );
}

// ── Builds a self-contained printable HTML string ────────────────────────────
function buildReportHTML(
  result: SkinAnalysisResult,
  photoBase64: string,
  colorSeason: ReturnType<typeof getColorSeason>
): string {
  const styles = result.styleRecommendations;
  const allStyles = [
    ...(styles.hairstyles ?? []),
    ...(styles.beardStyles ?? []),
    ...(styles.makeupTips ?? []),
    ...(styles.lipstickShades ?? []),
    ...(styles.eyebrowTips ?? []),
    ...(styles.skincareTips ?? []),
  ];

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<title>Skin Sync — Color Report</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'Georgia',serif;background:#fdf8f3;color:#1a0f0a;width:900px;margin:0 auto;padding:48px 36px}
  .header{display:flex;align-items:center;gap:16px;margin-bottom:36px;padding-bottom:24px;border-bottom:2px solid #e8ddd3}
  .logo{width:44px;height:44px;border-radius:12px;background:linear-gradient(135deg,#7c3aed,#4f46e5);display:flex;align-items:center;justify-content:center;flex-shrink:0}
  .brand{font-size:24px;font-weight:bold;color:#1a0f0a}.brand-sub{font-size:11px;color:#888;letter-spacing:.2em;text-transform:uppercase;margin-top:2px}
  .date{margin-left:auto;font-size:12px;color:#999}
  .profile{display:flex;gap:24px;align-items:flex-start;background:white;border-radius:16px;padding:24px;margin-bottom:28px;box-shadow:0 2px 16px rgba(0,0,0,.06)}
  .photo{width:120px;height:160px;border-radius:12px;object-fit:cover;flex-shrink:0;border:3px solid #e8ddd3}
  .tone-circle{width:64px;height:64px;border-radius:50%;border:3px solid white;box-shadow:0 4px 12px rgba(0,0,0,.15);flex-shrink:0;margin-right:8px}
  .profile-info{flex:1}
  .tag{display:inline-block;background:#f0e8de;color:#5a3a2a;padding:2px 10px;border-radius:20px;font-size:11px;margin-right:6px;margin-top:4px}
  h2{font-size:18px;font-weight:bold;margin:28px 0 14px;padding-bottom:8px;border-bottom:1px solid #e8ddd3;display:flex;align-items:center;gap:8px}
  .season-bar{height:8px;width:100%;border-radius:4px;margin:10px 0 16px}
  .season-palettes{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}
  .swatch-sm{width:30px;height:30px;border-radius:6px;border:1px solid rgba(0,0,0,.08)}
  .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:12px}
  .card{border:1px solid #e8ddd3;border-radius:10px;overflow:hidden;background:white}
  .card-swatch{height:60px;width:100%}
  .card-body{padding:10px;font-size:12px}
  .bar{height:3px;border-radius:2px;margin:5px 0}
  .avoid-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:10px}
  .avoid-card{border-radius:8px;overflow:hidden;border:1px solid #e8ddd3;opacity:.75}
  .style-item{background:#fff8f3;border:1px solid #e8ddd3;border-radius:8px;padding:11px 14px;margin:6px 0;font-size:12px}
  .footer{margin-top:40px;padding-top:20px;border-top:1px solid #e8ddd3;font-size:11px;color:#aaa;text-align:center}
</style>
</head>
<body>
<div class="header">
  <div class="logo"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275Z"/></svg></div>
  <div><div class="brand">Skin Sync</div><div class="brand-sub">AI Color Intelligence Report</div></div>
  <div class="date">Generated ${new Date().toLocaleDateString("en-US",{year:"numeric",month:"long",day:"numeric"})}</div>
</div>

<div class="profile">
  <img class="photo" src="data:image/jpeg;base64,${photoBase64}" alt="Your photo"/>
  <div class="profile-info">
    <p style="font-size:11px;text-transform:uppercase;letter-spacing:.15em;color:#888;margin-bottom:4px">Detected Skin Tone</p>
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
      <div class="tone-circle" style="background:${result.skinTone.hex}"></div>
      <h1 style="font-size:22px">${result.skinTone.name}</h1>
    </div>
    <div style="margin-bottom:10px">
      <span class="tag">${result.undertone} undertone</span>
      <span class="tag">${result.faceShape ?? "oval"} face shape</span>
      <span class="tag" style="font-family:monospace">${result.skinTone.hex}</span>
    </div>
    <p style="font-size:13px;color:#555;line-height:1.6">${result.description}</p>
    <div style="margin-top:14px;padding:12px;background:#f0e8de;border-radius:8px">
      <p style="font-size:11px;font-weight:bold;text-transform:uppercase;letter-spacing:.15em;color:#888;margin-bottom:4px">Your Color Season</p>
      <p style="font-size:16px;font-weight:bold">${colorSeason.badge} ${colorSeason.subSeason}</p>
      <p style="font-size:12px;color:#666;margin-top:4px;line-height:1.5">${colorSeason.description}</p>
    </div>
  </div>
</div>

<h2>🎨 Your Complete Season Palette</h2>
<div style="background:white;border-radius:12px;padding:16px;border:1px solid #e8ddd3">
  <div class="season-bar" style="background:linear-gradient(90deg,${colorSeason.palette.slice(0,12).join(",")})"></div>
  <div class="season-palettes">
    ${colorSeason.palette.map(hex => `<div class="swatch-sm" style="background:${hex}" title="${hex}"></div>`).join("")}
  </div>
</div>

<h2>✅ Colors to Embrace</h2>
<div class="grid">
  ${result.bestColors.map(c => `
  <div class="card">
    <div class="card-swatch" style="background:${c.hex}"></div>
    <div class="card-body">
      <strong style="font-size:12px">${c.name}</strong>
      <div style="font-size:10px;color:#888;font-family:monospace">${c.hex} · ${c.score}%</div>
      <div class="bar" style="background:#22c55e;width:${c.score}%"></div>
      <p style="font-size:11px;color:#666;margin-top:3px">${c.reason}</p>
    </div>
  </div>`).join("")}
</div>

<h2>🚫 Colors to Avoid</h2>
<div class="avoid-grid">
  ${result.avoidColors.map(c => `
  <div class="avoid-card">
    <div style="height:48px;background:${c.hex}"></div>
    <div style="padding:8px;font-size:11px"><strong>${c.name}</strong><p style="color:#888;margin-top:3px">${c.reason}</p></div>
  </div>`).join("")}
</div>

${allStyles.length > 0 ? `
<h2>💄 Style Recommendations</h2>
${allStyles.map(s => `<div class="style-item"><strong>${s.title}</strong><p style="color:#555;margin-top:4px">${s.description}</p></div>`).join("")}
` : ""}

<div class="footer">Crafted by Anas Designs · Skin Sync AI Color Intelligence · skinsync.app</div>
</body></html>`;
}

// ── Main component ────────────────────────────────────────────────────────────
export function ResultsStep({ result, photoBase64, gender, onReset }: ResultsStepProps) {
  const { t, language } = useLanguage();
  const { toast } = useToast();
  const [selectedColor, setSelectedColor] = useState<ColorRecommendation | null>(null);
  const [dlLoading, setDlLoading] = useState<"" | "png" | "jpeg" | "pdf">("");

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

  // Render the report HTML into an off-screen div, capture it, remove it
  const captureReport = async (): Promise<HTMLCanvasElement> => {
    const colorSeason = getColorSeason(result.undertone, result.skinTone.hex);
    const htmlStr = buildReportHTML(result, photoBase64, colorSeason);

    // Create a hidden iframe to render the report cleanly (no canvas conflicts)
    const iframe = document.createElement("iframe");
    iframe.style.cssText = "position:fixed;left:-9999px;top:0;width:900px;height:1px;border:none;visibility:hidden";
    document.body.appendChild(iframe);

    await new Promise<void>((resolve) => {
      iframe.onload = () => resolve();
      iframe.srcdoc = htmlStr;
    });

    // Wait a tick for styles to render
    await new Promise((r) => setTimeout(r, 400));

    const doc = iframe.contentDocument!;
    const body = doc.body;
    const fullHeight = Math.max(body.scrollHeight, body.offsetHeight, doc.documentElement.scrollHeight);
    iframe.style.height = fullHeight + "px";

    // Wait for images inside the iframe
    await new Promise((r) => setTimeout(r, 300));

    const { default: html2canvas } = await import("html2canvas");
    const canvas = await html2canvas(body, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: "#fdf8f3",
      logging: false,
      width: 900,
      height: fullHeight,
      windowWidth: 900,
      windowHeight: fullHeight,
    });

    document.body.removeChild(iframe);
    return canvas;
  };

  const handleDownloadImage = async (format: "png" | "jpeg") => {
    setDlLoading(format);
    try {
      const canvas = await captureReport();
      const a = document.createElement("a");
      a.href = canvas.toDataURL(format === "jpeg" ? "image/jpeg" : "image/png", 0.95);
      a.download = `skin-sync-report.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      console.error("Export error:", err);
      toast({ title: "Export failed", description: "Could not generate the image. Try the HTML download instead.", variant: "destructive" });
    } finally {
      setDlLoading("");
    }
  };

  const handleDownloadPDF = async () => {
    setDlLoading("pdf");
    try {
      const canvas = await captureReport();
      const { default: jsPDF } = await import("jspdf");
      const pw = canvas.width / 2;
      const ph = canvas.height / 2;
      const pdf = new jsPDF({ orientation: "portrait", unit: "px", format: [pw, ph] });
      pdf.addImage(canvas.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, pw, ph);
      pdf.save("skin-sync-report.pdf");
    } catch (err) {
      console.error("PDF error:", err);
      toast({ title: "PDF export failed", description: "Could not generate PDF. Try the HTML download instead.", variant: "destructive" });
    } finally {
      setDlLoading("");
    }
  };

  const handleDownload = () => {
    const cs = getColorSeason(result.undertone, result.skinTone.hex);
    const html = buildReportHTML(result, photoBase64, cs);
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "skin-sync-report.html"; a.click();
    URL.revokeObjectURL(url);
  };

  const styles = result.styleRecommendations;
  const faceShape = result.faceShape ?? "oval";
  const hairImages = HAIRSTYLE_IMAGES[faceShape]?.[gender as "male" | "female"] ?? HAIRSTYLE_IMAGES.oval.male;
  const colorSeason = getColorSeason(result.undertone, result.skinTone.hex);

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
      className="max-w-5xl mx-auto w-full space-y-8"
    >

      {/* ── Skin tone header (compact, full width) ── */}
      <Card className="p-5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div
            className="w-16 h-16 rounded-full shadow-lg border-4 border-white/60 flex-shrink-0"
            style={{ backgroundColor: result.skinTone.hex }}
          />
          <div className="flex-1">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">{t.detected_tone}</p>
            <h2 className="text-2xl font-serif leading-tight">{result.skinTone.name}</h2>
            <div className="flex flex-wrap gap-1.5 mt-2 mb-2">
              <Badge variant="outline" className="capitalize text-[10px]">{result.undertone} undertone</Badge>
              <Badge variant="outline" className="capitalize text-[10px]">
                {FACE_SHAPE_ICONS[faceShape] ?? ""} {faceShape} face
              </Badge>
              <Badge variant="outline" className="text-[10px] font-mono">{result.skinTone.hex}</Badge>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{result.description}</p>
          </div>
          <div className="flex flex-col gap-2 sm:items-end">
            <Button size="sm" onClick={handleSave} disabled={createSession.isPending} className="w-full sm:w-auto">
              {createSession.isPending
                ? <><RefreshCw className="mr-1.5 animate-spin" size={13} />{t.saving}</>
                : <><Save className="mr-1.5" size={13} />{t.save_session}</>}
            </Button>
            {/* ── Multi-format download buttons ── */}
            <div className="flex gap-1.5 flex-wrap sm:flex-nowrap justify-end">
              <Button variant="outline" size="sm" onClick={() => handleDownloadPDF()} disabled={dlLoading !== ""} className="gap-1 text-xs flex-1 sm:flex-none">
                {dlLoading === "pdf" ? <RefreshCw size={12} className="animate-spin" /> : <FileText size={12} />} PDF
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleDownloadImage("png")} disabled={dlLoading !== ""} className="gap-1 text-xs flex-1 sm:flex-none">
                {dlLoading === "png" ? <RefreshCw size={12} className="animate-spin" /> : <FileImage size={12} />} PNG
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleDownloadImage("jpeg")} disabled={dlLoading !== ""} className="gap-1 text-xs flex-1 sm:flex-none">
                {dlLoading === "jpeg" ? <RefreshCw size={12} className="animate-spin" /> : <FileType size={12} />} JPEG
              </Button>
              <Button variant="outline" size="sm" onClick={handleDownload} className="gap-1 text-xs flex-1 sm:flex-none">
                <Download size={12} /> HTML
              </Button>
            </div>
            <Button variant="ghost" size="sm" className="w-full sm:w-auto text-muted-foreground text-xs" onClick={onReset}>
              ← Start Over
            </Button>
          </div>
        </div>
      </Card>

      {/* ── Seasonal colour analysis card ── */}
      <Card className="overflow-hidden">
        {/* Season gradient bar */}
        <div
          className="h-2 w-full"
          style={{
            background: `linear-gradient(90deg,${colorSeason.palette.slice(0, 10).join(",")})`,
          }}
        />
        <div className="p-5 space-y-4">
          {/* Header */}
          <div className="flex items-start gap-3">
            <span className="text-2xl leading-none mt-0.5">{colorSeason.badge}</span>
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Your Color Season</p>
                <Badge variant="outline" className="text-[10px] capitalize ml-auto">{colorSeason.season}</Badge>
              </div>
              <h3 className="text-xl font-serif leading-tight mt-0.5">{colorSeason.subSeason}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed mt-1.5">{colorSeason.description}</p>
            </div>
          </div>
          {/* Full 25-swatch palette — like colorwise.me */}
          <div>
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Your Complete Season Palette</p>
            <div className="flex flex-wrap gap-1.5">
              {colorSeason.palette.map((hex, i) => (
                <div
                  key={`${hex}-${i}`}
                  title={hex}
                  className="w-8 h-8 rounded-md border border-white/60 shadow-sm cursor-pointer hover:scale-110 transition-transform"
                  style={{ backgroundColor: hex }}
                  onClick={() => navigator.clipboard?.writeText(hex)}
                />
              ))}
            </div>
            <p className="text-[10px] text-muted-foreground mt-1.5">Tap any swatch to copy its hex code</p>
          </div>
        </div>
      </Card>

      {/* ── Unified try-on (clothing + hair + beard + lip) ── */}
      <div>
        <h3 className="text-xl font-serif mb-4 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-primary" />
          Live Try-On Studio
          <span className="text-sm font-normal text-muted-foreground ml-1">— clothing · hair · lip · beard</span>
        </h3>
        <TryOnSection photoBase64={photoBase64} selectedColor={selectedColor} gender={gender} />
      </div>

      {/* ── Two-column: Best colors + Pants ── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">

        {/* Best colors (wider) */}
        <div className="lg:col-span-3">
          <h3 className="text-xl font-serif mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500" />{t.best_colors}
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {result.bestColors.map((color, i) => (
              <motion.div
                key={color.hex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => setSelectedColor(color.hex === selectedColor?.hex ? null : color)}
                className={`group cursor-pointer rounded-xl overflow-hidden border transition-all hover:-translate-y-1 hover:shadow-lg ${
                  selectedColor?.hex === color.hex
                    ? "ring-2 ring-primary border-primary shadow-md"
                    : "border-border/50"
                }`}
              >
                <div className="h-16 w-full relative" style={{ backgroundColor: color.hex }}>
                  {selectedColor?.hex === color.hex && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                      <div className="w-5 h-5 rounded-full bg-white/90 flex items-center justify-center">
                        <span className="text-[9px] font-bold text-primary">✓</span>
                      </div>
                    </div>
                  )}
                </div>
                <div className="p-2.5 bg-card">
                  <p className="font-semibold text-xs leading-tight">{color.name}</p>
                  <p className="text-[10px] text-muted-foreground font-mono mb-1.5">{color.hex}</p>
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

        {/* Pants coordination (narrower) */}
        <div className="lg:col-span-2 space-y-4">
          {selectedColor ? (
            <PantsCoordinator
              selectedColor={selectedColor}
              undertone={result.undertone}
              gender={gender}
            />
          ) : (
            <div className="rounded-2xl border border-dashed border-border/60 bg-muted/20 p-6 flex flex-col items-center justify-center text-center h-full min-h-[200px]">
              <Shirt size={28} className="text-muted-foreground/40 mb-3" />
              <p className="text-sm font-medium text-muted-foreground">Outfit Coordination</p>
              <p className="text-xs text-muted-foreground/60 mt-1">Select a color above to see perfectly matching pants & bottoms</p>
            </div>
          )}
        </div>
      </div>

      {/* ── Avoid Colors ── */}
      <div>
        <h3 className="text-xl font-serif mb-4 flex items-center gap-2 text-muted-foreground">
          <span className="w-2 h-2 rounded-full bg-destructive/60" />{t.avoid_colors}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {result.avoidColors.map((color, i) => (
            <motion.div
              key={color.hex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: (result.bestColors.length + i) * 0.04 }}
              onClick={() => setSelectedColor(color.hex === selectedColor?.hex ? null : color)}
              className={`cursor-pointer rounded-xl overflow-hidden border transition-all hover:shadow-md opacity-70 hover:opacity-100 ${
                selectedColor?.hex === color.hex
                  ? "ring-2 ring-destructive/50 border-destructive/50 opacity-100"
                  : "border-border/50 bg-muted/20"
              }`}
            >
              <div className="h-12 w-full" style={{ backgroundColor: color.hex }} />
              <div className="p-2.5">
                <p className="font-medium text-xs leading-tight">{color.name}</p>
                <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">{color.reason}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ── Style Recommendations with images ── */}
      {hasStyles && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <h3 className="text-xl font-serif mb-6 flex items-center gap-2">
            <Sparkles size={18} className="text-primary" />
            Personalized Style Guide
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <StyleSection
              title="Hairstyles for Your Face Shape"
              icon={<Scissors size={13} />}
              items={styles.hairstyles ?? []}
              images={hairImages}
            />

            {gender === "male" && (
              <StyleSection
                title="Beard Styles"
                icon={<span className="text-xs">✦</span>}
                items={styles.beardStyles ?? []}
                images={BEARD_IMAGES}
              />
            )}

            {gender === "female" && (
              <StyleSection
                title="Makeup Tips"
                icon={<Sparkles size={13} />}
                items={styles.makeupTips ?? []}
                images={MAKEUP_IMAGES}
              />
            )}

            {gender === "female" && (
              <StyleSection
                title="Lipstick Shades"
                icon={<Heart size={13} />}
                items={styles.lipstickShades ?? []}
                images={LIPSTICK_IMAGES}
              />
            )}

            {gender === "female" && styles.eyebrowTips && styles.eyebrowTips.length > 0 && (
              <StyleSection
                title="Eyebrow Shaping"
                icon={<span className="text-xs">⌒</span>}
                items={styles.eyebrowTips}
              />
            )}

            <StyleSection
              title="Skincare Routine"
              icon={<Leaf size={13} />}
              items={styles.skincareTips ?? []}
              images={SKINCARE_IMAGES}
            />
          </div>
        </motion.div>
      )}

    </motion.div>
  );
}
