import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as headless from './src/sync.mjs';
import * as compat from './sync-livesync-compatible.mjs';

const scripts = [
    ['src/sync.mjs', headless, ['.md', '.png', '.jpg', '.jpeg', '.gif', '.pdf']],
    ['sync-livesync-compatible.mjs', compat,
        ['.md', '.png', '.jpg', '.jpeg', '.gif', '.pdf', '.tex', '.log', '.aux']],
];

for (const [name, script, defaults] of scripts) {
    test(`${name}: without uploadExtensions the previous list is kept`, () => {
        assert.deepEqual(script.normalizeUploadExtensions(undefined), defaults);
        assert.deepEqual(script.normalizeUploadExtensions(null), defaults);
    });

    test(`${name}: uploadExtensions replaces the list, normalized`, () => {
        assert.deepEqual(
            script.normalizeUploadExtensions(['.md', 'base', ' .Canvas ', '.MD']),
            ['.md', '.base', '.canvas'],
        );
        assert.deepEqual(script.normalizeUploadExtensions([]), []);
    });

    test(`${name}: an invalid uploadExtensions is rejected`, () => {
        for (const value of ['.md', { md: true }, [''], ['.'], ['.md/x'], ['*.md'], [3], ['.tar.gz']]) {
            assert.throws(() => script.normalizeUploadExtensions(value), /uploadExtensions/);
        }
    });

    test(`${name}: only files with a listed extension are uploaded`, () => {
        const extensions = script.normalizeUploadExtensions(['.md', '.base']);
        assert.equal(script.hasUploadExtension('Notes/Week.base', extensions), true);
        assert.equal(script.hasUploadExtension('Notes/NOTE.MD', extensions), true);
        assert.equal(script.hasUploadExtension('Notes/image.png', extensions), false);
        assert.equal(script.hasUploadExtension('Notes/base', extensions), false);
        assert.equal(script.hasUploadExtension('Week.base', defaults), false);
    });
}
