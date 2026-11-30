# Playbook del Equipo SEO con Agentes y `/swarm` — DirectorioPY

Guía operativa completa basada en el flujo de equipos de agentes SEO en **Google Antigravity** (agentes especializados + `/swarm` + monitoreo en App y CLI), adaptada al 100% para **DirectorioPY** (`https://www.directoriopy.com`).

---

## 1. Arquitectura creada en este repositorio

Todo quedó versionado dentro del proyecto para que cualquier sesión de Antigravity (App, CLI o IDE) lo cargue automáticamente sin repetir instrucciones:

### Agentes especializados (`.agents/agents/`)
| Agente | Archivo | Rol SEO |
| --- | --- | --- |
| `seo-coordinator` | `.agents/agents/seo-coordinator/agent.md` | Divide el objetivo SEO en tareas paralelas, prioriza hallazgos de mayor a menor impacto y exige verificación antes de cerrar. |
| `seo-researcher` | `.agents/agents/seo-researcher/agent.md` | Investiga keywords locales de Paraguay, preguntas reales de búsqueda y competidores sin inventar métricas. |
| `seo-technical` | `.agents/agents/seo-technical/agent.md` | Audita SEO técnico en Next.js 16 (rastreo, `robots.js`, `sitemap.js`, canonicals, JSON-LD, CWV/INP, imágenes, `llms.txt`). |
| `seo-content` | `.agents/agents/seo-content/agent.md` | Detecta páginas delgadas (*thin content*), mejora E-E-A-T, redacta outlines y copy de conversión en español de Paraguay. |
| `seo-links` | `.agents/agents/seo-links/agent.md` | Audita enlazado interno (`<Link>` vs `onClick`), páginas huérfanas, profundidad de clic y arquitectura rubro × ciudad. |
| `seo-verifier` | `.agents/agents/seo-verifier/agent.md` | Verificador independiente: revisa cada hallazgo, cada afirmación y cada cambio (build + móvil + escritorio). |

### Reglas y Skills reutilizables
- **Regla del proyecto**: `.agents/rules/seo-directoriopy.md` (dominio canónico `https://www.directoriopy.com`, tono Paraguay, Next.js 16, anti-alucinación, revisar antes de corregir y verificar antes de cerrar).
- **Skills de flujo**:
  - `.agents/skills/seo-landing-builder/SKILL.md` (Flujo Prompt 1)
  - `.agents/skills/seo-team-audit/SKILL.md` (Flujo Prompt 2)
  - `.agents/skills/seo-content-strategy/SKILL.md` (Flujo Prompt 3)

---

## 2. Cómo usar y monitorear `/swarm` (App y CLI)

> **Nota sobre cuota:** En `/swarm`, cada trabajador es un agente independiente, por lo que consume cuota más rápido que una conversación individual. Los agentes en estado `Waiting` en el tablero no consumen tokens hasta que otro miembro los menciona con `@nombre`.

### En Antigravity App
1. Abrí una conversación nueva en el proyecto `Directorio Web`.
2. Escribí `/swarm`, presioná **Tab** (o Enter) y pegá uno de los prompts de la sección 3.
3. Cuando el coordinador responda, hacé clic en **Open the Swarm UI** para ver el panel lateral con las 3 vistas:
   - **Board**: Tablero compartido en vivo con mensajes, asignaciones y resultados (`@menciones`).
   - **Members**: Estado de cada agente (`Active` / `Standing by`), modelo y progreso; podés hacer clic en cualquier agente para abrir su chat y guiarlo directamente.
   - **Graph**: Diagrama interactivo con controles de **replay** para ver cómo evolucionó el trabajo desde la solicitud inicial hasta el resultado verificado.
4. Para comprobar tus agentes, reglas y skills cargados: **Settings → Projects → Directorio Web → Customizations**.

### En Antigravity CLI (`agy`)
1. Iniciá `agy` en la carpeta del proyecto y lanzá `/swarm <prompt>`.
2. Seguí la fila de estado en vivo debajo del cuadro de prompt.
3. Abrí el tablero en pantalla completa con `/swarm board` o presionando **`Alt+S`**:
   - `j` / `k` o `↓` / `↑`: navegar mensajes o miembros.
   - `Tab` / `Shift+Tab`: cambiar entre **Roster**, **Posts** y **Message**.
   - `p`: filtrar por el miembro seleccionado.
   - `f`: activar/desactivar seguimiento automático (*Follow*).
   - `o`: abrir la conversación del trabajador seleccionado.
   - `q`: cerrar el tablero y volver al prompt.
4. Gestión de agentes y permisos sin perder foco:
   - `/agents`: listar agentes personalizados disponibles (`.agents/agents/`) y monitorear subagentes activos.
   - `Alt+J`: saltar directo al trabajador que espera aprobación de una herramienta.
   - `Ctrl+K`: aprobar rápidamente una acción pendiente desde el prompt principal.
   - `@nombre <mensaje>`: enviar una instrucción directa a un trabajador específico.

---

## 3. Los 3 Prompts de `/swarm` del video (adaptados a DirectorioPY)

### Prompt 1 — Constructor de Landing Page SEO que convierte
*Ideal para crear una landing dedicada para captar comercios en Paraguay (por ejemplo `/publicar-comercio` para ofrecer la Mini-Web de Instagram y WhatsApp con planes SIPAP).*

