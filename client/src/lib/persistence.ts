export interface LevelProgress {
  moves: number;
  completed: boolean;
  perfect: boolean;
  timestamp: number;
}

export interface GameProgress {
  [levelId: number]: LevelProgress;
}

const STORAGE_KEY = 'slidequest_progress_v1';
const FREE_PLAY_KEY = 'slidequest_free_play';

export const saveProgress = (levelId: number, moves: number, minMoves: number) => {
  const current = getProgress();
  const existing = current[levelId];
  
  if (existing && existing.moves <= moves) {
    return; 
  }

  const progress: LevelProgress = {
    moves,
    completed: true,
    perfect: moves <= minMoves,
    timestamp: Date.now()
  };

  const updated = { ...current, [levelId]: progress };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
};

export const getProgress = (): GameProgress => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch (e) {
    console.error('Failed to load progress', e);
    return {};
  }
};

export const getLevelProgress = (levelId: number): LevelProgress | null => {
  const progress = getProgress();
  return progress[levelId] || null;
};

export const setFreePlayMode = (enabled: boolean) => {
  localStorage.setItem(FREE_PLAY_KEY, JSON.stringify(enabled));
};

export const getFreePlayMode = (): boolean => {
  try {
    const saved = localStorage.getItem(FREE_PLAY_KEY);
    return saved ? JSON.parse(saved) : false;
  } catch {
    return false;
  }
};
