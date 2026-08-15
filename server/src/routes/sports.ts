import { Router } from 'express';
import { oddsProvider } from '../services/provider';
import { sportsCache } from '../cache/instances';

export const sportsRouter = Router();

sportsRouter.get('/', async (_req, res) => {
  const sports = await sportsCache.getOrSet('all', () => oddsProvider.getSports());
  res.json(sports);
});
