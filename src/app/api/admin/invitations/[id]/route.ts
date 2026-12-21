import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { DatabaseNotConfiguredError } from "@/lib/db";
import { validateInvitationInput } from "@/lib/invitation-helpers";
import {
  DuplicateSlugError,
  deleteInvitation,
  getInvitationById,
  updateInvitation,
} from "@/lib/invitations";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function handleServerError(error: unknown) {
  if (error instanceof DatabaseNotConfiguredError) {
    return NextResponse.json({ error: error.message }, { status: 503 });
  }
  if (error instanceof DuplicateSlugError) {
    return NextResponse.json({ error: error.message }, { status: 409 });
  }
  console.error("Admin invitation detail API error:", error);
  return NextResponse.json(
    { error: "Không thể kết nối cơ sở dữ liệu. Vui lòng kiểm tra DATABASE_URL." },
    { status: 500 }
  );
}

export async function GET(_request: Request, context: RouteContext) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập." }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const item = await getInvitationById(id);
    if (!item) {
      return NextResponse.json(
        { error: "Không tìm thấy thiệp mời." },
        { status: 404 }
      );
    }
    return NextResponse.json({ item });
  } catch (error) {
    return handleServerError(error);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập." }, { status: 401 });
  }

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Dữ liệu gửi lên không hợp lệ." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Dữ liệu gửi lên không hợp lệ." },
      { status: 400 }
    );
  }

  try {
    const existing = await getInvitationById(id);
    if (!existing) {
      return NextResponse.json(
        { error: "Không tìm thấy thiệp mời." },
        { status: 404 }
      );
    }

    const merged = {
      companyId: existing.companyId,
      slug: existing.slug,
      recipientType: existing.recipientType,
      salutation: existing.salutation,
      prefixLine: existing.prefixLine,
      displayName: existing.displayName,
      subtitle: existing.subtitle,
      invitationLine: existing.invitationLine,
      isActive: existing.isActive,
      ...(body as Record<string, unknown>),
    };

    const parsed = validateInvitationInput(merged);
    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const item = await updateInvitation(id, parsed.data);
    return NextResponse.json({ item });
  } catch (error) {
    return handleServerError(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập." }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const deleted = await deleteInvitation(id);
    if (!deleted) {
      return NextResponse.json(
        { error: "Không tìm thấy thiệp mời." },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleServerError(error);
  }
}
