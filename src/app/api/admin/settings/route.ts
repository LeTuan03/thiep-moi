import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { DatabaseNotConfiguredError } from "@/lib/db";
import {
  getSiteSettingsForAdmin,
  resetSiteSettings,
  saveSiteSettings,
} from "@/lib/site-settings";
import {
  DEFAULT_SITE_SETTINGS,
  validateSiteSettingsInput,
} from "@/lib/site-settings-types";

export const runtime = "nodejs";

function revalidateAllPages() {
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/settings");
  revalidatePath("/i/[slug]", "page");
}

function handleServerError(error: unknown) {
  if (error instanceof DatabaseNotConfiguredError) {
    return NextResponse.json({ error: error.message }, { status: 503 });
  }
  console.error("Admin settings API error:", error);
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
    const result = await getSiteSettingsForAdmin();
    return NextResponse.json({
      settings: result.settings,
      updatedAt: result.updatedAt,
      defaults: DEFAULT_SITE_SETTINGS,
    });
  } catch (error) {
    return handleServerError(error);
  }
}

export async function PUT(request: Request) {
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

  const parsed = validateSiteSettingsInput(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const saved = await saveSiteSettings(parsed.data);
    revalidateAllPages();
    return NextResponse.json({
      settings: saved.settings,
      updatedAt: saved.updatedAt,
    });
  } catch (error) {
    return handleServerError(error);
  }
}

export async function DELETE() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập." }, { status: 401 });
  }

  try {
    const result = await resetSiteSettings();
    revalidateAllPages();
    return NextResponse.json({
      settings: result.settings,
      updatedAt: result.updatedAt,
    });
  } catch (error) {
    return handleServerError(error);
  }
}
