// SPDX-License-Identifier: AGPL-3.0-only

// B-33 (owner decisions 2026-12-07): a professional pack's link,
// `?pack=dev` or `?pack=gis`. The only way into one: Home's create screen
// names the pack and sends it with `room:create`, and the server makes the
// room play the whole pack (rooms.ts `proRoomPack`) — in whatever language the
// host picks since B-36, English only before. Read once per page load, at
// start-up, so it lasts while the address changes under it — every room this
// page creates afterwards is the pack's too.
//
// B-35 (owner request 2026-12-09): a pack room's invitation carries its pack
// as well (`?room=CODE&lang=ru&pack=gis`, LobbyScreen), so that the join screen
// dresses as the room does. That one is no pack link: it counts no visit
// (funnel.ts) and makes none of the invitee's own rooms the pack's — the
// room's pack is the server's, and the join screen only looks the part.

import { isProPackId, type ProPackId } from '@funny/shared';

const PARAM = 'pack';

let linked: ProPackId | null | undefined;

/** The professional pack this page load's link names, or null; never an invitation's. */
export function proPackLink(): ProPackId | null {
  if (linked === undefined) {
    const params = new URLSearchParams(window.location.search);
    const value = params.get(PARAM);
    linked = !params.get('room') && isProPackId(value) ? value : null;
  }
  return linked;
}

/** B-35: the pack of the room an invitation asks to join, for the join screen's look. */
export function invitePack(params: URLSearchParams): ProPackId | null {
  const value = params.get(PARAM);
  return params.get('room') && isProPackId(value) ? value : null;
}

export function __resetProPackForTest(): void {
  linked = undefined;
}
