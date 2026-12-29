#!/bin/zsh
# Builds the named cars into dist/newcars (not used by the game until they are approved).  scripts/cars/build.sh p930 mini68 ...
cd ${0:A:h}/../..; mkdir -p dist/newcars; T=${TMPDIR:-/tmp}/sgpcars; mkdir -p $T; K=~/.claude/skills/car-model-import/scripts; D=$PWD
one() { node -e "import('$D/scripts/cars/$1.mjs').then(m=>m.default().write('$T/$1.obj'))" | cut -c1-200 && (cd $K && node import-car.mjs --in $T/$1.obj --id new_$1 --nosimp --n16 --crease 28 --weld 0.0003 --flip no \
  --map '^paint$=paint,^glass$=glass,^clearglass$=clearglass,^light$=light,^red$=red,^redglass$=redglass,^grille$=grille,^trim$=trim,^base$=base,^chrome$=chrome,^carbon$=carbon,^plate$=plate,^tire$=tire,^rim$=rim,^wheel$=wheel,^orangeglass$=orangeglass,^lamp$=lamp,^badge$=badge,^engine$=engine,^disc$=disc,^caliper$=caliper' --out $D/dist/newcars/$1.js 2>&1 | grep -iE "wrote|error|cannot"); }
for c in $@; do one $c & done; wait
