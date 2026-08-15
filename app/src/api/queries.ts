import { useQuery } from '@tanstack/react-query';
import { api } from './client';

export function useSports() {
  return useQuery({
    queryKey: ['sports'],
    queryFn: api.getSports,
    staleTime: 10 * 60 * 1000,
  });
}

export function useMatches(sportKey: string | undefined) {
  return useQuery({
    queryKey: ['matches', sportKey],
    queryFn: () => api.getMatches(sportKey as string),
    enabled: !!sportKey,
    staleTime: 2 * 60 * 1000,
  });
}

export function useMatchOdds(matchId: string | undefined) {
  return useQuery({
    queryKey: ['matchOdds', matchId],
    queryFn: () => api.getMatchOdds(matchId as string),
    enabled: !!matchId,
    // Alineado con el TTL de cache del backend (~2min): re-consultar más seguido
    // no trae datos más frescos, solo mantiene la UI "viva" sin gastar cuota de más.
    refetchInterval: 30 * 1000,
  });
}

export function useTeamLogo(teamName: string | undefined) {
  return useQuery({
    queryKey: ['teamLogo', teamName],
    queryFn: () => api.getTeamLogo(teamName as string),
    enabled: !!teamName,
    // Los escudos no cambian: no hace falta refetchear nunca en la sesión.
    staleTime: Infinity,
    gcTime: Infinity,
    retry: false,
  });
}
