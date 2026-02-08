import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, fetchApi } from '../lib/queryClient';
import type { 
  Country, League, Team, Player, Venue, Match, 
  PredictionRequest, PredictionResponse, StatsResponse 
} from '@shared/types';

// Countries
export function useCountries() {
  return useQuery({
    queryKey: ['countries'],
    queryFn: () => fetchApi<Country[]>('/countries'),
  });
}

export function useCountry(id: number) {
  return useQuery({
    queryKey: ['countries', id],
    queryFn: () => fetchApi<Country & { teams: Team[] }>(`/countries/${id}`),
    enabled: !!id,
  });
}

// Leagues
export function useLeagues() {
  return useQuery({
    queryKey: ['leagues'],
    queryFn: () => fetchApi<League[]>('/leagues'),
  });
}

export function useLeague(id: number) {
  return useQuery({
    queryKey: ['leagues', id],
    queryFn: () => fetchApi<League & { teams: Team[]; matches: Match[] }>(`/leagues/${id}`),
    enabled: !!id,
  });
}

// Teams
export function useTeams(filters?: { countryId?: number; leagueId?: number; type?: string }) {
  const params = new URLSearchParams();
  if (filters?.countryId) params.set('countryId', String(filters.countryId));
  if (filters?.leagueId) params.set('leagueId', String(filters.leagueId));
  if (filters?.type) params.set('type', filters.type);
  
  return useQuery({
    queryKey: ['teams', filters],
    queryFn: () => fetchApi<Team[]>(`/teams?${params.toString()}`),
  });
}

export function useTeam(id: number) {
  return useQuery({
    queryKey: ['teams', id],
    queryFn: () => fetchApi<Team & { players: Player[]; country: Country; homeVenue?: Venue }>(`/teams/${id}`),
    enabled: !!id,
  });
}

// Players
export function usePlayers(filters?: { countryId?: number; teamId?: number; role?: string; search?: string }) {
  const params = new URLSearchParams();
  if (filters?.countryId) params.set('countryId', String(filters.countryId));
  if (filters?.teamId) params.set('teamId', String(filters.teamId));
  if (filters?.role) params.set('role', filters.role);
  if (filters?.search) params.set('search', filters.search);
  
  return useQuery({
    queryKey: ['players', filters],
    queryFn: () => fetchApi<Player[]>(`/players?${params.toString()}`),
  });
}

export function usePlayer(id: number) {
  return useQuery({
    queryKey: ['players', id],
    queryFn: () => fetchApi<Player & { country: Country; teams: Team[] }>(`/players/${id}`),
    enabled: !!id,
  });
}

// Venues
export function useVenues(filters?: { countryId?: number }) {
  const params = new URLSearchParams();
  if (filters?.countryId) params.set('countryId', String(filters.countryId));
  
  return useQuery({
    queryKey: ['venues', filters],
    queryFn: () => fetchApi<Venue[]>(`/venues?${params.toString()}`),
  });
}

export function useVenue(id: number) {
  return useQuery({
    queryKey: ['venues', id],
    queryFn: () => fetchApi<Venue & { country: Country }>(`/venues/${id}`),
    enabled: !!id,
  });
}

// Matches
export function useMatches(filters?: { leagueId?: number; status?: string; teamId?: number }) {
  const params = new URLSearchParams();
  if (filters?.leagueId) params.set('leagueId', String(filters.leagueId));
  if (filters?.status) params.set('status', filters.status);
  if (filters?.teamId) params.set('teamId', String(filters.teamId));
  
  return useQuery({
    queryKey: ['matches', filters],
    queryFn: () => fetchApi<(Match & { team1: Team; team2: Team; venue: Venue; league?: League })[]>(`/matches?${params.toString()}`),
  });
}

export function useMatch(id: number) {
  return useQuery({
    queryKey: ['matches', id],
    queryFn: () => fetchApi<Match & { team1: Team; team2: Team; venue: Venue; league?: League }>(`/matches/${id}`),
    enabled: !!id,
  });
}

// Predictions
export function usePredictionHistory() {
  return useQuery({
    queryKey: ['predictions'],
    queryFn: () => fetchApi<any[]>('/predict/history'),
  });
}

export function useSimulatePrediction() {
  return useMutation({
    mutationFn: (data: PredictionRequest) =>
      fetchApi<PredictionResponse>('/predict/simulate', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['predictions'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
    },
  });
}

// Stats
export function useStats() {
  return useQuery({
    queryKey: ['stats'],
    queryFn: () => fetchApi<StatsResponse>('/stats'),
  });
}
