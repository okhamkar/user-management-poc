import { config } from 'dotenv';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Loads env files in order; later files override earlier ones (same as typical
 * ".env then .env.local" tooling). Supports `.env.dev` used by this repo.
 */
const ENV_FILES = ['.env', '.env.dev', '.env.local'] as const;

export function loadEnvFiles(): void {
  const cwd = process.cwd();
  for (let i = 0; i < ENV_FILES.length; i++) {
    const name = ENV_FILES[i];
    const path = resolve(cwd, name);
    if (existsSync(path)) {
      config({ path, override: i > 0 });
    }
  }
}

loadEnvFiles();
