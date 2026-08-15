import { League } from '../types';

// Claves reales de The Odds API (mismos "sport_key" que usa /v4/sports),
// así el mock y el proveedor real son intercambiables sin tocar el resto del código.
export const MOCK_LEAGUES: League[] = [
  { key: 'soccer_epl', group: 'Soccer', title: 'Premier League', active: true },
  { key: 'soccer_spain_la_liga', group: 'Soccer', title: 'La Liga - España', active: true },
  { key: 'soccer_italy_serie_a', group: 'Soccer', title: 'Serie A - Italia', active: true },
  { key: 'soccer_germany_bundesliga', group: 'Soccer', title: 'Bundesliga - Alemania', active: true },
  { key: 'soccer_france_ligue_one', group: 'Soccer', title: 'Ligue 1 - Francia', active: true },
];
