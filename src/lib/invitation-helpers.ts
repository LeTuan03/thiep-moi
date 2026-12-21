import {
  DEFAULT_SITE_SETTINGS,
  type SiteSettings,
} from "@/lib/site-settings-types";
import type {
  CompanyInput,
  CompanyRecord,
  InvitationInput,
  InvitationRecipient,
  InvitationRecord,
  RecipientType,
} from "@/lib/types";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugifyVietnamese(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

export function isValidSlug(slug: string): boolean {
  return slug.length >= 2 && slug.length <= 120 && SLUG_REGEX.test(slug);
}

export function getDefaultRecipient(
  settings: SiteSettings = DEFAULT_SITE_SETTINGS
): InvitationRecipient {
  return {
    recipientType: "company",
    salutation: settings.defaultRecipient.salutation,
    prefixLine: settings.defaultRecipient.prefixLine,
    displayName: settings.defaultRecipient.displayName,
    subtitle: "",
    companyPrefixLine: "",
    companyName: "",
    companyDisplayName: "",
    invitationLine: settings.defaultRecipient.invitationLine,
  };
}

export function formatCompanyFullName(
  company: Pick<CompanyRecord, "prefixLine" | "name">
): string {
  return [company.prefixLine.trim(), company.name.trim()]
    .filter(Boolean)
    .join(" ");
}

export function recordToRecipient(
  record: InvitationRecord,
  settings: SiteSettings = DEFAULT_SITE_SETTINGS
): InvitationRecipient {
  const companyPrefixLine =
    record.recipientType === "individual"
      ? record.companyPrefixLine.trim()
      : "";
  const companyName =
    record.recipientType === "individual" ? record.companyName.trim() : "";
  const companyFullName = [companyPrefixLine, companyName]
    .filter(Boolean)
    .join(" ");

  return {
    recipientType: record.recipientType,
    salutation:
      record.salutation.trim() || settings.defaultRecipient.salutation,
    prefixLine: record.prefixLine.trim(),
    displayName: record.displayName.trim(),
    subtitle: record.subtitle.trim(),
    companyPrefixLine,
    companyName,
    companyDisplayName: companyFullName,
    invitationLine:
      record.invitationLine.trim() || settings.defaultRecipient.invitationLine,
  };
}

export interface RecipientPlaque {
  prefixLine: string;
  displayName: string;
  subtitle: string;
}

export interface RecipientDisplayParts {
  salutation: string;
  guestLine: string;
  guestSubtitle: string;
  plaque: RecipientPlaque | null;
}

export function getRecipientDisplayParts(
  recipient: Pick<
    InvitationRecipient,
    | "recipientType"
    | "salutation"
    | "prefixLine"
    | "displayName"
    | "subtitle"
    | "companyPrefixLine"
    | "companyName"
    | "companyDisplayName"
  >
): RecipientDisplayParts {
  const salutation =
    recipient.salutation.trim() || DEFAULT_SITE_SETTINGS.defaultRecipient.salutation;
  const prefixLine = recipient.prefixLine.trim();
  const displayName = recipient.displayName.trim();
  const subtitle = recipient.subtitle.trim();

  if (recipient.recipientType === "company") {
    return {
      salutation,
      guestLine: "",
      guestSubtitle: "",
      plaque: {
        prefixLine,
        displayName,
        subtitle,
      },
    };
  }

  const guestLine = [prefixLine, displayName].filter(Boolean).join(" ");
  const companyPrefixLine = (recipient.companyPrefixLine ?? "").trim();
  const companyName = (recipient.companyName ?? "").trim();
  const companyDisplayName = (recipient.companyDisplayName ?? "").trim();

  if (companyName) {
    return {
      salutation,
      guestLine,
      guestSubtitle: subtitle,
      plaque: {
        prefixLine: companyPrefixLine,
        displayName: companyName,
        subtitle: "",
      },
    };
  }

  if (companyDisplayName) {
    return {
      salutation,
      guestLine,
      guestSubtitle: subtitle,
      plaque: {
        prefixLine: "",
        displayName: companyDisplayName,
        subtitle: "",
      },
    };
  }

  if (subtitle) {
    return {
      salutation,
      guestLine,
      guestSubtitle: "",
      plaque: {
        prefixLine: "",
        displayName: subtitle,
        subtitle: "",
      },
    };
  }

  return {
    salutation,
    guestLine,
    guestSubtitle: "",
    plaque: null,
  };
}

export function formatFullRecipientName(
  recipient: Pick<InvitationRecipient, "prefixLine" | "displayName">
): string {
  return [recipient.prefixLine.trim(), recipient.displayName.trim()]
    .filter(Boolean)
    .join(" ");
}

export function buildInvitationShareMessage(
  record: Pick<
    InvitationRecord,
    | "salutation"
    | "prefixLine"
    | "displayName"
    | "recipientType"
    | "companyPrefixLine"
    | "companyName"
  >,
  url: string,
  settings: SiteSettings = DEFAULT_SITE_SETTINGS
): string {
  const fullName = formatFullRecipientName(record);
  const salutation = record.salutation.trim() || "Kính mời";
  const companyFull =
    record.recipientType === "individual" && record.companyName
      ? [record.companyPrefixLine.trim(), record.companyName.trim()]
          .filter(Boolean)
          .join(" ")
      : "";
  const target =
    record.recipientType === "company"
      ? `Quý công ty ${fullName}`
      : companyFull
        ? `${fullName} (${companyFull})`
        : fullName;

  return [
    `${settings.organizer.brand} — Trân trọng ${salutation.toLowerCase()} ${target}`,
    `Tới tham dự ${settings.event.name}.`,
    `Thời gian: ${settings.event.time}, ${settings.event.dateText}.`,
    `Địa điểm: ${settings.location.venueName} — ${settings.location.address}.`,
    `Xem thiệp mời tại: ${url}`,
  ].join("\n");
}

function cleanString(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

export function validateCompanyInput(
  raw: unknown
): { ok: true; data: CompanyInput } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Dữ liệu công ty không hợp lệ." };
  }

  const body = raw as Record<string, unknown>;
  const name = cleanString(body.name, 200);
  const prefixLine = cleanString(body.prefixLine, 180);

  if (!name) {
    return { ok: false, error: "Vui lòng nhập tên công ty." };
  }

  const rawSlug =
    typeof body.slug === "string" && body.slug.trim()
      ? slugifyVietnamese(body.slug)
      : slugifyVietnamese(name);

  if (!isValidSlug(rawSlug)) {
    return {
      ok: false,
      error:
        "Mã đường dẫn (slug) của công ty không hợp lệ. Chỉ dùng chữ thường không dấu, số và dấu gạch ngang.",
    };
  }

  return {
    ok: true,
    data: {
      slug: rawSlug,
      prefixLine,
      name,
    },
  };
}

