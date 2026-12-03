# MISIDEV_ZAPATOS

Landing comercial de **MISIDEV** para zapaterías: sistema de ventas, inventario por talla y color con código QR, traslados entre sedes, gestión de equipo y tiendas online integradas.

## Stack

- **Astro 5** (generación estática y optimización de imágenes a WebP con Sharp)
- **TypeScript estricto** (datos centralizados en `src/data/` y lógica pura en `src/domain/`)
- **Vitest** (pruebas unitarias del cotizador, cuotas y fechas)
- **Activos 100% autocontenidos** (`Archivo Variable`, `Geist Variable` y `lucide` locales, sin CDNs externos)

## Estructura

```text
src/
├── assets/       # Imágenes optimizadas en build time
├── components/   # Secciones Astro
├── data/         # Precios, planes, combos y textos (fuente única de verdad)
├── domain/       # Lógica pura de fechas, cuotas, combos y contraste WCAG
├── layouts/      # Layout base con SEO, Open Graph y JSON-LD
├── pages/        # Página principal
├── scripts/      # Módulos interactivos cliente en TypeScript
└── styles/       # Hojas CSS modulares por sección
public/
└── demo/         # Vitrina autocontenida del sistema (iframe)
tests/            # Pruebas unitarias (Vitest)
```

## Comandos

```bash
npm install       # Instalar dependencias
npm run dev       # Servidor de desarrollo local
npm run check     # Typecheck (Astro + TS) + tests + build de producción
npm run test      # Pruebas unitarias con Vitest
npm run build     # Compilar sitio estático en dist/
npm run preview   # Vista previa local del build
```

## Despliegue

Proyecto listo para desplegar en **Vercel** con [vercel.json](./vercel.json):

- **Build Command:** `npm run build`
- **Output Directory:** `dist`
