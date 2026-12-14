-- ==============================================================================
-- Migración de Supabase para DirectorioPY: Mini-CRM en /admin
-- Agrega estado comercial, historial de contacto, seguimiento y notas internas
-- Ejecutar en Supabase -> SQL Editor -> New query -> Run
-- ==============================================================================

ALTER TABLE businesses
  ADD COLUMN IF NOT EXISTS crm_status text DEFAULT 'sin_contactar',
  ADD COLUMN IF NOT EXISTS last_contacted_at timestamptz,
  ADD COLUMN IF NOT EXISTS follow_up_at timestamptz,
  ADD COLUMN IF NOT EXISTS crm_notes text DEFAULT '',
  ADD COLUMN IF NOT EXISTS contact_count integer DEFAULT 0;

-- Inicializar comercios pagos existentes como 'cliente_pro' si siguen en 'sin_contactar'
UPDATE businesses
SET crm_status = 'cliente_pro'
WHERE plan IN ('pro', 'pro_trimestral', 'premium')
  AND (crm_status IS NULL OR crm_status = 'sin_contactar');

-- Índice para acelerar filtros del CRM por estado y fecha de seguimiento
CREATE INDEX IF NOT EXISTS idx_businesses_crm_status ON businesses (crm_status);
CREATE INDEX IF NOT EXISTS idx_businesses_follow_up_at ON businesses (follow_up_at);

-- Función segura para que el servidor de /admin actualice CRM y planes incluso con RLS activo
CREATE OR REPLACE FUNCTION admin_update_business_crm(
  p_id bigint,
  p_crm_status text DEFAULT NULL,
  p_crm_notes text DEFAULT NULL,
  p_last_contacted_at timestamptz DEFAULT NULL,
  p_follow_up_at timestamptz DEFAULT NULL,
  p_clear_follow_up boolean DEFAULT false,
  p_increment_contact boolean DEFAULT false,
  p_plan text DEFAULT NULL,
  p_is_verified boolean DEFAULT NULL,
  p_expires_at timestamptz DEFAULT NULL,
  p_clear_expires boolean DEFAULT false
)
RETURNS jsonb AS $$
DECLARE
  v_row businesses;
BEGIN
  UPDATE businesses
  SET
    crm_status = COALESCE(p_crm_status, crm_status),
    crm_notes = COALESCE(p_crm_notes, crm_notes),
    last_contacted_at = COALESCE(p_last_contacted_at, last_contacted_at),
    follow_up_at = CASE
      WHEN p_clear_follow_up THEN NULL
      ELSE COALESCE(p_follow_up_at, follow_up_at)
    END,
    contact_count = CASE
      WHEN p_increment_contact THEN COALESCE(contact_count, 0) + 1
      ELSE COALESCE(contact_count, 0)
    END,
    plan = COALESCE(p_plan, plan),
    "isVerified" = COALESCE(p_is_verified, "isVerified"),
    expires_at = CASE
      WHEN p_clear_expires THEN NULL
      ELSE COALESCE(p_expires_at, expires_at)
    END
  WHERE id = p_id
  RETURNING * INTO v_row;

  RETURN to_jsonb(v_row);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
