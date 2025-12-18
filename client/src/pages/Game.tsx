import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { Board } from "@/components/game/Board";
import { getLevel, levels } from "@/lib/levels";
import { Button } from "@/components/ui/button";
import { HelpModal } from "@/components/ui/HelpModal";
import { 
  ArrowLeft, 
  RotateCcw, 
  Settings2, 
  HelpCircle, 
  Moon, 
  Sun,
  Menu,
  Trophy,
  ChevronRight
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Game() {
  const [match, params] = useRoute("/level/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const levelId = parseInt(params?.id || "1");
  const level = getLevel(levelId);
  
  const [moves, setMoves] = useState(0);
  const [key, setKey] = useState(0); // To force reset board
  const [isWon, setIsWon] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [theme, setTheme] = useState<'light'|'dark'>('light');

  // Handle Theme
  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark');
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleTheme = () => {
    if (theme === 'light') {
      setTheme('dark');
      document.documentElement.classList.add('dark');
    } else {
      setTheme('light');
      document.documentElement.classList.remove('dark');
    }
  };

  const handleWin = () => {
    if (isWon) return;
    setIsWon(true);
    toast({
      title: "Level Complete! 🎉",
      description: `You solved it in ${moves} moves.`,
      duration: 3000,
    });
  };

  const nextLevel = () => {
    if (levelId < levels.length) {
      setLocation(`/level/${levelId + 1}`);
      resetLevel();
    } else {
      setLocation('/');
    }
  };

  const resetLevel = () => {
    setKey(prev => prev + 1);
    setMoves(0);
    setIsWon(false);
  };

  // Persist progress (Mock)
  useEffect(() => {
    if (isWon) {
      const saved = JSON.parse(localStorage.getItem('slidequest_progress') || '{}');
      saved[levelId] = { moves, completed: true };
      localStorage.setItem('slidequest_progress', JSON.stringify(saved));
    }
  }, [isWon]);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center p-4">
      {/* Header */}
      <div className="w-full max-w-lg flex items-center justify-between mb-8 pt-2">
        <Button variant="ghost" size="icon" onClick={() => setLocation('/')}>
          <ArrowLeft className="h-6 w-6" />
        </Button>
        
        <div className="text-center">
          <h1 className="font-display font-bold text-xl tracking-tight">LEVEL {levelId}</h1>
          <p className="text-xs text-muted-foreground font-medium tracking-widest uppercase">{level.difficulty}</p>
        </div>

        <div className="flex gap-1">
           <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <Settings2 className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={toggleTheme}>
                {theme === 'light' ? <Moon className="mr-2 h-4 w-4" /> : <Sun className="mr-2 h-4 w-4" />}
                {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setShowHelp(true)}>
                <HelpCircle className="mr-2 h-4 w-4" />
                Help
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="w-full max-w-lg flex justify-between items-center mb-6 px-4 py-3 bg-secondary/50 rounded-2xl border border-border/50 backdrop-blur-sm">
        <div className="flex flex-col">
          <span className="text-[10px] uppercase text-muted-foreground font-bold tracking-wider">Moves</span>
          <span className="text-xl font-mono font-bold text-primary">{moves}</span>
        </div>
        
        <div className="flex flex-col items-end">
          <span className="text-[10px] uppercase text-muted-foreground font-bold tracking-wider">Best</span>
          <span className="text-xl font-mono font-bold text-muted-foreground">--</span>
        </div>
      </div>

      {/* Game Board */}
      <div className="w-full flex-1 flex flex-col items-center justify-center min-h-[400px]">
        <Board 
          key={key}
          initialBlocks={level.blocks}
          onWin={handleWin}
          onMove={() => setMoves(m => m + 1)}
        />
      </div>

      {/* Controls */}
      <div className="w-full max-w-lg mt-8 flex gap-4">
        <Button 
          variant="outline" 
          className="flex-1 h-12 text-base font-semibold border-primary/20 hover:bg-primary/5 hover:text-primary transition-colors"
          onClick={resetLevel}
        >
          <RotateCcw className="mr-2 h-4 w-4" />
          Reset
        </Button>
        
        {isWon && (
          <Button 
            className="flex-1 h-12 text-base font-semibold bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 animate-in fade-in zoom-in duration-300"
            onClick={nextLevel}
          >
            Next Level
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>

      <HelpModal open={showHelp} onOpenChange={setShowHelp} />
    </div>
  );
}
