// Expo solo inlinea en el bundle las variables de entorno prefijadas con EXPO_PUBLIC_.
// En dev apunta al backend propio corriendo en localhost; en device físico
// reemplazar por la IP de la laptop en la red local (localhost no resuelve desde el teléfono).
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:3000';
