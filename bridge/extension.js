import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Meta from 'gi://Meta';
import St from 'gi://St';

import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {islandPosition} from './geometry.js';
import {shellState} from './state.js';
import {attachIndicators, restoreIndicators} from './indicators.js';

export default class BloomIslandBridge extends Extension {
    enable() {
        this._windows = new Map();
        this._barHiddenByUs = false;
        this._strutRemoved = false;
        this._indicatorOriginals = new Map();
        this._indicatorCapsule = new St.BoxLayout({
            style: 'background-color: rgba(0, 0, 0, 0.92); border-radius: 18px; padding: 0 5px;',
            height: 36,
            reactive: true,
        });
        this._panelId = Main.layoutManager.panelBox.connect('notify::visible', () => {
            if (this._windows.size > 0 && Main.layoutManager.panelBox.visible) {
                this._barHiddenByUs = true;
                Main.layoutManager.panelBox.hide();
            }
        });
        const shell = GLib.build_filenamev([this.path, 'shell', 'gnome.qml']);
        const quickshell = GLib.find_program_in_path('quickshell');
        if (!quickshell || !GLib.file_test(shell, GLib.FileTest.IS_REGULAR)) {
            console.warn('Bloom Island: Quickshell or the GNOME shell entry is missing');
            return;
        }

        const stateDir = GLib.build_filenamev([GLib.get_user_runtime_dir(), 'bloom-island']);
        GLib.mkdir_with_parents(stateDir, 0o700);
        this._statePath = GLib.build_filenamev([stateDir, 'gnome-state.json']);
        this._stateSource = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 1, () => {
            this._publishState();
            this._syncIndicators();
            return GLib.SOURCE_CONTINUE;
        });
        this._focusId = global.display.connect('notify::focus-window', () => this._publishState());
        this._workspaceId = global.window_manager.connect('switch-workspace', () => this._publishState());
        this._publishState();

        this._mapId = global.window_manager.connect('map', (_manager, actor) => {
            const window = actor.get_meta_window();
            if (window?.get_pid() === Number(this._process?.get_identifier()) &&
                window.get_window_type() === Meta.WindowType.DOCK)
                this._manage(window);
            this._publishState();
        });
        this._monitorsId = Main.layoutManager.connect('monitors-changed', () => {
            for (const window of this._windows.keys())
                this._place(window);
            this._publishState();
        });

