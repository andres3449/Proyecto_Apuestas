import { usingMockProvider } from '../config';
import { MockOddsProvider } from './mockOddsProvider';
import { TheOddsApiProvider } from './theOddsApiProvider';
import { OddsProvider } from '../types';

if (usingMockProvider) {
  // eslint-disable-next-line no-console
  console.warn('[odds] ODDS_API_KEY no configurada: sirviendo datos mock. Ver server/.env.example.');
}

export const oddsProvider: OddsProvider = usingMockProvider ? new MockOddsProvider() : new TheOddsApiProvider();
