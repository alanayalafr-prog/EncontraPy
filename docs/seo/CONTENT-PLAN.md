# Plan de Contenido y Estrategia SEO Local — DirectorioPY (`https://www.directoriopy.com`)

**Fecha:** 2026-11-30  
**Mercado objetivo:** Paraguay (`es_PY`) — Asunción, Gran Asunción, Ciudad del Este, Encarnación y principales ciudades del interior  
**Verificación independiente (`seo-verifier`):** **APROBADO** — 0 volúmenes de búsqueda, CPC, DR, tráfico o estadísticas inventadas; precios, planes, categorías y ciudades verificados al 100% contra `src/data/businesses.js`; 8/8 títulos (50–60 chars) y 8/8 meta descriptions (140–155 chars) verificados con precisión exacta.

> **Nota metodológica de veracidad:** Todas las oportunidades de palabras clave se reportan como **demanda cualitativa observada en resultados reales de búsqueda (SERP Paraguay)** y deben validarse cuantitativamente en **Google Search Console (GSC)** y **Google Keyword Planner (Paraguay / Español)** antes de escalar páginas programáticas de Fase 2.

---

## 1. Línea Base Oficial de DirectorioPY (Fuente verificada: `src/data/businesses.js`)

- **4 Categorías (`CATEGORIES`):** `agro` (*Agro e Insumos*), `oficios` (*Oficios y Servicios*), `salud` (*Salud Privada*), `gastronomia` (*Gastronomía y Eventos*).
- **8 Servicios (`SERVICES`):** Insumos & Nutrición Animal; Refrigeración & Climatización; Odontología & Estética Dental; Catering & Asado a Domicilio; Electricidad Industrial & Residencial (24hs); Sanidad Animal & Granja; Consultorios Médicos Multidisciplinarios; Plomería & Hidráulica.
- **15 Ciudades (`CITIES`) y slugs canónicos estandarizados (con guion medio):**
  - **Ola 1 (6 ciudades con inventario semilla y prioridad inmediata, sujetas a conteo real ≥ 3 en Supabase):** `/ciudad/asuncion`, `/ciudad/luque`, `/ciudad/san-lorenzo`, `/ciudad/ciudad-del-este`, `/ciudad/encarnacion`, `/ciudad/lambare`.
  - **Ola 2 (9 ciudades adicionales — activar página indexable SOLO al alcanzar ≥ 3 comercios activos en Supabase):** `/ciudad/capiata`, `/ciudad/fernando-de-la-mora`, `/ciudad/limpio`, `/ciudad/nemby`, `/ciudad/mariano-roque-alonso`, `/ciudad/pedro-juan-caballero`, `/ciudad/villa-elisa`, `/ciudad/coronel-oviedo`, `/ciudad/villarrica`.
- **Planes oficiales (`PRICING_PLANS`, Guaraníes + SIPAP — Banco Atlas, Alias SIPAP `4318506`, activación el mismo día en horario comercial):**
  - **Plan Gratuito (`gratuito`):** **Gs. 0** para siempre.
  - **Mini-Web Pro Mensual (`pro`):** **Gs. 67.000 / mes**.
  - **Mini-Web Pro Trimestral (`pro_trimestral` — Más elegido):** **Gs. 160.000 por 3 meses** (ahorro de **Gs. 41.000** frente al pago mensual).
  - **Mini-Web VIP Anual (`premium`):** **Gs. 560.000 / año** (ahorro del **30%** respecto al pago mensual + Spotlight VIP + SEO local Schema.org).

---

## 2. Panorama Competitivo Real en Google Paraguay

*Observación actual:* `directoriopy.com` ya aparece en resultados amplios (*"directorio de comercios Paraguay"*, *"guia comercial Paraguay"*, *"guia de comercios y servicios Luque San Lorenzo Paraguay"*), pero **no compite todavía** en búsquedas transaccionales de servicios por ciudad ni en búsquedas B2B de dueños de negocios (*Google Maps*, *web gratis*, *link para bio de Instagram/WhatsApp*).

