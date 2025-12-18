import { Block, GRID_SIZE, isColliding, hasWon, getBlockCells } from "./gameLogic";

interface GameState {
  blocks: Block[];
  moves: number;
}

function getStateKey(blocks: Block[]): string {
  return blocks
    .map(b => `${b.id}:${b.x},${b.y}`)
    .sort()
    .join('|');
}

function getValidMoves(block: Block, allBlocks: Block[]): number[] {
  const moves: number[] = [];
  const isHorizontal = block.type === 'horizontal';
  
  // Try moving in both directions
  for (const delta of [-1, 1]) {
    let canMove = true;
    const newBlock = {
      ...block,
      x: isHorizontal ? block.x + delta : block.x,
      y: !isHorizontal ? block.y + delta : block.y,
    };
    
    if (!isColliding(newBlock, allBlocks)) {
      moves.push(delta);
    }
  }
  
  return moves;
}

export function isSolvable(initialBlocks: Block[], maxDepth: number = 1000): boolean {
  const visited = new Set<string>();
  const queue: GameState[] = [{ blocks: initialBlocks, moves: 0 }];
  
  while (queue.length > 0) {
    const state = queue.shift()!;
    
    if (state.moves > maxDepth) {
      return false; // Too deep, assume unsolvable
    }
    
    // Check if won
    if (hasWon(state.blocks)) {
      return true;
    }
    
    const stateKey = getStateKey(state.blocks);
    if (visited.has(stateKey)) {
      continue;
    }
    visited.add(stateKey);
    
    // Try moving each block
    for (const block of state.blocks) {
      const validMoves = getValidMoves(block, state.blocks);
      
      for (const delta of validMoves) {
        const newBlocks = state.blocks.map(b => {
          if (b.id === block.id) {
            return {
              ...b,
              x: block.type === 'horizontal' ? block.x + delta : block.x,
              y: block.type === 'vertical' ? block.y + delta : block.y,
            };
          }
          return b;
        });
        
        queue.push({ blocks: newBlocks, moves: state.moves + 1 });
      }
    }
  }
  
  return false; // No solution found
}

export function findOptimalMoves(initialBlocks: Block[], maxDepth: number = 1000): number {
  const visited = new Map<string, number>();
  const queue: GameState[] = [{ blocks: initialBlocks, moves: 0 }];
  
  while (queue.length > 0) {
    const state = queue.shift()!;
    
    if (state.moves > maxDepth) {
      return -1; // Too deep
    }
    
    // Check if won
    if (hasWon(state.blocks)) {
      return state.moves;
    }
    
    const stateKey = getStateKey(state.blocks);
    const previousMoves = visited.get(stateKey);
    if (previousMoves !== undefined && previousMoves <= state.moves) {
      continue;
    }
    visited.set(stateKey, state.moves);
    
    // Try moving each block
    for (const block of state.blocks) {
      const validMoves = getValidMoves(block, state.blocks);
      
      for (const delta of validMoves) {
        const newBlocks = state.blocks.map(b => {
          if (b.id === block.id) {
            return {
              ...b,
              x: block.type === 'horizontal' ? block.x + delta : block.x,
              y: block.type === 'vertical' ? block.y + delta : block.y,
            };
          }
          return b;
        });
        
        queue.push({ blocks: newBlocks, moves: state.moves + 1 });
      }
    }
  }
  
  return -1; // No solution found
}