```text
/swarm Construí una nueva landing page SEO de alta conversión en Next.js 16 para DirectorioPY (/publicar-comercio) orientada a dueños de comercios y profesionales independientes en Paraguay. Mostrá claramente el valor de tener su Mini-Web en DirectorioPY para la bio de Instagram y WhatsApp, explicá cada beneficio de publicar su negocio (plan gratuito, comercio verificado, horarios, mapa, galería, pago simple por SIPAP en Guaraníes y contacto directo sin comisiones) y ayudanos a captar más comercios, más consultas y más tráfico orgánico desde Google.

Creá 4 trabajadores:
- researcher: investigá las preguntas reales que hacen los dueños de negocios y emprendedores en Paraguay al buscar cómo aparecer en Google o crear un link para WhatsApp e Instagram.
- writer: redactá el copy completo de la página en español natural de Paraguay (voseo), los metadatos SEO (title, description, Open Graph, canonical) y las preguntas frecuentes visibles.
- developer: construí la página en src/app/publicar-comercio/page.jsx siguiendo node_modules/next/dist/docs/, con datos estructurados JSON-LD válidos (sin FAQPage schema), enlaces <Link> reales desde Header/Footer y actualización de src/app/sitemap.js.
- tester: probá la página compilando con npm run build y verificando el diseño y usabilidad en celular (375px) y escritorio (1280px).

Usá un coordinador para dividir el trabajo sin colisiones de archivos y un verificador (verifier) separado para revisar la página final, los metadatos y las pruebas. No digas que está terminada hasta que esté probada.
```

---

### Prompt 2 — Auditoría SEO Integral (4 trabajadores + Revisión antes de corregir)
*Para re-auditar periódicamente DirectorioPY después de cambios importantes o nuevos despliegues.*

```text
/swarm Auditá el sitio web DirectorioPY (https://www.directoriopy.com y este repositorio Next.js 16) para encontrar problemas de SEO.

Creá 4 trabajadores en paralelo:
- technical-seo: detectá páginas lentas o problemas de caché/Core Web Vitals (LCP, INP, CLS), enlaces rotos, archivos faltantes (como og-image.jpg), problemas de rastreo e indexabilidad (robots.js, sitemap.js, canonicals, duplicación entre /c/[slug] y /publicacion/[id]), JSON-LD y preparación para buscadores de IA (llms.txt).
- content-seo: detectá páginas delgadas (thin content), títulos o meta descriptions genéricas o faltantes, brechas de E-E-A-T y temas locales importantes que falten para Paraguay.
- keyword-worker: identificá términos de búsqueda locales de Paraguay (por rubro, servicio urgente y ciudad) que todavía no estamos usando en DirectorioPY, sin inventar volúmenes ni estadísticas.
- links-worker: auditá todo el enlazado interno (enlaces <Link> reales vs botones onClick/router.push, páginas huérfanas, handlers vacíos en Footer y arquitectura rubro × ciudad).

Hacé que el coordinador rankee cada problema de mayor a menor impacto y guarde los resultados en docs/seo/FULL-AUDIT-REPORT.md y docs/seo/ACTION-PLAN.md. Solo corregí cosas después de que los hallazgos hayan sido revisados por mí. Luego usá un verificador separado para comprobar cada corrección aplicada. No digas que un problema está solucionado a menos que haya sido verificado.
```

---

### Prompt 3 — Plan de Contenido y Estrategia SEO para Paraguay
*Para planificar páginas pilar, clústeres rubro × ciudad, guías locales y enlazado interno sin alucinaciones.*

```text
/swarm Construí un plan de contenido SEO completo para DirectorioPY sobre comercios, oficios, salud, gastronomía, agro y servicios locales con contacto por WhatsApp en Paraguay. Encontrá las preguntas reales que la gente busca en Google Paraguay, agrupalas en clústeres temáticos y redactá outlines detallados para las mejores páginas prioritarias.

Creá 4 trabajadores:
- researcher: investigá las preguntas y búsquedas reales de usuarios y dueños de comercios en Paraguay (Asunción, Gran Asunción, Luque, San Lorenzo, Lambaré, Ciudad del Este, Encarnación y otras ciudades del directorio).
- competitor-analyst: analizá qué directorios, guías y páginas rankean hoy en Google Paraguay para esas búsquedas y qué oportunidades dejan abiertas.
- writer: redactá outlines completos (H1, H2/H3, intención, ángulo diferencial de DirectorioPY, CTA y checklist E-E-A-T) para las páginas de mayor impacto.
- strategist: diseñá el mapa completo de enlazado interno para conectar Home, rubros, ciudades, landing de comercios y Mini-Webs (/c/[slug]).

No inventes estadísticas, volúmenes de búsqueda, fuentes ni datos sobre competidores. Hacé que el verificador compruebe cada afirmación y cada referencia contra fuentes reales y contra el código actual del proyecto antes de guardar docs/seo/CONTENT-PLAN.md.
```

---

### Prompt 4 (Extra) — Ejecutar las correcciones aprobadas de `ACTION-PLAN.md`
*Úsalo una vez que revises y apruebes las prioridades de `docs/seo/ACTION-PLAN.md`.*

```text
/swarm Implementá los ítems aprobados de prioridad Crítica y Alta de docs/seo/ACTION-PLAN.md en DirectorioPY. Dividí el trabajo por archivos sin superposición entre trabajadores (por ejemplo: un trabajador para metadata/sitemap/robots/llms.txt, otro para enlazado interno <Link> en BusinessCard/FeaturedSpotlight/Footer, y otro para consolidación canónica /c/[slug] vs /publicacion/[id] y rendimiento). Usá un verificador separado que ejecute npm run build, revise el HTML renderizado, valide los JSON-LD y verifique que no haya regresiones en móvil y escritorio. No marques ningún ítem como corregido sin evidencia de verificación.
```
