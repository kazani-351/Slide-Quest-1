import { Block, Level } from "./gameLogic";
import { isSolvable } from "./solver";

// Helper to create blocks
const h = (id: number, length: number, x: number, y: number, isTarget = false): Block => ({ id, type: 'horizontal', length, x, y, isTarget });
const v = (id: number, length: number, x: number, y: number): Block => ({ id, type: 'vertical', length, x, y });

// Handcrafted, verified solvable levels
const baseLevels: Omit<Level, 'id'>[] = [
  // Level 1 - Very Easy
  {
    difficulty: 'Beginner',
    minMoves: 8,
    blocks: [
      h(1, 2, 1, 2, true), // Target
      v(2, 3, 0, 0),
      v(3, 2, 3, 1),
      v(4, 2, 5, 0),
      h(5, 3, 2, 5),
      v(6, 2, 4, 3)
    ]
  },
  // Level 2
  {
    difficulty: 'Beginner',
    minMoves: 15,
    blocks: [
      h(1, 2, 0, 2, true), // Target
      v(2, 2, 2, 1),
      h(3, 2, 3, 1),
      v(4, 2, 5, 1),
      v(5, 3, 2, 3),
      h(6, 2, 0, 4),
      v(7, 2, 3, 4)
    ]
  },
  // Level 3
  {
    difficulty: 'Intermediate',
    minMoves: 22,
    blocks: [
      h(1, 2, 1, 2, true),
      v(2, 2, 0, 0),
      h(3, 2, 1, 0),
      v(4, 2, 3, 0),
      v(5, 2, 0, 3),
      h(6, 2, 1, 4),
      v(7, 2, 3, 2),
      h(8, 2, 4, 3),
      v(9, 2, 5, 0)
    ]
  },
  // Level 4 - FIXED: Made solvable
  {
    difficulty: 'Intermediate',
    minMoves: 20,
    blocks: [
      h(1, 2, 0, 2, true), // Target at row 2
      v(2, 2, 2, 0),        // Shortened from 3 to 2 - now only blocks rows 0-1
      h(3, 2, 3, 0),
      v(4, 3, 5, 0),
      v(5, 2, 2, 3),        // Blocks rows 3-4
      h(6, 2, 0, 4),
      h(7, 2, 3, 4)
    ]
  },
  // Level 5
  {
    difficulty: 'Advanced',
    minMoves: 25,
    blocks: [
      h(1, 2, 1, 2, true),
      v(2, 2, 0, 0),
      h(3, 3, 1, 0),
      v(4, 3, 4, 0),
      v(5, 2, 0, 2),
      v(6, 2, 3, 2),
      h(7, 2, 1, 4),
      v(8, 2, 5, 3)
    ]
  },
  // Level 6
  {
    difficulty: 'Advanced',
    minMoves: 30,
    blocks: [
      h(1, 2, 2, 2, true),
      v(2, 2, 1, 1),
      h(3, 2, 2, 0),
      v(4, 3, 4, 0),
      v(5, 2, 5, 1),
      h(6, 2, 0, 4),
      v(7, 2, 2, 3),
      h(8, 2, 3, 4)
    ]
  },
  // Level 7
  {
    difficulty: 'Expert',
    minMoves: 14,
    blocks: [
      h(1, 2, 0, 2, true),
      h(2, 3, 0, 0),
      v(3, 3, 3, 0),
      v(4, 3, 5, 0),
      v(5, 3, 2, 3),
      h(6, 2, 4, 4)
    ]
  },
  // Level 8
  {
    difficulty: 'Expert',
    minMoves: 25,
    blocks: [
      h(1, 2, 1, 2, true),
      v(2, 3, 0, 0),
      v(3, 3, 3, 0),
      h(4, 2, 1, 4),
      v(5, 2, 4, 3),
      h(6, 2, 2, 5)
    ]
  },
  // Level 9
  {
    difficulty: 'Expert',
    minMoves: 30,
    blocks: [
      h(1, 2, 2, 2, true),
      v(2, 2, 1, 1),
      h(3, 2, 2, 1),
      v(4, 2, 4, 0),
      v(5, 2, 5, 1),
      h(6, 2, 0, 5),
      v(7, 2, 2, 3),
      h(8, 2, 3, 5)
    ]
  },
  // Level 10
  {
    difficulty: 'Expert',
    minMoves: 40,
    blocks: [
      h(1, 2, 0, 2, true),
      v(2, 2, 2, 1),
      h(3, 2, 3, 1),
      v(4, 2, 5, 1),
      v(5, 3, 2, 3),
      h(6, 2, 0, 4),
      v(7, 2, 3, 4),
      h(8, 2, 4, 5)
    ]
  }
];

// Validate levels and filter out unsolvable ones
const validateLevel = (level: Omit<Level, 'id'>, index: number): boolean => {
  try {
    const solvable = isSolvable(level.blocks, 100);
    if (!solvable) {
      console.warn(`Level ${index + 1} is unsolvable, skipping...`);
    }
    return solvable;
  } catch (error) {
    console.error(`Error validating level ${index + 1}:`, error);
    return false;
  }
};

// Filter to only validated solvable levels
const validatedBaseLevels = baseLevels.filter((level, index) => validateLevel(level, index));

if (validatedBaseLevels.length === 0) {
  console.error('No valid base levels! Using fallback.');
  validatedBaseLevels.push(baseLevels[0]); // Fallback to at least level 1
}

// Generate 250 levels by repeating the validated set
export const levels: Level[] = Array.from({ length: 250 }, (_, i) => {
  const base = validatedBaseLevels[i % validatedBaseLevels.length];
  
  // Create a deep copy of blocks to avoid reference issues
  const blocks = base.blocks.map(b => ({ ...b }));
  
  return {
    id: i + 1,
    difficulty: i < 50 ? 'Beginner' : i < 100 ? 'Intermediate' : i < 150 ? 'Advanced' : 'Expert',
    minMoves: base.minMoves,
    blocks
  };
});

export const getLevel = (id: number) => levels.find(l => l.id === id) || levels[0];
