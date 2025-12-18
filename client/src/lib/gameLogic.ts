export type BlockType = 'horizontal' | 'vertical';

export interface Block {
  id: number;
  type: BlockType;
  length: number;
  x: number;
  y: number;
  isTarget?: boolean;
}

export interface Level {
  id: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  blocks: Block[];
  minMoves: number;
}

export const GRID_SIZE = 6;

export function isColliding(block: Block, blocks: Block[], gridSize: number = GRID_SIZE): boolean {
  // Check boundary collision
  if (block.x < 0 || block.y < 0) return true;
  if (block.type === 'horizontal') {
    if (block.x + block.length > gridSize) return true;
  } else {
    if (block.y + block.length > gridSize) return true;
  }

  // Check block collision
  const blockCells = getBlockCells(block);
  
  for (const other of blocks) {
    if (other.id === block.id) continue;
    const otherCells = getBlockCells(other);
    
    for (const c1 of blockCells) {
      for (const c2 of otherCells) {
        if (c1.x === c2.x && c1.y === c2.y) return true;
      }
    }
  }
  
  return false;
}

export function getBlockCells(block: Block): {x: number, y: number}[] {
  const cells = [];
  for (let i = 0; i < block.length; i++) {
    if (block.type === 'horizontal') {
      cells.push({ x: block.x + i, y: block.y });
    } else {
      cells.push({ x: block.x, y: block.y + i });
    }
  }
  return cells;
}

export function hasWon(blocks: Block[]): boolean {
  const target = blocks.find(b => b.isTarget);
  if (!target) return false;
  // Win if target (horizontal) touches the right edge
  // Usually target is at y=2. Exit is at x=6 (index 4+2=6)
  return target.x === GRID_SIZE - target.length;
}
