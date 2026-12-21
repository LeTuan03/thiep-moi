import { ensureSchema, getPool } from "@/lib/db";
import type {
  InvitationInput,
  InvitationRecord,
  RecipientType,
} from "@/lib/types";

interface InvitationRow {
  id: string | number;
  company_id: string | number | null;
  company_prefix_line: string | null;
  company_name: string | null;
  slug: string;
  recipient_type: RecipientType;
  salutation: string;
  prefix_line: string;
  display_name: string;
  subtitle: string;
  invitation_line: string;
  is_active: boolean;
  created_at: Date | string;
  updated_at: Date | string;
}

export class DuplicateSlugError extends Error {
  constructor(slug: string) {
    super(`Đường dẫn "${slug}" đã tồn tại. Vui lòng chọn đường dẫn khác.`);
    this.name = "DuplicateSlugError";
  }
}

function mapRow(row: InvitationRow): InvitationRecord {
  return {
    id: String(row.id),
    companyId: row.company_id === null ? null : String(row.company_id),
    companyPrefixLine: row.company_prefix_line ?? "",
    companyName: row.company_name ?? "",
    slug: row.slug,
    recipientType: row.recipient_type,
    salutation: row.salutation,
    prefixLine: row.prefix_line,
    displayName: row.display_name,
    subtitle: row.subtitle,
    invitationLine: row.invitation_line,
    isActive: Boolean(row.is_active),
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

const INVITATION_SELECT_SQL = `
  SELECT
    i.id,
    i.company_id,
    c.prefix_line AS company_prefix_line,
    c.name AS company_name,
    i.slug,
    i.recipient_type,
    i.salutation,
    i.prefix_line,
    i.display_name,
    i.subtitle,
    i.invitation_line,
    i.is_active,
    i.created_at,
    i.updated_at
  FROM invitations i
  LEFT JOIN companies c ON c.id = i.company_id
`;

export async function listInvitations(options?: {
  search?: string;
  type?: RecipientType | "all";
  companyId?: string | "all" | "none";
}): Promise<InvitationRecord[]> {
  await ensureSchema();
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (options?.type && options.type !== "all") {
    params.push(options.type);
    conditions.push(`i.recipient_type = $${params.length}`);
  }

  if (options?.companyId && options.companyId !== "all") {
    if (options.companyId === "none") {
      conditions.push(`i.company_id IS NULL`);
    } else if (/^\d+$/.test(options.companyId)) {
      params.push(options.companyId);
      conditions.push(`i.company_id = $${params.length}`);
    }
  }

  const search = options?.search?.trim();
  if (search) {
    params.push(`%${search}%`);
    const idx = params.length;
    conditions.push(
      `(i.display_name ILIKE $${idx} OR i.prefix_line ILIKE $${idx} OR i.subtitle ILIKE $${idx} OR i.slug ILIKE $${idx} OR COALESCE(c.name, '') ILIKE $${idx})`
    );
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  const result = await getPool().query<InvitationRow>(
    `${INVITATION_SELECT_SQL}
     ${whereClause}
     ORDER BY
       CASE WHEN i.recipient_type = 'company' THEN 0 ELSE 1 END,
       i.created_at DESC,
       i.id DESC`,
    params
  );

  return result.rows.map(mapRow);
}

export async function getInvitationById(
  id: string
): Promise<InvitationRecord | null> {
  if (!/^\d+$/.test(id)) return null;
  await ensureSchema();

  const result = await getPool().query<InvitationRow>(
    `${INVITATION_SELECT_SQL}
     WHERE i.id = $1
     LIMIT 1`,
    [id]
  );

  return result.rows[0] ? mapRow(result.rows[0]) : null;
}

export async function getActiveInvitationBySlug(
  slug: string
): Promise<InvitationRecord | null> {
  await ensureSchema();

  const result = await getPool().query<InvitationRow>(
    `${INVITATION_SELECT_SQL}
     WHERE i.slug = $1 AND i.is_active = TRUE
     LIMIT 1`,
    [slug]
  );

  return result.rows[0] ? mapRow(result.rows[0]) : null;
}

export async function createInvitation(
  input: InvitationInput
): Promise<InvitationRecord> {
  await ensureSchema();

  try {
    const result = await getPool().query<{ id: string | number }>(
      `INSERT INTO invitations (
         company_id,
         slug,
         recipient_type,
         salutation,
         prefix_line,
         display_name,
         subtitle,
         invitation_line,
         is_active
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id`,
      [
        input.companyId,
        input.slug,
        input.recipientType,
        input.salutation,
        input.prefixLine,
        input.displayName,
        input.subtitle,
        input.invitationLine,
        input.isActive,
      ]
    );

    const created = await getInvitationById(String(result.rows[0].id));
    if (!created) throw new Error("Không thể tải lại thiệp mời vừa tạo.");
    return created;
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new DuplicateSlugError(input.slug);
    }
    throw error;
  }
}

export async function updateInvitation(
  id: string,
  input: InvitationInput
): Promise<InvitationRecord | null> {
  if (!/^\d+$/.test(id)) return null;
  await ensureSchema();

  try {
    const result = await getPool().query(
      `UPDATE invitations
       SET
         company_id = $1,
         slug = $2,
         recipient_type = $3,
         salutation = $4,
         prefix_line = $5,
         display_name = $6,
         subtitle = $7,
         invitation_line = $8,
         is_active = $9,
         updated_at = NOW()
       WHERE id = $10`,
      [
        input.companyId,
        input.slug,
        input.recipientType,
        input.salutation,
        input.prefixLine,
        input.displayName,
        input.subtitle,
        input.invitationLine,
        input.isActive,
        id,
      ]
    );

    if ((result.rowCount ?? 0) === 0) return null;
    return await getInvitationById(id);
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new DuplicateSlugError(input.slug);
    }
    throw error;
  }
}

export async function deleteInvitation(id: string): Promise<boolean> {
  if (!/^\d+$/.test(id)) return false;
  await ensureSchema();

  const result = await getPool().query(
    `DELETE FROM invitations WHERE id = $1`,
    [id]
  );

  return (result.rowCount ?? 0) > 0;
}
