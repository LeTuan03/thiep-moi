"use client";

import { AlertTriangle, Eye, EyeOff, Lock, LogIn } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useSiteSettings } from "@/components/SiteSettingsProvider";

interface AdminLoginFormProps {
  authConfigured: boolean;
  dbConfigured: boolean;
}

export function AdminLoginForm({
  authConfigured,
  dbConfigured,
}: AdminLoginFormProps) {
  const router = useRouter();
  const settings = useSiteSettings();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!authConfigured || submitting) return;

    setError(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };

      if (!response.ok) {
        setError(data.error || "Đăng nhập thất bại. Vui lòng thử lại.");
        return;
      }

      router.refresh();
    } catch {
      setError("Không thể kết nối tới máy chủ. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-dvh w-full items-center justify-center px-4 py-10">
      <div className="paper-texture relative w-full max-w-[440px] rounded-[8px] border-2 border-gold/75 p-7 shadow-[0_26px_70px_-20px_rgba(125,87,23,0.3)] sm:p-9">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[6px] rounded-[4px] border border-champagne/75"
        />

        <div className="relative flex flex-col items-center text-center">
          {settings.assets.logo ? (
            <img
              src={settings.assets.logo}
              alt={settings.organizer.brand}
              className="h-11 w-auto object-contain"
            />
          ) : (
            <p className="font-serif text-[22px] font-bold text-burgundy">
              {settings.organizer.brand}
            </p>
          )}

          <div className="mt-5 flex h-12 w-12 items-center justify-center rounded-full border border-gold/50 bg-cream text-burgundy shadow-sm">
            <Lock className="h-5 w-5" />
          </div>

          <h1 className="mt-4 font-serif text-[25px] font-bold text-burgundy">
            Quản trị thiệp mời
          </h1>
          <p className="mt-1.5 text-[13px] leading-relaxed text-gold-ink/90">
            Đăng nhập để tạo và quản lý link thiệp mời riêng cho từng cá nhân
            hoặc công ty.
          </p>
        </div>

        {!authConfigured || !dbConfigured ? (
          <div className="relative mt-5 space-y-2 rounded-[6px] border border-amber-400/70 bg-amber-50/90 p-3.5 text-left text-[12.5px] leading-relaxed text-amber-950">
            <div className="flex items-center gap-2 font-semibold">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
              <span>Cần hoàn tất cấu hình biến môi trường</span>
            </div>
            <ul className="list-disc space-y-1 pl-5">
              {!authConfigured ? (
                <li>
                  Thiếu <code className="font-mono font-semibold">ADMIN_PASSWORD</code>{" "}
                  trong <code className="font-mono">.env.local</code> hoặc trên Vercel.
                </li>
              ) : null}
              {!dbConfigured ? (
                <li>
                  Thiếu <code className="font-mono font-semibold">DATABASE_URL</code>{" "}
                  (PostgreSQL từ Supabase hoặc Neon).
                </li>
              ) : null}
            </ul>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="relative mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-[12px] font-semibold tracking-[0.06em] text-gold-dark uppercase"
            >
              Mật khẩu quản trị
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu admin..."
                autoComplete="current-password"
                required
                disabled={!authConfigured || submitting}
                className="w-full rounded-[6px] border border-gold/55 bg-white/95 px-3.5 py-2.5 pr-10 text-[14px] text-charcoal shadow-inner outline-none transition focus:border-burgundy focus:ring-2 focus:ring-burgundy/15 disabled:opacity-60"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center text-gold-ink/70 transition hover:text-burgundy"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-[6px] border border-red-300 bg-red-50 px-3 py-2 text-[13px] font-medium text-red-800"
            >
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={!authConfigured || submitting || !password}
            className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-champagne bg-gradient-to-b from-[#9e2c39] via-burgundy to-burgundy-dark px-5 py-2.5 text-[14px] font-semibold tracking-[0.1em] text-cream uppercase shadow-[0_12px_24px_-8px_rgba(143,38,50,0.48)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogIn className="h-4 w-4 text-champagne" />
            <span>{submitting ? "Đang đăng nhập..." : "Đăng nhập"}</span>
          </button>
        </form>
      </div>
    </main>
  );
}
