#!/bin/sh
set -eu
cd "$(dirname "$0")"

version=$(sed -n 's/^[[:space:]]*version: "\([0-9][0-9.]*\)"$/\1/p' package.blood)
if [ -z "$version" ]; then
    echo 'Invalid package version in package.blood' >&2
    exit 1
fi

stage="build/stage-$version"
extension="$stage/usr/share/gnome-shell/extensions/bloom-island@bloom.sehaz.space"
rm -rf "$stage"
mkdir -p "$stage/DEBIAN" "$extension"
cp bridge/metadata.json bridge/extension.js bridge/geometry.js bridge/state.js bridge/UPSTREAM_LICENSE "$extension/"
cp -a bridge/shell bridge/licenses "$extension/"
cat > "$stage/DEBIAN/control" <<EOF
Package: bloom-island
Version: $version
Architecture: all
Maintainer: Saaiil Basnet
Depends: gnome-shell (>= 50), gnome-shell (<< 51), quickshell (>= 0.3.2), xwayland, network-manager, bluez, upower, brightnessctl, cava, qml6-module-qtquick-effects, qml6-module-qtquick-shapes, qt6-svg-plugins, qt6-image-formats-plugins
Section: gnome
Priority: optional
Description: Bloom dynamic island for GNOME Shell
EOF
dpkg-deb --root-owner-group --build "$stage" "build/bloom-island_${version}_all.deb"
