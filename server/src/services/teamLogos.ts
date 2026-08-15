// Escudos de equipos vía TheSportsDB (https://www.thesportsdb.com/api.php),
// API pública gratuita para uso no comercial. Usa la key de test documentada
// públicamente ("123"), no una key propia — no hace falta cuenta.
import { TtlCache } from '../cache/ttlCache';

const THE_SPORTS_DB_KEY = '123';
const THE_SPORTS_DB_BASE = `https://www.thesportsdb.com/api/v1/json/${THE_SPORTS_DB_KEY}`;

// Los escudos no cambian nunca: cache larga (24hs) para no gastar el rate
// limit del free tier (30 req/min) en cada usuario que abre la app.
const logoCache = new TtlCache<string | null>(24 * 60 * 60 * 1000);

interface SearchTeamsResponse {
  teams: { strTeam: string; strBadge: string | null }[] | null;
}

async function searchBadge(name: string): Promise<string | null> {
  try {
    const url = `${THE_SPORTS_DB_BASE}/searchteams.php?t=${encodeURIComponent(name)}`;
    const response = await fetch(url);
    if (!response.ok) return null;
    const data = (await response.json()) as SearchTeamsResponse;
    const team = data.teams?.[0];
    return team?.strBadge ?? null;
  } catch {
    return null;
  }
}

export async function getTeamLogo(teamName: string): Promise<string | null> {
  return logoCache.getOrSet(teamName, async () => {
    // Probar el nombre tal cual, y si no aparece, una variante sin guiones
    // (ej. "Paris Saint-Germain" en The Odds API vs "Paris Saint Germain" acá).
    const direct = await searchBadge(teamName);
    if (direct) return direct;

    const normalized = teamName.replace(/-/g, ' ');
    if (normalized !== teamName) {
      const fallback = await searchBadge(normalized);
      if (fallback) return fallback;
    }
    return null;
  });
}
