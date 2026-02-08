import { motion } from 'framer-motion';
import { Trophy, Calendar, MapPin, Users, ExternalLink } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { useLeagues, useTeams, useCountries } from '../hooks/use-cricket-data';

export default function Leagues() {
  const { data: leagues, isLoading } = useLeagues();
  const { data: teams } = useTeams();
  const { data: countries } = useCountries();

  const getCountry = (id: number) => countries?.find(c => c.id === id);
  const getTeamsInLeague = (leagueId: number) => teams?.filter(t => t.leagueId === leagueId) || [];

  const formatColors: Record<string, string> = {
    'T20': 'bg-purple-500/10 text-purple-500 border-purple-500/20',
    'ODI': 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    'Test': 'bg-red-500/10 text-red-500 border-red-500/20',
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
          <h1 className="text-3xl font-bold text-gray-900">Leagues & Tournaments</h1>
          <p className="text-gray-500 mt-1">
            Major cricket leagues from around the world
          </p>
        </div>
        <Badge variant="outline" className="gap-1">
          <Trophy className="h-3 w-3" />
          {leagues?.length || 0} Leagues
        </Badge>
      </div>

      {/* Leagues Grid */}
      {leagues && leagues.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {leagues.map((league, index) => {
            const country = getCountry(league.countryId);
            const leagueTeams = getTeamsInLeague(league.id);

            return (
              <motion.div
                key={league.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="h-full hover:border-blue-300 transition-colors">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          <Trophy className="h-5 w-5 text-blue-600" />
                          {league.shortName}
                        </CardTitle>
                        <p className="text-sm text-gray-500 mt-1">{league.name}</p>
                      </div>
                      <Badge className={formatColors[league.format]} variant="outline">
                        {league.format}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Country & Season */}
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        <span>{country?.name || 'International'}</span>
                      </div>
                      {league.season && (
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-gray-400" />
                          <span>{league.season}</span>
                        </div>
                      )}
                    </div>

                    {/* Teams */}
                    {leagueTeams.length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Users className="h-4 w-4 text-gray-400" />
                          <span className="text-sm text-gray-500">
                            {leagueTeams.length} Teams
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {leagueTeams.slice(0, 8).map(team => (
                            <div
                              key={team.id}
                              className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-gray-100 text-xs"
                            >
                              <div 
                                className="w-2.5 h-2.5 rounded-full"
                                style={{ backgroundColor: team.primaryColor }}
                              />
                              {team.shortName}
                            </div>
                          ))}
                          {leagueTeams.length > 8 && (
                            <div className="px-2 py-1 rounded-full bg-gray-100 text-xs text-gray-500">
                              +{leagueTeams.length - 8} more
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-200">
                      <div className="text-center">
                        <p className="text-lg font-bold text-blue-600">{leagueTeams.length}</p>
                        <p className="text-xs text-gray-500">Teams</p>
                      </div>
                      <div className="text-center">
                        <p className="text-lg font-bold text-blue-600">
                          {league.season?.split('-')[0] || '-'}
                        </p>
                        <p className="text-xs text-gray-500">Founded</p>
                      </div>
                      <div className="text-center">
                        <p className="text-lg font-bold text-blue-600">{league.format}</p>
                        <p className="text-xs text-gray-500">Format</p>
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
            <Trophy className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900">No Leagues Found</h3>
            <p className="text-gray-500">
              No cricket leagues have been added yet.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
