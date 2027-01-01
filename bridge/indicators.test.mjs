import assert from 'node:assert/strict';
import {test} from 'node:test';
import {attachIndicators, restoreIndicators} from './indicators.js';

function box() {
    return {
        children: [],
        get_children() { return this.children; },
        add_child(actor) { this.children.push(actor); actor.parent = this; },
        remove_child(actor) { this.children.splice(this.children.indexOf(actor), 1); actor.parent = null; },
        insert_child_at_index(actor, index) { this.children.splice(index, 0, actor); actor.parent = this; },
    };
}

test('moves native indicators into the capsule and restores panel order', () => {
    const panel = box();
    const capsule = box();
    const actor = {get_parent() { return this.parent; }};
    const other = {get_parent() { return this.parent; }};
    panel.add_child(actor);
    panel.add_child(other);
    const originals = new Map();
    assert.equal(attachIndicators({clipboardIndicator: actor}, capsule, originals), true);
    assert.deepEqual(panel.children, [other]);
    restoreIndicators(capsule, originals);
    assert.deepEqual(panel.children, [actor, other]);
    assert.equal(originals.size, 0);
});
