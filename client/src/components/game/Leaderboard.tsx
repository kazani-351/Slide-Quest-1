import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Trophy, Medal, Award, Star } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface LeaderboardProps {
  levelId: number;
}

export function Leaderboard({ levelId }: LeaderboardProps) {
  const { data: scores, isLoading } = useQuery({
    queryKey: ['leaderboard', levelId],
    queryFn: () => api.getLeaderboard(levelId),
    staleTime: 30000, // 30 seconds
  });

  if (isLoading) {
    return (
      <Card className="p-4">
        <h3 className="font-bold text-sm mb-3 flex items-center gap-2">
          <Trophy className="h-4 w-4" />
          Top Scores
        </h3>
        <div className="space-y-2">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-8 w-full" />
          ))}
        </div>
      </Card>
    );
  }

  if (!scores || scores.length === 0) {
    return (
      <Card className="p-4">
        <h3 className="font-bold text-sm mb-3 flex items-center gap-2">
          <Trophy className="h-4 w-4" />
          Top Scores
        </h3>
        <p className="text-xs text-muted-foreground">Be the first to solve this level!</p>
      </Card>
    );
  }

  const getRankIcon = (index: number) => {
    if (index === 0) return <Trophy className="h-4 w-4 text-yellow-500" />;
    if (index === 1) return <Medal className="h-4 w-4 text-gray-400" />;
    if (index === 2) return <Award className="h-4 w-4 text-amber-600" />;
    return <span className="text-xs text-muted-foreground w-4">{index + 1}</span>;
  };

  return (
    <Card className="p-4">
      <h3 className="font-bold text-sm mb-3 flex items-center gap-2">
        <Trophy className="h-4 w-4" />
        Top Scores
      </h3>
      <div className="space-y-1">
        {scores.slice(0, 5).map((score, index) => (
          <div key={score.id} className="flex items-center gap-2 text-sm py-1">
            {getRankIcon(index)}
            <span className="flex-1 truncate">{score.playerName}</span>
            <span className="font-mono font-bold text-primary">{score.moves}</span>
            {score.perfect && <Star className="h-3 w-3 text-yellow-400 fill-yellow-400" />}
          </div>
        ))}
      </div>
    </Card>
  );
}
