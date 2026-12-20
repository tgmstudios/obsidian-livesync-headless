#!/usr/local/bin/node
// Trying very hard to keep this file to vanilla Node only
import process from 'node:process';
import fs from 'node:fs';
import path from 'node:path';

// 0: Node bin path
// 1: This script
// 2...: Everything else
const argv = process.argv.slice(2);

// For reasons beyond me, node only exposes the execve variant (and only
// experimentally), so we gotta do our own PATH resolution.

function which(bin) {
    if (bin.indexOf("/") != "-1") {
        return bin;
    }
    for (const p of process.env.PATH.split(':')) {
        const fullpath = path.join(p, bin);
        // FIXME: Check if we have the execute bit
        if (fs.existsSync(fullpath)) {
            return fullpath;
        }
    }
}

process.execve(which(argv[0]), argv);
