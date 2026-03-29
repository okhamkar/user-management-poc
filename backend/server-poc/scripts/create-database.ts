import '../src/config/load-env-files';
import { createConnection } from 'mysql2/promise';

function assertValidDbName(name: string): string {
  if (!/^[a-zA-Z0-9_]+$/.test(name)) {
    throw new Error(
      `DB_DATABASE must contain only letters, numbers, and underscores; got: ${name}`,
    );
  }
  return name;
}

async function main(): Promise<void> {
  const host = process.env.DB_HOST ?? 'localhost';
  const port = parseInt(process.env.DB_PORT ?? '3306', 10);
  const user = process.env.DB_USERNAME ?? 'root';
  const password = process.env.DB_PASSWORD ?? '';
  const database = assertValidDbName(process.env.DB_DATABASE ?? 'server_poc');

  const connection = await createConnection({
    host,
    port,
    user,
    password,
    multipleStatements: false,
  });

  try {
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    );
    // eslint-disable-next-line no-console
    console.log(`Database ready: \`${database}\``);
  } finally {
    await connection.end();
  }
}

void main().catch((err: unknown) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exitCode = 1;
});
