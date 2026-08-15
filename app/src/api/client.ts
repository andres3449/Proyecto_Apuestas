import { API_BASE_URL } from '../config/env';
import { League, MatchOdds, MatchSummary } from './types';

export class ApiRequestError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

async function apiGet<T>(path: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`);
  } catch {
    throw new ApiRequestError(0, 'network_error', 'No se pudo conectar con el servidor. ¿Está corriendo el backend?');
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new ApiRequestError(
      response.status,
      body?.error?.code ?? 'unknown_error',
      body?.error?.message ?? 'Ocurrió un error inesperado.'
    );
  }

  return response.json() as Promise<T>;
}

export const api = {
  getSports: () => apiGet<League[]>('/api/sports'),
  getMatches: (sportKey: string) => apiGet<MatchSummary[]>(`/api/matches?sport=${encodeURIComponent(sportKey)}`),
  getMatchOdds: (matchId: string) => apiGet<MatchOdds>(`/api/matches/${encodeURIComponent(matchId)}/odds`),
  getTeamLogo: (name: string) => apiGet<{ logoUrl: string | null }>(`/api/teams/logo?name=${encodeURIComponent(name)}`),
};
