import { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Trophy, Clock, CheckCircle2, Filter } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../components/ui/select';
import { useMatches, useLeagues, useTeams, useVenues } from '../hooks/use-cricket-data';

export default function Matches() {
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [leagueFilter, setLeagueFilter] = useState<string>('');
  
  const { data: matches, isLoading } = useMatches();
  const { data: leagues } = useLeagues();
  const { data: teams } = useTeams();
  const { data: venues } = useVenues();

  const getTeam = (id: number) => teams?.find(t => t.id === id);
  const getVenue = (id: number) => venues?.find(v => v.id === id);
  const getLeague = (id?: number) => id ? leagues?.find(l => l.id === id) : null;

  const filteredMatches = matches?.filter(match => {
    if (statusFilter && match.status !== statusFilter) return false;
    if (leagueFilter && match.leagueId !== Number(leagueFilter)) return false;
    return true;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'live': return <div className="h-3 w-3 rounded-full bg-red-500 animate-pulse" />;
      case 'upcoming': return <Clock className="h-4 w-4 text-yellow-500" />;
      default: return null;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      completed: 'bg-green-500/10 text-green-500 border-green-500/20',
      live: 'bg-red-500/10 text-red-500 border-red-500/20',
      upcoming: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
    };
    return variants[status] || '';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Matches</h1>
          <p className="text-gray-500 mt-1">
            View all cricket matches and their outcomes
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1">
            <Trophy className="h-3 w-3" />
            {matches?.length || 0} Total
          </Badge>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Filters:</span>
            </div>
            
            <Select value={statusFilter || 'all'} onValueChange={(v) => setStatusFilter(v === 'all' ? '' : v)}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="upcoming">Upcoming</SelectItem>
                <SelectItem value="live">Live</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>

            <Select value={leagueFilter || 'all'} onValueChange={(v) => setLeagueFilter(v === 'all' ? '' : v)}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="League" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Leagues</SelectItem>
                {leagues?.map(league => (
                  <SelectItem key={league.id} value={String(league.id)}>
                    {league.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {(statusFilter || leagueFilter) && (
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => {
                  setStatusFilter('');
                  setLeagueFilter('');
                }}
              >
                Clear Filters
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Matches List */}
      {filteredMatches && filteredMatches.length > 0 ? (
        <div className="grid gap-4">
          {filteredMatches.map((match, index) => {
            const team1 = getTeam(match.team1Id);
            const team2 = getTeam(match.team2Id);
            const venue = getVenue(match.venueId);
            const league = getLeague(match.leagueId);
            const winner = match.winnerId ? getTeam(match.winnerId) : null;

            return (
              <motion.div
                key={match.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="hover:border-primary/50 transition-colors">
                  <CardContent className="pt-6">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      {/* Match Info */}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {getStatusIcon(match.status)}
                          <Badge className={getStatusBadge(match.status)} variant="outline">
                            {match.status.charAt(0).toUpperCase() + match.status.slice(1)}
                          </Badge>
                          <Badge variant="outline">{match.format}</Badge>
                          {league && (
                            <Badge variant="secondary">{league.shortName}</Badge>
                          )}
                        </div>
                        
                        {/* Teams */}
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2 min-w-[120px]">
                            <div 
                              className="w-4 h-4 rounded-full"
                              style={{ backgroundColor: team1?.primaryColor || '#888' }}
                            />
                            <span className={`font-semibold ${winner?.id === team1?.id ? 'text-green-500' : ''}`}>
                              {team1?.shortName || 'TBA'}
                            </span>
                            {match.team1Score && (
                              <span className="font-mono text-sm text-muted-foreground">
                                {match.team1Score}
                              </span>
                            )}
                          </div>
                          <span className="text-muted-foreground">vs</span>
                          <div className="flex items-center gap-2 min-w-[120px]">
                            <div 
                              className="w-4 h-4 rounded-full"
                              style={{ backgroundColor: team2?.primaryColor || '#888' }}
                            />
                            <span className={`font-semibold ${winner?.id === team2?.id ? 'text-green-500' : ''}`}>
                              {team2?.shortName || 'TBA'}
                            </span>
                            {match.team2Score && (
                              <span className="font-mono text-sm text-muted-foreground">
                                {match.team2Score}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Result */}
                        {match.status === 'completed' && match.result && (
                          <p className="text-sm text-muted-foreground mt-2">
                            {match.result}
                          </p>
                        )}
                      </div>

                      {/* Date & Venue */}
                      <div className="text-right">
                        <div className="flex items-center gap-2 justify-end text-sm">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span>{new Date(match.date).toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}</span>
                        </div>
                        {venue && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {venue.name}, {venue.city}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">No Matches Found</h3>
            <p className="text-muted-foreground">
              {statusFilter || leagueFilter 
                ? 'Try adjusting your filters to see more matches.'
                : 'No matches have been recorded yet.'}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
