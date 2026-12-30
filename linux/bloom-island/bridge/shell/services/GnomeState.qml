pragma Singleton

import QtQuick
import Quickshell
import Quickshell.Io

Singleton {
    id: root
    property var clients: []
    property var monitors: []
    readonly property bool available: monitors.length > 0

    FileView {
        path: (Quickshell.env("XDG_RUNTIME_DIR") || "") + "/bloom-island/gnome-state.json"
        watchChanges: true
        printErrors: false
        onFileChanged: reload()
        onLoaded: {
            try {
                const state = JSON.parse(text());
                if (Array.isArray(state.monitors) && Array.isArray(state.clients)) {
                    root.monitors = state.monitors;
                    root.clients = state.clients;
                }
            } catch (error) {
                console.warn("Bloom Island: GNOME window state is invalid");
            }
        }
    }
}
