-- ============================================================
-- 高齢者ライフサポートシステム 初期スキーマ
-- ============================================================

-- moddatetime 拡張 (updated_at 自動更新)
CREATE EXTENSION IF NOT EXISTS moddatetime SCHEMA extensions;

-- ============================================================
-- ENUM 型
-- ============================================================
CREATE TYPE care_level_enum AS ENUM (
  'support1', 'support2',
  'care1', 'care2', 'care3', 'care4', 'care5'
);

CREATE TYPE client_status_enum AS ENUM (
  'active', 'suspended', 'discharged'
);

CREATE TYPE schedule_status_enum AS ENUM (
  'scheduled', 'completed', 'cancelled', 'missed'
);

CREATE TYPE invoice_status_enum AS ENUM (
  'draft', 'issued', 'paid', 'overdue'
);

CREATE TYPE emergency_severity_enum AS ENUM (
  'low', 'medium', 'high', 'critical'
);

-- ============================================================
-- users (auth.users 拡張プロフィール)
-- ============================================================
CREATE TABLE public.users (
  id            UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role          TEXT        NOT NULL CHECK (role IN ('admin', 'staff', 'family')),
  name          TEXT        NOT NULL,
  name_kana     TEXT,
  phone         TEXT,
  line_user_id  TEXT,
  avatar_url    TEXT,
  is_active     BOOLEAN     NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION extensions.moddatetime(updated_at);

-- auth.users 登録時に自動でプロフィール行を作成
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO public.users (id, role, name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'role', 'family'),
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.email)
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- clients (利用者)
-- ============================================================
CREATE TABLE public.clients (
  id                      UUID              PRIMARY KEY DEFAULT gen_random_uuid(),
  name                    TEXT              NOT NULL,
  name_kana               TEXT,
  birth_date              DATE              NOT NULL,
  gender                  TEXT              CHECK (gender IN ('male', 'female', 'other')),
  postal_code             TEXT,
  prefecture              TEXT              NOT NULL DEFAULT '茨城県',
  city                    TEXT              NOT NULL,
  address_line            TEXT,
  phone                   TEXT,
  care_level              care_level_enum,
  care_manager_name       TEXT,
  care_manager_phone      TEXT,
  medical_notes           TEXT,
  medications             TEXT,
  allergy_notes           TEXT,
  emergency_contact_name  TEXT,
  emergency_contact_phone TEXT,
  service_start_date      DATE,
  status                  client_status_enum NOT NULL DEFAULT 'active',
  photo_url               TEXT,
  notes                   TEXT,
  created_at              TIMESTAMPTZ       NOT NULL DEFAULT now(),
  updated_at              TIMESTAMPTZ       NOT NULL DEFAULT now()
);

CREATE TRIGGER clients_updated_at
  BEFORE UPDATE ON public.clients
  FOR EACH ROW EXECUTE FUNCTION extensions.moddatetime(updated_at);

