# Geist Bundle — Draft Studio

## Cómo bajar los archivos de Geist

Geist y Geist Mono son tipografías **open-source** (licencia SIL OFL 1.1)
creadas y mantenidas por Vercel.

1. Ve a:
   - **Geist:**       https://github.com/vercel/geist-font/releases
   - **Geist Mono:**  https://github.com/vercel/geist-font (mismo repo, carpeta /fonts/GeistMono)
2. Descarga la última release (.zip).
3. Extrae los archivos `.woff2` y `.ttf` y colócalos dentro de una
   carpeta `./fonts/` al lado del `fontface.css` incluido aquí.

## Estructura final esperada

```
04_Tipografia/Geist-bundle/
├── fontface.css         ← (incluido en este paquete)
├── README.md            ← (este archivo)
└── fonts/               ← (lo bajas tú de Vercel)
    ├── Geist-Light.woff2
    ├── Geist-Light.ttf
    ├── Geist-Regular.woff2
    ├── Geist-Regular.ttf
    ├── Geist-Medium.woff2
    ├── Geist-Medium.ttf
    ├── Geist-SemiBold.woff2
    ├── Geist-SemiBold.ttf
    ├── Geist-Bold.woff2
    ├── Geist-Bold.ttf
    ├── GeistMono-Regular.woff2
    ├── GeistMono-Regular.ttf
    ├── GeistMono-Medium.woff2
    ├── GeistMono-Medium.ttf
    └── OFL.txt          ← licencia incluida en la release
```

## Uso

```html
<link rel="stylesheet" href="./04_Tipografia/Geist-bundle/fontface.css">
```

Y en tu CSS:

```css
body { font-family: "Geist", system-ui, sans-serif; }
code, .mono { font-family: "Geist Mono", ui-monospace, monospace; }
```

## Por qué no incluí los archivos de fuente directamente

Distribuir el binario completo requiere copiar también el OFL.txt
de cada release con la atribución a Vercel — y la versión va a quedar
obsoleta. Es más limpio que descargues directo del repositorio
oficial: siempre tendrás la última versión + la licencia vigente.

Si necesitas evitar dependencia externa por completo, también puedes
usar el snippet de Google Fonts CDN incluido en
`04_Tipografia/Geist-snippet.css`.

— Draft Studio
