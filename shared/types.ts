// Country types
export interface Country {
  id: number;
  name: string;
  code: string;
  flagEmoji: string;
  iccMember: boolean;
  iccStatus?: 'full' | 'associate' | 'affiliate';
  iccRankingT20?: number;
  iccRankingODI?: number;
  iccRankingTest?: number;
  isActive: boolean;
}

// League types
export interface League {
  id: number;
  name: string;
  shortName: string;
  countryId: number;
  format: "T20" | "ODI" | "Test" | "Mixed";
  season: string;
  startDate: string;
  endDate: string;
  logoUrl?: string;
  primaryColor: string;
  isActive: boolean;
}

// Team types
export interface Team {
  id: number;
  name: string;
  shortName: string;
  type: "national" | "franchise" | "club";
  countryId: number;
  leagueId?: number;
  logoUrl?: string;
  primaryColor: string;
  secondaryColor?: string;
  homeVenueId?: number;
  foundedYear?: number;
  captain?: string;
  coach?: string;
  titlesWon?: number;
  isActive: boolean;
}

// Player types
export interface Player {
  id: number;
  name: string;
  fullName: string;
  countryId: number;
  teamIds: number[];
  role: "Batsman" | "Bowler" | "All-Rounder" | "Wicket-Keeper";
  battingStyle: "Right-hand" | "Left-hand";
  bowlingStyle?: string;
  dateOfBirth: string;
  imageUrl?: string;
  jerseyNumber?: number;
  t20Matches?: number;
  t20Runs?: number;
  t20Wickets?: number;
  t20Average?: number;
  t20StrikeRate?: number;
  odiMatches?: number;
  odiRuns?: number;
  odiWickets?: number;
  testMatches?: number;
  testRuns?: number;
  testWickets?: number;
  iccRanking?: number;
  isActive: boolean;
}

// Venue types
export interface Venue {
  id: number;
  name: string;
  city: string;
  countryId: number;
  capacity?: number;
  averageScoreT20?: number;
  averageScoreOdi?: number;
  pitchType?: "Batting" | "Bowling" | "Balanced";
  isActive: boolean;
}

// Match types
export interface Match {
  id: number;
  leagueId?: number;
  format: "T20" | "ODI" | "Test";
  matchType: "League" | "International" | "Playoff" | "Final";
  date: string;
  venueId: number;
  team1Id: number;
  team2Id: number;
  tossWinnerId?: number;
  tossDecision?: "bat" | "field";
  winnerId?: number;
  resultMargin?: string;
  team1Score?: string;
  team2Score?: string;
  result?: string;
  status: "upcoming" | "live" | "completed" | "abandoned";
}

// Prediction types
export interface Prediction {
  id: number;
  team1Id: number;
  team2Id: number;
  venueId: number;
  format: string;
  leagueId?: number;
  tossWinnerId?: number;
  tossDecision?: string;
  winProbabilityTeam1: number;
  winProbabilityTeam2: number;
  predictedWinnerId: number;
  confidence?: number;
  explanation?: string;
  createdAt: string;
}

// API Request/Response types
export interface PredictionRequest {
  team1Id: number;
  team2Id: number;
  venueId: number;
  format: "T20" | "ODI" | "Test";
  leagueId?: number;
  tossWinnerId?: number;
  tossDecision?: "bat" | "field";
}

export interface PredictionResponse {
  prediction: Prediction;
  team1: Team;
  team2: Team;
  venue: Venue;
}

export interface StatsResponse {
  totalPredictions: number;
  accuracyRate: number;
  totalTeams: number;
  totalPlayers: number;
  totalMatches: number;
  formatDistribution: {
    T20: number;
    ODI: number;
    Test: number;
  };
  recentPredictions: Prediction[];
  topTeams: {
    team: Team;
    winRate: number;
  }[];
}

// Filter types
export interface TeamFilters {
  countryId?: number;
  leagueId?: number;
  type?: "national" | "franchise" | "club";
}

export interface PlayerFilters {
  countryId?: number;
  teamId?: number;
  role?: string;
  search?: string;
}

export interface MatchFilters {
  leagueId?: number;
  status?: "upcoming" | "live" | "completed" | "abandoned";
  teamId?: number;
}
