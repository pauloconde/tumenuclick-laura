# agents.md — Tu Menú Click (Laura)

## Descripción del Proyecto

Menú digital interactivo para **Tortas de Laura**. Es una plantilla SaaS de marca blanca multi-cliente basada en **Astro 5 + React 19 + Sanity CMS**, desplegada en **Vercel**. El menú muestra productos organizados por categorías, soporta pedidos por WhatsApp y tiene un sistema de carrito completo con variadas opciones de entrega.

---

## Stack Tecnológico

| Capa | Tecnología |
|---|---|
| Framework | Astro 5 (output: `server`, adaptador Vercel, prefetch automático habilitado) |
| UI interactiva | React 19 + Framer Motion (para animaciones y transiciones suaves) |
| CMS | Sanity v5 (Studio embebido en `/admin` mediante integración de Astro) |
| CSS | Tailwind CSS v4 (vía plugin nativo de Vite `@tailwindcss/vite`) |
| Estado global | Nanostores + `@nanostores/react` |
| Imágenes Sanity | `@sanity/image-url` (resolución dinámica de assets) |
| Manipulación de imágenes | `sharp` (usado para la regeneración y redimensión de favicons/PWA) |
| Analytics | Google Analytics 4 (GA4) con dimensiones personalizadas basadas en el negocio |
| Deploy | Vercel (SSR dinámico en cada request) |
| Package manager | pnpm |

---

## Estructura del Proyecto

```
├── api/
│   └── fetch-image.ts   # Endpoint serverless para bypassear CORS al obtener imágenes CDN de Sanity
├── public/
│   ├── manifest.json    # Manifiesto de la PWA (generado dinámicamente)
│   └── service-worker.js # Service Worker básico para caché de recursos estáticos
├── scripts/             # Scripts de utilidad, portabilidad y migraciones (detallados abajo)
├── src/
│   ├── components/
│   │   ├── analytics/   # GA4Script.astro (gtag/listeners) y AnalyticsListener.tsx (React checkout trigger)
│   │   ├── cart/        # Carrito completo (sidebar desktop, sheet móvil, fulfillment modal, cantidad)
│   │   ├── layout/      # NavBar, Footer, WhatsAppButton, ScrollToTop, SplashScreen, etc.
│   │   ├── menu/        # Secciones y layouts dinámicos (BestSellers, Seasonal, ProductBuilder, Modales)
│   │   │   ├── cards/             # Variantes de tarjetas (ProductCard, BestSellerCard, SeasonalCard)
│   │   │   ├── categoriesLayouts/ # Layouts de categorías (CategoriesGrid, CategoriesIconGrid)
│   │   │   ├── factories/         # SectionFactory (orquesta el layout de renderizado)
│   │   │   └── sectionLayouts/    # Layouts de secciones (CarouselSectionLayout, DefaultSectionLayout)
│   │   ├── pwa/         # Botones de instalación PWA (InstallButton, InstallIcons)
│   │   └── theme/       # Editor visual en vivo (ThemeEditorPanel, BulkThemeEditor, ColorInput, ThemeListener)
│   ├── layouts/
│   │   └── Layout.astro # Layout principal HTML5 (organiza SEO, fuentes, GA4 y variables CSS de tema)
│   ├── lib/
│   │   ├── queries.ts        # ⭐ Única función de fetch: getMenuData()
│   │   ├── sanity.ts         # Cliente Sanity de solo lectura
│   │   ├── sanityWriter.ts   # Cliente Sanity con write-access (usado en APIs)
│   │   ├── imageUrl.ts       # Helper urlFor()
│   │   ├── fontUtils.ts      # Utilidades de carga de fuentes personalizadas y Google Fonts
│   │   └── stringUtils.ts    # Utilidades de formato y normalización de textos
│   ├── pages/
│   │   ├── index.astro       # Página principal SSR
│   │   ├── admin/            # Vistas personalizadas del editor (bulk-theme-editor, theme-editor)
│   │   └── api/              # Endpoints locales de guardado (theme-save.ts, theme-bulk.ts)
│   ├── schema/               # Definiciones del esquema Sanity Studio
│   │   ├── menuTypes.ts      # ⭐ Esquemas de Singletons (brand, siteConfig, theme, typography) y sub-objetos
│   │   ├── productTypes.ts   # Esquema `product` (plato)
│   │   ├── categoryTypes.ts  # Esquema `category` (secciones)
│   │   └── index.ts          # Registro general de los tipos de datos
│   ├── stores/
│   │   ├── cartStore.ts      # Estado del carrito (items, totales, fulfillment)
│   │   ├── menuStore.ts      # Datos del menú persistidos en el cliente
│   │   └── orderModeStore.ts # Modo pedido siempre activo (atom fijado en `true`)
│   ├── utils/
│   │   ├── loadTheme.ts      # Generador dinámico de variables CSS desde el documento 'theme'
│   │   ├── theme.ts          # Extractor de colores fallback desde global.css
│   │   ├── themeEditorConfig.ts # Mapeos y categorías del editor visual de colores
│   │   └── whatsappFormatter.ts # Formateador del mensaje de pedidos codificado para wa.me
│   └── styles/
│       └── global.css        # CSS global con tokens de estilos
├── sanity.config.ts     # Configuración general y estructura de la barra lateral de Sanity Studio
├── astro.config.mjs     # Configuración de Astro (rutas de Studio /admin, Vite, Vercel)
└── package.json         # Scripts de compilación y dependencias
```

