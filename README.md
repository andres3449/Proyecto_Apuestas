# Comparador de cuotas — proyecto de práctica

Monorepo con backend propio + app móvil Expo. Flujo: liga → próximos
partidos → cuotas de todas las casas para un partido, con la mejor cuota
destacada. Sin autenticación ni pagos — solo el flujo de datos de punta a
punta.

```
/server   Node + Express + TypeScript. Expone /api/sports, /api/matches,
          /api/matches/:id/odds. Consume The Odds API con cache TTL, o
          sirve datos mock si no hay API key configurada.
/app      Expo (React Native) + TypeScript + expo-router + React Query.
          Consume únicamente el backend propio, nunca The Odds API directo.
```

## Correr todo en local

**1. Backend** (terminal 1):

```
cd server
npm install
copy .env.example .env      # (o cp en bash) — dejar ODDS_API_KEY vacío para usar datos mock
npm run dev
```

Arranca en `http://localhost:8787`. Sin `ODDS_API_KEY` configurada sirve
datos mock (5 ligas de fútbol con partidos y cuotas simuladas) — no hace
falta cuenta en ningún lado para probar el flujo completo.

Se usa el puerto 8787 y no el 3000 porque en algunas máquinas (Windows,
con ciertas herramientas de seguridad/dev tools instaladas) algo
intercepta el 3000 y lo redirige a otro lado — la app recibe HTML en vez
de JSON y muestra "Error inesperado" sin explicación. Si en tu máquina el
3000 anda bien, podés volver a usarlo cambiando `PORT` en `server/.env` y
`EXPO_PUBLIC_API_BASE_URL` en `app/.env`.

**2. App** (terminal 2):

```
cd app
npm install
copy .env.example .env      # EXPO_PUBLIC_API_BASE_URL=http://localhost:8787
npm run web
```

Se abre solo en el navegador (`http://localhost:8081`). Es el flujo de
desarrollo principal de este proyecto — no hace falta celular ni
emulador, y `localhost` alcanza porque el navegador y el server corren en
la misma laptop.

Probar en celular físico con Expo Go quedó descartado por ahora: esta
laptop tiene algo (sin identificar) que rompe la conexión nativa de forma
intermitente. Si en algún momento se retoma, hay que volver a poner la IP
de LAN en `app/.env` (`EXPO_PUBLIC_API_BASE_URL=http://192.168.x.x:8787`)
en vez de `localhost`, correr `npm start` y escanear el QR.

## Conectar The Odds API real

1. Crear cuenta gratis en [the-odds-api.com](https://the-odds-api.com) y
   copiar la API key.
2. Pegarla en `server/.env` → `ODDS_API_KEY=...`.
3. Reiniciar `npm run dev` en `/server`. El log va a mostrar
   `proveedor: the-odds-api` en vez de `mock`.

No hace falta tocar nada del lado de `/app` — sigue hablando con el mismo
backend propio, que ahora reenvía datos reales en el mismo formato.

Ligas soportadas (ver `server/src/services/supportedLeagues.ts`): Premier
League, La Liga, Serie A, Bundesliga, Ligue 1. Agregar una liga nueva ahí
(usando el `sport_key` real de The Odds API) alcanza para que aparezca en
mock y real.

## Diseño

`/app/DESIGN_SYSTEM.md` cataloga los efectos de UI reutilizables
(`app/src/design-system/`), inspirados en apps de referencia (Bet365,
Robinhood, Duolingo, etc.). Demo en vivo: pantalla "Design System" al pie
de la lista de partidos.

**Escudos de equipos**: `GET /api/teams/logo?name=` en el backend consulta
[TheSportsDB](https://www.thesportsdb.com/api.php) (API pública gratuita,
key de test "123", 30 req/min) y cachea el resultado 24hs por equipo. El
componente `app/src/components/TeamLogo.tsx` cae automáticamente al
avatar de iniciales (`InitialsAvatar`) si el equipo no se encuentra o la
imagen falla — no todos los equipos de ligas menores están en la base.

**Casas de apuestas**: siguen con `InitialsAvatar` (color determinístico
por nombre) — no hay una fuente pública confiable de sus logos para
hotlinkear sin arriesgar broken images o temas de marca registrada.
