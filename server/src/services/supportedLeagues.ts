// Ligas soportadas por la app, tanto en modo mock como con The Odds API real.
// Acotar el universo de ligas mantiene el consumo de cuota de la API bajo control
// (cada partido de detalle consume cuota real) y mantiene mock/real en paridad.
export const SUPPORTED_LEAGUE_KEYS = [
  'soccer_epl',
  'soccer_spain_la_liga',
  'soccer_italy_serie_a',
  'soccer_germany_bundesliga',
  'soccer_france_ligue_one',
] as const;

export function isSupportedLeague(sportKey: string): boolean {
  return (SUPPORTED_LEAGUE_KEYS as readonly string[]).includes(sportKey);
}
