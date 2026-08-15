import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { config, usingMockProvider } from './config';
import { sportsRouter } from './routes/sports';
import { matchesRouter } from './routes/matches';
import { teamsRouter } from './routes/teams';
import { errorHandler } from './middleware/errorHandler';
import { ApiError } from './errors/ApiError';

const app = express();

app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());

// Si existe un build estático de /app (`npx expo export -p web` en /app),
// este mismo server también lo sirve. Sirve para compartir la app con un
// solo túnel/URL en vez de necesitar exponer dos servers por separado.
const webBuildDir = path.resolve(__dirname, '../../app/dist');
const hasWebBuild = fs.existsSync(path.join(webBuildDir, 'index.html'));
if (hasWebBuild) {
  app.use(express.static(webBuildDir));
}

app.get('/health', (_req, res) => {
  res.json({ ok: true, provider: usingMockProvider ? 'mock' : 'the-odds-api', servingWeb: hasWebBuild });
});

app.use('/api/sports', sportsRouter);
app.use('/api/matches', matchesRouter);
app.use('/api/teams', teamsRouter);

if (hasWebBuild) {
  // SPA fallback: cualquier ruta que no sea /api ni un archivo estático
  // existente devuelve index.html, para que expo-router maneje el
  // ruteo del lado del cliente (ej. /match/123 al refrescar la página).
  app.get(/^(?!\/api).*/, (_req, res) => {
    res.sendFile(path.join(webBuildDir, 'index.html'));
  });
}

app.use((_req, _res, next) => {
  next(ApiError.notFound('Ruta no encontrada.'));
});

app.use(errorHandler);

app.listen(config.port, () => {
  console.log(
    `[server] escuchando en http://localhost:${config.port} (proveedor: ${usingMockProvider ? 'mock' : 'the-odds-api'}${hasWebBuild ? ', sirviendo web' : ''})`
  );
});
