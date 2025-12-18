import { levels } from "./levels";

export const getDailyLevelId = (): number => {
  const today = new Date();
  // Create a seed from YYYY-MM-DD
  const seedStr = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
  
  // Simple hash function for the seed
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    const char = seedStr.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  
  // Use positive hash
  const positiveHash = Math.abs(hash);
  
  // Select a level ID (1 to 250) based on the hash
  // ensuring we don't pick level 0 (ids start at 1)
  return (positiveHash % levels.length) + 1;
};

export const isDailyChallenge = (levelId: number): boolean => {
  return levelId === getDailyLevelId();
};

export const getDailyChallengeStatus = () => {
  const id = getDailyLevelId();
  // Check persistence for this specific level ID *today*? 
  // For simplicity in this prototype, we just check if the level is completed in general progress.
  // In a full app, we might want separate "Daily Challenge" tracking.
  return { id };
};