---

## Documentos Sanity (CMS)

### Singletons (un solo documento por tipo)
* **`siteConfig`** (`_id == "siteConfig"`): GA4 ID, URL del sitio, `restaurantId` (ID Maestro de 14 chars), habilitación de pedidos y configuraciones de entrega (delivery, pickup, dine-in y número de mesas).
* **`brand`** (`_id == "brand"`): Nombre comercial, logotipo oficial, logotipo de carga inicial (overlay), favicon, redes sociales, horarios, sucursales y textos/configuraciones de los botones de WhatsApp.
* **`theme`** (`_id == "theme"`): Configuración global de colores estructurada en secciones independientes (navbar, modal, footer, carrito, UI general, product builder) y la imagen de fondo estandarizada para productos (`productBackgroundImage`).
* **`typography`** (`_id == "typography"`): Configuración de fuentes por elemento (títulos de sección, productos, precios, descripciones y modales), admitiendo tanto Google Fonts como archivos locales subidos.

### Colecciones
* **`category`**: Secciones del menú. Tienen un listado `products[]` de referencias a productos, una preferencia de versión de componente (`grid`, `list`, `carousel`), toggles de orden alfabético y grupos de extras heredables.
* **`product`**: Productos individuales con foto base, galería, precio (o rango), descripción, disponibilidad, porciones, tags de novedad, y asignación de variaciones/extras (únicos o vía templates).
* **`optionGroupTemplate`**: Plantilla reutilizable de opciones mutuamente excluyentes (ej: temperatura de la bebida, término de la carne).
* **`extraGroupTemplate`**: Plantilla reutilizable de ingredientes o extras seleccionables (ej: toppings adicionales, salsas).

---

## Flujo de Datos Principal

1. **Consulta Unificada GROQ**: `getMenuData()` en `src/lib/queries.ts` realiza una única llamada a Sanity en el servidor. Trae y procesa:
   * **Bestsellers**: Computa la bandera `bestSeller: true` en los productos comparando sus slugs con la lista ordenada `menu.bestSellersItems`.
   * **Ordenación de Categorías**: Organiza las secciones según la lista ordenada definida en `menu.categoriesOrder`.
   * **Ordenación Alfabética**: Si la sección tiene `sortAlphabetically` en `true`, ordena sus productos de la A a la Z antes de servirlos.
2. **Inyección de CSS Variables**:
   * En `Layout.astro`, se cargan el tema y la tipografía desde Sanity. 
   * `generateCSSVariables(theme)` (de `src/utils/loadTheme.ts`) procesa el JSON de colores y genera cadenas `:root` con propiedades personalizadas CSS (`--color-xxx`).
   * Del mismo modo, se procesan los objetos de tipografía para crear variables de fuentes (`--font-xxx-family`, weight, style, size).
3. **Reactividad del Cliente**:
   * Los datos inmutables del menú se inyectan en los Nanostores (`menuStore.ts`) para que los componentes interactivos React (carrito, modales) accedan sin prop-drilling.

