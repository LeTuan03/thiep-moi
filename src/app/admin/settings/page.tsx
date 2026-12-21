import type { Metadata } from "next";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { AdminSettingsForm } from "@/components/admin/AdminSettingsForm";
import { isAdminAuthConfigured, isAdminAuthenticated } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db";
import {
  getSiteSettings,
  getSiteSettingsForAdmin,
} from "@/lib/site-settings";
import {
  DEFAULT_SITE_SETTINGS,
  type SiteSettings,
} from "@/lib/site-settings-types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: `Cài đặt chung | ${settings.organizer.brand}`,
    robots: { index: false, follow: false },
  };
}

export default async function AdminSettingsPage() {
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

  let initialSettings: SiteSettings = DEFAULT_SITE_SETTINGS;
  let initialUpdatedAt: string | null = null;
  let initialError: string | null = null;

  if (!dbConfigured) {
    initialError =
      "Chưa cấu hình biến môi trường DATABASE_URL. Hãy thêm chuỗi kết nối PostgreSQL rồi khởi động lại server.";
  } else {
    try {
      const result = await getSiteSettingsForAdmin();
      initialSettings = result.settings;
      initialUpdatedAt = result.updatedAt;
    } catch (error) {
      console.error("Failed to load site settings for admin:", error);
      initialError =
        "Không thể tải cài đặt từ PostgreSQL. Đang hiển thị thông tin mặc định.";
    }
  }

  return (
    <AdminSettingsForm
      initialSettings={initialSettings}
      initialUpdatedAt={initialUpdatedAt}
      initialError={initialError}
    />
  );
}
