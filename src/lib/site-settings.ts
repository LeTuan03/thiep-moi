import { cache } from "react";
import { ensureSchema, getPool, isDatabaseConfigured } from "@/lib/db";
import {
  DEFAULT_SITE_SETTINGS,
  mergeSiteSettings,
  type SiteSettings,
} from "@/lib/site-settings-types";

interface SiteSettingsRow {
  settings: unknown;
  updated_at: Date | string;
}

export interface SiteSettingsResult {
  settings: SiteSettings;
  updatedAt: string | null;
}

export const getSiteSettingsWithMeta = cache(
  async (): Promise<SiteSettingsResult> => {
    if (!isDatabaseConfigured()) {
      return { settings: DEFAULT_SITE_SETTINGS, updatedAt: null };
    }

    try {
      await ensureSchema();
      const result = await getPool().query<SiteSettingsRow>(
        `SELECT settings, updated_at
         FROM site_settings
         WHERE id = 1
         LIMIT 1`
      );

      const row = result.rows[0];
      if (!row) {
        return { settings: DEFAULT_SITE_SETTINGS, updatedAt: null };
      }

      return {
        settings: mergeSiteSettings(row.settings),
        updatedAt:
          row.updated_at instanceof Date
            ? row.updated_at.toISOString()
            : String(row.updated_at),
      };
    } catch (error) {
      console.error("Failed to load site settings, using defaults:", error);
      return { settings: DEFAULT_SITE_SETTINGS, updatedAt: null };
    }
  }
);

export async function getSiteSettings(): Promise<SiteSettings> {
  const { settings } = await getSiteSettingsWithMeta();
  return settings;
}

export async function getSiteSettingsForAdmin(): Promise<SiteSettingsResult> {
  await ensureSchema();
  const result = await getPool().query<SiteSettingsRow>(
    `SELECT settings, updated_at
     FROM site_settings
     WHERE id = 1
     LIMIT 1`
  );

  const row = result.rows[0];
  if (!row) {
    return { settings: DEFAULT_SITE_SETTINGS, updatedAt: null };
  }

  return {
    settings: mergeSiteSettings(row.settings),
    updatedAt:
      row.updated_at instanceof Date
        ? row.updated_at.toISOString()
        : String(row.updated_at),
  };
}

export async function saveSiteSettings(
  settings: SiteSettings
): Promise<SiteSettingsResult> {
  await ensureSchema();
  const result = await getPool().query<SiteSettingsRow>(
    `INSERT INTO site_settings (id, settings, updated_at)
     VALUES (1, $1::jsonb, NOW())
     ON CONFLICT (id) DO UPDATE
       SET settings = EXCLUDED.settings,
           updated_at = NOW()
     RETURNING settings, updated_at`,
    [JSON.stringify(settings)]
  );

  const row = result.rows[0];
  return {
    settings: mergeSiteSettings(row.settings),
    updatedAt:
      row.updated_at instanceof Date
        ? row.updated_at.toISOString()
        : String(row.updated_at),
  };
}

export async function resetSiteSettings(): Promise<SiteSettingsResult> {
  await ensureSchema();
  await getPool().query(`DELETE FROM site_settings WHERE id = 1`);
  return { settings: DEFAULT_SITE_SETTINGS, updatedAt: null };
}
