import { config } from '../config';
import { League, MatchOdds, MatchSummary } from '../types';
import { TtlCache } from './ttlCache';

// Los deportes/ligas casi no cambian: TTL más largo que el de cuotas.
export const sportsCache = new TtlCache<League[]>(30 * 60 * 1000);

// Listado de partidos: gratis contra The Odds API, pero igual cacheamos
// unos minutos para no golpear la red en cada pull-to-refresh.
export const matchesCache = new TtlCache<MatchSummary[]>(5 * 60 * 1000);

// Cuotas por partido: el endpoint que sí consume cuota de The Odds API.
// TTL ~2 minutos por partido, como pide la spec del proyecto.
export const oddsCache = new TtlCache<MatchOdds>(config.cacheTtlMs);