---

## Sistema de Tema Híbrido y Editor en Vivo

El proyecto cuenta con un sistema flexible para desarrollo y personalización visual de colores:

* **Modo CSS Local (`USE_LOCAL_CSS=true`)**: Ignora la base de datos de Sanity y lee los estilos y el color primario directamente del archivo local `global.css`.
* **Editor en Vivo (`THEME_EDITOR_ENABLED=true`)**:
  * Desbloquea las páginas `/admin/theme-editor` y `/admin/bulk-theme-editor`.
  * **BroadcastChannel (`menu_theme_editor`)**: Permite que el panel del editor visual se comunique en tiempo real con la pestaña del menú abierta en el mismo navegador. Los cambios de color se previsualizan instantáneamente modificando dinámicamente las propiedades de `:root` en el cliente.
  * **Endpoint de Guardado**: Al confirmar los cambios, se envía un POST a `/api/theme-save` que parchea el documento `theme` en Sanity de manera atómica usando `sanityWriter.ts`.
  * **Endpoint de Reemplazo Masivo**: `/api/theme-bulk` permite buscar y reemplazar un color exacto (sensible a opacidad hex) en todos los campos del documento de tema de una sola vez.

---

## Integración con Google Analytics 4 (GA4)

La analítica sigue directrices estrictas y utiliza los datos estructurados del negocio:

* **Estructura del ID Maestro (14 caracteres)**: Tanto el `restaurantId` como los primeros 14 caracteres de los slugs de producto (ej: `VECCSA00200001`) codifican información geográfica e interna:
  * `PP` (0-1): Código de País (ej: `VE`).
  * `CCC` (2-4): Código de Ciudad (ej: `CCS`).
  * `IIII` (5-8): ID de Vendedor asignado (ej: `A002`).
  * `CCCCC` (9-13): ID único de Cliente de la plataforma.
* **Procesamiento de Eventos**: `GA4Script.astro` expone `window.trackMenuClick` y `window.trackOrderEvent` de forma global. Estas funciones extraen automáticamente estas cuatro dimensiones del slug del producto y las envían a Google Analytics 4 como parámetros personalizados estructurados. Para evitar conversiones numéricas implícitas que eliminan los ceros, el `id_cliente` se envía con el prefijo "C" (ej: `C00001`).
* **Contexto de Visita**: El script revisa el parámetro `?source=` de la URL y lo almacena en `localStorage` bajo la clave `tumenu_visit_context` (ej. `qr`, `instagram`, `direct`). Esta variable se adjunta automáticamente en todos los eventos de e-commerce (`add_to_cart`, `begin_checkout`, `purchase`).
* **AnalyticsListener**: Componente React invisible que observa los Nanostores del carrito y gatilla el evento `begin_checkout` una sola vez por pestaña/sesión cuando se empieza a agregar ítems al carrito.

---

## Convenciones Importantes

* **SSR Completo**: `output: 'server'` en Astro. No se generan archivos estáticos en build; cada request consulta la base de datos de Sanity de forma dinámica, garantizando cambios en tiempo real.
* **Studio Embebido**: `@sanity/astro` monta Sanity Studio directamente en la ruta `/admin` de la aplicación.
* **Singletons Protegidos**: Los documentos `siteConfig`, `brand`, `theme` y `typography` tienen un `_id` fijo igual a su tipo de esquema. El panel de Sanity filtra estos tipos en los menús de creación/duplicación para prevenir documentos huérfanos.
* **Modo Dev en Studio**: Si `SANITY_STUDIO_DEV_MODE=true` en `.env.local`, se desbloquean campos clave en el Studio que normalmente son de solo lectura después de la creación inicial (ej: `restaurantId`, `siteUrl`).
* **External Image URL**: Las imágenes de productos se almacenan como cadenas de URL externa (`imgSrc`) en lugar de assets nativos de Sanity para mantener optimizada la carga de datos del catálogo.

---

## Componentes Clave

