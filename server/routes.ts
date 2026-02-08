import { Router } from 'express';
import {
  getCountries,
  getCountryById,
  getLeagues,
  getLeagueById,
  getTeams,
  getTeamById,
  getPlayers,
  getPlayerById,
  getVenues,
  getVenueById,
  getMatches,
  getMatchById,
  getPredictions,
  savePrediction,
  getStats,
} from './csv-storage.js';
import type { PredictionRequest } from '../shared/types.js';

const router = Router();

// Countries
router.get('/countries', (req, res) => {
  res.json(getCountries());
});

router.get('/countries/:id', (req, res) => {
  const country = getCountryById(Number(req.params.id));
  if (!country) {
    return res.status(404).json({ error: 'Country not found' });
  }
  const teams = getTeams({ countryId: country.id });
  res.json({ ...country, teams });
});

// Leagues
router.get('/leagues', (req, res) => {
  res.json(getLeagues());
});

router.get('/leagues/:id', (req, res) => {
  const league = getLeagueById(Number(req.params.id));
  if (!league) {
    return res.status(404).json({ error: 'League not found' });
  }
  const teams = getTeams({ leagueId: league.id });
  const matches = getMatches({ leagueId: league.id });
  res.json({ ...league, teams, matches });
});

// Teams
router.get('/teams', (req, res) => {
  const { countryId, leagueId, type } = req.query;
  const filters = {
    countryId: countryId ? Number(countryId) : undefined,
    leagueId: leagueId ? Number(leagueId) : undefined,
    type: type as string | undefined,
  };
  res.json(getTeams(filters));
});

router.get('/teams/:id', (req, res) => {
  const team = getTeamById(Number(req.params.id));
  if (!team) {
    return res.status(404).json({ error: 'Team not found' });
  }
  const players = getPlayers({ teamId: team.id });
  const country = getCountryById(team.countryId);
  const venue = team.homeVenueId ? getVenueById(team.homeVenueId) : undefined;
  res.json({ ...team, players, country, homeVenue: venue });
});

// Players
router.get('/players', (req, res) => {
  const { countryId, teamId, role, search } = req.query;
  const filters = {
    countryId: countryId ? Number(countryId) : undefined,
    teamId: teamId ? Number(teamId) : undefined,
    role: role as string | undefined,
    search: search as string | undefined,
  };
  res.json(getPlayers(filters));
});

router.get('/players/:id', (req, res) => {
  const player = getPlayerById(Number(req.params.id));
  if (!player) {
    return res.status(404).json({ error: 'Player not found' });
  }
  const country = getCountryById(player.countryId);
  const teams = getTeams().filter((t) => player.teamIds.includes(t.id));
  res.json({ ...player, country, teams });
});

// Venues
router.get('/venues', (req, res) => {
  const { countryId } = req.query;
  const filters = {
    countryId: countryId ? Number(countryId) : undefined,
  };
  res.json(getVenues(filters));
});

router.get('/venues/:id', (req, res) => {
  const venue = getVenueById(Number(req.params.id));
  if (!venue) {
    return res.status(404).json({ error: 'Venue not found' });
  }
  const country = getCountryById(venue.countryId);
  res.json({ ...venue, country });
});

// Matches
router.get('/matches', (req, res) => {
  const { leagueId, status, teamId } = req.query;
  const filters = {
    leagueId: leagueId ? Number(leagueId) : undefined,
    status: status as string | undefined,
    teamId: teamId ? Number(teamId) : undefined,
  };
  const matches = getMatches(filters);
  
  // Enrich with team and venue data
  const enrichedMatches = matches.map((match) => ({
    ...match,
    team1: getTeamById(match.team1Id),
    team2: getTeamById(match.team2Id),
    venue: getVenueById(match.venueId),
    league: match.leagueId ? getLeagueById(match.leagueId) : undefined,
  }));
  
  res.json(enrichedMatches);
});

router.get('/matches/:id', (req, res) => {
  const match = getMatchById(Number(req.params.id));
  if (!match) {
    return res.status(404).json({ error: 'Match not found' });
  }
  const team1 = getTeamById(match.team1Id);
  const team2 = getTeamById(match.team2Id);
  const venue = getVenueById(match.venueId);
  const league = match.leagueId ? getLeagueById(match.leagueId) : undefined;
  res.json({ ...match, team1, team2, venue, league });
});

// Predictions
router.get('/predict/history', (req, res) => {
  const predictions = getPredictions();
  const enrichedPredictions = predictions.map((pred) => ({
    ...pred,
    team1: getTeamById(pred.team1Id),
    team2: getTeamById(pred.team2Id),
    venue: getVenueById(pred.venueId),
  }));
  res.json(enrichedPredictions);
});

