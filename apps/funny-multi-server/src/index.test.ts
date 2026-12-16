// SPDX-License-Identifier: AGPL-3.0-only

// T-2.1 bootstrap smoke tests + T-2.2 lobby wiring, exercised over a real
// Socket.IO connection rather than by calling the handlers directly — the
// wiring (ack vs. `error` event, room joining, broadcast fan-out) is precisely
// what a direct call would not cover.
//
// This file also exists so the workspace is not silently skipped by the root
// `npm run test -ws --if-present`, which treats a missing `test` script as a
// pass — a bootstrap with no tests would look green while proving nothing.

import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { io as ioClient, type Socket } from 'socket.io-client';
import { PACKS, cutoffOf } from '@funny/shared';
import { buildServer, type BuildServerOptions, type BuiltServer } from './index.js';
import { ENV_PATH } from './env.js';
import { __resetRoomsForTest } from './rooms.js';
import { emitWithAck, once, startTestServer, type TestServer } from './testutils/socket.js';

// Two shapes of test here: HTTP checks that only need a built (unlistened)
// Fastify via `inject`, and socket checks that need a real listener. The
// shared harness in testutils/socket.ts covers the latter and is also used by
// game.socket.test.ts.
let built: BuiltServer | null = null;
let harness: TestServer | null = null;

afterEach(async () => {
  await harness?.close();
  harness = null;
  if (built) {
    await built.io.close();
    await built.fastify.close();
    built = null;
  }
  __resetRoomsForTest();
});

async function boot(): Promise<BuiltServer> {
  const server = await buildServer({ logger: false });
  built = server;
  return server;
}

async function listen(options: BuildServerOptions = {}): Promise<TestServer> {
  const h = await startTestServer(options);
  harness = h;
  return h;
}

function connect(h: TestServer): Promise<Socket> {
  return h.connect();
}

// ---------------------------------------------------------------------------
// T-2.1 — transport shell
// ---------------------------------------------------------------------------

describe('env', () => {
  it('resolves .env at the workspace root, not inside apps/', () => {
    // The loadEnvFile catch in env.ts is silent, so a wrong depth would show
    // up only as mysteriously unset config. Assert the path instead.
    //
    // Identify the root by the workspace manifest that is actually there,
    // never by directory name: this repo's folder is `funnyone` locally but
    // `funny-one` in CI (GitHub checks out under the repo name), and an
    // endsWith() on the local name passes for the wrong reason on one machine
    // and fails on the other. SRC's depth lands on apps/, which has no
    // package.json, so this still catches the regression it is here for.
    const root = dirname(ENV_PATH);
    const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as {
      name?: string;
      workspaces?: string[];
    };
    expect(manifest.name).toBe('funny-family');
    expect(manifest.workspaces).toContain('apps/*');
    expect(basename(ENV_PATH)).toBe('.env');
    expect(ENV_PATH.replace(/\\/g, '/')).not.toContain('/apps/');
  });
});

describe('http', () => {
  it('GET /health returns ok', async () => {
    const server = await boot();
    const res = await server.fastify.inject({ method: 'GET', url: '/health' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ ok: true });
  });

  it('allows the dev client origin through CORS', async () => {
    const server = await boot();
    const res = await server.fastify.inject({
      method: 'GET',
      url: '/health',
      headers: { origin: 'http://localhost:5183' },
    });
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5183');
  });

  it('serves no client bundle outside production', async () => {
    // Static serving is registered only when NODE_ENV=production (dev uses
    // Vite), so an unmatched route must 404 rather than fall back to
    // index.html — which does not exist until T-3.1 anyway.
    const server = await boot();
    const res = await server.fastify.inject({ method: 'GET', url: '/definitely-not-a-route' });
    expect(res.statusCode).toBe(404);
  });
});

// ---------------------------------------------------------------------------
// T-9.3 — support-rail config surface (FM-TIER-3, design §10.2)
// ---------------------------------------------------------------------------

