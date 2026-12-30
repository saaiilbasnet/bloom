export function islandPosition(monitors, index, width) {
    const monitor = monitors[index]
        ?? monitors[0];
    if (!monitor)
        return null;
    return {
        x: Math.max(monitor.x, Math.round(monitor.x + (monitor.width - width) / 2)),
        y: monitor.y,
    };
}
