import { Pool, type PoolConfig } from "pg";

declare global {
  var __thiepPgPool: Pool | undefined;
  var __thiepSchemaPromise: Promise<void> | undefined;
}

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1"]);
const tempDB = "postgresql://postgres.hddnqtnbyasjckakyrae:Letuan191003%23%23@aws-0-eu-central-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
const dbUrl = tempDB
export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super(
      "Chưa cấu hình DATABASE_URL. Hãy thêm chuỗi kết nối PostgreSQL vào biến môi trường."
    );
    this.name = "DatabaseNotConfiguredError";
  }
}

export function isDatabaseConfigured(): boolean {
  return Boolean(dbUrl || process.env.DATABASE_URL?.trim());
}

function buildPoolConfig(rawUrl: string): PoolConfig {
  let connectionString = rawUrl.trim();
  let ssl: PoolConfig["ssl"] = undefined;

  try {
    const parsed = new URL(connectionString);
    const sslMode = parsed.searchParams.get("sslmode")?.toLowerCase();
    const isLocal = LOCAL_HOSTS.has(parsed.hostname.toLowerCase());

    if (sslMode === "disable") {
      ssl = false;
    } else if (sslMode === "verify-full" || sslMode === "verify-ca") {
      ssl = undefined;
    } else if (!isLocal || sslMode === "require") {
      parsed.searchParams.delete("sslmode");
      connectionString = parsed.toString();
      ssl = { rejectUnauthorized: false };
    }
  } catch {
    // Fallback to raw connection string if URL parsing fails
  }

  return {
    connectionString,
    ssl,
    max: 5,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  };
}

export function getPool(): Pool {
  const databaseUrl = dbUrl || process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    throw new DatabaseNotConfiguredError();
  }

  if (!globalThis.__thiepPgPool) {
    globalThis.__thiepPgPool = new Pool(buildPoolConfig(databaseUrl));
  }

  return globalThis.__thiepPgPool;
}

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS companies (
  id BIGSERIAL PRIMARY KEY,
  slug VARCHAR(120) NOT NULL UNIQUE,
  prefix_line VARCHAR(180) NOT NULL DEFAULT '',
  name VARCHAR(200) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_companies_created_at ON companies (created_at DESC);

CREATE TABLE IF NOT EXISTS invitations (
  id BIGSERIAL PRIMARY KEY,
  company_id BIGINT REFERENCES companies(id) ON DELETE SET NULL,
  slug VARCHAR(120) NOT NULL UNIQUE,
  recipient_type VARCHAR(20) NOT NULL DEFAULT 'company'
    CHECK (recipient_type IN ('company', 'individual')),
  salutation VARCHAR(80) NOT NULL DEFAULT 'Kính mời',
  prefix_line VARCHAR(180) NOT NULL DEFAULT '',
  display_name VARCHAR(200) NOT NULL,
  subtitle VARCHAR(200) NOT NULL DEFAULT '',
  invitation_line TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE invitations
  ADD COLUMN IF NOT EXISTS company_id BIGINT REFERENCES companies(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_invitations_company_id ON invitations (company_id);
CREATE INDEX IF NOT EXISTS idx_invitations_type ON invitations (recipient_type);
CREATE INDEX IF NOT EXISTS idx_invitations_active ON invitations (is_active);
CREATE INDEX IF NOT EXISTS idx_invitations_created_at ON invitations (created_at DESC);

CREATE TABLE IF NOT EXISTS site_settings (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
`;

export async function ensureSchema(): Promise<void> {
  if (!globalThis.__thiepSchemaPromise) {
    globalThis.__thiepSchemaPromise = getPool()
      .query(SCHEMA_SQL)
      .then(() => undefined)
      .catch((error) => {
        globalThis.__thiepSchemaPromise = undefined;
        throw error;
      });
  }

  return globalThis.__thiepSchemaPromise;
}
