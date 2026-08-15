import { ErrorRequestHandler } from 'express';
import { ApiError } from '../errors/ApiError';

// Handler de errores centralizado: nunca deja pasar el error crudo de un
// proveedor externo hacia el cliente, siempre responde con forma { error: { code, message } }.
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ApiError) {
    res.status(err.status).json({ error: { code: err.code, message: err.message } });
    return;
  }

  console.error('[unhandled error]', err);
  res.status(500).json({
    error: { code: 'internal_error', message: 'Ocurrió un error inesperado en el servidor.' },
  });
};
