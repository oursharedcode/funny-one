// SPDX-License-Identifier: AGPL-3.0-only

// T-2.2 — room lifecycle (FM-CORE-1/4). rooms.ts is a near-verbatim copy of
// SRC's, but SRC shipped it with no dedicated suite (its coverage came
// incidentally through game.test.ts), so the invariants are pinned here: the
// unambiguous code alphabet, the capacity ceiling, nickname bounds, and the
// lobby-vs-in-game removal split that rotation integrity depends on.

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LANGUAGES, NICKNAME_MAX, NICKNAME_MIN } from '@funny/shared';
import {
  MAX_PLAYERS,
  RoomError,
  __resetRoomsForTest,
  createRoom,
  deleteRoom,
  findRoomForSocket,
  getMaxRooms,
  getRoom,
  isValidLanguage,
  joinRoom,
  keepAway,
  markAway,
  markBack,
  markBot,
  removePlayer,
  roomCount,
  validateNickname,
} from './rooms.js';

beforeEach(() => __resetRoomsForTest());
afterEach(() => {
  __resetRoomsForTest();
  delete process.env.MAX_ROOMS;
});

describe('room codes (spec §17)', () => {
  it('are 6 chars from the unambiguous alphabet', () => {
    // No 0/O, no 1/I/L — the whole point is a code read aloud across a room.
    for (let i = 0; i < 200; i++) {
      const room = createRoom('Ada', 'en', `sock-${i}`);
      expect(room.code).toMatch(/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/);
    }
  });

  it('are unique across many rooms', () => {
    const codes = new Set<string>();
    for (let i = 0; i < 300; i++) codes.add(createRoom('Ada', 'en', `sock-${i}`).code);
    expect(codes.size).toBe(300);
  });

  it('join uppercases and trims the entered code', () => {
    const room = createRoom('Ada', 'en', 'host');
    const joined = joinRoom(`  ${room.code.toLowerCase()}  `, 'Bob', 'bob');
    expect(joined.code).toBe(room.code);
  });
});

describe('capacity (FM-CORE-4)', () => {
  it('defaults to 500 rooms and honours MAX_ROOMS', () => {
    expect(getMaxRooms()).toBe(500);
    process.env.MAX_ROOMS = '2';
    expect(getMaxRooms()).toBe(2);
  });

  it('ignores a nonsense MAX_ROOMS rather than locking the server out', () => {
    process.env.MAX_ROOMS = 'banana';
    expect(getMaxRooms()).toBe(500);
    process.env.MAX_ROOMS = '-3';
    expect(getMaxRooms()).toBe(500);
  });

  it('rejects room creation past the ceiling with SERVER_BUSY', () => {
    process.env.MAX_ROOMS = '2';
    createRoom('A', 'en', 's1');
    createRoom('B', 'en', 's2');
    expect(roomCount()).toBe(2);
    try {
      createRoom('C', 'en', 's3');
      expect.unreachable('third room should have been rejected');
    } catch (err) {
      expect(err).toBeInstanceOf(RoomError);
      expect((err as RoomError).code).toBe('SERVER_BUSY');
    }
  });

  it('caps a room at MAX_PLAYERS with ROOM_FULL', () => {
    const room = createRoom('host', 'en', 'host');
    for (let i = 1; i < MAX_PLAYERS; i++) joinRoom(room.code, `p${i}`, `s${i}`);
    expect(room.players).toHaveLength(MAX_PLAYERS);
    expect(() => joinRoom(room.code, 'extra', 'extra')).toThrow(RoomError);
  });
});

describe('nickname rules (2–20, spec §17 as amended by B-29 D3 A)', () => {
  it('reads its bounds from @funny/shared', () => {
    // Step 120: the client's buttons read the same pair, so the two halves
    // cannot drift apart again.
    expect(NICKNAME_MIN).toBe(2);
    expect(NICKNAME_MAX).toBe(20);
  });

  it('accepts the boundaries and trims', () => {
    expect(validateNickname('ab')).toEqual({ ok: true, nickname: 'ab' });
    expect(validateNickname('a'.repeat(20))).toEqual({ ok: true, nickname: 'a'.repeat(20) });
    expect(validateNickname('  Ada  ')).toEqual({ ok: true, nickname: 'Ada' });
    expect(validateNickname('  Li  ')).toEqual({ ok: true, nickname: 'Li' });
  });

  it.each(['Jo', 'ゆい', '王芳', '민수'])(
    'takes the two-character name %s (Step 120: the 3 refused them)',
    (name) => {
      expect(validateNickname(name)).toEqual({ ok: true, nickname: name });
    },
  );

  it('rejects just outside the boundaries', () => {
    expect(validateNickname('a').ok).toBe(false);
    expect(validateNickname('  a  ').ok).toBe(false);
    expect(validateNickname('王').ok).toBe(false);
    expect(validateNickname('a'.repeat(21)).ok).toBe(false);
  });

  it('names the minimum in its message', () => {
    expect(validateNickname('a')).toEqual({
      ok: false,
      message: 'Nickname must be at least 2 characters.',
    });
  });

  it('rejects whitespace-only and non-strings', () => {
    // Trimming happens before the length check, so '   ' is length 0, not 3.
    expect(validateNickname('     ').ok).toBe(false);
    expect(validateNickname(undefined).ok).toBe(false);
    expect(validateNickname(42).ok).toBe(false);
    expect(validateNickname(null).ok).toBe(false);
  });
});

