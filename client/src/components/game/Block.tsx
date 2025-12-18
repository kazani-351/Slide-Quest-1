import { motion, useMotionValue, useTransform } from "framer-motion";
import { Block, GRID_SIZE } from "@/lib/gameLogic";
import { useEffect, useRef } from "react";

interface BlockProps {
  block: Block;
  cellSize: number;
  gap: number;
  onDragEnd: (id: number, newX: number, newY: number) => void;
  canMove: (id: number, delta: number) => boolean;
}

export function BlockComponent({ block, cellSize, gap, onDragEnd, canMove }: BlockProps) {
  const isHorizontal = block.type === 'horizontal';
  
  // Calculate visual dimensions
  const width = isHorizontal 
    ? block.length * cellSize + (block.length - 1) * gap 
    : cellSize;
  const height = !isHorizontal 
    ? block.length * cellSize + (block.length - 1) * gap 
    : cellSize;

  // Visual position based on grid coordinates
  const x = block.x * (cellSize + gap);
  const y = block.y * (cellSize + gap);

  // Colors
  const getBlockColor = () => {
    if (block.isTarget) return "bg-red-500 shadow-red-500/20";
    // Generate deterministic colors based on ID for Farcaster theme
    // We want a mix of purples, golds (classic), and maybe some neutrals
    const colors = [
      "bg-amber-400 shadow-amber-400/20", // Classic gold
      "bg-purple-400 shadow-purple-400/20", // Farcaster light purple
      "bg-indigo-500 shadow-indigo-500/20", 
      "bg-pink-400 shadow-pink-400/20",
      "bg-sky-400 shadow-sky-400/20",
      "bg-teal-400 shadow-teal-400/20",
    ];
    return colors[block.id % colors.length];
  };

  return (
    <motion.div
      drag={isHorizontal ? "x" : "y"}
      dragConstraints={{ 
        left: x, 
        right: x, 
        top: y, 
        bottom: y 
      }}
      dragElastic={0.1}
      dragMomentum={false}
      onDragEnd={(_, info) => {
        const offset = isHorizontal ? info.offset.x : info.offset.y;
        const totalSize = cellSize + gap;
        // Calculate how many cells we dragged
        const moveCells = Math.round(offset / totalSize);
        
        if (moveCells !== 0) {
           onDragEnd(block.id, block.x + (isHorizontal ? moveCells : 0), block.y + (!isHorizontal ? moveCells : 0));
        }
      }}
      // We use a custom drag logic to snap to grid during drag in a real implementation, 
      // but for simplicity and robustness we'll let it slide and snap on release.
      // To make it feel better, we could update the constraints dynamically, but that's complex.
      // Instead, we'll just allow free drag within reason and snap back if invalid.
      // Ideally, we'd pass constraints from the parent.
      
      // Actually, let's just update the position prop. Framer motion handles the animation.
      animate={{ x, y }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className={`absolute rounded-md shadow-lg border border-white/10 ${getBlockColor()} cursor-grab active:cursor-grabbing flex items-center justify-center`}
      style={{ 
        width, 
        height,
        // Add a subtle texture or pattern
        backgroundImage: 'linear-gradient(45deg, rgba(255,255,255,0.1) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.1) 50%, rgba(255,255,255,0.1) 75%, transparent 75%, transparent)',
        backgroundSize: '20px 20px'
      }}
    >
      {/* Decorative inner bevel */}
      <div className="absolute inset-1 rounded-sm border border-white/20 pointer-events-none" />
      
      {block.isTarget && (
        <div className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-1 bg-white/30 rounded-full" />
      )}
    </motion.div>
  );
}
