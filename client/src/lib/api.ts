import type { Leaderboard, DailyStats } from "@shared/schema";

export const api = {
  // Leaderboard
  async getLeaderboard(levelId: number): Promise<Leaderboard[]> {
    const res = await fetch(`/api/leaderboard/${levelId}`);
    if (!res.ok) throw new Error("Failed to fetch leaderboard");
    return res.json();
  },

  async submitScore(levelId: number, playerName: string, moves: number, perfect: boolean): Promise<Leaderboard> {
    const res = await fetch("/api/leaderboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ levelId, playerName, moves, perfect }),
    });
    if (!res.ok) throw new Error("Failed to submit score");
    return res.json();
  },

  // Daily Challenge
  async getDailyStats(date: string): Promise<DailyStats> {
    const res = await fetch(`/api/daily/${date}`);
    if (!res.ok) throw new Error("Failed to fetch daily stats");
    return res.json();
  },

  async completeDailyChallenge(date: string, levelId: number, perfect: boolean): Promise<void> {
    const res = await fetch("/api/daily/complete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date, levelId, perfect }),
    });
    if (!res.ok) throw new Error("Failed to update daily stats");
  },
};
