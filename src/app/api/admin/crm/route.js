import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { isAdminRequestAuthenticated } from '@/utils/adminAuth';
import { sanitizeCatalogItems } from '@/utils/catalogUtils';

const VALID_CRM_STATUSES = new Set([
  'sin_contactar',
  'contactado',
  'respondio',
  'interesado',
  'cliente_pro',
  'no_interesado',
]);

const VALID_PLANS = new Set(['free', 'pro', 'pro_trimestral', 'premium']);

function getServerSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

export async function PATCH(request) {
  if (!isAdminRequestAuthenticated(request)) {
    return NextResponse.json({ ok: false, error: 'No autorizado' }, { status: 401 });
  }

  const supabase = getServerSupabase();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: 'Supabase no configurado' }, { status: 500 });
  }

  try {
    const body = await request.json();
    const id = body?.id;
    if (id === undefined || id === null || id === '') {
      return NextResponse.json({ ok: false, error: 'Falta id de comercio' }, { status: 400 });
    }

    const crmStatus =
      typeof body.crm_status === 'string' && VALID_CRM_STATUSES.has(body.crm_status)
        ? body.crm_status
        : null;
    const crmNotes = typeof body.crm_notes === 'string' ? body.crm_notes.slice(0, 1000) : null;
    const lastContactedAt =
      typeof body.last_contacted_at === 'string' ? body.last_contacted_at : null;
    const followUpAt = typeof body.follow_up_at === 'string' ? body.follow_up_at : null;
    const clearFollowUp = body.follow_up_at === null;
    const incrementContact = Boolean(body.increment_contact);
    const plan = typeof body.plan === 'string' && VALID_PLANS.has(body.plan) ? body.plan : null;
    const isVerified = typeof body.isVerified === 'boolean' ? body.isVerified : null;
    const expiresAt = typeof body.expires_at === 'string' ? body.expires_at : null;
    const clearExpires = body.expires_at === null;
    const hasCatalog = Array.isArray(body.catalog);
    const catalog = hasCatalog ? sanitizeCatalogItems(body.catalog) : null;
    const instagram = typeof body.instagram === 'string' ? body.instagram.trim().slice(0, 120) : null;
    const image = typeof body.image === 'string' ? body.image.trim().slice(0, 500000) : null;

    // 1. Intentar primero mediante la RPC SECURITY DEFINER (con soporte opcional de catálogo/perfil)
    const baseRpcArgs = {
      p_id: Number(id),
      p_crm_status: crmStatus,
      p_crm_notes: crmNotes,
      p_last_contacted_at: lastContactedAt,
      p_follow_up_at: followUpAt,
      p_clear_follow_up: clearFollowUp,
      p_increment_contact: incrementContact,
      p_plan: plan,
      p_is_verified: isVerified,
      p_expires_at: expiresAt,
      p_clear_expires: clearExpires,
    };

    const wantsExtendedRpc = hasCatalog || instagram !== null || image !== null;
    let rpcRes = await supabase.rpc(
      'admin_update_business_crm',
      wantsExtendedRpc
        ? {
            ...baseRpcArgs,
            p_catalog: catalog,
            p_instagram: instagram,
            p_image: image,
          }
        : baseRpcArgs
    );

    // Si la RPC extendida aún no se migró pero no estamos tocando catálogo/perfil, reintentar firma clásica
    if (rpcRes.error && !wantsExtendedRpc) {
      rpcRes = await supabase.rpc('admin_update_business_crm', baseRpcArgs);
    }

    if (!rpcRes.error && rpcRes.data) {
      return NextResponse.json({ ok: true, business: rpcRes.data });
    }

    // 2. Fallback: UPDATE directo (por si existen las columnas pero no se actualizó la RPC)
    const directPayload = {};
    if (crmStatus !== null) directPayload.crm_status = crmStatus;
    if (crmNotes !== null) directPayload.crm_notes = crmNotes;
    if (lastContactedAt !== null) directPayload.last_contacted_at = lastContactedAt;
    if (clearFollowUp) directPayload.follow_up_at = null;
    else if (followUpAt !== null) directPayload.follow_up_at = followUpAt;
    if (plan !== null) directPayload.plan = plan;
    if (isVerified !== null) directPayload.isVerified = isVerified;
    if (clearExpires) directPayload.expires_at = null;
    else if (expiresAt !== null) directPayload.expires_at = expiresAt;
    if (hasCatalog) directPayload.catalog = catalog;
    if (instagram !== null) directPayload.instagram = instagram;
    if (image !== null) directPayload.image = image;

    if (Object.keys(directPayload).length > 0) {
      const { data, error } = await supabase
        .from('businesses')
        .update(directPayload)
        .eq('id', id)
        .select('*')
        .single();

      if (!error && data) {
        return NextResponse.json({ ok: true, business: data });
      }

      const msg = (error?.message || rpcRes.error?.message || '').toLowerCase();
      const needsCatalogMigration =
        hasCatalog &&
        (msg.includes('catalog') ||
          msg.includes('p_catalog') ||
          msg.includes('does not exist') ||
          msg.includes('schema cache'));
      const needsMigration =
        !needsCatalogMigration &&
        (msg.includes('crm_status') ||
          msg.includes('crm_notes') ||
          msg.includes('follow_up_at') ||
          msg.includes('admin_update_business_crm') ||
          msg.includes('does not exist') ||
          msg.includes('schema cache'));

      return NextResponse.json(
        {
          ok: false,
          needsMigration,
          needsCatalogMigration,
          error: error?.message || rpcRes.error?.message || 'No se pudo actualizar en Supabase',
        },
        { status: needsMigration || needsCatalogMigration ? 409 : 500 }
      );
    }

    return NextResponse.json({ ok: false, error: 'Sin cambios para aplicar' }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err?.message || 'Error interno en /api/admin/crm' },
      { status: 500 }
    );
  }
}
