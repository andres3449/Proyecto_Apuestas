import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT ?? 8787),
  oddsApiKey: process.env.ODDS_API_KEY ?? '',
  oddsApiBaseUrl: process.env.ODDS_API_BASE_URL ?? 'https://api.the-odds-api.com/v4',
  // Regiones/casas de apuestas a consultar en The Odds API (afecta el costo de cuota).
  oddsRegions: process.env.ODDS_API_REGIONS ?? 'uk,eu',
  cacheTtlMs: Number(process.env.ODDS_CACHE_TTL_MS ?? 2 * 60 * 1000),
  corsOrigin: process.env.CORS_ORIGIN ?? '*',
};

export const usingMockProvider = config.oddsApiKey.trim().length === 0;
