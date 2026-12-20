#!/usr/local/bin/node
/**
 * This is just a trampoline to the real script. This exists because there
 * isn't bash in alpine.
 */
// Trying very hard to keep this file to vanilla Node only
import process from 'node:process';

// 0: Node bin path
// 1: This script
// 2...: Everything else
const nodebin = process.argv[0];
const argv = process.argv.slice(2);

process.execve(nodebin, [nodebin, "/app/src/sync.mjs", ...argv]);
