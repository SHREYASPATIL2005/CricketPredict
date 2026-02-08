import { motion } from 'framer-motion';
import { User, Award, Target, Crosshair } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import type { Player, Country, Team } from '@shared/types';

interface PlayerCardProps {
  player: Player;
  countryFlag?: string;
  country?: Country;
  teams?: Team[];
  onClick?: () => void;
}

export default function PlayerCard({ player, countryFlag, country, teams, onClick }: PlayerCardProps) {
  const flag = countryFlag || country?.flagEmoji;
  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'Batsman':
        return 'default';
      case 'Bowler':
        return 'secondary';
      case 'All-Rounder':
        return 'success';
      case 'Wicket-Keeper':
        return 'warning';
      default:
        return 'outline';
    }
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <Card 
        className="card-hover cursor-pointer"
        onClick={onClick}
      >
        <CardContent className="p-4">
          <div className="flex items-start gap-4">
            {/* Avatar */}
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
              {player.imageUrl ? (
                <img 
                  src={player.imageUrl} 
                  alt={player.name}
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                <User className="h-7 w-7 text-muted-foreground" />
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold truncate">{player.name}</h3>
                {flag && <span>{flag}</span>}
              </div>
              <Badge variant={getRoleBadgeVariant(player.role)} className="mt-1">
                {player.role}
              </Badge>
              <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
                <span>{player.battingStyle}</span>
                {player.bowlingStyle && (
                  <>
                    <span>•</span>
                    <span>{player.bowlingStyle}</span>
                  </>
                )}
              </div>
            </div>

            {/* Ranking */}
            {player.iccRanking && (
              <div className="text-right">
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Award className="h-3 w-3" />
                  ICC Rank
                </div>
                <p className="font-mono text-lg font-bold text-primary">
                  #{player.iccRanking}
                </p>
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="mt-4 grid grid-cols-3 gap-2 border-t border-border pt-3">
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                <Target className="h-3 w-3" />
                T20 Runs
              </div>
              <p className="font-mono font-semibold">{player.t20Runs?.toLocaleString() || '-'}</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                <Crosshair className="h-3 w-3" />
                Wickets
              </div>
              <p className="font-mono font-semibold">{player.t20Wickets || '-'}</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                Matches
              </div>
              <p className="font-mono font-semibold">{player.t20Matches || '-'}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
