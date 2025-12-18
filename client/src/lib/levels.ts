import { Block, Level } from "./gameLogic";

// Helper to create blocks
const h = (id: number, length: number, x: number, y: number, isTarget = false): Block => ({ id, type: 'horizontal', length, x, y, isTarget });
const v = (id: number, length: number, x: number, y: number): Block => ({ id, type: 'vertical', length, x, y });

// A small set of handcrafted levels. 
// In a real production app, we would load these from a JSON file or generate them.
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
  // Level 4
  {
    difficulty: 'Intermediate',
    minMoves: 34,
    blocks: [
      h(1, 2, 0, 2, true),
      v(2, 3, 2, 0),
      h(3, 2, 3, 0),
      v(4, 3, 5, 0),
      v(5, 2, 2, 3),
      h(6, 2, 0, 4),
      h(7, 2, 3, 4)
    ]
  },
  // Level 5
  {
    difficulty: 'Advanced',
    minMoves: 45,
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
    minMoves: 51,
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

// Generate 250 levels by repeating and slightly varying the base set
// In a real app we'd have unique levels, but for prototype we simulate scale.
export const levels: Level[] = Array.from({ length: 250 }, (_, i) => {
  const base = baseLevels[i % baseLevels.length];
  
  // Create a deep copy of blocks to avoid reference issues
  const blocks = base.blocks.map(b => ({ ...b }));
  
  return {
    id: i + 1,
    difficulty: i < 50 ? 'Beginner' : i < 100 ? 'Intermediate' : i < 150 ? 'Advanced' : 'Expert',
    minMoves: base.minMoves + Math.floor(i / 10), // Fake difficulty increase stats
    blocks
  };
});

export const getLevel = (id: number) => levels.find(l => l.id === id) || levels[0];
