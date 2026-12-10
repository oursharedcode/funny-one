// SPDX-License-Identifier: AGPL-3.0-only

// B-27 (a) and (b), owner decisions D2–D7 of 2026-12-09 and D8 C, D9 B of
// 2026-12-10: a deploy that does not cut games off.
//
// Rooms live only in this process's memory, so replacing its container ends
// every one of them. deploy/ship.sh therefore drains the server first
// (deploy/drain.sh): it switches the drain on through the route below, waits
// until no room is live, then replaces the container — or gives up after 30
// minutes, switches the drain off and deploys nothing (D3). While the drain
// is on:
//
// - a new room is refused (D5), and so is a game's start — Start in a lobby
//   and "one more game" on the end screen alike (D9) — with SERVER_UPDATING,
//   which every client words as "the game is updating — back in a minute";
// - joining a room still works: the joiner lands in a lobby that waits.
//
// A live room (D4) is one whose game is under way, or any paid room. A game
// whose reveal has opened stays live for 10 minutes more (D8 C): time to read
// the stories, save the pictures and vote for one more game, while a tab left
// open on the end screen cannot hold a deploy up.
//
// At shutdown every page is told the server is restarting (b), so its screen
// says so instead of going quiet (index.ts, `announceRestart`), and every live
// room cut off — by a deploy with --force — is logged. A paid one's receipt
// is written at shutdown as before (Step 122); nothing else is owed (D7).
//
// The route answers only a request from this machine's own loopback, with no
// proxy's header: ship.sh runs its call inside the container with `docker
// compose exec`, while Caddy's requests come from Caddy's own container. Any
// other request is answered as an unknown address is.

import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import type { Room } from './types.js';

/** D8 C: how long a game whose reveal has opened still counts as live. */
export const REVEAL_LIVE_MS = 10 * 60_000;

/**
 * A drain nobody switches off ends by itself after this. ship.sh switches it
 * off whenever it stops without deploying, so this covers only a ship.sh
 * killed outright, which would otherwise leave the game refusing new rooms.
 */
export const DRAIN_MAX_MS = 40 * 60_000;

/**
 * Whether a deploy should wait for `room` (D4, D8 C). Never a lobby, paid or
 * not: D9 B keeps it from starting while the drain is on, so waiting for it
 * would only hold the deploy to its 30 minutes; and the code that paid for it
 * stays on the phone that used it, which makes the next room paid again.
 */
export function isLiveRoom(room: Room, now: number): boolean {
  if (room.phase === 'lobby') return false;
  if (room.pack?.paid) return true;
  if (room.phase === 'playing') return true;
  if (room.phase === 'reveal') {
    return room.revealedAt === null || now - room.revealedAt < REVEAL_LIVE_MS;
  }
  return false;
}

export interface Drain {
  /** True while new rooms and games are refused. */
  active(now?: number): boolean;
  /** Switches the drain on; again while on, it keeps its first start. */
  start(now?: number): void;
  stop(): void;
}

export function createDrain(maxMs = DRAIN_MAX_MS): Drain {
  let since: number | null = null;
  return {
    active(now = Date.now()) {
      if (since !== null && now - since >= maxMs) since = null;
      return since !== null;
    },
    start(now = Date.now()) {
      if (!this.active(now)) since = now;
    },
    stop() {
      since = null;
    },
  };
}

const LOOPBACK: ReadonlySet<string> = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);

/** A request made on this machine itself, not one passed on by a proxy. */
export function isLocalRequest(request: FastifyRequest): boolean {
  return (
    LOOPBACK.has(request.socket.remoteAddress ?? '') &&
    request.headers['x-forwarded-for'] === undefined
  );
}

export interface DrainStatus {
  draining: boolean;
  /** The rooms a deploy waits for (`isLiveRoom`). */
  live: number;
  rooms: number;
}

export interface DrainRouteOptions {
  base: string;
  drain: Drain;
  rooms: () => Room[];
  log: (message: string, status: DrainStatus) => void;
}

/**
 * `${base}internal/drain`: GET the status, POST to switch the drain on,
 * DELETE to switch it off; each answers with the status after it.
 */
export function registerDrainRoute(
  fastify: FastifyInstance,
  { base, drain, rooms, log }: DrainRouteOptions,
): void {
  const route = `${base}internal/drain`;
  const status = (): DrainStatus => {
    const now = Date.now();
    const all = rooms();
    return {
      draining: drain.active(now),
      live: all.filter((room) => isLiveRoom(room, now)).length,
      rooms: all.length,
    };
  };
  const answer =
    (act: (() => string) | null) =>
    async (request: FastifyRequest, reply: FastifyReply): Promise<DrainStatus | FastifyReply> => {
      if (!isLocalRequest(request)) {
        reply.callNotFound();
        return reply;
      }
      reply.header('cache-control', 'no-store');
      if (!act) return status();
      const message = act();
      const after = status();
      log(message, after);
      return after;
    };
  fastify.get(route, answer(null));
  fastify.post(
    route,
    answer(() => {
      drain.start();
      return 'drain on: no new rooms or games';
    }),
  );
  fastify.delete(
    route,
    answer(() => {
      drain.stop();
      return 'drain off: new rooms and games allowed again';
    }),
  );
}
