# Auditoría SEO Integral Verificada — DirectorioPY (`https://www.directoriopy.com`)

**Fecha de auditoría:** 2026-11-30  
**Stack auditado:** Next.js `16.3.1` (App Router) · React `19.2.7` · Tailwind CSS `4` · Supabase · Vercel  
**Dominio canónico:** `https://www.directoriopy.com`  
**Metodología:** Auditoría multi-agente en paralelo (4 trabajadores especializados: SEO Técnico, Contenido/E-E-A-T, Enlazado Interno y Keywords/Competencia Paraguay) + **revisión y verificación independiente (`seo-verifier`)** contra el código fuente y respuestas HTTP/HTML/XML reales en producción.  
**Estado de ejecución:** Solo lectura — **sin modificaciones en `src/` ni `public/`**, cumpliendo la regla de revisar hallazgos antes de corregir.

---

## 1. Resumen Ejecutivo y Diagnóstico en Producción

### Hallazgo central
Hoy **los ~228 comercios activos en producción (Supabase) están prácticamente aislados de Googlebot** por una doble falla simultánea:
1. `https://www.directoriopy.com/sitemap.xml` devuelve **solo 4 URLs y 0 comercios** porque `src/app/sitemap.js:5` solicita la columna `businesses.updated_at`, que **no existe en Supabase** (HTTP 400 silencioso), y no tiene directiva de revalidación.
2. El HTML de la Home (`https://www.directoriopy.com/`) contiene **0 enlaces `<a href>` hacia comercios, rubros o ciudades**: las tarjetas, el Spotlight VIP, el mapa, los filtros y el Footer usan `onClick` / `router.push` / `<button>` (con 8 botones del Footer conectados a callbacks vacíos `() => {}`).

> **Distinción importante de datos:** En este reporte se distingue explícitamente el **inventario en producción en Supabase** (~228 comercios activos, donde se detectaron fichas con texto placeholder de scraping como ID `467`) del **catálogo semilla del repositorio** (`INITIAL_BUSINESSES` en `src/data/businesses.js`: 54 fichas `b2`–`b55`).

### Verificaciones en vivo contra `https://www.directoriopy.com`

| URL verificada | Estado HTTP | Observación verificada |
|---|---:|---|
| `https://www.directoriopy.com/` | `200` | HTML de **431,826 bytes**, TTFB 318–364 ms (`x-vercel-cache: MISS`), **0** `<link rel="canonical">`, **0** JSON-LD, **0** enlaces `<a href>` a `/c/` o `/publicacion/`, `<h1>` recién en byte `311,980` (dentro de `<div hidden id="S:0">` tras `<footer>`). |
| `http://directoriopy.com/` | `308 → 308 → 200` | Cadena de 2 saltos (`http://` → `https://directoriopy.com/` → `https://www.directoriopy.com/`). |
| `https://directoriopy.com/` | `308 → 200` | 1 salto directo hacia `https://www.directoriopy.com/`. |
| `https://www.directoriopy.com/robots.txt` | `200` | 91 bytes (`User-Agent: *`, `Allow: /`, `Disallow: /admin`, `Sitemap: ...`). Sin reglas para crawlers de IA ni `/api/`. |
| `https://www.directoriopy.com/sitemap.xml` | `200` | 755 bytes: **exactamente 4 URLs** (`/`, `/privacidad`, `/terminos`, `/contacto`) y **0 comercios**. |
| `https://www.directoriopy.com/og-image.jpg` | **`404`** | Archivo referenciado en `layout.jsx` y `publicacion/[id]/page.jsx`, pero **inexistente** en `public/`. |
| `https://www.directoriopy.com/llms.txt` | **`404`** | Sin archivo de contexto para buscadores de IA (GEO). |
| `https://www.directoriopy.com/favicon.ico` | **`404`** | Sin `<link rel="icon">` en HTML; `public/favicon.svg` (`200`) es el ícono morado genérico `#863bff`. |
| `https://www.directoriopy.com/api/og` | **`200` (Soft 404)** | Archivo legado de Vite (`api/og.js`) que devuelve cuerpo HTML 404 de Next.js con código `200`. |
| `https://www.directoriopy.com/publicacion/467` | `200` | Sin `<link rel="canonical">`, sin `noindex`, compitiendo contra `/c/taller-rr-467`. |
| `https://www.directoriopy.com/c/taller-rr-467` | `200` | Tiene `canonical`, pero expone descripción interna de scraping Google Places en `<meta description>` y JSON-LD. |
| `https://www.directoriopy.com/c/467` | `200` | No redirige (`308`) al slug canónico `/c/taller-rr-467`. |
| `https://www.directoriopy.com/c/taller-rr-467?muestra=1` | `200` | Sin `<meta name="robots" content="noindex, follow">`; expone banners comerciales de prospección. |
| `https://www.directoriopy.com/admin` | `200` | Sin `<meta name="robots" content="noindex, nofollow">` y contraseña validada en JS cliente. |

