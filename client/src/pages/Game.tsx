import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { Board } from "@/components/game/Board";
import { getLevel, levels } from "@/lib/levels";
import { getLevelProgress, saveProgress } from "@/lib/persistence";
import { getDailyLevelId } from "@/lib/dailyChallenge";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { HelpModal } from "@/components/ui/HelpModal";
import { 
  ArrowLeft, 
  RotateCcw, 
  Settings2, 
  HelpCircle, 
  Moon, 
  Sun,
  Share2,
  Trophy,
  ChevronRight,
  Star,
  Unlock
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
  const [dailyMatch] = useRoute("/daily");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  // Determine Level ID
  let levelId = 1;
  let isDaily = false;

  if (dailyMatch) {
    levelId = getDailyLevelId();
    isDaily = true;
  } else {
    levelId = parseInt(params?.id || "1");
  }

  const level = getLevel(levelId);
  const savedProgress = getLevelProgress(levelId);
  
  const [moves, setMoves] = useState(0);
  const [key, setKey] = useState(0); // To force reset board
  const [isWon, setIsWon] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [theme, setTheme] = useState<'light'|'dark'>('light');
  const [isPerfect, setIsPerfect] = useState(false);

  // Handle Theme
  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark');
      document.documentElement.classList.add('dark');
    }
  }, []);

  // Deep Link Toast Logic
  useEffect(() => {
    // Check if this level is technically "locked" but accessed directly
    // This is a naive check (assuming no Free Play mode check here for simplicity, or we can import it)
    // But mostly we just want to welcome them if they deep linked.
    if (!isDaily && levelId > 1) {
      const prevProgress = getLevelProgress(levelId - 1);
      if (!prevProgress?.completed) {
         // This level was accessed out of order (Deep Link)
         toast({
           title: "Level Unlocked via Link 🔓",
           description: "You've bypassed the lock to play this level directly.",
           duration: 4000,
         });
      }
    }
  }, [levelId, isDaily, toast]);

  const toggleTheme = () => {
    if (theme === 'light') {
      setTheme('dark');
      document.documentElement.classList.add('dark');
    } else {
      setTheme('light');
      document.documentElement.classList.remove('dark');
    }
  };

  const handleWin = async () => {
    if (isWon) return;
    setIsWon(true);
    
    const perfect = moves <= level.minMoves;
    setIsPerfect(perfect);
    saveProgress(levelId, moves, level.minMoves);

    // Optional: submit score to global leaderboard (non-blocking)
    const playerName = localStorage.getItem('slidequest_player_name') || 'Anonymous';
    api.submitScore(levelId, playerName, moves, perfect).catch(err => {
      console.log('Failed to submit score (optional):', err);
    });

    // Optional: track daily challenge stats (non-blocking)
    if (isDaily) {
      const today = new Date().toISOString().split('T')[0];
      api.completeDailyChallenge(today, levelId, perfect).catch(err => {
        console.log('Failed to update daily stats (optional):', err);
      });
    }

    toast({
      title: perfect ? "Perfect Run! 🌟" : "Level Complete! 🎉",
      description: perfect 
        ? `Solved in ${moves} moves (Optimal!).` 
        : `Solved in ${moves} moves. Optimal: ${level.minMoves}`,
      duration: 3000,
    });
  };

  const handleShare = () => {
    const text = `I solved Level ${levelId} ${isDaily ? '(Daily) ' : ''}on SlideQuest in ${moves} moves${isPerfect ? ' (Perfect!)' : ''}. 🧩\n\nPlay now: ${window.location.origin}/level/${levelId}`;
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to clipboard",
      description: "Share your score with a direct link!",
    });
  };

  const nextLevel = () => {
    if (isDaily) {
      setLocation('/'); // Back to home if daily
    } else if (levelId < levels.length) {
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
    setIsPerfect(false);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center p-4">
      {/* Header */}
      <div className="w-full max-w-lg flex items-center justify-between mb-8 pt-2">
        <Button variant="ghost" size="icon" onClick={() => setLocation('/')}>
          <ArrowLeft className="h-6 w-6" />
        </Button>
        
        <div className="text-center">
          <div className="flex items-center gap-2 justify-center">
            <h1 className="font-display font-bold text-xl tracking-tight">
              {isDaily ? 'DAILY CHALLENGE' : `LEVEL ${levelId}`}
            </h1>
            {isDaily && <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />}
          </div>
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
          <div className="flex items-center gap-1">
            <span className="text-xl font-mono font-bold text-muted-foreground">
              {savedProgress ? savedProgress.moves : '--'}
            </span>
            {savedProgress?.perfect && <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />}
          </div>
        </div>
      </div>

      {/* Game Board */}
      <div className="w-full flex-1 flex flex-col items-center justify-center min-h-[400px]">
        <Board 
          key={key}
          initialBlocks={level.blocks}
          onWin={handleWin}
          onMove={() => setMoves(m => m + 1)}
          isInteractable={!isWon}
        />
      </div>

      {/* Controls */}
      <div className="w-full max-w-lg mt-8 flex gap-4">
        {!isWon ? (
          <Button 
            variant="outline" 
            className="flex-1 h-12 text-base font-semibold border-primary/20 hover:bg-primary/5 hover:text-primary transition-colors"
            onClick={resetLevel}
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Reset
          </Button>
        ) : (
          <>
            <Button 
              variant="outline"
              className="flex-1 h-12 text-base font-semibold border-primary/20"
              onClick={handleShare}
            >
              <Share2 className="mr-2 h-4 w-4" />
              Share
            </Button>
            <Button 
              className="flex-1 h-12 text-base font-semibold bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 animate-in fade-in zoom-in duration-300"
              onClick={nextLevel}
            >
              {isDaily ? 'Done' : 'Next Level'}
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </>
        )}
      </div>

      <HelpModal open={showHelp} onOpenChange={setShowHelp} />
    </div>
  );
}
