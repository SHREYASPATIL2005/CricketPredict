import { motion } from 'framer-motion';
import { Users, Trophy, MapPin } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import type { Team, Country, League } from '@shared/types';

interface TeamCardProps {
  team: Team;
  countryFlag?: string;
  country?: Country;
  league?: League;
  onClick?: () => void;
}

export default function TeamCard({ team, countryFlag, country, league, onClick }: TeamCardProps) {
  const flag = countryFlag || country?.flagEmoji;
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <Card 
        className="hover:shadow-md transition-shadow cursor-pointer overflow-hidden"
        onClick={onClick}
      >
        {/* Color Bar */}
        <div 
          className="h-2"
          style={{ 
            background: `linear-gradient(90deg, ${team.primaryColor} 0%, ${team.secondaryColor || team.primaryColor}80 100%)` 
          }}
        />
        
        <CardContent className="p-4">
          <div className="flex items-start gap-4">
            {/* Logo/Avatar */}
            <div 
              className="flex h-14 w-14 items-center justify-center rounded-lg"
              style={{ backgroundColor: `${team.primaryColor}20` }}
            >
              {team.logoUrl ? (
                <img 
                  src={team.logoUrl} 
                  alt={team.name}
                  className="h-10 w-10 object-contain"
                />
              ) : (
                <span 
                  className="text-2xl font-bold"
                  style={{ color: team.primaryColor }}
                >
                  {team.shortName.substring(0, 2)}
                </span>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold truncate">{team.name}</h3>
                {flag && <span>{flag}</span>}
              </div>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className="text-xs">
                  {team.shortName}
                </Badge>
                <Badge variant={team.type === 'national' ? 'default' : 'secondary'} className="text-xs capitalize">
                  {team.type}
                </Badge>
              </div>
            </div>

            {/* Titles */}
            {team.titlesWon !== undefined && team.titlesWon > 0 && (
              <div className="text-right">
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <Trophy className="h-3 w-3 text-amber-500" />
                  Titles
                </div>
                <p className="font-mono text-lg font-bold text-amber-500">
                  {team.titlesWon}
                </p>
              </div>
            )}
          </div>

          {/* Additional Info */}
          <div className="mt-4 flex flex-wrap gap-3 text-xs text-gray-500 border-t border-gray-200 pt-3">
            {team.captain && (
              <div className="flex items-center gap-1">
                <Users className="h-3 w-3" />
                <span>Captain: {team.captain}</span>
              </div>
            )}
            {team.coach && (
              <div className="flex items-center gap-1">
                <span>Coach: {team.coach}</span>
              </div>
            )}
            {team.foundedYear && (
              <div className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                <span>Est. {team.foundedYear}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
