import QtQuick
import Quickshell
import qs.services

// The Command Center panel: binds CommandCenterView to the services and runs
// its actions (notification history now lives at the top-right corner).
CommandCenterView {
	id: root

	signal subpanelRequested(string name)

	function _nextMode(mode) {
		return mode === "fixed" ? "smart" : mode === "smart" ? "peek" : "fixed";
	}

	theme: Theme
	light: Theme.isLight
	wifiKnown: Network.available
	wifiEnabled: Network.wifiEnabled
	wifiConnected: Network.connected
	ssid: Network.ssid
	bluetoothPowered: Bluetooth.powered
	bluetoothNames: Bluetooth.devices.filter(d => d.connected).map(d => d.name)
	notchMode: Settings.values["bloom-notch-mode"]
	dnd: !!Settings.values["bloom-notifications-dnd"]
	energySaver: Battery.energySaver
	powerAvailable: Settings.values["bloom-enabled-modules"].includes("session")
	volume: Audio.volume
	muted: Audio.muted
	brightness: Brightness.available ? Brightness.percent : -1

	Component.onCompleted: {
		Network.hold("command-center", true);
		Bluetooth.hold("command-center", true);
	}
	Component.onDestruction: {
		Network.hold("command-center", false);
		Bluetooth.hold("command-center", false);
	}

	onWifiToggled: Network.setWifi(!Network.wifiEnabled)
	onWifiOpened: root.subpanelRequested("wifi")
	onBluetoothToggled: Bluetooth.setPowered(!Bluetooth.powered)
	onBluetoothOpened: root.subpanelRequested("bluetooth")
	onDisplayRequested: Quickshell.execDetached(["gnome-control-center", "display"])
	onNotchModeCycled: Settings.set("bloom-notch-mode", root._nextMode(root.notchMode))
	onDndToggled: {
		Settings.set("bloom-notifications-dnd", !root.dnd);
		Quickshell.execDetached(["gsettings", "set", "org.gnome.desktop.notifications", "show-banners", root.dnd ? "true" : "false"]);
	}
	onEnergySaverToggled: Battery.setEnergySaver(!root.energySaver)
	onPowerRequested: Quickshell.execDetached(["sh", Quickshell.shellPath("scripts/gnome-power.sh")])
	onSettingsRequested: Quickshell.execDetached(["gnome-control-center"])
	onRestartRequested: Quickshell.reload()
	onTaskManagerRequested: TaskManager.open()
	onVolumeChosen: value => Audio.setVolume(value)
	onBrightnessChosen: percent => Brightness.setPercent(percent)
}