| Competidor observado en SERP | Categoría | Dónde se observó rankeando | Brecha concreta para DirectorioPY |
|---|---|---|---|
| **`guia.com.py`** / **`uep.com.py`** | Directorio empresarial nacional clásico | Directorio/guía comercial Paraguay, Asunción, CDE, Luque, San Lorenzo | Enfoque corporativo tradicional; no ofrece Mini-Web móvil para bio de Instagram/WhatsApp ni tarjeta `.vcf` para PyMEs y oficios de barrio. |
| **`buscoinfo.com.py`** | Directorio nacional de comercios | Veterinaria/agro Encarnación, CDE, Luque, San Lorenzo, publicar negocio gratis | Ficha clásica de directorio sin propuesta empaquetada de Mini-Web propia, actualización asistida por WhatsApp ni planes SIPAP simples. |
| **`enparaguay.com.py`** | Directorio comercial con WhatsApp | Directorio/guía comercial Paraguay, CDE | No se observó posicionado en el ángulo B2B de Mini-Web para Instagram/WhatsApp ni en guías educativas locales para PyMEs. |
| **`retopa.com.py`** | Directorio local de negocios y técnicos | Técnico aire acondicionado Luque, publicar negocio gratis, servicios Asunción | Enfocado solo en alta de directorio; carece de la propuesta dual Directorio + Mini-Web con galería, redes, GPS y `.vcf`. |
| **`negocio.com.py`**, **`yeloparaguay.com`**, **`elmercadopy.com`**, **`nexolocalmax.com`** | Directorios y marketplaces locales | Directorio comercios Paraguay, publicar gratis, CDE, Gran Asunción | Catálogos heterogéneos sin estándar fuerte de validación; oportunidad para destacar la **Insignia de Comercio Verificado** (una vez corregida la auditoría real en P0-4). |
| **`paginasamarillasparaguay.com`** / **`.com.py`** / **`paraguayo.pro`** | Guías estilo páginas amarillas | Páginas amarillas Paraguay, servicios Asunción | Formato heredado asociado a telefonía fija; DirectorioPY compite como alternativa móvil moderna 100% WhatsApp directo. |
| **`guiadeleste.com.py`**, **`guiacomercial.com.py`**, **`viaparaguay.com`**, **`puntoparaguay.com`** | Guías regionales | Guía comercial, CDE, Encarnación, Asunción | Cobertura fragmentada por región; DirectorioPY puede cubrir todo el país con hubs consistentes bajo una sola marca. |
| **`paraguay.com` (Clasipar)** | Clasificados masivos | Electricista 24hs Asunción, A/A Luque, plomero Lambaré, catering asado Asunción | Anuncios que caducan/se mezclan sin verificación ni página permanente con horarios en vivo, GPS y redes sociales. |
| **`tecnicos.com.py`**, **`cercapros.com`**, **`holapronto.com`**, **`paraguaydentalrating.com`**, **`comida.com.py`** | Verticales e intermediarios | Oficios 24hs, odontología Asunción, catering/gastronomía | Intermediación o foco monovertical; DirectorioPY ofrece **contacto directo sin intermediarios ni comisiones** en los 4 rubros. |
| **`maxtiendas.app` (MaxBio)**, **`canva.com`**, **`wix.com`**, **`milkshake.app`**, **`kolau.es`** | Link-in-Bio y web gratis | Alternativa Linktree WhatsApp/Instagram, crear página web gratis Paraguay | Ninguna combina **Mini-Web + tráfico orgánico desde un directorio local paraguayo** con pago simple en Guaraníes por SIPAP (o Gs. 0). |
| **Agencias/blogs locales B2B** (`kapedev.com.py`, `nexodigital.com.py`, `mkm.com.py`, `mbaretedigital.com.py`, `plusmedia.com.py`, `desarrollo.com.py`, `lapachoconsultoria.com`) | Educación y diseño web | Poner negocio en Google Maps Paraguay, precio página web, WhatsApp Business | Ofrecen desarrollos web a medida de mayor costo; DirectorioPY captura ese mismo tráfico B2B ofreciendo una Mini-Web lista hoy desde Gs. 0 o Pro Gs. 67.000/mes. |

---

## 3. Preguntas Reales de Búsqueda en Paraguay — Agrupadas por Clúster

*Demanda cualitativa observada en SERP para todos los clústeres — validar volúmenes exactos en GSC y Google Keyword Planner.*

### Clúster A — Conversión B2B (Dueños de comercios y profesionales)
- ¿Cómo poner mi negocio en Google Maps en Paraguay gratis y verificarlo?
- ¿Cómo crear una página web gratis o económica en Guaraníes para mi negocio en Paraguay sin programar?
- ¿Cómo poner un link de WhatsApp (`+595`, sin el `0` inicial) en la bio de Instagram?
- ¿Qué alternativa a Linktree en español funciona con WhatsApp y pago local en Paraguay?
- ¿Dónde publicar mi comercio gratis en Paraguay sin pagar comisiones por cliente?
- ¿Cómo vender más por WhatsApp Business en Paraguay (catálogo en Gs., etiquetas y cobro por SIPAP)?

