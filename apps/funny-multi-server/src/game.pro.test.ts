// SPDX-License-Identifier: AGPL-3.0-only

// B-33 (owner decisions 2026-12-07) — the professional packs in rooms,
// in-process: a `?pack=` link's room plays its pack (in every language since
// B-36, one pack a room, `PACK_ROOMS=off` included), every story the whole
// pack with its ending
// drawn and none golden, no paid code opens anything there, its link previews
// as an ordinary room's, and the two counters take the packs.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  buildAftermathPrompt,
  optionsFor,
  storyIndex,
  type AuthoredLanguage,
  type SlotIndex,
} from '@funny/shared';

vi.mock('./image.js', () => {
  class ImageCapReachedError extends Error {}
  return {
    ImageCapReachedError,
    generateImage: vi.fn((prompt: string) =>
      Promise.resolve({
        url: `https://worker.example.com/i/${prompt.length}.png`,
        width: 1024,
        height: 1024,
      }),
    ),
  };
});

import { __resetRoomsForTest, createRoom, joinRoom, openPaidPack } from './rooms.js';
import { buildGallery, handlePictureRequest, startGame, submitAnswer } from './game.js';
import { generateImage } from './image.js';
import { christmasPreviewTags } from './invitePreview.js';
import { statKey } from './analytics.js';
import type { Room } from './types.js';

const generateImageMock = vi.mocked(generateImage);

function makeIo() {
  const emitted: { target: string; event: string; payload?: unknown }[] = [];
  const io = {
    to(target: string) {
      return {
        emit(event: string, payload?: unknown) {
          emitted.push({ target, event, payload });
        },
      };
    },
  };
  return {
    io: io as unknown as Parameters<typeof startGame>[1],
    eventsFor: (event: string) => emitted.filter((e) => e.event === event),
  };
}

function makeRoom(link: unknown, n = 3, language: AuthoredLanguage = 'en'): Room {
  const room = createRoom('p0', language, 's0', false, link);
  for (let i = 1; i < n; i++) joinRoom(room.code, `p${i}`, `s${i}`);
  return room;
}

function playThrough(room: Room, io: Parameters<typeof startGame>[1]): void {
  while (room.phase === 'playing') {
    const slot = room.currentRound as SlotIndex;
    for (let i = 0; i < room.players.length; i++) {
      const story = room.stories[storyIndex(i, room.currentRound, room.players.length)]!;
      submitAnswer(room, `s${i}`, optionsFor(slot, story.content)[0]!.id, io);
      if (room.phase !== 'playing' || room.currentRound !== slot) break;
    }
  }
}

beforeEach(() => {
  __resetRoomsForTest();
  vi.stubEnv('PACK_ROOMS', 'on');
  generateImageMock.mockClear();
});
afterEach(() => {
  __resetRoomsForTest();
  vi.unstubAllEnvs();
});

describe('a professional pack’s room (B-33)', () => {
  it('plays the link’s pack in a room of any language, switched on, in place of Christmas', () => {
    expect(makeRoom('dev').pack).toEqual({ id: 'dev', on: true, paid: false });
    expect(makeRoom('gis').pack).toEqual({ id: 'gis', on: true, paid: false });
    // B-36: Christmas's languages and the three it skips alike.
    for (const language of ['de', 'ru', 'ja', 'ta', 'yo', 'ar', 'he', 'fa'] as const) {
      expect(makeRoom('gis', 2, language).pack, language).toEqual({
        id: 'gis',
        on: true,
        paid: false,
      });
    }
  });

  it('is an ordinary room, with its Christmas offer, for any other link', () => {
    for (const link of ['chr26', 'x26', 'DEV', 7, null, undefined]) {
      expect(makeRoom(link).pack, String(link)).toEqual({ id: 'chr26', on: true, paid: false });
    }
    expect(makeRoom('x26', 3, 'ar').pack).toBeNull();
  });

  it('is ordinary with PACK_ROOMS=off', () => {
    vi.stubEnv('PACK_ROOMS', 'off');
    expect(makeRoom('dev').pack).toBeNull();
  });

  it('plays the whole pack in every story, none golden', () => {
    const room = makeRoom('gis', 5);
    startGame(room, makeIo().io);
    expect(room.stories.map((s) => s.content)).toEqual(
      Array.from({ length: 5 }, () => ({ kind: 'pro', pack: 'gis' })),
    );
  });

  it('plays the base pools when the host switched it off', () => {
    const room = makeRoom('dev');
    room.pack = { id: 'dev', on: false, paid: false };
    startGame(room, makeIo().io);
    expect(room.stories.map((s) => s.content.kind)).toEqual(['base', 'base', 'base']);
  });

  it('draws every story’s ending after its scene', async () => {
    const room = makeRoom('dev');
    const { io } = makeIo();
    startGame(room, io);
    playThrough(room, io);
    expect(room.phase).toBe('reveal');

    const reveal = makeIo();
    await handlePictureRequest(room, 's1', reveal.io);
    expect(generateImageMock).toHaveBeenCalledTimes(2);
    expect(generateImageMock.mock.calls[1]![0]).toBe(buildAftermathPrompt(room.stories[1]!));
    expect(reveal.eventsFor('reveal:pictureReady')[0]!.payload).toMatchObject({
      ending: room.stories[1]!.ending,
    });
    expect(room.stories[1]!.ending).not.toBeNull();
    expect(buildGallery(room).entries.map((entry) => entry.content)).toEqual(
      Array.from({ length: 3 }, () => ({ kind: 'pro', pack: 'dev' })),
    );
  });

  it('takes no paid code: one pack a room', () => {
    const room = makeRoom('dev');
    expect(openPaidPack(room, 'chr26', 'XMAS26-AAAA-AAAA')).toBe(false);
    expect(room.pack).toEqual({ id: 'dev', on: true, paid: false });
    expect(room.packCode).toBeNull();
  });

  it('previews its join link as an ordinary room’s, not a Christmas one', () => {
    expect(christmasPreviewTags(makeRoom('dev'), 'https://x.example/a.jpg')).toBeNull();
    expect(christmasPreviewTags(makeRoom(null), 'https://x.example/a.jpg')).not.toBeNull();
  });
});

describe('the professional packs’ counters (B-33)', () => {
  it('counts a link’s visit and a game, by pack', () => {
    expect(statKey({ e: 'pro_view', l: 'en', s: 'direct', t: 'dev' })).toBe(
      'pro_view||en|direct|dev||',
    );
    expect(statKey({ e: 'pro_game', l: 'ru', s: 'hub', v: 'a', t: 'gis' })).toBe(
      'pro_game|a|ru|hub|gis||',
    );
  });

  it('refuses any other pack, a missing one, or the app as a source', () => {
    expect(statKey({ e: 'pro_view', l: 'en', s: 'direct', t: 'chr26' })).toBeNull();
    expect(statKey({ e: 'pro_game', l: 'en', s: 'direct' })).toBeNull();
    expect(statKey({ e: 'pro_view', l: 'en', s: 'app', t: 'dev' })).toBeNull();
  });
});
