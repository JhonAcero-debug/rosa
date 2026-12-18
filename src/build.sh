#!/bin/sh
# Une la plantilla con el sprite de ilustraciones e íconos y genera index.html en la raíz.
# A cada CSS/JS le añade ?v=<huella del contenido>, para que el navegador descargue
# siempre la versión nueva cuando el archivo cambia.
cd "$(dirname "$0")/.." || exit 1
awk 'FNR==NR{sprite=sprite $0; next} /<!--SPRITE-->/{print sprite; next} {print}' src/sprite.svg.html src/index.template.html > index.html
for f in css/estilos.css js/datos.js js/qr.js js/app.js; do
  v=$(md5sum "$f" | cut -c1-8)
  sed -i "s|\"$f\"|\"$f?v=$v\"|" index.html
done
echo "index.html generado ($(wc -c < index.html) bytes)"
grep -o '"[a-z]*/[a-z]*\.\(css\|js\)?v=[0-9a-f]*"' index.html
