# Contributor notes

This repository contains an Ubuntu GNOME dynamic island. The GNOME Shell 50 bridge is in `bridge/extension.js`; the Quickshell island is in `bridge/shell/gnome.qml` and `bridge/shell/modules/notch/`. The package builder is `build-deb.sh`, and `package.blood` is the version source. `build/` contains generated artifacts and is ignored.

Run `node --check bridge/extension.js`, `node --test bridge/geometry.test.mjs bridge/state.test.mjs bridge/shell/services/weather.test.mjs`, and `sh build-deb.sh` before shipping. If Blood 0.0.28 is installed, also run `blood check` and `blood lint`.

The bridge must restore GNOME's panel and reserved screen space whenever the island exits or the extension is disabled. Keep the Ubuntu install and uninstall commands in `README.md` aligned with the package version and UUID. Preserve the upstream license and attribution when editing copied Quickshell source.

Use the checkout's configured Git identity for commits. Do not override it.
