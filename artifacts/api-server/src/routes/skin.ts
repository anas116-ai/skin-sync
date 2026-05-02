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
  // ── Warm reds / pinks ─────────────────────────────────────────────────────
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
  { hex: "#FF007F", name: "Rose Red" },
  { hex: "#FF1493", name: "Deep Pink" },
  { hex: "#FFB6C1", name: "Light Pink" },
  { hex: "#FF69B4", name: "Hot Pink" },
  { hex: "#DB7093", name: "Pale Violet Red" },
  { hex: "#FF5733", name: "Vermillion" },
  { hex: "#E34234", name: "Cinnabar" },

  // ── Warm neutrals / earth tones ───────────────────────────────────────────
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
  { hex: "#C19A6B", name: "Camel" },
  { hex: "#E3C39C", name: "Bisque" },
  { hex: "#F2D7B6", name: "Wheat" },
  { hex: "#D4A76A", name: "Copper Tan" },
  { hex: "#8B7355", name: "Khaki Brown" },

  // ── Cool blues / teals ────────────────────────────────────────────────────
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
  { hex: "#4FC3F7", name: "Light Sky Blue" },
  { hex: "#0288D1", name: "Dodger Blue" },
  { hex: "#006994", name: "Ocean Blue" },
  { hex: "#40E0D0", name: "Aquamarine" },
  { hex: "#008B8B", name: "Dark Cyan" },
  { hex: "#5BC8C8", name: "Medium Turquoise" },
  { hex: "#B0E0E6", name: "Powder Blue Light" },

  // ── Greens ────────────────────────────────────────────────────────────────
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
  { hex: "#3D9970", name: "Persian Green" },
  { hex: "#8E9B55", name: "Olive" },
  { hex: "#C8D6AF", name: "Sage" },
  { hex: "#5D8A66", name: "Fern Green" },
  { hex: "#2D6A4F", name: "Dark Forest Green" },
  { hex: "#90EE90", name: "Light Green" },
  { hex: "#228B22", name: "Forest" },
  { hex: "#556B2F", name: "Dark Olive" },
  { hex: "#8FBC8F", name: "Dark Sea Green" },
  { hex: "#A9D18E", name: "Pistachio" },

  // ── Purples / lavenders ───────────────────────────────────────────────────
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
  { hex: "#9400D3", name: "Dark Violet" },
  { hex: "#8A2BE2", name: "Blue Violet" },
  { hex: "#E6E6FA", name: "Lavender" },
  { hex: "#7B68EE", name: "Medium Slate Blue" },
  { hex: "#6600CC", name: "Electric Purple" },

  // ── Whites / grays / blacks ───────────────────────────────────────────────
  { hex: "#FFFFFF", name: "Pure White" },
  { hex: "#F8F9FA", name: "Snow White" },
  { hex: "#ECF0F1", name: "Cloud White" },
  { hex: "#FAF0E6", name: "Linen" },
  { hex: "#FFF8F0", name: "Floral White" },
  { hex: "#F5F5DC", name: "Beige White" },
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
  { hex: "#808080", name: "Middle Grey" },
  { hex: "#A8A8A8", name: "Ash Grey" },
  { hex: "#36454F", name: "Charcoal Blue" },

  // ── Navy / dark tones ─────────────────────────────────────────────────────
  { hex: "#2C3E50", name: "Midnight Navy" },
  { hex: "#1E3799", name: "Deep Navy" },
  { hex: "#0A3D62", name: "Dark Navy" },
  { hex: "#192A56", name: "Ink Blue" },
  { hex: "#353B48", name: "Gunmetal" },
  { hex: "#003153", name: "Prussian Blue" },
  { hex: "#002244", name: "Oxford Blue" },
  { hex: "#1B2A4A", name: "Night Blue" },

  // ── Mustard / ochre / yellows ─────────────────────────────────────────────
  { hex: "#F0E130", name: "Bright Yellow" },
  { hex: "#F9CA24", name: "Sunshine Yellow" },
  { hex: "#F6B93B", name: "Mango" },
  { hex: "#E58E26", name: "Amber" },
  { hex: "#CC8E35", name: "Mustard" },
  { hex: "#B7950B", name: "Dark Mustard" },
  { hex: "#D4AC0D", name: "Golden Yellow" },
  { hex: "#F7DC6F", name: "Pale Yellow" },
  { hex: "#FFD700", name: "Gold" },
  { hex: "#FFC200", name: "Saffron Yellow" },
  { hex: "#E6AC00", name: "Honey Yellow" },
  { hex: "#C9A000", name: "Ochre" },
  { hex: "#FADA5E", name: "Naples Yellow" },

  // ── Wearable tertiaries / vivid accents ──────────────────────────────────
  { hex: "#FF7F00", name: "Vivid Orange" },
  { hex: "#FF4500", name: "Orange Red" },
  { hex: "#007FFF", name: "Azure Blue" },
  { hex: "#588157", name: "Hunter Green" },
  { hex: "#9ACD32", name: "Apple Green" },

  // ── Dusty / muted / desaturated tones (ColorHunt-authentic) ──────────────
  { hex: "#C9A0A0", name: "Dusty Rose" },
  { hex: "#B5838D", name: "Mauve" },
  { hex: "#E5989B", name: "Muted Blush" },
  { hex: "#FFCDB2", name: "Peach Cream" },
  { hex: "#FFB4A2", name: "Soft Salmon" },
  { hex: "#D4A5A5", name: "Muted Pink" },
  { hex: "#7BAAB7", name: "Dusty Blue" },
  { hex: "#8BA7B2", name: "Slate Teal" },
  { hex: "#9FA8DA", name: "Periwinkle Blue" },
  { hex: "#B39DB5", name: "Dusty Lavender" },
  { hex: "#9B89A6", name: "Dusty Mauve" },
  { hex: "#7A9E7E", name: "Dusty Sage" },
  { hex: "#87A98A", name: "Muted Sage" },
  { hex: "#A3B18A", name: "Herb Green" },
  { hex: "#C19875", name: "Greige" },
  { hex: "#B8A89A", name: "Taupe" },
  { hex: "#C4B5A5", name: "Mushroom" },
  { hex: "#9E8C7C", name: "Warm Mocha" },
  { hex: "#6B5B4E", name: "Warm Umber" },
  { hex: "#CF6432", name: "Rust" },
  { hex: "#C85C38", name: "Brick" },
  { hex: "#D4704A", name: "Burnt Terracotta" },
  { hex: "#CB4335", name: "Brick Red" },
  { hex: "#6D2B3D", name: "Deep Wine" },
  { hex: "#700020", name: "Bordeaux" },
  { hex: "#9B1B30", name: "Ruby" },
  { hex: "#5B8A8B", name: "Muted Teal" },
  { hex: "#5F8575", name: "Eucalyptus" },
  { hex: "#4E7C73", name: "Sage Teal" },

  // ── Indian / South Asian traditional clothing colors ──────────────────────
  { hex: "#F4C430", name: "Haldi Yellow" },
  { hex: "#5A6E1C", name: "Mehendi Green" },
  { hex: "#BF1C2C", name: "Sindoor Red" },
  { hex: "#005F6B", name: "Peacock Blue" },
  { hex: "#FFA500", name: "Marigold Orange" },
  { hex: "#D91E7A", name: "Rani Pink" },
  { hex: "#E63946", name: "Gulabi Red" },
  { hex: "#1A4F8C", name: "Jaipur Blue" },
  { hex: "#8C1A1A", name: "Heritage Red" },
  { hex: "#C05A3B", name: "Copper Jaipur" },
  { hex: "#7B5EA7", name: "Indigo Violet" },
  { hex: "#D4A0A0", name: "Rose Gold" },
  { hex: "#4B3832", name: "Dark Chocolate" },
  { hex: "#CC7722", name: "Ochre Gold" },
  { hex: "#8B4058", name: "Plum Maroon" },
  { hex: "#006B57", name: "Bottle Green" },
  { hex: "#E8B86D", name: "Turmeric Glow" },
  { hex: "#9C4A4A", name: "Chandan Red" },
  { hex: "#3D7EAA", name: "Neelam Blue" },
  { hex: "#B05C3E", name: "Copper Bronze" },

  // ── SEASONAL COLOR ANALYSIS SYSTEM ──────────────────────────────────────────

  // TRUE SPRING — warm, bright, clear ───────────────────────────────────────
  { hex: "#FF7F5E", name: "True Coral" },
  { hex: "#FA8072", name: "Warm Salmon" },
  { hex: "#FFAD93", name: "Warm Peach Glow" },
  { hex: "#FC6C85", name: "Watermelon Pink" },
  { hex: "#7DBE66", name: "Grass Green" },
  { hex: "#4DC8CC", name: "Clear Aqua" },
  { hex: "#3D6B9A", name: "Spring Navy" },
  { hex: "#79CDCD", name: "Warm Turquoise" },
  { hex: "#FFF8E7", name: "Warm White" },
  { hex: "#FF9966", name: "Peachy Orange" },
  { hex: "#CCFF33", name: "Spring Lime" },
  { hex: "#FFB347", name: "Apricot Warm" },
  { hex: "#F08080", name: "Light Coral" },

  // LIGHT SPRING — warm, very light, delicate ────────────────────────────────
  { hex: "#FBB9A0", name: "Delicate Peach" },
  { hex: "#FFDAB9", name: "Peach Blush" },
  { hex: "#F7E7CE", name: "Champagne" },
  { hex: "#FFAEC9", name: "Sweet Baby Pink" },
  { hex: "#F0D9A0", name: "Pale Gold" },
  { hex: "#B5EAD7", name: "Soft Mint Cream" },
  { hex: "#E8CBE0", name: "Pale Rose Lilac" },
  { hex: "#F9E4B7", name: "Vanilla Cream" },
  { hex: "#FDDEB4", name: "Buttercream" },
  { hex: "#C8F0D8", name: "Pale Jade" },
  { hex: "#FFE4E1", name: "Misty Rose" },
  { hex: "#FFF0C8", name: "Honeydew Cream" },

  // BRIGHT SPRING — warm, vivid, saturated ──────────────────────────────────
  { hex: "#FF6B57", name: "Bright Coral" },
  { hex: "#00CC66", name: "Bright Jade" },
  { hex: "#00CFCF", name: "Bright Aqua" },
  { hex: "#FF69B4", name: "Bright Hot Pink" },
  { hex: "#FFC800", name: "Vivid Gold" },
  { hex: "#58C8E0", name: "Clear Sky Blue" },
  { hex: "#A0E040", name: "Electric Lime" },

  // TRUE SUMMER — cool, soft, muted ──────────────────────────────────────────
  { hex: "#E8A0A0", name: "Soft Rose Summer" },
  { hex: "#B0C4DE", name: "Powder Steel Blue" },
  { hex: "#7FC7B8", name: "Soft Teal Summer" },
  { hex: "#A0B0B8", name: "Cool Blue Grey" },
  { hex: "#D08098", name: "Cool Rose" },
  { hex: "#8898C0", name: "Blue Periwinkle" },
  { hex: "#B0A8C0", name: "Muted Lavender" },
  { hex: "#98B8C0", name: "Soft Teal Blue" },
  { hex: "#C8A0B0", name: "Muted Rose" },
  { hex: "#7898A8", name: "Dusty Blue Summer" },

  // LIGHT SUMMER — cool, very light ─────────────────────────────────────────
  { hex: "#F5D0D0", name: "Pale Rose Light" },
  { hex: "#FFCCD2", name: "Powder Blush" },
  { hex: "#D8ECF8", name: "Pale Ice Blue" },
  { hex: "#C8E8E0", name: "Pale Seafoam" },
  { hex: "#E8D8F8", name: "Pale Lilac" },
  { hex: "#C8D8C8", name: "Pale Sage Summer" },
  { hex: "#F0E8F0", name: "Whisper Lavender" },
  { hex: "#D8E8F8", name: "Pale Baby Blue" },
  { hex: "#F0DCE8", name: "Faint Blush" },

  // SOFT SUMMER — cool, deeper muted ────────────────────────────────────────
  { hex: "#A88090", name: "Soft Mauve Summer" },
  { hex: "#7898A0", name: "Dusty Blue Steel" },
  { hex: "#805878", name: "Soft Aubergine" },
  { hex: "#607080", name: "Blue Stone" },
  { hex: "#9A7878", name: "Rose Taupe" },
  { hex: "#788898", name: "Slate Blue Cool" },
  { hex: "#8890A0", name: "Cool Slate" },
  { hex: "#A898A0", name: "Smoky Rose" },

  // TRUE AUTUMN — warm, muted, earthy ───────────────────────────────────────
  { hex: "#CC5500", name: "True Burnt Orange" },
  { hex: "#808000", name: "True Olive" },
  { hex: "#CD7F32", name: "True Bronze" },
  { hex: "#8B2252", name: "Warm Burgundy Autumn" },
  { hex: "#B87333", name: "True Copper" },
  { hex: "#C3B091", name: "True Khaki" },
  { hex: "#FFBF00", name: "True Amber" },
  { hex: "#8A9A5B", name: "Warm Moss" },
  { hex: "#A07850", name: "Spice Brown" },
  { hex: "#8B6040", name: "Tobacco" },
  { hex: "#9B6030", name: "Saddle Brown" },
  { hex: "#C68420", name: "Bronze Gold" },
  { hex: "#5E3020", name: "Deep Rust" },
  { hex: "#8B5A2B", name: "Raw Sienna" },

  // LIGHT AUTUMN — warm, light muted ────────────────────────────────────────
  { hex: "#FFF3D9", name: "Warm Ivory" },
  { hex: "#D89080", name: "Light Rust" },
  { hex: "#B8B060", name: "Light Olive" },
  { hex: "#D8B050", name: "Light Gold" },
  { hex: "#E8C87A", name: "Golden Beige" },
  { hex: "#A8B890", name: "Autumn Sage" },
  { hex: "#C8A87A", name: "Warm Caramel" },
  { hex: "#D0A06A", name: "Honey Tan" },
  { hex: "#E8C8A0", name: "Warm Sand" },
  { hex: "#B8A060", name: "Antique Gold" },

  // DEEP AUTUMN — warm, very deep ───────────────────────────────────────────
  { hex: "#4A2000", name: "Deep Espresso" },
  { hex: "#3B4A1A", name: "Dark Olive Green" },
  { hex: "#8B2020", name: "Deep Terracotta" },
  { hex: "#1C3A1C", name: "Dark Cypress" },
  { hex: "#5A1A30", name: "Deep Aubergine" },
  { hex: "#8A5800", name: "Dark Amber Gold" },
  { hex: "#5A2A18", name: "Mahogany" },
  { hex: "#4A3020", name: "Rich Chocolate" },
  { hex: "#6A3010", name: "Deep Chestnut" },

  // TRUE WINTER — cool, clear, vivid ────────────────────────────────────────
  { hex: "#D40000", name: "True Red Winter" },
  { hex: "#0A1C5C", name: "Winter Navy" },
  { hex: "#009050", name: "True Emerald" },
  { hex: "#580068", name: "Deep Plum" },
  { hex: "#CC0090", name: "Bright Magenta" },
  { hex: "#2040A0", name: "Royal Blue Winter" },
  { hex: "#C8E0F0", name: "Ice Blue Winter" },
  { hex: "#006080", name: "Deep Teal Winter" },
  { hex: "#800040", name: "Wine Burgundy" },
  { hex: "#003A60", name: "Prussian Navy" },

  // BRIGHT WINTER — cool, vivid, saturated ─────────────────────────────────
  { hex: "#FF0090", name: "True Fuchsia" },
  { hex: "#7B00BB", name: "Royal Purple" },
  { hex: "#0050CC", name: "Bright Cobalt" },
  { hex: "#00B0A8", name: "Bright Teal Winter" },
  { hex: "#CC0000", name: "Brilliant Red" },
  { hex: "#FF4060", name: "Bright Coral Pink" },
  { hex: "#FF0068", name: "Vivid Magenta Pink" },
  { hex: "#00CC88", name: "Vivid Emerald" },

  // DEEP WINTER — cool, very dark, dramatic ─────────────────────────────────
  { hex: "#5A0818", name: "Deep Garnet" },
  { hex: "#3A0050", name: "Deep Violet Black" },
  { hex: "#102030", name: "Dark Teal Navy" },
  { hex: "#2A0030", name: "Dark Aubergine" },
  { hex: "#004040", name: "Deep Teal Dark" },
  { hex: "#301030", name: "Midnight Plum" },
  { hex: "#3A1010", name: "Deep Burgundy Dark" },

  // ── ColorHunt-style curated palettes ─────────────────────────────────────
  { hex: "#B5451B", name: "Burnt Sienna" },
  { hex: "#E2703A", name: "Copper Glow" },
  { hex: "#EEB76B", name: "Apricot" },
  { hex: "#3A6351", name: "Pine Green" },
  { hex: "#F2D096", name: "Peach Sand" },
  { hex: "#D4E8C2", name: "Honeydew" },
  { hex: "#A8D8EA", name: "Baby Blue" },
  { hex: "#AA96DA", name: "Wisteria" },
  { hex: "#FCBAD3", name: "Carnation Pink" },
  { hex: "#2B4865", name: "Dark Teal Blue" },
  { hex: "#256D85", name: "Payne Grey Blue" },
  { hex: "#8FE3CF", name: "Seafoam" },
  { hex: "#002B5B", name: "Deep Sea Navy" },
  { hex: "#E0C9A6", name: "Almond" },
  { hex: "#9B2335", name: "Wine Red" },
  { hex: "#6D4C7D", name: "Dark Mauve" },
  { hex: "#F38181", name: "Melon" },
  { hex: "#95E1D3", name: "Tiffany Blue" },
  { hex: "#3D5A80", name: "Slate Ocean" },
  { hex: "#98C1D9", name: "Carolina Blue" },
  { hex: "#EE6C4D", name: "Burnt Orange" },
  { hex: "#293241", name: "Midnight Slate" },
  { hex: "#F67280", name: "Coral Pink" },
  { hex: "#C06C84", name: "Rosy Mauve" },
  { hex: "#6C5B7B", name: "Muted Purple" },
  { hex: "#355C7D", name: "Denim Blue" },
  { hex: "#F8B400", name: "Amber Gold" },
  { hex: "#96CEB4", name: "Celadon" },
  { hex: "#FFEAA7", name: "Cream Yellow" },
  { hex: "#DFE6E9", name: "Pale Steel" },
  { hex: "#636FA4", name: "French Grey Blue" },
  { hex: "#E58C8A", name: "Dusty Coral" },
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

  const prompt = `You are the world's most precise AI skin tone analyst, colorimetrist, and personal stylist. You have trained on millions of photos across all ethnic, regional, and heritage backgrounds — South Asian, Indian (all regions), Sri Lankan, Pakistani, Bangladeshi, Middle Eastern, African, East African, West African, East Asian, Southeast Asian, Central Asian, Latin American, Mediterranean, European, and all mixed-heritage tones.

═══════════════════════════════════════════════════════
CRITICAL ACCURACY PROTOCOL — READ BEFORE ANALYZING
═══════════════════════════════════════════════════════

STEP 1 — IDENTIFY BARE SKIN ZONES:
  Look ONLY at: forehead, cheeks, jawline, neck, inner arm (if visible), back of hands
  IGNORE: hair color, eye color, lip color, makeup, clothing, jewelry, tan lines, shadows

STEP 2 — PIXEL-LEVEL SKIN HEX:
  Sample 5+ different skin areas. Average the raw RGB values.
  Adjust for photo lighting:
    - Warm/orange lighting → shift R slightly down, B slightly up
    - Cool/blue lighting → shift B slightly down, R slightly up
    - Flash → ignore blown-out highlights
  The skinHex must be the person's ACTUAL skin tone, not the photo color.

STEP 3 — UNDERTONE DETERMINATION (use all 3 methods):
  METHOD A — Vein test: Are visible veins blue/purple (cool) or green (warm)?
  METHOD B — Skin color bias: Pink/red/blue hues = cool; Yellow/peach/golden = warm; Mix = neutral
  METHOD C — Overall cast: Does skin look better next to silver or gold tones?
  Majority vote across 3 methods = final undertone.

STEP 4 — FACE SHAPE (measure proportions):
  Oval: face length > width, forehead slightly wider than jaw, gentle curves
  Round: similar width and length, round chin, full cheeks
  Square: strong jaw = forehead width, angular
  Heart: wide forehead, narrow pointed chin
  Diamond: narrow forehead AND jaw, widest at cheeks
  Oblong: face significantly longer than wide, straight sides

STEP 5 — VERIFY. Re-examine your results. Confirm the hex is accurate to within ΔE < 8.

═══════════════════════════════════════════════════════
GENDER CONTEXT
═══════════════════════════════════════════════════════
${genderContext}

═══════════════════════════════════════════════════════
OUTPUT FORMAT — Return ONLY valid JSON, no markdown
═══════════════════════════════════════════════════════
{
  "skinHex": "#RRGGBB",
  "undertone": "warm" | "cool" | "neutral",
  "faceShape": "oval" | "round" | "square" | "heart" | "diamond" | "oblong",
  "description": "3 sentences: (1) Describe the exact tone — light/medium/deep, warm/cool cast, any special qualities like golden undertone or rich melanin. (2) Mention likely heritage/region if the tone suggests it. (3) What makes this complexion unique and beautiful.",
  "styleRecommendations": {
    "hairstyles": [
      { "title": "Specific hairstyle name", "description": "Precise reason why this cut/style flatters THIS face shape and enhances their features", "category": "hairstyle" }
    ],
    "beardStyles": [
      { "title": "Specific beard style name", "description": "Exactly how this style suits their face shape — e.g. 'adds jaw definition to balance the wider cheekbones'", "category": "beard" }
    ],
    "makeupTips": [
      { "title": "Specific technique or product type", "description": "Step-by-step or shade-specific advice calibrated to their detected undertone and depth", "category": "makeup" }
    ],
    "lipstickShades": [
      { "title": "Shade name + finish", "description": "Why this exact shade complements their skin tone — name the pigment family (e.g. berry, nude-brown, coral)", "category": "lipstick" }
    ],
    "eyebrowTips": [
      { "title": "Technique name", "description": "Shape/arch advice specific to their face shape — e.g. 'soft arch peaks at two-thirds for heart face'", "category": "eyebrow" }
    ],
    "skincareTips": [
      { "title": "Product/routine step", "description": "Targeted advice: ingredients to seek (e.g. niacinamide for uneven tone), concerns common to this skin depth, daily SPF importance", "category": "skincare" }
    ]
  }
}

ABSOLUTE RULES:
1. skinHex MUST be the actual detected average skin color — never guess or use a stereotype hex
2. Never return generic advice — every item must be specific to what you see in THIS photo
3. beardStyles: return [] for female, 3 items for male
4. makeupTips + lipstickShades + eyebrowTips: return [] for male, 2-3 items each for female
5. hairstyles: always 3 items
6. skincareTips: always 3 items
7. Return ONLY the JSON object — no text before or after`;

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

    const bestColors = scored.slice(0, 18).filter((c) => c.score >= 50);
    const avoidColors = scored.slice(-12).filter((c) => c.score <= 45);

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
