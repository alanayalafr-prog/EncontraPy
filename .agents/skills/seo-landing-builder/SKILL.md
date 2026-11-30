---
name: seo-landing-builder
description: Flujo multi-agente para construir landing pages SEO de alta conversión en DirectorioPY (Prompt 1 del video: researcher, writer, developer, tester y verifier en móvil y escritorio).
---

# Skill: SEO Landing Page Builder (DirectorioPY)

Flujo estructurado para crear landing pages SEO que conviertan en **DirectorioPY** (`www.directoriopy.com`), dividiendo el trabajo en roles especializados y exigiendo pruebas en móvil y escritorio antes de finalizar.

## Cuándo usar esta skill
- Cuando se necesite crear una nueva landing page de captación de comercios (ej. `/publicar-comercio`, Mini-Web para Instagram y WhatsApp).
- Cuando se creen páginas de aterrizaje por rubro o ciudad en Paraguay (ej. `/rubro/[slug]`, `/ciudad/[slug]`).

## Roles del equipo
1. **Researcher (`seo-researcher`)**: Investiga las preguntas reales que hacen los usuarios o dueños de comercios en Paraguay sobre el tema y define la intención de búsqueda principal y secundaria.
2. **Writer (`seo-content`)**: Redacta el copy de conversión en español de Paraguay (H1, propuesta de valor, beneficios concretos, prueba social verificable, FAQs visibles y CTAs a WhatsApp/registro), más `<title>` y `meta description`.
3. **Developer**: Construye la página en Next.js 16 App Router (`src/app/.../page.jsx`) siguiendo `node_modules/next/dist/docs/`, con enlaces `<Link>` reales, metadata completa (`canonical`, Open Graph, Twitter) y JSON-LD válido (`WebPage`/`BreadcrumbList`/`Organization`).
4. **Tester**: Verifica la página en **móvil y escritorio** (sin desbordes horizontales, botones accesibles, enlaces funcionando, `npm run build` en verde).
5. **Verifier (`seo-verifier`)**: Auditoría final independiente del HTML, metadatos, esquema JSON-LD, ausencia de afirmaciones inventadas y cumplimiento de pruebas.

## Criterio de finalización (Definition of Done)
- **No declarar la página terminada hasta que esté probada** en móvil y escritorio y compilada sin errores con `npm run build`.
- Enlazada desde navegación o footer/home mediante `<Link>` real e incluida en `src/app/sitemap.js` si corresponde.