### Clúster B — Oficios y Servicios del Hogar (Transaccional Local)
- ¿Qué incluye el mantenimiento o limpieza de aire acondicionado Split/Inverter en Paraguay y si la carga de gas va aparte?
- ¿Dónde conseguir un electricista matriculado 24 horas en Asunción o San Lorenzo por urgencias o cortocircuitos?
- ¿Qué técnico de refrigeración atiende a domicilio en Luque y Gran Asunción?
- ¿Qué plomero 24 horas hace destapes de cañerías y detección de fugas en Lambaré y Asunción?
- ¿El técnico cobra visita por presupuesto y ofrece garantía del trabajo?

### Clúster C — Salud Privada (Transaccional Local — YMYL)
- ¿Cuál es el WhatsApp o teléfono directo de sanatorios y clínicas privadas en Asunción, CDE y Encarnación?
- ¿Qué clínicas odontológicas atienden urgencias, ortodoncia o estética dental en Asunción y Luque y aceptan prepagas locales?
- ¿Dónde encontrar laboratorios de análisis clínicos y farmacias 24 horas por barrio (Villa Morra, Las Mercedes, Carmelitas, Centro)?
- ¿Qué consultorios médicos atienden sábados por la mañana cerca de mi zona?

### Clúster D — Gastronomía y Eventos (Transaccional Local)
- ¿Qué servicio de asado a domicilio o parrillero con catering atiende en Asunción y Gran Asunción?
- ¿El servicio de asado incluye parrilla móvil, carbón, mozos y guarniciones típicas (sopa paraguaya, chipa guazú, mandioca)?
- ¿Cuánta carne por persona calcular para cumpleaños o eventos corporativos?
- ¿Qué restaurantes, churrasquerías, pizzerías o rotiserías toman pedidos directo por WhatsApp sin recargo de apps?

### Clúster E — Agro e Insumos (Transaccional Local / Rural)
- ¿Dónde comprar vacunas ganaderas (calendario sanitario SENACSA) y antiparasitarios en Encarnación, Itapúa y Gran Asunción?
- ¿Qué agroveterinarias venden balanceados, sales minerales y núcleos con consulta rápida de stock por WhatsApp?
- ¿Dónde conseguir semillas, defensivos y repuestos de tractores/maquinaria en CDE, Encarnación, Asunción o San Lorenzo?
- ¿Qué veterinaria rural ofrece asesoramiento técnico en finca o estancia?

### Clúster F — Hubs Locales por Ciudad
- ¿Qué comercios y servicios verificados están abiertos ahora en Asunción, Luque, San Lorenzo, Lambaré, Ciudad del Este o Encarnación?
- ¿Dónde encontrar contactos de WhatsApp activos y mapa GPS por barrio sin caer en teléfonos fijos desactualizados?

---

## 4. Brechas de Palabras Clave (Keyword Gaps Priorizados)

| Grupo de búsqueda no cubierto hoy | Intención | URL objetivo | Prioridad |
|---|---|---| :---: |
| `publicar mi negocio gratis Paraguay`, `mini web para Instagram y WhatsApp Paraguay`, `alternativa a Linktree Paraguay`, `tarjeta digital negocio SIPAP` | Comercial / Transaccional B2B | `/publicar-comercio` | **P0** |
| `oficios y servicios Paraguay`, `electricista 24 horas Paraguay`, `tecnico aire acondicionado Paraguay`, `plomero 24 horas Paraguay` | Transaccional Local B2C | `/rubro/oficios` | **P0** |
| `salud privada Paraguay`, `clinicas odontologicas Paraguay`, `sanatorios privados turnos WhatsApp Paraguay`, `laboratorios clinicos Asuncion` | Transaccional Local B2C | `/rubro/salud` | **P0** |
| `comercios y servicios en Asuncion` (y Luque, San Lorenzo, Ciudad del Este, Encarnación, Lambaré) | Navegacional / Local B2C | `/ciudad/[ciudad]` | **P0** |
| `catering asado a domicilio Asuncion`, `parrillero a domicilio Paraguay`, `gastronomia y eventos Paraguay WhatsApp` | Transaccional Local B2C | `/rubro/gastronomia` | **P1** |
| `agroveterinaria Paraguay`, `veterinaria rural e insumos ganaderos Paraguay`, `balanceados y vacunas ganaderas Paraguay` | Transaccional Local B2C/B2B | `/rubro/agro` | **P1** |
| `como poner mi negocio en Google Maps Paraguay`, `verificar negocio Google Maps Paraguay` | Informacional B2B | `/guias/como-poner-tu-negocio-en-google-maps-paraguay` | **P1** |
| `como poner link de WhatsApp en Instagram Paraguay`, `como vender mas por WhatsApp Business Paraguay` | Informacional B2B | `/guias/como-vender-mas-por-whatsapp-mini-web-instagram-paraguay` | **P1** |
| Cruces `[rubro/servicio] en [ciudad]` (ej. `oficios en Luque`, `salud en Asuncion`, `agro en Encarnacion`) | Transaccional Hiperlocal | `/rubro/[rubro]/[ciudad]` *(solo Fase 2 con ≥ 5 comercios)* | **P2** |

