import "server-only";

import mariadb, { type Pool } from "mariadb";

export class DatabaseConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DatabaseConfigurationError";
  }
}

type DatabaseGlobal = typeof globalThis & {
  medisaathiProfilePool?: Pool;
};

const databaseGlobal = globalThis as DatabaseGlobal;

function getDatabaseConfig() {
  const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;

  if (!DB_HOST?.trim() || !DB_USER?.trim() || DB_PASSWORD === undefined || !DB_NAME?.trim()) {
    throw new DatabaseConfigurationError(
      "Set DB_HOST, DB_USER, DB_PASSWORD, and DB_NAME in .env.local.",
    );
  }

  const port = Number(DB_PORT ?? "3306");

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new DatabaseConfigurationError("DB_PORT must be a valid TCP port.");
  }

  return {
    host: DB_HOST.trim(),
    port,
    user: DB_USER.trim(),
    password: DB_PASSWORD,
    database: DB_NAME.trim(),
    connectionLimit: 5,
    acquireTimeout: 3000,
    connectTimeout: 3000,
    dateStrings: true,
  };
}

export function getDatabasePool() {
  if (!databaseGlobal.medisaathiProfilePool) {
    databaseGlobal.medisaathiProfilePool = mariadb.createPool(getDatabaseConfig());
  }

  return databaseGlobal.medisaathiProfilePool;
}
