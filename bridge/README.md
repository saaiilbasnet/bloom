# GNOME bridge

`extension.js` starts Quickshell, positions the island window, provides GNOME window state, and hides the GNOME panel only while an island window exists. It restores the panel and screen reservation when the island exits or the extension is disabled. `geometry.js` and `state.js` contain the layout logic tested by Node.

`shell/gnome.qml` loads the island from the [Bloom for Linux](https://github.com/little-systems/bloom-dots) 1.3.0 Quickshell sources. Other files under `shell/` support its panels, settings, services, assets, and translations. See the [root README](../README.md) for installation and current limitations.