### Evaluación orientativa por pilar (basada en evidencia verificada)
*Guía cualitativa y cuantitativa de diagnóstico inicial (Core Web Vitals en campo quedan pendientes de PageSpeed Insights / GSC).*

| Categoría (Peso) | Estado | Rating |
|---|---|---|
| SEO Técnico (25%) | Bloqueadores críticos en sitemap, canonicals, OG 404, caché y AdSense placeholder | **Crítico (32/100)** |
| Calidad de Contenido y E-E-A-T (20%) | Fallas graves en verificación/reseñas + thin content en fichas + falta `/publicar-comercio` | **Pobre (38/100)** |
| SEO On-Page y Enlazado Interno (15%) | 0 enlaces HTML a fichas desde Home, 8 botones muertos en Footer, sin hubs rubro/ciudad | **Crítico (28/100)** |
| Datos Estructurados / Schema (15%) | 0 JSON-LD en Home; `LocalBusiness` incompleto en `/c/[slug]`; sin `BreadcrumbList` | **Pobre (42/100)** |
| Rendimiento / CWV (10%) | `revalidate = 0`, 432 KB HTML, `@import` Google Fonts duplicado, imágenes `unoptimized` *(campo pendiente)* | **Necesita mejora (48/100)** |
| Optimización de Imágenes (10%) | Sin `next.config.mjs`, `unoptimized` en URLs remotas, `<img>` nativos, activo de 867 KB | **Pobre (40/100)** |
| AI Search / GEO (5%) | Sin `llms.txt`, sin política explícita de bots IA, `<h1>` diferido tras `<Suspense>` | **Pobre (35/100)** |

---

## 2. Hallazgos Verificados Rankeados de Mayor a Menor Impacto

### Prioridad P0 — Críticos (Bloqueadores de indexación, confianza y seguridad)

#### P0-1. `sitemap.xml` roto en producción (0 comercios) + duplicación latente 2× + sin revalidación ni filtro demo
- **Severidad:** Crítico | **Confianza:** Confirmado
- **Evidencia:**
  - `src/app/sitemap.js:5` ejecuta `supabase.from('businesses').select('id, name, updated_at')` sin validar `error`. En producción Supabase responde HTTP 400 (`column businesses.updated_at does not exist`; sugiere `created_at`).
  - `https://www.directoriopy.com/sitemap.xml` devuelve solo 4 URLs congeladas desde el build (`2026-11-27`) y 0 comercios.
  - Además, `src/app/sitemap.js:10-23` tiene una **duplicación latente**: al corregir la columna, emitiría 2 URLs por comercio (`/c/[slug]` y `/publicacion/[id]`), carece de `export const revalidate` (Next.js 16 cachea `sitemap.js` por defecto; ver `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/01-metadata/sitemap.md`), no pagina >1000 filas y no filtra la ficha demo excluida en `src/app/page.jsx:20`.
- **Impacto:** Googlebot no descubre los ~228 comercios vía sitemap; y si solo se cambia la columna sin limpiar líneas 17–22, duplicaría todo el inventario.
- **Solución:** Cambiar `updated_at` → `created_at` validando `error`, emitir **solo `/c/[slug]`**, filtrar demos, añadir `export const revalidate = 3600;` y sumar los futuros hubs y `/publicar-comercio`.

