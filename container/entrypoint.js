#!/usr/local/bin/node
// Trying very hard to keep this file to vanilla Node only
import process from 'node:process';
import fs from 'node:fs/promises';
import path from 'node:path';


// 0: Node bin path
// 1: This script
// 2...: Everything else
const argv = process.argv.slice(2);

// Allow configuration through envvars
// TODO: Do minimal changes instead of total rewrite.
let blob;
try {
    // LIVESYNC_CONFIG is defaulted by Dockerfile
    blob = await fs.readFile(process.env.LIVESYNC_CONFIG, { encoding: 'utf8' });
} catch (err) {
    // do nothing
}
const DEFAULT_CONFIG = {
    "couchDB": {},
    "e2ee": {
        "enabled": false,
        "passphrase": ""
    },
};
const config = blob === undefined ? DEFAULT_CONFIG : JSON.parse(blob);

async function _read_val(name) {
    // If defined and non-empty
    if (process.env[name]) {
        return process.env[name];
    } else if (process.env[`${name}__FILE`]) {
        return await fs.readFile(process.env[`${name}__FILE`], { encoding: 'utf8' });
    } else {
        return null;
    }
}

var val;

if (val = await _read_val("LIVESYNC_VAULT_PATH")) {
    config.vaultPath = val;
}

if (val = await _read_val("LIVESYNC_COUCHDB")) {
    const couchurl = new URL(val);
    // livesync does `${couchUri}/${couchDb}`
    config.couchDB.uri = couchurl.origin;
    // This .slice works in this case because pathname either starts with `/` or
    // is empty.
    config.couchDB.database = couchurl.pathname.slice(1);
    config.couchDB.username = couchurl.username;
    config.couchDB.password = couchurl.password;
}

if ((val = await _read_val("LIVESYNC_E2EE")) !== null) {
    if (val) {
        config.e2ee.enabled = true;
        config.e2ee.passphrase = val;
    } else {
        // Given but empty
        config.e2ee.enabled = false;
        config.e2ee.passphrase = "";
    }
}

if (val = await _read_val("LIVESYNC_SYNC_INTERVAL")) {
    config.syncIntervalSeconds = Number.parseFloat(val);
}


await fs.writeFile(
    process.env.LIVESYNC_CONFIG,
    JSON.stringify(config, null, 2) + "\n",
    { encoding: 'utf8' }
);


// For reasons beyond me, node only exposes the execve variant (and only
// experimentally), so we gotta do our own PATH resolution.

async function which(bin) {
    if (bin.indexOf("/") != "-1") {
        return bin;
    }
    for (const p of process.env.PATH.split(':')) {
        const fullpath = path.join(p, bin);
        try {
            await fs.access(fullpath, fs.constants.X_OK);

            // else:
            return fullpath;
        } catch {
            continue;
        }
    }
    throw `Cannot find program ${bin}`;
}

process.execve(await which(argv[0]), argv);
