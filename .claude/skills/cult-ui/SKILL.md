---
name: cult-ui
description: Set up Cult UI (shadcn registry) in any Next.js project. Covers Tailwind v4 check, shadcn init, motion/clsx/tailwind-merge install, @cult-ui registry config, and first-component smoke test. Use when adding Cult UI to a new or existing project.
argument-hint: "[component-name]"
metadata:
  author: draft-studio
  version: "1.0.0"
---

# Cult UI Setup

Instala y configura [Cult UI](https://cult-ui.com) (registry de shadcn) en proyectos Next.js con Tailwind.

<args>$ARGUMENTS</args>

## When to Use

- Agregar Cult UI a un proyecto Next.js nuevo o existente
- Agregar un componente Cult UI específico a un proyecto ya configurado
- Diagnosticar por qué un componente Cult UI no compila o no aplica estilos

---

## Paso 1 — Verifica el Stack

Antes de cualquier instalación, lee `package.json` y `components.json` (si existe):

```bash
# desde la raíz del proyecto
cat package.json
cat components.json 2>/dev/null || echo "no components.json"
```

**Checklist:**

| Dependencia | Requerido | Acción si falta |
|---|---|---|
| `next` | ≥ 13 (App Router) | Actualizar antes de continuar |
| `tailwindcss` | **v4** | Ver bloque de upgrade abajo |
| `components.json` | Presente | Paso 2: shadcn init |
| `motion` | Presente | Paso 3: instalar |
| `framer-motion` | **Ausente** | Paso 3: desinstalar primero |
| `clsx` | Presente | Paso 3: instalar si falta |
| `tailwind-merge` | Presente | Paso 3: instalar si falta |

### Upgrade Tailwind v3 → v4 (solo si está en v3)

**CONFIRMAR CON EL USUARIO antes de correr esto.** El upgrade cambia la configuración de forma significativa.

```bash
# 1. Desinstala v3 y plugins legacy
npm uninstall tailwindcss postcss autoprefixer @tailwindcss/typography @tailwindcss/forms

# 2. Instala v4 + plugin postcss
npm install -D tailwindcss@latest @tailwindcss/postcss

# 3. Reemplaza postcss.config.js/mjs
# De:  { plugins: { tailwindcss: {}, autoprefixer: {} } }
# A:
cat > postcss.config.mjs << 'EOF'
export default {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};
EOF

# 4. Reemplaza tailwind.config.ts/js por @import en el CSS global
# En globals.css, cambia @tailwind base/components/utilities por:
# @import "tailwindcss";
```

> **Nota:** En v4 no hay `tailwind.config.ts`. Las extensiones de tema van en el CSS con `@theme {}`.

---

## Paso 2 — Inicializa shadcn (si no hay components.json)

Si ya existe `components.json`, **no lo toques** — ir directo al Paso 3.

```bash
npx shadcn@latest init
```

Respuestas recomendadas:
- Style: **New York** (mejor para Cult UI)
- Base color: **Neutral**
- CSS variables: **Yes**
- Tailwind CSS: detecta automáticamente la versión

Verifica que generó `components.json` y que `src/components/ui/` (o `components/ui/`) existe.

---

## Paso 3 — Instala Dependencias

```bash
# 1. Si framer-motion está instalado, desinstálalo PRIMERO
npm uninstall framer-motion

# 2. Instala motion (la librería que usa Cult UI — NO framer-motion)
npm install motion

# 3. clsx y tailwind-merge (si no están)
npm install clsx tailwind-merge
```

> **Importante:** Cult UI importa desde `motion/react`, no desde `framer-motion`. Tener ambas en paralelo causa errores de módulo duplicado.

Verifica en `package.json`:
```json
"dependencies": {
  "motion": "^...",
  "clsx": "^...",
  "tailwind-merge": "^..."
}
```

---

## Paso 4 — Configura el Registry @cult-ui

Edita `components.json` y agrega el bloque `registries`. Si ya existía, fusiona sin sobrescribir:

```json
{
  "$schema": "...",
  "style": "new-york",
  "rsc": true,
  "tsx": true,
  "tailwind": { ... },
  "aliases": { ... },
  "registries": {
    "@cult-ui": "https://cult-ui.com/r/{name}.json"
  }
}
```

### Edición segura con Node (evita errores manuales)

```bash
node -e "
const fs = require('fs');
const cfg = JSON.parse(fs.readFileSync('components.json', 'utf8'));
cfg.registries = { ...(cfg.registries || {}), '@cult-ui': 'https://cult-ui.com/r/{name}.json' };
fs.writeFileSync('components.json', JSON.stringify(cfg, null, 2) + '\n');
console.log('components.json actualizado');
"
```

---

## Paso 5 — Smoke Test con cosmic-button

```bash
npx shadcn@latest add https://cult-ui.com/r/cosmic-button.json
```

**Verifica:**
1. El archivo existe en `components/ui/cosmic-button.tsx` (o donde shadcn configuró `components`)
2. Importa sin errores de TypeScript: `npx tsc --noEmit`

**Agrega a una página de prueba** (`app/page.tsx` o `pages/index.tsx`):

```tsx
import { CosmicButton } from "@/components/ui/cosmic-button";

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center">
      <CosmicButton>Cult UI funciona ✓</CosmicButton>
    </main>
  );
}
```

```bash
npm run dev
# Abre http://localhost:3000 y verifica que el botón renderiza
```

---

## Agregar Componentes Adicionales

Una vez configurado el registry, hay dos formas:

```bash
# Opción A — URL directa (siempre funciona)
npx shadcn@latest add https://cult-ui.com/r/{nombre-componente}.json

# Opción B — sintaxis @cult-ui (requiere que el registry esté en components.json)
npx shadcn@latest add @cult-ui/{nombre-componente}
```

Ejemplos de componentes populares:

| Componente | URL directa |
|---|---|
| cosmic-button | `https://cult-ui.com/r/cosmic-button.json` |
| text-animate | `https://cult-ui.com/r/text-animate.json` |
| bg-animate-card | `https://cult-ui.com/r/bg-animate-card.json` |
| magnetic | `https://cult-ui.com/r/magnetic.json` |
| direction-aware-tabs | `https://cult-ui.com/r/direction-aware-tabs.json` |
| typewriter | `https://cult-ui.com/r/typewriter.json` |

Explora todos en [cult-ui.com](https://cult-ui.com).

---

## Troubleshooting

### "registry not found" al usar @cult-ui/
Usa la URL directa:
```bash
npx shadcn@latest add https://cult-ui.com/r/{nombre}.json
```

### "Cannot find module 'motion/react'"
Causa: `framer-motion` instalado en paralelo o `motion` no instalado.
```bash
npm uninstall framer-motion
npm install motion
```

### Las clases Tailwind del componente no aplican
Causa: Tailwind v3 activo o configuración postcss desactualizada.
1. Verifica `tailwindcss` en `package.json` — debe ser `^4.x`
2. Verifica `postcss.config.mjs` usa `@tailwindcss/postcss`
3. Verifica `globals.css` tiene `@import "tailwindcss"` (no las tres directivas `@tailwind`)

### shadcn init falla en Next.js 15 + React 19
```bash
# Fuerza la versión compatible
npx shadcn@canary init
```

### Conflicto de tipos con React 19
```bash
npm install --save-dev @types/react@latest @types/react-dom@latest
```
