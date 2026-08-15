// Espejo de server/src/types.ts — el frontend solo habla con nuestro backend,
// nunca con The Odds API directamente, así que estos son los tipos "de contrato".
export interface League {
  key: string;
  group: string;
  title: string;
  active: boolean;
}

export interface MatchSummary {
  id: string;
  sportKey: string;
  sportTitle: string;
  commenceTime: string;
  homeTeam: string;
  awayTeam: string;
}

export interface OutcomeOdds {
  name: string;
  price: number;
}

export interface BookmakerOdds {
  key: string;
  title: string;
  lastUpdate: string;
  outcomes: OutcomeOdds[];
}

export interface MatchOdds extends MatchSummary {
  bookmakers: BookmakerOdds[];
}
