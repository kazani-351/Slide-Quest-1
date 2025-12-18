import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { levels } from "@/lib/levels";
import { getProgress, getFreePlayMode, setFreePlayMode } from "@/lib/persistence";
import { getDailyLevelId } from "@/lib/dailyChallenge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Trophy, Info, Lock, Star, Calendar, Unlock, AlertTriangle } from "lucide-react";
import { HelpModal } from "@/components/ui/HelpModal";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";

export default function LevelSelect() {
  const [, setLocation] = useLocation();
  const [showHelp, setShowHelp] = useState(false);
  const [freePlay, setFreePlay] = useState(getFreePlayMode());
  const [showFreePlayWarning, setShowFreePlayWarning] = useState(false);
  
  const progress = getProgress();
  const completedCount = Object.values(progress).filter(p => p.completed).length;
  const perfectCount = Object.values(progress).filter(p => p.perfect).length;
  
  const handleFreePlayToggle = (checked: boolean) => {
    if (checked) {
      setShowFreePlayWarning(true);
    } else {
      setFreePlay(false);
      setFreePlayMode(false);
    }
  };

  const confirmFreePlay = () => {
    setFreePlay(true);
    setFreePlayMode(true);
    setShowFreePlayWarning(false);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Hero Header */}
      <div className="relative bg-primary text-white p-8 pb-16 overflow-hidden">
        <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-10"></div>
        <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/20 rounded-full blur-3xl"></div>
        
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-6">
            <h1 className="text-4xl font-display font-bold tracking-tight">SlideQuest</h1>
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-white hover:bg-white/20"
              onClick={() => setShowHelp(true)}
            >
              <Info className="h-6 w-6" />
            </Button>
          </div>
          
          <div className="flex gap-4 mb-4">
            <div className="flex items-center gap-3 bg-white/10 p-3 rounded-xl backdrop-blur-sm flex-1">
              <div className="bg-white/20 p-2 rounded-lg">
                <Trophy className="h-5 w-5 text-yellow-300" />
              </div>
              <div>
                <p className="text-xs text-white/80 font-medium uppercase tracking-wider">Solved</p>
                <p className="text-xl font-bold">{completedCount} <span className="text-white/50 text-sm">/ {levels.length}</span></p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 bg-white/10 p-3 rounded-xl backdrop-blur-sm flex-1">
              <div className="bg-white/20 p-2 rounded-lg">
                <Star className="h-5 w-5 text-yellow-300 fill-yellow-300" />
              </div>
              <div>
                <p className="text-xs text-white/80 font-medium uppercase tracking-wider">Perfect</p>
                <p className="text-xl font-bold">{perfectCount}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2 bg-white/10 p-2 rounded-lg backdrop-blur-sm w-fit">
            <Switch 
              id="free-play-mode" 
              checked={freePlay}
              onCheckedChange={handleFreePlayToggle}
              className="data-[state=checked]:bg-green-400"
            />
            <Label htmlFor="free-play-mode" className="text-white text-sm font-medium cursor-pointer flex items-center gap-2">
              {freePlay ? <Unlock className="h-3 w-3" /> : <Lock className="h-3 w-3 opacity-70" />}
              Free Play Mode
            </Label>
          </div>
        </div>
      </div>

      {/* Level Grid */}
      <div className="flex-1 -mt-8 px-4 pb-8 z-10 flex flex-col gap-4">
        
        {/* Daily Challenge Card */}
        <button 
          onClick={() => setLocation('/daily')}
          className="w-full bg-card p-4 rounded-xl shadow-lg border border-primary/20 flex items-center gap-4 hover:scale-[1.02] transition-transform active:scale-[0.98]"
        >
          <div className="bg-primary/10 p-3 rounded-full">
            <Calendar className="h-6 w-6 text-primary" />
          </div>
          <div className="text-left flex-1">
            <h3 className="font-bold text-lg text-foreground">Daily Challenge</h3>
            <p className="text-sm text-muted-foreground">Solve the puzzle of the day!</p>
          </div>
          <div className="bg-secondary p-2 rounded-lg">
            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
          </div>
        </button>

        <ScrollArea className="flex-1 bg-card shadow-2xl border border-white/10 rounded-3xl">
          <div className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Campaign</h3>
              {freePlay && (
                <span className="text-xs font-medium text-green-600 bg-green-100 px-2 py-1 rounded-full border border-green-200">
                  Sandbox Active
                </span>
              )}
            </div>
            
            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-3">
              {levels.map((level) => {
                const levelProgress = progress[level.id];
                const isCompleted = levelProgress?.completed;
                const isPerfect = levelProgress?.perfect;
                
                // Unlock logic: 
                // 1. Level 1 always unlocked
                // 2. Unlocked if previous completed
                // 3. Unlocked if Free Play is active
                const isUnlocked = level.id === 1 || progress[level.id - 1]?.completed || freePlay;

                return (
                  <button
                    key={level.id}
                    disabled={!isUnlocked}
                    onClick={() => setLocation(`/level/${level.id}`)}
                    className={`
                      relative aspect-square rounded-xl flex items-center justify-center text-lg font-bold transition-all duration-200
                      ${isCompleted 
                        ? 'bg-primary text-white shadow-lg shadow-primary/20 hover:scale-105' 
                        : isUnlocked 
                          ? 'bg-secondary text-secondary-foreground hover:bg-secondary/80 hover:scale-105'
                          : 'bg-muted text-muted-foreground opacity-30 cursor-not-allowed'
                      }
                    `}
                  >
                    {isUnlocked ? level.id : <Lock className="h-4 w-4" />}
                    
                    {/* Perfect Star Badge */}
                    {isPerfect && (
                      <div className="absolute -top-1 -right-1 bg-yellow-400 text-yellow-900 rounded-full p-0.5 shadow-sm border border-white">
                        <Star className="h-2 w-2 fill-current" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </ScrollArea>
      </div>

      <HelpModal open={showHelp} onOpenChange={setShowHelp} />

      <AlertDialog open={showFreePlayWarning} onOpenChange={setShowFreePlayWarning}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Enable Free Play Mode?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will unlock all 250 levels immediately. You might skip the intended difficulty curve and learning process.
              <br /><br />
              Progress will still be saved normally.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmFreePlay}>Enable Sandbox</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
