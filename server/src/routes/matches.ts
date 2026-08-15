import { Router } from 'express';
import { ApiError } from '../errors/ApiError';
import { oddsProvider } from '../services/provider';
import { registerMatchSport, resolveSportForMatch } from '../services/matchIndex';
import { matchesCache, oddsCache } from '../cache/instances';

export const matchesRouter = Router();

matchesRouter.get('/', async (req, res) => {
  const sportKey = req.query.sport;
  if (typeof sportKey !== 'string' || sportKey.trim() === '') {
    throw ApiError.badRequest('El parámetro "sport" es requerido, ej: /api/matches?sport=soccer_epl');
  }

  const matches = await matchesCache.getOrSet(sportKey, () => oddsProvider.getMatches(sportKey));
  for (const match of matches) {
    registerMatchSport(match.id, sportKey);
  }
  res.json(matches);
});

matchesRouter.get('/:id/odds', async (req, res) => {
  const matchId = req.params.id;
  const sportKey = resolveSportForMatch(matchId);
  if (!sportKey) {
    throw ApiError.notFound(
      `No se conoce la liga del partido "${matchId}". Llamá primero a GET /api/matches?sport={liga} para listarlo.`
    );
  }

  const odds = await oddsCache.getOrSet(matchId, () => oddsProvider.getMatchOdds(sportKey, matchId));
  res.json(odds);
});
