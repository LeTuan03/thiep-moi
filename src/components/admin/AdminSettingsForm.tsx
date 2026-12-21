"use client";

import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CalendarDays,
  ExternalLink,
  FileSignature,
  Image as ImageIcon,
  Loader2,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Type,
  Upload,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import {
  DEFAULT_SITE_SETTINGS,
  MAX_IMAGE_DATA_URL_LENGTH,
  type SiteSettings,
  type SiteSettingsAssetKey,
} from "@/lib/site-settings-types";

interface AdminSettingsFormProps {
  initialSettings: SiteSettings;
  initialUpdatedAt: string | null;
  initialError: string | null;
}

type SettingsTab = "brand" | "header" | "event" | "closing" | "assets";

const TABS: {
  id: SettingsTab;
  label: string;
  description: string;
  icon: typeof Building2;
}[] = [
  {
    id: "brand",
    label: "Thương hiệu & Logo",
    description: "Logo, tên công ty tổ chức, mã số thuế và ảnh chia sẻ link",
    icon: Building2,
  },
  {
    id: "header",
    label: "Tiêu đề & Mặc định",
    description: "Lời chào, chữ thư pháp Thư mời và khách mời mặc định trên trang chủ",
    icon: Type,
  },
  {
    id: "event",
    label: "Sự kiện & Địa điểm",
    description: "Tên sự kiện, thời gian, địa chỉ, Google Maps và mã QR",
    icon: CalendarDays,
  },
  {
    id: "closing",
    label: "Lời kết & Chữ ký",
    description: "Lời chúc, ghi chú đón tiếp, chức danh, người ký và con dấu",
    icon: FileSignature,
  },
  {
    id: "assets",
    label: "Họa tiết trang trí",
    description: "Nơ vàng, dải ruy-băng, vương miện và các hoa văn trên thiệp",
    icon: Sparkles,
  },
];

