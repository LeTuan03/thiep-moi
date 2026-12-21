import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  DuplicateCompanySlugError,
  createCompany,
  listCompanies,
} from "@/lib/companies";
import { DatabaseNotConfiguredError } from "@/lib/db";
import { validateCompanyInput } from "@/lib/invitation-helpers";

export const runtime = "nodejs";

function handleServerError(error: unknown) {
  if (error instanceof DatabaseNotConfiguredError) {
    return NextResponse.json({ error: error.message }, { status: 503 });
  }
  if (error instanceof DuplicateCompanySlugError) {
    return NextResponse.json({ error: error.message }, { status: 409 });
  }
  console.error("Admin companies API error:", error);
  return NextResponse.json(
    { error: "Không thể kết nối cơ sở dữ liệu. Vui lòng kiểm tra DATABASE_URL." },
    { status: 500 }
  );
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập." }, { status: 401 });
  }

  try {
    const items = await listCompanies();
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

  const parsed = validateCompanyInput(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const item = await createCompany(parsed.data);
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    return handleServerError(error);
  }
}
