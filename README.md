# Bloom Island for Ubuntu GNOME

An experimental dynamic island for **Ubuntu 26.04, GNOME Shell 50, and Wayland**. It brings the [Bloom for Linux](https://github.com/little-systems/bloom-dots) Quickshell island to GNOME, including its spring animations and island panels. This project installs the island only; it does not replace your desktop dock.

The GNOME bridge starts the island, places it at the top of the screen, and hides GNOME's top bar while the island is running. Disabling the bridge restores the original bar and its screen space. Your GNOME panel settings are not rewritten.

Scroll on the island with a mouse wheel or touchpad to move between its panels. Command Center controls Wi-Fi, Bluetooth, island visibility mode, Do Not Disturb, power saver, sound, and brightness. Its Display, Settings, Task Manager, and Power buttons open the corresponding GNOME tools; Restart reloads the island. Power offers Lock, Suspend, Log out, Restart, and Shut down. If Clipboard Indicator or Vitals is enabled, its native GNOME control appears in a capsule beside the island, with its original menu.

## Install from source

Run these commands in a terminal on Ubuntu 26.04. The [Quickshell PPA](https://launchpad.net/~avengemedia/+archive/ubuntu/danklinux) supplies the required Quickshell package.

```sh
sudo apt install git software-properties-common
sudo add-apt-repository -y ppa:avengemedia/danklinux
sudo apt update
git clone https://github.com/saaiilbasnet/bloom.git bloom-island
cd bloom-island
sh build-deb.sh
sudo apt install ./build/bloom-island_0.2.8_all.deb
```

**Log out and back in** so GNOME discovers the newly installed extension. Then enable it:

```sh
gnome-extensions enable bloom-island@saaiilbasnet.github.io
```

The `.deb` declares its Quickshell, Qt, XWayland, and system-tool dependencies. The package supports GNOME Shell 50; `apt` will reject it on other Shell versions. If you used the older `bloom-island@bloom.sehaz.space` UUID, disable that extension before logging out.

## Disable or remove

To bring back the original GNOME top bar:

```sh
gnome-extensions disable bloom-island@saaiilbasnet.github.io
```

To uninstall, disable the extension first, then run `sudo apt remove bloom-island`. If the bar does not return within the current session, log out and back in with the extension disabled.

## Build and check

The Debian package is built with `sh`, `sed`, and `dpkg-deb`; its version comes from [`package.blood`](package.blood). [Blood](https://github.com/anomalyco/blood) is optional for users and can invoke the same builder with `blood run` when Clang 16+ is installed.

```sh
node --check bridge/extension.js
node --test bridge/geometry.test.mjs bridge/state.test.mjs bridge/shell/services/weather.test.mjs
sh build-deb.sh
dpkg-deb -I build/bloom-island_0.2.8_all.deb
```

The source lives in [`bridge/`](bridge/). Its `extension.js` manages the GNOME panel and Quickshell process; `shell/gnome.qml` loads the island. The copied Bloom for Linux source is GPLv3; see [upstream attribution](bridge/ATTRIBUTION.md), its [license](bridge/UPSTREAM_LICENSE), and the [third-party notices](bridge/licenses/). This repository is also [GPLv3](LICENSE).

## Current status

The island, panels, assets, and animations are included. Input, fullscreen behavior, Smart/Peek, and every panel action still need live validation on GNOME Wayland. Quickshell runs through XWayland, which may limit some interactions. Please report the Ubuntu version, GNOME version, and steps to reproduce when filing an issue.
