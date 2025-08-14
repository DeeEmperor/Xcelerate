import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  twitterUsername: text("twitter_username"),
  twitterConnected: boolean("twitter_connected").default(false),
  niche: text("niche").default("Productivity & Personal Development"),
  toneOfVoice: text("tone_of_voice").default("Professional"),
  postingFrequency: text("posting_frequency").default("3 times per day"),
  autoApprove: boolean("auto_approve").default(false),
  manualReview: boolean("manual_review").default(true),
});

export const posts = pgTable("posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  content: text("content").notNull(),
  status: text("status").notNull().default("draft"), // draft, scheduled, published
  scheduledAt: timestamp("scheduled_at"),
  publishedAt: timestamp("published_at"),
  likes: integer("likes").default(0),
  retweets: integer("retweets").default(0),
  comments: integer("comments").default(0),
  impressions: integer("impressions").default(0),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const ideas = pgTable("ideas", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  content: text("content").notNull(),
  topic: text("topic").notNull(),
  tone: text("tone").notNull(),
  status: text("status").notNull().default("pending"), // pending, approved, rejected
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const analytics = pgTable("analytics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  date: timestamp("date").notNull(),
  totalPosts: integer("total_posts").default(0),
  totalLikes: integer("total_likes").default(0),
  totalRetweets: integer("total_retweets").default(0),
  totalImpressions: integer("total_impressions").default(0),
  engagementRate: text("engagement_rate").default("0%"),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  twitterUsername: true,
  niche: true,
  toneOfVoice: true,
  postingFrequency: true,
  autoApprove: true,
  manualReview: true,
});

export const insertPostSchema = createInsertSchema(posts).pick({
  content: true,
  scheduledAt: true,
});

export const insertIdeaSchema = createInsertSchema(ideas).pick({
  content: true,
  topic: true,
  tone: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertPost = z.infer<typeof insertPostSchema>;
export type Post = typeof posts.$inferSelect;
export type InsertIdea = z.infer<typeof insertIdeaSchema>;
export type Idea = typeof ideas.$inferSelect;
export type Analytics = typeof analytics.$inferSelect;
