import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { isAdminAuthConfigured, isAdminAuthenticated } from "@/lib/auth";
import { listCompanies } from "@/lib/companies";
import { isDatabaseConfigured } from "@/lib/db";
import { getSiteSettings } from "@/lib/site-settings";
import { listInvitations } from "@/lib/invitations";
import type { CompanyRecord, InvitationRecord } from "@/lib/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: `Quản trị thiệp mời | ${settings.organizer.brand}`,
    robots: { index: false, follow: false },
  };
}

export default async function AdminPage() {
  const authConfigured = isAdminAuthConfigured();
  const dbConfigured = isDatabaseConfigured();
  const authenticated = await isAdminAuthenticated();

  if (!authenticated) {
    return (
      <AdminLoginForm
        authConfigured={authConfigured}
        dbConfigured={dbConfigured}
      />
    );
  }

  let initialCompanies: CompanyRecord[] = [];
  let initialItems: InvitationRecord[] = [];
  let initialError: string | null = null;

  if (!dbConfigured) {
    initialError =
      "Chưa cấu hình biến môi trường DATABASE_URL. Hãy thêm chuỗi kết nối PostgreSQL (Supabase / Neon) vào .env hoặc .env.local rồi khởi động lại server.";
  } else {
    try {
      [initialCompanies, initialItems] = await Promise.all([
        listCompanies(),
        listInvitations(),
      ]);
    } catch (error) {
      console.error("Failed to load admin data:", error);
      initialError =
        "Không thể kết nối cơ sở dữ liệu PostgreSQL. Vui lòng kiểm tra lại DATABASE_URL và thử làm mới trang.";
    }
  }

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "";

  return (
    <AdminDashboard
      initialCompanies={initialCompanies}
      initialItems={initialItems}
      initialError={initialError}
      configuredBaseUrl={baseUrl}
    />
  );
}
