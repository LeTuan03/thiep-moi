import { INVITATION_DATA } from "@/lib/invitation-data";

export interface SiteSettings {
  organizer: {
    brand: string;
    fullName: string;
    shortName: string;
    taxCode: string;
  };
  defaultRecipient: {
    salutation: string;
    prefixLine: string;
    displayName: string;
    invitationLine: string;
  };
  header: {
    greeting: string;
    title: string;
    subtitle: string;
    envelopeBadge: string;
  };
  event: {
    name: string;
    shortLabel: string;
    displayTitle: string;
    time: string;
    dateText: string;
    shortDate: string;
    year: string;
  };
  location: {
    label: string;
    venueName: string;
    address: string;
    googleMapsUrl: string;
    qrUrl: string;
    qrLabel: string;
  };
  closing: {
    wishes: string;
    note: string;
    role: string;
    signatory: string;
  };
  assets: {
    logo: string;
    ogImage: string;
    bow: string;
    ribbon: string;
    thuMoi: string;
    eventTitle: string;
    swirlLeft: string;
    swirlRight: string;
    crown: string;
    divider: string;
    stampSignature: string;
    qrCode: string;
  };
}

export type SiteSettingsAssetKey = keyof SiteSettings["assets"];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  organizer: {
    brand: INVITATION_DATA.organizer.brand,
    fullName: INVITATION_DATA.organizer.fullName,
    shortName: INVITATION_DATA.organizer.shortName,
    taxCode: INVITATION_DATA.organizer.taxCode,
  },
  defaultRecipient: {
    salutation: INVITATION_DATA.recipient.salutation,
    prefixLine: "CÔNG TY CỔ PHẦN ĐẦU TƯ",
    displayName: "BBE VIỆT NAM",
    invitationLine: INVITATION_DATA.recipient.invitationLine,
  },
  header: {
    greeting: INVITATION_DATA.header.greeting,
    title: INVITATION_DATA.header.title,
    subtitle: INVITATION_DATA.header.subtitle,
    envelopeBadge: "Thiệp mời điện tử",
  },
  event: {
    name: INVITATION_DATA.event.name,
    shortLabel: "Tiệc tất niên 2026",
    displayTitle: "Tiệc tất niên & Lễ tổng kết năm 2026",
    time: INVITATION_DATA.event.time,
    dateText: INVITATION_DATA.event.dateText,
    shortDate: "16/01/2027",
    year: INVITATION_DATA.event.year,
  },
  location: {
    label: INVITATION_DATA.location.label,
    venueName: INVITATION_DATA.location.venueName,
    address: INVITATION_DATA.location.address,
    googleMapsUrl: INVITATION_DATA.location.googleMapsUrl,
    qrUrl: INVITATION_DATA.location.qrUrl,
    qrLabel: INVITATION_DATA.location.qrLabel,
  },
  closing: {
    wishes: INVITATION_DATA.closing.wishes,
    note: "Hân hạnh được chào đón Quý Đối tác tại sự kiện.",
    role: INVITATION_DATA.closing.role,
    signatory: INVITATION_DATA.closing.signatory,
  },
  assets: {
    logo: INVITATION_DATA.assets.logo,
    ogImage: "/og-image.png",
    bow: INVITATION_DATA.assets.bow,
    ribbon: INVITATION_DATA.assets.ribbon,
    thuMoi: INVITATION_DATA.assets.thuMoi,
    eventTitle: INVITATION_DATA.assets.eventTitle,
    swirlLeft: INVITATION_DATA.assets.swirlLeft,
    swirlRight: INVITATION_DATA.assets.swirlRight,
    crown: INVITATION_DATA.assets.crown,
    divider: INVITATION_DATA.assets.divider,
    stampSignature: INVITATION_DATA.assets.stampSignature,
    qrCode: INVITATION_DATA.assets.qrCode,
  },
};

export const MAX_IMAGE_DATA_URL_LENGTH = 2_800_000; // ~2 MB binary image
const DATA_IMAGE_REGEX =
  /^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);base64,[A-Za-z0-9+/=]+$/i;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readText(
  source: Record<string, unknown> | undefined,
  key: string,
  fallback: string,
  maxLength: number,
  allowEmpty = false
): string {
  const value = source?.[key];
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim().slice(0, maxLength);
  if (!trimmed && !allowEmpty) return fallback;
  return trimmed;
}

