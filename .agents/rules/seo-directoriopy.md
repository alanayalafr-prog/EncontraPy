---
trigger: model_decision
description: "Aplicar estas reglas siempre que se realicen auditorías SEO, planificación de contenido, creación de landing pages, metadatos, sitemaps, schema JSON-LD o cambios de enlazado interno en DirectorioPY."
---

# Reglas SEO de DirectorioPY (`www.directoriopy.com`)

Estas normas aplican a todo el equipo de agentes y trabajadores `/swarm` que trabajen en el SEO de **DirectorioPY**.

## 1. Identidad y dominio canónico
- **Dominio canónico único**: `https://www.directoriopy.com` (siempre con `www.` y `https://`, sin inconsistencias con `https://directoriopy.com`).
- **Idioma y tono**: Español de Paraguay (`es_PY` / `lang="es"`) con voseo natural y cercano (*Encontrá, Contactá, Publicá, Elegí, Tené*).
- **Precios y moneda**: Siempre en **Guaraníes (Gs.)** con transferencia **SIPAP**, respetando exactamente los valores vigentes en `src/data/businesses.js`.

## 2. Arquitectura y rutas Next.js 16
- Consultar siempre `node_modules/next/dist/docs/` antes de escribir o modificar APIs de Next.js 16 (metadata, `sitemap.js`, `robots.js`, `await params`, `await searchParams`).
- **Rastreabilidad real**: Todo enlace navegable hacia fichas, Mini-Webs, categorías o ciudades debe usar `<Link href="...">` o `<a href="...">` semántico, nunca solo `onClick` + `router.push`.
- **Anti-duplicación**: Evitar indexar dos URLs distintas para el mismo comercio sin consolidación canónica clara entre `/c/[slug]` y `/publicacion/[id]`, y evitar indexar URLs de vista previa (`?muestra=1`, `?preview=1`).
- **Programmatic SEO seguro**: No generar páginas de ciudad/rubro vacías (0 comercios) ni sobrepasar 30–50 páginas sin contenido útil y diferenciado por ubicación.

## 3. Estándares SEO técnicos vigentes
- **Core Web Vitals**: Medir y optimizar **LCP**, **INP** (nunca FID, eliminado en sep 2024) y **CLS**.
- **Datos estructurados**: Usar exclusivamente `<script type="application/ld+json">` (`WebSite`, `Organization`, `LocalBusiness`, `BreadcrumbList`, `ItemList`).
- **Schemas restringidos/obsoletos**: NO agregar `FAQPage` schema en páginas comerciales ni `HowTo` schema.
- **Imágenes y Open Graph**: Todo recurso referenciado en `openGraph.images` (ej. `/og-image.jpg`) debe existir físicamente en `public/`.
- **AI Search / GEO**: Mantener `robots.js` claro respecto a crawlers de IA y mantener `public/llms.txt` actualizado cuando se publique.

## 4. Guardrails obligatorios del equipo de agentes
- **Cero alucinaciones**: Nunca inventar volúmenes de búsqueda, estadísticas de mercado, testimonios, reseñas, fuentes ni hechos sobre competidores. Si un dato no está medido, etiquetarlo explícitamente como pendiente de medición (GSC / Keyword Planner / PageSpeed).
- **Revisar antes de corregir**: En auditorías SEO, primero entregar hallazgos rankeados de mayor a menor impacto y esperar revisión del usuario antes de tocar código de producción.
- **No dar por terminado sin verificación**: Ninguna auditoría, plan de contenido, landing page o corrección se marca como completada hasta que un verificador independiente compruebe evidencia, build (`npm run build`) y comportamiento en móvil y escritorio.
