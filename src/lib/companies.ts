import { ensureSchema, getPool } from "@/lib/db";
import type { CompanyInput, CompanyRecord } from "@/lib/types";

interface CompanyRow {
  id: string | number;
  slug: string;
  prefix_line: string;
  name: string;
  invitation_count: string | number;
  individual_count: string | number;
  company_invitation_count: string | number;
  created_at: Date | string;
  updated_at: Date | string;
}

export class DuplicateCompanySlugError extends Error {
  constructor(slug: string) {
    super(`Công ty với mã đường dẫn "${slug}" đã tồn tại.`);
    this.name = "DuplicateCompanySlugError";
  }
}

function mapCompanyRow(row: CompanyRow): CompanyRecord {
  return {
    id: String(row.id),
    slug: row.slug,
    prefixLine: row.prefix_line,
    name: row.name,
    invitationCount: Number(row.invitation_count ?? 0),
    individualCount: Number(row.individual_count ?? 0),
    companyInvitationCount: Number(row.company_invitation_count ?? 0),
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
    updatedAt:
      row.updated_at instanceof Date
        ? row.updated_at.toISOString()
        : String(row.updated_at),
  };
}

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "23505"
  );
}

const COMPANY_SELECT_SQL = `
  SELECT
    c.id,
    c.slug,
    c.prefix_line,
    c.name,
    COUNT(i.id)::int AS invitation_count,
    COUNT(i.id) FILTER (WHERE i.recipient_type = 'individual')::int AS individual_count,
    COUNT(i.id) FILTER (WHERE i.recipient_type = 'company')::int AS company_invitation_count,
    c.created_at,
    c.updated_at
  FROM companies c
  LEFT JOIN invitations i ON i.company_id = c.id
`;

export async function listCompanies(): Promise<CompanyRecord[]> {
  await ensureSchema();
  const result = await getPool().query<CompanyRow>(
    `${COMPANY_SELECT_SQL}
     GROUP BY c.id
     ORDER BY c.created_at DESC, c.id DESC`
  );
  return result.rows.map(mapCompanyRow);
}

export async function getCompanyById(
  id: string
): Promise<CompanyRecord | null> {
  if (!/^\d+$/.test(id)) return null;
  await ensureSchema();
  const result = await getPool().query<CompanyRow>(
    `${COMPANY_SELECT_SQL}
     WHERE c.id = $1
     GROUP BY c.id
     LIMIT 1`,
    [id]
  );
  return result.rows[0] ? mapCompanyRow(result.rows[0]) : null;
}

export async function createCompany(
  input: CompanyInput
): Promise<CompanyRecord> {
  await ensureSchema();
  try {
    const result = await getPool().query<{ id: string | number }>(
      `INSERT INTO companies (slug, prefix_line, name)
       VALUES ($1, $2, $3)
       RETURNING id`,
      [input.slug, input.prefixLine, input.name]
    );
    const created = await getCompanyById(String(result.rows[0].id));
    if (!created) throw new Error("Không thể tải lại công ty vừa tạo.");
    return created;
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new DuplicateCompanySlugError(input.slug);
    }
    throw error;
  }
}

export async function updateCompany(
  id: string,
  input: CompanyInput
): Promise<CompanyRecord | null> {
  if (!/^\d+$/.test(id)) return null;
  await ensureSchema();
  try {
    const result = await getPool().query(
      `UPDATE companies
       SET
         slug = $1,
         prefix_line = $2,
         name = $3,
         updated_at = NOW()
       WHERE id = $4`,
      [input.slug, input.prefixLine, input.name, id]
    );
    if ((result.rowCount ?? 0) === 0) return null;
    return await getCompanyById(id);
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new DuplicateCompanySlugError(input.slug);
    }
    throw error;
  }
}

export async function deleteCompany(id: string): Promise<boolean> {
  if (!/^\d+$/.test(id)) return false;
  await ensureSchema();
  const result = await getPool().query(
    `DELETE FROM companies WHERE id = $1`,
    [id]
  );
  return (result.rowCount ?? 0) > 0;
}