        try {
            const launcher = new Gio.SubprocessLauncher({flags: Gio.SubprocessFlags.NONE});
            // shortcut: XWayland keeps Bloom's QML panel; use a native Wayland surface if input fails.
            launcher.setenv('QT_QPA_PLATFORM', 'xcb', true);
            const argv = [quickshell, '-p', shell];
            this._process = launcher.spawnv(argv);
            launcher.close?.();
            this._process.wait_async(null, (process, result) => {
                try {
                    process.wait_finish(result);
                } catch (error) {
                    console.warn(`Bloom Island exited: ${error.message}`);
                }
                if (this._process !== process)
                    return;
                this._process = null;
                this._clearWindows();
                this._restorePanel();
            });
        } catch (error) {
            console.error(`Bloom Island failed to start: ${error.message}`);
        }
    }

    _manage(window) {
        if (this._windows.has(window))
            return;
        const state = {
            above: window.is_above(),
            sticky: window.is_on_all_workspaces(),
            positionId: window.connect('position-changed', () => this._place(window)),
            unmanagedId: window.connect('unmanaged', () => this._unmanage(window, true)),
        };
        this._windows.set(window, state);
        window.make_above();
        window.stick();
        this._place(window);
        this._syncIndicators();
        if (!this._strutRemoved) {
            // GNOME keeps the panel's window reservation even while its actor is hidden.
            Main.layoutManager.untrackChrome(Main.layoutManager.panelBox);
            Main.layoutManager.trackChrome(Main.layoutManager.panelBox, {affectsStruts: false, trackFullscreen: true});
            this._strutRemoved = true;
        }
        Main.panel.show();
        if (Main.layoutManager.panelBox.visible) {
            this._barHiddenByUs = true;
            Main.layoutManager.panelBox.hide();
        }
    }

    _place(window) {
        const monitors = Main.layoutManager.monitors.map(monitor => ({
            ...monitor,
        }));
        const width = window.get_frame_rect().width;
        const position = islandPosition(monitors, window.get_monitor(), width);
        if (!position)
            return;
        const frame = window.get_frame_rect();
        if (frame.x !== position.x || frame.y !== position.y)
            window.move_frame(true, position.x, position.y);
        this._placeIndicators();
    }

    _syncIndicators() {
        if (this._windows.size === 0)
            return;
        if (!this._indicatorCapsule.get_parent())
            Main.layoutManager.addChrome(this._indicatorCapsule, {affectsStruts: false, trackFullscreen: true});
        this._indicatorCapsule.visible = attachIndicators(Main.panel.statusArea,
            this._indicatorCapsule, this._indicatorOriginals);
        this._placeIndicators();
    }

    _placeIndicators() {
        const monitor = Main.layoutManager.primaryMonitor;
        if (!monitor || !this._indicatorCapsule)
            return;
        const width = this._indicatorCapsule.get_preferred_width(-1)[1];
        const x = Math.min(monitor.x + monitor.width - width,
            Math.round(monitor.x + monitor.width / 2 + 250));
        this._indicatorCapsule.set_position(Math.max(monitor.x, x), monitor.y);
    }

    _publishState() {
        const monitors = Main.layoutManager.monitors.map((monitor, index) => ({
            name: global.display.get_monitor_plug_name?.(index) ?? `monitor-${index}`,
            x: monitor.x, y: monitor.y, width: monitor.width, height: monitor.height,
        }));
        const windows = global.get_window_actors().map(actor => actor.get_meta_window())
            .filter(window => window && !this._windows.has(window))
            .map(window => ({
                sequence: window.get_stable_sequence(),
                monitor: window.get_monitor(),
                workspace: window.get_workspace()?.index() ?? -1,
                frame: window.get_frame_rect(),
                minimized: window.minimized,
                skipTaskbar: window.is_skip_taskbar(),
                sticky: window.is_on_all_workspaces(),
                fullscreen: window.is_fullscreen(),
                maximized: window.maximized_horizontally && window.maximized_vertically,
                focused: window === global.display.focus_window,
            }));
        const state = shellState(monitors, windows, global.workspace_manager.get_active_workspace_index());
        const temporary = `${this._statePath}.tmp`;
        try {
            GLib.file_set_contents(temporary, JSON.stringify(state));
            Gio.File.new_for_path(temporary).move(Gio.File.new_for_path(this._statePath), Gio.FileCopyFlags.OVERWRITE, null, null);
        } catch (error) {
            if (!this._stateWarned)
                console.warn(`Bloom Island state is unavailable: ${error.message}`);
            this._stateWarned = true;
        }
    }

    _unmanage(window, destroyed = false) {
        const state = this._windows.get(window);
        if (!state)
            return;
        window.disconnect(state.positionId);
        window.disconnect(state.unmanagedId);
        if (!destroyed && !state.above)
            window.unmake_above();
        if (!destroyed && !state.sticky)
            window.unstick();
        this._windows.delete(window);
        if (this._windows.size === 0)
            this._restorePanel();
    }

    _clearWindows() {
        for (const window of [...this._windows.keys()])
            this._unmanage(window);
    }

    _restorePanel() {
        if (this._indicatorCapsule?.get_parent()) {
            restoreIndicators(this._indicatorCapsule, this._indicatorOriginals);
            Main.layoutManager.removeChrome(this._indicatorCapsule);
        }
        if (this._strutRemoved) {
            Main.layoutManager.untrackChrome(Main.layoutManager.panelBox);
            Main.layoutManager.trackChrome(Main.layoutManager.panelBox, {affectsStruts: true, trackFullscreen: true});
            this._strutRemoved = false;
        }
        if (this._barHiddenByUs)
            Main.layoutManager.panelBox.show();
        Main.panel.show();
        this._barHiddenByUs = false;
    }

    disable() {
        if (this._mapId)
            global.window_manager.disconnect(this._mapId);
        if (this._monitorsId)
            Main.layoutManager.disconnect(this._monitorsId);
        if (this._focusId)
            global.display.disconnect(this._focusId);
        if (this._workspaceId)
            global.window_manager.disconnect(this._workspaceId);
        if (this._stateSource)
            GLib.source_remove(this._stateSource);
        Main.layoutManager.panelBox.disconnect(this._panelId);
        try {
            this._process?.send_signal(15);
        } catch (error) {
            console.warn(`Bloom Island could not stop cleanly: ${error.message}`);
        }
        this._process = null;
        this._clearWindows();
        this._restorePanel();
    }
}
