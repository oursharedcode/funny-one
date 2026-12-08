// SPDX-License-Identifier: AGPL-3.0-only

// Step 140: the professional packs' short addresses on the game's own host.
// A Fastify with the static bundle on a temp folder and the SPA fallback, as
// production mounts them (index.ts), at the root and under a sub-path.

import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import Fastify, { type FastifyInstance } from 'fastify';
import fastifyStatic from '@fastify/static';
import { registerProPackPaths } from './proPackPaths.js';

const SHELL = '<!doctype html><html><head><title>Funny Multi</title></head><body></body></html>';

let dir: string;
const apps: FastifyInstance[] = [];

async function server(base: string): Promise<FastifyInstance> {
  const app = Fastify({ logger: false });
  await app.register(fastifyStatic, { root: dir, prefix: base });
  registerProPackPaths(app, { base });
  app.setNotFoundHandler((_request, reply) => reply.sendFile('index.html'));
  await app.ready();
  apps.push(app);
  return app;
}

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), 'funny-pro-paths-'));
  writeFileSync(join(dir, 'index.html'), SHELL);
});

afterAll(async () => {
  for (const app of apps) await app.close();
  rmSync(dir, { recursive: true, force: true });
});

describe("the packs' short addresses (Step 140)", () => {
  it.each([
    ['/dev', '/?pack=dev'],
    ['/dev/', '/?pack=dev'],
    ['/gis', '/?pack=gis'],
    ['/gis/', '/?pack=gis'],
  ])('%s forwards to %s', async (url, location) => {
    const res = await (await server('/')).inject({ method: 'GET', url });
    expect(res.statusCode).toBe(302);
    expect(res.headers.location).toBe(location);
  });

  it("keeps the request's own query, the Android app's shell flag included", async () => {
    const res = await (await server('/')).inject({ method: 'GET', url: '/gis?shell=android' });
    expect(res.statusCode).toBe(302);
    expect(res.headers.location).toBe('/?shell=android&pack=gis');
  });

  it('a pack named in the query cannot override the path', async () => {
    const res = await (await server('/')).inject({ method: 'GET', url: '/dev/?pack=gis' });
    expect(res.headers.location).toBe('/?pack=dev');
  });

  it('works under a sub-path', async () => {
    const app = await server('/funny37-game/');
    const res = await app.inject({ method: 'GET', url: '/funny37-game/gis' });
    expect(res.statusCode).toBe(302);
    expect(res.headers.location).toBe('/funny37-game/?pack=gis');
  });

  it('anything else still gets the bundle', async () => {
    const app = await server('/');
    for (const url of ['/', '/?pack=dev', '/devs', '/dev/x', '/other']) {
      const res = await app.inject({ method: 'GET', url });
      expect(res.statusCode, url).toBe(200);
      expect(res.body, url).toContain('<title>Funny Multi</title>');
    }
  });
});
