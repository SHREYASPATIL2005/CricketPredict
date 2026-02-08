import { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Filter, Search, Crosshair } from 'lucide-react';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../components/ui/select';
import { Button } from '../components/ui/button';
import PlayerCard from '../components/PlayerCard';
import { usePlayers, useTeams, useCountries } from '../hooks/use-cricket-data';

export default function Players() {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('');
  const [countryFilter, setCountryFilter] = useState<string>('');
  const [teamFilter, setTeamFilter] = useState<string>('');

  const { data: players, isLoading } = usePlayers();
  const { data: teams } = useTeams();
  const { data: countries } = useCountries();

  const filteredPlayers = players?.filter(player => {
    if (search && !player.name.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    if (roleFilter && player.role !== roleFilter) return false;
    if (countryFilter && player.countryId !== Number(countryFilter)) return false;
    if (teamFilter && !player.teamIds.includes(Number(teamFilter))) return false;
    return true;
  });

  const roleStats = players?.reduce((acc, p) => {
    acc[p.role] = (acc[p.role] || 0) + 1;
    return acc;
  }, {} as Record<string, number>) || {};

  const nationalTeams = teams?.filter(t => t.type === 'national') || [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Players</h1>
          <p className="text-muted-foreground mt-1">
            Browse cricket players from around the world
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="gap-1">
            <Users className="h-3 w-3" />
            {players?.length || 0} Total
          </Badge>
          {roleStats['batsman'] && (
            <Badge variant="secondary">{roleStats['batsman']} Batsmen</Badge>
          )}
          {roleStats['bowler'] && (
            <Badge variant="secondary">{roleStats['bowler']} Bowlers</Badge>
          )}
          {roleStats['all-rounder'] && (
            <Badge variant="secondary">{roleStats['all-rounder']} All-Rounders</Badge>
          )}
        </div>
      </div>

      {/* Search & Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search players..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground hidden sm:block" />
              
              <Select value={roleFilter || 'all'} onValueChange={(v) => setRoleFilter(v === 'all' ? '' : v)}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="batsman">Batsman</SelectItem>
                  <SelectItem value="bowler">Bowler</SelectItem>
                  <SelectItem value="all-rounder">All-Rounder</SelectItem>
                  <SelectItem value="wicket-keeper">Wicket-Keeper</SelectItem>
                </SelectContent>
              </Select>

              <Select value={countryFilter || 'all'} onValueChange={(v) => setCountryFilter(v === 'all' ? '' : v)}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Country" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Countries</SelectItem>
                  {countries?.filter(c => c.iccStatus === 'full').map(country => (
                    <SelectItem key={country.id} value={String(country.id)}>
                      {country.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={teamFilter || 'all'} onValueChange={(v) => setTeamFilter(v === 'all' ? '' : v)}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Team" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Teams</SelectItem>
                  {nationalTeams.map(team => (
                    <SelectItem key={team.id} value={String(team.id)}>
                      {team.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {(search || roleFilter || countryFilter || teamFilter) && (
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => {
                    setSearch('');
                    setRoleFilter('');
                    setCountryFilter('');
                    setTeamFilter('');
                  }}
                >
                  Clear
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Players Grid */}
      {filteredPlayers && filteredPlayers.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredPlayers.map((player, index) => {
            const country = countries?.find(c => c.id === player.countryId);
            const playerTeams = teams?.filter(t => player.teamIds.includes(t.id)) || [];
            
            return (
              <motion.div
                key={player.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.02 }}
              >
                <PlayerCard 
                  player={player} 
                  country={country} 
                  teams={playerTeams}
                />
              </motion.div>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <Crosshair className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">No Players Found</h3>
            <p className="text-muted-foreground">
              {search || roleFilter || countryFilter || teamFilter
                ? 'Try adjusting your search or filters.'
                : 'No players have been added yet.'}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
