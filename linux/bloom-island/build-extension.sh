#!/bin/sh
set -eu
cd "$(dirname "$0")"

mkdir -p build
stage=$(mktemp -d build/extension-stage.XXXXXX)
trap 'rm -rf "$stage"' EXIT HUP INT TERM
cp bridge/metadata.json bridge/extension.js bridge/geometry.js bridge/state.js bridge/UPSTREAM_LICENSE bridge/ATTRIBUTION.md "$stage/"
cp -a bridge/shell bridge/licenses "$stage/"
find "$stage" -type d -name __pycache__ -prune -exec rm -rf '{}' +
find "$stage" -type f -name '*.pyc' -delete
rm -f "$stage/shell/modules/notch/shaders/build.sh"
gnome-extensions pack -f -o "$PWD/build" \
    --extra-source=geometry.js --extra-source=state.js \
    --extra-source=shell --extra-source=licenses \
    --extra-source=UPSTREAM_LICENSE --extra-source=ATTRIBUTION.md \
    "$stage"
