-- ==============================================================================
-- Migración de Supabase para DirectorioPY: Catálogo / Menú Digital con pedidos WA
-- Agrega columna `catalog` (JSONB) y amplía la RPC segura del panel /admin
-- Ejecutar en Supabase -> SQL Editor -> New query -> Run
-- ==============================================================================

ALTER TABLE businesses
  ADD COLUMN IF NOT EXISTS catalog jsonb DEFAULT '[]'::jsonb;

-- Eliminar la versión anterior de 11 parámetros para evitar sobrecarga ambigua en PostgREST
DROP FUNCTION IF EXISTS admin_update_business_crm(
  bigint, text, text, timestamptz, timestamptz, boolean, boolean, text, boolean, timestamptz, boolean
);

-- Reemplaza/actualiza la función segura de /admin para soportar catálogo, logo e Instagram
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
  p_clear_expires boolean DEFAULT false,
  p_catalog jsonb DEFAULT NULL,
  p_instagram text DEFAULT NULL,
  p_image text DEFAULT NULL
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
    END,
    catalog = COALESCE(p_catalog, catalog),
    instagram = COALESCE(p_instagram, instagram),
    image = COALESCE(p_image, image)
  WHERE id = p_id
  RETURNING * INTO v_row;

  RETURN to_jsonb(v_row);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
