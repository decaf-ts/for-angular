#!/usr/bin/env node
/**
 * @module tests/playwright/graph/backend-port
 * @summary Picks the graph backend port for the Playwright configuration.
 * @description Scans `127.0.0.1` ports from 3000 upward (capped at 3099) and
 * prints `{ "port": <n>, "reuse": <bool> }` as JSON on stdout, then exits 0.
 * A port that refuses TCP connections is free and is selected with
 * `reuse: false`. A port with a listener is selected with `reuse: true` only
 * when it passes the as-graph identity probe: `GET /graph/health/live` with
 * `Origin: http://localhost:8110` answers a 2xx status and carries an
 * `Access-Control-Allow-Origin` header. Any other listener (foreign server,
 * error status, missing CORS header, timeout) is skipped. When no port in the
 * range is usable the helper writes a message to stderr and exits 1.
 *
 * The helper never starts or stops a process. It runs as a child process of
 * `playwright.config.ts` because Playwright requires a synchronous config.
 */
'use strict';

const http = require('node:http');
const net = require('node:net');

const HOST = '127.0.0.1';
const FIRST_PORT = 3000;
const LAST_PORT = 3099;
const CONNECT_TIMEOUT_MS = 500;
const PROBE_TIMEOUT_MS = 1000;
const ORIGIN = 'http://localhost:8110';
const HEALTH_PATH = '/graph/health/live';

/**
 * Checks whether a TCP listener accepts connections on the port.
 *
 * @param {number} port - Candidate port on `127.0.0.1`.
 * @returns {Promise<boolean>} `true` only when the connection is refused (the
 * port is free); a listener or a connect timeout returns `false`.
 */
function isPortFree(port) {
  return new Promise((resolve) => {
    const socket = net.connect({ host: HOST, port });
    let settled = false;
    const finish = (free) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(free);
    };
    socket.setTimeout(CONNECT_TIMEOUT_MS, () => finish(false));
    socket.once('connect', () => finish(false));
    socket.once('error', (error) => finish(Boolean(error) && error.code === 'ECONNREFUSED'));
  });
}

/**
 * Probes a listener for the as-graph health endpoint and CORS allowance.
 *
 * @param {number} port - Candidate port with a listener on `127.0.0.1`.
 * @returns {Promise<boolean>} `true` when `GET /graph/health/live` with
 * `Origin: http://localhost:8110` answers 2xx and an
 * `Access-Control-Allow-Origin` header; `false` on any other answer or error.
 */
function isVerifiedGraphBackend(port) {
  return new Promise((resolve) => {
    const request = http.get(
      {
        host: HOST,
        port,
        path: HEALTH_PATH,
        headers: { Origin: ORIGIN },
        timeout: PROBE_TIMEOUT_MS,
      },
      (response) => {
        response.resume();
        const status = response.statusCode ?? 0;
        const allowOrigin = response.headers['access-control-allow-origin'];
        resolve(status >= 200 && status < 300 && Boolean(allowOrigin));
      }
    );
    request.on('timeout', () => request.destroy());
    request.on('error', () => resolve(false));
  });
}

/**
 * Finds the first free port or the first verified as-graph backend.
 *
 * @returns {Promise<{port: number, reuse: boolean} | null>} Selection, or
 * `null` when no port in `3000..3099` is usable.
 */
async function selectPort() {
  for (let port = FIRST_PORT; port <= LAST_PORT; port++) {
    if (await isPortFree(port)) return { port, reuse: false };
    if (await isVerifiedGraphBackend(port)) return { port, reuse: true };
  }
  return null;
}

selectPort().then((selection) => {
  if (!selection) {
    process.stderr.write(
      `No usable graph backend port on ${HOST} between ${FIRST_PORT} and ${LAST_PORT}.\n`
    );
    process.exitCode = 1;
    return;
  }
  process.stdout.write(JSON.stringify(selection));
});