| Componente | Ruta | Descripción |
|---|---|---|
| `ProductOrderModal.tsx` | `src/components/menu/` | Modal principal de pedido de producto. Maneja de manera reactiva variaciones, opciones, extras y el product builder. |
| `FulfillmentModal.tsx` | `src/components/cart/` | Modal para configurar el método de entrega del carrito (delivery, pickup o dine-in con selector de mesa). |
| `CartWrapper.tsx` | `src/components/cart/` | Orquestador de la visualización del carrito, cambiando entre el Sidebar Desktop y el Sheet deslizable de móvil. |
| `MenuController.tsx` | `src/components/menu/` | Coordina qué categoría o sección del menú renderizar dependiendo de la posición del scroll y del índice activo. |
| `SectionFactory.astro` | `src/components/menu/factories/` | Factoría Astro que decide el tipo de visualización de cada sección (Grid, List, Carousel) según la config de Sanity. |
| `OrderConfirmationModal.tsx` | `src/components/cart/` | Ventana de confirmación que aparece al finalizar una orden y que redirige al flujo de WhatsApp. |

---

## Variables de Entorno (`.env.local`)

```bash
PUBLIC_SANITY_PROJECT_ID=      # ID de proyecto Sanity
PUBLIC_SANITY_DATASET=          # Dataset de Sanity (generalmente "production")
SANITY_API_TOKEN=               # Token de Sanity (para lectura general)
SANITY_DEV_TOKEN=               # Token de Sanity con permisos de escritura (para APIs de guardado)
CLIENT_URL=                     # URL pública del sitio (para SEO y canonicals)
SANITY_STUDIO_DEV_MODE=false    # Habilita edición de campos protegidos en el Studio
SANITY_STUDIO_TITLE=            # Título del dashboard de administración
USE_LOCAL_CSS=false             # Fuerza al frontend a usar los colores de global.css locales
THEME_EDITOR_ENABLED=false      # Activa/desactiva las APIs y pantallas de edición de tema
```

---

## Scripts Disponibles

* `pnpm dev`: Inicia el servidor de desarrollo local en `http://localhost:3000` con `--host` habilitado.
* `pnpm build`: Compila la aplicación Astro en modo producción. Ejecuta automáticamente `prebuild` para regenerar el manifiesto.
* `pnpm generate:manifest`: Ejecuta el script de generación de manifiesto e iconos.
* `pnpm migrate`: Llama al script `migrate-data.ts` (si está presente).
* `pnpm migrate:categories`: Llama al script `migrate-categories.ts`.

### Scripts en `/scripts/`
* **`generate-manifest.ts`**: Genera el manifiesto PWA dinámico. Utiliza `sharp` para redimensionar el favicon base (`favicon.svg`, `.png`, etc.) y exportar las dimensiones requeridas (`180x180`, `192x192`, `512x512`, `.ico`) hacia `/static` y `/public`.
* **`migrate-theme.ts`**: Migra los antiguos campos de tema embebidos en el documento `brand` hacia el nuevo documento unificado `theme`, limpiando los campos redundantes de `brand`.
* **`analize-colors.js`**: Inspecciona los colores guardados en el documento `brand` de Sanity, imprime bloques de color representativos en la terminal de comandos y lista sus rutas exactas.
* **`replace-color.js`**: Script de consola para buscar y reemplazar de forma exacta (sensible a opacidad) valores de colores hexadecimales en Sanity.
* **`apply-theme.ts`**: Carga una estructura JSON local de colores y realiza un PATCH de actualización al documento `brand` de Sanity.
* **`export-sanity-data.ts`**: Exporta la base de datos de Sanity en formato de archivo JSON.
* **`generate-slugs.ts`**: Asigna de forma automática slugs únicos inmutables a los productos que no los tengan configurados.
* **`assign-photo-to-products.ts`**: Asigna imágenes de forma masiva a los productos cargados.
* **`delete-legacy.js`**: Limpia campos y documentos obsoletos heredados de versiones anteriores en Sanity.
* **`check-builders.ts`**: Inspecciona la estructura de las secciones del menú para validar consistencia de datos.
* **`backport.sh`**: Script Bash interactivo para empaquetar y subir cambios de código locales seleccionados hacia el repositorio base del template (`template/main`).
* **`templatePort.sh`**: Script Bash interactivo para descargar y aplicar actualizaciones selectivas del repositorio base del template (`template/main`) en el espacio local.
