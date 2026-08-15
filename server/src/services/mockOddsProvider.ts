import { ApiError } from '../errors/ApiError';
import { MOCK_LEAGUES } from '../data/mockSports';
import { generateMockBookmakerOdds, getMockFixtures, isKnownLeague, toMatchSummary } from '../data/mockMatches';
import { League, MatchOdds, MatchSummary, OddsProvider } from '../types';

export class MockOddsProvider implements OddsProvider {
  async getSports(): Promise<League[]> {
    return MOCK_LEAGUES;
  }

  async getMatches(sportKey: string): Promise<MatchSummary[]> {
    if (!isKnownLeague(sportKey)) {
      throw ApiError.badRequest(`Liga desconocida: "${sportKey}".`);
    }
    const fixtures = getMockFixtures(sportKey) ?? [];
    return fixtures.map((fixture) => toMatchSummary(sportKey, fixture));
  }

  async getMatchOdds(sportKey: string, matchId: string): Promise<MatchOdds> {
    const fixtures = getMockFixtures(sportKey) ?? [];
    const fixture = fixtures.find((f) => f.id === matchId);
    if (!fixture) {
      throw ApiError.notFound(`No se encontró el partido "${matchId}" en la liga "${sportKey}".`);
    }
    return {
      ...toMatchSummary(sportKey, fixture),
      bookmakers: generateMockBookmakerOdds(fixture),
    };
  }
}
