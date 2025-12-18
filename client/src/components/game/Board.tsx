import { useState, useEffect, useRef } from "react";
import { Block, GRID_SIZE, isColliding, hasWon } from "@/lib/gameLogic";
import { BlockComponent } from "./Block";
import confetti from "canvas-confetti";

interface BoardProps {
  initialBlocks: Block[];
  onWin: () => void;
  onMove: () => void;
  isInteractable?: boolean;
}

export function Board({ initialBlocks, onWin, onMove, isInteractable = true }: BoardProps) {
  const [blocks, setBlocks] = useState<Block[]>(initialBlocks);
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerSize, setContainerSize] = useState(0);

  useEffect(() => {
    setBlocks(initialBlocks);
  }, [initialBlocks]);

  useEffect(() => {
    if (!containerRef.current) return;
    
    // Initial size
    setContainerSize(containerRef.current.clientWidth);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        // Use requestAnimationFrame to avoid "ResizeObserver loop limit exceeded"
        requestAnimationFrame(() => {
           setContainerSize(entry.contentRect.width);
        });
      }
    });

    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // Calculate grid metrics
  const gap = 4; // px
  // Ensure size is valid before dividing
  const cellSize = containerSize > 0 ? (containerSize - (GRID_SIZE - 1) * gap) / GRID_SIZE : 0;

  const handleDragEnd = (id: number, newX: number, newY: number) => {
    if (!isInteractable) return;

    const block = blocks.find(b => b.id === id);
    if (!block) return;

    // Constrain to grid boundaries
    let targetX = Math.max(0, Math.min(GRID_SIZE - (block.type === 'horizontal' ? block.length : 1), newX));
    let targetY = Math.max(0, Math.min(GRID_SIZE - (block.type === 'vertical' ? block.length : 1), newY));

    // Determine direction and range of movement
    const isHorizontal = block.type === 'horizontal';
    const currentPos = isHorizontal ? block.x : block.y;
    const targetPos = isHorizontal ? targetX : targetY;
    
    const step = targetPos > currentPos ? 1 : -1;
    let actualPos = currentPos;
    
    if (currentPos !== targetPos) {
      for (let p = currentPos + step; step > 0 ? p <= targetPos : p >= targetPos; p += step) {
        const testBlock = { 
          ...block, 
          x: isHorizontal ? p : block.x, 
          y: !isHorizontal ? p : block.y 
        };
        
        if (isColliding(testBlock, blocks)) {
          break; // Hit something
        }
        actualPos = p;
      }
    }

    if (actualPos !== currentPos) {
      const newBlocks = blocks.map(b => 
        b.id === id 
          ? { ...b, x: isHorizontal ? actualPos : b.x, y: !isHorizontal ? actualPos : b.y } 
          : b
      );
      setBlocks(newBlocks);
      onMove();

      if (hasWon(newBlocks)) {
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#855DCD', '#ffffff', '#FFD700'],
          disableForReducedMotion: true
        });
        onWin();
      }
    }
  };

  const canMove = (id: number, delta: number) => {
    return true;
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-full aspect-square bg-card/50 rounded-xl border-4 border-primary/20 p-1 shadow-inner backdrop-blur-sm touch-none select-none overflow-hidden"
      style={{ 
        maxWidth: '500px',
        margin: '0 auto',
        // Enforce rigid layout
        contain: 'paint layout'
      }}
    >
      {/* Grid Lines for visual guidance */}
      <div className="absolute inset-1 grid grid-cols-6 grid-rows-6 gap-[4px] pointer-events-none opacity-20">
        {Array.from({ length: 36 }).map((_, i) => (
          <div key={i} className="bg-foreground/20 rounded-sm" />
        ))}
      </div>

      {/* Exit Marker */}
      <div className="absolute right-0 top-[33.33%] w-1 h-[16.66%] bg-green-400/50 blur-sm translate-x-1/2 z-0 rounded-full" />
      <div className="absolute right-[-12px] top-[33.33%] w-6 h-[16.66%] border-y-2 border-r-2 border-green-500/30 rounded-r-lg z-0 flex items-center justify-center">
         <div className="w-1 h-8 bg-green-500/20 animate-pulse" />
      </div>

      <div className="relative w-full h-full">
        {containerSize > 0 && blocks.map(block => (
          <BlockComponent 
            key={block.id} 
            block={block} 
            cellSize={cellSize} 
            gap={gap}
            onDragEnd={handleDragEnd}
            canMove={canMove}
          />
        ))}
      </div>
    </div>
  );
}
