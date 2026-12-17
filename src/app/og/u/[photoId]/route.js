import { SITE_URL } from '@/utils/slugUtils';

// Proxy cacheable en el Edge para imágenes Unsplash usadas en Open Graph (WhatsApp/Meta).
// Evita parámetros query (&amp; en HTML) que algunos parsers de WhatsApp no decodifican
// y que hacían que Unsplash devolviera el original de >3 MB en lugar de un JPG liviano.
const PHOTO_ID_RE = /^photo-[a-zA-Z0-9-]+$/;

export async function GET(_request, { params }) {
  const { photoId: rawParam } = await params;
  const photoId = String(rawParam || '').replace(/\.jpe?g$/i, '');

  if (!PHOTO_ID_RE.test(photoId)) {
    return new Response('Not found', { status: 404 });
  }

  const upstreamUrl = `https://images.unsplash.com/${photoId}?fm=jpg&fit=crop&w=800&h=420&q=70`;

  try {
    const upstream = await fetch(upstreamUrl, {
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 86400 },
    });

    if (!upstream.ok) {
      return Response.redirect(`${SITE_URL}/og-image.jpg`, 302);
    }

    const buffer = await upstream.arrayBuffer();
    return new Response(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'image/jpeg',
        'Content-Length': String(buffer.byteLength),
        'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
      },
    });
  } catch {
    return Response.redirect(`${SITE_URL}/og-image.jpg`, 302);
  }
}