-- ============================================================
-- family_members (家族)
-- ============================================================
CREATE TABLE public.family_members (
  id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id         UUID        NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  user_id           UUID        REFERENCES public.users(id) ON DELETE SET NULL,
  name              TEXT        NOT NULL,
  name_kana         TEXT,
  relationship      TEXT        NOT NULL,
  phone             TEXT,
  email             TEXT,
  line_user_id      TEXT,
  is_primary        BOOLEAN     NOT NULL DEFAULT false,
  notify_visit      BOOLEAN     NOT NULL DEFAULT true,
  notify_emergency  BOOLEAN     NOT NULL DEFAULT true,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER family_members_updated_at
  BEFORE UPDATE ON public.family_members
  FOR EACH ROW EXECUTE FUNCTION extensions.moddatetime(updated_at);

CREATE INDEX idx_family_members_client ON public.family_members(client_id);
CREATE INDEX idx_family_members_user   ON public.family_members(user_id);

-- ============================================================
-- staff_assignments (担当割り当て)
-- ============================================================
CREATE TABLE public.staff_assignments (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_id    UUID        NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  client_id   UUID        NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  is_primary  BOOLEAN     NOT NULL DEFAULT false,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (staff_id, client_id)
);

CREATE INDEX idx_staff_assignments_staff  ON public.staff_assignments(staff_id);
CREATE INDEX idx_staff_assignments_client ON public.staff_assignments(client_id);

-- ============================================================
-- schedules (訪問予定)
-- ============================================================
CREATE TABLE public.schedules (
  id                    UUID                  PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id             UUID                  NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  staff_id              UUID                  REFERENCES public.users(id) ON DELETE SET NULL,
  scheduled_at          TIMESTAMPTZ           NOT NULL,
  duration_minutes      INTEGER               NOT NULL DEFAULT 60,
  service_type          TEXT                  NOT NULL,
  status                schedule_status_enum  NOT NULL DEFAULT 'scheduled',
  recurrence_rule       TEXT,
  parent_schedule_id    UUID                  REFERENCES public.schedules(id) ON DELETE SET NULL,
  notes                 TEXT,
  remind_before_minutes INTEGER               DEFAULT 60,
  created_at            TIMESTAMPTZ           NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ           NOT NULL DEFAULT now()
);

CREATE TRIGGER schedules_updated_at
  BEFORE UPDATE ON public.schedules
  FOR EACH ROW EXECUTE FUNCTION extensions.moddatetime(updated_at);

CREATE INDEX idx_schedules_client ON public.schedules(client_id, scheduled_at);
CREATE INDEX idx_schedules_staff  ON public.schedules(staff_id, scheduled_at);

-- ============================================================
-- visit_records (訪問記録)
-- ============================================================
CREATE TABLE public.visit_records (
  id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id         UUID        NOT NULL REFERENCES public.clients(id),
  staff_id          UUID        NOT NULL REFERENCES public.users(id),
  schedule_id       UUID        REFERENCES public.schedules(id) ON DELETE SET NULL,
  visited_at        TIMESTAMPTZ NOT NULL,
  ended_at          TIMESTAMPTZ,
  duration_minutes  INTEGER,
  health_condition  TEXT        CHECK (health_condition IN ('good', 'normal', 'poor', 'emergency')),
  body_temperature  NUMERIC(4,1),
  blood_pressure_s  INTEGER,
  blood_pressure_d  INTEGER,
  pulse             INTEGER,
  services_provided TEXT[],
  meal_condition    TEXT,
  sleep_condition   TEXT,
  notes             TEXT,
  photo_urls        TEXT[],
  is_billed         BOOLEAN     NOT NULL DEFAULT false,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER visit_records_updated_at
  BEFORE UPDATE ON public.visit_records
  FOR EACH ROW EXECUTE FUNCTION extensions.moddatetime(updated_at);

CREATE INDEX idx_visit_records_client ON public.visit_records(client_id, visited_at DESC);
CREATE INDEX idx_visit_records_staff  ON public.visit_records(staff_id, visited_at DESC);

-- ============================================================
-- invoices (請求書)
-- ============================================================
CREATE TABLE public.invoices (
  id             UUID                 PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id      UUID                 NOT NULL REFERENCES public.clients(id),
  billing_month  DATE                 NOT NULL,
  subtotal       NUMERIC(10,0)        NOT NULL DEFAULT 0,
  tax_amount     NUMERIC(10,0)        NOT NULL DEFAULT 0,
  total_amount   NUMERIC(10,0)        NOT NULL DEFAULT 0,
  status         invoice_status_enum  NOT NULL DEFAULT 'draft',
  issued_at      TIMESTAMPTZ,
  due_date       DATE,
  paid_at        TIMESTAMPTZ,
  pdf_url        TEXT,
  notes          TEXT,
  created_at     TIMESTAMPTZ          NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ          NOT NULL DEFAULT now(),
  UNIQUE (client_id, billing_month)
);

CREATE TRIGGER invoices_updated_at
  BEFORE UPDATE ON public.invoices
  FOR EACH ROW EXECUTE FUNCTION extensions.moddatetime(updated_at);

CREATE TABLE public.invoice_items (
  id              UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id      UUID          NOT NULL REFERENCES public.invoices(id) ON DELETE CASCADE,
  visit_record_id UUID          REFERENCES public.visit_records(id) ON DELETE SET NULL,
  service_name    TEXT          NOT NULL,
  quantity        NUMERIC(8,2)  NOT NULL DEFAULT 1,
  unit_price      NUMERIC(10,0) NOT NULL,
  amount          NUMERIC(10,0) NOT NULL
);

CREATE INDEX idx_invoice_items_invoice ON public.invoice_items(invoice_id);

-- ============================================================
-- notifications (通知ログ)
-- ============================================================
CREATE TABLE public.notifications (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_id UUID        NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  client_id    UUID        REFERENCES public.clients(id) ON DELETE CASCADE,
  type         TEXT        NOT NULL CHECK (type IN (
                 'visit_complete', 'visit_reminder', 'emergency', 'invoice_issued', 'system')),
  channel      TEXT        NOT NULL CHECK (channel IN ('line', 'email', 'push')),
  title        TEXT,
  message      TEXT        NOT NULL,
  status       TEXT        NOT NULL DEFAULT 'pending'
                 CHECK (status IN ('pending', 'sent', 'failed', 'read')),
  sent_at      TIMESTAMPTZ,
  read_at      TIMESTAMPTZ,
  error_msg    TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_notifications_recipient ON public.notifications(recipient_id, created_at DESC);

-- ============================================================
-- emergency_logs (緊急連絡)
-- ============================================================
CREATE TABLE public.emergency_logs (
  id            UUID                    PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id     UUID                    NOT NULL REFERENCES public.clients(id),
  reporter_id   UUID                    NOT NULL REFERENCES public.users(id),
  severity      emergency_severity_enum NOT NULL,
  description   TEXT                    NOT NULL,
  actions_taken TEXT,
  occurred_at   TIMESTAMPTZ             NOT NULL DEFAULT now(),
  resolved_at   TIMESTAMPTZ,
  is_resolved   BOOLEAN                 NOT NULL DEFAULT false,
  notified_at   TIMESTAMPTZ,
  created_at    TIMESTAMPTZ             NOT NULL DEFAULT now()
);

CREATE INDEX idx_emergency_logs_client ON public.emergency_logs(client_id, occurred_at DESC);

-- ============================================================
-- ヘルパー関数
-- ============================================================
CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS TEXT LANGUAGE sql SECURITY DEFINER STABLE AS $$
  SELECT role FROM public.users WHERE id = auth.uid();
$$;
