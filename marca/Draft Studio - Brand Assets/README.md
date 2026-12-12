# Draft Studio — Brand Assets

> v2.0 · Cobalto · 2026.05 · ES

Paquete completo de activos de marca, listos para usar en web,
redes sociales, impresión y documentos operativos.

---

## Estructura

```
Draft Studio - Brand Assets/
├── 01_Logo/
│   ├── SVG/             ← Logo principal en vector (color + blanco)
│   ├── PNG/             ← Logo principal en bitmap (4 tamaños)
│   ├── PDF/             ← HTML imprimible · todas las variantes
│   └── Favicon/         ← .ico, apple-touch, manifest + snippet HTML
├── 02_Variantes/        ← Cada variante con sus PNG + SVG
│   ├── horizontal/      ← Principal sobre Paper
│   ├── negativo/        ← Principal sobre Ink
│   ├── icono/           ← Solo símbolo (16–1024 px)
│   ├── monograma-DS/    ← DS para favicon y app tiles
│   ├── wordmark-redline/ ← Watermark editorial
│   └── apilado/         ← Vertical
├── 03_Redes/
│   ├── instagram/       ← Avatar 1080² + Story 1080×1920
│   ├── linkedin/        ← Avatar 400² + Cover 1584×396
│   ├── whatsapp/        ← Avatar 640²
│   └── (avatares genéricos cuadrados a 256/512/1024)
├── 04_Tipografia/
│   ├── Geist-snippet.css     ← Pegar en cualquier proyecto web
│   └── Geist-bundle/         ← @font-face + README para bajar de Vercel
├── 05_Color/
│   ├── draftstudio-colors.css
│   ├── draftstudio-colors.scss
│   ├── draftstudio-colors.json
│   ├── draftstudio-figma-tokens.json
│   └── draftstudio-paleta-referencia.html  ← Cmd+P → PDF
├── 06_Plantillas/
│   ├── firma-email/         ← HTML + código fuente para correo
│   ├── tarjeta-presentacion/ ← Front + back, 85.6 × 53.98 mm
│   ├── propuesta/           ← 4 páginas, listo para Cmd+P
│   ├── presentacion-deck/   ← Deck HTML auto-escalable
│   ├── hoja-membretada/     ← Carta tamaño, imprimible
│   └── posts-redes/         ← 4 plantillas Instagram 1080²
└── README.md                ← Este archivo
```

---

## Reglas innegociables

1. **Cobalto ≤ 5%** de la superficie. Su trabajo es señalar, no decorar.
2. **Solo Geist y Geist Mono.** Ninguna otra familia tipográfica.
3. **Sin gradientes, sombras, contornos** ni colores fuera del sistema.
4. **Logo principal definitivo**: corner marks + D + "Draft Studio".
   Las marcas auxiliares solo en los contextos documentados.

---

## Usar el logo en web

### Opción A — SVG directo (recomendado)

```html
<!-- copia el contenido de 02_Variantes/horizontal/draftstudio_logo-horizontal_color.svg -->
<img src="/assets/draftstudio_logo-horizontal_color.svg" alt="Draft Studio" width="180" />
```

### Opción B — Favicon completo

Copia el contenido de `01_Logo/Favicon/snippet-html.html` dentro del `<head>` de tu HTML
y los archivos del mismo folder a la raíz del sitio.

```html
<link rel="icon" type="image/x-icon" href="/favicon.ico" />
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
<link rel="manifest" href="/site.webmanifest" />
<meta name="theme-color" content="#0E0E12" />
```

---

## Usar la tipografía

### Opción A — Google Fonts CDN

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet">
```

### Opción B — Self-hosted

Sigue las instrucciones en `04_Tipografia/Geist-bundle/README.md` para bajar
los archivos `.woff2` desde el repo oficial de Vercel y hospedarlos tú.

---

## Usar el color

### En CSS

```html
<link rel="stylesheet" href="05_Color/draftstudio-colors.css">
```

```css
body { background: var(--ds-paper); color: var(--ds-ink); }
.cta { background: var(--ds-cobalto); color: var(--ds-paper); }
```

### En Figma

Importa `05_Color/draftstudio-figma-tokens.json` usando el plugin
**Tokens Studio for Figma**.

### Hoja de referencia para imprimir

Abre `05_Color/draftstudio-paleta-referencia.html` en el navegador →
Cmd+P → Guardar como PDF.

---

## Plantillas operativas

Cada plantilla está en HTML — abre en cualquier navegador, modifica
el contenido (texto, datos, fechas) y, si la quieres en PDF, imprime
desde el browser con Cmd+P / Ctrl+P.

| Plantilla | Tamaño | Uso |
|---|---|---|
| `firma-email/`     | 720 px ancho | Pegar en Gmail / Outlook / Apple Mail |
| `tarjeta-presentacion/` | 85.6 × 53.98 mm | Enviar a imprenta · papel sin estucar 350 gsm |
| `hoja-membretada/` | Carta (letter) | Cartas formales, contratos cortos |
| `propuesta/`       | Carta · 4 págs | Propuestas comerciales |
| `presentacion-deck/` | 1920 × 1080 | Decks de venta / pitch |
| `posts-redes/`     | 1080 × 1080 | 4 layouts para Instagram |

---

## Cuándo NO usar este paquete

- **Recreaciones a mano** del logo. Siempre usa los archivos exportados.
- **Substituir la tipografía.** Si no puedes incrustar Geist en algún
  sistema (rare), usa el wordmark como imagen — nunca otra fuente.
- **Sobre fondos no aprobados.** Solo Paper, Ink o foto tratada
  (desaturada 85%, fondo Paper detrás de elementos UI).

---

## Próximas revisiones

| Activo | Fecha de revisión |
|---|---|
| Manual de marca v2.1 | Q4 2026 |
| Paleta de color | Cuando se necesite (no antes) |
| Plantillas operativas | Iteración continua |

---

## Contacto

Cualquier inconsistencia, error o propuesta de cambio:

**hey@draftstudio.mx** · draftstudio.mx · +52 442 485 0730

— Draft Studio · Dirección creativa interna