#### P0-2. Orfandad total de comercios desde la Home (0 `<Link href>`) + 8 botones muertos en el Footer
- **Severidad:** Crítico | **Confianza:** Confirmado
- **Evidencia:**
  - `src/components/HomePageContent.jsx:170,306,321`: pasa `onSelectDetail={(b) => router.push(\`/publicacion/${b.id}\`)}` a `FeaturedSpotlight`, `MapView` y `BusinessCard`.
  - `src/components/BusinessCard.jsx:45,122,206`, `src/components/FeaturedSpotlight.jsx:79` y `src/components/MapView.jsx:235`: usan `<div onClick>`, `<h3 onClick>` y `<button onClick>` sin `<Link href>`. En producción `/` tiene **0 enlaces `<a href>`** a comercios.
  - `src/app/ClientLayout.jsx:159-162` pasa `onSelectCategory={() => {}}` y `onSelectCity={() => {}}` a `src/components/Footer.jsx:34-85`: **los 8 botones de rubros y ciudades del Footer no hacen absolutamente nada**.
- **Impacto:** La Home transfiere 0% de autoridad interna a los comercios (profundidad de rastreo ∞), rompe accesibilidad/clic derecho y degrada la UX global del Footer.
- **Solución:** Usar `<Link href={getMiniWebPath(business)}>` en tarjetas, spotlight y mapa; convertir el Footer en `<Link>` reales hacia `/rubro/*`, `/ciudad/*` y `/publicar-comercio` (separando ciudades hoy agrupadas como Lambaré y Encarnación).

#### P0-3. Canibalización entre `/c/[slug]`, `/publicacion/[id]`, `/c/[id]` y `?muestra=1` + falta de `canonical` en la mayoría de rutas
- **Severidad:** Crítico | **Confianza:** Confirmado
- **Evidencia:**
  - `src/app/publicacion/[id]/page.jsx:7-32,89-120` responde `200` sin `alternates.canonical` ni `noindex` y duplica el JSON-LD `LocalBusiness` de `src/app/c/[slug]/page.jsx:63-166`.
  - `src/app/c/[slug]/page.jsx:9-43` devuelve `200` para slugs no canónicos (`/c/467` o matches parciales `ilike`) sin redirigir al slug oficial `getBusinessSlug(business)`.
  - `src/app/c/[slug]/page.jsx:63-108` no lee `searchParams` en `generateMetadata`, dejando `?muestra=1` y `?preview=1` (que muestran banners comerciales de venta en `MiniWebClient.jsx:176-191,615-633`) indexables.
  - Sin `<link rel="canonical">` en `/`, `/?ciudad=...&categoria=...`, `/contacto`, `/privacidad`, `/terminos`, `/admin` y `/publicacion/[id]`.
- **Impacto:** Canibalización directa, dilución de backlinks/señales y riesgo de indexar enlaces de prospección o filtros repetitivos.
- **Solución:** Consolidar **100% en `/c/[slug]`** mediante `permanentRedirect` (HTTP 308) desde `/publicacion/[id]` y desde slugs no canónicos en `/c/[slug]` (portando antes "Reportar error" y "Reclamar negocio" a `MiniWebClient.jsx`); emitir `robots: { index: false, follow: true }` + `canonical` limpio cuando `isSample` esté activo; y definir `alternates.canonical` en todas las rutas indexables.

#### P0-4. Fallas críticas de E-E-A-T y seguridad (auto-verificación sin revisión, pay-to-verify, reseñas sin moderación y `/admin` expuesto)
- **Severidad:** Crítico | **Confianza:** Confirmado
- **Evidencia:**
  - **Auto-verificación sin control:** `src/app/ClientLayout.jsx:100-107` escribe `isVerified: true` automáticamente en Supabase ante cualquier envío anónimo de `ClaimModal` que coincida por teléfono o nombre+ciudad, contradiciendo `PricingSection.jsx:62` y `BusinessDetailModal.jsx:209` (*"nuestro equipo ha validado..."*).
  - **Verificación atada al pago:** Al vencer `expires_at`, `page.jsx:28-32`, `c/[slug]/page.jsx:49-53` y `publicacion/[id]/page.jsx:54-58` degradan `isVerified: false`.
  - **Reseñas sin moderación + copy falso:** `MiniWebClient.jsx:149-171` y `BusinessDetailModal.jsx:571-576` insertan reseñas anónimas sin moderación directo en `reviews` (que alimentan `AggregateRating` JSON-LD), y `BusinessDetailModal.jsx:628` afirma falsamente `"enviada y verificada exitosamente"`. Además `BusinessDetailModal.jsx:427` muestra `"Comercio local verificado"` incluso cuando `isVerified === false`.
  - **Admin expuesto:** `src/app/admin/page.jsx:3` no declara `robots: { index: false, follow: false }` y `src/components/AdminDashboard.jsx:69` valida la contraseña `'Ventas238899'` en texto plano en el bundle JS cliente.