---

## 5. Outlines Detallados de las Páginas Prioritarias (6 Pilares + 2 Guías)

> **Nota técnica para implementación (`title.template`):** Si `src/app/layout.jsx` usa `title: { template: '%s | DirectorioPY' }`, las páginas abajo que ya incluyen `| DirectorioPY` (Outlines 1–6) o alcanzan 55–58 caracteres sin sufijo (Guías 1–2) deben usar `title: { absolute: '...' }` en `metadata` / `generateMetadata` para evitar títulos duplicados o superiores a 60 caracteres.  
> **Schemas permitidos:** Exclusivamente JSON-LD (`WebPage`, `CollectionPage`, `ItemList`, `Article`, `BreadcrumbList`, `Organization`). **Prohibido usar `FAQPage` en páginas comerciales y `HowTo`.**

---

### Outline 1 (Landing Page B2B — Prompt 1): `/publicar-comercio`
- **URL:** `https://www.directoriopy.com/publicar-comercio`
- **Prerrequisito:** Aplicar primero **P0-4** (corregir verificación real de comercios y reseñas) y unificar `PRICING_PLANS` en `ClaimModal.jsx`.
- **Keywords:** `publicar mi comercio en Paraguay`, `mini web para Instagram y WhatsApp Paraguay`, `publicar negocio gratis Paraguay`, `alternativa a Linktree Paraguay`, `planes SIPAP directorio comercial`.
- **Title (57 chars):** `Publicá tu Comercio y Mini-Web en Paraguay | DirectorioPY`
- **Meta Description (145 chars):** `Creá tu Mini-Web para Instagram y WhatsApp desde Gs. 0. Aparecé en DirectorioPY con GPS, horarios y plan SIPAP desde Gs. 67.000/mes. Publicá hoy.`
- **H1:** `Publicá tu comercio y creá tu Mini-Web para Instagram y WhatsApp en Paraguay`
- **Estructura H2 / H3:**
  - **H2:** ¿Por qué una Mini-Web en DirectorioPY convierte más que un enlace suelto?
    - **H3:** Todo lo que tu cliente necesita en un solo link (WhatsApp 1-toque, ubicación GPS, horarios en tiempo real y botón `.vcf` "Agendar contacto")
    - **H3:** Doble alcance: compartila en Instagram/WhatsApp y aparecé en las búsquedas de DirectorioPY
    - **H3:** Sin intermediarios, sin comisiones por cliente y sin el alto costo de un desarrollo web a medida
  - **H2:** Rubros y ciudades de Paraguay cubiertos *(4 categorías oficiales y 15 ciudades de `CITIES`)*
  - **H2:** Planes claros en Guaraníes con transferencia SIPAP
    - **H3:** Plan Gratuito — **Gs. 0** para siempre
    - **H3:** Mini-Web Pro Mensual — **Gs. 67.000 / mes**
    - **H3:** Mini-Web Pro Trimestral (Más elegido) — **Gs. 160.000 por 3 meses** (ahorro **Gs. 41.000**)
    - **H3:** Mini-Web VIP Anual — **Gs. 560.000 / año** (ahorro del **30%** + Spotlight VIP + SEO Schema.org)
  - **H2:** Cómo activar tu comercio en 4 pasos (el mismo día) *(Publicar/reclamar → Elegir plan → Transferir por SIPAP Banco Atlas / Alias `4318506` → Enviar comprobante por WhatsApp)*
  - **H2:** Ejemplo real: mirá cómo se ve una Mini-Web en el celular *(enlace `<Link>` a una ficha real verificada en `/c/[slug]`, sin métricas ni testimonios inventados)*
  - **H2:** Preguntas frecuentes para dueños de comercios *(HTML accesible en acordeón, **sin `FAQPage` JSON-LD**)*
- **JSON-LD:** `WebPage` + `BreadcrumbList` + `Organization`.
- **CTAs:** *"Publicar mi Negocio Gratis (Gs. 0)"* · *"Activar Mini-Web Pro Trimestral por SIPAP (Gs. 160.000)"*.

---

