import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, uniqueIndex, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const leaderboard = pgTable("leaderboard", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  levelId: integer("level_id").notNull(),
  playerName: text("player_name").notNull(),
  moves: integer("moves").notNull(),
  perfect: boolean("perfect").notNull().default(false),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
}, (table) => ({
  levelIdIdx: index("level_id_idx").on(table.levelId),
  levelMovesIdx: index("level_moves_idx").on(table.levelId, table.moves),
}));

export const dailyStats = pgTable("daily_stats", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  date: text("date").notNull(),
  levelId: integer("level_id").notNull(),
  completions: integer("completions").notNull().default(0),
  perfectCompletions: integer("perfect_completions").notNull().default(0),
}, (table) => ({
  dateUnique: uniqueIndex("date_unique").on(table.date),
}));

export const userProgress = pgTable("user_progress", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: text("user_id").notNull(),
  levelId: integer("level_id").notNull(),
  moves: integer("moves").notNull(),
  perfect: boolean("perfect").notNull(),
  completed: boolean("completed").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
}, (table) => ({
  userLevelUnique: uniqueIndex("user_level_unique").on(table.userId, table.levelId),
  userIdIdx: index("user_id_idx").on(table.userId),
}));

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertLeaderboardSchema = z.object({
  levelId: z.number(),
  playerName: z.string(),
  moves: z.number(),
  perfect: z.boolean(),
});

export const insertDailyStatsSchema = z.object({
  date: z.string(),
  levelId: z.number(),
  completions: z.number().default(0),
  perfectCompletions: z.number().default(0),
});

export const insertUserProgressSchema = z.object({
  userId: z.string(),
  levelId: z.number(),
  moves: z.number(),
  perfect: z.boolean(),
  completed: z.boolean(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertLeaderboard = z.infer<typeof insertLeaderboardSchema>;
export type InsertDailyStats = z.infer<typeof insertDailyStatsSchema>;
export type InsertUserProgress = z.infer<typeof insertUserProgressSchema>;
export type Leaderboard = typeof leaderboard.$inferSelect;
export type DailyStats = typeof dailyStats.$inferSelect;
export type UserProgress = typeof userProgress.$inferSelect;
