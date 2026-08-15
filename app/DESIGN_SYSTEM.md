# Design System — catálogo de efectos

Carpeta de herramientas de UI reutilizables (`src/design-system/`), pensada para
mantener el diseño de la app consistente y de calidad "app grande" a medida que
se agreguen pantallas nuevas. Cada efecto está inspirado en un patrón real de
apps con UI reconocida, adaptado con React Native + Reanimated para Expo.

Antes de construir una pantalla nueva: revisar si el efecto que necesitás ya
existe acá antes de escribirlo desde cero. Si agregás un efecto nuevo, sumalo
a este catálogo con su inspiración y cuándo usarlo.

Demo en vivo de todo el catálogo: pantalla `Design System` (`app/design-system.tsx`,
link al pie de la lista de partidos) — correr `npm run dev` en `/server` y
`npm run web` en `/app`.

## Tokens (`src/design-system/tokens/`)

- `colors.ts` — paleta oscura fintech/apuestas (fondo, superficies, verde de
  ganancia, ámbar de odds, rojo de pérdida, gradientes, `gradientHero` para
  pantallas de carga/hero).
- `typography.ts` — escala tipográfica (display, title, subtitle, body,
  caption, mono para números) + `fonts` (mapa de pesos de Poppins). La app usa
  **Poppins** (Google Fonts vía `@expo-google-fonts/poppins`, cargada en
  `app/_layout.tsx`) en vez de la tipografía del sistema — nunca usar
  `fontWeight` en un `<Text>`, son archivos estáticos por peso: para más
  negrita hay que cambiar `fontFamily` a `fonts.bold` / `fonts.extrabold` /
  `fonts.black`, `fontWeight` no tiene efecto sobre ellos.
- `spacing.ts` — grid de espaciado y radios de borde.
- `elevation.ts` — sombras reusables (`sm`/`md`/`lg`) para darle profundidad a
  tarjetas sobre el fondo carbón.

Cambiar estos valores primero si se quiere ajustar la identidad visual;
todos los efectos los consumen desde acá, así que un cambio de marca se
propaga solo.

## Efectos genéricos (`src/design-system/effects/`)

| Componente | Inspirado en | Cuándo usarlo |
|---|---|---|
| `GradientButton` | Robinhood, Cash App, Revolut | CTA principal: depositar, confirmar apuesta, continuar. Incluye haptic feedback y bounce al presionar. |
| `SkeletonLoader` | Instagram, LinkedIn | Placeholder de carga mientras llega data real (listas de eventos, saldo, historial). |
| `GlassCard` | Revolut, N26, widgets iOS | Tarjetas flotantes sobre imágenes o fondos con color (glassmorphism). |
| `ParallaxHeader` | Airbnb, Spotify | Pantallas de detalle con imagen de cabecera (ej. detalle de evento/partido). |
| `SwipeCard` | Tinder, Duolingo | Descartar/aceptar tarjetas con gesto (ej. sugerencias de apuestas, onboarding). |
| `AnimatedTabBar` | Duolingo, apps fintech modernas | Selector de categorías con píldora deslizante (ej. deportes: Fútbol/Tenis/NBA). |
| `PressableScale` | Instagram, Airbnb | Feedback táctil genérico: cualquier tarjeta/fila tocable se "hunde" levemente al presionar en vez de solo cambiar opacidad. |
| `LoadingScreen` | Duolingo, Robinhood (splash con marca) | Pantalla de carga completa con gradiente de marca, ícono pulsante y puntos animados — para cargas de pantalla completa (no para spinners chicos inline, ahí sigue yendo `SkeletonLoader`). |
| `InitialsAvatar` | Slack, Gmail, Discord | Avatar circular con iniciales + color determinístico por nombre, para cuando no hay logo/foto real (equipos, casas de apuestas). Mismo nombre = mismo color siempre. |

## Efectos de apuestas / fintech (`src/design-system/effects/betting/`)

| Componente | Inspirado en | Cuándo usarlo |
|---|---|---|
| `AnimatedOddsButton` | Bet365, DraftKings, FanDuel | Botón de cuota que hace flash verde/rojo y bump al cambiar el valor en vivo. |
| `AnimatedBalance` | Robinhood, Cash App | Saldo que "cuenta" hacia el nuevo valor en vez de saltar (depósitos, retiros, resultado de apuesta). |
| `BetSlipSheet` | DraftKings, FanDuel | Boleto de apuesta como bottom sheet persistente con snap points, no modal a pantalla completa. |
| `WinConfetti` | Duolingo (rachas), Robinhood (primera operación) | Celebración al ganar una apuesta o completar un logro. Se dispara con `ref.current?.burst()`. |
| `LiveScoreTicker` | ESPN, apps de apuestas deportivas | Marcador en vivo con punto rojo pulsante y bump al cambiar el resultado. |

## Imágenes

No se usan fotos de stock (Freepik y similares) por licencia/confiabilidad de
hotlink. En su lugar:
- **Escudos de equipos reales**: `TeamLogo` (`app/src/components/`, no es un
  efecto puro del design-system porque pega contra la API propia) — ver
  memoria del proyecto "API de escudos de equipos".
- **Marca de agua decorativa**: emoji grande (⚽/🏆) posicionado absoluto,
  rotado, a bajísima opacidad (~0.06-0.08) detrás del contenido de una
  tarjeta/hero. Patrón usado en `app/index.tsx` (tarjeta de partido) y
  `app/match/[id].tsx` (hero del detalle). Reusar ese mismo patrón — position
  absolute, fontSize grande, opacity baja, rotate leve — para cualquier
  pantalla nueva que necesite "algo de imagen" sin depender de assets
  externos.

## Convenciones

- Todos los efectos son **oscuros por defecto** (tokens de `colors.ts`), acorde
  a la estética predominante en apps de apuestas/fintech.
- Animaciones con `react-native-reanimated` (UI thread) — evitar `Animated` de
  React Native core para mantener consistencia y performance.
- Feedback háptico (`expo-haptics`) en acciones importantes: confirmar apuesta,
  cambio de cuota, swipe completado.
- Cada componente lleva un comentario al inicio con la app que lo inspiró —
  mantener esa convención al agregar nuevos efectos.

## Cómo agregar un efecto nuevo desde una app de referencia

1. Describir el efecto puntual (qué app, qué pantalla, qué gesto/animación).
2. Ubicarlo en `effects/` (genérico) o `effects/betting/` (específico del
   dominio de apuestas).
3. Reusar tokens existentes (`colors`, `spacing`, `typography`, `radii`) en vez
   de hardcodear valores.
4. Sumarlo a la tabla de este archivo y, si aplica, a la demo en `App.tsx`.
