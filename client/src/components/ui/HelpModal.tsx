import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface HelpModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function HelpModal({ open, onOpenChange }: HelpModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md border-primary/20 bg-card/95 backdrop-blur-xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display text-primary">How to Play</DialogTitle>
          <DialogDescription className="text-foreground/80 text-base">
            Master the art of sliding blocks to escape the grid.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="flex items-start gap-4">
            <div className="bg-primary/10 p-2 rounded-lg text-2xl">🎯</div>
            <div>
              <h4 className="font-bold text-foreground">Goal</h4>
              <p className="text-sm text-muted-foreground">Move the <span className="text-red-500 font-semibold">Red Block</span> to the exit on the right side.</p>
            </div>
          </div>
          
          <div className="flex items-start gap-4">
            <div className="bg-primary/10 p-2 rounded-lg text-2xl">↔️</div>
            <div>
              <h4 className="font-bold text-foreground">Movement</h4>
              <p className="text-sm text-muted-foreground">Horizontal blocks move left/right. Vertical blocks move up/down.</p>
            </div>
          </div>
          
          <div className="flex items-start gap-4">
            <div className="bg-primary/10 p-2 rounded-lg text-2xl">🧩</div>
            <div>
              <h4 className="font-bold text-foreground">Strategy</h4>
              <p className="text-sm text-muted-foreground">Clear the path by shifting other blocks out of the way. Think ahead!</p>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button onClick={() => onOpenChange(false)} className="bg-primary hover:bg-primary/90 text-white w-full sm:w-auto">
            Got it!
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
