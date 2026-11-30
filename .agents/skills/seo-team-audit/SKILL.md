---
name: seo-team-audit
description: Flujo multi-agente para ejecutar una auditoría SEO integral de DirectorioPY con 4 trabajadores especializados (técnico, contenido, keywords, enlaces), ranking de mayor a menor impacto, revisión antes de corregir y verificación final (Prompt 2 del video).
---

# Skill: Comprehensive Multi-Agent SEO Audit (DirectorioPY)

Flujo de auditoría SEO completa basado en trabajo paralelo con 4 especialistas, priorización centralizada y verificación estricta.

## División de trabajadores (en paralelo)
1. **Technical SEO Worker (`seo-technical`)**: Detecta páginas lentas / problemas de caché (`revalidate = 0`), enlaces rotos, archivos faltantes (`og-image.jpg`), problemas de rastreo/indexabilidad (`robots.js`, `sitemap.js`, canonicals, duplicados `/c/[slug]` vs `/publicacion/[id]`), schema JSON-LD, headers de seguridad y GEO (`llms.txt`).
2. **Content Worker (`seo-content`)**: Detecta páginas delgadas (*thin content*), títulos/descripciones genéricos o faltantes, debilidades de E-E-A-T y temas clave ausentes para Paraguay.
3. **Keyword Worker (`seo-researcher`)**: Identifica términos de búsqueda locales de Paraguay (por rubro, servicio urgente y ciudad) que DirectorioPY todavía no aprovecha.
4. **Links Worker (`seo-links`)**: Audita el enlazado interno (`<Link>` vs `onClick`/`button`), páginas huérfanas, handlers vacíos en `Footer`, profundidad de clic y arquitectura rubro × ciudad.

## Reglas obligatorias de ejecución
1. **Rankear de mayor a menor impacto**: El coordinador (`seo-coordinator`) consolida los 4 reportes y ordena cada problema de Crítico → Alto → Medio → Bajo.
2. **Revisar antes de corregir**: Generar `docs/seo/FULL-AUDIT-REPORT.md` y `docs/seo/ACTION-PLAN.md`. **No modificar `src/` hasta que el usuario revise y apruebe los hallazgos.**
3. **Verificar cada corrección**: Una vez aprobadas y aplicadas las correcciones, `seo-verifier` comprueba cada fix individualmente (código, build, HTML/headers/móvil). **Nunca marcar un problema como resuelto sin haberlo verificado.**