export function isValidImageSrc(value: string): boolean {
  if (!value) return true;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  if (DATA_IMAGE_REGEX.test(value)) {
    return value.length <= MAX_IMAGE_DATA_URL_LENGTH;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function isValidHttpOrRelativeUrl(value: string): boolean {
  if (!value) return true;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Only non-data URLs work reliably for Open Graph crawlers (Facebook, Zalo, Twitter).
 */
export function getSafeOgImageUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "/og-image.png";
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return trimmed;
    }
  } catch {
    // Fallback below
  }
  return "/og-image.png";
}

export function mergeSiteSettings(raw: unknown): SiteSettings {
  const root = isRecord(raw) ? raw : {};
  const organizer = isRecord(root.organizer) ? root.organizer : undefined;
  const defaultRecipient = isRecord(root.defaultRecipient)
    ? root.defaultRecipient
    : undefined;
  const header = isRecord(root.header) ? root.header : undefined;
  const event = isRecord(root.event) ? root.event : undefined;
  const location = isRecord(root.location) ? root.location : undefined;
  const closing = isRecord(root.closing) ? root.closing : undefined;
  const assets = isRecord(root.assets) ? root.assets : undefined;

  const d = DEFAULT_SITE_SETTINGS;

  const readAsset = (key: SiteSettingsAssetKey): string => {
    const rawValue = assets?.[key];
    if (typeof rawValue !== "string") return d.assets[key];
    const trimmed = rawValue.trim();
    if (!isValidImageSrc(trimmed)) return d.assets[key];
    return trimmed;
  };

  const readLink = (key: "googleMapsUrl" | "qrUrl"): string => {
    const rawValue = location?.[key];
    if (typeof rawValue !== "string") return d.location[key];
    const trimmed = rawValue.trim().slice(0, 1000);
    if (!isValidHttpOrRelativeUrl(trimmed)) return d.location[key];
    return trimmed;
  };

  return {
    organizer: {
      brand: readText(organizer, "brand", d.organizer.brand, 120),
      fullName: readText(organizer, "fullName", d.organizer.fullName, 240),
      shortName: readText(
        organizer,
        "shortName",
        d.organizer.shortName,
        180,
        true
      ),
      taxCode: readText(organizer, "taxCode", d.organizer.taxCode, 60, true),
    },
    defaultRecipient: {
      salutation: readText(
        defaultRecipient,
        "salutation",
        d.defaultRecipient.salutation,
        80
      ),
      prefixLine: readText(
        defaultRecipient,
        "prefixLine",
        d.defaultRecipient.prefixLine,
        180,
        true
      ),
      displayName: readText(
        defaultRecipient,
        "displayName",
        d.defaultRecipient.displayName,
        200
      ),
      invitationLine: readText(
        defaultRecipient,
        "invitationLine",
        d.defaultRecipient.invitationLine,
        600
      ),
    },
    header: {
      greeting: readText(header, "greeting", d.header.greeting, 160),
      title: readText(header, "title", d.header.title, 120),
      subtitle: readText(header, "subtitle", d.header.subtitle, 120, true),
      envelopeBadge: readText(
        header,
        "envelopeBadge",
        d.header.envelopeBadge,
        120,
        true
      ),
    },
    event: {
      name: readText(event, "name", d.event.name, 240),
      shortLabel: readText(
        event,
        "shortLabel",
        d.event.shortLabel,
        120,
        true
      ),
      displayTitle: readText(
        event,
        "displayTitle",
        d.event.displayTitle,
        200,
        true
      ),
      time: readText(event, "time", d.event.time, 80),
      dateText: readText(event, "dateText", d.event.dateText, 180),
      shortDate: readText(event, "shortDate", d.event.shortDate, 60, true),
      year: readText(event, "year", d.event.year, 20, true),
    },
    location: {
      label: readText(location, "label", d.location.label, 80, true),
      venueName: readText(location, "venueName", d.location.venueName, 200),
      address: readText(location, "address", d.location.address, 400),
      googleMapsUrl: readLink("googleMapsUrl"),
      qrUrl: readLink("qrUrl"),
      qrLabel: readText(location, "qrLabel", d.location.qrLabel, 80, true),
    },
    closing: {
      wishes: readText(closing, "wishes", d.closing.wishes, 240, true),
      note: readText(closing, "note", d.closing.note, 300, true),
      role: readText(closing, "role", d.closing.role, 120, true),
      signatory: readText(closing, "signatory", d.closing.signatory, 160, true),
    },
    assets: {
      logo: readAsset("logo"),
      ogImage: readAsset("ogImage"),
      bow: readAsset("bow"),
      ribbon: readAsset("ribbon"),
      thuMoi: readAsset("thuMoi"),
      eventTitle: readAsset("eventTitle"),
      swirlLeft: readAsset("swirlLeft"),
      swirlRight: readAsset("swirlRight"),
      crown: readAsset("crown"),
      divider: readAsset("divider"),
      stampSignature: readAsset("stampSignature"),
      qrCode: readAsset("qrCode"),
    },
  };
}

