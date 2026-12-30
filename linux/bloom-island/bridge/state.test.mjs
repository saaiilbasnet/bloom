import assert from 'node:assert/strict';
import {test} from 'node:test';
import {shellState} from './state.js';

test('maps GNOME windows to the island overlap and fullscreen contract', () => {
    const state = shellState(
        [{name: 'eDP-1', x: 0, y: 0, width: 1920, height: 1080}],
        [{sequence: 42, monitor: 0, workspace: 2, frame: {x: 0, y: 0, width: 1920, height: 1080},
          minimized: false, skipTaskbar: false, sticky: false, fullscreen: true, maximized: true, focused: true}],
        2,
    );
    assert.equal(state.monitors[0].activeWorkspace.id, 2);
    assert.deepEqual(state.clients[0].at, [0, 0]);
    assert.equal(state.clients[0].fullscreen, 2);
    assert.equal(state.clients[0].focusHistoryID, 0);
});

test('keeps minimized windows out of Smart overlap and marks maximized windows', () => {
    const state = shellState([], [
        {sequence: 7, monitor: 1, workspace: 0, frame: {x: 20, y: 10, width: 800, height: 600},
         minimized: true, skipTaskbar: false, sticky: true, fullscreen: false, maximized: true, focused: false},
    ], 0);
    assert.equal(state.clients[0].hidden, true);
    assert.equal(state.clients[0].pinned, true);
    assert.equal(state.clients[0].fullscreen, 1);
});