- **Impacto:** Riesgo severo de spam, suplantación de comercios, penalización de datos estructurados `AggregateRating` y pérdida de confianza ante usuarios que pagan por SIPAP y evaluadores E-E-A-T. **Prerrequisito bloqueante antes de promocionar la insignia en `/publicar-comercio`.**
- **Solución:** Separar verificación de identidad del vencimiento de pago; mover reclamos y reseñas a cola de moderación (`status: 'pending'`); corregir textos falsos en `BusinessDetailModal.jsx`; añadir `noindex, nofollow` en `/admin` y migrar su autenticación a Supabase Auth server-side.

#### P0-5. Imagen `/og-image.jpg` 404 en producción, `og:url` sin `www.` y metadatos duplicados en subpáginas
- **Severidad:** Crítico | **Confianza:** Confirmado
- **Evidencia:**
  - `src/app/layout.jsx:9,15,19`: `metadataBase` usa `https://www.directoriopy.com`, pero `openGraph.url` usa `https://directoriopy.com` (sin `www.`) y referencia `/og-image.jpg` (**HTTP 404** en producción; inexistente en `public/`). También usado como fallback en `publicacion/[id]/page.jsx:27`.
  - `<meta description>` de `/` (`layout.jsx:11`) tiene **91 caracteres** y lenguaje técnico (*"optimizado para búsquedas"*).
  - `/contacto`, `/privacidad` y `/terminos` solo definen `title` (`contacto/page.jsx:3-5`, `privacidad/page.jsx:3-5`, `terminos/page.jsx:3-5`), heredando la misma `description`, `og:url` sin `www.` y `/og-image.jpg` 404 de la Home.
- **Impacto:** Tarjetas rotas al compartir en WhatsApp/redes, inconsistencia canónica y meta descriptions duplicadas en 4 URLs indexadas.
- **Solución:** Crear `public/og-image.jpg` (1200×630 px, <150 KB) o `src/app/opengraph-image.jsx`; corregir `openGraph.url` a `https://www.directoriopy.com`; añadir `twitter: { card: 'summary_large_image' }`; redactar `title`, `description` (140–155 chars), `canonical` y `openGraph` únicos por ruta (cuidando `title: { absolute }` o títulos base ≤ 45 chars si se usa `title.template`).

#### P0-6. Thin content, textos internos de scraping en producción y defaults sintéticos en `ClaimModal.jsx`
- **Severidad:** Crítico | **Confianza:** Confirmado
- **Evidencia:**
  - **Producción (Supabase):** fichas como `Taller RR` (`ID 467`, `/c/taller-rr-467`) exponen en `<meta description>` y JSON-LD el texto interno `"Perfil capturado desde Google Places pendiente de validación comercial por DirectorioPY."`.
  - **`ClaimModal.jsx:134,149,159-161`:** ante campos faltantes inserta datos falsos: `whatsappNumber: '595984043197'` (el soporte propio de DirectorioPY), `address: 'Av. Principal del Comercio'`, `description: 'Comercio registrado en DirectorioPY.'`, `phone: '+595 981 100 200'` y foto stock de electricista (`photo-1544725176-7c40e5a71c5e`) para cualquier rubro sin galería.
  - **Catálogo semilla (`src/data/businesses.js:40-1597`, 54 fichas `b2`–`b55`):** descripción promedio **69,9 caracteres / 9,4 palabras** (42/54 con ≤10 palabras); 50/54 repiten solo 4 fotos Unsplash (`18/16/10/6`); 47/54 clonan `rating: 4.9`, `reviewCount: 42`, `isVerified: true` en plan `free` y horario `Lun a Vie: 08:00 - 18:00`; 6 contradicciones 24hs (`b9,b21,b22,b42,b45,b54`); 35/54 teléfonos fijos en `whatsappNumber`; 9/15 ciudades en `CITIES` con 0 fichas.
- **Impacto:** Riesgo alto de exclusión del índice por *thin content* ("Rastreada: actualmente sin indexar"), desconfianza del usuario y desvío de leads al soporte de DirectorioPY.
- **Solución:** Eliminar todos los defaults sintéticos en `ClaimModal.jsx` (validar campos obligatorios), limpiar en Supabase todas las fichas con descripciones de scraping y establecer un mínimo editorial de ≥ 150 caracteres (≥ 25 palabras) con horario real e imagen acorde al rubro.

