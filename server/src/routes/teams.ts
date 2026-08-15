import { Router } from 'express';
import { ApiError } from '../errors/ApiError';
import { getTeamLogo } from '../services/teamLogos';

export const teamsRouter = Router();

teamsRouter.get('/logo', async (req, res) => {
  const name = req.query.name;
  if (typeof name !== 'string' || name.trim() === '') {
    throw ApiError.badRequest('El parámetro "name" es requerido, ej: /api/teams/logo?name=Arsenal');
  }

  const logoUrl = await getTeamLogo(name);
  res.json({ logoUrl });
});
