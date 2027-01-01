const NAMES = ['clipboardIndicator', 'vitalsMenu'];

export function attachIndicators(statusArea, capsule, originals) {
    for (const name of NAMES) {
        const actor = statusArea[name];
        if (!actor || originals.has(actor) || !actor.get_parent())
            continue;
        const parent = actor.get_parent();
        const index = parent.get_children().indexOf(actor);
        parent.remove_child(actor);
        capsule.add_child(actor);
        originals.set(actor, {parent, index});
    }
    return capsule.get_children().length > 0;
}

export function restoreIndicators(capsule, originals) {
    for (const [actor, {parent, index}] of originals) {
        if (actor.get_parent() === capsule) {
            capsule.remove_child(actor);
            parent.insert_child_at_index(actor, Math.min(index, parent.get_children().length));
        }
    }
    originals.clear();
}
