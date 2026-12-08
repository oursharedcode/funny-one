// SPDX-License-Identifier: AGPL-3.0-only

// Step 140 (B-33, owner decision 2026-12-08 "a"): the professional packs'
// short addresses on the game's own host. The landing site has `/dev/` and
// `/gis/` (ship-funny-family.sh checks them); a phone's address bar can just
// as well complete the game's host, and there `/gis` used to fall through to
// the bundle's index.html — an ordinary Home with no pack. Each pack's path,
// with or without its trailing slash, now forwards to its link, `?pack=<id>`,
// keeping any query the request carried (the Android app's `shell=android`).
// A 302: the address is the pack's, the link behind it may change.

import type { FastifyInstance } from 'fastify';
import { PRO_PACK_IDS } from '@funny/shared';

export function registerProPackPaths(fastify: FastifyInstance, { base }: { base: string }): void {
  for (const id of PRO_PACK_IDS) {
    for (const path of [`${base}${id}`, `${base}${id}/`]) {
      fastify.get(path, (request, reply) => {
        const query = new URLSearchParams(request.url.split('?')[1] ?? '');
        query.set('pack', id);
        return reply.redirect(`${base}?${query.toString()}`, 302);
      });
    }
  }
}
