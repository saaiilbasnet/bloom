# GNOME Wayland bridge

`extension.js` manages the GNOME panel lifecycle, Quickshell process, window positioning, and state file used by the island. `geometry.js` and `state.js` contain the testable layout logic. `shell/` is the Bloom for Linux 1.3.0 Quickshell island, adapted through `shell/gnome.qml` and `shell/modules/notch/NotchWindow.qml` for this bridge.

The bridge tracks its island windows, hides the GNOME panel and removes its reserved work area while they exist, then restores both on exit or disable. It leaves GNOME panel settings alone. See the [install and build guide](../README.md) for commands and known validation gaps.

The extension ZIP includes the QML island sources and [upstream attribution](ATTRIBUTION.md). It requires Quickshell and other system tools to be installed separately; GNOME's extension website does not install Debian dependencies.
