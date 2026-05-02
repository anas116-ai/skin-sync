import { Router } from "express";
import { db, skinSessionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  AnalyzeSkinToneBody,
  CreateSkinSessionBody,
  GetSkinSessionParams,
} from "@workspace/api-zod";
import { openai } from "@workspace/integrations-openai-ai-server";

const router = Router();

// ── Color science helpers ─────────────────────────────────────────────────────

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  return [
    parseInt(clean.substring(0, 2), 16),
    parseInt(clean.substring(2, 4), 16),
    parseInt(clean.substring(4, 6), 16),
  ];
}

function rgbToLab(r: number, g: number, b: number): [number, number, number] {
  const lin = (c: number) => {
    c /= 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  const R = lin(r), G = lin(g), B = lin(b);

  const X = R * 0.4124564 + G * 0.3575761 + B * 0.1804375;
  const Y = R * 0.2126729 + G * 0.7151522 + B * 0.0721750;
  const Z = R * 0.0193339 + G * 0.1191920 + B * 0.9503041;

  const f = (t: number) =>
    t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;

  const L = 116 * f(Y / 1.0) - 16;
  const a = 500 * (f(X / 0.95047) - f(Y / 1.0));
  const bVal = 200 * (f(Y / 1.0) - f(Z / 1.08883));

  return [L, a, bVal];
}

function deltaE(hex1: string, hex2: string): number {
  const [r1, g1, b1] = hexToRgb(hex1);
  const [r2, g2, b2] = hexToRgb(hex2);
  const [L1, a1, b1v] = rgbToLab(r1, g1, b1);
  const [L2, a2, b2v] = rgbToLab(r2, g2, b2);
  return Math.sqrt(
    Math.pow(L1 - L2, 2) + Math.pow(a1 - a2, 2) + Math.pow(b1v - b2v, 2)
  );
}

// 100+ color palette
const COLOR_PALETTE = [
  // Warm reds / pinks
  { hex: "#FF6B6B", name: "Coral Red" },
  { hex: "#FF8E53", name: "Sunset Orange" },
  { hex: "#FF4757", name: "Vivid Red" },
  { hex: "#F0A500", name: "Golden Amber" },
  { hex: "#FF6F91", name: "Flamingo Pink" },
  { hex: "#FFB347", name: "Tangerine" },
  { hex: "#E8735A", name: "Terracotta" },
  { hex: "#C0392B", name: "Deep Crimson" },
  { hex: "#FF9FF3", name: "Pastel Pink" },
  { hex: "#FD79A8", name: "Bubblegum" },
  { hex: "#D63031", name: "Cherry Red" },
  { hex: "#E17055", name: "Salmon" },
  { hex: "#FDCB6E", name: "Warm Yellow" },
  { hex: "#FAB1A0", name: "Peach" },
  { hex: "#F8C8D4", name: "Blush Rose" },
  { hex: "#E84393", name: "Hot Magenta" },
  { hex: "#A8386B", name: "Burgundy Rose" },
  { hex: "#C9184A", name: "Deep Rose" },

  // Warm neutrals / earth tones
  { hex: "#F5F0E8", name: "Ivory Cream" },
  { hex: "#EDDCBE", name: "Warm Beige" },
  { hex: "#D4A574", name: "Caramel" },
  { hex: "#B8860B", name: "Dark Goldenrod" },
  { hex: "#8B6914", name: "Antique Bronze" },
  { hex: "#6B4226", name: "Chocolate Brown" },
  { hex: "#A0522D", name: "Sienna" },
  { hex: "#8B4513", name: "Saddle Brown" },
  { hex: "#CD853F", name: "Peru" },
  { hex: "#DEB887", name: "Burlywood" },
  { hex: "#F4A460", name: "Sandy Brown" },
  { hex: "#D2B48C", name: "Tan" },
  { hex: "#BC8A5F", name: "Warm Tan" },
  { hex: "#967259", name: "Coffee Brown" },
  { hex: "#7B5B3A", name: "Dark Leather" },

  // Cool blues / teals
  { hex: "#74B9FF", name: "Sky Blue" },
  { hex: "#0984E3", name: "Cobalt Blue" },
  { hex: "#00CEC9", name: "Teal" },
  { hex: "#6C5CE7", name: "Soft Violet" },
  { hex: "#A29BFE", name: "Lavender Blue" },
  { hex: "#0652DD", name: "Royal Blue" },
  { hex: "#1289A7", name: "Cerulean" },
  { hex: "#2980B9", name: "Steel Blue" },
  { hex: "#3498DB", name: "Cornflower Blue" },
  { hex: "#48DBFB", name: "Electric Blue" },
  { hex: "#00B894", name: "Emerald Teal" },
  { hex: "#00D2D3", name: "Turquoise" },
  { hex: "#82CCDD", name: "Powder Blue" },
  { hex: "#C7ECEE", name: "Ice Blue" },
  { hex: "#778CA3", name: "Slate Blue" },
  { hex: "#4A90A4", name: "Glacier Blue" },
  { hex: "#5F27CD", name: "Deep Purple" },
  { hex: "#341F97", name: "Midnight Blue" },
  { hex: "#2C2C54", name: "Dark Indigo" },

  // Greens
  { hex: "#55EFC4", name: "Mint" },
  { hex: "#00B16A", name: "Jade Green" },
  { hex: "#2ECC71", name: "Emerald" },
  { hex: "#1ABC9C", name: "Turquoise Green" },
  { hex: "#27AE60", name: "Forest Green" },
  { hex: "#6AB04C", name: "Olive Green" },
  { hex: "#BADC58", name: "Yellow Green" },
  { hex: "#B8E994", name: "Soft Sage" },
  { hex: "#4A4E69", name: "Muted Sage Grey" },
  { hex: "#78E08F", name: "Light Jade" },
  { hex: "#25CCF7", name: "Sea Green" },
  { hex: "#3D9970", name: "Persian Green" },
  { hex: "#8E9B55", name: "Olive" },
  { hex: "#C8D6AF", name: "Sage" },
  { hex: "#5D8A66", name: "Fern Green" },
  { hex: "#2D6A4F", name: "Dark Forest Green" },

  // Purples / lavenders
  { hex: "#DDA0DD", name: "Plum" },
  { hex: "#9B59B6", name: "Amethyst" },
  { hex: "#8E44AD", name: "Deep Violet" },
  { hex: "#6A0572", name: "Dark Purple" },
  { hex: "#E8DAEF", name: "Lavender Mist" },
  { hex: "#D7BDE2", name: "Soft Lilac" },
  { hex: "#BB8FCE", name: "Lilac" },
  { hex: "#AF7AC5", name: "Medium Lavender" },
  { hex: "#7D3C98", name: "Imperial Purple" },
  { hex: "#C39BD3", name: "Periwinkle" },
  { hex: "#EE82EE", name: "Violet" },
  { hex: "#DA70D6", name: "Orchid" },

  // Whites, grays, blacks
  { hex: "#FFFFFF", name: "Pure White" },
  { hex: "#F8F9FA", name: "Snow White" },
  { hex: "#ECF0F1", name: "Cloud White" },
  { hex: "#BDC3C7", name: "Silver" },
  { hex: "#95A5A6", name: "Cool Grey" },
  { hex: "#7F8C8D", name: "Slate Grey" },
  { hex: "#636E72", name: "Medium Grey" },
  { hex: "#2D3436", name: "Charcoal" },
  { hex: "#1A1A2E", name: "Near Black" },
  { hex: "#000000", name: "Pure Black" },
  { hex: "#F5F5F5", name: "Off White" },
  { hex: "#E5E5E5", name: "Pearl" },
  { hex: "#D3D3D3", name: "Light Grey" },

  // Navy / dark tones
  { hex: "#2C3E50", name: "Midnight Navy" },
  { hex: "#1E3799", name: "Deep Navy" },
  { hex: "#0A3D62", name: "Dark Navy" },
  { hex: "#192A56", name: "Ink Blue" },
  { hex: "#353B48", name: "Gunmetal" },

  // Warm mustard / ochre
  { hex: "#F0E130", name: "Bright Yellow" },
  { hex: "#F9CA24", name: "Sunshine Yellow" },
  { hex: "#F6B93B", name: "Mango" },
  { hex: "#E58E26", name: "Amber" },
  { hex: "#CC8E35", name: "Mustard" },
  { hex: "#B7950B", name: "Dark Mustard" },
  { hex: "#D4AC0D", name: "Golden Yellow" },
  { hex: "#F7DC6F", name: "Pale Yellow" },
];

function getUndertoneFromHex(hex: string): "warm" | "cool" | "neutral" {
  const [r, g, b] = hexToRgb(hex);
  const warmth = r - b;
  const greenBias = g - ((r + b) / 2);

  if (warmth > 20 && greenBias < 15) return "warm";
  if (warmth < -10) return "cool";
  if (greenBias > 20) return "cool";
  return "neutral";
}

function getSkinToneName(hex: string, luminance: number): string {
  const [r, , b] = hexToRgb(hex);
  const warmth = r - b;

  if (luminance > 0.75) return warmth > 10 ? "Fair Warm" : "Fair Cool";
  if (luminance > 0.55) return warmth > 10 ? "Light Warm" : "Light";
  if (luminance > 0.35) return warmth > 15 ? "Medium Warm" : warmth < -5 ? "Medium Cool" : "Medium";
  if (luminance > 0.18) return warmth > 10 ? "Tan Warm" : "Tan";
  if (luminance > 0.08) return warmth > 5 ? "Deep Warm" : "Deep";
  return "Rich Deep";
}

function scoreColorForSkin(
  clothingHex: string,
  skinHex: string,
  undertone: "warm" | "cool" | "neutral",
  skinLuminance: number
): { score: number; reason: string } {
  const [r, g, b] = hexToRgb(clothingHex);
  const clothingLuminance = 0.2126 * (r / 255) + 0.7152 * (g / 255) + 0.0722 * (b / 255);
  const clothingUndertone = getUndertoneFromHex(clothingHex);
  const distance = deltaE(clothingHex, skinHex);

  let score = 50;
  const reasons: string[] = [];

  if (
    (undertone === "warm" && clothingUndertone === "warm") ||
    (undertone === "cool" && clothingUndertone === "cool")
  ) {
    score += 20;
    reasons.push("harmonizes with your undertone");
  } else if (
    (undertone === "warm" && clothingUndertone === "cool") ||
    (undertone === "cool" && clothingUndertone === "warm")
  ) {
    score -= 15;
    reasons.push("clashes with your undertone");
  }

  if (distance < 15) {
    score -= 20;
    reasons.push("too similar to skin tone");
  } else if (distance > 20 && distance < 60) {
    score += 10;
    reasons.push("creates flattering contrast");
  } else if (distance > 80) {
    score -= 5;
    reasons.push("very high contrast");
  }

  const lumDiff = Math.abs(clothingLuminance - skinLuminance);
  if (lumDiff > 0.3 && lumDiff < 0.8) {
    score += 10;
    reasons.push("great luminance balance");
  } else if (lumDiff < 0.1) {
    score -= 10;
    reasons.push("too little contrast");
  }

  if (undertone === "warm") {
    const [cr, , cb] = hexToRgb(clothingHex);
    if (cr - cb > 30) score += 10;
    if (cr - cb < -10) score -= 10;
  }

  if (undertone === "cool") {
    const [cr, , cb] = hexToRgb(clothingHex);
    if (cb - cr > 20) score += 10;
    if (cr - cb > 40) score -= 10;
  }

  score = Math.max(5, Math.min(100, score));

  const reason =
    reasons.length > 0
      ? reasons[0].charAt(0).toUpperCase() + reasons[0].slice(1)
      : score > 60
      ? "Good match for your complexion"
      : "May not be the most flattering choice";

  return { score, reason };
}

// ── Shopping links generator ──────────────────────────────────────────────────

function buildShoppingLinks(colorName: string, gender: string | undefined) {
  const genderTag = gender === "male" ? "mens" : gender === "female" ? "womens" : "";
  const query = encodeURIComponent(`${colorName} ${genderTag} clothing`.trim());
  const queryNykaa = encodeURIComponent(`${colorName} ${genderTag}`.trim());

  return [
    {
      platform: "Amazon",
      url: `https://www.amazon.in/s?k=${query}`,
      label: `Shop ${colorName} on Amazon`,
    },
    {
      platform: "Flipkart",
      url: `https://www.flipkart.com/search?q=${query}`,
      label: `Shop ${colorName} on Flipkart`,
    },
    {
      platform: "Nykaa Fashion",
      url: `https://nykaafashion.com/search?q=${queryNykaa}`,
      label: `Shop ${colorName} on Nykaa`,
    },
    {
      platform: "Ajio",
      url: `https://www.ajio.com/search/?text=${query}`,
      label: `Shop ${colorName} on Ajio`,
    },
  ];
}

// ── Skin tone analysis ────────────────────────────────────────────────────────

router.post("/skin/analyze", async (req, res) => {
  const parsed = AnalyzeSkinToneBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "invalid_request", message: "Invalid request body" });
    return;
  }

  const { imageBase64, gender, language } = parsed.data;

  const genderContext = gender === "male"
    ? "The user is MALE. Provide: 3 hairstyle suggestions suited to their face shape, 3 beard/facial hair styles that complement their face shape and features, skincare tips for their skin tone."
    : gender === "female"
    ? "The user is FEMALE. Provide: 3 hairstyle suggestions suited to their face shape, 3 makeup tips (foundation shade guidance, blush placement, eye makeup), 2 lipstick shade recommendations with hex colors, 2 eyebrow shaping tips for their face shape, skincare tips."
    : "Provide: 3 hairstyle suggestions suited to their face shape, skincare tips for their skin tone.";

  const prompt = `You are a world-class AI color analyst, dermatologist, and personal stylist. You specialize in individualized analysis for people from ALL backgrounds worldwide — especially South Asian, Indian, Middle Eastern, African, East Asian, and global skin tones. Every person has a completely unique skin tone. Never assume a generic tone.

TASK: Analyze this photo with TWO passes:
PASS 1: Detect the skin tone, undertone, and face shape from visible skin areas (face, neck, hands — NOT makeup, hair, or clothing).
PASS 2: Verify your analysis. Double-check the skin hex, undertone, and face shape. Correct if needed.

GENDER CONTEXT: ${genderContext}

Return a JSON object with EXACTLY this structure (no markdown, no extra text):
{
  "skinHex": "#RRGGBB",
  "undertone": "warm" | "cool" | "neutral",
  "faceShape": "oval" | "round" | "square" | "heart" | "diamond" | "oblong",
  "description": "2-3 sentences describing this person's unique skin tone, including region/heritage clues from the tone if visible, and what makes their complexion special",
  "styleRecommendations": {
    "hairstyles": [
      { "title": "Style name", "description": "Why this suits their face shape and features", "category": "hairstyle" }
    ],
    "beardStyles": [
      { "title": "Style name", "description": "Why this works for their face shape", "category": "beard" }
    ],
    "makeupTips": [
      { "title": "Tip title", "description": "Specific advice for their skin tone/undertone", "category": "makeup" }
    ],
    "lipstickShades": [
      { "title": "Shade name", "description": "Why this shade flatters their skin tone", "category": "lipstick" }
    ],
    "eyebrowTips": [
      { "title": "Tip title", "description": "Eyebrow shaping advice for their face shape", "category": "eyebrow" }
    ],
    "skincareTips": [
      { "title": "Tip title", "description": "Skincare routine advice for this skin tone and type", "category": "skincare" }
    ]
  }
}

RULES:
- skinHex must be the actual detected skin tone — be precise, not generic
- For beardStyles: only include if user is male, otherwise return empty array []
- For makeupTips, lipstickShades, eyebrowTips: only include if user is female, otherwise return empty array []
- hairstyles and skincareTips apply to ALL genders
- All descriptions must be specific to THIS person's detected features — not generic advice
- Return ONLY valid JSON`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 1500,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${imageBase64}`,
                detail: "high",
              },
            },
            { type: "text", text: prompt },
          ],
        },
      ],
    });

    const raw = response.choices[0]?.message?.content ?? "{}";
    let aiResult: {
      skinHex?: string;
      undertone?: string;
      faceShape?: string;
      description?: string;
      styleRecommendations?: {
        hairstyles?: Array<{ title: string; description: string; category: string }>;
        beardStyles?: Array<{ title: string; description: string; category: string }>;
        makeupTips?: Array<{ title: string; description: string; category: string }>;
        lipstickShades?: Array<{ title: string; description: string; category: string }>;
        eyebrowTips?: Array<{ title: string; description: string; category: string }>;
        skincareTips?: Array<{ title: string; description: string; category: string }>;
      };
    };

    try {
      const cleaned = raw.replace(/```json|```/g, "").trim();
      aiResult = JSON.parse(cleaned);
    } catch {
      aiResult = {};
    }

    const skinHex = aiResult.skinHex ?? "#C8956C";
    const undertone = (aiResult.undertone as "warm" | "cool" | "neutral") ?? "neutral";
    const faceShape = (aiResult.faceShape as "oval" | "round" | "square" | "heart" | "diamond" | "oblong") ?? "oval";
    const description = aiResult.description ?? "Natural skin tone with balanced undertones, uniquely suited to your heritage and features.";
    const styleRecs = aiResult.styleRecommendations ?? {};

    const [r, g, b] = hexToRgb(skinHex);
    const luminance = 0.2126 * (r / 255) + 0.7152 * (g / 255) + 0.0722 * (b / 255);
    const skinToneName = getSkinToneName(skinHex, luminance);

    // Score all palette colors
    const scored = COLOR_PALETTE.map((color) => {
      const { score, reason } = scoreColorForSkin(color.hex, skinHex, undertone, luminance);
      return {
        ...color,
        score,
        reason,
        shoppingLinks: buildShoppingLinks(color.name, gender),
      };
    });

    scored.sort((a, b) => b.score - a.score);

    const bestColors = scored.slice(0, 12).filter((c) => c.score >= 55);
    const avoidColors = scored.slice(-8).filter((c) => c.score <= 45);

    res.json({
      skinTone: { hex: skinHex, name: skinToneName, luminance },
      faceShape,
      bestColors,
      avoidColors,
      undertone,
      description,
      styleRecommendations: {
        hairstyles: styleRecs.hairstyles ?? [],
        beardStyles: styleRecs.beardStyles ?? [],
        makeupTips: styleRecs.makeupTips ?? [],
        lipstickShades: styleRecs.lipstickShades ?? [],
        eyebrowTips: styleRecs.eyebrowTips ?? [],
        skincareTips: styleRecs.skincareTips ?? [],
      },
    });
  } catch (err) {
    req.log.error({ err }, "Skin analysis failed");
    res.status(500).json({ error: "analysis_failed", message: "Skin tone analysis failed" });
  }
});

// ── Sessions ────────────────────────────────────────────────────────────────

router.post("/skin/sessions", async (req, res) => {
  const parsed = CreateSkinSessionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "invalid_request", message: "Invalid request body" });
    return;
  }

  const { gender, language, result } = parsed.data;

  try {
    const [session] = await db
      .insert(skinSessionsTable)
      .values({
        gender: gender ?? null,
        language: language ?? null,
        undertone: result.undertone,
        skinToneHex: result.skinTone.hex,
        skinToneName: result.skinTone.name,
        faceShape: result.faceShape ?? null,
        bestColors: result.bestColors,
        avoidColors: result.avoidColors,
        description: result.description,
      })
      .returning();

    res.status(201).json(session);
  } catch (err) {
    req.log.error({ err }, "Failed to create session");
    res.status(500).json({ error: "server_error", message: "Failed to save session" });
  }
});

router.get("/skin/sessions", async (req, res) => {
  try {
    const sessions = await db
      .select()
      .from(skinSessionsTable)
      .orderBy(skinSessionsTable.createdAt);

    res.json(sessions.reverse());
  } catch (err) {
    req.log.error({ err }, "Failed to list sessions");
    res.status(500).json({ error: "server_error", message: "Failed to fetch sessions" });
  }
});

router.get("/skin/sessions/:id", async (req, res) => {
  const parsed = GetSkinSessionParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "invalid_request", message: "Invalid session id" });
    return;
  }

  try {
    const [session] = await db
      .select()
      .from(skinSessionsTable)
      .where(eq(skinSessionsTable.id, parsed.data.id));

    if (!session) {
      res.status(404).json({ error: "not_found", message: "Session not found" });
      return;
    }

    res.json(session);
  } catch (err) {
    req.log.error({ err }, "Failed to get session");
    res.status(500).json({ error: "server_error", message: "Failed to fetch session" });
  }
});

export default router;