---

### Prioridad P1 — Altos (Conversión B2B, Arquitectura Hub-and-Spoke, CWV y Schema)

#### P1-7. Ausencia de Landing B2B `/publicar-comercio`, botón "Planes SIPAP" roto fuera de `/` y `ClaimModal` desincronizado
- **Severidad:** Alto | **Confianza:** Confirmado
- **Evidencia:**
  - `PricingSection` está al pie de `/` (`HomePageContent.jsx:400`). El botón `"Planes SIPAP"` (`Header.jsx:33-39`) está oculto en móvil (`hidden sm:flex`) y ejecuta `document.getElementById('planes-sipap')?.scrollIntoView(...)` (`ClientLayout.jsx:150-152`), inoperante en cualquier ruta fuera de `/`.
  - `MiniWebClient.jsx:647-652` dirige el tráfico viral de las Mini-Webs a `/#planes-sipap` en vez de a una landing enfocada en conversión.
  - `ClaimModal.jsx:190-232,646-705` omite completamente el plan destacado **`pro_trimestral` (Gs. 160.000 / 3 meses)** definido en `PRICING_PLANS` (`src/data/businesses.js:1599-1669`).
- **Impacto:** Imposibilidad de rankear por búsquedas B2B (*publicar negocio Paraguay*, *mini web para Instagram y WhatsApp Paraguay*) y pérdida directa de ventas en el plan más promocionado.
- **Solución:** Unificar `PRICING_PLANS` como única fuente de verdad en `ClaimModal`, `SipapPaymentModal` y `PricingSection`; crear la landing SSR **`/publicar-comercio`** (una vez corregido P0-4) y enlazarla con `<Link>` desde Header (móvil y escritorio), Footer y pie de todas las Mini-Webs.

#### P1-8. Falta de arquitectura Hub-and-Spoke SSR (`/rubro/[rubro]` y `/ciudad/[ciudad]`), paginación oculta y `relatedBusinesses` muerto
- **Severidad:** Alto | **Confianza:** Confirmado
- **Evidencia:**
  - `CategoryTabs.jsx:21-35`, la barra de ciudades (`HomePageContent.jsx:195-220`) y el texto SEO (`HomePageContent.jsx:150-160,391-397`) son 100% client-side vía query params sin URLs indexables ni metadata propia.
  - `HomePageContent.jsx:16,328-341` oculta a partir del comercio #17 detrás del botón cliente `"Cargar más comercios"`.
  - `publicacion/[id]/page.jsx:66-74` consulta 4 `relatedBusinesses` en Supabase pero `BusinessDetailModal.jsx:31` nunca los renderiza; y `MiniWebClient.jsx` oculta `Header`/`Footer` (`ClientLayout.jsx:140-141`) dejando solo 2 enlaces salientes (`/` y `/#planes-sipap`), con rubro, ciudad y tags en `<span>` sin enlace.
  - Bug en `HomePageContent.jsx:92`: filtra `b.category !== selectedService` (comparando IDs de categoría contra strings de `niche`) con prop `services` no usada en `SearchBar.jsx:7-11`.
- **Impacto:** DirectorioPY no captura búsquedas transaccionales por rubro ni ciudad y las Mini-Webs actúan como callejones sin salida que no transfieren autoridad interna ni externa.
- **Solución:** Implementar hubs SSR `/rubro/[rubro]` (4 categorías) y `/ciudad/[ciudad]` (slugs con guion como `/ciudad/ciudad-del-este`, `/ciudad/san-lorenzo`, solo si cumplen ≥ 3 comercios activos en Supabase), con paginación rastreable `<Link>`; añadir breadcrumb, chips enlazados y 3–4 comercios relacionados en `/c/[slug]`; limpiar el bug de `selectedService`.

