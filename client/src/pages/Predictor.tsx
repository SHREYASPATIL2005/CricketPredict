import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Target, MapPin, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Label } from '../components/ui/label';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Badge } from '../components/ui/badge';
import PredictionResult from '../components/PredictionResult';
import { useTeams, useVenues, useLeagues, useSimulatePrediction } from '../hooks/use-cricket-data';
import type { Team, Venue, League, PredictionRequest } from '@shared/types';

export default function Predictor() {
  const [format, setFormat] = useState<'T20' | 'ODI' | 'Test'>('T20');
  const [leagueId, setLeagueId] = useState<string>('');
  const [team1Id, setTeam1Id] = useState<string>('');
  const [team2Id, setTeam2Id] = useState<string>('');
  const [venueId, setVenueId] = useState<string>('');
  const [tossWinnerId, setTossWinnerId] = useState<string>('');
  const [tossDecision, setTossDecision] = useState<'bat' | 'field' | ''>('');

  const { data: teams } = useTeams();
  const { data: venues } = useVenues();
  const { data: leagues } = useLeagues();
  const predictMutation = useSimulatePrediction();

  const t20Leagues = leagues?.filter((l: League) => l.format === 'T20') || [];
  
  const filteredTeams = leagueId 
    ? teams?.filter((t: Team) => t.leagueId === Number(leagueId))
    : teams?.filter((t: Team) => t.type === 'national');

  const selectedTeam1 = teams?.find((t: Team) => t.id === Number(team1Id));
  const selectedTeam2 = teams?.find((t: Team) => t.id === Number(team2Id));
  const selectedVenue = venues?.find((v: Venue) => v.id === Number(venueId));

  const canPredict = team1Id && team2Id && venueId && team1Id !== team2Id;

  const handlePredict = () => {
    if (!canPredict) return;

    const request: PredictionRequest = {
      team1Id: Number(team1Id),
      team2Id: Number(team2Id),
      venueId: Number(venueId),
      format,
      leagueId: leagueId ? Number(leagueId) : undefined,
      tossWinnerId: tossWinnerId ? Number(tossWinnerId) : undefined,
      tossDecision: tossDecision || undefined,
    };

    predictMutation.mutate(request);
  };

  const resetForm = () => {
    setTeam1Id('');
    setTeam2Id('');
    setVenueId('');
    setTossWinnerId('');
    setTossDecision('');
    predictMutation.reset();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Match Predictor</h1>
        <p className="text-gray-500 mt-1">
          Predict the outcome of cricket matches using our advanced algorithm
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Input Form */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-blue-600" />
                Match Setup
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Format Tabs */}
              <div>
                <Label className="mb-2 block">Match Format</Label>
                <Tabs value={format} onValueChange={(v: string) => setFormat(v as 'T20' | 'ODI' | 'Test')}>
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="T20">T20</TabsTrigger>
                    <TabsTrigger value="ODI">ODI</TabsTrigger>
                    <TabsTrigger value="Test">Test</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>

              {/* League Selection */}
              {format === 'T20' && t20Leagues.length > 0 && (
                <div>
                  <Label className="mb-2 block">League/Tournament (Optional)</Label>
                  <Select value={leagueId || 'international'} onValueChange={(v: string) => {
                    setLeagueId(v === 'international' ? '' : v);
                    setTeam1Id('');
                    setTeam2Id('');
                  }}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select league or international" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="international">International Match</SelectItem>
                      {t20Leagues.map((league: League) => (
                        <SelectItem key={league.id} value={String(league.id)}>
                          {league.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Team 1 */}
              <div>
                <Label className="mb-2 block">Team 1</Label>
                <Select value={team1Id} onValueChange={setTeam1Id}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select first team" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredTeams?.filter((t: Team) => t.id !== Number(team2Id)).map((team: Team) => (
                      <SelectItem key={team.id} value={String(team.id)}>
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: team.primaryColor }}
                          />
                          {team.name} ({team.shortName})
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Team 2 */}
              <div>
                <Label className="mb-2 block">Team 2</Label>
                <Select value={team2Id} onValueChange={setTeam2Id}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select second team" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredTeams?.filter((t: Team) => t.id !== Number(team1Id)).map((team: Team) => (
                      <SelectItem key={team.id} value={String(team.id)}>
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: team.primaryColor }}
                          />
                          {team.name} ({team.shortName})
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Venue */}
              <div>
                <Label className="mb-2 block">Venue</Label>
                <Select value={venueId} onValueChange={setVenueId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select venue" />
                  </SelectTrigger>
                  <SelectContent>
                    {venues?.map((venue: Venue) => (
                      <SelectItem key={venue.id} value={String(venue.id)}>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3 w-3 text-muted-foreground" />
                          {venue.name}, {venue.city}
                          {venue.pitchType && (
                            <Badge variant="outline" className="text-xs ml-2">
                              {venue.pitchType}
                            </Badge>
                          )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Toss Details */}
              {team1Id && team2Id && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="mb-2 block">Toss Winner (Optional)</Label>
                    <Select value={tossWinnerId || 'none'} onValueChange={(v) => setTossWinnerId(v === 'none' ? '' : v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select winner" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Not decided</SelectItem>
                        <SelectItem value={team1Id}>{selectedTeam1?.shortName}</SelectItem>
                        <SelectItem value={team2Id}>{selectedTeam2?.shortName}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="mb-2 block">Toss Decision</Label>
                    <Select 
                      value={tossDecision || 'none'} 
                      onValueChange={(v: string) => setTossDecision(v === 'none' ? '' : v as 'bat' | 'field' | '')}
                      disabled={!tossWinnerId}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select decision" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Not decided</SelectItem>
                        <SelectItem value="bat">Bat First</SelectItem>
                        <SelectItem value="field">Field First</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <Button 
                  onClick={handlePredict}
                  disabled={!canPredict || predictMutation.isPending}
                  className="flex-1"
                >
                  {predictMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Predicting...
                    </>
                  ) : (
                    <>
                      <Target className="mr-2 h-4 w-4" />
                      Predict Winner
                    </>
                  )}
                </Button>
                <Button variant="outline" onClick={resetForm}>
                  Reset
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Result Panel */}
        <div>
          <AnimatePresence mode="wait">
            {predictMutation.data ? (
              <PredictionResult
                key="result"
                prediction={predictMutation.data.prediction}
                team1={predictMutation.data.team1}
                team2={predictMutation.data.team2}
                venue={predictMutation.data.venue}
              />
            ) : (
              <motion.div
                key="placeholder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Card className="h-full min-h-[400px] flex items-center justify-center">
                  <CardContent className="text-center">
                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-muted">
                      <Target className="h-10 w-10 text-muted-foreground" />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold">Ready to Predict</h3>
                    <p className="mt-2 text-sm text-muted-foreground max-w-xs mx-auto">
                      Select two teams and a venue to generate a match prediction using our advanced algorithm.
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Venue Info Card */}
          {selectedVenue && !predictMutation.data && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4"
            >
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    Venue Details
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Location</p>
                      <p className="font-medium">{selectedVenue.city}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Capacity</p>
                      <p className="font-medium">{selectedVenue.capacity?.toLocaleString() || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Avg T20 Score</p>
                      <p className="font-mono font-medium">{selectedVenue.averageScoreT20 || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Pitch Type</p>
                      <Badge variant="outline">{selectedVenue.pitchType || 'Unknown'}</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
