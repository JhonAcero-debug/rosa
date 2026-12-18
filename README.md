# Catálogo de oficios de playa — Bocagrande y El Laguito

Página web del catálogo, hecha a partir del diseño de Illustrator (1440 px). Datos ficticios.

**Web publicada:** https://jhonacero-debug.github.io/rosa/

## La página

- `index.html` — la página (se genera desde `src/`, ver abajo)
- `css/estilos.css` — estilos: paleta, Montserrat local, degradados, versión para celular
- `js/datos.js` — los 8 perfiles ficticios, servicios y precios
- `js/app.js` — buscador, filtros, ventana de perfil, Mi lista, idioma ES/EN, letra grande y alto contraste
- `js/qr.js` — genera el QR de cada perfil con la dirección real de la web

Para cambiar el HTML, edita `src/index.template.html` y vuelve a generar `index.html`:

```sh
sh src/build.sh
```

(`src/sprite.svg.html` tiene las ilustraciones e íconos que se insertan en la página.)

## Recursos del diseño

- `04_Illustrator/` — diseño en SVG editable (página 1440, ventana de perfil 760, panel "Mi lista" 440, 8 perfiles)
- `01_Fuentes/` — Montserrat (licencia OFL)
- `02_Imagenes/` — ilustraciones e íconos
- `03_Colores/` — paleta
- `06_Prototipo_web/` — prototipo anterior, como referencia
- `07_Documentacion/` — brief del diseño
