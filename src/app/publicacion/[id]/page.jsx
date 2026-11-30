import { supabase } from '@/config/supabase';
import { notFound, permanentRedirect } from 'next/navigation';
import { getMiniWebPath } from '@/utils/slugUtils';
import { isDemoBusiness } from '@/utils/seoData';

export const revalidate = 300;

/**
 * Consolidación canónica: toda solicitud a /publicacion/[id] redirige permanentemente (HTTP 308)
 * hacia la Mini-Web canónica /c/[slug] para eliminar canibalización y duplicación de contenido.
 */
export default async function LegacyPublicationRedirectPage({ params }) {
  const { id } = await params;

  const { data: business, error } = await supabase
    .from('businesses')
    .select('id, name')
    .eq('id', id)
    .maybeSingle();

  if (error || !business || isDemoBusiness(business)) {
    notFound();
  }

  permanentRedirect(getMiniWebPath(business));
}
