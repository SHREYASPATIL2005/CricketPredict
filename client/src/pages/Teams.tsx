import { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Filter, Search, Globe, Trophy } from 'lucide-react';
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
import TeamCard from '../components/TeamCard';
import { useTeams, useCountries, useLeagues } from '../hooks/use-cricket-data';

export default function Teams() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [countryFilter, setCountryFilter] = useState<string>('');
  const [leagueFilter, setLeagueFilter] = useState<string>('');

  const { data: teams, isLoading } = useTeams();
  const { data: countries } = useCountries();
  const { data: leagues } = useLeagues();

  const filteredTeams = teams?.filter(team => {
    if (search && !team.name.toLowerCase().includes(search.toLowerCase()) &&
        !team.shortName.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    if (typeFilter && team.type !== typeFilter) return false;
    if (countryFilter && team.countryId !== Number(countryFilter)) return false;
    if (leagueFilter && team.leagueId !== Number(leagueFilter)) return false;
    return true;
  });

  const nationalTeams = teams?.filter(t => t.type === 'national') || [];
  const franchiseTeams = teams?.filter(t => t.type === 'franchise') || [];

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
          <h1 className="text-3xl font-bold text-gray-900">Teams</h1>
          <p className="text-gray-500 mt-1">
            Browse all national and franchise cricket teams
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1">
            <Globe className="h-3 w-3" />
            {nationalTeams.length} National
          </Badge>
          <Badge variant="outline" className="gap-1">
            <Trophy className="h-3 w-3" />
            {franchiseTeams.length} Franchise
          </Badge>
        </div>
      </div>

      {/* Search & Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search teams..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground hidden sm:block" />
              
              <Select value={typeFilter || 'all'} onValueChange={(v) => setTypeFilter(v === 'all' ? '' : v)}>
                <SelectTrigger className="w-[130px]">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="national">National</SelectItem>
                  <SelectItem value="franchise">Franchise</SelectItem>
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

              <Select value={leagueFilter || 'all'} onValueChange={(v) => {
                setLeagueFilter(v === 'all' ? '' : v);
                if (v !== 'all') setTypeFilter('franchise');
              }}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="League" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Leagues</SelectItem>
                  {leagues?.map(league => (
                    <SelectItem key={league.id} value={String(league.id)}>
                      {league.shortName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {(search || typeFilter || countryFilter || leagueFilter) && (
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => {
                    setSearch('');
                    setTypeFilter('');
                    setCountryFilter('');
                    setLeagueFilter('');
                  }}
                >
                  Clear
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Teams Grid */}
      {filteredTeams && filteredTeams.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredTeams.map((team, index) => {
            const country = countries?.find(c => c.id === team.countryId);
            const league = team.leagueId ? leagues?.find(l => l.id === team.leagueId) : undefined;
            
            return (
              <motion.div
                key={team.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
              >
                <TeamCard 
                  team={team} 
                  country={country} 
                  league={league}
                />
              </motion.div>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">No Teams Found</h3>
            <p className="text-muted-foreground">
              {search || typeFilter || countryFilter || leagueFilter
                ? 'Try adjusting your search or filters.'
                : 'No teams have been added yet.'}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