router.post('/predict/simulate', (req, res) => {
  const body = req.body as PredictionRequest;
  
  const team1 = getTeamById(body.team1Id);
  const team2 = getTeamById(body.team2Id);
  const venue = getVenueById(body.venueId);

  if (!team1 || !team2 || !venue) {
    return res.status(400).json({ error: 'Invalid team or venue IDs' });
  }

  const allMatches = getMatches({ status: 'completed' });
  const explanations: string[] = [];

  // Helper: Get team's recent form (last N matches)
  const getTeamForm = (teamId: number, matchCount = 10) => {
    const teamMatches = allMatches
      .filter(m => m.team1Id === teamId || m.team2Id === teamId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, matchCount);
    
    if (teamMatches.length === 0) return 0.5;
    
    const wins = teamMatches.filter(m => m.winnerId === teamId).length;
    return wins / teamMatches.length;
  };

  // Helper: Get head-to-head record
  const getHeadToHead = (t1Id: number, t2Id: number) => {
    const h2hMatches = allMatches.filter(
      m => (m.team1Id === t1Id && m.team2Id === t2Id) || (m.team1Id === t2Id && m.team2Id === t1Id)
    );
    
    if (h2hMatches.length < 2) return { ratio: 0.5, matches: 0, t1Wins: 0, t2Wins: 0 };
    
    const t1Wins = h2hMatches.filter(m => m.winnerId === t1Id).length;
    const t2Wins = h2hMatches.filter(m => m.winnerId === t2Id).length;
    const total = t1Wins + t2Wins;
    
    return {
      ratio: total > 0 ? t1Wins / total : 0.5,
      matches: h2hMatches.length,
      t1Wins,
      t2Wins
    };
  };

  // Helper: Get team's venue performance
  const getVenuePerformance = (teamId: number, venueId: number) => {
    const venueMatches = allMatches.filter(
      m => m.venueId === venueId && (m.team1Id === teamId || m.team2Id === teamId)
    );
    
    if (venueMatches.length < 2) return 0.5;
    
    const wins = venueMatches.filter(m => m.winnerId === teamId).length;
    return wins / venueMatches.length;
  };

  // Helper: Calculate overall win rate
  const getOverallWinRate = (teamId: number) => {
    const teamMatches = allMatches.filter(
      m => m.team1Id === teamId || m.team2Id === teamId
    );
    
    if (teamMatches.length === 0) return 0.5;
    
    const wins = teamMatches.filter(m => m.winnerId === teamId).length;
    return wins / teamMatches.length;
  };

  // Calculate individual factors
  const form1 = getTeamForm(body.team1Id);
  const form2 = getTeamForm(body.team2Id);
  
  const h2h = getHeadToHead(body.team1Id, body.team2Id);
  
  const venue1 = getVenuePerformance(body.team1Id, body.venueId);
  const venue2 = getVenuePerformance(body.team2Id, body.venueId);
  
  const winRate1 = getOverallWinRate(body.team1Id);
  const winRate2 = getOverallWinRate(body.team2Id);

  const country1 = getCountryById(team1.countryId);
  const country2 = getCountryById(team2.countryId);

  // Calculate base scores (starting from 50-50)
  let team1Score = 50;
  let team2Score = 50;

  // 1. Recent Form (35% weight) - Most important factor
  const formDiff = (form1 - form2) * 35;
  team1Score += formDiff;
  team2Score -= formDiff;
  
  if (form1 > form2 + 0.15) {
    explanations.push(`${team1.shortName} in excellent recent form (${Math.round(form1 * 100)}% win rate)`);
  } else if (form2 > form1 + 0.15) {
    explanations.push(`${team2.shortName} in excellent recent form (${Math.round(form2 * 100)}% win rate)`);
  }

  // 2. Head-to-Head Record (20% weight)
  if (h2h.matches >= 2) {
    const h2hDiff = (h2h.ratio - 0.5) * 20;
    team1Score += h2hDiff;
    team2Score -= h2hDiff;
    
    if (h2h.t1Wins > h2h.t2Wins) {
      explanations.push(`${team1.shortName} leads H2H ${h2h.t1Wins}-${h2h.t2Wins}`);
    } else if (h2h.t2Wins > h2h.t1Wins) {
      explanations.push(`${team2.shortName} leads H2H ${h2h.t2Wins}-${h2h.t1Wins}`);
    }
  }

  // 3. ICC Rankings (15% weight)
  if (country1?.iccRankingT20 && country2?.iccRankingT20) {
    const maxRank = 12;
    const rank1Normalized = (maxRank - country1.iccRankingT20) / maxRank;
    const rank2Normalized = (maxRank - country2.iccRankingT20) / maxRank;
    const rankDiff = (rank1Normalized - rank2Normalized) * 15;
    team1Score += rankDiff;
    team2Score -= rankDiff;
    
    if (country1.iccRankingT20 < country2.iccRankingT20) {
      explanations.push(`${team1.shortName} ranked #${country1.iccRankingT20} vs #${country2.iccRankingT20} in ICC T20`);
    } else if (country2.iccRankingT20 < country1.iccRankingT20) {
      explanations.push(`${team2.shortName} ranked #${country2.iccRankingT20} vs #${country1.iccRankingT20} in ICC T20`);
    }
  }

  // 4. Home Advantage (10% weight)
  const isTeam1Home = venue.countryId === team1.countryId;
  const isTeam2Home = venue.countryId === team2.countryId;
  
  if (isTeam1Home) {
    team1Score += 10;
    team2Score -= 5;
    explanations.push(`${team1.shortName} playing at home in ${venue.city}`);
  } else if (isTeam2Home) {
    team2Score += 10;
    team1Score -= 5;
    explanations.push(`${team2.shortName} playing at home in ${venue.city}`);
  } else {
    explanations.push(`Neutral venue at ${venue.city}`);
  }

  // 5. Experience/Titles (10% weight)
  const titles1 = team1.titlesWon || 0;
  const titles2 = team2.titlesWon || 0;
  const titlesDiff = Math.min(titles1 - titles2, 5) * 2;
  team1Score += titlesDiff;
  team2Score -= titlesDiff;
  
  if (titles1 > titles2 && titles1 >= 3) {
    explanations.push(`${team1.shortName} has ${titles1} titles experience`);
  } else if (titles2 > titles1 && titles2 >= 3) {
    explanations.push(`${team2.shortName} has ${titles2} titles experience`);
  }

  // 6. Toss Factor (5% weight)
  if (body.tossWinnerId) {
    const tossBonus = 5;
    if (body.tossWinnerId === body.team1Id) {
      team1Score += tossBonus;
    } else {
      team2Score += tossBonus;
    }
    
    // Extra bonus for optimal toss decision
    if (body.tossDecision === 'field' && (venue.pitchType === 'Bowling' || venue.pitchType === 'Balanced')) {
      if (body.tossWinnerId === body.team1Id) team1Score += 2;
      else team2Score += 2;
    } else if (body.tossDecision === 'bat' && venue.pitchType === 'Batting') {
      if (body.tossWinnerId === body.team1Id) team1Score += 2;
      else team2Score += 2;
    }
    
    const tossWinner = body.tossWinnerId === body.team1Id ? team1 : team2;
    explanations.push(`${tossWinner.shortName} won toss, elected to ${body.tossDecision}`);
  }

  // 7. Venue Performance (5% weight)
  const venueDiff = (venue1 - venue2) * 5;
  team1Score += venueDiff;
  team2Score -= venueDiff;

  // Normalize to probabilities (cap between 25% and 85%)
  const total = team1Score + team2Score;
  let prob1 = team1Score / total;
  let prob2 = team2Score / total;
  
  // Apply caps to prevent unrealistic predictions
  prob1 = Math.max(0.25, Math.min(0.85, prob1));
  prob2 = 1 - prob1;

  // Determine winner and confidence
  const predictedWinnerId = prob1 > prob2 ? body.team1Id : body.team2Id;
  const confidence = Math.round(Math.max(prob1, prob2) * 100);
  
  // Add pitch type to explanation
  if (venue.pitchType) {
    explanations.push(`${venue.pitchType} pitch conditions`);
  }

  const prediction = savePrediction({
    team1Id: body.team1Id,
    team2Id: body.team2Id,
    venueId: body.venueId,
    format: body.format,
    leagueId: body.leagueId,
    tossWinnerId: body.tossWinnerId,
    tossDecision: body.tossDecision,
    winProbabilityTeam1: Math.round(prob1 * 100) / 100,
    winProbabilityTeam2: Math.round(prob2 * 100) / 100,
    predictedWinnerId,
    confidence,
    explanation: explanations.join('. '),
    createdAt: new Date().toISOString(),
  });

  res.json({
    prediction,
    team1,
    team2,
    venue,
  });
});

// Stats
router.get('/stats', (req, res) => {
  res.json(getStats());
});

export default router;
