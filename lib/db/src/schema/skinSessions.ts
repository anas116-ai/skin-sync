import { pgTable, serial, text, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const shoppingLinkSchema = z.object({
  platform: z.string(),
  url: z.string(),
  label: z.string(),
});

export const colorRecommendationSchema = z.object({
  hex: z.string(),
  name: z.string(),
  score: z.number(),
  reason: z.string(),
  shoppingLinks: z.array(shoppingLinkSchema).default([]),
});

export type ColorRecommendation = z.infer<typeof colorRecommendationSchema>;

export const skinToneSchema = z.object({
  hex: z.string(),
  name: z.string(),
  luminance: z.number(),
});

export type SkinTone = z.infer<typeof skinToneSchema>;

export const skinSessionsTable = pgTable("skin_sessions", {
  id: serial("id").primaryKey(),
  gender: text("gender"),
  language: text("language"),
  undertone: text("undertone").notNull(),
  skinToneHex: text("skin_tone_hex").notNull(),
  skinToneName: text("skin_tone_name").notNull(),
  faceShape: text("face_shape"),
  bestColors: jsonb("best_colors").notNull().$type<ColorRecommendation[]>(),
  avoidColors: jsonb("avoid_colors").notNull().$type<ColorRecommendation[]>(),
  description: text("description").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertSkinSessionSchema = createInsertSchema(skinSessionsTable).omit({ id: true, createdAt: true });
export type InsertSkinSession = z.infer<typeof insertSkinSessionSchema>;
export type SkinSession = typeof skinSessionsTable.$inferSelect;