### Outline 2 (Hub de Rubro): `/rubro/oficios`
- **URL:** `https://www.directoriopy.com/rubro/oficios`
- **Keywords:** `oficios y servicios en Paraguay`, `electricista 24 horas Paraguay`, `tecnico aire acondicionado Paraguay`, `plomero 24 horas Paraguay`.
- **Title (59 chars):** `Oficios y Servicios en Paraguay por WhatsApp | DirectorioPY`
- **Meta Description (149 chars):** `Encontrá electricistas 24hs, técnicos de aire acondicionado y plomeros en Asunción, Luque, San Lorenzo, Lambaré y más. Contactá directo por WhatsApp.`
- **H1:** `Oficios y servicios del hogar en Paraguay: contactá directo por WhatsApp`
- **Estructura H2 / H3:**
  - **H2:** Especialidades de oficios disponibles (`Refrigeración y Climatización`, `Electricidad 24hs`, `Plomería e Hidráulica`, `Otros oficios del hogar`)
  - **H2:** Técnicos y prestadores activos en DirectorioPY *(listado SSR con `<Link href="/c/[slug]">` y paginación rastreable)*
  - **H2:** Oficios por ciudad en Paraguay *(enlaces `<Link>` solo a hubs de ciudad activos)*
  - **H2:** Qué confirmar por WhatsApp antes de contratar un técnico *(presupuesto de visita, alcance del servicio y garantía — sin inventar tarifas fijas)*
  - **H2:** ¿Sos electricista, técnico de aire o plomero? Sumá tu oficio gratis → `/publicar-comercio`
- **JSON-LD:** `CollectionPage` + `ItemList` + `BreadcrumbList`.

---

### Outline 3 (Hub de Rubro — YMYL): `/rubro/salud`
- **URL:** `https://www.directoriopy.com/rubro/salud`
- **Keywords:** `salud privada en Paraguay`, `clinicas odontologicas Paraguay`, `sanatorios privados turnos WhatsApp Paraguay`, `laboratorios analisis clinicos Asuncion`.
- **Title (59 chars):** `Salud Privada en Paraguay: Clínicas y Turnos | DirectorioPY`
- **Meta Description (150 chars):** `Buscá sanatorios, clínicas odontológicas, laboratorios y consultorios médicos en Asunción, CDE, Encarnación, Luque y San Lorenzo. Turnos por WhatsApp.`
- **H1:** `Salud privada en Paraguay: sanatorios, clínicas, odontología y laboratorios`
- **Estructura H2 / H3:**
  - **H2:** Centros y especialidades (`Consultorios y Sanatorios`, `Odontología y Estética Dental`, `Laboratorios y Farmacias`)
  - **H2:** Directorio de clínicas, sanatorios y consultorios *(SSR con `<Link href="/c/[slug]">`)*
  - **H2:** Buscá atención médica por ciudad *(enlaces `<Link>` a ciudades activas)*
  - **H2:** Cómo agendar turnos más rápido por WhatsApp *(consultar especialidad, seguros/prepagas y horario de sábados)*
  - **Aviso E-E-A-T obligatorio (YMYL):** Directorio informativo de contacto; no brinda consejo médico y ante emergencias graves se debe acudir al servicio de urgencias más cercano.
  - **H2:** ¿Tenés clínica, consultorio o laboratorio? → `/publicar-comercio`
- **JSON-LD:** `CollectionPage` + `ItemList` + `BreadcrumbList`.

---

### Outline 4 (Hub de Rubro): `/rubro/gastronomia`
- **URL:** `https://www.directoriopy.com/rubro/gastronomia`
- **Keywords:** `gastronomia y eventos en Paraguay`, `catering y asado a domicilio Paraguay`, `parrillero a domicilio Gran Asuncion`, `restaurantes Asuncion WhatsApp`.
- **Title (57 chars):** `Gastronomía, Catering y Asados en Paraguay | DirectorioPY`
- **Meta Description (150 chars):** `Encontrá catering, asado a domicilio, parrilleros, restaurantes y rotiserías en Asunción, Gran Asunción y Paraguay. Pedí presupuesto por WhatsApp hoy.`
- **H1:** `Gastronomía y eventos en Paraguay: catering, asado a domicilio y locales`
- **Estructura H2 / H3:**
  - **H2:** Opciones gastronómicas y eventos (`Catering y Asado a Domicilio`, `Restaurantes, Churrasquerías, Pizzerías y Rotiserías`)
  - **H2:** Comercios gastronómicos publicados *(SSR con `<Link href="/c/[slug]">` y pedido directo sin comisiones de delivery)*
  - **H2:** Qué consultar antes de contratar un asado a domicilio en Paraguay *(parrilla móvil vs. quincho, carbón, guarniciones típicas, personal y reserva anticipada)*
  - **H2:** Gastronomía por ciudad *(enlaces `<Link>` a hubs activos)*
  - **H2:** ¿Tenés restaurante, rotisería o catering? Publicá sin comisiones → `/publicar-comercio`