export function validateInvitationInput(
  raw: unknown
): { ok: true; data: InvitationInput } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Dữ liệu không hợp lệ." };
  }

  const body = raw as Record<string, unknown>;
  const recipientType: RecipientType =
    body.recipientType === "individual" ? "individual" : "company";
  const displayName = cleanString(body.displayName, 200);
  const prefixLine = cleanString(body.prefixLine, 180);
  const subtitle = cleanString(body.subtitle, 200);
  const salutation = cleanString(body.salutation, 80) || "Kính mời";
  const invitationLine = cleanString(body.invitationLine, 600);
  const isActive = typeof body.isActive === "boolean" ? body.isActive : true;

  let companyId: string | null = null;
  if (typeof body.companyId === "string" && /^\d+$/.test(body.companyId.trim())) {
    companyId = body.companyId.trim();
  } else if (
    typeof body.companyId === "number" &&
    Number.isInteger(body.companyId) &&
    body.companyId > 0
  ) {
    companyId = String(body.companyId);
  }

  if (!displayName) {
    return {
      ok: false,
      error:
        recipientType === "company"
          ? "Vui lòng nhập tên công ty chính."
          : "Vui lòng nhập họ và tên người nhận.",
    };
  }

  const rawSlug =
    typeof body.slug === "string" && body.slug.trim()
      ? slugifyVietnamese(body.slug)
      : slugifyVietnamese(displayName);

  if (!isValidSlug(rawSlug)) {
    return {
      ok: false,
      error:
        "Đường dẫn (slug) không hợp lệ. Chỉ dùng chữ thường không dấu, số và dấu gạch ngang (tối thiểu 2 ký tự).",
    };
  }

  return {
    ok: true,
    data: {
      companyId,
      slug: rawSlug,
      recipientType,
      salutation,
      prefixLine,
      displayName,
      subtitle,
      invitationLine,
      isActive,
    },
  };
}
