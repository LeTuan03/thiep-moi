"use client";

import { Building2, Loader2, Plus, User, X } from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { RecipientNameplate } from "@/components/RecipientNameplate";
import { useSiteSettings } from "@/components/SiteSettingsProvider";
import {
  formatCompanyFullName,
  getRecipientDisplayParts,
  slugifyVietnamese,
} from "@/lib/invitation-helpers";
import type {
  CompanyRecord,
  InvitationRecord,
  RecipientType,
} from "@/lib/types";

interface InvitationFormModalProps {
  open: boolean;
  editing: InvitationRecord | null;
  companies: CompanyRecord[];
  defaultCompanyId: string | null;
  defaultType: RecipientType;
  origin: string;
  onClose: () => void;
  onSaved: (record: InvitationRecord, isEdit: boolean) => void;
  onRequestNewCompany: () => void;
}

const INDIVIDUAL_PREFIXES = ["Ông", "Bà", "Anh", "Chị", "Ông / Bà"];
const COMPANY_PREFIXES = [
  "CÔNG TY CỔ PHẦN",
  "CÔNG TY CỔ PHẦN ĐẦU TƯ",
  "CÔNG TY TNHH",
  "BAN LÃNH ĐẠO",
];

export function InvitationFormModal({
  open,
  editing,
  companies,
  defaultCompanyId,
  defaultType,
  origin,
  onClose,
  onSaved,
  onRequestNewCompany,
}: InvitationFormModalProps) {
  const settings = useSiteSettings();
  const [companyId, setCompanyId] = useState<string>("");
  const [recipientType, setRecipientType] =
    useState<RecipientType>("individual");
  const [salutation, setSalutation] = useState("Kính mời");
  const [prefixLine, setPrefixLine] = useState("Anh");
  const [displayName, setDisplayName] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [invitationLine, setInvitationLine] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedCompany = useMemo(
    () => companies.find((c) => c.id === companyId) ?? null,
    [companies, companyId]
  );

  const buildAutoSlug = (
    name: string,
    type: RecipientType,
    company: CompanyRecord | null
  ) => {
    const base = slugifyVietnamese(name);
    if (!base) return "";
    if (type === "individual" && company?.slug) {
      return `${base}-${company.slug}`.slice(0, 100);
    }
    return base;
  };

  useEffect(() => {
    if (!open) return;

    if (editing) {
      setCompanyId(editing.companyId ?? "");
      setRecipientType(editing.recipientType);
      setSalutation(editing.salutation || "Kính mời");
      setPrefixLine(editing.prefixLine);
      setDisplayName(editing.displayName);
      setSubtitle(editing.subtitle);
      setSlug(editing.slug);
      setSlugTouched(true);
      setInvitationLine(editing.invitationLine);
      setIsActive(editing.isActive);
    } else {
      const initialCompany = defaultCompanyId
        ? companies.find((c) => c.id === defaultCompanyId) ?? null
        : null;
      setCompanyId(initialCompany?.id ?? "");
      setRecipientType(defaultType);
      setSalutation("Kính mời");

      if (defaultType === "company") {
        setPrefixLine(initialCompany?.prefixLine || "CÔNG TY CỔ PHẦN");
        setDisplayName(initialCompany?.name || "");
        setSlug(initialCompany?.slug || "");
        setSlugTouched(false);
      } else {
        setPrefixLine("Anh");
        setDisplayName("");
        setSlug("");
        setSlugTouched(false);
      }

      setSubtitle("");
      setInvitationLine("");
      setIsActive(true);
    }
    setError(null);
  }, [open, editing, defaultCompanyId, defaultType, companies]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleCompanyChange = (nextId: string) => {
    setCompanyId(nextId);
    const nextCompany = companies.find((c) => c.id === nextId) ?? null;

    if (!editing && recipientType === "company" && nextCompany) {
      setPrefixLine(nextCompany.prefixLine);
      setDisplayName(nextCompany.name);
      if (!slugTouched) {
        setSlug(nextCompany.slug);
      }
      return;
    }

    if (!editing && !slugTouched && displayName.trim()) {
      setSlug(buildAutoSlug(displayName, recipientType, nextCompany));
    }
  };

  const handleTypeChange = (nextType: RecipientType) => {
    setRecipientType(nextType);
    if (!editing) {
      if (nextType === "company" && selectedCompany) {
        setPrefixLine(selectedCompany.prefixLine);
        setDisplayName(selectedCompany.name);
        if (!slugTouched) {
          setSlug(selectedCompany.slug);
        }
      } else if (nextType === "individual") {
        if (
          COMPANY_PREFIXES.includes(prefixLine) ||
          (selectedCompany && prefixLine === selectedCompany.prefixLine)
        ) {
          setPrefixLine("Anh");
        }
        if (selectedCompany && displayName === selectedCompany.name) {
          setDisplayName("");
          setSlug("");
        } else if (!slugTouched && displayName.trim()) {
          setSlug(buildAutoSlug(displayName, nextType, selectedCompany));
        }
      } else if (
        nextType === "company" &&
        INDIVIDUAL_PREFIXES.includes(prefixLine)
      ) {
        setPrefixLine("CÔNG TY CỔ PHẦN");
      }
    }
  };

  const handleDisplayNameChange = (value: string) => {
    setDisplayName(value);
    if (!slugTouched) {
      setSlug(buildAutoSlug(value, recipientType, selectedCompany));
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const finalSlug = slugifyVietnamese(
      slug || buildAutoSlug(displayName, recipientType, selectedCompany)
    );
    if (!displayName.trim()) {
      setError(
        recipientType === "company"
          ? "Vui lòng nhập tên công ty."
          : "Vui lòng nhập họ tên cá nhân."
      );
      return;
    }

    if (finalSlug.length < 2) {
      setError("Đường dẫn (slug) cần tối thiểu 2 ký tự chữ hoặc số.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const endpoint = editing
        ? `/api/admin/invitations/${editing.id}`
        : "/api/admin/invitations";
      const response = await fetch(endpoint, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyId: companyId || null,
          recipientType,
          salutation: salutation.trim() || "Kính mời",
          prefixLine: prefixLine.trim(),
          displayName: displayName.trim(),
          subtitle: subtitle.trim(),
          slug: finalSlug,
          invitationLine: invitationLine.trim(),
          isActive,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        item?: InvitationRecord;
        error?: string;
      };

      if (!response.ok || !data.item) {
        setError(data.error || "Không thể lưu thiệp mời. Vui lòng thử lại.");
        return;
      }

      onSaved(data.item, Boolean(editing));
      onClose();
    } catch {
      setError("Lỗi kết nối máy chủ. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  };

  const previewSlug =
    slugifyVietnamese(
      slug || buildAutoSlug(displayName, recipientType, selectedCompany)
    ) || "ten-khach-moi";
  const presets =
    recipientType === "company" ? COMPANY_PREFIXES : INDIVIDUAL_PREFIXES;
  const previewParts = getRecipientDisplayParts({
    recipientType,
    salutation,
    prefixLine,
    displayName:
      displayName.trim() ||
      (recipientType === "company" ? "TÊN CÔNG TY" : "Lê Văn Tuấn"),
    subtitle,
    companyPrefixLine:
      recipientType === "individual" ? selectedCompany?.prefixLine ?? "" : "",
    companyName:
      recipientType === "individual" ? selectedCompany?.name ?? "" : "",
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2c2418]/45 p-3 backdrop-blur-[2px] sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invitation-modal-title"
      onClick={onClose}
    >
      <div
        className="paper-texture relative flex max-h-[92dvh] w-full max-w-[1200px] flex-col overflow-hidden rounded-[10px] border-2 border-gold/80 shadow-[0_30px_80px_-20px_rgba(44,36,24,0.45)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-gold/35 bg-cream/90 px-5 py-4 sm:px-6">
          <div>
            <h2
              id="invitation-modal-title"
              className="font-serif text-[21px] font-bold text-burgundy sm:text-[23px]"
            >
              {editing ? "Chỉnh sửa thiệp mời" : "Tạo link thiệp mời mới"}
            </h2>
            <p className="mt-0.5 text-[12.5px] text-gold-ink/85">
              Chọn công ty rồi tạo link cho công ty đó hoặc từng cá nhân bên trong.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-gold/40 bg-white/80 text-gold-ink transition hover:border-burgundy hover:text-burgundy"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Body */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col overflow-y-auto px-5 py-5 sm:px-6"
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            {/* Form Fields */}
            <div className="space-y-4">
              {/* Step 1: Select Company */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="inv-company"
                    className="text-[12px] font-semibold tracking-[0.06em] text-gold-dark uppercase"
                  >
                    1. Chọn công ty
                  </label>
                  <button
                    type="button"
                    onClick={onRequestNewCompany}
                    className="inline-flex cursor-pointer items-center gap-1 text-[11.5px] font-semibold text-burgundy hover:underline"
                  >
                    <Plus className="h-3 w-3" />
                    Thêm công ty mới
                  </button>
                </div>
                <select
                  id="inv-company"
                  value={companyId}
                  onChange={(e) => handleCompanyChange(e.target.value)}
                  className="w-full cursor-pointer rounded-[6px] border border-gold/50 bg-white/95 px-3.5 py-2.5 text-[14px] text-charcoal outline-none transition focus:border-burgundy focus:ring-2 focus:ring-burgundy/15"
                >
                  <option value="">
                    — Không thuộc công ty (khách lẻ) —
                  </option>
                  {companies.map((company) => (
                    <option key={company.id} value={company.id}>
                      {formatCompanyFullName(company)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Step 2: Recipient type */}
              <div>
                <span className="mb-1.5 block text-[12px] font-semibold tracking-[0.06em] text-gold-dark uppercase">
                  2. Gửi cho ai?
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleTypeChange("individual")}
                    className={`flex cursor-pointer items-center justify-center gap-2 rounded-[6px] border px-3 py-2.5 text-[13.5px] font-semibold transition ${
                      recipientType === "individual"
                        ? "border-burgundy bg-burgundy text-cream shadow-sm"
                        : "border-gold/45 bg-white/85 text-gold-ink hover:border-gold"
                    }`}
                  >
                    <User className="h-4 w-4" />
                    <span>Cá nhân</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTypeChange("company")}
                    className={`flex cursor-pointer items-center justify-center gap-2 rounded-[6px] border px-3 py-2.5 text-[13.5px] font-semibold transition ${
                      recipientType === "company"
                        ? "border-burgundy bg-burgundy text-cream shadow-sm"
                        : "border-gold/45 bg-white/85 text-gold-ink hover:border-gold"
                    }`}
                  >
                    <Building2 className="h-4 w-4" />
                    <span>Cả công ty</span>
                  </button>
                </div>
              </div>

              {/* Prefix line + quick presets */}
              <div>
                <label
                  htmlFor="inv-prefix"
                  className="mb-1.5 block text-[12px] font-semibold tracking-[0.06em] text-gold-dark uppercase"
                >
                  {recipientType === "company"
                    ? "Dòng trên (tiền tố công ty, tùy chọn)"
                    : "Danh xưng / dòng trên (tùy chọn)"}
                </label>
                <input
                  id="inv-prefix"
                  type="text"
                  value={prefixLine}
                  onChange={(e) => setPrefixLine(e.target.value)}
                  maxLength={180}
                  placeholder={
                    recipientType === "company"
                      ? "VD: CÔNG TY CỔ PHẦN ĐẦU TƯ"
                      : "VD: Ông, Bà, Anh, Chị..."
                  }
                  className="w-full rounded-[6px] border border-gold/50 bg-white/95 px-3.5 py-2 text-[14px] text-charcoal outline-none transition focus:border-burgundy focus:ring-2 focus:ring-burgundy/15"
                />
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {presets.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setPrefixLine(preset)}
                      className="cursor-pointer rounded-full border border-gold/35 bg-cream px-2.5 py-0.5 text-[11px] font-medium text-gold-dark transition hover:border-gold hover:bg-champagne/25"
                    >
                      {preset}
                    </button>
                  ))}
                  {prefixLine ? (
                    <button
                      type="button"
                      onClick={() => setPrefixLine("")}
                      className="cursor-pointer rounded-full border border-transparent px-2 py-0.5 text-[11px] text-gold-ink/70 hover:text-burgundy"
                    >
                      Xóa
                    </button>
                  ) : null}
                </div>
              </div>

              {/* Main Display Name */}
              <div>
                <label
                  htmlFor="inv-display-name"
                  className="mb-1.5 block text-[12px] font-semibold tracking-[0.06em] text-gold-dark uppercase"
                >
                  {recipientType === "company"
                    ? "Tên công ty chính *"
                    : "Họ và tên cá nhân *"}
                </label>
                <input
                  id="inv-display-name"
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => handleDisplayNameChange(e.target.value)}
                  maxLength={200}
                  placeholder={
                    recipientType === "company"
                      ? "VD: BBE VIỆT NAM"
                      : "VD: NGUYỄN VĂN A"
                  }
                  className="w-full rounded-[6px] border border-gold/50 bg-white/95 px-3.5 py-2 text-[14px] text-charcoal outline-none transition focus:border-burgundy focus:ring-2 focus:ring-burgundy/15"
                />
              </div>

              {/* Optional subtitle */}
              <div>
                <label
                  htmlFor="inv-subtitle"
                  className="mb-1.5 block text-[12px] font-semibold tracking-[0.06em] text-gold-dark uppercase"
                >
                  {recipientType === "company"
                    ? "Dòng phụ (phòng ban / chi nhánh, tùy chọn)"
                    : "Chức vụ (tùy chọn — tên công ty tự hiện bên dưới)"}
                </label>
                <input
                  id="inv-subtitle"
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  maxLength={200}
                  placeholder={
                    recipientType === "company"
                      ? "VD: Chi nhánh Miền Bắc"
                      : "VD: Giám đốc / Trưởng phòng Kinh doanh"
                  }
                  className="w-full rounded-[6px] border border-gold/50 bg-white/95 px-3.5 py-2 text-[14px] text-charcoal outline-none transition focus:border-burgundy focus:ring-2 focus:ring-burgundy/15"
                />
              </div>

              {/* Slug + Salutation */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1.3fr_0.7fr]">
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="inv-slug"
                      className="text-[12px] font-semibold tracking-[0.06em] text-gold-dark uppercase"
                    >
                      Đường dẫn riêng (slug) *
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setSlug(
                          buildAutoSlug(
                            displayName,
                            recipientType,
                            selectedCompany
                          )
                        );
                        setSlugTouched(false);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-burgundy hover:underline"
                    >
                      Tự tạo
                    </button>
                  </div>
                  <input
                    id="inv-slug"
                    type="text"
                    value={slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setSlug(e.target.value.toLowerCase());
                    }}
                    onBlur={() =>
                      setSlug(
                        slugifyVietnamese(
                          slug ||
                            buildAutoSlug(
                              displayName,
                              recipientType,
                              selectedCompany
                            )
                        )
                      )
                    }
                    maxLength={120}
                    placeholder={
                      recipientType === "individual" && selectedCompany
                        ? `vd: nguyen-van-a-${selectedCompany.slug}`
                        : "vd: bbe-viet-nam"
                    }
                    className="w-full rounded-[6px] border border-gold/50 bg-white/95 px-3.5 py-2 font-mono text-[13px] text-charcoal outline-none transition focus:border-burgundy focus:ring-2 focus:ring-burgundy/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="inv-salutation"
                    className="mb-1.5 block text-[12px] font-semibold tracking-[0.06em] text-gold-dark uppercase"
                  >
                    Lời xưng hô
                  </label>
                  <input
                    id="inv-salutation"
                    type="text"
                    value={salutation}
                    onChange={(e) => setSalutation(e.target.value)}
                    maxLength={80}
                    placeholder="Kính mời"
                    className="w-full rounded-[6px] border border-gold/50 bg-white/95 px-3.5 py-2 text-[14px] text-charcoal outline-none transition focus:border-burgundy focus:ring-2 focus:ring-burgundy/15"
                  />
                </div>
              </div>

              <p className="rounded-[6px] border border-champagne/70 bg-cream/70 px-3 py-2 text-[12px] text-gold-ink">
                Link chia sẻ:{" "}
                <span className="break-all font-mono font-semibold text-burgundy">
                  {origin ? `${origin}/i/${previewSlug}` : `/i/${previewSlug}`}
                </span>
              </p>

              {/* Custom invitation line */}
              <div>
                <label
                  htmlFor="inv-line"
                  className="mb-1.5 block text-[12px] font-semibold tracking-[0.06em] text-gold-dark uppercase"
                >
                  Lời mời riêng (để trống sẽ dùng nội dung mặc định)
                </label>
                <textarea
                  id="inv-line"
                  rows={2}
                  value={invitationLine}
                  onChange={(e) => setInvitationLine(e.target.value)}
                  maxLength={600}
                  placeholder={settings.defaultRecipient.invitationLine}
                  className="w-full resize-none rounded-[6px] border border-gold/50 bg-white/95 px-3.5 py-2 text-[13.5px] leading-relaxed text-charcoal outline-none transition focus:border-burgundy focus:ring-2 focus:ring-burgundy/15"
                />
              </div>

              {/* Active toggle */}
              <label className="flex cursor-pointer items-center gap-2.5 select-none">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 accent-burgundy"
                />
                <span className="text-[13.5px] font-medium text-charcoal">
                  Cho phép mở link thiệp mời này
                </span>
              </label>
            </div>

            {/* Live Preview */}
            <div className="flex flex-col rounded-[8px] border border-gold/40 bg-cream/65 p-4">
              <span className="text-[11px] font-semibold tracking-[0.14em] text-gold-dark uppercase">
                Xem trước trên thiệp
              </span>
              <div className="mt-3 flex flex-1 flex-col items-center justify-center rounded-[6px] border border-dashed border-gold/45 bg-cream/90 px-3 py-6">
                <div className="flex w-full items-end justify-center gap-2">
                  <span className="shrink-0 font-script text-[22px] leading-none text-gold-dark">
                    {previewParts.salutation}:
                  </span>
                  <div
                    className={`flex min-w-0 flex-1 items-end border-b border-dotted border-gold-dark/55 ${
                      previewParts.guestLine ? "pb-0.5" : "mb-1"
                    }`}
                  >
                    {previewParts.guestLine ? (
                      <span className="font-serif text-[17px] leading-tight font-bold tracking-[0.02em] text-balance text-burgundy">
                        {previewParts.guestLine}
                      </span>
                    ) : null}
                  </div>
                </div>
                {previewParts.guestSubtitle ? (
                  <p className="mt-1 text-center text-[11.5px] font-medium text-gold-ink/90">
                    {previewParts.guestSubtitle}
                  </p>
                ) : null}
                {previewParts.plaque ? (
                  <RecipientNameplate
                    plaque={previewParts.plaque}
                    variant="card"
                  />
                ) : null}
                <p className="mt-4 max-w-[280px] text-center text-[12px] leading-relaxed text-gold-ink/90">
                  {invitationLine.trim() ||
                    settings.defaultRecipient.invitationLine}
                </p>
              </div>
            </div>
          </div>

          {error ? (
            <p
              role="alert"
              className="mt-4 rounded-[6px] border border-red-300 bg-red-50 px-3.5 py-2.5 text-[13px] font-medium text-red-800"
            >
              {error}
            </p>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-gold/30 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="cursor-pointer rounded-full border border-gold/50 bg-white px-5 py-2.5 text-[13px] font-semibold text-gold-ink transition hover:border-gold hover:bg-cream disabled:opacity-60"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-w-[140px] cursor-pointer items-center justify-center gap-2 rounded-full border border-champagne bg-gradient-to-b from-[#9e2c39] via-burgundy to-burgundy-dark px-6 py-2.5 text-[13px] font-semibold tracking-[0.08em] text-cream uppercase shadow-[0_10px_22px_-8px_rgba(143,38,50,0.45)] transition hover:brightness-105 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Đang lưu...</span>
                </>
              ) : (
                <span>{editing ? "Lưu thay đổi" : "Tạo thiệp mời"}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