#### P1-9. Core Web Vitals (LCP, INP, CLS), AdSense placeholder, doble carga de fuentes, `revalidate = 0` e imágenes sin optimizar
- **Severidad:** Alto | **Confianza:** Confirmado (código y HTTP/HTML) / Probable (impacto CWV en campo, pendiente de PageSpeed Insights)
- **Evidencia:**
  - **AdSense placeholder:** `src/app/layout.jsx:34-40` precarga en todas las rutas `adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX`.
  - **Doble carga bloqueante de fuentes:** `src/app/globals.css:1` incluye `@import url('https://fonts.googleapis.com/css2?family=Inter:...&family=Outfit:...&display=swap')` duplicando `Inter` de `next/font/google` (`layout.jsx:3,6`) y bloqueando el render en el chunk CSS de producción.
  - **Sin caché + payload pesado + `<h1>` diferido:** `export const revalidate = 0` en `page.jsx:5`, `c/[slug]/page.jsx:7` y `publicacion/[id]/page.jsx:5` (`x-vercel-cache: MISS`). `page.jsx:9-12` hace `select('*')` serializando **431,826 bytes** de HTML, y `<Suspense>` (`page.jsx:43`) relega el `<h1>` al byte `311,980` después del `<footer>`.
  - **Imágenes sin optimización:** No existe `next.config.mjs`; `BusinessCard.jsx:53`, `MiniWebClient.jsx:204,418` y `BusinessDetailModal.jsx:132,413` desactivan la optimización con `unoptimized` en URLs `http`; `FeaturedSpotlight.jsx:86` y `MapView.jsx:113` usan `<img>` nativos; las 16 tarjetas iniciales cargan con `loading="lazy"` sin prioridad LCP; y `public/images/insumos-nutricion-animal.jpg` pesa **867 KB**.
- **Impacto:** Mayor TTFB, carga innecesaria de red en 4G móvil Paraguay, penalización de **LCP**, hidratación pesada sobre **INP** y riesgo de **CLS** en tipografías/imágenes.
- **Solución:** Eliminar AdSense placeholder; eliminar `@import` de `globals.css:1` y cargar `Inter` + `Outfit` vía `next/font/google`; crear `next.config.mjs` con `images.formats: ['image/avif', 'image/webp']` y `remotePatterns` (Unsplash + Supabase); habilitar optimización de `next/image` y prioridad LCP en las primeras tarjetas; comprimir la imagen local de 867 KB; migrar a ISR (`revalidate = 300–3600` + revalidación bajo demanda); proyectar solo columnas necesarias en `page.jsx` y sacar `Hero` (`<h1>`) fuera de `<Suspense>`.

#### P1-10. Datos estructurados JSON-LD ausentes en Home e incompletos en `/c/[slug]` + títulos largos en Mini-Webs
- **Severidad:** Alto | **Confianza:** Confirmado
- **Evidencia:**
  - Producción `/` tiene **0 bloques** `<script type="application/ld+json">`.
  - `src/app/c/[slug]/page.jsx:82,135-159`: el `<title>` alcanza 76–78 caracteres y omite el rubro; `LocalBusiness` usa `addressRegion: 'Paraguay'` (país en lugar de departamento), `business.name` sin limpiar, posible `image` relativa (`/images/...`), y omite `@id`, `sameAs` y `BreadcrumbList`.
- **Impacto:** Pérdida de señales de entidad en Google Knowledge Graph y AI Search, y títulos truncados en SERP.
- **Solución:** Añadir `@graph` (`Organization` + `WebSite` con `SearchAction`) en `/`; enriquecer `LocalBusiness` + `BreadcrumbList` en `/c/[slug]` con `image` absoluta, `displayName` y `sameAs`; ajustar `<title>` de `/c/[slug]` a ≤ 60 caracteres con rubro + ciudad y componer `description` de 130–155 caracteres cuando la descripción del negocio sea corta. *(Sin `FAQPage` ni `HowTo` schema).*

---

### Prioridad P2 — Medios (GEO/AI Search, Seguridad HTTP, Transparencia y Fase 2)

#### P2-11. Ausencia de `llms.txt` (404), `robots.js` sin directivas de crawlers IA y endpoint legado `api/og.js` (Soft 404)
- **Severidad:** Medio | **Confianza:** Confirmado
- **Evidencia:** `https://www.directoriopy.com/llms.txt` devuelve `404`; `src/app/robots.js` no contempla bots de búsqueda IA (`OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Claude-SearchBot`) ni `/api/`; `api/og.js` (remanente de Vite con clave publishable/anon de Supabase en `L13`) devuelve HTTP `200` con HTML 404 en `/api/og`.
- **Solución:** Crear `public/llms.txt`, ampliar `src/app/robots.js` con reglas explícitas para buscadores/IA y `Disallow: ['/admin', '/api/']`, y eliminar `api/og.js` (y `dist/` si es residuo).

