#!/bin/sh
# À lancer avant chaque envoi : numérote la version pour que les navigateurs ne gardent pas l'ancienne.
cd "$(dirname "$0")" || exit 1
V=$(date -u +%Y%m%d%H%M%S)
printf '%s' "$V" > version.txt
sed -i -E "s#(href=\"styles\.css|src=\"(core|carte|ui|app)\.js)(\?v=[0-9]+)?\"#\1?v=$V\"#g; s#(<meta name=\"version\" content=\")[0-9]*#\1$V#" index.html
echo "$V"
