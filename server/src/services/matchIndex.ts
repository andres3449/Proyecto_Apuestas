// The Odds API pide el sport_key para consultar cuotas de un partido puntual
// (GET /sports/{sport}/events/{eventId}/odds), pero nuestra ruta pública es
// GET /api/matches/:id/odds (sin sport en el path). Este índice guarda a qué
// liga pertenece cada partido a medida que se listan, para poder resolverlo.
// Si el server se reinicia y se pide un :id que nunca se listó, devolvemos 404
// pidiendo volver a listar los partidos primero (ver routes/matches.ts).
const matchToSport = new Map<string, string>();

export function registerMatchSport(matchId: string, sportKey: string): void {
  matchToSport.set(matchId, sportKey);
}

export function resolveSportForMatch(matchId: string): string | undefined {
  return matchToSport.get(matchId);
}
