import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { DatabaseNotConfiguredError } from "@/lib/db";
import { validateInvitationInput } from "@/lib/invitation-helpers";
import {
  DuplicateSlugError,
  createInvitation,
  listInvitations,
} from "@/lib/invitations";
import type { RecipientType } from "@/lib/types";

export const runtime = "nodejs";

function handleServerError(error: unknown) {
  if (error instanceof DatabaseNotConfiguredError) {
    return NextResponse.json({ error: error.message }, { status: 503 });
  }
  if (error instanceof DuplicateSlugError) {
    return NextResponse.json({ error: error.message }, { status: 409 });
  }
  console.error("Admin invitations API error:", error);
  return NextResponse.json(
    { error: "Không thể kết nối cơ sở dữ liệu. Vui lòng kiểm tra DATABASE_URL." },
    { status: 500 }
  );
}

export async function GET(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("q") ?? undefined;
  const typeParam = searchParams.get("type");
  const companyId = searchParams.get("companyId") ?? "all";
  const type: RecipientType | "all" =
    typeParam === "company" || typeParam === "individual" ? typeParam : "all";

  try {
    const items = await listInvitations({ search, type, companyId });
    return NextResponse.json({ items });
  } catch (error) {
    return handleServerError(error);
  }
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Dữ liệu gửi lên không hợp lệ." },
      { status: 400 }
    );
  }

  const parsed = validateInvitationInput(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const item = await createInvitation(parsed.data);
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    return handleServerError(error);
  }
}
