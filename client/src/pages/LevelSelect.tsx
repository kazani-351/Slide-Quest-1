import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { levels } from "@/lib/levels";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Trophy, Play, Info, Lock } from "lucide-react";
import { HelpModal } from "@/components/ui/HelpModal";

export default function LevelSelect() {
  const [, setLocation] = useLocation();
  const [showHelp, setShowHelp] = useState(false);
  
  // Mock progress
  const progress = JSON.parse(localStorage.getItem('slidequest_progress') || '{}');
  const completedCount = Object.keys(progress).length;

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
          
          <div className="flex items-center gap-4">
            <div className="bg-white/20 p-3 rounded-xl backdrop-blur-sm">
              <Trophy className="h-6 w-6 text-yellow-300" />
            </div>
            <div>
              <p className="text-sm text-white/80 font-medium">Progress</p>
              <p className="text-2xl font-bold">{completedCount} / {levels.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Level Grid */}
      <div className="flex-1 -mt-8 px-4 pb-8 z-10">
        <ScrollArea className="h-[calc(100vh-200px)] rounded-t-3xl bg-card shadow-2xl border-x border-t border-white/10">
          <div className="p-6">
            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-3">
              {levels.map((level) => {
                const isCompleted = progress[level.id]?.completed;
                // Simple unlock logic: Level 1 is unlocked, others unlock if previous is completed
                const isUnlocked = level.id === 1 || progress[level.id - 1]?.completed;

                return (
                  <button
                    key={level.id}
                    disabled={!isUnlocked}
                    onClick={() => setLocation(`/level/${level.id}`)}
                    className={`
                      aspect-square rounded-xl flex items-center justify-center text-lg font-bold transition-all duration-200
                      ${isCompleted 
                        ? 'bg-primary text-white shadow-lg shadow-primary/20 hover:scale-105' 
                        : isUnlocked 
                          ? 'bg-secondary text-secondary-foreground hover:bg-secondary/80 hover:scale-105'
                          : 'bg-muted text-muted-foreground opacity-50 cursor-not-allowed'
                      }
                    `}
                  >
                    {isUnlocked ? level.id : <Lock className="h-4 w-4" />}
                  </button>
                );
              })}
            </div>
          </div>
        </ScrollArea>
      </div>

      <HelpModal open={showHelp} onOpenChange={setShowHelp} />
    </div>
  );
}
