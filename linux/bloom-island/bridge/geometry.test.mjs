import assert from 'node:assert/strict';
import {test} from 'node:test';
import {islandPosition} from './geometry.js';

test('places each island at the top center of its monitor', () => {
    const monitors = [
        {connector: 'eDP-1', x: 0, y: 0, width: 1920},
        {connector: 'HDMI-1', x: 1920, y: 40, width: 2560},
    ];
    assert.deepEqual(islandPosition(monitors, 1, 480), {x: 2960, y: 40});
    assert.deepEqual(islandPosition(monitors, 4, 480), {x: 720, y: 0});
    assert.deepEqual(islandPosition([{connector: 'small', x: 100, y: 20, width: 320}], 0, 480), {x: 100, y: 20});
    assert.equal(islandPosition([], 0, 480), null);
});
