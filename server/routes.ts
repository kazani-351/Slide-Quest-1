import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertLeaderboardSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Leaderboard API
  app.get("/api/leaderboard/:levelId", async (req, res) => {
    try {
      const levelId = parseInt(req.params.levelId);
      if (isNaN(levelId)) {
        return res.status(400).json({ error: "Invalid level ID" });
      }
      
      const scores = await storage.getTopScoresForLevel(levelId, 10);
      res.json(scores);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      res.status(500).json({ error: "Failed to fetch leaderboard" });
    }
  });

  app.post("/api/leaderboard", async (req, res) => {
    try {
      const data = insertLeaderboardSchema.parse(req.body);
      const result = await storage.submitScore(data);
      res.json(result);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error submitting score:", error);
      res.status(500).json({ error: "Failed to submit score" });
    }
  });

  // Daily Challenge Stats API
  app.get("/api/daily/:date", async (req, res) => {
    try {
      const stats = await storage.getDailyStats(req.params.date);
      if (!stats) {
        return res.json({ completions: 0, perfectCompletions: 0 });
      }
      res.json(stats);
    } catch (error) {
      console.error("Error fetching daily stats:", error);
      res.status(500).json({ error: "Failed to fetch daily stats" });
    }
  });

  app.post("/api/daily/complete", async (req, res) => {
    try {
      const { date, levelId, perfect } = req.body;
      if (!date || !levelId || perfect === undefined) {
        return res.status(400).json({ error: "Missing required fields" });
      }
      
      await storage.incrementDailyStats(date, levelId, perfect);
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating daily stats:", error);
      res.status(500).json({ error: "Failed to update daily stats" });
    }
  });

  return httpServer;
}
