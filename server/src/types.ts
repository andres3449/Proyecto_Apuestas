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
  commenceTime: string; // ISO 8601
  homeTeam: string;
  awayTeam: string;
}

export interface OutcomeOdds {
  name: string; // nombre del equipo, o "Draw" para el empate
  price: number; // cuota decimal
}

export interface BookmakerOdds {
  key: string;
  title: string;
  lastUpdate: string; // ISO 8601
  outcomes: OutcomeOdds[];
}

export interface MatchOdds extends MatchSummary {
  bookmakers: BookmakerOdds[];
}

export interface OddsProvider {
  getSports(): Promise<League[]>;
  getMatches(sportKey: string): Promise<MatchSummary[]>;
  getMatchOdds(sportKey: string, matchId: string): Promise<MatchOdds>;
}