describe('language validation', () => {
  it('accepts authored languages and rejects nonsense', () => {
    expect(isValidLanguage('en')).toBe(true);
    expect(isValidLanguage('ru')).toBe(true);
    expect(isValidLanguage('klingon')).toBe(false);
    expect(isValidLanguage(undefined)).toBe(false);
    expect(isValidLanguage(7)).toBe(false);
  });

  it('now accepts every registry language, since T-6.3 authored all 15 (T-2.3)', () => {
    // Narrower than SRC until Phase 6: `de` and `zh` are real registry
    // entries, so `isLanguage()` accepted them, but their pool texts and
    // prose template didn't land until T-6.2/T-6.3 — accepting them here
    // earlier would have opened a room that played seven full rounds and
    // then threw at reveal, with the whole story already written. Now that
    // AUTHORED_LANGUAGES covers the full Language union, this gate and
    // `isLanguage` agree on every code.
    for (const language of LANGUAGES) {
      expect(isValidLanguage(language.code), language.code).toBe(true);
    }
  });

  it('still rejects a code that is not in the registry at all', () => {
    expect(isValidLanguage('klingon')).toBe(false);
  });
});

describe('multi-language room (B-15)', () => {
  it('is off unless the host asks for it', () => {
    expect(createRoom('Ada', 'en', 'a').multiLanguage).toBe(false);
    expect(createRoom('Bob', 'en', 'b', true).multiLanguage).toBe(true);
  });

  it('keeps its content language for the server-rendered texts', () => {
    const room = createRoom('Ada', 'ru', 'a', true);
    expect(room.language).toBe('ru');
  });
});

describe('join guards', () => {
  it('rejects an unknown code', () => {
    expect(() => joinRoom('ZZZZZZ', 'Bob', 'bob')).toThrow(RoomError);
  });

  it('rejects joining a game already in progress with ROOM_LOCKED', () => {
    const room = createRoom('host', 'en', 'host');
    room.phase = 'playing';
    try {
      joinRoom(room.code, 'Bob', 'bob');
      expect.unreachable('join should have been rejected');
    } catch (err) {
      expect((err as RoomError).code).toBe('ROOM_LOCKED');
    }
  });

  it('is idempotent for the same socket', () => {
    const room = createRoom('host', 'en', 'host');
    joinRoom(room.code, 'Bob', 'bob');
    joinRoom(room.code, 'Bob', 'bob');
    expect(room.players.filter((p) => p.id === 'bob')).toHaveLength(1);
  });
});

describe('removal', () => {
  it('splices a player out in the lobby', () => {
    const room = createRoom('host', 'en', 'host');
    joinRoom(room.code, 'Bob', 'bob');
    const result = removePlayer('bob');
    expect(result).toMatchObject({ deleted: false, becameBot: false });
    expect(room.players.map((p) => p.id)).toEqual(['host']);
  });

  it('botifies rather than splices mid-game, preserving rotation integrity', () => {
    // players[] order drives storyIndex(), so an in-game removal must not
    // change the array's length or ordering.
    const room = createRoom('host', 'en', 'host');
    joinRoom(room.code, 'Bob', 'bob');
    joinRoom(room.code, 'Cy', 'cy');
    room.phase = 'playing';

    const result = removePlayer('bob');
    expect(result).toMatchObject({ deleted: false, becameBot: true });
    expect(room.players.map((p) => p.id)).toEqual(['host', 'bob', 'cy']);
    expect(room.players.find((p) => p.id === 'bob')?.isBot).toBe(true);
  });

  it('promotes a new host when the host leaves', () => {
    const room = createRoom('host', 'en', 'host');
    joinRoom(room.code, 'Bob', 'bob');
    removePlayer('host');
    expect(room.hostId).toBe('bob');
  });

  it('promotes a non-bot host mid-game, never a bot', () => {
    const room = createRoom('host', 'en', 'host');
    joinRoom(room.code, 'Bob', 'bob');
    joinRoom(room.code, 'Cy', 'cy');
    room.phase = 'playing';
    room.players[1] = { ...room.players[1]!, isBot: true };

    removePlayer('host');
    expect(room.hostId).toBe('cy');
  });

  it('deletes the room when the last lobby player leaves', () => {
    const room = createRoom('host', 'en', 'host');
    const result = removePlayer('host');
    expect(result).toMatchObject({ deleted: true, becameBot: false });
    expect(getRoom(room.code)).toBeUndefined();
    expect(roomCount()).toBe(0);
  });

  it('deletes an all-bots room mid-game (spec §7)', () => {
    const room = createRoom('host', 'en', 'host');
    joinRoom(room.code, 'Bob', 'bob');
    room.phase = 'playing';
    removePlayer('host');
    expect(getRoom(room.code)).toBeDefined();

    const result = removePlayer('bob');
    expect(result).toMatchObject({ deleted: true, becameBot: true });
    expect(getRoom(room.code)).toBeUndefined();
  });

  it('returns null for a socket in no room', () => {
    expect(removePlayer('ghost')).toBeNull();
  });
});

