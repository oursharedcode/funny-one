// SPDX-License-Identifier: AGPL-3.0-only

// B-27 over real sockets: while the server drains before a deploy, no new
// room (D5) and no game's start, "one more game" included (D9 B); a joiner
// and a game already under way carry on. At shutdown every page hears that
// the server is restarting (b).

import { afterEach, describe, expect, it } from 'vitest';
import { POOLS, type SlotIndex } from '@funny/shared';
import type { Socket } from 'socket.io-client';
import { __resetRoomsForTest, getRoom } from './rooms.js';
import { emitWithAck, once, startTestServer, type TestServer } from './testutils/socket.js';

let harness: TestServer | null = null;

afterEach(async () => {
  await harness?.close();
  harness = null;
  __resetRoomsForTest();
});

async function boot(): Promise<TestServer> {
  harness = await startTestServer();
  return harness;
}

async function createRoom(socket: Socket, nickname = 'hostie'): Promise<string> {
  const ack = await emitWithAck<{ roomCode: string }>(socket, 'room:create', {
    nickname,
    language: 'en',
  });
  return ack.roomCode;
}

interface ErrorPayload {
  code: string;
}

describe('while the server drains (B-27)', () => {
  it('refuses a new room with the updating message, and makes one once the drain is off', async () => {
    const h = await boot();
    const host = await h.connect();
    h.server.drain.start();

    const refused = once<ErrorPayload>(host, 'error');
    host.emit('room:create', { nickname: 'hostie', language: 'en' }, () => {
      throw new Error('a room was made during the drain');
    });
    expect((await refused).code).toBe('SERVER_UPDATING');

    h.server.drain.stop();
    expect(await createRoom(host)).toMatch(/^[A-Z0-9]{6}$/);
  });

  it('lets a player join a lobby, but refuses its Start until the drain is off (D9 B)', async () => {
    const h = await boot();
    const host = await h.connect();
    const guest = await h.connect();
    const code = await createRoom(host);
    h.server.drain.start();

    const joined = await emitWithAck<{ error?: unknown }>(guest, 'room:join', {
      roomCode: code,
      nickname: 'guestie',
    });
    expect(joined.error).toBeUndefined();

    const refused = once<ErrorPayload>(host, 'error');
    host.emit('game:start');
    expect((await refused).code).toBe('SERVER_UPDATING');
    expect(getRoom(code)?.phase).toBe('lobby');

    h.server.drain.stop();
    const started = once<{ roundNumber: number }>(guest, 'round:start');
    host.emit('game:start');
    expect((await started).roundNumber).toBe(0);
  });

  it('refuses one more game, keeping the room as it was', async () => {
    const h = await boot();
    const host = await h.connect();
    const code = await createRoom(host);
    const room = getRoom(code)!;
    room.phase = 'reveal';
    room.players.push({ id: 'bot:1', nickname: 'Bot 1', isBot: true });
    h.server.drain.start();

    const refused = once<ErrorPayload>(host, 'error');
    host.emit('game:restart');
    expect((await refused).code).toBe('SERVER_UPDATING');
    expect(room.phase).toBe('reveal');
    expect(room.players).toHaveLength(2);
  });

  it('lets a game under way play on to its reveal, which then counts as live', async () => {
    const h = await boot();
    const host = await h.connect();
    const code = await createRoom(host);
    host.on('round:start', (round: { roundNumber: number }) => {
      const pool = POOLS[round.roundNumber as SlotIndex];
      host.emit('round:submit', { optionId: pool[0]!.id });
    });
    const revealed = once<{ prose: string }>(host, 'reveal:start');
    host.emit('game:start');
    await once(host, 'round:start');
    h.server.drain.start();

    expect((await revealed).prose).not.toBe('');
    expect(getRoom(code)?.phase).toBe('reveal');
    const status = await h.server.fastify.inject({ method: 'GET', url: '/internal/drain' });
    expect(status.json()).toEqual({ draining: true, live: 1, rooms: 1 });
  });
});

describe('the restart notice (B-27 b)', () => {
  it('reaches every page, in a room or not', async () => {
    const h = await boot();
    const host = await h.connect();
    const onHome = await h.connect();
    await createRoom(host);

    const heard = [once(host, 'server:restarting'), once(onHome, 'server:restarting')];
    h.server.announceRestart();
    await expect(Promise.all(heard)).resolves.toHaveLength(2);
  });
});
