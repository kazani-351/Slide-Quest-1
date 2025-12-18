import { 
  users, 
  leaderboard,
  dailyStats,
  userProgress,
  type User, 
  type InsertUser,
  type Leaderboard,
  type InsertLeaderboard,
  type DailyStats,
  type InsertDailyStats,
  type UserProgress,
  type InsertUserProgress
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Leaderboard methods
  getTopScoresForLevel(levelId: number, limit?: number): Promise<Leaderboard[]>;
  submitScore(score: InsertLeaderboard): Promise<Leaderboard>;
  
  // Daily stats methods
  getDailyStats(date: string): Promise<DailyStats | undefined>;
  incrementDailyStats(date: string, levelId: number, perfect: boolean): Promise<void>;
  
  // User progress methods (for future Farcaster auth)
  getUserProgress(userId: string): Promise<UserProgress[]>;
  saveUserProgress(progress: InsertUserProgress): Promise<UserProgress>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getTopScoresForLevel(levelId: number, limit: number = 10): Promise<Leaderboard[]> {
    return await db
      .select()
      .from(leaderboard)
      .where(eq(leaderboard.levelId, levelId))
      .orderBy(leaderboard.moves, desc(leaderboard.timestamp))
      .limit(limit);
  }

  async submitScore(score: InsertLeaderboard): Promise<Leaderboard> {
    const [result] = await db
      .insert(leaderboard)
      .values(score)
      .returning();
    return result;
  }

  async getDailyStats(date: string): Promise<DailyStats | undefined> {
    const [stats] = await db
      .select()
      .from(dailyStats)
      .where(eq(dailyStats.date, date));
    return stats || undefined;
  }

  async incrementDailyStats(date: string, levelId: number, perfect: boolean): Promise<void> {
    const existing = await this.getDailyStats(date);
    
    if (existing) {
      await db
        .update(dailyStats)
        .set({
          completions: sql`${dailyStats.completions} + 1`,
          perfectCompletions: perfect 
            ? sql`${dailyStats.perfectCompletions} + 1` 
            : dailyStats.perfectCompletions
        })
        .where(eq(dailyStats.date, date));
    } else {
      await db
        .insert(dailyStats)
        .values({
          date,
          levelId,
          completions: 1,
          perfectCompletions: perfect ? 1 : 0
        });
    }
  }

  async getUserProgress(userId: string): Promise<UserProgress[]> {
    return await db
      .select()
      .from(userProgress)
      .where(eq(userProgress.userId, userId));
  }

  async saveUserProgress(progress: InsertUserProgress): Promise<UserProgress> {
    const [result] = await db
      .insert(userProgress)
      .values(progress)
      .onConflictDoUpdate({
        target: [userProgress.userId, userProgress.levelId],
        set: {
          moves: progress.moves,
          perfect: progress.perfect,
          completed: progress.completed,
          timestamp: sql`NOW()`
        }
      })
      .returning();
    return result;
  }
}

export const storage = new DatabaseStorage();
