---
name: seo-content-strategy
description: Flujo multi-agente para diseñar un plan de contenido SEO completo para DirectorioPY (Prompt 3 del video: researcher, competitor analyst, writer, strategist y verifier sin inventar estadísticas ni fuentes).
---

# Skill: SEO Content Plan & Strategy (DirectorioPY)

Flujo multi-agente para construir un plan editorial y de páginas SEO locales para **DirectorioPY** (`www.directoriopy.com`) en Paraguay.

## Roles del equipo
1. **Search Questions Researcher (`seo-researcher`)**: Encuentra las preguntas reales que buscan consumidores y dueños de negocios en Paraguay (por rubro, urgencias, ciudades y Mini-Webs para WhatsApp/Instagram).
2. **Competitor Analyst (`seo-researcher`)**: Investiga qué sitios y directorios rankean hoy en Google Paraguay para esas búsquedas, qué formato usan y qué brechas dejan abiertas.
3. **Content Outliner / Writer (`seo-content`)**: Agrupa las preguntas en clústeres temáticos y redacta outlines completos para las páginas prioritarias (H1, H2/H3, ángulo diferencial de DirectorioPY, CTA y señales E-E-A-T).
4. **Internal Linking Strategist (`seo-links`)**: Diseña cómo se enlazan todas las páginas nuevas y existentes (Home ↔ Rubros ↔ Ciudades ↔ Mini-Webs ↔ Guías/Landing de Comercios) para construir autoridad temática.
5. **Fact & Claim Verifier (`seo-verifier`)**: Verifica cada dato, URL competidora, precio y afirmación del plan.

## Regla crítica anti-alucinación
- **NO inventar estadísticas, volúmenes mensuales, fuentes ni hechos sobre competidores.**
- Todo dato de mercado sin medición real debe quedar marcado explícitamente como *por validar en Google Search Console / Google Keyword Planner*.
- Guardar el entregable verificado en `docs/seo/CONTENT-PLAN.md`.
