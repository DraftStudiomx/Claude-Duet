# Draft Studio · Repo de samples

Este repo es donde se diseñan y publican los **samples** (propuestas de diseño) que Draft Studio manda a sus clientes junto con la cotización. Cada cliente tiene su propio enlace en `https://samples.draftstudio.mx/<slug>/`, que se publica solo con Vercel al subir cambios a `main`.

Escribe en español con Sergio. Él maneja la relación con el cliente; tú diseñas y construyes.

## Estructura

```
.claude/skills/        Skills de diseño (no se tocan)
marca/                 Manual y activos de marca de Draft Studio (no se tocan)
plantillas/            Piezas reutilizables (footer de crédito)
briefs/<slug>/         Brief del cliente: PRODUCT.md y DESIGN.md. NO se publica.
samples/<slug>/        El sample publicado. Esto SÍ es público.
samples/index.html     Portada neutra. No lista clientes.
vercel.json            Publica solo la carpeta samples/
```

## Cómo se hace un sample nuevo

1. **Slug.** Nombre corto del cliente en minúsculas con guiones, más 4 caracteres al azar para que nadie adivine el enlace de otro cliente: `cafe-brizna-7k2m`. Genera el sufijo con `node -e "console.log(Math.random().toString(36).slice(2,6))"`. Confirma el slug con Sergio.
2. **Brief primero, con impeccable shape.** Todo sample empieza con el paso `shape` de la skill `impeccable` (`.claude/skills/impeccable/`, lee `SKILL.md` y `reference/shape.md`). Haz la entrevista con Sergio y guarda el resultado en `briefs/<slug>/PRODUCT.md` (y `DESIGN.md` si aplica). No escribas código antes de tener el brief confirmado.
   - Las rutas del SKILL.md dicen `.agents/skills/impeccable/...`; en este repo son `.claude/skills/impeccable/...`.
   - Para que impeccable lea el brief del cliente correcto, corre sus scripts con `IMPECCABLE_CONTEXT_DIR=briefs/<slug>`, por ejemplo: `IMPECCABLE_CONTEXT_DIR=briefs/<slug> node .claude/skills/impeccable/scripts/context.mjs`.
   - Nunca pongas PRODUCT.md ni DESIGN.md en la raíz ni dentro de `samples/`: en la raíz se mezclarían clientes, y en `samples/` quedarían públicos.
3. **Construye** en `samples/<slug>/index.html`. Un HTML estático (CSS y JS dentro o en archivos de la misma carpeta) es lo preferido. Si el sample necesita un build (React, etc.), compílalo y deja en `samples/<slug>/` solo el resultado estático, con rutas relativas. Las imágenes y otros archivos van en `samples/<slug>/assets/`.
4. **Celular primero.** Revísalo a 375 px de ancho y en escritorio. Nada de scroll horizontal, textos legibles, botones de al menos 44 px.
5. **Revisa** con las skills de impeccable (`critique`, `polish`, `audit`) antes de entregarlo.
6. **Publica**: commit en `main` con el mensaje `sample: <slug>` y push. Vercel lo publica en un par de minutos en `https://samples.draftstudio.mx/<slug>/`. Dale ese enlace a Sergio.

## Reglas

- **Cada sample nuevo es una carpeta nueva.** Nunca modifiques, muevas ni borres la carpeta de otro sample. Si Sergio pide una segunda versión para el mismo cliente, crea `samples/<slug>-v2/` (y `briefs/<slug>-v2/` si cambia el brief).
- **La identidad es la del cliente**, no la de Draft Studio. Usa su logo, colores y tipografía si Sergio los da; si no, define una dirección propia con impeccable.
- **Marca de Draft Studio solo en el pie**, discreta: copia el bloque de `plantillas/footer-draftstudio.html` al final del `<body>`. Nada más de Draft Studio en el sample.
- **Sin datos reales del cliente** más allá de lo que Sergio te dé. Si falta un texto, una foto o un dato de contacto, usa algo claramente de ejemplo y avísale. No busques ni copies información del cliente por tu cuenta. Nada de precios, cotizaciones ni datos internos dentro del sample.
- **Privacidad entre clientes.** Ningún sample enlaza a otro, y `samples/index.html` nunca lista clientes. Cada sample lleva `<meta name="robots" content="noindex, nofollow">` (Vercel ya manda esa cabecera, esto es un respaldo).
- **No toques** `.claude/skills/`, `marca/` ni `vercel.json` salvo que Sergio lo pida.
- `samples/ejemplo/` es un sample de prueba con un negocio ficticio. Se puede dejar como referencia.

## Marca de Draft Studio (solo para el pie y piezas propias)

Paleta en `marca/Draft Studio - Brand Assets/05_Color/` (Ink #0E0E12, Paper #F1EEE5, Graphite #6B6B72, Cobalto #2B41E5). Tipografía: solo Geist y Geist Mono. Manual completo en `marca/`.
