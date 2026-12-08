// SPDX-License-Identifier: AGPL-3.0-only

// B-33 (owner decisions 2026-12-07): a professional pack's link,
// `?pack=dev` or `?pack=gis`. The only way into one: Home's create screen
// names the pack and sends it with `room:create`, in English, and the server
// makes the room play the whole pack (rooms.ts `proRoomPack`). Read once per
// page load, at start-up, so it lasts while the address changes under it —
// every room this page creates afterwards is the pack's too.

import { isProPackId, type ProPackId } from '@funny/shared';

const PARAM = 'pack';

let linked: ProPackId | null | undefined;

/** The professional pack this page load's link names, or null. */
export function proPackLink(): ProPackId | null {
  if (linked === undefined) {
    const value = new URLSearchParams(window.location.search).get(PARAM);
    linked = isProPackId(value) ? value : null;
  }
  return linked;
}

export function __resetProPackForTest(): void {
  linked = undefined;
}
