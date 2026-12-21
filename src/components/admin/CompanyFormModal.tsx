"use client";

import { Building2, Loader2, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { slugifyVietnamese } from "@/lib/invitation-helpers";
import type { CompanyRecord } from "@/lib/types";

interface CompanyFormModalProps {
  open: boolean;
  editing: CompanyRecord | null;
  onClose: () => void;
  onSaved: (company: CompanyRecord, isEdit: boolean) => void;
}

const COMPANY_PREFIXES = [
  "CÔNG TY CỔ PHẦN",
  "CÔNG TY CỔ PHẦN ĐẦU TƯ",
  "CÔNG TY TNHH",
  "CÔNG TY TNHH MTV",
  "TẬP ĐOÀN",
];

export function CompanyFormModal({
  open,
  editing,
  onClose,
  onSaved,
}: CompanyFormModalProps) {
  const [prefixLine, setPrefixLine] = useState("CÔNG TY CỔ PHẦN");
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;

    if (editing) {
      setPrefixLine(editing.prefixLine);
      setName(editing.name);
      setSlug(editing.slug);
      setSlugTouched(true);
    } else {
      setPrefixLine("CÔNG TY CỔ PHẦN");
      setName("");
      setSlug("");
      setSlugTouched(false);
    }
    setError(null);
  }, [open, editing]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleNameChange = (value: string) => {
    setName(value);
    if (!slugTouched) {
      setSlug(slugifyVietnamese(value));
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const finalSlug = slugifyVietnamese(slug || name);
    if (!name.trim()) {
      setError("Vui lòng nhập tên công ty.");
      return;
    }
    if (finalSlug.length < 2) {
      setError("Mã đường dẫn (slug) cần tối thiểu 2 ký tự.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const endpoint = editing
        ? `/api/admin/companies/${editing.id}`
        : "/api/admin/companies";
      const response = await fetch(endpoint, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prefixLine: prefixLine.trim(),
          name: name.trim(),
          slug: finalSlug,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        item?: CompanyRecord;
        error?: string;
      };

      if (!response.ok || !data.item) {
        setError(data.error || "Không thể lưu công ty. Vui lòng thử lại.");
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

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#2c2418]/50 p-3 backdrop-blur-[2px] sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="company-modal-title"
      onClick={onClose}
    >
      <div
        className="paper-texture relative w-full max-w-[500px] overflow-hidden rounded-[10px] border-2 border-gold/80 shadow-[0_30px_80px_-20px_rgba(44,36,24,0.45)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-gold/35 bg-cream/90 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/45 bg-white text-burgundy">
              <Building2 className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="company-modal-title"
                className="font-serif text-[20px] leading-tight font-bold text-burgundy"
              >
                {editing ? "Chỉnh sửa công ty" : "Thêm công ty mới"}
              </h2>
              <p className="text-[12px] text-gold-ink/85">
                Sau đó bạn có thể tạo link cho công ty hoặc từng cá nhân bên trong.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-gold/40 bg-white/80 text-gold-ink transition hover:border-burgundy hover:text-burgundy"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-5 py-5">
          <div>
            <label
              htmlFor="company-prefix"
              className="mb-1.5 block text-[12px] font-semibold tracking-[0.06em] text-gold-dark uppercase"
            >
              Tiền tố công ty (tùy chọn)
            </label>
            <input
              id="company-prefix"
              type="text"
              value={prefixLine}
              onChange={(e) => setPrefixLine(e.target.value)}
              maxLength={180}
              placeholder="VD: CÔNG TY CỔ PHẦN ĐẦU TƯ"
              className="w-full rounded-[6px] border border-gold/50 bg-white/95 px-3.5 py-2 text-[14px] text-charcoal outline-none transition focus:border-burgundy focus:ring-2 focus:ring-burgundy/15"
            />
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {COMPANY_PREFIXES.map((preset) => (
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
                  className="cursor-pointer rounded-full px-2 py-0.5 text-[11px] text-gold-ink/70 hover:text-burgundy"
                >
                  Xóa
                </button>
              ) : null}
            </div>
          </div>

          <div>
            <label
              htmlFor="company-name"
              className="mb-1.5 block text-[12px] font-semibold tracking-[0.06em] text-gold-dark uppercase"
            >
              Tên công ty chính *
            </label>
            <input
              id="company-name"
              type="text"
              required
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              maxLength={200}
              placeholder="VD: BBE VIỆT NAM"
              className="w-full rounded-[6px] border border-gold/50 bg-white/95 px-3.5 py-2 text-[14px] text-charcoal outline-none transition focus:border-burgundy focus:ring-2 focus:ring-burgundy/15"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="company-slug"
                className="text-[12px] font-semibold tracking-[0.06em] text-gold-dark uppercase"
              >
                Mã công ty (slug) *
              </label>
              <button
                type="button"
                onClick={() => {
                  setSlug(slugifyVietnamese(name));
                  setSlugTouched(false);
                }}
                className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-burgundy hover:underline"
              >
                Tự tạo
              </button>
            </div>
            <input
              id="company-slug"
              type="text"
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value.toLowerCase());
              }}
              onBlur={() => setSlug(slugifyVietnamese(slug || name))}
              maxLength={120}
              placeholder="vd: bbe-viet-nam"
              className="w-full rounded-[6px] border border-gold/50 bg-white/95 px-3.5 py-2 font-mono text-[13px] text-charcoal outline-none transition focus:border-burgundy focus:ring-2 focus:ring-burgundy/15"
            />
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-[6px] border border-red-300 bg-red-50 px-3 py-2 text-[13px] font-medium text-red-800"
            >
              {error}
            </p>
          ) : null}

          <div className="flex items-center justify-end gap-2.5 border-t border-gold/30 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="cursor-pointer rounded-full border border-gold/50 bg-white px-5 py-2 text-[13px] font-semibold text-gold-ink transition hover:bg-cream disabled:opacity-60"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-w-[130px] cursor-pointer items-center justify-center gap-2 rounded-full border border-champagne bg-gradient-to-b from-[#9e2c39] via-burgundy to-burgundy-dark px-5 py-2 text-[13px] font-semibold tracking-[0.06em] text-cream uppercase shadow-sm transition hover:brightness-105 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Đang lưu...</span>
                </>
              ) : (
                <span>{editing ? "Lưu công ty" : "Thêm công ty"}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
