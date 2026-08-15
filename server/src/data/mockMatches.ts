import { BookmakerOdds, MatchSummary } from '../types';
import { MOCK_LEAGUES } from './mockSports';
import { isSupportedLeague } from '../services/supportedLeagues';

interface Fixture {
  id: string;
  home: string;
  away: string;
  hoursFromNow: number;
}

const FIXTURES_BY_LEAGUE: Record<string, Fixture[]> = {
  soccer_epl: [
    { id: 'mock-epl-1', home: 'Arsenal', away: 'Liverpool', hoursFromNow: 26 },
    { id: 'mock-epl-2', home: 'Manchester City', away: 'Chelsea', hoursFromNow: 50 },
    { id: 'mock-epl-3', home: 'Tottenham', away: 'Manchester United', hoursFromNow: 74 },
  ],
  soccer_spain_la_liga: [
    { id: 'mock-laliga-1', home: 'Real Madrid', away: 'Barcelona', hoursFromNow: 30 },
    { id: 'mock-laliga-2', home: 'Atletico Madrid', away: 'Sevilla', hoursFromNow: 54 },
    { id: 'mock-laliga-3', home: 'Real Sociedad', away: 'Villarreal', hoursFromNow: 78 },
  ],
  soccer_italy_serie_a: [
    { id: 'mock-seriea-1', home: 'Inter', away: 'Juventus', hoursFromNow: 28 },
    { id: 'mock-seriea-2', home: 'AC Milan', away: 'Napoli', hoursFromNow: 52 },
  ],
  soccer_germany_bundesliga: [
    { id: 'mock-bundesliga-1', home: 'Bayern Munich', away: 'Borussia Dortmund', hoursFromNow: 32 },
    { id: 'mock-bundesliga-2', home: 'RB Leipzig', away: 'Bayer Leverkusen', hoursFromNow: 56 },
  ],
  soccer_france_ligue_one: [
    { id: 'mock-ligue1-1', home: 'Paris Saint-Germain', away: 'Marseille', hoursFromNow: 34 },
    { id: 'mock-ligue1-2', home: 'Monaco', away: 'Lyon', hoursFromNow: 58 },
  ],
};

const BOOKMAKERS = [
  { key: 'bet365', title: 'Bet365' },
  { key: 'williamhill', title: 'William Hill' },
  { key: 'unibet_eu', title: 'Unibet' },
  { key: 'pinnacle', title: 'Pinnacle' },
  { key: 'betfair_ex_eu', title: 'Betfair' },
];

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

// Cuotas base "realistas" (implican una probabilidad > 100% -> margen de la casa),
// con un pequeño jitter por casa de apuestas para que cada una difiera un poco entre sí.
function baseOddsFor(fixture: Fixture): { home: number; draw: number; away: number } {
  const seed = fixture.id.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const skew = ((seed % 20) - 10) / 10; // -1..1, determinístico por partido
  const home = 2.1 + skew * 0.8;
  const away = 3.4 - skew * 0.9;
  const draw = 3.3;
  return {
    home: Math.max(1.15, home),
    draw: Math.max(1.15, draw),
    away: Math.max(1.15, away),
  };
}

export function getMockFixtures(sportKey: string): Fixture[] | undefined {
  return FIXTURES_BY_LEAGUE[sportKey];
}

export function isKnownLeague(sportKey: string): boolean {
  return isSupportedLeague(sportKey);
}

export function toMatchSummary(sportKey: string, fixture: Fixture): MatchSummary {
  const league = MOCK_LEAGUES.find((l) => l.key === sportKey)!;
  return {
    id: fixture.id,
    sportKey,
    sportTitle: league.title,
    commenceTime: new Date(Date.now() + fixture.hoursFromNow * 60 * 60 * 1000).toISOString(),
    homeTeam: fixture.home,
    awayTeam: fixture.away,
  };
}

// Jitter leve en cada llamada: simula que las cuotas se mueven "en vivo",
// útil para ver el efecto AnimatedOddsButton del frontend reaccionando a cambios reales.
export function generateMockBookmakerOdds(fixture: Fixture): BookmakerOdds[] {
  const base = baseOddsFor(fixture);
  return BOOKMAKERS.map((bookmaker, index) => {
    const jitter = () => randomBetween(-0.06, 0.06);
    return {
      key: bookmaker.key,
      title: bookmaker.title,
      lastUpdate: new Date().toISOString(),
      outcomes: [
        { name: fixture.home, price: Number((base.home + jitter() + index * 0.01).toFixed(2)) },
        { name: 'Draw', price: Number((base.draw + jitter()).toFixed(2)) },
        { name: fixture.away, price: Number((base.away + jitter() - index * 0.01).toFixed(2)) },
      ],
    };
  });
}