describe('lookup and teardown', () => {
  it('finds the room for a socket, and null once removed', () => {
    const room = createRoom('host', 'en', 'host');
    expect(findRoomForSocket('host')?.code).toBe(room.code);
    removePlayer('host');
    expect(findRoomForSocket('host')).toBeNull();
  });

  it('deleteRoom clears a pending round timer so it cannot fire into a dead room', () => {
    const room = createRoom('host', 'en', 'host');
    let fired = false;
    room.roundTimer = setTimeout(() => (fired = true), 5);
    deleteRoom(room.code);
    expect(getRoom(room.code)).toBeUndefined();
    return new Promise((resolve) => setTimeout(resolve, 30)).then(() => {
      expect(fired).toBe(false);
    });
  });
});

// B-43 (Step 156): the host's list of the players who dropped out of a game.
describe('the dropped list (B-43)', () => {
  function game(): ReturnType<typeof createRoom> {
    const room = createRoom('Ada', 'en', 'ada');
    joinRoom(room.code, 'Bob', 'bob');
    joinRoom(room.code, 'Cy', 'cy');
    room.phase = 'playing';
    return room;
  }

  it('starts empty, and keeps nothing in the lobby', () => {
    const room = createRoom('Ada', 'en', 'ada');
    joinRoom(room.code, 'Bob', 'bob');
    expect(room.dropped).toEqual([]);
    expect(markAway(room, 'bob')).toBe(false);
    expect(room.dropped).toEqual([]);
  });

  it('names a lost connection once, then the bot that plays the seat', () => {
    const room = game();
    expect(markAway(room, 'bob')).toBe(true);
    expect(markAway(room, 'bob'), 'one line per player').toBe(false);
    expect(room.dropped).toEqual([{ id: 'bob', nickname: 'Bob', state: 'away' }]);

    removePlayer('bob');
    expect(markBot(room, 'bob')).toBe(true);
    expect(markBot(room, 'bob')).toBe(false);
    expect(room.dropped).toEqual([{ id: 'bob', nickname: 'Bob', state: 'bot' }]);
  });

  it('takes a player who comes back off the list, but never a bot', () => {
    const room = game();
    markAway(room, 'bob');
    markAway(room, 'cy');
    expect(markBack(room, 'bob')).toBe(true);
    expect(room.dropped.map((d) => d.id)).toEqual(['cy']);
    expect(markBack(room, 'bob')).toBe(false);

    removePlayer('cy');
    markBot(room, 'cy');
    expect(markBack(room, 'cy')).toBe(false);
    expect(room.dropped).toEqual([{ id: 'cy', nickname: 'Cy', state: 'bot' }]);
  });

  it('lists a player who left without losing a connection first', () => {
    const room = game();
    removePlayer('cy');
    expect(markBot(room, 'cy')).toBe(true);
    expect(room.dropped).toEqual([{ id: 'cy', nickname: 'Cy', state: 'bot' }]);
  });

  it('ignores a bot, and a socket in no seat', () => {
    const room = game();
    room.players[2] = { ...room.players[2]!, isBot: true };
    expect(markAway(room, 'cy')).toBe(false);
    expect(markAway(room, 'ghost')).toBe(false);
    expect(markBot(room, 'ghost')).toBe(false);
    expect(room.dropped).toEqual([]);
  });

  it('drops the bots’ lines for a new game and keeps a seat still waiting', () => {
    const room = game();
    markAway(room, 'bob');
    removePlayer('cy');
    markBot(room, 'cy');
    expect(keepAway(room)).toBe(true);
    expect(room.dropped).toEqual([{ id: 'bob', nickname: 'Bob', state: 'away' }]);
    expect(keepAway(room), 'nothing more to drop').toBe(false);
  });

  it('makes a new list at each change, leaving one already sent as it was', () => {
    const room = game();
    markAway(room, 'bob');
    const sent = room.dropped;
    removePlayer('bob');
    markBot(room, 'bob');
    expect(sent).toEqual([{ id: 'bob', nickname: 'Bob', state: 'away' }]);
    expect(room.dropped).not.toBe(sent);
  });
});