- **JSON-LD:** `CollectionPage` + `ItemList` + `BreadcrumbList`.

---

### Outline 5 (Hub de Rubro): `/rubro/agro`
- **URL:** `https://www.directoriopy.com/rubro/agro`
- **Keywords:** `agro e insumos en Paraguay`, `veterinaria rural y agroveterinaria Paraguay`, `vacunas ganaderas Encarnacion`, `balanceados y sales minerales Paraguay`.
- **Title (55 chars):** `Agro, Insumos y Veterinarias en Paraguay | DirectorioPY`
- **Meta Description (154 chars):** `Contactá agroveterinarias, vacunas ganaderas, balanceados, semillas y repuestos agrícolas en Encarnación, CDE, Asunción, Luque y San Lorenzo por WhatsApp.`
- **H1:** `Agro e insumos en Paraguay: veterinarias rurales, balanceados y maquinaria`
- **Estructura H2 / H3:**
  - **H2:** Rubros para el campo (`Sanidad Animal y Veterinaria Rural`, `Insumos Agrícolas y Nutrición Animal`, `Maquinaria y Repuestos`)
  - **H2:** Proveedores de Agro e Insumos en DirectorioPY *(SSR con `<Link href="/c/[slug]">`)*
  - **H2:** Agroveterinarias e insumos por ciudad y corredor productivo *(Encarnación, Ciudad del Este, Asunción, San Lorenzo, Luque)*
  - **H2:** Recomendaciones para consultar stock ganadero por WhatsApp *(cadena de frío, campañas sanitarias oficiales SENACSA, logística a finca y coordinación con veterinarios acreditados)*
  - **H2:** ¿Tenés agroveterinaria o distribuidora agrícola? → `/publicar-comercio`
- **JSON-LD:** `CollectionPage` + `ItemList` + `BreadcrumbList`.

---

