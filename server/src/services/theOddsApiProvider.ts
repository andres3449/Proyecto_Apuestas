import { config } from '../config';
import { ApiError } from '../errors/ApiError';
import { League, MatchOdds, MatchSummary, OddsProvider } from '../types';
import { isSupportedLeague } from './supportedLeagues';

// Cliente de The Odds API (https://the-odds-api.com/liveapi/guides/v4/).
// La API key nunca sale de este archivo hacia el cliente: el frontend solo
// habla con nuestro propio backend (ver routes/), nunca con api.the-odds-api.com.
interface RawSport {
  key: string;
  group: string;
  title: string;
  active: boolean;
}

interface RawEvent {
  id: string;
  sport_key: string;
  sport_title: string;
  commence_time: string;
  home_team: string;
  away_team: string;
}

interface RawMarket {
  key: string;
  last_update: string;
  outcomes: { name: string; price: number }[];
}

interface RawBookmaker {
  key: string;
  title: string;
  markets: RawMarket[];
}

interface RawEventOdds extends RawEvent {
  bookmakers: RawBookmaker[];
}

async function oddsApiFetch<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${config.oddsApiBaseUrl}${path}`);
  url.searchParams.set('apiKey', config.oddsApiKey);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  let response: Response;
  try {
    response = await fetch(url);
  } catch {
    throw ApiError.upstreamUnavailable();
  }

  if (response.status === 401) {
    throw ApiError.upstreamAuthFailed();
  }
  if (response.status === 429) {
    throw ApiError.upstreamRateLimited();
  }
  if (response.status === 404 || response.status === 422) {
    throw ApiError.notFound('El partido o la liga solicitada no existe en el proveedor de cuotas.');
  }
  if (!response.ok) {
    throw ApiError.upstreamUnavailable();
  }

  return (await response.json()) as T;
}

function toMatchSummary(event: RawEvent): MatchSummary {
  return {
    id: event.id,
    sportKey: event.sport_key,
    sportTitle: event.sport_title,
    commenceTime: event.commence_time,
    homeTeam: event.home_team,
    awayTeam: event.away_team,
  };
}

export class TheOddsApiProvider implements OddsProvider {
  async getSports(): Promise<League[]> {
    const sports = await oddsApiFetch<RawSport[]>('/sports/');
    return sports
      .filter((sport) => isSupportedLeague(sport.key))
      .map((sport) => ({
        key: sport.key,
        group: sport.group,
        title: sport.title,
        active: sport.active,
      }));
  }

  async getMatches(sportKey: string): Promise<MatchSummary[]> {
    if (!isSupportedLeague(sportKey)) {
      throw ApiError.badRequest(`Liga desconocida: "${sportKey}".`);
    }
    const events = await oddsApiFetch<RawEvent[]>(`/sports/${sportKey}/events`, {
      dateFormat: 'iso',
    });
    return events.map(toMatchSummary);
  }

  async getMatchOdds(sportKey: string, matchId: string): Promise<MatchOdds> {
    if (!isSupportedLeague(sportKey)) {
      throw ApiError.badRequest(`Liga desconocida: "${sportKey}".`);
    }
    const event = await oddsApiFetch<RawEventOdds>(`/sports/${sportKey}/events/${matchId}/odds`, {
      regions: config.oddsRegions,
      markets: 'h2h',
      oddsFormat: 'decimal',
      dateFormat: 'iso',
    });

    return {
      ...toMatchSummary(event),
      bookmakers: event.bookmakers.map((bookmaker) => {
        const h2h = bookmaker.markets.find((market) => market.key === 'h2h');
        return {
          key: bookmaker.key,
          title: bookmaker.title,
          lastUpdate: h2h?.last_update ?? new Date().toISOString(),
          outcomes: h2h?.outcomes ?? [],
        };
      }),
    };
  }
}
