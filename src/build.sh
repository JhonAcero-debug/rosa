#!/bin/sh
# Une la plantilla con el sprite de ilustraciones e íconos y genera index.html en la raíz.
cd "$(dirname "$0")/.." || exit 1
awk 'FNR==NR{sprite=sprite $0; next} /<!--SPRITE-->/{print sprite; next} {print}' src/sprite.svg.html src/index.template.html > index.html
echo "index.html generado ($(wc -c < index.html) bytes)"