#### P2-12. Headers de seguridad HTTP faltantes y exposición de `X-Powered-By: Next.js`
- **Severidad:** Medio | **Confianza:** Confirmado
- **Evidencia:** Respuesta en vivo solo envía `strict-transport-security: max-age=63072000` (sin `includeSubDomains; preload`) y expone `x-powered-by: Next.js`. Faltan `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` y `CSP`.
- **Solución:** Configurar `poweredByHeader: false` y `async headers()` en `next.config.mjs` (permitiendo `frame-src` para Google Maps embebido e `img-src` para Unsplash/Supabase).

#### P2-13. Transparencia E-E-A-T institucional incompleta y componentes muertos/engañosos
- **Severidad:** Medio | **Confianza:** Confirmado
- **Evidencia:** `/contacto`, `/privacidad` y `/terminos` no muestran responsable legal, email oficial `@directoriopy.com`, ciudad sede ni legislación paraguaya; `PrivacyPolicy.jsx:70` promete un formulario de contacto que no existe en `ContactAbout.jsx`; `BusinessDetailModal.jsx:340` hardcodea `"Atención en Guaraní y Español"` en todas las fichas; `BentoCategories.jsx` (sin uso) contiene conteos inventados (`14`, `28`, `19`, `22`); `LiveTicker.jsx` y `SkeletonCard` en `HomePageContent.jsx:12` están sin uso.
- **Solución:** Completar datos corporativos y formulario/email en `/contacto`, eliminar afirmaciones hardcodeadas no verificadas y limpiar código muerto (o refactorizar `BentoCategories.jsx` con conteos reales de Supabase y `<Link>`).

---

### Prioridad P3 — Bajos (Pulido técnico, marca y semántica)

#### P3-14. Favicon oficial, jerarquía de headings, redirección apex de 2 saltos y mejoras menores de SSR/tono
- **Severidad:** Bajo | **Confianza:** Confirmado
- **Evidencia:**
  - `/favicon.ico` → `404`, `0` `<link rel="icon">` en HTML, `public/favicon.svg` genérico morado `#863bff`.
  - Saltos de encabezados en `HomePageContent.jsx:393` (`<h3>` tras `<h2>`), `PricingSection.jsx:195` (`<h4>` huérfano), `Footer.jsx:31,61,91` (`<h4>`) y `MiniWebClient.jsx:350,395,490` (`<span>` vs `<h2>`).
  - `http://directoriopy.com/` hace 2 saltos `308` → `308`.
  - `Header.jsx:10` usa `<a href="/">` en vez de `<Link href="/">`.
  - `ContactAbout.jsx:1` y `TermsConditions.jsx:1` declaran `'use client'` sin necesidad y mezclan tuteo con voseo paraguayo.
- **Solución:** Agregar `src/app/icon.svg`, `src/app/favicon.ico` y `src/app/apple-icon.png` con identidad **DPY**; corregir niveles de headings; cambiar `<a href="/">` a `<Link href="/">`; quitar `'use client'` innecesarios y unificar al español de Paraguay con voseo natural.

---

## 3. Limitaciones del Entorno y Mediciones Pendientes

1. **Dependencias Python externas:** Los scripts auxiliares de `seo-consultant` requieren `requests` y `beautifulsoup4` (ausentes en Python 3.14 local); todas las comprobaciones HTTP, HTML, XML y Supabase se ejecutaron determinísticamente con biblioteca estándar de Python.
2. **Métricas de campo pendientes:** Core Web Vitals reales (**LCP**, **INP**, **CLS**) deben validarse en **PageSpeed Insights / CrUX** tras aplicar P1-9.
3. **Datos de Search Console y Supabase por segmento:** La distribución exacta por `category`, `city` y cruce `category × city` en los ~228 comercios de producción en Supabase (para decidir qué hubs de ciudad y cruces superan los umbrales de indexación), así como impresiones/clics/CTR reales, quedan pendientes de consulta en Supabase y **Google Search Console**.

---

## 4. Veredicto de Verificación Independiente (`seo-verifier`)
- **Estado:** **APROBADO** tras aplicar los 8 ajustes de precisión y armonización.
- **Cumplimiento normativo confirmado:** Cero referencias a `FID` (solo `LCP`, `INP`, `CLS`), cero recomendaciones de `FAQPage` schema en páginas comerciales, cero `HowTo` schema, 100% JSON-LD y cero estadísticas o volúmenes inventados.
