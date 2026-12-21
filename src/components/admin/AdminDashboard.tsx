"use client";

import {
  AlertTriangle,
  Building2,
  Check,
  Copy,
  ExternalLink,
  Layers,
  LogOut,
  MessageSquareText,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Trash2,
  User,
  UserPlus,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useSiteSettings } from "@/components/SiteSettingsProvider";
import {
  buildInvitationShareMessage,
  formatCompanyFullName,
  formatFullRecipientName,
} from "@/lib/invitation-helpers";
import type {
  CompanyRecord,
  InvitationRecord,
  RecipientType,
} from "@/lib/types";
import { CompanyFormModal } from "./CompanyFormModal";
import { InvitationFormModal } from "./InvitationFormModal";

interface AdminDashboardProps {
  initialCompanies: CompanyRecord[];
  initialItems: InvitationRecord[];
  initialError: string | null;
  configuredBaseUrl: string;
}

type CompanyFilter = "all" | "none" | string;
type TypeFilter = "all" | RecipientType;

export function AdminDashboard({
  initialCompanies,
  initialItems,
  initialError,
  configuredBaseUrl,
}: AdminDashboardProps) {
  const router = useRouter();
  const settings = useSiteSettings();
  const [companies, setCompanies] = useState<CompanyRecord[]>(initialCompanies);
  const [items, setItems] = useState<InvitationRecord[]>(initialItems);
  const [error, setError] = useState<string | null>(initialError);
  const [loading, setLoading] = useState(false);

  const [selectedCompanyId, setSelectedCompanyId] =
    useState<CompanyFilter>("all");
  const [companySearch, setCompanySearch] = useState("");
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<TypeFilter>("all");
  const [origin, setOrigin] = useState(
    configuredBaseUrl.replace(/\/+$/, "")
  );

  // Modals
  const [invitationModalOpen, setInvitationModalOpen] = useState(false);
  const [editingInvitation, setEditingInvitation] =
    useState<InvitationRecord | null>(null);
  const [modalDefaultCompanyId, setModalDefaultCompanyId] = useState<
    string | null
  >(null);
  const [modalDefaultType, setModalDefaultType] =
    useState<RecipientType>("individual");

  const [companyModalOpen, setCompanyModalOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<CompanyRecord | null>(
    null
  );

  const [confirmDeleteInvitation, setConfirmDeleteInvitation] =
    useState<InvitationRecord | null>(null);
  const [confirmDeleteCompany, setConfirmDeleteCompany] =
    useState<CompanyRecord | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!origin && typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, [origin]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (message: string) => setToast(message);
  const getInvitationUrl = (slug: string) =>
    origin ? `${origin}/i/${slug}` : `/i/${slug}`;

  const selectedCompany = useMemo(
    () =>
      selectedCompanyId !== "all" && selectedCompanyId !== "none"
        ? companies.find((c) => c.id === selectedCompanyId) ?? null
        : null,
    [companies, selectedCompanyId]
  );

  const companyStatsMap = useMemo(() => {
    const map = new Map<
      string,
      { total: number; individuals: number; companyLink: InvitationRecord | null }
    >();
    for (const item of items) {
      if (!item.companyId) continue;
      const entry = map.get(item.companyId) ?? {
        total: 0,
        individuals: 0,
        companyLink: null,
      };
      entry.total += 1;
      if (item.recipientType === "individual") {
        entry.individuals += 1;
      } else if (!entry.companyLink) {
        entry.companyLink = item;
      }
      map.set(item.companyId, entry);
    }
    return map;
  }, [items]);

  const unassignedCount = useMemo(
    () => items.filter((item) => !item.companyId).length,
    [items]
  );

  const filteredCompanies = useMemo(() => {
    const query = companySearch.trim().toLowerCase();
    if (!query) return companies;
    return companies.filter((c) =>
      [c.prefixLine, c.name, c.slug].join(" ").toLowerCase().includes(query)
    );
  }, [companies, companySearch]);

  const visibleItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedCompanyId === "none" && item.companyId !== null) {
        return false;
      }
      if (
        selectedCompanyId !== "all" &&
        selectedCompanyId !== "none" &&
        item.companyId !== selectedCompanyId
      ) {
        return false;
      }
      if (filterType !== "all" && item.recipientType !== filterType) {
        return false;
      }
      if (!query) return true;
      return [
        item.prefixLine,
        item.displayName,
        item.subtitle,
        item.companyPrefixLine,
        item.companyName,
        item.slug,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [items, selectedCompanyId, filterType, search]);

  const refreshAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const [compRes, invRes] = await Promise.all([
        fetch("/api/admin/companies", { cache: "no-store" }),
        fetch("/api/admin/invitations", { cache: "no-store" }),
      ]);
      if (compRes.status === 401 || invRes.status === 401) {
        router.refresh();
        return;
      }
      const compData = (await compRes.json().catch(() => ({}))) as {
        items?: CompanyRecord[];
        error?: string;
      };
      const invData = (await invRes.json().catch(() => ({}))) as {
        items?: InvitationRecord[];
        error?: string;
      };
      if (!compRes.ok || !compData.items) {
        setError(compData.error || "Không thể tải danh sách công ty.");
        return;
      }
      if (!invRes.ok || !invData.items) {
        setError(invData.error || "Không thể tải danh sách thiệp mời.");
        return;
      }
      setCompanies(compData.items);
      setItems(invData.items);
    } catch {
      setError("Không thể kết nối máy chủ. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const openCreateInvitation = (
    companyId: string | null,
    type: RecipientType
  ) => {
    setEditingInvitation(null);
    setModalDefaultCompanyId(companyId);
    setModalDefaultType(type);
    setInvitationModalOpen(true);
  };

  const handleCopy = async (text: string, key: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      showToast(label);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 1800);
    } catch {
      showToast("Không thể sao chép tự động, vui lòng copy thủ công.");
    }
  };

  const handleToggleActive = async (item: InvitationRecord) => {
    setTogglingId(item.id);
    setError(null);
    try {
      const response = await fetch(`/api/admin/invitations/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !item.isActive }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        item?: InvitationRecord;
        error?: string;
      };
      if (!response.ok || !data.item) {
        setError(data.error || "Không thể cập nhật trạng thái thiệp mời.");
        return;
      }
      setItems((prev) =>
        prev.map((row) => (row.id === item.id ? data.item! : row))
      );
      showToast(
        data.item.isActive
          ? "Đã bật lại link thiệp mời."
          : "Đã tạm ẩn link thiệp mời."
      );
    } catch {
      setError("Lỗi kết nối khi cập nhật trạng thái.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleDeleteInvitation = async (item: InvitationRecord) => {
    setDeletingId(item.id);
    setError(null);
    try {
      const response = await fetch(`/api/admin/invitations/${item.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        setError(data.error || "Không thể xóa thiệp mời.");
        return;
      }
      setItems((prev) => prev.filter((row) => row.id !== item.id));
      setConfirmDeleteInvitation(null);
      showToast("Đã xóa thiệp mời.");
    } catch {
      setError("Lỗi kết nối khi xóa thiệp mời.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleDeleteCompany = async (company: CompanyRecord) => {
    setDeletingId(`company-${company.id}`);
    setError(null);
    try {
      const response = await fetch(`/api/admin/companies/${company.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        setError(data.error || "Không thể xóa công ty.");
        return;
      }
      setCompanies((prev) => prev.filter((c) => c.id !== company.id));
      setItems((prev) =>
        prev.map((row) =>
          row.companyId === company.id
            ? { ...row, companyId: null, companyPrefixLine: "", companyName: "" }
            : row
        )
      );
      if (selectedCompanyId === company.id) {
        setSelectedCompanyId("all");
      }
      setConfirmDeleteCompany(null);
      showToast("Đã xóa công ty. Các thiệp cũ đã chuyển sang mục Khách lẻ.");
    } catch {
      setError("Lỗi kết nối khi xóa công ty.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleCompanySaved = (saved: CompanyRecord, isEdit: boolean) => {
    setCompanies((prev) =>
      isEdit ? prev.map((c) => (c.id === saved.id ? saved : c)) : [saved, ...prev]
    );
    if (isEdit) {
      setItems((prev) =>
        prev.map((row) =>
          row.companyId === saved.id
            ? {
                ...row,
                companyPrefixLine: saved.prefixLine,
                companyName: saved.name,
              }
            : row
        )
      );
    } else if (invitationModalOpen) {
      setModalDefaultCompanyId(saved.id);
    } else {
      setSelectedCompanyId(saved.id);
    }
    setError(null);
    showToast(isEdit ? "Đã cập nhật công ty." : "Đã thêm công ty mới.");
  };

  const handleInvitationSaved = (saved: InvitationRecord, isEdit: boolean) => {
    setItems((prev) =>
      isEdit
        ? prev.map((row) => (row.id === saved.id ? saved : row))
        : [saved, ...prev]
    );
    setError(null);
    showToast(
      isEdit ? "Đã cập nhật thiệp mời." : "Đã tạo link thiệp mời mới."
    );
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  };

  const totalIndividuals = useMemo(
    () => items.filter((i) => i.recipientType === "individual").length,
    [items]
  );
  const totalActive = useMemo(
    () => items.filter((i) => i.isActive).length,
    [items]
  );
  const selectedCompanyStats = selectedCompany
    ? companyStatsMap.get(selectedCompany.id) ?? {
        total: 0,
        individuals: 0,
        companyLink: null,
      }
    : null;

  return (
    <div className="min-h-dvh w-full px-3 py-5 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-[1220px] space-y-5">
        {/* Top Header */}
        <header className="paper-texture flex flex-col gap-4 rounded-[10px] border border-gold/60 px-5 py-4 shadow-[0_14px_38px_-18px_rgba(125,87,23,0.28)] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-4">
            {settings.assets.logo ? (
              <img
                src={settings.assets.logo}
                alt={settings.organizer.brand}
                className="h-9 w-auto shrink-0 object-contain sm:h-10"
              />
            ) : (
              <span className="font-serif text-[18px] font-bold text-burgundy">
                {settings.organizer.brand}
              </span>
            )}
            <div className="border-l border-gold/35 pl-4">
              <h1 className="font-serif text-[20px] leading-tight font-bold text-burgundy sm:text-[22px]">
                Quản lý thiệp mời
              </h1>
              <p className="mt-0.5 text-[12px] text-gold-ink/85">
                Chọn công ty trước, sau đó quản lý link công ty &amp; từng cá nhân bên trong
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/admin/settings"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gold/45 bg-white/85 px-3.5 py-2 text-[12.5px] font-medium text-gold-ink transition hover:border-burgundy hover:text-burgundy"
            >
              <Settings className="h-3.5 w-3.5" />
              <span>Cài đặt chung</span>
            </Link>
            <Link
              href="/"
              target="_blank"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gold/45 bg-white/85 px-3.5 py-2 text-[12.5px] font-medium text-gold-ink transition hover:border-gold hover:text-burgundy"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Thiệp mặc định</span>
            </Link>
            <button
              type="button"
              onClick={refreshAll}
              disabled={loading}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gold/45 bg-white/85 px-3.5 py-2 text-[12.5px] font-medium text-gold-ink transition hover:border-gold hover:text-burgundy disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              <span>Làm mới</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gold/45 bg-white/85 px-3.5 py-2 text-[12.5px] font-medium text-gold-ink transition hover:border-red-400 hover:text-red-700"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Đăng xuất</span>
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

        {/* Stats */}
        <section
          aria-label="Thống kê"
          className="grid grid-cols-2 gap-3 sm:grid-cols-4"
        >
          <StatCard label="Công ty" value={companies.length} />
          <StatCard label="Tổng link thiệp" value={items.length} />
          <StatCard label="Cá nhân" value={totalIndividuals} />
          <StatCard label="Đang bật" value={totalActive} accent />
        </section>

        {/* Master-Detail Workspace: Companies on Left -> Invitations on Right */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[310px_1fr]">
          {/* Left Panel: Companies */}
          <aside className="paper-texture flex flex-col overflow-hidden rounded-[10px] border border-gold/55 shadow-[0_14px_38px_-20px_rgba(125,87,23,0.28)]">
            <div className="flex items-center justify-between border-b border-gold/35 bg-cream/90 px-4 py-3.5">
              <h2 className="font-serif text-[17px] font-bold text-burgundy">
                Danh sách công ty
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEditingCompany(null);
                  setCompanyModalOpen(true);
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-champagne bg-gradient-to-b from-[#9e2c39] via-burgundy to-burgundy-dark px-3 py-1.5 text-[11.5px] font-semibold text-cream shadow-sm transition hover:brightness-105"
              >
                <Plus className="h-3.5 w-3.5 text-champagne" />
                <span>Thêm</span>
              </button>
            </div>

            <div className="border-b border-gold/25 p-3">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-gold-ink/60" />
                <input
                  type="search"
                  value={companySearch}
                  onChange={(e) => setCompanySearch(e.target.value)}
                  placeholder="Tìm công ty..."
                  className="w-full rounded-full border border-gold/40 bg-white/95 py-1.5 pr-3 pl-8 text-[13px] text-charcoal outline-none transition focus:border-burgundy focus:ring-2 focus:ring-burgundy/15"
                />
              </div>
            </div>

            <div className="max-h-[420px] space-y-1 overflow-y-auto p-2 lg:max-h-[600px]">
              {/* All Invitations */}
              <button
                type="button"
                onClick={() => {
                  setSelectedCompanyId("all");
                  setFilterType("all");
                }}
                className={`flex w-full cursor-pointer items-center justify-between rounded-[8px] px-3 py-2.5 text-left transition ${
                  selectedCompanyId === "all"
                    ? "border border-burgundy/30 bg-burgundy text-cream shadow-sm"
                    : "border border-transparent text-charcoal hover:bg-champagne/20"
                }`}
              >
                <span className="flex items-center gap-2 text-[13.5px] font-semibold">
                  <Layers className="h-4 w-4 shrink-0" />
                  <span>Tất cả thiệp mời</span>
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                    selectedCompanyId === "all"
                      ? "bg-cream/20 text-cream"
                      : "bg-champagne/30 text-gold-dark"
                  }`}
                >
                  {items.length}
                </span>
              </button>

              {/* Companies */}
              {filteredCompanies.map((company) => {
                const isSelected = selectedCompanyId === company.id;
                const cStats = companyStatsMap.get(company.id) ?? {
                  total: 0,
                  individuals: 0,
                  companyLink: null,
                };

                return (
                  <div
                    key={company.id}
                    className={`group rounded-[8px] border transition ${
                      isSelected
                        ? "border-burgundy/35 bg-burgundy text-cream shadow-sm"
                        : "border-transparent hover:border-gold/30 hover:bg-champagne/18"
                    }`}
                  >
                    <div className="flex items-start gap-2 px-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCompanyId(company.id);
                          setFilterType("all");
                        }}
                        className="min-w-0 flex-1 cursor-pointer text-left"
                      >
                        <div className="flex items-center gap-2">
                          <Building2
                            className={`h-4 w-4 shrink-0 ${
                              isSelected ? "text-champagne" : "text-gold-dark"
                            }`}
                          />
                          <span className="truncate text-[13.5px] font-semibold">
                            {company.name}
                          </span>
                        </div>
                        {company.prefixLine ? (
                          <p
                            className={`mt-0.5 truncate pl-6 text-[11px] ${
                              isSelected
                                ? "text-cream/80"
                                : "text-gold-ink/75"
                            }`}
                          >
                            {company.prefixLine}
                          </p>
                        ) : null}
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 pl-6">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold tabular-nums ${
                              isSelected
                                ? "bg-cream/20 text-cream"
                                : "bg-burgundy/10 text-burgundy"
                            }`}
                          >
                            {cStats.individuals} cá nhân
                          </span>
                          {cStats.companyLink ? (
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                                isSelected
                                  ? "bg-champagne/30 text-cream"
                                  : "bg-champagne/35 text-gold-dark"
                              }`}
                            >
                              Có link công ty
                            </span>
                          ) : null}
                        </div>
                      </button>

                      <div className="flex shrink-0 flex-col gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCompany(company);
                            setCompanyModalOpen(true);
                          }}
                          title="Sửa công ty"
                          aria-label={`Sửa ${company.name}`}
                          className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-[5px] transition ${
                            isSelected
                              ? "text-cream/85 hover:bg-white/15 hover:text-cream"
                              : "text-gold-ink/70 hover:bg-white hover:text-burgundy"
                          }`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteCompany(company)}
                          title="Xóa công ty"
                          aria-label={`Xóa ${company.name}`}
                          className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-[5px] transition ${
                            isSelected
                              ? "text-cream/85 hover:bg-white/15 hover:text-cream"
                              : "text-gold-ink/70 hover:bg-white hover:text-red-700"
                          }`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {filteredCompanies.length === 0 && companies.length > 0 ? (
                <p className="px-3 py-4 text-center text-[12.5px] text-gold-ink/75">
                  Không tìm thấy công ty phù hợp.
                </p>
              ) : null}

              {/* Unassigned / Standalone Individuals */}
              <button
                type="button"
                onClick={() => {
                  setSelectedCompanyId("none");
                  setFilterType("all");
                }}
                className={`mt-1 flex w-full cursor-pointer items-center justify-between rounded-[8px] border-t border-gold/25 px-3 py-2.5 text-left transition ${
                  selectedCompanyId === "none"
                    ? "border border-burgundy/30 bg-burgundy text-cream shadow-sm"
                    : "border border-transparent text-charcoal hover:bg-champagne/20"
                }`}
              >
                <span className="flex items-center gap-2 text-[13.5px] font-semibold">
                  <User className="h-4 w-4 shrink-0" />
                  <span>Khách lẻ / Độc lập</span>
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                    selectedCompanyId === "none"
                      ? "bg-cream/20 text-cream"
                      : "bg-champagne/30 text-gold-dark"
                  }`}
                >
                  {unassignedCount}
                </span>
              </button>
            </div>
          </aside>

          {/* Right Panel: Selected Company's Invitations */}
          <section className="paper-texture flex flex-col overflow-hidden rounded-[10px] border border-gold/55 shadow-[0_14px_38px_-20px_rgba(125,87,23,0.28)]">
            {/* Panel Header */}
            <div className="flex flex-col gap-3 border-b border-gold/35 bg-cream/90 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                {selectedCompany ? (
                  <>
                    <p className="text-[11px] font-semibold tracking-[0.14em] text-gold-dark uppercase">
                      {selectedCompany.prefixLine || "Công ty đã chọn"}
                    </p>
                    <h2 className="truncate font-serif text-[21px] font-bold text-burgundy">
                      {selectedCompany.name}
                    </h2>
                    <p className="mt-0.5 text-[12px] text-gold-ink/85">
                      {selectedCompanyStats?.individuals ?? 0} cá nhân
                      {selectedCompanyStats?.companyLink
                        ? " • Đã có link gửi cả công ty"
                        : " • Chưa tạo link gửi cả công ty"}
                    </p>
                  </>
                ) : selectedCompanyId === "none" ? (
                  <>
                    <h2 className="font-serif text-[21px] font-bold text-burgundy">
                      Khách lẻ / Độc lập
                    </h2>
                    <p className="mt-0.5 text-[12px] text-gold-ink/85">
                      Các thiệp mời không gắn với công ty nào
                    </p>
                  </>
                ) : (
                  <>
                    <h2 className="font-serif text-[21px] font-bold text-burgundy">
                      Tất cả thiệp mời
                    </h2>
                    <p className="mt-0.5 text-[12px] text-gold-ink/85">
                      Chọn một công ty bên trái để xem và thêm từng cá nhân trong công ty đó
                    </p>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {selectedCompany ? (
                  <>
                    {!selectedCompanyStats?.companyLink ? (
                      <button
                        type="button"
                        onClick={() =>
                          openCreateInvitation(selectedCompany.id, "company")
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gold/55 bg-white px-3.5 py-2 text-[12.5px] font-semibold text-gold-dark transition hover:border-burgundy hover:text-burgundy"
                      >
                        <Building2 className="h-3.5 w-3.5" />
                        <span>Tạo thiệp công ty</span>
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() =>
                        openCreateInvitation(selectedCompany.id, "individual")
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-champagne bg-gradient-to-b from-[#9e2c39] via-burgundy to-burgundy-dark px-4 py-2 text-[12.5px] font-semibold text-cream shadow-sm transition hover:brightness-105"
                    >
                      <UserPlus className="h-4 w-4 text-champagne" />
                      <span>Thêm cá nhân</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      openCreateInvitation(null, "individual")
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-champagne bg-gradient-to-b from-[#9e2c39] via-burgundy to-burgundy-dark px-4 py-2 text-[12.5px] font-semibold text-cream shadow-sm transition hover:brightness-105"
                  >
                    <Plus className="h-4 w-4 text-champagne" />
                    <span>
                      {selectedCompanyId === "none"
                        ? "Thêm khách lẻ"
                        : "Tạo thiệp mời"}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* Search & Filter */}
            <div className="flex flex-col gap-3 border-b border-gold/25 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 sm:max-w-[300px]">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gold-ink/60" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    selectedCompany
                      ? "Tìm cá nhân, chức vụ, slug..."
                      : "Tìm tên người, công ty, slug..."
                  }
                  className="w-full rounded-full border border-gold/45 bg-white/95 py-1.5 pr-4 pl-9 text-[13px] text-charcoal outline-none transition focus:border-burgundy focus:ring-2 focus:ring-burgundy/15"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { value: "all", label: "Tất cả" },
                    { value: "individual", label: "Cá nhân" },
                    { value: "company", label: "Cả công ty" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.value}
                    type="button"
                    onClick={() => setFilterType(tab.value)}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-[12px] font-semibold transition ${
                      filterType === tab.value
                        ? "border-burgundy bg-burgundy text-cream"
                        : "border-gold/40 bg-white/80 text-gold-ink hover:border-gold"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Invitation List */}
            {visibleItems.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 py-14 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 bg-cream text-gold-dark">
                  {selectedCompany ? (
                    <UserPlus className="h-5 w-5" />
                  ) : (
                    <Building2 className="h-5 w-5" />
                  )}
                </div>
                <p className="mt-3 font-serif text-[18px] font-semibold text-burgundy">
                  {selectedCompany
                    ? `Chưa có thiệp mời nào trong ${selectedCompany.name}`
                    : items.length === 0
                      ? "Chưa có thiệp mời nào"
                      : "Không tìm thấy kết quả phù hợp"}
                </p>
                <p className="mt-1 max-w-[380px] text-[13px] text-gold-ink/85">
                  {selectedCompany
                    ? "Bấm \"Thêm cá nhân\" để tạo link thiệp riêng cho từng người, hoặc \"Tạo thiệp công ty\" để gửi chung."
                    : "Bắt đầu bằng cách thêm một công ty ở cột bên trái hoặc tạo thiệp mời trực tiếp."}
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {selectedCompany ? (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          openCreateInvitation(selectedCompany.id, "individual")
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-champagne bg-gradient-to-b from-[#9e2c39] via-burgundy to-burgundy-dark px-5 py-2 text-[13px] font-semibold text-cream shadow-sm transition hover:brightness-105"
                      >
                        <UserPlus className="h-4 w-4 text-champagne" />
                        <span>Thêm cá nhân đầu tiên</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          openCreateInvitation(selectedCompany.id, "company")
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gold/55 bg-white px-4 py-2 text-[13px] font-semibold text-gold-dark transition hover:border-burgundy hover:text-burgundy"
                      >
                        <Building2 className="h-4 w-4" />
                        <span>Tạo thiệp công ty</span>
                      </button>
                    </>
                  ) : companies.length === 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCompany(null);
                        setCompanyModalOpen(true);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-champagne bg-gradient-to-b from-[#9e2c39] via-burgundy to-burgundy-dark px-5 py-2 text-[13px] font-semibold text-cream shadow-sm transition hover:brightness-105"
                    >
                      <Plus className="h-4 w-4 text-champagne" />
                      <span>Thêm công ty đầu tiên</span>
                    </button>
                  ) : null}
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[660px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-gold/35 bg-cream/70 text-[11px] font-semibold tracking-[0.08em] text-gold-dark uppercase">
                      <th className="px-5 py-3">Người nhận</th>
                      {!selectedCompany ? (
                        <th className="px-4 py-3">Công ty</th>
                      ) : null}
                      <th className="px-4 py-3">Đường dẫn</th>
                      <th className="px-4 py-3">Trạng thái</th>
                      <th className="px-5 py-3 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gold/25">
                    {visibleItems.map((item) => {
                      const url = getInvitationUrl(item.slug);
                      const fullName = formatFullRecipientName(item);
                      const shareMessage = buildInvitationShareMessage(
                        item,
                        url,
                        settings
                      );
                      const linkCopied = copiedKey === `link-${item.id}`;
                      const msgCopied = copiedKey === `msg-${item.id}`;
                      const isCompanyCard = item.recipientType === "company";

                      return (
                        <tr
                          key={item.id}
                          className={`transition-colors hover:bg-champagne/10 ${
                            isCompanyCard ? "bg-champagne/8" : ""
                          }`}
                        >
                          <td className="px-5 py-3.5 align-middle">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${
                                  isCompanyCard
                                    ? "border-gold/50 bg-champagne/30 text-gold-dark"
                                    : "border-burgundy/25 bg-burgundy/10 text-burgundy"
                                }`}
                              >
                                {isCompanyCard ? (
                                  <Building2 className="h-3 w-3" />
                                ) : (
                                  <User className="h-3 w-3" />
                                )}
                                {isCompanyCard ? "Công ty" : "Cá nhân"}
                              </span>
                              <span className="font-semibold text-charcoal">
                                {fullName}
                              </span>
                            </div>
                            {item.subtitle ? (
                              <div className="mt-0.5 text-[12px] text-gold-ink/85">
                                {item.subtitle}
                              </div>
                            ) : null}
                          </td>

                          {!selectedCompany ? (
                            <td className="px-4 py-3.5 align-middle">
                              {item.companyId && item.companyName ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setSelectedCompanyId(item.companyId!)
                                  }
                                  className="cursor-pointer text-left text-[12.5px] font-medium text-gold-dark hover:text-burgundy hover:underline"
                                >
                                  {item.companyName}
                                </button>
                              ) : (
                                <span className="text-[12px] text-gold-ink/55">
                                  Khách lẻ
                                </span>
                              )}
                            </td>
                          ) : null}

                          <td className="px-4 py-3.5 align-middle">
                            <Link
                              href={`/i/${item.slug}`}
                              target="_blank"
                              className="inline-flex items-center gap-1 font-mono text-[12px] font-medium text-burgundy hover:underline"
                            >
                              <span>/i/{item.slug}</span>
                              <ExternalLink className="h-3 w-3 opacity-70" />
                            </Link>
                          </td>

                          <td className="px-4 py-3.5 align-middle">
                            <button
                              type="button"
                              onClick={() => handleToggleActive(item)}
                              disabled={togglingId === item.id}
                              className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-[11.5px] font-semibold transition disabled:opacity-60 ${
                                item.isActive
                                  ? "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                                  : "border-stone-300 bg-stone-100 text-stone-600 hover:bg-stone-200"
                              }`}
                            >
                              {item.isActive ? "Đang bật" : "Tạm ẩn"}
                            </button>
                          </td>

                          <td className="px-5 py-3.5 align-middle">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopy(
                                    url,
                                    `link-${item.id}`,
                                    "Đã copy link thiệp mời."
                                  )
                                }
                                className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] border border-gold/45 bg-white px-2.5 py-1.5 text-[12px] font-medium text-gold-ink transition hover:border-burgundy hover:text-burgundy"
                                title="Copy link thiệp mời"
                              >
                                {linkCopied ? (
                                  <Check className="h-3.5 w-3.5 text-emerald-700" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                                <span>{linkCopied ? "Đã copy" : "Link"}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleCopy(
                                    shareMessage,
                                    `msg-${item.id}`,
                                    "Đã copy lời mời kèm link để gửi Zalo/SMS."
                                  )
                                }
                                className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] border border-gold/45 bg-white px-2.5 py-1.5 text-[12px] font-medium text-gold-ink transition hover:border-burgundy hover:text-burgundy"
                                title="Copy mẫu lời mời kèm link"
                              >
                                {msgCopied ? (
                                  <Check className="h-3.5 w-3.5 text-emerald-700" />
                                ) : (
                                  <MessageSquareText className="h-3.5 w-3.5" />
                                )}
                                <span>
                                  {msgCopied ? "Đã copy" : "Lời mời"}
                                </span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setEditingInvitation(item);
                                  setModalDefaultCompanyId(item.companyId);
                                  setModalDefaultType(item.recipientType);
                                  setInvitationModalOpen(true);
                                }}
                                aria-label={`Sửa ${fullName}`}
                                title="Chỉnh sửa"
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] border border-gold/45 bg-white text-gold-ink transition hover:border-burgundy hover:text-burgundy"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() => setConfirmDeleteInvitation(item)}
                                aria-label={`Xóa ${fullName}`}
                                title="Xóa"
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] border border-gold/45 bg-white text-gold-ink transition hover:border-red-400 hover:text-red-700"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Create / Edit Invitation Modal */}
      <InvitationFormModal
        open={invitationModalOpen}
        editing={editingInvitation}
        companies={companies}
        defaultCompanyId={modalDefaultCompanyId}
        defaultType={modalDefaultType}
        origin={origin}
        onClose={() => setInvitationModalOpen(false)}
        onSaved={handleInvitationSaved}
        onRequestNewCompany={() => {
          setEditingCompany(null);
          setCompanyModalOpen(true);
        }}
      />

      {/* Create / Edit Company Modal */}
      <CompanyFormModal
        open={companyModalOpen}
        editing={editingCompany}
        onClose={() => setCompanyModalOpen(false)}
        onSaved={handleCompanySaved}
      />

      {/* Delete Invitation Confirm */}
      {confirmDeleteInvitation ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2c2418]/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setConfirmDeleteInvitation(null)}
        >
          <div
            className="paper-texture w-full max-w-[400px] rounded-[10px] border-2 border-gold/75 p-6 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-red-200 bg-red-50 text-red-700">
              <Trash2 className="h-5 w-5" />
            </div>
            <h2 className="mt-3.5 font-serif text-[20px] font-bold text-burgundy">
              Xóa thiệp mời?
            </h2>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-gold-ink">
              Link{" "}
              <span className="font-mono font-semibold text-burgundy">
                /i/{confirmDeleteInvitation.slug}
              </span>{" "}
              của{" "}
              <span className="font-semibold text-charcoal">
                {formatFullRecipientName(confirmDeleteInvitation)}
              </span>{" "}
              sẽ bị xóa vĩnh viễn.
            </p>
            <div className="mt-5 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDeleteInvitation(null)}
                disabled={deletingId === confirmDeleteInvitation.id}
                className="cursor-pointer rounded-full border border-gold/50 bg-white px-5 py-2 text-[13px] font-semibold text-gold-ink hover:bg-cream"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => handleDeleteInvitation(confirmDeleteInvitation)}
                disabled={deletingId === confirmDeleteInvitation.id}
                className="cursor-pointer rounded-full border border-red-700 bg-red-700 px-5 py-2 text-[13px] font-semibold text-white transition hover:bg-red-800 disabled:opacity-60"
              >
                {deletingId === confirmDeleteInvitation.id
                  ? "Đang xóa..."
                  : "Xóa link"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Delete Company Confirm */}
      {confirmDeleteCompany ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2c2418]/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setConfirmDeleteCompany(null)}
        >
          <div
            className="paper-texture w-full max-w-[420px] rounded-[10px] border-2 border-gold/75 p-6 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-red-200 bg-red-50 text-red-700">
              <Trash2 className="h-5 w-5" />
            </div>
            <h2 className="mt-3.5 font-serif text-[20px] font-bold text-burgundy">
              Xóa công ty?
            </h2>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-gold-ink">
              Bạn có chắc muốn xóa{" "}
              <span className="font-semibold text-charcoal">
                {formatCompanyFullName(confirmDeleteCompany)}
              </span>
              ? Các link thiệp đã tạo thuộc công ty này sẽ không bị mất mà chuyển
              về mục <span className="font-semibold">Khách lẻ / Độc lập</span>.
            </p>
            <div className="mt-5 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDeleteCompany(null)}
                disabled={deletingId === `company-${confirmDeleteCompany.id}`}
                className="cursor-pointer rounded-full border border-gold/50 bg-white px-5 py-2 text-[13px] font-semibold text-gold-ink hover:bg-cream"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => handleDeleteCompany(confirmDeleteCompany)}
                disabled={deletingId === `company-${confirmDeleteCompany.id}`}
                className="cursor-pointer rounded-full border border-red-700 bg-red-700 px-5 py-2 text-[13px] font-semibold text-white transition hover:bg-red-800 disabled:opacity-60"
              >
                {deletingId === `company-${confirmDeleteCompany.id}`
                  ? "Đang xóa..."
                  : "Xóa công ty"}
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

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: boolean;
}) {
  return (
    <div className="paper-texture rounded-[8px] border border-gold/45 px-4 py-3.5 shadow-[0_8px_22px_-16px_rgba(125,87,23,0.3)]">
      <p className="text-[11.5px] font-semibold tracking-[0.06em] text-gold-dark uppercase">
        {label}
      </p>
      <p
        className={`mt-1 font-serif text-[26px] leading-none font-bold tabular-nums ${
          accent ? "text-burgundy" : "text-charcoal"
        }`}
      >
        {value}
      </p>
    </div>
  );
}
