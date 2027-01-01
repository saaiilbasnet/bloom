import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync, writeFileSync, readFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

test('power choices invoke the expected GNOME session action', () => {
    const dir = mkdtempSync(join(tmpdir(), 'bloom-power-'));
    try {
        for (const name of ['zenity', 'loginctl', 'systemctl', 'gnome-session-quit'])
            writeFileSync(join(dir, name), '#!/bin/sh\nif [ "' + name + '" = zenity ]; then printf "%s\\n" "$CHOICE"; else printf "%s %s\\n" "' + name + '" "$*" > "$RESULT"; fi\n', {mode: 0o755});
        for (const [choice, expected] of [['Lock', 'loginctl lock-session'], ['Suspend', 'systemctl suspend'], ['Shut down', 'gnome-session-quit --power-off']]) {
            const result = join(dir, 'result');
            const run = spawnSync('sh', ['bridge/shell/scripts/gnome-power.sh'], {
                env: {...process.env, PATH: `${dir}:${process.env.PATH}`, CHOICE: choice, RESULT: result},
            });
            assert.equal(run.status, 0);
            assert.equal(readFileSync(result, 'utf8').trim(), expected);
        }
    } finally {
        rmSync(dir, {recursive: true, force: true});
    }
});
