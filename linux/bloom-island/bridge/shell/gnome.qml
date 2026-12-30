//@ pragma Env QS_NO_RELOAD_POPUP=1

import QtQuick
import Quickshell
import qs.services
import "modules/notch"
import "common/render"
import "common/i18n"

ShellRoot {
    id: shell

    Binding { target: Render; property: "uiScale"; value: Settings.values["bloom-scale"] }
    Binding { target: Render; property: "fontScale"; value: Settings.values["bloom-font-scale"] }
    Binding { target: Render; property: "animationStyle"; value: Settings.values["bloom-animation-style"] }
    Binding { target: Render; property: "reduceMotion"; value: Settings.values["bloom-reduce-motion"] }
    Binding { target: Render; property: "scale"; value: (Settings.values["bloom-scale"] || 1) * Math.max(1, ...Quickshell.screens.map(s => s.devicePixelRatio || 1)) }
    Binding { target: Fonts; property: "override"; value: Settings.values["bloom-font-family"] }
    Binding { target: I18n; property: "setting"; value: Settings.values["bloom-language"] ?? "system" }
    Binding { target: I18n; property: "environment"; value: ({ LC_ALL: Quickshell.env("LC_ALL") || "", LC_MESSAGES: Quickshell.env("LC_MESSAGES") || "", LANG: Quickshell.env("LANG") || "" }) }

    Component.onCompleted: CalendarState.remaining()

    Variants {
        model: Quickshell.screens
        delegate: Loader {
            required property var modelData
            Component.onCompleted: setSource(Qt.resolvedUrl("modules/notch/NotchWindow.qml"), { modelData: modelData })
        }
    }
}