### Outline 6 (Hub de Ciudad Prioritario y Plantilla): `/ciudad/asuncion` y `/ciudad/[ciudad]`
- **URL:** `https://www.directoriopy.com/ciudad/asuncion` (plantilla para ciudades que cumplan ≥ 3 comercios activos en Supabase; slugs siempre con guion: `/ciudad/ciudad-del-este`, `/ciudad/san-lorenzo`, etc.).
- **Keywords:** `comercios y servicios en Asuncion Paraguay`, `guia comercial Asuncion WhatsApp`, `directorio de comercios [Ciudad]`.
- **Title Asunción (58 chars):** `Comercios y Servicios en Asunción, Paraguay | DirectorioPY` *(para nombres largos como Fernando de la Mora o Pedro Juan Caballero: `Comercios y Servicios en [Ciudad] | DirectorioPY`)*.
- **Meta Description Asunción (154 chars):** `Guía de comercios y servicios en Asunción: oficios 24hs, salud privada, gastronomía y agro por barrio. Horarios, mapa GPS y contacto directo por WhatsApp.`
- **H1:** `Comercios y servicios en Asunción, Paraguay`
- **Estructura H2 / H3:**
  - **H2:** Explorá comercios en [Ciudad] por rubro *(enlaces a los 4 rubros con conteo real dinámico de Supabase)*
  - **H2:** Comercios y profesionales activos en [Ciudad] *(listado SSR con `<Link href="/c/[slug]">`)*
  - **H2:** Zonas y barrios cubiertos en [Ciudad] *(copy 100% único redactado por ciudad: ej. Asunción → Villa Morra, Las Mercedes, Carmelitas, Sajonia, Centro, Recoleta; CDE → Centro, Área 1, Km 4, Supercarretera; Encarnación → Centro, Ruta 6; Luque → Centro, Cuarto Barrio; San Lorenzo → Centro, Zona Universitaria; Lambaré → Valle Apu'a, Cacique Lambaré)*
  - **H2:** Ciudades cercanas en DirectorioPY *(enlaces solo a hubs de ciudad activos)*
  - **H2:** ¿Tenés un negocio en [Ciudad]? Publicá gratis → `/publicar-comercio`
- **JSON-LD:** `CollectionPage` + `ItemList` + `BreadcrumbList`.

---

### Guía Evergreen B2B 1 (Fase 4): `/guias/como-poner-tu-negocio-en-google-maps-paraguay`
- **Title (`absolute`, 55 chars):** `Cómo poner tu negocio en Google Maps en Paraguay (Guía)`
- **Meta Description (151 chars):** `Aprendé paso a paso cómo registrar y verificar tu negocio gratis en Google Maps en Paraguay, y cómo sumar una Mini-Web en DirectorioPY para vender más.`
- **H1:** `Cómo poner tu negocio en Google Maps y aparecer en Google en Paraguay`
- **Secciones H2:** ¿Cuánto cuesta aparecer en Google Maps? · Paso a paso (comprobar ficha existente, crear Perfil de Negocio, configurar cobertura física o a domicilio en Paraguay, verificación por video/SMS) · Optimización de horarios, fotos y reseñas · Qué enlace poner en "Sitio web" (puente natural a tu Mini-Web de DirectorioPY desde Gs. 0) · Errores frecuentes.
- **JSON-LD:** `Article` + `BreadcrumbList` (**sin `HowTo` ni `FAQPage`**).

### Guía Evergreen B2B 2 (Fase 4): `/guias/como-vender-mas-por-whatsapp-mini-web-instagram-paraguay`
- **Title (`absolute`, 58 chars):** `Vender más por WhatsApp con Mini-Web en Instagram Paraguay`
- **Meta Description (150 chars):** `Guía práctica para negocios en Paraguay: creá tu link de WhatsApp (+595), ordená tu bio de Instagram con una Mini-Web y cerrá ventas con SIPAP rápido.`
- **H1:** `Cómo vender más por WhatsApp en Paraguay usando una Mini-Web en tu bio de Instagram`
- **Secciones H2:** Por qué un enlace suelto en Instagram pierde consultas · Cómo armar `https://wa.me/595...` sin el `0` inicial *(usando placeholder `595981000000`, nunca teléfonos de terceros)* · Tabla comparativa factual: Link suelto vs. Linktree vs. Mini-Web DirectorioPY · 5 ajustes clave en WhatsApp Business (catálogo en Gs., etiquetas, respuestas rápidas con alias SIPAP, mensaje de ausencia) · Activá tu Mini-Web → `/publicar-comercio`.
- **JSON-LD:** `Article` + `BreadcrumbList` (**sin `HowTo` ni `FAQPage`**).

---

## 6. Quality Gates Unificados para Programmatic SEO (Anti-Doorway / Anti-Thin)

Reglas armonizadas obligatorias antes de indexar cualquier hub de rubro, ciudad o cruce `rubro × ciudad`:

| Gate | Criterio obligatorio | Acción si NO cumple |
|---|---|---|
| **Gate 1 — Masa crítica real (Supabase)** | - **0 comercios activos:** no generar ruta (`notFound()` / `404`), no enlazar, excluir del sitemap.<br>- **1–2 comercios activos:** `robots: { index: false, follow: true }`, excluir del sitemap.<br>- **Hub `/rubro/[rubro]` o `/ciudad/[ciudad]`:** indexable desde **≥ 3 comercios activos**.<br>- **Cruce `/rubro/[rubro]/[ciudad]` (Fase 2):** indexable desde **≥ 5 comercios activos** (excepcionalmente ≥ 3 solo en nicho especializado con copy editorial único). | Mantener en `noindex, follow` o consolidar en el hub padre. Respetar un techo inicial máximo de **30–50 páginas programáticas** en total. |
| **Gate 2 — Contenido editorial único** | Mínimo **150–250 palabras únicas** específicas del rubro/ciudad (barrios, corredores, dudas locales). Prohibido usar texto plantillado tipo `getSeoText()`. | No indexar hasta redactar copy diferenciado. |
| **Gate 3 — Datos reales en SSR** | Todos los conteos mostrados provienen en vivo de Supabase; **0 cifras hardcodeadas**. | Bloquear despliegue ante constantes estáticas. |
| **Gate 4 — Calidad de fichas listadas** | Cada ficha en `/c/[slug]` con descripción ≥ 150 chars, horario coherente, imagen acorde al rubro y WhatsApp/teléfono válido (sin textos de scraping). | Limpiar o mejorar la ficha antes de promoverla. |
| **Gate 5 — Canónica y JSON-LD** | Consolidación `/publicacion/[id]` → `/c/[slug]` completada; `canonical` único; `<Link href>` reales; JSON-LD `CollectionPage` + `ItemList` + `BreadcrumbList` (sin `FAQPage` ni `HowTo`). | No escalar hubs mientras exista duplicación canónica. |

---

## 7. Arquitectura y Matriz de Enlazado Interno Objetivo

Objetivo: **0 páginas huérfanas** y **profundidad ≤ 3 clics HTML desde `/`** para todas las Mini-Webs y hubs.

```mermaid
flowchart TD
    HOME["Home<br/>/"]
    RUBROS["Hubs de Rubro (4)<br/>/rubro/[rubro]"]
    CIUDADES["Hubs de Ciudad (≥3 comercios)<br/>/ciudad/[ciudad]"]
    LANDING["Landing B2B<br/>/publicar-comercio"]
    GUIAS["Guías Evergreen B2B<br/>/guias/[slug]"]
    INST["Institucionales<br/>/contacto · /privacidad · /terminos"]
    CRUCE["Fase 2: Rubro × Ciudad (≥5 comercios)<br/>/rubro/[rubro]/[ciudad]"]
    MINIWEB["Mini-Web Canónica<br/>/c/[slug]"]
    REL["3-4 Comercios Relacionados<br/>/c/[otro-slug]"]
    OLD["Legacy /publicacion/[id]<br/>HTTP 308 permanentRedirect"]

    HOME --> RUBROS
    HOME --> CIUDADES
    HOME --> MINIWEB
    HOME --> LANDING
    HOME --> INST
    RUBROS --> CRUCE
    RUBROS --> MINIWEB
    CIUDADES --> CRUCE
    CIUDADES --> MINIWEB
    CRUCE --> MINIWEB
    CRUCE --> RUBROS
    CRUCE --> CIUDADES
    MINIWEB --> RUBROS
    MINIWEB --> CIUDADES
    MINIWEB --> REL
    MINIWEB --> LANDING
    MINIWEB --> HOME
    GUIAS --> LANDING
    GUIAS --> RUBROS
    LANDING --> HOME
    LANDING --> MINIWEB
    LANDING --> INST
    OLD -. "308" .-> MINIWEB
```

### Matriz de Enlaces Clave

| Origen | Destino | Anchor text sugerido (español de Paraguay) | Propósito SEO |
|---|---|---|---|
| **Header (global)** | `/`, `/publicar-comercio` | `DirectorioPY` · `Publicá tu negocio` / `Planes SIPAP` | Distribuir autoridad global a la landing B2B y reparar botón móvil/desktop. |
| **Home (`/`)** | `/rubro/*`, `/ciudad/*`, `/c/[slug]` | `Oficios y Servicios`, `Comercios en Asunción`, `[Nombre del Comercio]` | Eliminar orfandad y transferir autoridad de `/` a hubs y fichas destacadas. |
| **Footer (global)** | `/rubro/*`, `/ciudad/*` (individuales), `/publicar-comercio`, `/contacto`, `/privacidad`, `/terminos` | `Agro e Insumos`, `Asunción`, `Luque`, `San Lorenzo`, `Lambaré`, `Ciudad del Este`, `Encarnación`, `Publicá tu comercio` | Reparar los 8 botones muertos (`() => {}`) y construir malla site-wide. |
| **Hub Rubro (`/rubro/[rubro]`)** | `/c/[slug]`, `/ciudad/[ciudad]`, `/rubro/[otro]`, `/publicar-comercio` | `[Nombre del Comercio]`, `Ver comercios en Luque`, `Publicá tu oficio gratis` | Rastreabilidad total del rubro con paginación `<Link>` y conversión contextual. |
| **Hub Ciudad (`/ciudad/[ciudad]`)** | `/c/[slug]`, `/rubro/[rubro]`, ciudades vecinas activas, `/publicar-comercio` | `[Nombre del Comercio]`, `Salud privada en Asunción`, `Comercios en Lambaré` | Relevancia geográfica local y grafo regional de Gran Asunción / Alto Paraná / Itapúa. |
| **Mini-Web (`/c/[slug]`)** | Breadcrumb (`/`, `/rubro/[rubro]`, `/ciudad/[ciudad]`), 3–4 `/c/[relacionado]`, `/publicar-comercio` | `Oficios y Servicios` · `Asunción` · `[Comercio Relacionado]` · `Creá tu Mini-Web con DirectorioPY` | Convertir backlinks externos (Instagram/WhatsApp) en autoridad para hubs y comercios hermanos. |
| **Guías B2B (`/guias/*`)** | `/publicar-comercio`, `/rubro/*`, `/ciudad/*` | `Creá tu Mini-Web gratis`, `Explorá comercios en Paraguay` | Canalizar demanda informacional B2B hacia registro gratuito y planes SIPAP. |

### Breadcrumb estándar + `BreadcrumbList` JSON-LD en `/c/[slug]`
- Visual (barra discreta superior con `<nav aria-label="Ruta de navegación">` y `<Link>` reales):
  - `Inicio` › `[Rubro]` › `[Nombre del Comercio]` *(y chip clickeable a `/ciudad/[ciudad]` si esa ciudad tiene hub activo; en Fase 2 con cruce calificado: `Inicio` › `[Rubro]` › `[Ciudad]` › `[Nombre del Comercio]`)*.
- Emitir `<script type="application/ld+json">` de tipo `BreadcrumbList` en Server Component usando siempre URLs absolutas con `https://www.directoriopy.com`.
