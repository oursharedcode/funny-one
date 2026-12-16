// SPDX-License-Identifier: AGPL-3.0-only

// B-27 (a): which rooms a deploy waits for (D4, D8 C), the drain's switch,
// and the route deploy/drain.sh reaches it by — from this machine only.

import { afterEach, describe, expect, it } from 'vitest';
import type { Room, RoomPhase } from './types.js';
import { __resetRoomsForTest, createRoom } from './rooms.js';
import { buildServer, type BuiltServer } from './index.js';
import { DRAIN_MAX_MS, REVEAL_LIVE_MS, createDrain, isLiveRoom } from './drain.js';

const NOW = Date.UTC(2026, 11, 10, 3, 0, 0);

function room(phase: RoomPhase, extra: Partial<Room> = {}): Room {
  return {
    code: 'ABCDEF',
    hostId: 'h',
    language: 'en',
    multiLanguage: false,
    pack: null,
    packCode: null,
    paidGame: null,
    players: [{ id: 'h', nickname: 'host', isBot: false }],
    phase,
    currentRound: 0,
    stories: [],
    submittedThisRound: new Set(),
    roundDeadline: null,
    roundTimer: null,
    readyForRestart: new Set(),
    galleryShared: false,
    revealedAt: null,
    dropped: [],
    ...extra,
  };
}

const PAID = { pack: { id: 'chr26', on: true, paid: true }, packCode: 'XMAS26-0000-0000' } as const;

describe('a live room (D4, D8 C)', () => {
  it('is a game under way', () => {
    expect(isLiveRoom(room('playing'), NOW)).toBe(true);
  });

  it('is a game at its reveal for 10 minutes after the reveal opened, and no longer', () => {
    const opened = NOW - REVEAL_LIVE_MS;
    expect(isLiveRoom(room('reveal', { revealedAt: opened + 1 }), NOW)).toBe(true);
    expect(isLiveRoom(room('reveal', { revealedAt: opened }), NOW)).toBe(false);
  });

  it('is a paid room at its reveal however long ago it opened', () => {
    const long = NOW - 3 * REVEAL_LIVE_MS;
    expect(isLiveRoom(room('reveal', { revealedAt: long, ...PAID }), NOW)).toBe(true);
  });

  it('is never a lobby, paid or not: a drain keeps it from starting (D9 B)', () => {
    expect(isLiveRoom(room('lobby'), NOW)).toBe(false);
    expect(isLiveRoom(room('lobby', PAID), NOW)).toBe(false);
  });

  it('is not a room whose game the host ended', () => {
    expect(isLiveRoom(room('ended'), NOW)).toBe(false);
  });
});

describe('the drain', () => {
  it('is off until switched on, and off again when switched off', () => {
    const drain = createDrain();
    expect(drain.active(NOW)).toBe(false);
    drain.start(NOW);
    expect(drain.active(NOW + 1)).toBe(true);
    drain.stop();
    expect(drain.active(NOW + 2)).toBe(false);
  });

  it('ends by itself once nobody has switched it off for its longest', () => {
    const drain = createDrain();
    drain.start(NOW);
    expect(drain.active(NOW + DRAIN_MAX_MS - 1)).toBe(true);
    expect(drain.active(NOW + DRAIN_MAX_MS)).toBe(false);
  });

  it('keeps its first start when switched on again', () => {
    const drain = createDrain();
    drain.start(NOW);
    drain.start(NOW + DRAIN_MAX_MS - 10);
    expect(drain.active(NOW + DRAIN_MAX_MS)).toBe(false);
  });
});

describe('the drain route', () => {
  let built: BuiltServer | null = null;

  afterEach(async () => {
    if (built) {
      await built.io.close();
      await built.fastify.close();
      built = null;
    }
    __resetRoomsForTest();
  });

  async function boot(): Promise<BuiltServer> {
    built = await buildServer({ logger: false });
    return built;
  }

  it('answers this machine: the status, the switch on and the switch off', async () => {
    const server = await boot();
    createRoom('lobbyhost', 'en', 's1');
    createRoom('gamehost', 'en', 's2').phase = 'playing';

    const before = await server.fastify.inject({ method: 'GET', url: '/internal/drain' });
    expect(before.statusCode).toBe(200);
    expect(before.headers['cache-control']).toBe('no-store');
    expect(before.json()).toEqual({ draining: false, live: 1, rooms: 2 });

    const on = await server.fastify.inject({ method: 'POST', url: '/internal/drain' });
    expect(on.json()).toEqual({ draining: true, live: 1, rooms: 2 });
    expect(server.drain.active()).toBe(true);

    const off = await server.fastify.inject({ method: 'DELETE', url: '/internal/drain' });
    expect(off.json()).toEqual({ draining: false, live: 1, rooms: 2 });
    expect(server.drain.active()).toBe(false);
  });

  it('is an unknown address to anyone else, and switches nothing for them', async () => {
    const server = await boot();
    const away = await server.fastify.inject({
      method: 'POST',
      url: '/internal/drain',
      remoteAddress: '172.18.0.3',
    });
    expect(away.statusCode).toBe(404);
    // Through a proxy on the same machine: the proxy's header gives it away.
    const proxied = await server.fastify.inject({
      method: 'POST',
      url: '/internal/drain',
      headers: { 'x-forwarded-for': '203.0.113.7' },
    });
    expect(proxied.statusCode).toBe(404);
    expect(server.drain.active()).toBe(false);
  });

  it('lives under the base path', async () => {
    built = await buildServer({ logger: false, basePath: '/funny37-game/' });
    const under = await built.fastify.inject({
      method: 'GET',
      url: '/funny37-game/internal/drain',
    });
    expect(under.statusCode).toBe(200);
  });
});
