# Bloom Island for Ubuntu GNOME

This is an **experimental island-only port** for Ubuntu 26.04 with GNOME Shell 50 on Wayland. It packages a GNOME Shell bridge and the [Bloom for Linux](https://github.com/little-systems/bloom-dots) 1.3.0 Quickshell island, including its panels, assets, translations, and spring animations. It does not install Bloom's Windows dock or replace the native [Bloom for Linux](https://bloom-for-linux.vercel.app) project.

The bridge launches Quickshell through XWayland, positions the island, and supplies GNOME window state for Smart mode. While the island is mapped, it hides GNOME's top bar and releases its reserved screen space. Disabling the extension restores the bar and its screen reservation; the bridge does not rewrite GNOME panel settings.

## Install

Quickshell 0.3.2 or later is required. On Ubuntu 26.04, add its [documented PPA](https://github.com/avengemedia/danklinux) before installing the local package:

```sh
sudo add-apt-repository -y ppa:avengemedia/danklinux
sudo apt update
sudo apt install ./build/bloom-island_0.2.3_all.deb
gnome-extensions enable bloom-island@bloom.sehaz.space
```

Run the `apt install` command from this directory after building the package, or use its absolute path. The package declares its Quickshell, Qt QML, XWayland, and system-service dependencies. Log out and back in if GNOME has not discovered the newly installed extension yet.

To return to the original GNOME bar:

```sh
gnome-extensions disable bloom-island@bloom.sehaz.space
```

To remove the package after disabling it, run `sudo apt remove bloom-island`. Your GNOME panel settings are not changed by installation or removal.

## Build and check

Run these commands from this directory on Ubuntu. `build-deb.sh` uses standard `sh`, `sed`, and `dpkg-deb`; Blood 0.0.28 can invoke the same builder with `blood run`. The package version comes from `package.blood`.

```sh
node --check bridge/extension.js
node --test bridge/geometry.test.mjs bridge/state.test.mjs
sh build-deb.sh
dpkg-deb -I build/bloom-island_0.2.3_all.deb
```

If [Blood](https://github.com/anomalyco/blood) is installed, also run `blood check` and `blood lint`. With Clang 16+ installed, `blood run` invokes the same builder. The generated `build/` directory is ignored by Git; attach the `.deb` to a GitHub Release separately if you want to distribute a binary.

## Status and sources

The original island panels and animations are included, but input, fullscreen behavior, Smart/Peek, and panel actions still need live validation on GNOME Wayland. XWayland can limit some interactions. Test disabling the extension before relying on it as your only system bar. If the panel does not reappear during a session, log out and back in with the extension disabled.

The bridge source is in [`bridge/`](bridge/). The copied Bloom for Linux source is GPLv3; see [`bridge/UPSTREAM_LICENSE`](bridge/UPSTREAM_LICENSE) and the third-party notices in [`bridge/licenses/`](bridge/licenses/). The root repository's [GPLv3 license](../../LICENSE) also applies.