describe('GET /config', () => {
  // Made-up values: a test must never be a place to copy a payment address from.
  const NEW_RAILS = {
    DEPLOYER_PAYID: 'payid-rail@example.com',
    DEPLOYER_PAYID_NAME: 'EXAMPLE ACCOUNT NAME',
    DEPLOYER_SPONSORS_URL: 'https://github.com/sponsors/example-rail',
    DEPLOYER_LIGHTNING_ADDRESS: 'lightning-rail@wallet.example',
    DEPLOYER_KOFI_URL: 'https://ko-fi.com/example-rail',
    DEPLOYER_BMC_URL: 'https://buymeacoffee.com/example-rail',
    DEPLOYER_PAYPAL_URL: 'https://www.paypal.com/ncp/payment/EXAMPLERAIL',
  };
  const DONATE_URL = 'https://example.com/donate';
  const SUPPORT_VARS = [...Object.keys(NEW_RAILS), 'DEPLOYER_DONATE_URL'];

  function clearSupportVars(): void {
    for (const key of SUPPORT_VARS) delete process.env[key];
  }

  afterEach(clearSupportVars);

  it('returns nulls when no DEPLOYER_* var is set', async () => {
    // Cleared first: a developer's own .env may set any of them.
    clearSupportVars();
    const server = await boot();
    const res = await server.fastify.inject({ method: 'GET', url: '/config' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({
      support: {
        payId: null,
        payIdName: null,
        sponsorsUrl: null,
        lightningAddress: null,
        kofiUrl: null,
        bmcUrl: null,
        paypalUrl: null,
        donateUrl: null,
      },
      pay: null,
      // The tests' PACK_ROOMS=off leaves no free day (Step 155).
      freeDays: [],
    });
  });

  it('treats an empty DEPLOYER_* var as unset', async () => {
    // `.env.example` ships the keys with empty values, so this is the state
    // of every deployment that copied it and filled in nothing.
    for (const key of SUPPORT_VARS) process.env[key] = '';
    const server = await boot();
    const res = await server.fastify.inject({ method: 'GET', url: '/config' });
    expect(res.json<{ support: Record<string, unknown> }>().support).toEqual({
      payId: null,
      payIdName: null,
      sponsorsUrl: null,
      lightningAddress: null,
      kofiUrl: null,
      bmcUrl: null,
      paypalUrl: null,
      donateUrl: null,
    });
  });

  it('passes through every DEPLOYER_* var when set', async () => {
    Object.assign(process.env, NEW_RAILS, { DEPLOYER_DONATE_URL: DONATE_URL });
    const server = await boot();
    const res = await server.fastify.inject({ method: 'GET', url: '/config' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({
      support: {
        payId: NEW_RAILS.DEPLOYER_PAYID,
        payIdName: NEW_RAILS.DEPLOYER_PAYID_NAME,
        sponsorsUrl: NEW_RAILS.DEPLOYER_SPONSORS_URL,
        lightningAddress: NEW_RAILS.DEPLOYER_LIGHTNING_ADDRESS,
        kofiUrl: NEW_RAILS.DEPLOYER_KOFI_URL,
        bmcUrl: NEW_RAILS.DEPLOYER_BMC_URL,
        paypalUrl: NEW_RAILS.DEPLOYER_PAYPAL_URL,
        donateUrl: DONATE_URL,
      },
      pay: null,
      freeDays: [],
    });
  });

  it('is mounted under the base path', async () => {
    const server = await buildServer({ logger: false, basePath: '/funny37-game/' });
    built = server;
    const under = await server.fastify.inject({ method: 'GET', url: '/funny37-game/config' });
    expect(under.statusCode).toBe(200);
    const root = await server.fastify.inject({ method: 'GET', url: '/config' });
    expect(root.statusCode).toBe(404);
  });

  it('gives the landing page the same answer at /api/config', async () => {
    // Step 76: the landing page's host forwards /api/* paths only, so its ♥
    // reads the rails here — the same object, not a second copy to drift.
    Object.assign(process.env, NEW_RAILS, { DEPLOYER_DONATE_URL: DONATE_URL });
    const server = await boot();
    const game = await server.fastify.inject({ method: 'GET', url: '/config' });
    const hub = await server.fastify.inject({ method: 'GET', url: '/api/config' });
    expect(hub.statusCode).toBe(200);
    expect(hub.json()).toEqual(game.json());
    expect(hub.json<{ support: { kofiUrl: string } }>().support.kofiUrl).toBe(
      NEW_RAILS.DEPLOYER_KOFI_URL,
    );
  });

  // Step 123 (B-29): the pack on sale and the rail a visitor is offered first.
  describe('pay', () => {
    const SECRET = 'a-test-secret-of-some-length';
    const AU_ADDRESS = '203.0.113.9';
    const countryOf = (ip: string): string | null =>
      ip === AU_ADDRESS ? 'AU' : ip === '198.51.100.7' ? 'DE' : null;

    afterEach(() => vi.unstubAllEnvs());

    async function payOf(
      options: BuildServerOptions,
      ip: string | null = null,
      url = '/config',
    ): Promise<unknown> {
      built = await buildServer({ logger: false, receiptsFile: null, ...options });
      const res = await built.fastify.inject({
        method: 'GET',
        url,
        headers: ip ? { 'x-forwarded-for': ip } : {},
      });
      // Per visitor, so no proxy or browser may keep it.
      expect(res.headers['cache-control']).toBe('no-store');
      return res.json<{ pay: unknown }>().pay;
    }

    it('offers PayID to an Australian address and Sponsors to any other (D2 A)', async () => {
      vi.stubEnv('PACK_ROOMS', 'on');
      expect(await payOf({ packCodeSecret: SECRET, countryOf }, AU_ADDRESS)).toEqual({
        pack: 'chr26',
        rail: 'payid',
      });
      await built?.io.close();
      await built?.fastify.close();
      expect(await payOf({ packCodeSecret: SECRET, countryOf }, '198.51.100.7')).toEqual({
        pack: 'chr26',
        rail: 'sponsors',
      });
    });

    it('offers Sponsors where the country is not known, and without a lookup', async () => {
      vi.stubEnv('PACK_ROOMS', 'on');
      expect(await payOf({ packCodeSecret: SECRET, countryOf }, '192.0.2.1')).toEqual({
        pack: 'chr26',
        rail: 'sponsors',
      });
      await built?.io.close();
      await built?.fastify.close();
      expect(await payOf({ packCodeSecret: SECRET }, AU_ADDRESS, '/api/config')).toEqual({
        pack: 'chr26',
        rail: 'sponsors',
      });
    });

    it('sells nothing without a secret to sign a code with', async () => {
      vi.stubEnv('PACK_ROOMS', 'on');
      expect(await payOf({ packCodeSecret: null, countryOf }, AU_ADDRESS)).toBeNull();
      await built?.io.close();
      await built?.fastify.close();
      expect(await payOf({ packCodeSecret: 'too short', countryOf }, AU_ADDRESS)).toBeNull();
    });

    it('sells nothing with the Christmas rooms switched off', async () => {
      vi.stubEnv('PACK_ROOMS', 'off');
      expect(await payOf({ packCodeSecret: SECRET, countryOf }, AU_ADDRESS)).toBeNull();
    });

    it('sells nothing once the free part is over, a month before the codes end', async () => {
      vi.stubEnv('PACK_ROOMS', 'on');
      vi.useFakeTimers({ toFake: ['Date'], now: cutoffOf(PACKS.chr26.freeUntil) });
      try {
        expect(await payOf({ packCodeSecret: SECRET, countryOf }, AU_ADDRESS)).toBeNull();
      } finally {
        vi.useRealTimers();
      }
    });
  });

  // Step 155 (B-29 #13): the days the Christmas pack plays whole and free.
  describe('freeDays', () => {
    afterEach(() => vi.unstubAllEnvs());

    async function freeDaysOf(packCodeSecret: string | null): Promise<unknown> {
      built = await buildServer({ logger: false, receiptsFile: null, packCodeSecret });
      const res = await built.fastify.inject({ method: 'GET', url: '/config' });
      return res.json<{ freeDays: unknown }>().freeDays;
    }

    it("names the pack's own days, sold or not", async () => {
      vi.stubEnv('PACK_ROOMS', 'on');
      vi.stubEnv('PACK_FREE_DAYS', '');
      expect(await freeDaysOf('a-test-secret-of-some-length')).toEqual([
        '2026-12-25',
        '2027-01-01',
      ]);
      await built?.io.close();
      await built?.fastify.close();
      expect(await freeDaysOf(null)).toEqual(['2026-12-25', '2027-01-01']);
    });

    it('names PACK_FREE_DAYS in their place, and none with the rooms off', async () => {
      vi.stubEnv('PACK_ROOMS', 'on');
      vi.stubEnv('PACK_FREE_DAYS', '2026-12-16');
      expect(await freeDaysOf(null)).toEqual(['2026-12-16']);
      await built?.io.close();
      await built?.fastify.close();
      vi.stubEnv('PACK_ROOMS', 'off');
      expect(await freeDaysOf(null)).toEqual([]);
    });
  });

  it('never puts a support rail in any socket event or ack', async () => {
    // Static config stays off the socket (FM-TIER-3). T-9.4a moved
    // `donateUrl` off `lobby:update` onto /config alongside the other rails,
    // so with every var set, nothing either client receives through a
    // create + join — event or ack — may carry one of the values.
    Object.assign(process.env, NEW_RAILS, { DEPLOYER_DONATE_URL: DONATE_URL });
    const h = await listen();
    const host = await connect(h);
    const joiner = await connect(h);
    const received: unknown[] = [];
    host.onAny((...args: unknown[]) => received.push(args));
    joiner.onAny((...args: unknown[]) => received.push(args));

    // The host's first lobby:update is the create's own, so "a lobby:update
    // arrived" is not enough — wait for the one that lists both players.
    const seesBothPlayers = (socket: Socket): Promise<void> =>
      new Promise((resolve, reject) => {
        socket.on('lobby:update', (payload: { players: unknown[] }) => {
          if (payload.players.length === 2) resolve();
        });
        setTimeout(() => reject(new Error('timed out waiting for the join broadcast')), 5000);
      });

    const created = await emitWithAck<{ roomCode: string }>(host, 'room:create', {
      nickname: 'Ada',
      language: 'en',
    });
    const [joined] = await Promise.all([
      emitWithAck(joiner, 'room:join', { roomCode: created.roomCode, nickname: 'Bob' }),
      seesBothPlayers(host),
      seesBothPlayers(joiner),
    ]);
    received.push(created, joined);

    const traffic = JSON.stringify(received);
    // Guards the assertions below against passing on an empty recording.
    expect(traffic).toContain('lobby:update');
    for (const value of [...Object.values(NEW_RAILS), DONATE_URL]) {
      expect(traffic).not.toContain(value);
    }
    for (const field of [
      'payId',
      'payIdName',
      'sponsorsUrl',
      'lightningAddress',
      'kofiUrl',
      'bmcUrl',
      'paypalUrl',
      'donateUrl',
    ]) {
      expect(traffic).not.toContain(`"${field}"`);
    }
  });
});

describe('socket.io', () => {
  it('accepts a websocket connection', async () => {
    const h = await listen();
    const socket = await connect(h);
    expect(socket.id).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// T-8.1 — BASE_PATH mount (requirements D-5)
// ---------------------------------------------------------------------------
//
// A sub-path deploy (production's, at /funny37-game/, until B-1a) needs every
// path the process answers on to move with the base — and only there. The negative cases
// matter as much as the positive ones: a server that still answered at the
// root would mask a client built with the wrong base until the first real
// deploy, where the shell would load and the socket never connect.

describe('base path', () => {
  const BASE = '/funny37-game/';

  it('serves /health under the base and nowhere else', async () => {
    const server = await buildServer({ logger: false, basePath: BASE });
    built = server;
    const under = await server.fastify.inject({ method: 'GET', url: `${BASE}health` });
    expect(under.statusCode).toBe(200);
    expect(under.json()).toEqual({ ok: true });
    const root = await server.fastify.inject({ method: 'GET', url: '/health' });
    expect(root.statusCode).toBe(404);
  });

  it('accepts every spelling of the base the deploy config might pass', async () => {
    // The env var is typed by hand in .env / a build arg; the normaliser is
    // what keeps "funny37-game" and "/funny37-game/" from being two deploys.
    const server = await buildServer({ logger: false, basePath: 'funny37-game' });
    built = server;
    const res = await server.fastify.inject({ method: 'GET', url: `${BASE}health` });
    expect(res.statusCode).toBe(200);
  });

  it('answers Socket.IO under the base path and refuses the default path', async () => {
    const h = await listen({ basePath: BASE });
    const open = (path: string): Promise<Socket> =>
      new Promise((resolve, reject) => {
        const socket = ioClient(h.url, {
          path,
          transports: ['websocket'],
          forceNew: true,
          reconnection: false,
        });
        socket.on('connect', () => resolve(socket));
        socket.on('connect_error', (err) => {
          socket.disconnect();
          reject(err);
        });
      });

    const socket = await open(`${BASE}socket.io`);
    expect(socket.id).toBeTruthy();
    socket.disconnect();

    await expect(open('/socket.io')).rejects.toBeInstanceOf(Error);
  });
});

// ---------------------------------------------------------------------------
// T-2.2 — lobby wiring
// ---------------------------------------------------------------------------

describe('room:create', () => {
  it('acks with a room code and the socket id', async () => {
    const h = await listen();
    const host = await connect(h);
    const ack = await emitWithAck<{ roomCode: string; socketId: string }>(host, 'room:create', {
      nickname: 'Ada',
      language: 'en',
    });
    expect(ack.roomCode).toMatch(/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/);
    expect(ack.socketId).toBe(host.id);
  });

  it('broadcasts lobby:update to the creator', async () => {
    const h = await listen();
    const host = await connect(h);
    const lobby = once<{ players: { nickname: string }[]; hostId: string }>(host, 'lobby:update');
    void emitWithAck(host, 'room:create', { nickname: 'Ada', language: 'en' });
    const payload = await lobby;
    expect(payload.players.map((p) => p.nickname)).toEqual(['Ada']);
    expect(payload.hostId).toBe(host.id);
  });

  it('emits error (not an ack) for a bad nickname', async () => {
    // RoomCreateAck has no error branch, so create failures must travel on the
    // `error` event — the convention the copied HomeScreen listens for.
    const h = await listen();
    const host = await connect(h);
    const err = once<{ code: string }>(host, 'error');
    // One character: the minimum is 2 since Step 120 (B-29, D3 A).
    host.emit('room:create', { nickname: 'a', language: 'en' }, () => {
      throw new Error('ack must not fire on a rejected create');
    });
    expect((await err).code).toBe('INVALID_NICKNAME');
  });

  it('emits error for an unknown language', async () => {
    const h = await listen();
    const host = await connect(h);
    const err = once<{ code: string }>(host, 'error');
    host.emit('room:create', { nickname: 'Ada', language: 'klingon' }, () => {});
    expect((await err).code).toBe('INVALID_NICKNAME');
  });
});

describe('room:join', () => {
  it('acks with the player list and room language', async () => {
    const h = await listen();
    const host = await connect(h);
    const { roomCode } = await emitWithAck<{ roomCode: string }>(host, 'room:create', {
      nickname: 'Ada',
      language: 'ru',
    });

    const joiner = await connect(h);
    const ack = await emitWithAck<{
      players: { nickname: string }[];
      language: string;
      hostId: string;
      multiLanguage: boolean;
    }>(joiner, 'room:join', { roomCode, nickname: 'Bob' });

    expect(ack.players.map((p) => p.nickname)).toEqual(['Ada', 'Bob']);
    expect(ack.language).toBe('ru');
    expect(ack.hostId).toBe(host.id);
    expect(ack.multiLanguage).toBe(false);
  });

  it('tells the joiner when the host made a multi-language room (B-15)', async () => {
    const h = await listen();
    const host = await connect(h);
    const { roomCode } = await emitWithAck<{ roomCode: string }>(host, 'room:create', {
      nickname: 'Ada',
      language: 'ru',
      multiLanguage: true,
    });

    const joiner = await connect(h);
    const ack = await emitWithAck<{ language: string; multiLanguage: boolean }>(
      joiner,
      'room:join',
      { roomCode, nickname: 'Bob' },
    );

    expect(ack.multiLanguage).toBe(true);
    expect(ack.language).toBe('ru');
  });

  it('treats a non-boolean multiLanguage as an ordinary room', async () => {
    const h = await listen();
    const host = await connect(h);
    const { roomCode } = await emitWithAck<{ roomCode: string }>(host, 'room:create', {
      nickname: 'Ada',
      language: 'en',
      multiLanguage: 'yes',
    });

    const joiner = await connect(h);
    const ack = await emitWithAck<{ multiLanguage: boolean }>(joiner, 'room:join', {
      roomCode,
      nickname: 'Bob',
    });

    expect(ack.multiLanguage).toBe(false);
  });

  it('broadcasts lobby:update to players already in the room', async () => {
    const h = await listen();
    const host = await connect(h);
    const { roomCode } = await emitWithAck<{ roomCode: string }>(host, 'room:create', {
      nickname: 'Ada',
      language: 'en',
    });

    const joiner = await connect(h);
    // room:create's own lobby:update follows its ack and can land after this
    // listener is on (Step 130 saw it), so wait for the roster that has Bob.
    const hostSees = new Promise<string[]>((resolve) => {
      host.on('lobby:update', (u: { players: { nickname: string }[] }) => {
        const names = u.players.map((p) => p.nickname);
        if (names.length > 1) resolve(names);
      });
    });
    void emitWithAck(joiner, 'room:join', { roomCode, nickname: 'Bob' });
    expect(await hostSees).toEqual(['Ada', 'Bob']);
  });

  it('returns errors through the ack, never the error event', async () => {
    // The copied HomeScreen inspects `ack.error`; an emitted `error` would
    // leave its busy spinner stuck forever.
    const h = await listen();
    const joiner = await connect(h);
    const ack = await emitWithAck<{ error: { code: string } }>(joiner, 'room:join', {
      roomCode: 'ZZZZZZ',
      nickname: 'Bob',
    });
    expect(ack.error.code).toBe('ROOM_NOT_FOUND');
  });

  it('returns INVALID_NICKNAME through the ack', async () => {
    const h = await listen();
    const joiner = await connect(h);
    const ack = await emitWithAck<{ error: { code: string } }>(joiner, 'room:join', {
      roomCode: 'ZZZZZZ',
      nickname: 'x',
    });
    expect(ack.error.code).toBe('INVALID_NICKNAME');
  });

  it('takes two-character nicknames on the wire (Step 120, B-29 D3 A)', async () => {
    // Gate 2's lesson: the in-process bound is not enough, so the 2 is
    // checked through a real socket for both create and join.
    const h = await listen();
    const host = await connect(h);
    const { roomCode } = await emitWithAck<{ roomCode: string }>(host, 'room:create', {
      nickname: 'Jo',
      language: 'ja',
    });

    const names = ['ゆい', '王芳', '민수'];
    for (const nickname of names) {
      const joiner = await connect(h);
      const ack = await emitWithAck<{ players?: { nickname: string }[] }>(joiner, 'room:join', {
        roomCode,
        nickname,
      });
      expect(ack.players?.at(-1)?.nickname).toBe(nickname);
    }
  });
});

describe('room:leave', () => {
  it('removes the player and broadcasts to those remaining', async () => {
    const h = await listen();
    const host = await connect(h);
    const { roomCode } = await emitWithAck<{ roomCode: string }>(host, 'room:create', {
      nickname: 'Ada',
      language: 'en',
    });
    const joiner = await connect(h);
    // The handlers ack before broadcasting (SRC's order), so the join's
    // lobby:update is still in flight when its ack resolves. Drain it before
    // listening for the leave broadcast, or this test reads the wrong one.
    const joinBroadcast = once<{ players: { nickname: string }[] }>(host, 'lobby:update');
    await emitWithAck(joiner, 'room:join', { roomCode, nickname: 'Bob' });
    expect((await joinBroadcast).players).toHaveLength(2);

    const hostSees = once<{ players: { nickname: string }[] }>(host, 'lobby:update');
    joiner.emit('room:leave');
    expect((await hostSees).players.map((p) => p.nickname)).toEqual(['Ada']);
  });
});

// ---------------------------------------------------------------------------
// T-5.3 — stats
// ---------------------------------------------------------------------------

describe('stats:get', () => {
  it('acks with the current room count and image counters', async () => {
    const h = await listen();
    const host = await connect(h);
    await emitWithAck(host, 'room:create', { nickname: 'Ada', language: 'en' });

    // stats:get carries no payload — only an ack callback (see HomeScreen.tsx's
    // `socket.emit('stats:get', (s) => setStats(s))`). emitWithAck always
    // inserts a payload slot before the ack, which would shift the server's
    // single-argument handler's `ack` parameter onto that slot instead.
    const stats = await new Promise<{
      openRooms: number;
      imagesGeneratedToday: number;
      imagesLimit: number;
      liveGeneration: boolean;
    }>((resolve) => host.emit('stats:get', resolve));
    expect(stats.openRooms).toBe(1);
    expect(stats.imagesGeneratedToday).toBe(0);
    expect(stats.imagesLimit).toBeGreaterThan(0);
    // Its value is the Worker's to say (a developer's .env may point at a real
    // one); that it travels at all is what this checks.
    expect(typeof stats.liveGeneration).toBe('boolean');
  });
});

describe('stats:update broadcasts', () => {
  it('fires after a room is created', async () => {
    const h = await listen();
    const host = await connect(h);
    const stats = once<{ openRooms: number }>(host, 'stats:update');
    void emitWithAck(host, 'room:create', { nickname: 'Ada', language: 'en' });
    expect((await stats).openRooms).toBe(1);
  });

  it('fires when the last player leaves and the room is deleted', async () => {
    const h = await listen();
    const host = await connect(h);
    // room:create's own stats:update may still be in flight when its ack
    // resolves (same race the room:leave suite above documents for
    // lobby:update) — drain it before listening for the deletion broadcast,
    // or this test can read the wrong one.
    const created = once(host, 'stats:update');
    await emitWithAck(host, 'room:create', { nickname: 'Ada', language: 'en' });
    await created;

    const stats = once<{ openRooms: number }>(host, 'stats:update');
    host.emit('room:leave');
    expect((await stats).openRooms).toBe(0);
  });

  it('does not fire when a room empties partially', async () => {
    const h = await listen();
    const host = await connect(h);
    const { roomCode } = await emitWithAck<{ roomCode: string }>(host, 'room:create', {
      nickname: 'Ada',
      language: 'en',
    });
    const joiner = await connect(h);
    const joinBroadcast = once(host, 'lobby:update');
    await emitWithAck(joiner, 'room:join', { roomCode, nickname: 'Bob' });
    await joinBroadcast;

    let sawStatsUpdate = false;
    host.on('stats:update', () => {
      sawStatsUpdate = true;
    });
    const leftBroadcast = once(host, 'lobby:update');
    joiner.emit('room:leave');
    await leftBroadcast;
    expect(sawStatsUpdate).toBe(false);
  });

  it('fires after game:end deletes the room', async () => {
    const h = await listen();
    const host = await connect(h);
    const created = once(host, 'stats:update');
    await emitWithAck(host, 'room:create', { nickname: 'Ada', language: 'en' });
    await created;

    const stats = once<{ openRooms: number }>(host, 'stats:update');
    host.emit('game:end');
    expect((await stats).openRooms).toBe(0);
  });
});

describe('rate limiting (spec §17)', () => {
  it('allows 5 room:create per IP per minute, then emits RATE_LIMITED', async () => {
    const h = await listen();
    const host = await connect(h);

    for (let i = 0; i < 5; i++) {
      const ack = await emitWithAck<{ roomCode: string }>(host, 'room:create', {
        nickname: 'Ada',
        language: 'en',
      });
      expect(ack.roomCode, `create ${i + 1} should succeed`).toBeTruthy();
    }

    const err = once<{ code: string }>(host, 'error');
    host.emit('room:create', { nickname: 'Ada', language: 'en' }, () => {
      throw new Error('ack must not fire on a rate-limited create');
    });
    expect((await err).code).toBe('RATE_LIMITED');
  });

  it('rate-limits room:join through the ack branch', async () => {
    const h = await listen();
    const joiner = await connect(h);

    // 30 per minute; all of these miss (unknown room) but still spend a token,
    // which is the point — the limit guards the attempt, not the outcome.
    let limited: { error: { code: string } } | null = null;
    for (let i = 0; i < 31; i++) {
      const ack = await emitWithAck<{ error?: { code: string } }>(joiner, 'room:join', {
        roomCode: 'ZZZZZZ',
        nickname: 'Bob',
      });
      if (ack.error?.code === 'RATE_LIMITED') {
        limited = ack as { error: { code: string } };
        break;
      }
    }
    expect(limited, 'the 31st join should have been rate limited').not.toBeNull();
  });

  it('does not let the create limit block joins', async () => {
    // Separate buckets per action — exhausting create must leave join usable.
    const h = await listen();
    const host = await connect(h);
    const { roomCode } = await emitWithAck<{ roomCode: string }>(host, 'room:create', {
      nickname: 'Ada',
      language: 'en',
    });
    for (let i = 0; i < 5; i++) {
      host.emit('room:create', { nickname: 'Ada', language: 'en' }, () => {});
    }

    const joiner = await connect(h);
    const ack = await emitWithAck<{ players?: unknown[]; error?: unknown }>(joiner, 'room:join', {
      roomCode,
      nickname: 'Bob',
    });
    expect(ack.error).toBeUndefined();
    expect(ack.players).toHaveLength(2);
  });
});
