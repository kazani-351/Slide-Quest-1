import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Users, Star } from "lucide-react";

interface DailyChallengeBannerProps {
  levelId: number;
}

export function DailyChallengeBanner({ levelId }: DailyChallengeBannerProps) {
  const today = new Date().toISOString().split('T')[0];
  
  const { data: stats } = useQuery({
    queryKey: ['daily-stats', today],
    queryFn: () => api.getDailyStats(today),
    staleTime: 60000, // 1 minute
  });

  if (!stats || stats.completions === 0) {
    return null;
  }

  return (
    <div className="w-full max-w-lg mb-4 px-4 py-2 bg-gradient-to-r from-primary/10 to-primary/5 rounded-lg border border-primary/20 flex items-center justify-between">
      <div className="flex items-center gap-2 text-sm">
        <Users className="h-4 w-4 text-primary" />
        <span className="font-medium">{stats.completions} players</span>
        <span className="text-muted-foreground">solved today</span>
      </div>
      {stats.perfectCompletions > 0 && (
        <div className="flex items-center gap-1 text-xs">
          <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
          <span className="font-medium">{stats.perfectCompletions} perfect</span>
        </div>
      )}
    </div>
  );
}
