/**
 * Single source of truth for backend integration.
 * Override via NEXT_PUBLIC_API_BASE_URL in `.env.local` for different environments.
 */
export const BASE_API_ENDPOINT =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001";
