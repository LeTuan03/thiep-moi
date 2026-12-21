-- Schema PostgreSQL cho hệ thống quản lý công ty & cá nhân trong công ty
-- Chạy file này trong Supabase SQL Editor hoặc Neon SQL Editor.
-- Ngoài ra, ứng dụng cũng tự chạy migration idempotent khi kết nối lần đầu.

CREATE TABLE IF NOT EXISTS companies (
  id BIGSERIAL PRIMARY KEY,
  slug VARCHAR(120) NOT NULL UNIQUE,
  prefix_line VARCHAR(180) NOT NULL DEFAULT '',
  name VARCHAR(200) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_companies_created_at ON companies (created_at DESC);

CREATE TABLE IF NOT EXISTS invitations (
  id BIGSERIAL PRIMARY KEY,
  company_id BIGINT REFERENCES companies(id) ON DELETE SET NULL,
  slug VARCHAR(120) NOT NULL UNIQUE,
  recipient_type VARCHAR(20) NOT NULL DEFAULT 'company'
    CHECK (recipient_type IN ('company', 'individual')),
  salutation VARCHAR(80) NOT NULL DEFAULT 'Kính mời',
  prefix_line VARCHAR(180) NOT NULL DEFAULT '',
  display_name VARCHAR(200) NOT NULL,
  subtitle VARCHAR(200) NOT NULL DEFAULT '',
  invitation_line TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Upgrade an toàn nếu bảng invitations đã tồn tại từ bản trước
ALTER TABLE invitations
  ADD COLUMN IF NOT EXISTS company_id BIGINT REFERENCES companies(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_invitations_company_id ON invitations (company_id);
CREATE INDEX IF NOT EXISTS idx_invitations_type ON invitations (recipient_type);
CREATE INDEX IF NOT EXISTS idx_invitations_active ON invitations (is_active);
CREATE INDEX IF NOT EXISTS idx_invitations_created_at ON invitations (created_at DESC);

CREATE TABLE IF NOT EXISTS site_settings (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Dữ liệu mẫu khớp với thiệp hiện tại
INSERT INTO companies (slug, prefix_line, name)
VALUES ('bbe-viet-nam', 'CÔNG TY CỔ PHẦN ĐẦU TƯ', 'BBE VIỆT NAM')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO invitations (
  company_id,
  slug,
  recipient_type,
  salutation,
  prefix_line,
  display_name,
  subtitle,
  invitation_line,
  is_active
)
SELECT
  c.id,
  'bbe-viet-nam',
  'company',
  'Kính mời',
  c.prefix_line,
  c.name,
  '',
  '',
  TRUE
FROM companies c
WHERE c.slug = 'bbe-viet-nam'
ON CONFLICT (slug) DO NOTHING;