const ASSET_LABELS: Record<SiteSettingsAssetKey, string> = {
  logo: "Logo công ty",
  ogImage: "Ảnh chia sẻ (OG Image)",
  bow: "Nơ vàng mở thiệp",
  ribbon: "Dải ruy-băng vàng",
  thuMoi: "Chữ thư pháp Thư mời",
  eventTitle: "Chữ thư pháp tiêu đề sự kiện",
  swirlLeft: "Hoa văn trái",
  swirlRight: "Hoa văn phải",
  crown: "Họa tiết vương miện địa điểm",
  divider: "Họa tiết ngăn cách",
  stampSignature: "Con dấu & chữ ký",
  qrCode: "Mã QR vị trí sự kiện",
};

export function validateSiteSettingsInput(
  raw: unknown
): { ok: true; data: SiteSettings } | { ok: false; error: string } {
  if (!isRecord(raw)) {
    return { ok: false, error: "Dữ liệu cài đặt không hợp lệ." };
  }

  const assetsRaw = isRecord(raw.assets) ? raw.assets : undefined;
  if (assetsRaw) {
    for (const key of Object.keys(ASSET_LABELS) as SiteSettingsAssetKey[]) {
      const value = assetsRaw[key];
      if (value === undefined) continue;
      if (typeof value !== "string") {
        return {
          ok: false,
          error: `${ASSET_LABELS[key]} phải là đường dẫn hoặc dữ liệu ảnh hợp lệ.`,
        };
      }
      const trimmed = value.trim();
      if (!isValidImageSrc(trimmed)) {
        if (
          trimmed.startsWith("data:image/") &&
          trimmed.length > MAX_IMAGE_DATA_URL_LENGTH
        ) {
          return {
            ok: false,
            error: `${ASSET_LABELS[key]} vượt quá dung lượng tối đa (~2MB). Vui lòng nén ảnh nhỏ hơn hoặc dùng URL.`,
          };
        }
        return {
          ok: false,
          error: `${ASSET_LABELS[key]} không đúng định dạng (chỉ chấp nhận /duong-dan, http(s):// hoặc ảnh tải lên PNG/JPG/WebP/SVG/GIF).`,
        };
      }
    }
  }

  const locationRaw = isRecord(raw.location) ? raw.location : undefined;
  if (locationRaw) {
    if (
      typeof locationRaw.googleMapsUrl === "string" &&
      !isValidHttpOrRelativeUrl(locationRaw.googleMapsUrl.trim())
    ) {
      return {
        ok: false,
        error: "Link Google Maps phải bắt đầu bằng https:// hoặc http://.",
      };
    }
    if (
      typeof locationRaw.qrUrl === "string" &&
      !isValidHttpOrRelativeUrl(locationRaw.qrUrl.trim())
    ) {
      return {
        ok: false,
        error: "Link khi nhấn mã QR phải bắt đầu bằng https:// hoặc http://.",
      };
    }
  }

  const merged = mergeSiteSettings(raw);
  if (!merged.organizer.brand.trim()) {
    return { ok: false, error: "Vui lòng nhập tên thương hiệu." };
  }
  if (!merged.event.name.trim()) {
    return { ok: false, error: "Vui lòng nhập tên sự kiện." };
  }

  return { ok: true, data: merged };
}

export function formatDefaultRecipientFullName(settings: SiteSettings): string {
  return [
    settings.defaultRecipient.prefixLine.trim(),
    settings.defaultRecipient.displayName.trim(),
  ]
    .filter(Boolean)
    .join(" ");
}
