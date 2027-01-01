#!/bin/sh
set -eu
cd "$(dirname "$0")"

version=$(sed -n 's/^[[:space:]]*version: "\([0-9][0-9.]*\)"$/\1/p' package.blood)
if [ -z "$version" ]; then
    echo 'Invalid package version in package.blood' >&2
    exit 1
fi

stage="build/stage-$version"
extension="$stage/usr/share/gnome-shell/extensions/bloom-island@saaiilbasnet.github.io"
rm -rf "$stage"
mkdir -p "$stage/DEBIAN" "$extension"
cp bridge/metadata.json bridge/extension.js bridge/geometry.js bridge/state.js bridge/indicators.js bridge/UPSTREAM_LICENSE bridge/ATTRIBUTION.md "$extension/"
cp -a bridge/shell bridge/licenses "$extension/"
find "$extension" -type d -name __pycache__ -prune -exec rm -rf '{}' +
cat > "$stage/DEBIAN/control" <<EOF
Package: bloom-island
Version: $version
Architecture: all
Maintainer: Saaiil Basnet
Depends: gnome-shell (>= 50), gnome-shell (<< 51), quickshell (>= 0.3.2), xwayland, network-manager, bluez, upower, brightnessctl, cava, pipewire-pulse | pulseaudio, gnome-control-center, gnome-system-monitor, zenity, qml6-module-qtquick-effects, qml6-module-qtquick-shapes, qt6-svg-plugins, qt6-image-formats-plugins
Section: gnome
Priority: optional
Description: Bloom dynamic island for GNOME Shell
EOF
dpkg-deb --root-owner-group --build "$stage" "build/bloom-island_${version}_all.deb"
