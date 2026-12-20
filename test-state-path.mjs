import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import * as headless from './src/sync.mjs';
import * as compat from './sync-livesync-compatible.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const scripts = [
    ['src/sync.mjs', headless, path.join(root, 'src', 'sync-state.json')],
    ['sync-livesync-compatible.mjs', compat, path.join(root, 'sync-state.json')],
];

for (const [name, script, defaultPath] of scripts) {
    test(`${name}: without statePath the state stays next to the script`, () => {
        assert.equal(script.resolveStatePath(undefined), defaultPath);
        assert.equal(script.resolveStatePath(null), defaultPath);
    });

    test(`${name}: statePath is absolute or relative to config.json`, () => {
        assert.equal(script.resolveStatePath('/data/state.json'), '/data/state.json');
        assert.equal(script.resolveStatePath('state/s.json'), path.join(root, 'state', 's.json'));
    });

    test(`${name}: an invalid statePath is rejected`, () => {
        for (const value of ['', '  ', 3, ['/data/s.json']]) {
            assert.throws(() => script.resolveStatePath(value), /statePath/);
        }
    });
}