function formatSavedTime(iso: string | null): string | null {
  if (!iso) return null;
  try {
    return new Intl.DateTimeFormat("vi-VN", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return null;
  }
}

export function AdminSettingsForm({
  initialSettings,
  initialUpdatedAt,
  initialError,
}: AdminSettingsFormProps) {
  const router = useRouter();
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [savedSnapshot, setSavedSnapshot] = useState<string>(() =>
    JSON.stringify(initialSettings)
  );
  const [updatedAt, setUpdatedAt] = useState<string | null>(initialUpdatedAt);
  const [activeTab, setActiveTab] = useState<SettingsTab>("brand");
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [error, setError] = useState<string | null>(initialError);
  const [toast, setToast] = useState<string | null>(null);

  const isDirty = useMemo(
    () => JSON.stringify(settings) !== savedSnapshot,
    [settings, savedSnapshot]
  );

  const isDefault = useMemo(
    () => JSON.stringify(settings) === JSON.stringify(DEFAULT_SITE_SETTINGS),
    [settings]
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const showToast = (msg: string) => setToast(msg);

  const updateSection = <K extends keyof SiteSettings>(
    section: K,
    key: keyof SiteSettings[K],
    value: string
  ) => {
    setSettings((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: value,
      },
    }));
  };

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });

      if (response.status === 401) {
        router.refresh();
        return;
      }

      const data = (await response.json().catch(() => ({}))) as {
        settings?: SiteSettings;
        updatedAt?: string | null;
        error?: string;
      };

      if (!response.ok || !data.settings) {
        setError(data.error || "Không thể lưu cài đặt. Vui lòng thử lại.");
        return;
      }

      setSettings(data.settings);
      setSavedSnapshot(JSON.stringify(data.settings));
      setUpdatedAt(data.updatedAt ?? null);
      router.refresh();
      showToast("Đã lưu cài đặt chung thành công.");
    } catch {
      setError("Lỗi kết nối máy chủ khi lưu cài đặt.");
    } finally {
      setSaving(false);
    }
  };

  const handleResetAll = async () => {
    if (resetting) return;
    setResetting(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/settings", {
        method: "DELETE",
      });

      if (response.status === 401) {
        router.refresh();
        return;
      }

      const data = (await response.json().catch(() => ({}))) as {
        settings?: SiteSettings;
        updatedAt?: string | null;
        error?: string;
      };

      if (!response.ok || !data.settings) {
        setError(
          data.error || "Không thể khôi phục mặc định. Vui lòng thử lại."
        );
        return;
      }

      setSettings(data.settings);
      setSavedSnapshot(JSON.stringify(data.settings));
      setUpdatedAt(data.updatedAt ?? null);
      setConfirmResetOpen(false);
      router.refresh();
      showToast("Đã khôi phục toàn bộ thông tin về mặc định ban đầu.");
    } catch {
      setError("Lỗi kết nối máy chủ khi khôi phục mặc định.");
    } finally {
      setResetting(false);
    }
  };

  const savedLabel = formatSavedTime(updatedAt);
  const currentTabMeta = TABS.find((t) => t.id === activeTab) ?? TABS[0];

  return (
    <div className="min-h-dvh w-full px-3 py-5 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-[1160px] space-y-5">
        {/* Top Header */}
        <header className="paper-texture flex flex-col gap-4 rounded-[10px] border border-gold/60 px-5 py-4 shadow-[0_14px_38px_-18px_rgba(125,87,23,0.28)] lg:flex-row lg:items-center lg:justify-between lg:px-6">
          <div className="flex items-center gap-3.5">
            <Link
              href="/admin"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/50 bg-white/90 text-gold-ink transition hover:border-burgundy hover:text-burgundy"
              title="Quay lại quản lý thiệp mời"
              aria-label="Quay lại quản lý thiệp mời"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-serif text-[21px] leading-tight font-bold text-burgundy sm:text-[23px]">
                  Cài đặt chung
                </h1>
                {isDirty ? (
                  <span className="rounded-full border border-amber-400/70 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                    Chưa lưu thay đổi
                  </span>
                ) : isDefault && !updatedAt ? (
                  <span className="rounded-full border border-gold/45 bg-champagne/25 px-2.5 py-0.5 text-[11px] font-semibold text-gold-dark">
                    Đang dùng mặc định
                  </span>
                ) : null}
              </div>
              <p className="mt-0.5 text-[12px] text-gold-ink/85">
                {savedLabel
                  ? `Cập nhật lần cuối: ${savedLabel} • Mọi thay đổi áp dụng cho toàn bộ thiệp mời`
                  : "Mặc định giữ nguyên toàn bộ thông tin & hình ảnh hiện tại của thiệp mời"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gold/45 bg-white/85 px-3.5 py-2 text-[12.5px] font-medium text-gold-ink transition hover:border-gold hover:text-burgundy"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Xem thiệp</span>
            </Link>
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              disabled={saving || resetting}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gold/45 bg-white/85 px-3.5 py-2 text-[12.5px] font-medium text-gold-ink transition hover:border-red-400 hover:text-red-700 disabled:opacity-60"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Khôi phục mặc định</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || resetting}
              className="inline-flex min-w-[138px] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-champagne bg-gradient-to-b from-[#9e2c39] via-burgundy to-burgundy-dark px-5 py-2 text-[12.5px] font-semibold tracking-[0.04em] text-cream shadow-sm transition hover:brightness-105 disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-champagne" />
                  <span>Đang lưu...</span>
                </>
              ) : (
                <>
                  <Save className="h-3.5 w-3.5 text-champagne" />
                  <span>Lưu cài đặt</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* Error Banner */}
        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-[8px] border border-amber-400/75 bg-amber-50/95 px-4 py-3 text-[13px] leading-relaxed text-amber-950"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <span>{error}</span>
          </div>
        ) : null}

        {/* Main Layout: Sidebar Tabs + Active Section Form */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[260px_1fr]">
          {/* Section Nav */}
          <nav
            aria-label="Danh mục cài đặt"
            className="paper-texture flex flex-row gap-1.5 overflow-x-auto rounded-[10px] border border-gold/55 p-2 shadow-[0_14px_38px_-20px_rgba(125,87,23,0.28)] lg:flex-col lg:self-start"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex shrink-0 cursor-pointer items-center gap-2.5 rounded-[8px] px-3.5 py-2.5 text-left transition lg:w-full ${
                    isActive
                      ? "border border-burgundy/30 bg-burgundy text-cream shadow-sm"
                      : "border border-transparent text-charcoal hover:bg-champagne/20"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? "text-champagne" : "text-gold-dark"
                    }`}
                  />
                  <span className="text-[13px] font-semibold whitespace-nowrap lg:whitespace-normal">
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Form Card */}
          <section className="paper-texture overflow-hidden rounded-[10px] border border-gold/55 shadow-[0_14px_38px_-20px_rgba(125,87,23,0.28)]">
            <div className="border-b border-gold/35 bg-cream/90 px-5 py-4 sm:px-6">
              <h2 className="font-serif text-[20px] font-bold text-burgundy">
                {currentTabMeta.label}
              </h2>
              <p className="mt-0.5 text-[12.5px] text-gold-ink/85">
                {currentTabMeta.description}
              </p>
            </div>

            <div className="space-y-6 p-5 sm:p-6">
              {activeTab === "brand" ? (
                <>
                  <AssetField
                    label="Logo đơn vị tổ chức"
                    hint="Hiển thị ở trên phong bì, đầu thiệp mời, trang quản trị và favicon. Khuyên dùng PNG nền trong suốt."
                    value={settings.assets.logo}
                    defaultValue={DEFAULT_SITE_SETTINGS.assets.logo}
                    assetKey="logo"
                    onChange={(v) => updateSection("assets", "logo", v)}
                    onError={setError}
                    onNotice={showToast}
                  />

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <TextField
                      label="Tên thương hiệu (ngắn) *"
                      value={settings.organizer.brand}
                      defaultValue={DEFAULT_SITE_SETTINGS.organizer.brand}
                      maxLength={120}
                      placeholder="VD: BIOTECH VET"
                      onChange={(v) => updateSection("organizer", "brand", v)}
                    />
                    <TextField
                      label="Mã số thuế"
                      value={settings.organizer.taxCode}
                      defaultValue={DEFAULT_SITE_SETTINGS.organizer.taxCode}
                      maxLength={60}
                      placeholder="VD: 0101654633"
                      onChange={(v) => updateSection("organizer", "taxCode", v)}
                    />
                  </div>

                  <TextField
                    label="Tên pháp lý đầy đủ (hiện ở phần chữ ký)"
                    value={settings.organizer.fullName}
                    defaultValue={DEFAULT_SITE_SETTINGS.organizer.fullName}
                    maxLength={240}
                    placeholder="VD: CÔNG TY CỔ PHẦN CÔNG NGHỆ SINH HỌC THÚ Y"
                    onChange={(v) => updateSection("organizer", "fullName", v)}
                  />

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <TextField
                      label="Tên rút gọn"
                      value={settings.organizer.shortName}
                      defaultValue={DEFAULT_SITE_SETTINGS.organizer.shortName}
                      maxLength={180}
                      onChange={(v) =>
                        updateSection("organizer", "shortName", v)
                      }
                    />
                    <TextField
                      label="Nhãn dưới logo trên phong bì"
                      value={settings.header.envelopeBadge}
                      defaultValue={DEFAULT_SITE_SETTINGS.header.envelopeBadge}
                      maxLength={120}
                      placeholder="VD: Thiệp mời điện tử"
                      onChange={(v) =>
                        updateSection("header", "envelopeBadge", v)
                      }
                    />
                  </div>

                  <AssetField
                    label="Ảnh chia sẻ mạng xã hội (Open Graph)"
                    hint="Khuyên dùng URL công khai (/og-image.png hoặc https://...) kích thước 1200×630px để Zalo/Facebook hiển thị đẹp khi gửi link."
                    value={settings.assets.ogImage}
                    defaultValue={DEFAULT_SITE_SETTINGS.assets.ogImage}
                    assetKey="ogImage"
                    allowUpload={false}
                    onChange={(v) => updateSection("assets", "ogImage", v)}
                    onError={setError}
                    onNotice={showToast}
                  />
                </>
              ) : null}

              {activeTab === "header" ? (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <TextField
                      label="Tiêu đề chính (text)"
                      value={settings.header.title}
                      defaultValue={DEFAULT_SITE_SETTINGS.header.title}
                      maxLength={120}
                      placeholder="VD: THƯ MỜI"
                      onChange={(v) => updateSection("header", "title", v)}
                    />
                    <TextField
                      label="Dòng phụ dưới tiêu đề"
                      value={settings.header.subtitle}
                      defaultValue={DEFAULT_SITE_SETTINGS.header.subtitle}
                      maxLength={120}
                      placeholder="VD: tham dự"
                      onChange={(v) => updateSection("header", "subtitle", v)}
                    />
                    <TextField
                      label="Lời chào mở đầu"
                      value={settings.header.greeting}
                      defaultValue={DEFAULT_SITE_SETTINGS.header.greeting}
                      maxLength={160}
                      placeholder="VD: Trân trọng kính mời"
                      onChange={(v) => updateSection("header", "greeting", v)}
                    />
                  </div>

                  <AssetField
                    label='Ảnh chữ thư pháp "Thư mời"'
                    hint='Nếu bạn đổi Tiêu đề chính sang nội dung khác, hãy tải ảnh mới hoặc bấm "Dùng chữ thay ảnh".'
                    value={settings.assets.thuMoi}
                    defaultValue={DEFAULT_SITE_SETTINGS.assets.thuMoi}
                    assetKey="thuMoi"
                    clearLabel="Dùng chữ thay ảnh"
                    onChange={(v) => updateSection("assets", "thuMoi", v)}
                    onError={setError}
                    onNotice={showToast}
                  />

                  <div className="border-t border-gold/30 pt-5">
                    <h3 className="font-serif text-[17px] font-bold text-burgundy">
                      Khách mời &amp; Lời mời mặc định
                    </h3>
                    <p className="mt-0.5 text-[12.5px] text-gold-ink/85">
                      Hiển thị trên trang chủ (<code className="font-mono">/</code>) và làm nội dung mặc định khi các thiệp riêng để trống lời mời.
                    </p>

                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <TextField
                        label="Xưng hô mặc định"
                        value={settings.defaultRecipient.salutation}
                        defaultValue={
                          DEFAULT_SITE_SETTINGS.defaultRecipient.salutation
                        }
                        maxLength={80}
                        placeholder="VD: Kính mời"
                        onChange={(v) =>
                          updateSection("defaultRecipient", "salutation", v)
                        }
                      />
                      <TextField
                        label="Tiền tố công ty mặc định"
                        value={settings.defaultRecipient.prefixLine}
                        defaultValue={
                          DEFAULT_SITE_SETTINGS.defaultRecipient.prefixLine
                        }
                        maxLength={180}
                        placeholder="VD: CÔNG TY CỔ PHẦN ĐẦU TƯ"
                        onChange={(v) =>
                          updateSection("defaultRecipient", "prefixLine", v)
                        }
                      />
                    </div>

                    <div className="mt-4">
                      <TextField
                        label="Tên khách mời / công ty mặc định"
                        value={settings.defaultRecipient.displayName}
                        defaultValue={
                          DEFAULT_SITE_SETTINGS.defaultRecipient.displayName
                        }
                        maxLength={200}
                        placeholder="VD: BBE VIỆT NAM"
                        onChange={(v) =>
                          updateSection("defaultRecipient", "displayName", v)
                        }
                      />
                    </div>

                    <div className="mt-4">
                      <TextAreaField
                        label="Nội dung lời mời mặc định"
                        value={settings.defaultRecipient.invitationLine}
                        defaultValue={
                          DEFAULT_SITE_SETTINGS.defaultRecipient.invitationLine
                        }
                        maxLength={600}
                        rows={3}
                        onChange={(v) =>
                          updateSection(
                            "defaultRecipient",
                            "invitationLine",
                            v
                          )
                        }
                      />
                    </div>
                  </div>
                </>
              ) : null}

              {activeTab === "event" ? (
                <>
                  <TextField
                    label="Tên sự kiện đầy đủ *"
                    value={settings.event.name}
                    defaultValue={DEFAULT_SITE_SETTINGS.event.name}
                    maxLength={240}
                    placeholder="VD: TIỆC TẤT NIÊN & LỄ TỔNG KẾT NĂM 2026"
                    onChange={(v) => updateSection("event", "name", v)}
                  />

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <TextField
                      label="Tiêu đề sự kiện (hiện trên phong bì & chân trang)"
                      value={settings.event.displayTitle}
                      defaultValue={DEFAULT_SITE_SETTINGS.event.displayTitle}
                      maxLength={200}
                      placeholder="VD: Tiệc tất niên & Lễ tổng kết năm 2026"
                      onChange={(v) =>
                        updateSection("event", "displayTitle", v)
                      }
                    />
                    <TextField
                      label="Nhãn ngắn (trên tấm thiệp trong phong bì)"
                      value={settings.event.shortLabel}
                      defaultValue={DEFAULT_SITE_SETTINGS.event.shortLabel}
                      maxLength={120}
                      placeholder="VD: Tiệc tất niên 2026"
                      onChange={(v) => updateSection("event", "shortLabel", v)}
                    />
                  </div>

                  <AssetField
                    label="Ảnh chữ thư pháp tiêu đề sự kiện"
                    hint='Nếu bạn đổi tên sự kiện, có thể tải ảnh thư pháp mới hoặc bấm "Dùng chữ thay ảnh" để tự động hiện tên sự kiện.'
                    value={settings.assets.eventTitle}
                    defaultValue={DEFAULT_SITE_SETTINGS.assets.eventTitle}
                    assetKey="eventTitle"
                    clearLabel="Dùng chữ thay ảnh"
                    onChange={(v) => updateSection("assets", "eventTitle", v)}
                    onError={setError}
                    onNotice={showToast}
                  />

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                    <TextField
                      label="Giờ tổ chức"
                      value={settings.event.time}
                      defaultValue={DEFAULT_SITE_SETTINGS.event.time}
                      maxLength={80}
                      placeholder="VD: 16h45"
                      onChange={(v) => updateSection("event", "time", v)}
                    />
                    <TextField
                      label="Ngày viết tắt"
                      value={settings.event.shortDate}
                      defaultValue={DEFAULT_SITE_SETTINGS.event.shortDate}
                      maxLength={60}
                      placeholder="VD: 16/01/2027"
                      onChange={(v) => updateSection("event", "shortDate", v)}
                    />
                    <TextField
                      label="Năm"
                      value={settings.event.year}
                      defaultValue={DEFAULT_SITE_SETTINGS.event.year}
                      maxLength={20}
                      placeholder="VD: 2026"
                      onChange={(v) => updateSection("event", "year", v)}
                    />
                    <TextField
                      label="Nhãn địa chỉ"
                      value={settings.location.label}
                      defaultValue={DEFAULT_SITE_SETTINGS.location.label}
                      maxLength={80}
                      placeholder="VD: Địa chỉ"
                      onChange={(v) => updateSection("location", "label", v)}
                    />
                  </div>

                  <TextField
                    label="Ngày tổ chức đầy đủ"
                    value={settings.event.dateText}
                    defaultValue={DEFAULT_SITE_SETTINGS.event.dateText}
                    maxLength={180}
                    placeholder="VD: Thứ 7, ngày 16 tháng 01 năm 2027"
                    onChange={(v) => updateSection("event", "dateText", v)}
                  />

                  <div className="border-t border-gold/30 pt-5">
                    <h3 className="font-serif text-[17px] font-bold text-burgundy">
                      Địa điểm &amp; Mã QR
                    </h3>

                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <TextField
                        label="Tên địa điểm"
                        value={settings.location.venueName}
                        defaultValue={DEFAULT_SITE_SETTINGS.location.venueName}
                        maxLength={200}
                        placeholder="VD: TRỐNG ĐỒNG PALACE"
                        onChange={(v) =>
                          updateSection("location", "venueName", v)
                        }
                      />
                      <TextField
                        label="Nhãn trên mã QR"
                        value={settings.location.qrLabel}
                        defaultValue={DEFAULT_SITE_SETTINGS.location.qrLabel}
                        maxLength={80}
                        placeholder="VD: VỊ TRÍ SỰ KIỆN"
                        onChange={(v) =>
                          updateSection("location", "qrLabel", v)
                        }
                      />
                    </div>

                    <div className="mt-4">
                      <TextAreaField
                        label="Địa chỉ chi tiết"
                        value={settings.location.address}
                        defaultValue={DEFAULT_SITE_SETTINGS.location.address}
                        maxLength={400}
                        rows={2}
                        onChange={(v) =>
                          updateSection("location", "address", v)
                        }
                      />
                    </div>

                    <div className="mt-4 space-y-4">
                      <TextField
                        label="Link chỉ đường Google Maps"
                        value={settings.location.googleMapsUrl}
                        defaultValue={
                          DEFAULT_SITE_SETTINGS.location.googleMapsUrl
                        }
                        maxLength={1000}
                        placeholder="https://www.google.com/maps/..."
                        onChange={(v) =>
                          updateSection("location", "googleMapsUrl", v)
                        }
                      />
                      <TextField
                        label="Link khi nhấn vào mã QR"
                        value={settings.location.qrUrl}
                        defaultValue={DEFAULT_SITE_SETTINGS.location.qrUrl}
                        maxLength={1000}
                        placeholder="https://..."
                        onChange={(v) => updateSection("location", "qrUrl", v)}
                      />
                    </div>

                    <div className="mt-5">
                      <AssetField
                        label="Ảnh mã QR vị trí sự kiện"
                        hint="Có thể tải lên mã QR mới hoặc để trống để ẩn khối QR."
                        value={settings.assets.qrCode}
                        defaultValue={DEFAULT_SITE_SETTINGS.assets.qrCode}
                        assetKey="qrCode"
                        clearLabel="Ẩn mã QR"
                        previewClassName="h-24 w-24"
                        onChange={(v) => updateSection("assets", "qrCode", v)}
                        onError={setError}
                        onNotice={showToast}
                      />
                    </div>
                  </div>
                </>
              ) : null}

              {activeTab === "closing" ? (
                <>
                  <TextField
                    label="Lời chúc / câu kết"
                    value={settings.closing.wishes}
                    defaultValue={DEFAULT_SITE_SETTINGS.closing.wishes}
                    maxLength={240}
                    placeholder="VD: Rất hân hạnh được đón tiếp!"
                    onChange={(v) => updateSection("closing", "wishes", v)}
                  />

                  <TextAreaField
                    label="Ghi chú dưới lời chúc"
                    value={settings.closing.note}
                    defaultValue={DEFAULT_SITE_SETTINGS.closing.note}
                    maxLength={300}
                    rows={2}
                    placeholder="VD: Hân hạnh được chào đón Quý Đối tác tại sự kiện."
                    onChange={(v) => updateSection("closing", "note", v)}
                  />

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <TextField
                      label="Chức danh người ký"
                      value={settings.closing.role}
                      defaultValue={DEFAULT_SITE_SETTINGS.closing.role}
                      maxLength={120}
                      placeholder="VD: TỔNG GIÁM ĐỐC"
                      onChange={(v) => updateSection("closing", "role", v)}
                    />
                    <TextField
                      label="Họ tên người ký"
                      value={settings.closing.signatory}
                      defaultValue={DEFAULT_SITE_SETTINGS.closing.signatory}
                      maxLength={160}
                      placeholder="VD: TRẦN VĂN TOÁN"
                      onChange={(v) => updateSection("closing", "signatory", v)}
                    />
                  </div>

                  <AssetField
                    label="Ảnh con dấu & chữ ký"
                    hint="Khuyên dùng PNG nền trắng/trong suốt (hệ thống tự hòa trộn multiply để nhìn như đóng dấu trực tiếp lên giấy)."
                    value={settings.assets.stampSignature}
                    defaultValue={DEFAULT_SITE_SETTINGS.assets.stampSignature}
                    assetKey="stampSignature"
                    clearLabel="Ẩn ảnh chữ ký"
                    onChange={(v) =>
                      updateSection("assets", "stampSignature", v)
                    }
                    onError={setError}
                    onNotice={showToast}
                  />
                </>
              ) : null}

              {activeTab === "assets" ? (
                <div className="space-y-5">
                  <AssetField
                    label="Nơ vàng mở thiệp"
                    hint="Hiện ở giữa phong bì và dưới logo trong thiệp mời."
                    value={settings.assets.bow}
                    defaultValue={DEFAULT_SITE_SETTINGS.assets.bow}
                    assetKey="bow"
                    clearLabel="Ẩn họa tiết"
                    onChange={(v) => updateSection("assets", "bow", v)}
                    onError={setError}
                    onNotice={showToast}
                  />
                  <AssetField
                    label="Dải ruy-băng vàng"
                    hint="Hiện ngang phong bì và viền trên/dưới thiệp mời."
                    value={settings.assets.ribbon}
                    defaultValue={DEFAULT_SITE_SETTINGS.assets.ribbon}
                    assetKey="ribbon"
                    clearLabel="Dùng viền mặc định"
                    onChange={(v) => updateSection("assets", "ribbon", v)}
                    onError={setError}
                    onNotice={showToast}
                  />
                  <AssetField
                    label="Họa tiết vương miện địa điểm"
                    hint="Hiện phía trên tên địa điểm tổ chức."
                    value={settings.assets.crown}
                    defaultValue={DEFAULT_SITE_SETTINGS.assets.crown}
                    assetKey="crown"
                    clearLabel="Ẩn họa tiết"
                    onChange={(v) => updateSection("assets", "crown", v)}
                    onError={setError}
                    onNotice={showToast}
                  />
                  <AssetField
                    label="Họa tiết ngăn cách phần chữ ký"
                    hint="Hiện giữa khối địa điểm và lời kết / chữ ký."
                    value={settings.assets.divider}
                    defaultValue={DEFAULT_SITE_SETTINGS.assets.divider}
                    assetKey="divider"
                    clearLabel="Dùng đường kẻ đơn"
                    onChange={(v) => updateSection("assets", "divider", v)}
                    onError={setError}
                    onNotice={showToast}
                  />
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <AssetField
                      label="Hoa văn bên trái dòng phụ"
                      value={settings.assets.swirlLeft}
                      defaultValue={DEFAULT_SITE_SETTINGS.assets.swirlLeft}
                      assetKey="swirlLeft"
                      clearLabel="Ẩn"
                      onChange={(v) => updateSection("assets", "swirlLeft", v)}
                      onError={setError}
                      onNotice={showToast}
                    />
                    <AssetField
                      label="Hoa văn bên phải dòng phụ"
                      value={settings.assets.swirlRight}
                      defaultValue={DEFAULT_SITE_SETTINGS.assets.swirlRight}
                      assetKey="swirlRight"
                      clearLabel="Ẩn"
                      onChange={(v) => updateSection("assets", "swirlRight", v)}
                      onError={setError}
                      onNotice={showToast}
                    />
                  </div>
                </div>
              ) : null}
            </div>

            {/* Bottom Save Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gold/35 bg-cream/80 px-5 py-3.5 sm:px-6">
              <p className="text-[12px] text-gold-ink/85">
                {isDirty
                  ? "Bạn có thay đổi chưa lưu. Nhớ bấm \"Lưu cài đặt\" để áp dụng lên thiệp."
                  : "Mọi cài đặt đã được đồng bộ với thiệp mời."}
              </p>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving || resetting}
                className="inline-flex min-w-[138px] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-champagne bg-gradient-to-b from-[#9e2c39] via-burgundy to-burgundy-dark px-5 py-2 text-[12.5px] font-semibold tracking-[0.04em] text-cream shadow-sm transition hover:brightness-105 disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-champagne" />
                    <span>Đang lưu...</span>
                  </>
                ) : (
                  <>
                    <Save className="h-3.5 w-3.5 text-champagne" />
                    <span>Lưu cài đặt</span>
                  </>
                )}
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Confirm Reset All Modal */}
      {confirmResetOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2c2418]/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setConfirmResetOpen(false)}
        >
          <div
            className="paper-texture w-full max-w-[420px] rounded-[10px] border-2 border-gold/75 p-6 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-amber-300 bg-amber-50 text-amber-700">
              <RotateCcw className="h-5 w-5" />
            </div>
            <h2 className="mt-3.5 font-serif text-[20px] font-bold text-burgundy">
              Khôi phục mặc định?
            </h2>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-gold-ink">
              Toàn bộ logo, thông tin sự kiện, địa điểm, lời kết và họa tiết sẽ
              được đưa về đúng thông tin mặc định ban đầu của thiệp.
            </p>
            <div className="mt-5 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                disabled={resetting}
                className="cursor-pointer rounded-full border border-gold/50 bg-white px-5 py-2 text-[13px] font-semibold text-gold-ink hover:bg-cream"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleResetAll}
                disabled={resetting}
                className="cursor-pointer rounded-full border border-burgundy bg-burgundy px-5 py-2 text-[13px] font-semibold text-cream transition hover:brightness-105 disabled:opacity-60"
              >
                {resetting ? "Đang khôi phục..." : "Khôi phục"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Toast */}
      {toast ? (
        <div
          role="status"
          className="fixed right-4 bottom-4 z-50 rounded-full border border-champagne bg-burgundy-dark px-4 py-2.5 text-[13px] font-medium text-cream shadow-[0_12px_28px_-8px_rgba(44,36,24,0.5)]"
        >
          {toast}
        </div>
      ) : null}
    </div>
  );
}

function TextField({
  label,
  value,
  defaultValue,
  maxLength,
  placeholder,
  onChange,
}: {
  label: string;
  value: string;
  defaultValue: string;
  maxLength: number;
  placeholder?: string;
  onChange: (value: string) => void;
}) {
  const modified = value !== defaultValue;

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label className="text-[12px] font-semibold tracking-[0.05em] text-gold-dark uppercase">
          {label}
        </label>
        {modified ? (
          <button
            type="button"
            onClick={() => onChange(defaultValue)}
            className="cursor-pointer text-[11px] font-medium text-burgundy hover:underline"
          >
            Mặc định
          </button>
        ) : null}
      </div>
      <input
        type="text"
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-[6px] border border-gold/50 bg-white/95 px-3.5 py-2 text-[14px] text-charcoal outline-none transition focus:border-burgundy focus:ring-2 focus:ring-burgundy/15"
      />
    </div>
  );
}

function TextAreaField({
  label,
  value,
  defaultValue,
  maxLength,
  rows = 3,
  placeholder,
  onChange,
}: {
  label: string;
  value: string;
  defaultValue: string;
  maxLength: number;
  rows?: number;
  placeholder?: string;
  onChange: (value: string) => void;
}) {
  const modified = value !== defaultValue;

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label className="text-[12px] font-semibold tracking-[0.05em] text-gold-dark uppercase">
          {label}
        </label>
        {modified ? (
          <button
            type="button"
            onClick={() => onChange(defaultValue)}
            className="cursor-pointer text-[11px] font-medium text-burgundy hover:underline"
          >
            Mặc định
          </button>
        ) : null}
      </div>
      <textarea
        rows={rows}
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full resize-y rounded-[6px] border border-gold/50 bg-white/95 px-3.5 py-2 text-[13.5px] leading-relaxed text-charcoal outline-none transition focus:border-burgundy focus:ring-2 focus:ring-burgundy/15"
      />
    </div>
  );
}

function AssetField({
  label,
  hint,
  value,
  defaultValue,
  assetKey,
  allowUpload = true,
  clearLabel,
  previewClassName = "h-20 w-full max-w-[220px]",
  onChange,
  onError,
  onNotice,
}: {
  label: string;
  hint?: string;
  value: string;
  defaultValue: string;
  assetKey: SiteSettingsAssetKey;
  allowUpload?: boolean;
  clearLabel?: string;
  previewClassName?: string;
  onChange: (value: string) => void;
  onError: (msg: string | null) => void;
  onNotice: (msg: string) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const modified = value !== defaultValue;
  const isDataUrl = value.startsWith("data:image/");

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      onError("Vui lòng chọn tệp hình ảnh (PNG, JPG, WebP, SVG hoặc GIF).");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      onError("Ảnh tải lên vượt quá 2MB. Vui lòng chọn ảnh nhẹ hơn hoặc nhập URL.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (!result || result.length > MAX_IMAGE_DATA_URL_LENGTH) {
        onError("Không thể đọc ảnh hoặc dung lượng sau mã hóa quá lớn (~2MB).");
        return;
      }
      onError(null);
      onChange(result);
      onNotice(`Đã tải ảnh cho "${label}". Nhớ bấm "Lưu cài đặt".`);
    };
    reader.onerror = () => {
      onError("Không thể đọc tệp ảnh vừa chọn.");
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="rounded-[8px] border border-gold/40 bg-cream/60 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <label
            htmlFor={`asset-input-${assetKey}`}
            className="text-[12px] font-semibold tracking-[0.05em] text-gold-dark uppercase"
          >
            {label}
          </label>
          {hint ? (
            <p className="mt-0.5 text-[12px] text-gold-ink/80">{hint}</p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {clearLabel && value ? (
            <button
              type="button"
              onClick={() => onChange("")}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-gold/45 bg-white px-2.5 py-1 text-[11px] font-medium text-gold-ink transition hover:border-red-400 hover:text-red-700"
            >
              <Trash2 className="h-3 w-3" />
              <span>{clearLabel}</span>
            </button>
          ) : null}
          {modified ? (
            <button
              type="button"
              onClick={() => onChange(defaultValue)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-gold/45 bg-white px-2.5 py-1 text-[11px] font-medium text-burgundy transition hover:border-burgundy"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Mặc định</span>
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* Preview box */}
        <div
          className={`flex shrink-0 items-center justify-center overflow-hidden rounded-[6px] border border-dashed border-gold/55 bg-white/90 p-2 ${previewClassName}`}
        >
          {value ? (
            <img
              src={value}
              alt={label}
              className="max-h-full max-w-full object-contain"
            />
          ) : (
            <span className="flex items-center gap-1.5 text-[11.5px] text-gold-ink/60">
              <ImageIcon className="h-4 w-4" />
              <span>Trống</span>
            </span>
          )}
        </div>

        {/* Input & Upload */}
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id={`asset-input-${assetKey}`}
              type="text"
              value={isDataUrl ? "" : value}
              placeholder={
                isDataUrl
                  ? "Đang dùng ảnh đã tải lên từ máy (nhập URL mới nếu muốn thay)"
                  : "VD: /assets/biotech-vet-logo.png hoặc https://..."
              }
              onChange={(e) => onChange(e.target.value)}
              className="min-w-0 flex-1 rounded-[6px] border border-gold/50 bg-white/95 px-3 py-2 font-mono text-[12.5px] text-charcoal outline-none transition focus:border-burgundy focus:ring-2 focus:ring-burgundy/15"
            />
            {allowUpload ? (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[6px] border border-gold/55 bg-white px-3.5 py-2 text-[12.5px] font-semibold text-gold-dark transition hover:border-burgundy hover:text-burgundy"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Tải ảnh lên</span>
                </button>
              </>
            ) : null}
          </div>
          {isDataUrl ? (
            <p className="text-[11px] font-medium text-emerald-800">
              Đã chọn ảnh từ máy ({Math.round(value.length / 1024)} KB dữ liệu)
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
