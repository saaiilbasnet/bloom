export function shellState(monitors, windows, workspace) {
    return {
        monitors: monitors.map((monitor, id) => ({
            ...monitor,
            id,
            scale: 1,
            reserved: [0, 0, 0, 0],
            activeWorkspace: {id: workspace},
        })),
        clients: windows.map(window => ({
            address: String(window.sequence),
            monitor: window.monitor,
            workspace: {id: window.workspace},
            at: [window.frame.x, window.frame.y],
            size: [window.frame.width, window.frame.height],
            mapped: true,
            hidden: window.minimized || window.skipTaskbar,
            pinned: window.sticky,
            fullscreen: window.fullscreen ? 2 : window.maximized ? 1 : 0,
            focusHistoryID: window.focused ? 0 : 1,
        })),
    };
}
