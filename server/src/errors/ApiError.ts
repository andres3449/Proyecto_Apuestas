// Error propio del backend: el mensaje es seguro para devolver al cliente tal cual.
// Nunca reenviar el body/mensaje crudo de The Odds API — se traduce acá a un mensaje propio.
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public code: string = 'internal_error'
  ) {
    super(message);
    this.name = 'ApiError';
  }

  static notFound(message: string) {
    return new ApiError(404, message, 'not_found');
  }

  static badRequest(message: string) {
    return new ApiError(400, message, 'bad_request');
  }

  static upstreamUnavailable(message = 'El proveedor de cuotas no está disponible en este momento.') {
    return new ApiError(503, message, 'upstream_unavailable');
  }

  static upstreamRateLimited(message = 'Se alcanzó el límite de solicitudes al proveedor de cuotas. Probá de nuevo en unos minutos.') {
    return new ApiError(503, message, 'upstream_rate_limited');
  }

  static upstreamAuthFailed() {
    return new ApiError(500, 'La configuración del proveedor de cuotas es inválida.', 'upstream_auth_failed');
  }
}
