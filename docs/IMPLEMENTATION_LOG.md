# Implementation log — Funny Multi «Чепуха 37»

Session journal. The end-of-session ritual appends one entry per closed task
(`## Step N — title (date)`, **Shipped:** / **Owed:**); the RESUME HERE note at the foot
names the next step. Task blocks: `steering/tasks.md` (active) ·
`steering/tasks-done.md` (closed).

## Backfill — Phases 0–6 (2026-08-12 → 2026-08-16)

Logged retroactively at phase granularity when this log was created (2026-08-20).
Per-task closure notes are in `steering/tasks-done.md`; commit-level detail in git history.
Step numbering starts at Step 1 with the first entry after this backfill.

- **Phase 0 — repo bootstrap** (Gate 0, 2026-08-12). Monorepo skeleton, npm workspaces, CI;
  `npm install` clean, CI green on the empty skeleton.
- **Phase 1 — packages/shared** (Gate 1, 2026-08-12). Rotation formula, answer-pool schema,
  canonical option ids and prompt fragments, hand-authored en/ru pools, socket contract
  adapted to option ids + URL pictures.
- **Phase 2 — server core** (Gate 2, 2026-08-13). Rooms/lobby, round flow with option-id
  answers and reveal prose, disconnect rules (grace window, botification, host migration);
  Gate 2 automated as a full 7-round game over real sockets; i18n coverage tests (T-2.5).
- **Phase 3 — client core** (Gate 3, 2026-08-13, device session logged 2026-08-15).
  Vite/Tailwind/PWA bootstrap with phase routing, Home + Lobby, RoundScreen combobox,
  WaitingScreen + §17 transition lock.
- **Phase 4 — image pipeline** (Gate 4, 2026-08-13→15). R2-cached image Worker,
  deterministic prompt builder, reserve/refund + reveal wiring; device-session results logged.
- **Phase 5 — gallery, end, share** (Gate 5, 2026-08-16). Server stats broadcast, room
  gallery + EndScreen, download/share adapted to URL images; Gate 5 run on two real phones.
- **Phase 6 — 15-language breadth** (Gate 6, 2026-08-16). All 15 languages authored and
  wired (T-6.1–T-6.3); spot-checks (T-6.4) scripted a real RU/zh/he game each through the
  actual render pipeline — RU declined grammar and he RTL structure both read correctly, and
  the check itself caught and fixed two bugs (a zh/ja double-terminal-punctuation bug in
  `ensureTerminalPeriod`, and `he` RTL combobox mirroring never having been
  logical-property-safe).
- **Build state at backfill**: typecheck / lint / format / `npm test` all green locally —
  614 tests across 4 workspaces (82 shared + 307 server + 186 client + 39 worker);
  `npm audit` 0 vulnerabilities; Phase 6 push (`676fd45`) CI green (run 31933503352,
  2026-08-16).

---

~~**RESUME HERE (2026-08-20).** Next: **T-7.1 (S)** — PWA install. Manifest, service worker
and `swReload.ts` already landed at T-3.1; remaining per the task block: replace the
placeholder `public/icon.svg` with real artwork, decide whether to ship raster 192/512
icons alongside it, and run the real-device install test on iPhone + Android (the part
that was never automatable). Gate 7 = Lighthouse PWA installable + animation jank check
on a real device. No blockers; CI is green through the Phase 6 push.~~ *(carried — see
Step 1 below.)*

## Step 1 — T-7.1 PWA icons: paths-only SVG + pre-rendered rasters (2026-08-20)

**Shipped:** Hand-authored `public/icon.svg` as a paths-only vector — the previous
placeholder relied on `<text font-family="Fredoka">`, which silently falls back to a
system font when rasterized outside a page context, so anything derived from it would
have carried that bug forward. Pre-rendered 180/192/512 PNGs from the new SVG via a
temporary local `sharp` install (never added to `package.json`/lock; removed after use)
and committed them as static files under `public/`. Wired `index.html`'s
`apple-touch-icon` to `icon-180.png` (iOS ignores SVG there) and the PWA manifest's
`icons[]` to the SVG plus 192/512 PNG fallbacks, all `any maskable`. Updated Gate 7's
wording in `steering/tasks.md`: Lighthouse dropped its dedicated PWA audit category in
v12, so Gate 7 now names the Chrome DevTools Application → Manifest → Installability
panel as the successor automated check. Verified with a production build that
`manifest.webmanifest` and all icon files land correctly in `dist/`.
Owner decisions this session: hand-authored placeholder art now, real commissioned
artwork deferred to a Phase 8 polish item; PNGs pre-rendered once and committed rather
than adding a rasterizer to the client build; Gate 7's automated leg is the DevTools
Installability panel; the real-device install test is deferred to T-8.1's Render deploy
rather than standing up a throwaway HTTPS tunnel, since both service-worker registration
and PWA install require a secure context that the LAN setup used for Gates 3–5 doesn't
have.
**Owed:** T-7.1 stays open — the real-device install test on iPhone + Android (DevTools
Installability panel + both real installs) against the production URL once T-8.1 deploys.

---

~~**RESUME HERE (2026-08-20).** Next: **T-7.2 (M)** — design-system pass: motion presets on
all transitions (forward-only), mascot triggers (waiting/timer/submit/reveal
flourish/end/error), reduced-motion, wordmark, SourceFooter + LogoStamp
(FM-ARC-4, FM-CPL-3). T-7.1's remaining piece (real-device install test) is parked on
T-8.1's deploy per Step 1 above and doesn't block T-7.2. No other blockers; CI is green
through the Phase 6 push (`676fd45`) — this session's Step 1 has not been pushed yet.~~
*(carried — see Step 2 below.)*

## Step 2 — T-7.2 design-system pass: LogoStamp, motion/mascot audit (2026-08-20)

**Shipped:** Audited the four T-7.2 legs against the actual client. Three were already
correctly landed during Phases 3–6 and needed no code change: motion presets (`snappy`/
`goofy`/`panic`/`screenSlide`) are applied everywhere framer-motion is used except one
deliberate exception; all six mascot triggers (waiting, timer, submit, reveal flourish,
end, error) render at their correct screens; `Wordmark` and `SourceFooter` both exist and
are wired. Documented `PictureFlourish`'s one non-preset tween (a fixed duration/ease,
copied verbatim from SRC) as the intentional exception the "do not invent a fourth
[preset]" note in `motion.ts` allows for — a spring's overshoot is wrong for a one-shot
outward particle burst.
The one real gap was `LogoStamp`: didn't exist yet. Ported from
`SRC/client/src/components/LogoStamp.tsx` (a 25×25 absolutely-positioned branding overlay,
display-only, not baked into picture pixels) and wired into `RevealScreen` and
`RoomGallery`, both of which already had the `position: relative` picture wrapper it
needs. Its bundled `/deployer-logo.png` didn't exist in this repo either — rasterized a
placeholder from `public/icon.svg` at 25×25 via the same temporary local `sharp` install
pattern as the T-7.1 icons (never added to `package.json`; removed after use). Updated
`recordWobble.ts`'s stale comment: its T-5.1 best-effort stamp-fetch logic now has a real
asset to find instead of always 404ing. Added RTL coverage in `RevealScreen.test.tsx` and
`RoomGallery.test.tsx` asserting the stamp's presence when a picture exists and absence
when it doesn't.
Owner decisions this session: SRC read for `LogoStamp.tsx` confirmed in scope (design.md
classes it "copy"); the stamp is an in-app overlay only — `downloadStory.ts`'s exported
PNG keeps its existing QR-only branding unchanged, no stamp added to the download/share
path.
**Owed:** none — T-7.2 closed in full; its task block moved to `steering/tasks-done.md`.
*Full suite: typecheck, lint, `prettier --check` clean; 616/616 tests (client 188 [+2],
server 307, shared 82, cloudflare 39), run directly outside the sandbox; `npm audit` 0
vulnerabilities. No regressions.*

---

~~**RESUME HERE (2026-08-20).** Next: **T-7.3 (S)** — perf check on mid-range Android: 60 fps
animations and reveal payload sizes (URL-only) verified in DevTools (FM-NFR-2/4). The
payload-size leg can run from DevTools alone; the 60 fps animation leg needs a real
mid-range Android device, same real-device constraint as T-7.1's install test and Gate 7's
jank check — worth deciding together whether to fold it into the T-8.1 deploy's
device-session pass rather than a separate one. T-7.1 still has its real-device install
test open, parked on T-8.1 per Step 1. No other blockers; CI is green through the Phase 6
push (`676fd45`) — Steps 1–2 (this session and last) have not been pushed yet.~~
*(carried — see Step 3 below.)*

## Step 3 — T-7.3 automatable legs: payload-size test, motion audit (2026-08-20)

**Shipped:** Landed both legs of T-7.3 that don't need a physical device. FM-NFR-2: added
`apps/funny-multi-server/src/game.payloadSize.socket.test.ts`, a real-socket test that pins
the byte budget FM-IMG-3 targets rather than leaving it as a one-off DevTools observation —
a single `reveal:pictureReady` picture reference stays under 400 B against a realistic
R2-shaped URL (not the short `fake.png` placeholder other suites use), and a full 7-player
game's picture traffic (every player's own `reveal:requestPicture` plus the shared
gallery's 7-way fan-out) stays under the ~30 KB budget. FM-NFR-4: statically audited every
`motion`/`AnimatePresence` prop across the client — `ErrorMascot`, `PictureFlourish`,
`SubmitConfirm`, `Wordmark`, `PlayerList`, `RoundScreen`, `WaitingScreen`, and the
`screenSlide` preset in `motion.ts` — confirming every animated property is
`scale`/`x`/`y`/`opacity`/`rotate`, i.e. transform/opacity only; no layout- or
paint-triggering property is animated anywhere, so no code change was needed for this leg.
Owner decision this session: T-7.3's remaining leg (60 fps jank measurement on a real
mid-range Android device) folds into T-8.1's device session, alongside T-7.1's install test
and Gate 7's own jank check, rather than a separate device session — Gate 7 stays open
across the Phase 7→8 boundary as a deliberate, logged exception.
**Owed:** T-7.3 stays open — only the real-device 60 fps check remains, parked on T-8.1 per
the note above.
*Full suite: typecheck, lint, `prettier --check` clean; 618/618 tests (client 188, server
309 [+2], shared 82, cloudflare 39), run directly outside the sandbox; `npm audit` 0
vulnerabilities. No regressions.*

---

~~**RESUME HERE (2026-08-20).** Next: **T-8.1 (M)** — deploy artifacts: `render.yaml`,
`Dockerfile`, `docker-compose.yml`, `.dockerignore`, `.env.example`; deploy server to
Render + Worker/R2/KV via wrangler; set secrets (FM-NFR-3). Carries two Phase-2 carry-overs
(bump `actions/checkout`/`actions/setup-node` to `@v5`; make the rate-limiter's trusted-proxy
hop count configurable) plus the Phase-7 device-session bundle: T-7.1's real iPhone/Android
install test, T-7.3's 60 fps animation-jank check, and Gate 7's own jank check — all three
parked here by owner decision 2026-08-20 rather than a throwaway HTTPS tunnel. No other
blockers; CI is green through the Phase 7 push (Steps 1–2, `d45181b`) — Step 3 (this
session) has not been pushed yet.~~ *(carried — see Step 4 below.)*

## Step 4 — T-8.1 code legs: deploy artifacts, CI bump, rate-limiter hop fix (2026-08-20)

**Shipped:** Landed the three legs of T-8.1 that don't need the owner's Render/Cloudflare
accounts. Deploy artifacts: `Dockerfile`, `.dockerignore`, `docker-compose.yml`, `render.yaml`
adapted from `docs/source_project/monkeybus` (owner-confirmed SRC read) for this repo's
`apps/*`/`packages/*` workspace layout rather than SRC's flat `client`/`server`/`shared`
— `Dockerfile` copies each workspace's `package.json` (including `cloudflare/`, which
`npm ci` needs present even though nothing dockerises it) before the full-context `npm
run build`, and `render.yaml` uses Render's native Node build/start rather than the
Dockerfile, matching SRC's approach and the free plan's cost profile (owner decision this
session). T-2.3 carry-over: bumped `actions/checkout`/`actions/setup-node` from `@v4` to
`@v5` in `.github/workflows/ci.yml`. T-2.2 carry-over: `clientIp()` (`rateLimit.ts`) now
takes a `trustedProxyHops` param (default 1) and reads `x-forwarded-for` from the
right-hand (proxy-appended) end instead of the client-settable first hop, closing the gap
where a caller could set its own header to pick — and rotate — its rate-limit bucket;
wired to a new `TRUSTED_PROXY_HOPS` env var in `index.ts` and documented in
`.env.example`. Updated `rateLimit.test.ts` for the new semantics and added coverage for
multi-hop chains.
Owner decisions this session: SRC read for the deploy artifacts confirmed in scope;
`render.yaml` targets the free plan; the artifact work (this step) and the actual
Render/Worker deploy + device session (T-8.1's remainder) are two separate sessions, the
second needing the owner's own accounts and credentials.
**Owed:** T-8.1 stays open — remaining: deploy server to Render + Worker/R2/KV via
wrangler, set secrets; `docker compose up` itself is unverified (no Docker in the dev
sandbox, run it once before the real deploy); plus the Phase-7 device-session bundle
already parked here (T-7.1 install test, T-7.3 jank check, Gate 7 itself). The
`x-forwarded-for` trust assumption still needs writing up in DEPLOYMENT.md, folded into
T-8.3's docs pass.
*Full suite: typecheck, lint, `prettier --check` clean; 619/619 tests (client 188, server
310 [+1], shared 82, cloudflare 39), run directly outside the sandbox; `npm audit` 0
vulnerabilities. No regressions.*

---

## Step 5 — T-8.3: docs pass (README, DEPLOYMENT, DEVELOPMENT, LANGUAGES, MODERATION) (2026-08-20)

**Shipped:** All five T-8.3 docs, written before the actual Render/Worker deploy rather than
after (owner decision this session) so the deploy session can follow DEPLOYMENT.md as a
runbook instead of writing it up after the fact. `DEPLOYMENT.md` covers the Worker
(`wrangler r2 bucket create`, optional KV, `wrangler secret put WORKER_SECRET`, `wrangler
deploy`) then Render (blueprint via `render.yaml`, the five `sync: false` env vars) then
Docker as the self-host alternative (still unverified — no Docker in the dev sandbox); it
also carries the T-8.1 carry-over write-up of the `x-forwarded-for` trust model and
`TRUSTED_PROXY_HOPS`. `README.md` (new — didn't exist before): what the game is, the
Render deploy-your-own button, AGPL + explicit not-DRM note (FM-TIER-6), GitHub Sponsors as
the only support link (FM-TIER-4/MON-7). `DEVELOPMENT.md`: layout, commands, the six gates,
and conventions (in-memory rooms, no free text, transform/opacity-only motion, one prompt
language for all 15 room languages). `LANGUAGES.md`: the UI-catalog vs. pool-text
distinction, the add-a-language checklist, what "needs-review" means for the 13
machine-drafted languages, and why es-419/es-es stay separate files. `MODERATION.md`:
rewritten to the FM-CPL-3 "safety by construction" posture (curated pools + server-side
validation + locked style suffix, not an input filter), operator responsibilities (the
Flux Schnell signature-squiggle artefact, per-language pool review), and the FM-CPL-4
standing guard if free text is ever reintroduced.
**Owed:** the README's GitHub Sponsors link (`github.com/sponsors/oursharedcode`) and the
Render deploy button URL are unverified against a live Sponsors page / working deploy
flow — confirm both once the repo is actually public and the Sponsors page exists.
Everything else T-8.1 still owes (Render + Worker deploy, `docker compose up` sanity check,
the Phase-7 device-session bundle) is unchanged by this step.
*Full suite: typecheck, lint, `prettier --check` clean; 619/619 tests (client 188, server
310, shared 82, cloudflare 39), run directly outside the sandbox; `npm audit` 0
vulnerabilities. No regressions — docs-only step.*

---

## Step 6 — T-8.1: production deploy; manifest icon.svg width/height (2026-08-20)

**Shipped:** Both pieces are live (FM-NFR-3). The Cloudflare Worker turned out to be already
deployed from T-4.1 with its R2 bucket (`funny-multi-images`) in place and unchanged since,
so no redeploy was needed. `WORKER_SECRET` was rotated: the value the owner had saved
returned 403 against `/stats` — it was SRC's secret, not this project's — and the Worker's
own value is not readable back. The owner generated and set a fresh one locally (never
through the agent), and `/stats` then returned 200. Render deployed from `render.yaml` as
blueprint `funny-one-111` → service `funny-multi`,
**https://funny-multi.onrender.com/**. Verified: `/` and `/index.html` 200, `/health`
`{"ok":true}`, and the Socket.IO polling handshake 5/5 with `upgrades:["websocket"]`.
Also fixed what looked like the one real defect the deploy surfaced — Chrome DevTools
reporting `icon.svg failed to load` — by adding `width`/`height` to the paths-only SVG.
*(Step 7 disproves that diagnosis; see below.)*
**Owed:** the device legs of Gate 7, and `docker compose up` — still unrun, no Docker on the
owner's machine either, so `DEPLOYMENT.md`'s "unverified" note on Option B stands.
*Full suite: typecheck, lint, `prettier --check` clean; 619/619 tests (client 188, server
310, shared 82, cloudflare 39); `npm audit` 0 vulnerabilities. One server-suite failure on
the first full run did not reproduce in isolation or on re-run — a port clash between
concurrently running workspaces, not a regression.*

---

## Step 7 — T-8.1: manifest icons PNG-only, icon.svg becomes the favicon (2026-08-20)

**Shipped:** Step 6's diagnosis was wrong and this step corrects it. The
`icon.svg failed to load` error survived the redeploy that added `width`/`height`, a warm
hard reload, and a Clear-site-data with the service worker unregistered — while the same
file renders fine opened directly and is served correctly (200, `image/svg+xml`, `xmlns`
and both attributes present). Chrome's manifest icon loader simply will not take this SVG.
So `/icon.svg` came out of `icons[]`. It had no other consumer — there was no `rel="icon"`
link — so it is now the favicon from `index.html`, where browsers do honour SVG;
installability rests on the 192/512 PNGs, which is what iOS already used via
`apple-touch-icon`. `any` and `maskable` were also split onto separate entries, clearing
Chrome's "'purpose' of 'any maskable' is discouraged" warning (the mark is maskable-safe by
construction). Comments in `icon.svg` and the `vite.config.ts` header were corrected — both
still described the old single-SVG arrangement, and `icon.svg` carried Step 6's wrong cause.
Confirmed against the live deploy: DevTools Manifest now lists only the two optional
"richer PWA install UI" screenshot notices, and Chrome offers the install affordance —
**Gate 7's DevTools Installability leg passes.**
**Owed:** the screenshot notices are install-dialog polish, not installability; folded into
the Phase-8 commissioned-artwork item rather than fixed here.
*Full suite: typecheck, lint, `prettier --check` clean; 619/619 tests; `npm audit` 0
vulnerabilities. No regressions.*

---

~~**RESUME HERE (2026-08-20).** Production is live at **https://funny-multi.onrender.com/**
(Render service `funny-multi`) with the Worker at
`https://funny-multi-image.oursharedcode.workers.dev`. Pushed through Step 7 (`85b8592`).~~

~~Next: **finish Gate 7's device legs**, all of which need hardware in hand and none of which
this agent can run — a real iPhone install (Safari → Share → Add to Home Screen, then
confirm it launches standalone), a real Android install, and T-7.3's 60 fps animation-jank
check on a mid-range Android. The DevTools Installability leg is already signed off (Step
7). After that, **T-8.2**: the SRC §19 acceptance checklist on the production URL with 3
real phones, including disconnect-mid-game → bot, the daily cap flow, and a cache-hit
replay.~~

~~**Owner decision pending before T-8.2.** Render's free plan hibernates: roughly 30% of
requests to the warm service returned Render's own 404 with `x-render-routing: no-server`,
and the pod hostname carries a `-hibernate-` segment. This is not an application fault —
the server logs show every request that reaches the app returning 200 from a single
unrestarted pid. But it will break idle Socket.IO connections mid-game, so decide whether
to move to a paid Starter instance before running acceptance; otherwise disconnects during
T-8.2 will be ambiguous between the plan and the code.~~

~~Still unverified: `docker compose up` (no Docker on the dev machine or the owner's), so
`DEPLOYMENT.md` Option B keeps its "unverified" note. Also still owed from Step 5: the
README's GitHub Sponsors link and Render deploy-button URL, confirmable only once the repo
is public — it is currently private.~~ *(carried — see Step 11 below.)*

## Step 9 — T-7.1: app icon replaced with SRC's commissioned artwork (2026-08-21)

*Logged retroactively on 2026-09-15 from the commit (`b89b214`); the session that shipped it
ended without a log entry.*
**Shipped:** Owner decision 2026-08-20: the hand-authored "37" placeholder mark
(`icon-192.png`, `icon-512.png`) gave way to SRC's real commissioned mascot art;
`icon-180.png` regenerated from the 512 master via a temporary local `sharp`, same technique
as Step 1's pre-render. `icon.svg` (favicon at the time) and `deployer-logo.png` (LogoStamp
watermark) untouched — still the "37" mark. The `vite.config.ts` `icons[]` comment was
corrected: it claimed the manifest art was "maskable-safe by construction", true of the
hand-drawn mark, unverified for this artwork.
**Owed:** the mascot's ears and hair sit close to the frame edge, outside the usual
middle-80 % safe zone, so Android's adaptive-icon mask may clip them — flagged for the real
Android install rather than assumed fine.

---

## Step 10 — T-7.1: favicon matches the swapped app icon (2026-08-21)

*Logged retroactively on 2026-09-15 from the commit (`397c616`).*
**Shipped:** Owner decision: the tab favicon follows Step 9's swap instead of staying on the
retired "37" mark — `index.html`'s `rel="icon"` now points at `icon-192.png` (SRC has no SVG
of the mascot, so a PNG favicon rather than like-for-like). `icon.svg` left `includeAssets`
(nothing loads it any more — Step 7 took it out of manifest `icons[]`, and it was only ever a
precache target for the favicon link this step removed) and its header comment now says so:
no runtime consumer, kept only as the source `LogoStamp.tsx` documents for regenerating
`deployer-logo.png`.
**Owed:** nothing new.

---

## Step 11 — T-8.1: `docker compose up` verified; production moves to an own VM (D-5) (2026-09-15)

**Shipped:** Docker turned out to be installed on the dev machine since the last session
(29.7.2, linux engine), so the `docker compose up` leg owed since Step 4 finally ran: the
image builds from the Dockerfile unchanged (~1.5 min, `npm ci` 46 s + build 37 s) and the
container passes the same checks Step 6 ran on Render — `/`, `/index.html`, `/health`
`{"ok":true}`, `manifest.webmanifest`, `sw.js` all 200 and the Socket.IO polling handshake
5/5 with `upgrades:["websocket"]` — at ~53 MB RSS idle. Host port 3000 was busy with another
project, so the check ran through a scratch compose override mapping `3010:3000`; the
committed compose file is unchanged. `DEPLOYMENT.md` Option B loses its "unverified" note.
Found while at it: the image is **785 MB** — a single-stage build keeps the
`npm ci --include=dev` layer (451 MB) and `npm prune` cannot shrink a layer already written,
so the Dockerfile's "prune to slim the image" comment describes an intent, not an effect.
**Owner decisions taken (2026-09-14, recorded as D-5 in `requirements.md` §2, with notes on
FM-NFR-3 and design §1):** no paid Render plan; production becomes the Docker image on an
**Oracle Cloud Always-Free VM behind Caddy**, at
`https://www.staging-oursharedcode.com/funny37-game` — a **sub-path**, chosen over
subdomains with the trade-off stated (needs a base-path leg; same-origin storage shared with
the future `/funny1-game` sibling). Also: the maskable-icon clip risk is judged on the real
Android install, not padded pre-emptively; the stale local `.env` stays until generation is
tested locally; the three Gate 7 device legs plus T-8.2 run as **one scripted phone session**
after the checklist doc exists. The four "before Step 13" prerequisites were then done
operation by operation with the owner confirming each: Oracle Free Tier account (tenancy
`markvmindlin`, home region Sydney) → API key on this PC (the OCI *CLI* would not install —
Windows long-path limit — so the `oci` Python SDK drives everything) → network (`funny-vcn`,
public subnet, IGW, security list: 22 from the operator IP only, 80/443 open) → VM `funny-vm`.
**Sydney had no free Arm capacity** (six "Out of host capacity" in a row), so the fallback
free AMD shape `VM.Standard.E2.1.Micro` (1 GB) is what runs, with a 2 GB swap file, Ubuntu
24.04, Docker 29.8 + Compose 5.5 from cloud-init, iptables opened for 80/443 (Oracle's image
rejects all but 22), and a **reserved** public IP **152.69.166.212** so the address survives a
later swap to Arm. Measured idle: 495 MB free; the game container needs ~53 MB, so images are
built here and streamed over SSH rather than built on the VM. The two provisioning scripts
are committed as `deploy/oci/network.py` and `deploy/oci/vm.py` (idempotent; ids live in
`~/.oci/funny-infra.json`, outside the repo); `deploy/` is excluded from the image context.
The owner registered **`staging-oursharedcode.com`**; its nameservers are already Cloudflare's.
**Owed:** the D-5 legs of T-8.1 — configurable `BASE_PATH` (client + server + Dockerfile
build-arg), Caddy as a container in the compose file, Cloudflare DNS records (via API once
the owner drops a DNS-edit token on this PC), the deploy itself, multi-stage Dockerfile,
DEPLOYMENT.md/README rewrite, and a re-run of Gate 7's Installability leg on the new origin.
An Arm retry (`deploy/oci/vm.py` after terminating the Micro) is worth a try at each session
start. README's Sponsors link and deploy-button URL are still unconfirmable (repo private).
*Full suite: typecheck, lint, `prettier --check` clean; 619/619 tests (client 188, server 310,
shared 82, cloudflare 39), run outside the sandbox. `npm audit` first reported 5 advisories
published since the last session (fastify ×2 incl. an X-Forwarded-* hop-count spoof we are
not exposed to — `clientIp()` reads the header itself, `trustProxy` is unused — fast-uri,
js-yaml, @vitest/mocker); all fixed inside the declared ranges, lockfile only: fastify
5.11.3 → 5.12.4, fast-uri 3.1.7/4.1.4, js-yaml 4.3.2, vitest 4.1.11. `npm audit fix` and
`npm update vitest` both crash npm 10.9.3's arborist (`edgesOut` of null in `#loadPeerSet`),
so vitest moved via `npx npm@11 update`. Gates re-run green on the bumped tree; 0
vulnerabilities. The compose image above was built before the bump — Dockerfile unchanged,
and the deploy step rebuilds anyway. No TypeScript touched.*

---

~~**RESUME HERE (2026-09-15).** Production target is now the owner's own VM (D-5), not Render:
Oracle Always-Free `funny-vm` in Sydney at **152.69.166.212** (1 GB AMD; Arm was out of
capacity), Docker + Compose installed, ports 22/80/443 open, domain
`staging-oursharedcode.com` registered with DNS on Cloudflare. Render
(`https://funny-multi.onrender.com/`) still serves as the interim URL and stays the free
one-click alternative. Worker unchanged at `https://funny-multi-image.oursharedcode.workers.dev`.~~

~~Next: **Step 12 — T-8.1 base path.** One `BASE_PATH` (default `/`, Render unchanged): client
Vite `base`, manifest `start_url`/`scope`, Socket.IO client `path`, workbox denylist regexes;
server static prefix, `/health`, Socket.IO server path; Dockerfile build-arg + compose. Before
writing it, one grep for `base:` in SRC's `client/vite.config.ts` (T-8.1 cites SRC) in case
SRC already solved it. Verify by building with `/funny37-game/`, running the container, curl +
handshake under the prefix, and DevTools Installability on `localhost` (secure-context
exception). Fold the multi-stage Dockerfile in here or in Step 13.
Then **Step 13 — T-8.1 deploy**: Caddy container in the compose file (auto-HTTPS, websocket
upgrade, `TRUSTED_PROXY_HOPS=1` stays right for one proxy), DNS `A`/`www` records via the
Cloudflare API (owner supplies a DNS-edit token as a file on this PC, never in chat), build
here → `docker save | ssh … docker load` → `compose up` on the VM, DEPLOYMENT.md/README
rewrite, Installability leg re-run on the new origin. Then **Step 14**: `docs/ACCEPTANCE.md`
(SRC §19 + Gate 7 legs) for the owner's single scripted phone session (T-8.2 + Gate 7).~~

~~Owner-side, still open: nothing before Step 13 except the Cloudflare DNS token when asked.
`README`'s Sponsors link and Render deploy-button URL remain unconfirmable while the repo is
private.~~ *(carried — see Step 12 below.)*

## Step 12 — T-8.1: BASE_PATH — the app under a URL sub-path; two-stage Dockerfile (2026-09-15)

**Shipped:** The D-5 sub-path leg. One normaliser, `normalizeBasePath` in `@funny/shared`
(any of `funny37-game`, `/funny37-game`, `/funny37-game/` → `/funny37-game/`; unset → `/`;
4 tests), is the single source for every path-shaped value on both sides. Client:
`vite.config.ts` reads `BASE_PATH` from the build environment into Vite `base`, the manifest's
`start_url`/`scope` and the workbox denylist (the base escaped as a literal); manifest icons
became relative (`icon-192.png`) so they resolve under whatever base the manifest is served
from. A new `src/basePath.ts` (`baseUrl()`, `withBase()`, `homeUrl()`, read from
`import.meta.env.BASE_URL` at call time so `vi.stubEnv` can test the sub-path shape) replaces
every hand-written root-absolute URL: the Socket.IO client `path`, the flag images, the
LogoStamp and recordWobble `deployer-logo.png`, the `?room=` join link in LobbyScreen and the
Home QR code, and the "new room" reload in App. Server: `buildServer` takes a `basePath`
option (default from the env) and mounts the static bundle (`prefix`), `${base}health` and
Socket.IO (`path: ${base}socket.io`) under it; three tests pin the positive and negative
cases — under a sub-path the root `/health` and `/socket.io` no longer answer, because a
server that still did would mask a client built with the wrong base until the first real
deploy. SRC never served under a sub-path (one grep of its `vite.config.ts` for `base`, as
T-8.1 allows), so nothing was copied. Dockerfile rewritten as two stages — the Step 11 finding
— with `BASE_PATH` as an `ARG` in both (the client bakes it in at build, the server reads it
at run); the runtime stage installs only the server workspace's production dependencies
(`npm ci --omit=dev --workspace apps/funny-multi-server`) and copies the three `dist/` trees:
**251 MB, from 785 MB**. `docker-compose.yml` feeds one `${BASE_PATH:-/}` from `.env` to both
the build arg and the container environment; `.env.example` and DEPLOYMENT.md Option B
explain it. Verified in the container built with `/funny37-game`: `/funny37-game/` +
`index.html` + `health` (JSON) + `manifest.webmanifest` + `sw.js` + icons + flags + logo all
200; manifest `start_url`/`scope` `/funny37-game/`; `index.html` asset hrefs rewritten by
Vite; `registerSW.js` registers `/funny37-game/sw.js` with scope `/funny37-game/`; the bundle
carries the base in its Socket.IO `path` and the socket handshake is 5/5 under the prefix; root
`/health` and `/socket.io` fall through to the SPA shell — ~49 MB RSS. The default build is
unchanged, and Render (native Node build, no Dockerfile, no `BASE_PATH`) stays at `/`.
Also this session, before the code: **Cloudflare DNS** — the owner created a zone-scoped
DNS-edit token as a file on this PC (never in chat); the token verified active, and `A`
records for `staging-oursharedcode.com` and `www` now point at 152.69.166.212, DNS-only (grey
cloud) so Caddy can hold the certificate and WebSockets go straight to the VM. Resolving
worldwide within a minute.
**Owed:** the Installability re-check on `localhost:3010/funny37-game/` was not run — no
browser automation here; it happens on the real origin in Step 13 as planned. Two flakes
seen, neither from this step: Git Bash rewrote `BASE_PATH=/funny37-game` into
`C:/Program Files/Git/funny37-game` when passed as a shell env var to `docker compose` (MSYS
path conversion — use `.env` or `MSYS_NO_PATHCONV=1`), and the client's `RoundScreen` "sizes
visual slots" test twice exceeded its 5 s budget under load (1.9–6.0 s across five samples,
identical on the committed tree) — passes on re-run, left as is. The workbox precache still
lists `icon.svg` via the `**/*.svg` glob although nothing references it (2 KB, harmless).
*Full suite: typecheck, lint, `prettier --check` clean; 628/628 tests (client 190, server 313,
shared 86, cloudflare 39), run outside the sandbox; `npm audit` 0 vulnerabilities.*

---

~~**RESUME HERE (2026-09-15).** The app now runs under `/funny37-game/` (Step 12) and the VM,
DNS and reserved IP are ready (Steps 11–12): Oracle Always-Free `funny-vm`, Sydney,
**152.69.166.212** (1 GB AMD, Docker + Compose, 22/80/443 open), `staging-oursharedcode.com`
and `www` → that IP, DNS-only on Cloudflare. Render (`https://funny-multi.onrender.com/`) is
still the interim URL. Worker unchanged.~~

~~Next: **Step 13 — T-8.1 deploy.** (1) Caddy as a second service in `docker-compose.yml`
(`caddy:2`, ports 80/443, a `Caddyfile` routing `www.staging-oursharedcode.com/funny37-game*`
→ `funny-multi:3000` with the apex redirecting to `www`; websockets pass through by default;
volumes for `/data` so the certificate survives restarts). (2) Ship: build here with
`BASE_PATH=/funny37-game` in the VM's `.env` (Compose interpolates it — do not pass it as a
Git Bash env var), `docker save funny-multi | ssh ubuntu@152.69.166.212 docker load`, copy
`docker-compose.yml`, `Caddyfile` and a `.env` (Worker URL + the rotated secret, `BASE_PATH`,
`TRUSTED_PROXY_HOPS=1` — Caddy is the one proxy), `docker compose up -d`. (3) Verify on the
real origin: `/funny37-game/health`, handshake, DevTools Installability, a two-tab game.
(4) DEPLOYMENT.md/README rewrite (Option B becomes primary; Render stays the one-click
alternative). Then **Step 14**: `docs/ACCEPTANCE.md` (SRC §19 + Gate 7 legs) for the owner's
single scripted phone session.~~

~~Owner-side: nothing until the phone session. Consider terminating the Micro and re-running
`deploy/oci/vm.py` at a session start to retry Arm — the reserved IP moves with it.~~ *(carried — see Step 13 below.)*

## Step 13 — T-8.1: production deployed — Caddy profile, ship script, VM live (2026-09-15)

**Shipped:** **https://www.staging-oursharedcode.com/funny37-game/** is live on the Oracle VM.
`docker-compose.yml` gained a `caddy` profile — `caddy:2` on 80/443 with `deploy/caddy/Caddyfile`
(env-driven `SITE_HOST`/`SITE_APEX`/`BASE_PATH`; apex → `www` redirect; `/funny37-game` →
`/funny37-game/` so the SW scope and the join link agree; `BASE_PATH/*` reverse-proxied to
`funny-multi:3000` with the path untouched; 404 for anything else on the name; HTTP/3
disabled because the VM's cloud firewall leaves UDP 443 closed and advertising it would only
make browsers probe and fall back) validated with `caddy validate`/`fmt`. The profile is
opt-in and its variables are plain `${…:-}` — Compose interpolates the whole file before it
applies profiles, so the `:?` required form would have broken the profile-less
`docker compose up`. `deploy/ship.sh` is the deploy: reads `BASE_PATH` from the host's `.env`
(so the client is built with the value the server runs under), builds the image tagged with
the commit, `docker save | gzip | ssh … docker load` (~80 MB — no build on the 1 GB VM, no
registry), copies the compose file and Caddyfile next to `.env`, `compose --profile caddy up
-d --no-build`, and polls `https://SITE_HOST/BASE_PATH/health`; `MSYS_NO_PATHCONV=1` inside
it because Git Bash rewrites `/funny37-game` into a Windows path. The VM's `.env` was written
in a remote shell from a secret file copied by `scp` (Worker URL, rotated secret,
`BASE_PATH=/funny37-game`, `SITE_HOST`, `SITE_APEX`, `TRUSTED_PROXY_HOPS=1`), mode 600.
**Verified on the real origin:** Let's Encrypt certificates for both names obtained on first
boot (Caddy log), `/funny37-game/` + `health` + `manifest.webmanifest` + `sw.js` + icons +
flags all 200 over HTTPS, `http://` → 308 → `https://`, apex → 301 → `www`, no-slash → 301 →
slash, `/` → 404, manifest `start_url`/`scope` `/funny37-game/`, Socket.IO polling handshake
5/5 through Caddy, and a **scripted 3-player game** from this PC (socket.io-client, websocket
transport, TLS): connect 146 ms, `room:create` → two `room:join`s → `game:start` →
`round:start` in 893 ms; `stats:get` answers. The VM's own `.env` secret gets 200 from the
Worker's `/stats`. Footprint: app ~50 MB, Caddy ~19 MB, 456 MB host free. DEPLOYMENT.md
rewritten — self-host with Docker + Caddy is Option A (what production runs, with the `.env`
recipe and `ship.sh`), Render is Option B with its hibernation caveat and D-5 pointer, the
`TRUSTED_PROXY_HOPS` section covers Caddy; README opens with the URL and puts self-hosting
before the Render button; `.env.example` documents `SITE_HOST`/`SITE_APEX`.
**A mistake, owned:** `CLOUDFLARE_WORKER_SECRET` was rotated a second time on a false
diagnosis. The agent's check of the owner's pasted values used Python `urllib`, whose default
`Python-urllib/3.10` user agent Cloudflare answers with 403 regardless of the secret — so two
correct pastes (the current value, then Render's copy) read as wrong, and the rotation was
done before curl showed the check itself was broken (curl 200, same secret with the
Python UA 403). The rotation is harmless — the Worker, its `/stats` and the VM all agree on
the new value — but Render's dashboard still holds the previous one, so the interim Render
site cannot generate until the owner pastes the new value there (a one-line owner operation,
queued). Lesson recorded in memory: verify Cloudflare-fronted endpoints with curl, never a
bare `urllib`.
**Owed:** Gate 7's Installability leg on the new origin — needs Chrome DevTools, owner's
browser (queued as the next owner operation); the Render secret paste (above). Both close
T-8.1; the device legs (iPhone/Android install, jank) stay with Gate 7 for the phone session.
**Same-day follow-up — Render service deleted (owner decision 2026-09-15).** Handed the
paste operation, the owner asked why Render was still needed. It wasn't: since D-5 the
service was a second, stale copy of the game at a URL nobody is sent, rebuilding on every
push to `main` and unable to generate cartoons. Options weighed — delete, keep-and-paste,
suspend; deleted (owner, dashboard; the Render API would first have needed a key). The paste
is void. `render.yaml` and README's deploy button stay: they are Option B, the one-click path
a stranger can take, and Gate 8 still judges that path. One production now.
**Installability re-run, same day:** the owner opened the production URL in desktop Chrome —
DevTools Application → Manifest shows only the two optional "richer PWA install UI"
screenshot notices, and the omnibox offers install; the sub-path scope is accepted. Gate 7's
Installability leg is signed off on the D-5 origin and **T-8.1 is closed**. Left for the
phone session: iPhone install, Android install (maskable clip check), jank.
The smoke game left two rooms from the two failed attempts (a 2-letter nickname the server
rightly rejected) to expire by grace window — harmless, in-memory. `caddy fmt --diff` still
reports one blank line it would drop; cosmetic.
*Full suite: typecheck, lint, `prettier --check` clean; 628/628 tests, run outside the
sandbox; `npm audit` 0 vulnerabilities. One test-only TypeScript change: the client's
`RoundScreen` "sizes visual slots" case, which renders all ten rounds through jsdom and
measured 1.9–6.0 s across the day's runs, failed its default 5 s budget in three of six
full-suite runs (Step 12 saw it first); its budget is now 20 s with the measurement in a
comment. Otherwise compose, Caddyfile, ship script, docs, steering.*

---

~~**RESUME HERE (2026-09-15).** Production is **https://www.staging-oursharedcode.com/funny37-game/**
(Oracle Always-Free VM 152.69.166.212, Caddy + the two-stage image, `deploy/ship.sh` to
redeploy). The Render service is deleted (owner decision 2026-09-15) — `render.yaml` stays
only as the one-click Option B for strangers; the rotated `WORKER_SECRET` lives in
this PC (location in the agent's memory), the Worker and the VM's `.env`.

T-8.1 is closed (Installability re-run passed on the new origin, 2026-09-15). No owner
operation is pending.

Next agent step: **Step 14 — `docs/ACCEPTANCE.md`**: SRC spec §19 (`FUNNY_STORIES_SPEC_v4.md`
line 1315; T-8.2 cites SRC) adapted to combobox answers + URL images, prefixed with Gate 7's
three device legs (iPhone install, Android install incl. the maskable-icon clip check, jank),
with a results template — the script for the owner's single phone session (T-8.2 + Gate 7),
run on the production URL. Then Gate 8 ("a stranger can self-deploy from README alone") can be
judged against the rewritten DEPLOYMENT.md.~~ *Carried — superseded by the Step 14 note below.*

---

## Step 14 — T-8.2: `docs/ACCEPTANCE.md` written (2026-09-15)

**Shipped:** the acceptance script for the owner's device session, adapted from SRC spec §19
(`FUNNY_STORIES_SPEC_v4.md` line 1315) per the 2026-09-14 owner decision to author the checklist
first. Part A: Gate 7's three device legs (iPhone install, Android install, maskable-icon clip
check, jank), A1 pre-marked *deferred* since this session's device roster (owner decision
2026-09-15: two desktop Chrome tabs + one Android phone, no iPhone) has nothing to run it on.
Part B: SRC's 13 items reworked to 17 for this game's shape — combobox tap-pick and
type-to-filter replace free-text, `/i/<hash>` URL images replace base64, the automatic-reveal
flow replaces the "Generate Picture" button, the profanity item is dropped (no free-text
answers, nothing to filter) — plus T-8.2's three named extras: disconnect-mid-game → bot,
reconnect-within-window, and a same-picks cache-hit replay that checks the Worker `/stats`
counter is unchanged. RU room and an added Hebrew RTL sanity item close out Part B. Part C: the
two server-side flips (daily cap, dead Worker) the agent runs live on the VM's `.env` during the
session — each a restart, so each starts its flow in a fresh room — plus a restore-and-verify
step. A results table with device/tester fields and a per-item pass/fail/deferred column, and
sign-off rules distinguishing T-8.2 (every B/C row passes) from Gate 7 (A2–A4 pass, A1 deferred
until an iPhone is available) from Gate 8 (needs this plus the README self-deploy judgement).
`steering/tasks.md` T-8.2 carries a note pointing at this file and the device-roster decision.

**Owed:** T-8.2 itself — the doc is the script, not the run. The owner's device session (Part A,
B, C) is still to happen; T-8.2 stays unticked and Gate 7/Gate 8 stay open until it does. The
iPhone leg (A1) will need a separate pass whenever a phone is available — it will not close in
the desktops+Android session. Gate 8's README self-deploy judgement follows once T-8.2 passes.

*Full suite: typecheck, lint, `prettier --check` clean; 628/628 tests, run outside the sandbox
(one transient client-suite failure on the first run — `AUTHORED_LANGUAGES` picker assertion —
reproduced clean, 190/190, on an isolated rerun; flake, not a regression, and unrelated to this
docs-only session); `npm audit` 0 vulnerabilities. Only `docs/ACCEPTANCE.md` (new) and
`steering/tasks.md` (a note under T-8.2) changed.*

---

Next agent step: **the device session** (T-8.2 + Gate 7's device legs) per `docs/ACCEPTANCE.md`,
run live with the owner. *Carried — superseded by the Step 15 note below.*

---

## Step 15 — T-8.2 device session run; T-7.1/T-7.3 device legs; icon fix (2026-09-16)

**Shipped:** the acceptance device session ran end to end — two desktop Chrome tabs (A, B) and
one Android phone (C), the owner playing all three seats, the agent driving Part C's server-side
flips over SSH. Full results in `docs/ACCEPTANCE.md`.

**Part A (Gate 7 legs):** A2 (Android install) pass — real Play Store friction surfaced though:
Google Play Protect blocks the install as "Unsafe app blocked — built for an older version of
Android" until the user taps "Install anyway"; logged as **B-8**, not investigated further this
session. A3 (maskable-icon clip check) failed on first look — the mascot's ears/hair sat right at
the safe-zone edge, and the owner asked for more headroom mid-session. Fixed live: a dedicated
`icon-512-maskable.png` (the art shrunk to 80%, padded with its own background pink sampled from
the source corner rather than the manifest's cream, so the shrink reads as headroom instead of a
mismatched box) now backs the manifest's `maskable` icon entry; `icon-512.png` stays full-bleed
for the `any` entry. Built and deployed mid-session (`deploy/ship.sh`), re-verified on the phone
— pass. A4 (jank check, folded into the Part B playthrough): no stutter noticed on the timer bar,
submit-confirm mascot, or reveal flourish — eye check only, not instrumented. T-7.1's Android leg
and T-7.3 both close on this; T-7.1's iPhone leg (A1) stays open, still needing a borrowed phone.

**Part B (17-item playthrough):** 14 of 17 pass (B1–B11, B13, B14, B17). Three skipped by owner
decision (session time): B12 (cache-hit replay + live `/stats` check — the "cache hit costs no
slot" path is unit-tested server-side already), B15 (reconnect-within-window), B16 (Russian
room). B4's type-to-filter sub-check was waived, tap-pick and the disabled-Submit state both
confirmed. Owner decision: sign off T-8.2 on this basis rather than hold it open for the three
skips — see `steering/tasks.md`.

**Part C (server-side flips):** all three pass. C1 (daily cap =1): exactly one cartoon generated,
the other two saw the cap message with no Try again and a blank-free gallery state; the lobby
showed the unavailable notice for new rooms. C2 (dead Worker, wrong secret): every player saw
"Generation failed. Try again." with the error mascot, Try again failed gracefully a second time,
Continue still reached the gallery. C3 (restore): production is back to its shipped
configuration; a fresh room generated normally.

**Harness limits hit and worked around:** the auto-mode classifier refuses any Bash write to a
`*_SECRET=` line (even to a deliberately-wrong test value) and any read of `.env` content — both
by design. C2's and C3's secret edits were done by the owner directly on the VM instead (one
command per message). Separately, this PC's copy of the secret (needed to restore C3) had never
been copied to the VM — only this PC held it — so the owner `scp`'d it across first. Both lessons
are now in memory (`mark-operation-style`, `funnyone-hosting-oracle`) for next time.

**Owed:** Gate 7 — only A1 (iPhone install) remains, needs a borrowed phone. Gate 8 — needs the
README self-deploy judgement, next up now that T-8.2 has passed. **B-8** (Play Protect warning)
is a new backlog item, not investigated. B12/B15/B16 stay unrun; re-run only if the owner decides
the skip wasn't acceptable in hindsight.

*Full suite: typecheck, lint, `prettier --check` clean; 628/628 tests, run outside the sandbox;
`npm audit` 0 vulnerabilities. Changed: `apps/funny-multi-client/vite.config.ts`,
`apps/funny-multi-client/public/icon-512-maskable.png` (new), `docs/ACCEPTANCE.md` (results
filled in), `steering/tasks.md` (T-7.1/T-7.3/T-8.2/Gate 7/Gate 8 updated, B-8 added),
`steering/tasks-done.md` (T-7.3, T-8.2 moved in).*

---

~~**RESUME HERE (2026-09-16).** Production is **https://www.staging-oursharedcode.com/funny37-game/**,
now running the icon fix from this session (redeployed mid-session, commit pending). T-8.1 and
T-8.2 are closed; T-7.3 is closed. Gate 7 has only A1 (iPhone) left; Gate 8 has only the README
self-deploy judgement left.

**Next agent step: Gate 8's README self-deploy judgement** — read `DEPLOYMENT.md` as a stranger
would and judge whether it's enough to self-host without asking the owner anything. No device or
owner-secret access needed; this is an agent-only read-and-judge step.

Still open elsewhere: T-7.1's iPhone install leg (A1) needs a borrowed phone — folds into a future
short session, not blocking Gate 8; **B-8** (Google Play Protect "Unsafe app" warning on Android
install) needs investigation, not urgent; README's Sponsors link and Render deploy-button URL
(repo private, check as part of the Gate 8 judgement); an Arm retry for the VM
(`deploy/oci/vm.py` after terminating the Micro) at any session start, still not attempted.~~ *Carried — superseded by the Step 16 note below.*

---

## Step 16 — Gate 8 self-deploy judgement; Render dropped; FUNDING.yml (2026-09-16)

**Task:** Gate 8's last leg — read `DEPLOYMENT.md` and README's deploy section as a stranger
with a Cloudflare account, a Linux box with Docker and a domain, and judge whether they could
self-host without asking the owner anything. Agent-only; no device or secret access.

**Verdict: pass with fixes — three gaps would have stopped a stranger; all fixed here.**

1. *Host-side `.env` had no creation step.* The old text said `mkdir -p ~/funny` then listed
   the variables in a comment, never saying how the file gets onto a host that has no
   checkout — and `deploy/ship.sh` exits immediately if `SITE_HOST` isn't already in the
   remote `.env`. Now §2a is an explicit `ssh … cat > .env <<'ENV' … ENV; chmod 600` block with
   the six production variables, and §2b runs `ship.sh` after it.
2. *No prerequisites list.* Added "What you need": Cloudflare account (with the note that R2
   needs a payment method on file even at $0), a Docker host on 80/443, DNS `A` records for
   both names before first boot, and what the deploying PC needs (Node 20, git, Docker,
   ssh/scp, curl; Git Bash on Windows). The Worker section now starts with `git clone` and
   notes that `npx wrangler` fetches wrangler on first use (`cloudflare/package.json` doesn't
   depend on it).
3. *Render "Option B" pointed at a service that no longer exists* (deleted in T-8.1) with a
   deploy button to a private repo. Owner decision this session: **drop Render entirely** —
   no free platform keeps a party's sockets alive, and no paid hosting is on offer.
   `render.yaml` deleted; README's button and bullet gone (replaced by a three-line summary of
   the self-host path and a sentence on *why* there is no one-click option); the Render
   mentions in `.env.example`, `docker-compose.yml`, `cloudflare/wrangler.toml` and the
   trusted-proxy section rewritten around Caddy. D-5 and FM-NFR-3 carry a dated amendment.

Smaller fixes on the same pass: `.env.example` still said "see docs/DEPLOYMENT.md … until that
doc is written at T-8.3"; the `/stats` smoke check needed the `X-Secret` header (the Worker
403s without it — the first draft of the doc got this wrong and was corrected against
`worker.js`); the closing "After both are deployed" section was an internal T-8.2/Gate 7
to-do list and is now a five-step stranger's smoke test (`/health` → install offer → play a
round → replay is instant and `/stats` unchanged → where the logs are). A "your own TLS
proxy" variant is spelled out, since `ship.sh` always uses the Caddy profile.

**Owner decisions (2026-09-16):** repo stays private for now, docs judged as if public —
**making the repo public is a launch prerequisite** (the `git clone` line and the AGPL
source-availability paragraph both assume it). Render dropped (above). GitHub Sponsors:
the source project's `.github/FUNDING.yml` pattern copied — `github: oursharedcode` — so the
README's Sponsors link is backed by the repo's Sponsor button.

**Not touched:** code comments that still cite Render as the example single-proxy platform
(`apps/funny-multi-server/src/{env,index,rateLimit,stats}.ts`, `packages/shared/src/basePath.ts`,
`apps/funny-multi-client/vite.config.ts`, `steering/design.md` §1/§7). They are historical
and invisible to a self-hoster; a cosmetic sweep can ride along with the next code change to
those files. **Gate 8 is marked PASSED** in `steering/tasks.md`; Phase 8 is complete apart from
Gate 7's iPhone leg, which is not a Phase 8 item.

*Full suite: typecheck, lint, `prettier --check` clean; 628/628 tests, run outside the sandbox;
`npm audit` 0 vulnerabilities. Changed: `DEPLOYMENT.md` (rewritten), `README.md`,
`.env.example`, `docker-compose.yml`, `cloudflare/wrangler.toml`, `render.yaml` (deleted),
`.github/FUNDING.yml` (new), `steering/requirements.md` (D-5, FM-NFR-3 amended),
`steering/tasks.md` (Gate 8 passed).*

---

~~**RESUME HERE (2026-09-16, after Step 16).** Production is
**https://www.staging-oursharedcode.com/funny37-game/**. Phases 0–8 are done: Gate 8 passed
this session (self-deploy judgement; Render dropped; FUNDING.yml added). Nothing in this step
needs deploying — docs and steering only.

**Next agent step: open Phase 9 (Premium, D-4) with T-9.1.** T-9.1 is business setup on Polar
(product + two SKUs, license keys on), not code — it needs the owner at the Polar dashboard,
so the /morning proposal should be: confirm T-9.1 is the owner's to do, and in the same session
start **T-9.2** (Worker `POST /entitlement`: Polar license validation → 24 h HMAC JWT), which
is agent code with negative-case tests and only needs a Polar sandbox token at the very end.
Grep `steering/requirements.md` for FM-TIER-2/3 and read `steering/design.md` §10 (premium
entitlement) before planning.

Still open elsewhere, none blocking Phase 9: **making the repo public** before any launch
announcement (owner action, Gate 8 residual); T-7.1's iPhone install leg (A1, needs a borrowed
phone — closes Gate 7); **B-8** (Play Protect "Unsafe app" warning on Android install); the Arm
retry for the VM (`deploy/oci/vm.py` after terminating the Micro), still not attempted; a
cosmetic sweep of "Render" in code comments (list in Step 16).~~ **Superseded same day, before
any of it was started** — see Step 17.

## Step 17 (task: commit D-6/D-7 steering rewrite) — 2026-09-20

**Owed:** Step 16 ended with the Premium plan (D-4, Polar) intact and a RESUME note pointing at
it. Later the same day the owner made two new scope decisions — **D-6** (no premium tier, no
card merchant of record; support becomes voluntary gifts over PayID/Osko, GitHub Sponsors
one-time tiers and Bitcoin Lightning, each deployer-configured) and **D-7** (pre-generate all
10⁴ visual-slot combinations into R2 once, ≈ $10, so per-player generation is never gated by
the Workers AI daily budget) — reasoned in `local_docs/gift-payments-no-chargeback-research.md`.
`steering/requirements.md`, `steering/design.md` §10 (renamed "Commercial: pre-generated
library and support rails"), and `steering/tasks.md` Phase 9 were rewritten to match (DD-10
retired, DD-11/DD-12 added; T-9.1–T-9.5 replaced; Gate 9 redefined; B-9/B-10 backlog added).
`.env.example`, `.github/FUNDING.yml`, `DEPLOYMENT.md` and `README.md` were updated for the new
env vars and dropped Polar mentions. **None of this was committed** — the session that wrote it
ended without a commit, leaving the RESUME note above stale and pointing at a plan the owner had
already replaced.

**Shipped this step:** committed the pending rewrite as-is (docs/steering only, no code changed,
so typecheck/lint/tests are unaffected by this step and were not re-run). `local_docs/` added to
version control — the fee-structure research is the cited justification for a binding decision
(D-6) and has nothing sensitive in it.

**Verified before committing (Sonnet 5, this session):** the image-prompt `SKELETON` that D-7's
pre-generation batch depends on was tuned against real Flux output and **locked 2026-08-14**
(T-4.2) — a later wording edit cannot orphan the batch. Two inaccuracies in the still-uncommitted
plan text, left as-is pending owner/agent follow-up: (1) design §10.1 places the new
`pregenerate.mjs` under `cloudflare/`, but `buildPrompt` and the existing mixed-radix pool
enumeration (`apps/funny-multi-server/scripts/samplePrompts.mjs`, `--curl` mode) both live in
the server workspace — the pre-generator should be a sibling of that script, not new code in
`cloudflare/`. (2) design §10.2 / T-9.3 describe the four new `DEPLOYER_*` support vars landing
on "the same config endpoint that already carries `donateUrl`" — no such endpoint exists yet;
`donateUrl` today ships inside the `lobby:update` **socket** broadcast
(`apps/funny-multi-server/src/index.ts:192`), re-sent on every join/leave. T-9.3 will need to
either add a `GET config` REST route (recommended — five static strings do not belong on a
per-join broadcast) or extend the existing payload; owner has not yet chosen.

**RESUME HERE (2026-09-20, after Step 17).** Production is unchanged:
**https://www.staging-oursharedcode.com/funny37-game/**. Phases 0–8 done. Phase 9 is now
"Commercial: pre-generated library + support rails" (D-6/D-7), not Premium — Polar/JWT/
entitlement code was never started and the design section for it no longer exists.

**Next agent step: T-9.3** (server support-rail env vars → a config surface the client can read;
resolve the endpoint-vs-broadcast question above first) is the largest piece of Phase 9 that
needs no owner action and no spend. **T-9.1** (owner: register PayID + note the bank's exact
display name, pick a Lightning wallet, add one-time Sponsors tiers, enable the paid Workers AI
plan) and **T-9.2** (pregenerate script + the real batch run, needs T-9.1's Workers AI plan)
are the owner-gated and spend-gated pieces — sequence them whenever the owner is free, one small
step at a time per their usual cadence.

~~Also mid-session 2026-09-20, the owner opened two large new fronts beyond Phase 9: a
single-device "Funny One" party game (anticipated by D-5's `/funny1-game` sub-path but not yet
scoped anywhere in `steering/`) and Android/iPhone store apps published under an Australian ABN
(AND37/IOS37, `steering/design.md` §"store apps", specified but explicitly deferred to
post-v1 by D-3). Both need their own planning pass before code — see whichever session picks
this up next for how far that planning got.

Still open, none blocking Phase 9: making the repo public before any launch announcement; T-7.1's
iPhone install leg (closes Gate 7); B-8 (Play Protect warning on Android install); the Arm VM
retry; a cosmetic "Render" sweep in code comments; a stray comment in
`apps/funny-multi-server/src/prompt.ts:72` still calling T-4.2 outstanding when it is done.~~
**Superseded same day — see Step 18.**

## Step 18 (task: plan Funny One + store apps) — 2026-09-20

**Owed:** Step 17's RESUME note said Funny One and the store apps "need their own planning pass
before code" without saying what that pass would find. This step is that pass — docs only, no
application code. Owner explicitly directed **Phase 9 paused** for now to make room for it.

**Critical finding, before any of the rest of this step matters:** the task brief this session
started from assumed Funny One would reuse Funny Multi's AI-cartoon pipeline. It doesn't match
the only spec that ever existed for this product — `docs/archive/Initial_Requirements.md`
(**ONE-13/14/17/19**): Funny One was invented specifically to be the fully **offline**, zero-
network, zero-server sibling (the multi-device game can never be offline because its room state
is server-held; Funny One exists to close that gap), assembling scenes on-device from a small
layered art rig rather than calling out to Workers AI. Nothing in `steering/requirements.md`
overrides that — D-1 only reserves the `apps/funny-one` workspace name. **Owner decided
(D-8, recorded in the new `steering/funny-one-requirements.md`): the offline on-device rig,
matching the original archived intent, not the AI pipeline — plus per-question round-robin
turn-passing** (closer to Funny Multi's rhythm than the archive's per-player-block default).

**Shipped:** three new sibling steering documents, kept out of `steering/requirements.md`/
`design.md`/`tasks.md` because D-1 scopes those to Funny Multi only: `steering/
funny-one-requirements.md` (FO-\* ids, D-8, open questions OQ-3/OQ-4 flagged for later phases),
`steering/funny-one-design.md` (no-server architecture, the reuse map against
`funny-multi-client`, the one genuinely new system — the rig compositor), `steering/
funny-one-tasks.md` (Phase FO-0–FO-7 + a Phase S for store apps, sized S/M/L, FO-0 marked closed
today). `steering/tasks.md` B-1/B-2 (AND37/IOS37) annotated "pulled forward 2026-09-20" per the
owner's direction to plan store apps for both products now rather than post-v1; its header notes
Phase 9's pause and points at the new documents.

**Also determined (store apps, both products):** Apple Developer Program enrollment as an
Organization needs a **D-U-N-S number** first, which can take 1–2 weeks to register if the ABN
entity doesn't already have one — this is the long-pole step and was started as the very next
owner action regardless of anything else in this step. Google Play Console (Organization,
$25 one-time, ABN business verification) runs in parallel and is usually faster. Funny One's
store shells, once it exists, are in a *stronger* App Store 4.2 position than Funny Multi's
(a self-contained offline game, not a wrapped website) and can realistically target Google Play
Families/"Everyone" — the opposite of Funny Multi's 12+, never-Families positioning (FM-ID-2) —
*because* D-8 chose the offline path; that positioning would not hold if a future change added
any network call.

**Not done this step:** no code, no `apps/funny-one-client` scaffold yet (T-FO-1.1, next once the
owner is ready), no developer-account signup completed (owner action, in progress outside this
session). Full six-gate suite not re-run — no application code changed, only new/edited
Markdown, prettier-checked.

~~**RESUME HERE (2026-09-20, after Step 18).** Phase 9 (commercial rails, D-6/D-7) is paused, not
abandoned — T-9.3 (server support-rail config, no owner/spend dependency) is still the easiest
re-entry point whenever the owner wants Phase 9 moving again. The two new fronts each have a
concrete next step: **T-FO-1.1** (Funny One: scaffold `apps/funny-one-client`, no art needed yet
— can start any time) and the Apple/Google developer-account enrollment sequence in
`steering/funny-one-tasks.md` Phase S (owner action, D-U-N-S lookup first). Rig art (T-FO-4.1) is
the single largest unknown in the Funny One plan — content authoring, not engineering, and
genuinely unscoped until real art exists.

Still open, none blocking: making the repo public before any launch announcement; T-7.1's iPhone
install leg (closes Gate 7); B-8 (Play Protect warning on Android install); the Arm VM retry; a
cosmetic "Render" sweep in code comments; the stray T-4.2 comment in
`apps/funny-multi-server/src/prompt.ts:72`.~~ *Carried — see Step 19 below.*

## Step 19 (task T-FO-1.1): `apps/funny-one-client` workspace scaffold (2026-09-20)

**Shipped:** the new workspace, adapted from `apps/funny-multi-client` per
`steering/funny-one-design.md` §2's reuse map. Kept unmodified: `styles/motion.ts` (spring
presets, `screenSlide`), `testSetup.ts`, `swReload.ts`, `components/art/Wordmark.tsx`, the
`i18n/index.ts` auto-discovery/RTL/completeness-check pattern. Adapted: `basePath.ts` drops
`homeUrl()` (no `?room=` link to build — FO-ARC-3, no server, no rooms); `SourceFooter.tsx`
drops the `sourceQr` prop and its `QRCode` import for the same reason, and its content-notice
copy drops the "AI pictures" clause since Funny One's rig art ships with the app rather than
being generated per-story (D-8); `package.json` deliberately omits `qrcode`, `qrcode.react`
and `socket.io-client`; `vite.config.ts`'s PWA plugin precaches everything
(`globPatterns: ['**/*.{js,css,png,svg,webmanifest}']`) rather than the NetworkFirst
shell-only strategy Funny Multi uses, since full offline precache is the headline feature
(FO-IMG-2) — a comment flags that `globPatterns` will need to widen once rig art lands
(T-FO-4.1). `App.tsx` is a deliberate placeholder (wordmark + subtitle + footer, no game
logic) — the local round-robin state machine is T-FO-2.2, not this task. i18n ships only
`en.json` for now; `home.title`/`home.subtitle`/`home.start`/`home.gameRules`/`home.rules`
and `footer.*` keys are Funny-One-specific copy, not copied from Funny Multi's catalog.
Placeholder icons (`icon-180/192/512/512-maskable.png`) copied byte-for-byte from
`apps/funny-multi-client/public/` as temporary branding — swap alongside real rig art before
this product is announced anywhere.

**Verified:** `npm install` links the new workspace cleanly; `npx prettier --check
apps/funny-one-client`, `npm run typecheck --workspace=funny-one-client`, `npx eslint
apps/funny-one-client`, `npm run test --workspace=funny-one-client` (1/1) and `npm run build
--workspace=funny-one-client` (PWA precache generated, 13 entries) all pass. One fix during
verification: `App.test.tsx` first asserted with `toBeInTheDocument()` (jest-dom, never a
dependency of this monorepo) — changed to `toBeTruthy()` to match the convention already used
throughout `funny-multi-client`'s own test suite. `npm audit` clean (0 vulnerabilities,
monorepo-wide).

**Owed:** T-FO-1.1 closes with this step. Next up per `steering/funny-one-tasks.md`: T-FO-2.1
(promote `renderProse`/`polishProse`/`polishRussianProse` out of
`apps/funny-multi-server/src/grammar.ts` into `packages/shared`, since Funny One has no server
to hold that logic) and T-FO-2.2 (local round-robin state machine — OQ-3, the minimum-player
floor, needs confirming before that one starts).

~~**RESUME HERE (2026-09-20, after Step 19).** `apps/funny-one-client` exists, builds, and passes
all applicable gates; it renders a placeholder screen only — no game logic yet. Phase 9 stays
paused (T-9.3 is its easiest re-entry). Next agent step: **T-FO-2.1** (prose-rendering
promotion into `packages/shared`) or **T-FO-2.2** (round-robin engine, pending OQ-3), owner's
call on order; the Apple/Google developer-account enrollment sequence (Phase S, D-U-N-S lookup
first) remains an owner action running in parallel.

Still open, none blocking: making the repo public before any launch announcement; T-7.1's iPhone
install leg (closes Gate 7); B-8 (Play Protect warning on Android install); the Arm VM retry; a
cosmetic "Render" sweep in code comments; the stray T-4.2 comment in
`apps/funny-multi-server/src/prompt.ts:72`.~~ *Carried — see Step 20 below.*

## Step 20 (task T-FO-2.1): promote prose rendering into `packages/shared` (2026-09-20)

**Shipped:** `renderProse`, `QUESTIONS`, `PROSE_TEMPLATES`, `requireAuthoredLanguage` (from
`apps/funny-multi-server/src/i18n/index.ts`) and `polishProse`/`polishRussianProse` (from
`apps/funny-multi-server/src/grammar.ts`) promoted into `packages/shared/src/i18n/` — owner
confirmed the wider scope (the whole i18n module, not just the three named functions), since
`renderProse` alone is meaningless without the prose templates it fills. The 15 language
catalogs moved from JSON (`<code>.json`) to TS modules (`<code>.ts`), owner's second call,
mirroring the pattern `pools/text/index.ts` already used for `POOL_TEXTS`: static imports and a
`Record<AuthoredLanguage, ServerI18n>` type annotation replace the old loader's
`readdirSync`/`createRequire` (Node-only — incompatible with two browser clients importing this
package) and its boot-time "missing language" throw, which is now a compile error instead.
`apps/funny-multi-server/src/game.ts` re-points at `@funny/shared`; the server's own `i18n/`
directory, `grammar.ts`, `grammar.test.ts`, and `scripts/copy-i18n.mjs` are deleted, and the
server's `build` script no longer runs the copy step. Both test files moved into
`packages/shared/src/i18n/` (`index.test.ts`, `grammar.test.ts`), updated only to import sibling
shared modules directly instead of `@funny/shared` + local server files — same assertions,
same coverage. OQ-3 also resolved this step (owner, 2026-09-20): solo play (1 human + 1 virtual
seat) is a valid v1 start, no 3-player floor — recorded in `funny-one-requirements.md` §7,
unblocking T-FO-2.2.

**Verified:** full suite — typecheck, lint, `prettier --check` clean; 629/629 tests across 37
files (client 190, server 209, funny-one-client 1, shared 190, cloudflare 39), run outside the
sandbox; `npm audit` 0 vulnerabilities, monorepo-wide. One `disconnect.socket.test.ts` flake
surfaced mid-session under parallel load (host-drop promotion, unrelated to this change) —
confirmed passing 13/13 in isolation and again clean on the final full-suite rerun. No in-browser
verification: pure refactor, no UI surface touched.

**Owed:** T-FO-2.1 closes with this step. Next up per `steering/funny-one-tasks.md`: **T-FO-2.2**
(local round-robin state machine, now unblocked by OQ-3 — 2-seat minimum, not 3) → FO-CORE-1/2,
FO-BOT-1; the Apple/Google developer-account enrollment sequence (Phase S, D-U-N-S lookup first)
remains an owner action running in parallel.

~~**RESUME HERE (2026-09-20, after Step 20).** `@funny/shared` now carries all prose-rendering
logic (rendering, polish, questions, templates) for both products; Funny Multi's server consumes
it with no behavior change (629/629 tests). OQ-3 is resolved. Next agent step: **T-FO-2.2**
(round-robin engine — seat list, per-question rotation via `storyIndex`, virtual-seat auto-fill
with the "thinking" delay; pure reducer, unit-tested before any screen exists; 2-seat minimum).
Phase 9 stays paused (T-9.3 is its easiest re-entry); the Apple/Google developer-account
enrollment sequence (Phase S, D-U-N-S lookup first) remains an owner action running in parallel.

Still open, none blocking: making the repo public before any launch announcement; T-7.1's iPhone
install leg (closes Gate 7); B-8 (Play Protect warning on Android install); the Arm VM retry; a
cosmetic "Render" sweep in code comments; the stray T-4.2 comment in
`apps/funny-multi-server/src/prompt.ts:72`.~~ *Carried — see Step 21 below.*

## Step 21 (task T-FO-2.2): local round-robin state machine (2026-09-20)

**Shipped:** `apps/funny-one-client/src/game/roundRobin.ts` — the pure reducer FO-CORE-1/2 and
FO-BOT-1 need, with no screen consuming it yet (Phase FO-3). `createGame(seats)` builds initial
state for 2–7 seats (`MIN_SEATS`/`MAX_SEATS`; OQ-3's 2-seat solo floor, not FM's 3-player room
minimum). Turn order is question-major per FO-CORE-2: question 0 for every seat in order, then
question 1, and so on for `SLOT_COUNT` (7) questions — `seatTurn`/`question` track whose turn it
is; `submitAnswer` writes the given option id onto `storyIndex(seatTurn, question, seatCount)`
(the unmodified shared rotation, FO-ARC-1) and advances the turn, then the question once every
seat has answered it. `pickVirtualAnswer` reimplements FM-BOT-2's same-slot exclusion locally
(uniform pick from the question's pool, excluding ids already placed at that slot this question,
falling back to the whole pool if exhausted) — reimplemented rather than imported because the
server's version is entangled with `Room`/socket state; RNG is an injected parameter (defaults to
`Math.random`) so both this module's tests and any future caller stay deterministic. The
0.8–1.5 s "thinking" delay itself is deliberately *not* in the reducer — `currentSeat(state).kind`
exposes whether the active turn is virtual, and the delay/timing lives in a hook at T-FO-3.3, so
this step stays synchronously testable with no fake timers.

**Verified:** `roundRobin.test.ts` — turn order at N=2/3/7, a full 7×N playthrough to completion
(`isDone`), an all-human game, an all-virtual game played to completion via `pickVirtualAnswer`,
a mixed human/virtual game, the storyIndex routing worked example from `rotation.test.ts`
reproduced through the reducer, the same-slot exclusion never repeating an id within one
question, and the pool-wide fallback once a question's exclusion set is constructed to cover the
whole pool (17 new tests). Full suite: typecheck, lint, `prettier --check` clean; 645/645 tests
across 38 files (client 190, server 209, funny-one-client 17 [+16], shared 190, cloudflare 39),
run outside the sandbox; `npm audit` 0 vulnerabilities. No in-browser verification: no screen
exists yet for this reducer to drive (Phase FO-3).

**Owed:** T-FO-2.2 closes with this step. Next up per `steering/funny-one-tasks.md`: **Phase
FO-3** — T-FO-3.1 (home/setup screen), T-FO-3.2 (`HandoffScreen` + adapted `RoundScreen`),
T-FO-3.3 (the virtual-seat "thinking" delay this step deferred); the Apple/Google
developer-account enrollment sequence (Phase S, D-U-N-S lookup first) remains an owner action
running in parallel.

~~**RESUME HERE (2026-09-20, after Step 21).** `apps/funny-one-client` now has a tested local
game engine (`src/game/roundRobin.ts`) but still no screens beyond the T-FO-1.1 placeholder. Next
agent step: **Phase FO-3** — likely **T-FO-3.1** (home/setup screen: seat count, human/virtual
mix, language picker gated to `AUTHORED_LANGUAGES`) first, since T-FO-3.2's handoff/round screens
need seats to exist. Phase 9 stays paused (T-9.3 is its easiest re-entry); the Apple/Google
developer-account enrollment sequence (Phase S, D-U-N-S lookup first) remains an owner action
running in parallel.~~

## Step 22 — Funny One home/setup screen (2026-09-20)

**Shipped:** `apps/funny-one-client/src/screens/HomeScreen.tsx` (T-FO-3.1) — the local setup
screen, adapted from Funny Multi's create-mode `HomeScreen`: an editable seat list (human or
virtual, add/remove bounded by `MIN_SEATS`/`MAX_SEATS`, default 1 human + 1 virtual per OQ-3's
solo floor) and a single content-language picker gated to `AUTHORED_LANGUAGES` (currently all 15
of `LANGUAGES`), reusing the same two-column rules+language `ScrollBox` layout. Flag artwork
copied unmodified into `public/flags/`; `ScrollBox.tsx` copied unmodified. `GameState`
(`src/game/roundRobin.ts`) gained a `language: AuthoredLanguage` field and `createGame` a second
`language` parameter, so the setup screen's pick survives into the game state for future
reveal/prose rendering (mirrors Funny Multi's `Room.language`) — propagated through the 15
existing `createGame` call sites in `roundRobin.test.ts` and the one in `App.tsx`. `App.tsx` now
renders `HomeScreen` and a minimal placeholder "playing" view (current seat/question number) via
the reducer's `currentSeat`/`currentSlot`/`isDone` selectors; the real `HandoffScreen`/
`RoundScreen` UI is explicitly out of scope here (T-FO-3.2).

**Verified:** `HomeScreen.test.tsx` (8 new tests) — OQ-3 default seat mix, add/remove seat bounds
at the floor and ceiling, empty-name disables Start, language picking highlights the pressed
button, and Start calls back with trimmed seat names plus the selected language. Full suite:
typecheck, lint, `prettier --check` clean; 653/653 tests across 38 files (client 190, server 209,
funny-one-client 25 [+8], shared 190, cloudflare 39), run outside the sandbox; `npm audit` 0
vulnerabilities. No in-browser verification yet — the placeholder playing view is not meant to be
the real experience (T-FO-3.2 replaces it).

**Owed:** T-FO-3.1 closes with this step. Next up per `steering/funny-one-tasks.md`: **T-FO-3.2**
(`HandoffScreen` + adapted `RoundScreen` combobox — App.tsx's placeholder playing view gets
replaced here) then **T-FO-3.3** (virtual-seat "thinking" delay, 0.8–1.5 s); the Apple/Google
developer-account enrollment sequence (Phase S, D-U-N-S lookup first) remains an owner action
running in parallel.

## Step 23 — Funny One `HandoffScreen` + `RoundScreen` (2026-09-20)

**Shipped:** `apps/funny-one-client/src/screens/HandoffScreen.tsx` (T-FO-3.2, new — FO-CORE-3):
a full-screen "Pass to {name}" interstitial with an explicit "I'm {name} — go" tap; it never
receives the previous answer, so there is nothing for it to leak by construction.
`RoundScreen.tsx` adapted from Funny Multi's (`apps/funny-multi-client/src/screens/RoundScreen.tsx`):
same radiogroup combobox, per-render shuffle, same FM-ANS-1 "no free-text affordance" constraint
— but no `socket`, no `round:start` payload, no `isHost`, no joiner dual-language gloss or
story-language badge (none of those concepts exist on one device with one chosen language), and
no `TimerBar` (owner call, 2026-09-20: pass-and-play has no network latency to bound, and rushing
whoever holds the phone works against the game). Question text now comes from `QUESTIONS[language][slot]`
(`@funny/shared`, promoted at T-FO-2.1) instead of a server payload.

`App.tsx` rewritten as a local phase machine: setup → (handoff → round)× SLOT_COUNT → done, driven
by `roundRobin.ts`'s reducer plus one local flag (`awaitingHandoff`) that gates the interstitial
per turn. A virtual seat's turn never renders anything of its own (owner call, 2026-09-20, per
FO-CORE-3's "every handoff" read literally for humans only) — an effect resolves it immediately
via `pickVirtualAnswer`/`submitAnswer` as soon as it becomes the current turn, chaining through any
run of consecutive virtual seats with no visible screen; deliberately rendering `null` for that
turn rather than the combobox, so a human cannot answer on a bot's behalf. The 0.8–1.5 s
"thinking" pause that will eventually stand in for that instant resolution is still T-FO-3.3's, not
this step's.

**Verified:** `RoundScreen.test.tsx` (13 new tests, ported from Funny Multi's) — no text-entry
element on any of the 7 slots, no search/filter/combobox role, options match the shared pool
exactly (including in a non-English game language), two renders shuffle differently while holding
still during a single selection, Submit stays disabled with nothing selected and fires `onSubmit`
exactly once. `HandoffScreen.test.tsx` (2 new tests) — the seat name appears in both the title and
the go button, tapping go calls back. `App.test.tsx` gained a full end-to-end playthrough (1 human
+ 1 virtual, the OQ-3 default): every question shows the handoff, tapping go reveals the combobox,
submitting an answer advances straight to the next handoff with the virtual seat's turn resolved
silently in between, and the 7th submit reaches "game complete". Full suite: typecheck, lint,
`prettier --check` clean; 677/677 tests across 39 files (client 190, server 209, funny-one-client
49 [+24], shared 190, cloudflare 39), run outside the sandbox; `npm audit` 0 vulnerabilities.
**In-browser verification:** `npm run dev` at 375px width via a Playwright driver script (no
project run-skill existed yet, `chromium-cli` wasn't installed) — HomeScreen → Start → "Pass to
Player 1" → the "Who?" combobox with 9 visible options, no input/textarea/contenteditable anywhere
→ looped through all 7 questions, the virtual seat's turns never producing a screen → "Funny One —
game complete". Only console output was the pre-existing "missing i18n catalog" warning for the 14
languages T-FO-5.1 hasn't wired yet — unrelated to this step.

**Owed:** T-FO-3.2 closes with this step. Next up per `steering/funny-one-tasks.md`: **T-FO-3.3**
(virtual-seat "thinking" mascot delay, 0.8–1.5 s, archive ONE-4) — the natural next step now that
a screen exists for the delay to gate; then **Phase FO-4** (rig art + reveal, T-FO-4.1 first,
confirm OQ-4 before the gallery/end screen depends on it). The Apple/Google developer-account
enrollment sequence (Phase S, D-U-N-S lookup first) remains an owner action running in parallel.

~~**RESUME HERE (2026-09-20, after Step 23).** `apps/funny-one-client` now plays a full local game
end to end — setup, handoff, combobox, completion — with virtual seats resolving invisibly. Next
agent step: **T-FO-3.3**, the virtual-seat "thinking" mascot delay (0.8–1.5 s): give that instant
`null`-render turn a comedic pause and (per archive ONE-4) a mascot, without turning it into
something a human could act on. Phase 9 stays paused (T-9.3 is its easiest re-entry); the
Apple/Google developer-account enrollment sequence (Phase S, D-U-N-S lookup first) remains an
owner action running in parallel.~~ *(carried — see Step 24 below.)*

## Step 24 — Funny One virtual-seat "thinking" mascot delay (2026-09-20)

**Shipped:** `apps/funny-one-client/src/game/thinkingDelay.ts` (T-FO-3.3, FO-BOT-1, archive ONE-4)
— `pickThinkingDelayMs`, RNG-injected the same way as `roundRobin.ts`'s `pickVirtualAnswer`
(defaults to `Math.random`), uniform in `[THINKING_DELAY_MIN_MS, THINKING_DELAY_MAX_MS)` =
`[800, 1500)`. `ThinkingScreen.tsx` (new) reuses Funny Multi's `WaitingMascot` copied unmodified
into `src/components/art/`, with only the one CSS animation it actually uses (`mascot-tap`) ported
into `src/styles/index.css` — deliberately not the whole FM mascot set. The screen is purely
decorative: no button, no interactive element of any kind, so a human cannot act on a bot's behalf.

`App.tsx`'s virtual-seat effect changed from resolving the turn instantly (Step 23) to scheduling
`submitAnswer` after `pickThinkingDelayMs()` via `setTimeout`, with a `clearTimeout` cleanup and a
functional `setGame(prev => …)` update — closing over `prev` rather than the possibly-stale `game`
from the effect's closure, which also makes the effect correct under React 18 StrictMode's dev-only
mount→cleanup→mount double-invoke. While a virtual seat's timer is pending, `App.tsx` renders
`ThinkingScreen` for that seat instead of the earlier `null`.

**Verified:** `thinkingDelay.test.ts` (3 new tests) — floor at `rng()=0`, approaches but never
reaches the ceiling as `rng()→1`, 200-iteration real-`Math.random` bounds check.
`ThinkingScreen.test.tsx` (2 new tests) — seat name renders, zero interactive elements (`button`,
`input`, `textarea`, `[contenteditable]`). `App.test.tsx`'s full-playthrough test updated to fake
timers (`vi.useFakeTimers`/`advanceTimersByTimeAsync`, same pattern as Funny Multi's own
`App.test.tsx`): after each human submit it now asserts the `ThinkingScreen` text and zero buttons
before advancing past `THINKING_DELAY_MAX_MS` and continuing. Full suite: typecheck, lint,
`prettier --check` clean; 682/682 tests across 41 files (client 190, server 209, funny-one-client
54 [+5], shared 190, cloudflare 39), run outside the sandbox; `npm audit` 0 vulnerabilities.
**In-browser verification:** same Playwright-driver pattern as Step 23, phone-width (375px) —
after a human's Submit, `ThinkingScreen` appeared with zero `<button>` elements and the "Bot 1 is
thinking…" mascot; elapsed time to the next handoff measured 858 ms, inside the 800–1500 ms FO-BOT-1
bound; the only console output was the same pre-existing "missing i18n catalog" warning as Step 23,
unrelated to this step. Both screenshots inspected visually.

**Owed:** T-FO-3.3 closes with this step. Next up per `steering/funny-one-tasks.md`: **Phase FO-4**
(rig art + reveal), starting with **T-FO-4.1** (rig art — content authoring, not code) — but
**confirm OQ-4 (any cross-device sharing) with the owner first**, since the gallery/end screen
(T-FO-4.3) depends on that answer. The Apple/Google developer-account enrollment sequence (Phase S,
D-U-N-S lookup first) remains an owner action running in parallel.

~~**RESUME HERE (2026-09-20, after Step 24).** `apps/funny-one-client` now plays a full local game
end to end with virtual seats pausing on a comedic "thinking" mascot screen before their turn
resolves — Phase FO-3 is closed. Next agent step: propose **T-FO-4.1** (rig art) to the owner, but
first get an explicit answer on **OQ-4** (any cross-device sharing) since it gates T-FO-4.3's
design. Phase 9 stays paused (T-9.3 is its easiest re-entry); the Apple/Google developer-account
enrollment sequence (Phase S, D-U-N-S lookup first) remains an owner action running in parallel.~~

**OQ-4 resolved (2026-09-20/21, owner).** Cross-device sharing is wanted for Funny One's finished
story/cartoon, via the OS native share sheet only (AirDrop, Bluetooth, Messages, email,
save-to-photos) — no upload, no link, no network call from the app itself, so FO-IMG-2 (offline
PWA) and FO-ID-1 (Play Families eligibility) both stay intact as written. Recorded in
`funny-one-requirements.md` §7 and `funny-one-tasks.md`'s T-FO-4.1 note. This settles T-FO-4.2/4.3
scope (reuse Funny Multi's local `downloadStory.ts`-style canvas export, not its `/i/<hash>`
upload+link pattern) without itself closing any task — no code changed.

~~**RESUME HERE (2026-09-21, after OQ-4's resolution).** Phase FO-3 is closed (Step 24). OQ-4 is now
resolved, unblocking Phase FO-4's design. Next agent step: **T-FO-4.1** (rig art — backgrounds,
characters, co-characters, props matched to the existing mascot style; content-authoring time, not
code) — since this is art content rather than something an agent implements directly, the concrete
next step is likely drafting the asset spec/list first, then handing off for the actual artwork,
unless the owner already has art in hand and wants to jump to T-FO-4.2 (compositor) once assets
exist. Phase 9 stays paused (T-9.3 is its easiest re-entry); the Apple/Google developer-account
enrollment sequence (Phase S, D-U-N-S lookup first) remains an owner action running in parallel.

Still open, none blocking: making the repo public before any launch announcement; T-7.1's iPhone
install leg (closes Gate 7); B-8 (Play Protect warning on Android install); the Arm VM retry; a
cosmetic "Render" sweep in code comments; the stray T-4.2 comment in
`apps/funny-multi-server/src/prompt.ts:72`; no project run-skill exists yet for driving either
client in a browser (`/run-skill-generator` would capture the Playwright-driver pattern Steps 23–24
used, since `chromium-cli` is not installed in this environment).~~ *(carried — see Step 25 below.)*

## Step 25 — T-FO-4.1: all 40 rig art assets drawn (2026-09-22)

**Shipped:** all 40 rig assets under `apps/funny-one-client/src/components/art/rig/` — 10 each of
`where` (background, `0 0 400 300` viewBox, full-bleed), `who` (character), `with`
(co-character), `did` (prop, all three `0 0 100 100`), one file per pool id from
`packages/shared/src/pools/options.ts`'s slots 0/1/2/4, matched to the existing mascot style
(`DESIGN_SYSTEM.md` §5: exaggerated misaligned eyes, `#1f2937` 2.5px outlines, hand-drawn wobble,
the 8-token brand/state palette, no gradients). Owner-approved split (2026-09-22): separate `.svg`-
style `.tsx` files (not inline components), drawn by the agent (not commissioned), a 4-asset
vertical slice first to validate the style before the other 36. `RIG_ART.md` (new) is the written
spec — file/id mapping, canvas conventions, z-order, style rules — authored before any art, then
extended with a full 40-row table once the set was complete. The 4-asset slice caught one real bug:
`AngryGeese.tsx`'s third goose had its beak positioned past its own SVG viewBox (owner-reported from
a screenshot), fixed by pulling the goose transforms back inside bounds — noted in `RIG_ART.md` as
a thing to double-check on any asset with off-center elements.

**Verified:** all six gates re-run clean across the full `rig/` tree and the whole repo — eslint,
`prettier --check`/`--write`, `npm run typecheck` (all 4 workspaces), `npm run lint`,
`npm run format:check`, `npm run test --workspace=apps/funny-one-client` (54/54, 7 files),
`npm audit --omit=dev` (0 vulnerabilities). Visual review: bundled all 40 components with esbuild
(entry file placed temporarily inside `apps/funny-one-client` for node_modules resolution, deleted
after use — nothing committed there) and rendered them via `react-dom/server` into a composed grid,
screenshotted with the Playwright CLI (same pattern as the 4-asset slice) and inspected — all 40
render inside their frame, no clipping, consistent style, on-palette.

**Owed:** none — T-FO-4.1 closes with this step (no registry yet, by design: `rigIndex.ts` is
T-FO-4.2's job now that all 40 exist).

*Full suite: typecheck, lint, `prettier --check` clean; 54/54 `funny-one-client` tests (the other
workspaces unaffected by this content-only change), run in-session; `npm audit` 0 vulnerabilities.
No TypeScript logic changed — new art components and `RIG_ART.md` only.*

---

~~**RESUME HERE (2026-09-22, after Step 25).** All 40 rig assets exist and render cleanly
(`apps/funny-one-client/src/components/art/rig/`); `RIG_ART.md` documents the full set. T-FO-4.1 is
closed. Next agent step: **T-FO-4.2** — the rig compositor: a `rigIndex.ts` id→component registry
(deferred here on purpose), layered assembly (`where` → `who` → `with` → `did`, z-index 0–3 per
`RIG_ART.md`'s canvas conventions), spring-physics reveal reusing `motion.ts` presets (FO-IMG-3),
and in-round dedup reusing FO-BOT-1's existing same-slot exclusion logic (no new algorithm needed).
Then **T-FO-4.3**: `StoryGallery` + end screen, adapted from Funny Multi's.

Still open, none blocking: making the repo public before any launch announcement; T-7.1's iPhone
install leg (closes Gate 7); B-8 (Play Protect warning on Android install); the Arm VM retry; a
cosmetic "Render" sweep in code comments; the stray T-4.2 comment in
`apps/funny-multi-server/src/prompt.ts:72`; no project run-skill exists yet for driving either
client in a browser (`/run-skill-generator` would capture the Playwright-driver pattern Steps 23–25
used, since `chromium-cli` is not installed in this environment).~~ *(carried — see Step 26 below.)*

## Step 26 — T-FO-4.2: rig compositor — registry, layered assembly, spring reveal (2026-09-22)

**Shipped:** `art/rig/rigIndex.ts` — a static `OptionId → component` map for the 4 visual slots,
one import per asset (no dynamic `import()`, matching the rest of the client's bundling). Guarded
by `rigIndex.test.ts`, which asserts the map's key set is exactly `POOLS[0/1/2/4]`'s id set — the
failure mode worth catching here is a pool edit silently losing its art (or the reverse: orphaned
art for a retired id), not the lookup itself. `components/RigScene.tsx` is the compositor
(FO-IMG-1): given a `Story`, it layers `where` (z0, full-bleed) → `who` (z1, stage-left third,
bottom-anchored) → `with` (z2, stage-right third) → `did` (z3, centered, bridging the two) inside
a `relative`/`absolute` stack per `RIG_ART.md`'s conventions — CSS, no canvas (funny-one-design.md
§3, the FM-NFR-2 low-end-Android bar). A layer with no answer yet (`story.answers[slot] === null`)
simply isn't rendered, so a partial story degrades gracefully. `reveal` (default `false`) drives
FO-IMG-3's spring-physics stagger, reusing `motion.ts`'s `goofy` preset unmodified — each layer
fades/springs in with a per-layer delay when `true`, or renders already-settled when `false` (the
mode T-FO-4.3's gallery needs, so a finished story doesn't replay its reveal on every scroll).

**Owner decisions this session:** FO-IMG-4 (in-round dedup) stays **bot-only** — the existing
`usedOptionsThisQuestion` exclusion in `roundRobin.ts` already covers virtual seats; humans keep
the unfiltered pool. Reasoning: it's a SHOULD, a visually identical scene needs all 4 slots to
collide (~1-in-10⁴), and greying out an option a human player wants is worse feel than a rare
repeat. The 400×300 (4:3) frame from `RIG_ART.md` is **locked**, not revisited — no reason to
redraw 40 assets. Recorded in `funny-one-tasks.md`'s T-FO-4.2 note.

**Verified:** typecheck (all 4 workspaces), `eslint .`, `prettier --check .`, full `npm test`
(688/688 across all 6 workspaces, run outside the sandbox), `npm audit --omit=dev` (0
vulnerabilities) — all clean. Visual check: a render harness (temporarily inside
`apps/funny-one-client`, esbuild-bundled with a compiled Tailwind stylesheet inlined, deleted after
use) rendered three `RigScene`s via `react-dom/server` — two full combos and one partial story —
screenshotted with the Playwright CLI. Confirmed: background full-bleed, `who`/`with` on opposite
sides bottom-anchored, `did` bridging them in the foreground, correct z-order, no crash on the
partial story. The spring reveal itself (an animation, not a still) was not eyeballed live in
`npm run dev` — noted as owed below rather than assumed from the static layout check.

**Not done here, by design:** `RigScene` isn't wired into any screen yet — `App.tsx`'s done phase
is still the Step 23 stub. That wiring belongs to **T-FO-4.3** (`StoryGallery` + end screen).

**Owed:** the live spring-reveal animation (not just its settled layout) wants one eyeball pass on
`npm run dev` before this is fully trusted — folding into T-FO-4.3's own in-browser check is fine,
since that's the first screen that will actually show `reveal={true}`.

*Full suite: typecheck, lint, `prettier --check` clean; 688/688 tests across all 6 workspaces
(funny-multi-client 190, funny-multi-server 209, funny-one-client 60 [+6], @funny/shared 190,
cloudflare 39), run outside the sandbox; `npm audit` 0 vulnerabilities. New: `RigScene.tsx`,
`RigScene.test.tsx`, `art/rig/rigIndex.ts`, `art/rig/rigIndex.test.ts`. No existing file's logic
changed.*

---

~~**RESUME HERE (2026-09-22, after Step 26).** T-FO-4.2 is closed: `RigScene` (compositor + spring
reveal) and `art/rig/rigIndex.ts` (id→component registry, bijection-tested) exist under
`apps/funny-one-client/src/components/`. Not wired to any screen yet — `App.tsx`'s done phase is
still Step 23's placeholder text.

Next agent step: **T-FO-4.3** — `StoryGallery` + end screen, adapted from Funny Multi's
`RoomGallery`/`EndScreen`. Wire `RigScene` (with `reveal={true}` the first time a story's picture is
shown, `reveal={false}` on any later view) into `App.tsx`'s done phase, one scene per seat's story.
While there, do the owed live eyeball of the spring reveal on `npm run dev` (Step 26 only checked
the settled layout via static render).

Still open, none blocking: making the repo public before any launch announcement; T-7.1's iPhone
install leg (closes Gate 7); B-8 (Play Protect warning on Android install); the Arm VM retry; a
cosmetic "Render" sweep in code comments; the stray T-4.2 comment in
`apps/funny-multi-server/src/prompt.ts:72`; no project run-skill exists yet for driving either
client in a browser (`/run-skill-generator` would capture the Playwright-driver pattern Steps 23–26
used, since `chromium-cli` is not installed in this environment).~~ *(carried — see Step 27 below.)*

## Step 27 — T-FO-4.2a: `when` badges — 22 assets, top-left badge layer (2026-09-22)

**Why this step exists:** after Step 26 the owner asked for the three prose slots (`when`, `why`,
`end`) to get *real art in the real `RigScene`*, not just prose under the picture. That amends
FO-IMG-1 (which locked four layers) and adds 66 assets; the owner chose to land it as three gated
sub-steps, one slot each, rather than one drop. This is the first.

**Shipped:** 22 `when` assets under `art/rig/when/`, one per `POOLS[3]` id (PascalCase-of-slug
filenames, same default-export/`className`-only contract as the 40 scene assets), plus
`when/Plate.tsx` — a shared sticker plate (hard ink shadow under a wobbly cream card) every badge
draws on, so the 22 read as one set over any of the 10 backgrounds. Question marks and snores are
paths, not `<text>`, so nothing breaks under the 15 languages. `rigIndex.ts` registers all 22;
`rigIndex.test.ts` now checks bijection against `RIG_SLOTS = [0, 1, 2, 3, 4]` — Funny One's own
list, deliberately *not* shared's `VISUAL_SLOTS`, which drives Funny Multi's AI prompt builder and
both `RoundScreen`s and stays at the four prose-free slots. `RigScene.tsx` gains a fifth layer: slot
3 at z-index 4, pinned `top-[4%] left-[3%]`, 22% × 30% of the frame. Each layer now carries its own
`enter` offset, so the badge drops in from above (y −16) while the ground layers keep rising
(y +16); the `goofy` spring and `LAYER_STAGGER_S` are untouched. `RigScene.test.tsx` expects five
layers `[0,1,2,3,4]` and adds a "skips the prose-only slots that have no art yet" case
(`why`/`end` answered → still one layer), which 4.2b/c will narrow as they land.

**Owner decisions this session:** (1) all seven slots get rig art — FO-IMG-1 amended in
`funny-one-requirements.md`, formula line in `funny-one-design.md` §1 updated; (2) placement:
`when` = badge top-left, `why` = thought bubble above `who`, `end` = stamp top-right, z-order
continuing where→who→with→did→when→why→end; (3) three gated sub-steps T-FO-4.2a/b/c, each
committing on all six gates. Recorded under T-FO-4.2 in `funny-one-tasks.md`. `RIG_ART.md`'s
canvas table now carries all seven rows (`why`/`end` marked pending), the 22-row `when` id→file
table, and the 400×300 frame recorded as locked.

**Verified:** typecheck (all 4 workspaces), `eslint .`, `prettier --check .` (after a `--write` on
`RIG_ART.md`'s new tables), `npm audit` (0 vulnerabilities), full `npm test` outside the sandbox —
689/689 across all 6 workspaces (funny-multi-client 190, funny-multi-server 209, funny-one-client
61 [+1], @funny/shared 190, cloudflare 39). Worth writing down: it took three full runs to get one
clean one, and both failures were load-induced timeouts in workspaces with **no local diff**. Run
1 (esbuild + Playwright still busy) failed `funny-multi-server`'s `disconnect.socket.test.ts`
"deletes the room once the last player's window closes" (`await settle()`, then `getRoom` still
defined — a real-socket timing test); run 2 (Prettier running alongside) failed
`funny-multi-client`'s `HomeScreen.test.tsx` "offers only authored languages" — a synchronous
jsdom render that took 6.1 s against vitest's 5 s default. Each workspace passed alone on re-run
(209/209, 190/190), and run 3 on an idle machine was clean end to end. Filed as flakes, not
regressions; the lesson is simply: don't run the suite while anything heavy is going. Visual
check: the Step 26 throwaway-harness pattern (esbuild bundle + compiled
Tailwind inlined, `react-dom/server`, Playwright screenshot, files deleted after use) rendered all
22 badges as a grid plus one composed scene (`when.hat-festival` over Draft 4's kitchen / pirate /
geese / pancakes). No clipping, the plate reads consistently, the badge sits clear of the prop.

**Owed:** unchanged from Step 26 — the live spring reveal (now including the badge's drop-in) gets
its `npm run dev` eyeball in T-FO-4.3, the first screen that shows `reveal={true}`. If the server
disconnect flake recurs on CI, its `settle()` margin deserves a look — separate from this work.

*Full suite: typecheck, lint, `prettier --check` clean; 689/689 tests across all 6 workspaces, run
outside the sandbox; `npm audit` 0 vulnerabilities. New: `art/rig/when/` (22 assets +
`Plate.tsx`). Changed: `rigIndex.ts`, `rigIndex.test.ts`, `RigScene.tsx`, `RigScene.test.tsx`,
`RIG_ART.md`, `funny-one-requirements.md` (FO-IMG-1), `funny-one-design.md` §1,
`funny-one-tasks.md`. `packages/shared` untouched.*

---

~~**RESUME HERE (2026-09-22, after Step 27).** T-FO-4.2a is closed: the `when` badge layer (22 assets
+ `when/Plate.tsx`) is registered in `rigIndex.ts` and composited by `RigScene` at z-index 4.
Sub-steps 4.2b and 4.2c remain before T-FO-4.3 — the owner wants all seven slots on the picture
first.

Next agent step: **T-FO-4.2b** — `why` thought bubbles. 22 assets under `art/rig/why/` (ids =
`POOLS[5]`, PascalCase of slug; texts in `packages/shared/src/pools/text/en.ts`), on a shared
bubble shape (cloud outline + two trailing dots down-left toward `who`) the way `when/Plate.tsx`
anchors the badges. `RigScene.tsx` adds slot 5 at z-index 5, about `top-[6%] left-[26%] h-[30%]
w-[30%]`, entering from above; `RIG_SLOTS` adds 5; `RigScene.test.tsx` expects six layers and its
"skips the prose-only slots" case narrows to `end` only; `RIG_ART.md` gets the 22-row table and the
`why` canvas row loses its "pending" mark. Same visual harness, six gates, commit
`Step 28 (task T-FO-4.2b): …`, no push. Then **T-FO-4.2c** (`end` stamps, z-index 6, top-right,
slight rotation) the same way, then **T-FO-4.3** (`StoryGallery` + end screen, with the owed live
reveal check).

Still open, none blocking: making the repo public before any launch announcement; T-7.1's iPhone
install leg (closes Gate 7); B-8 (Play Protect warning on Android install); the Arm VM retry; a
cosmetic "Render" sweep in code comments; the stray T-4.2 comment in
`apps/funny-multi-server/src/prompt.ts:72`; no project run-skill exists yet for driving either
client in a browser (`/run-skill-generator` would capture the Playwright-driver pattern Steps 23–27
used, since `chromium-cli` is not installed in this environment).~~ *(carried — see Step 28 below.)*

## Step 28 — T-FO-4.2b: `why` bubbles — 22 assets, thought-bubble layer (2026-09-22)

**Why this step exists:** second of the three gated sub-steps the owner chose for the amended
FO-IMG-1 (all seven story slots on the picture, not just the four scene slots). `when` landed in
Step 27; this is `why`.

**Shipped:** 22 `why` assets under `art/rig/why/`, one per `POOLS[5]` id (PascalCase-of-slug file
names, same `className`-only contract as every other rig asset), plus the shared `why/Bubble.tsx`
they all draw on — a scalloped cream cloud over a hard ink shadow with two trailing dots down-left,
pointing back at `who`. The bubble is to `why` what `Plate.tsx` is to `when`: the thing that makes
22 unrelated icons read as one set over any background. Icons stay inside roughly x 22–82 / y 16–64
so nothing collides with the scallops. `rigIndex.ts` registers all 22; `RIG_SLOTS` in
`rigIndex.test.ts` grows to `[0,1,2,3,4,5]`, so the bijection test now guards slot 5 too.
`RigScene.tsx` gains one layer — slot 5, z-index 5, `top-[6%] left-[26%] h-[30%] w-[22%]`, dropping
in from above like the badge. `RigScene.test.tsx` expects six layers in z-order `[0..5]` and its
"skips the prose-only slots" case narrows to `end` alone.

Two deviations from the RESUME HERE plan, both deliberate. The layer is `w-[22%]`, not the sketched
`w-[30%]`: at 30% the bubble crowded the `when` badge beside it. And `packages/shared` is untouched
again — `POOLS[5]`'s "prose only" comment is about Funny Multi's AI picture prompt (DD-3), which
this change does not affect.

**Visual check** (same throwaway harness as Steps 26–27, files deleted before commit): all 22 as a
grid plus two composed scenes — `why.impress-a-pigeon` over Draft 4's kitchen/pirate/geese/pancakes
and `why.simply-hungry` over the cloud castle. Two icons failed that pass and were redrawn:
`never-back-down`'s fist and `pointless-point`'s hand both read as yellow lumps at badge size. The
fist got four real knuckle arcs, finger creases and a thumb clamped across; the hand got a thinner
pointing finger against a taller palm. Both read at thumbnail size now. Nothing clips the bubble,
and the bubble clears both the badge and the prop in the composed scenes.

**Owed:** unchanged — the live spring reveal (background, characters, prop, badge, now bubble) still
gets its `npm run dev` eyeball in T-FO-4.3, the first screen that renders `reveal={true}`.

*Full suite: typecheck, lint, `prettier --check` clean; 689/689 tests across all 6 workspaces
(multi-client 190, multi-server 209, one-client 61, shared 190, cloudflare 39), run outside the
sandbox on an idle machine — clean first try, no repeat of Step 27's load flakes; `npm audit` 0
vulnerabilities. New: `art/rig/why/` (22 assets + `Bubble.tsx`). Changed: `rigIndex.ts`,
`rigIndex.test.ts`, `RigScene.tsx`, `RigScene.test.tsx`, `RIG_ART.md`, `funny-one-tasks.md`.
`packages/shared` untouched.*

---

~~**RESUME HERE (2026-09-22, after Step 28).** T-FO-4.2b is closed: the `why` thought-bubble layer
(22 assets + `why/Bubble.tsx`) is registered in `rigIndex.ts` and composited by `RigScene` at
z-index 5. Six of the seven story slots now draw. Only 4.2c remains before T-FO-4.3.

Next agent step: **T-FO-4.2c** — `end` stamps. 22 assets under `art/rig/end/` (ids = `POOLS[6]`,
PascalCase of slug; texts in `packages/shared/src/pools/text/en.ts`), on a shared stamp shape the
way `Plate.tsx` and `Bubble.tsx` anchor their sets — think a rotated ink-bordered seal, the "this
is how it ended" mark. `RigScene.tsx` adds slot 6 at z-index 6, top-right (`top-[4%] right-[3%]`,
about `w-[24%] h-[28%]`), with a slight rotation so it reads as stamped rather than placed;
`RIG_SLOTS` adds 6, which makes the bijection test cover every pool; `RigScene.test.tsx` expects
seven layers and loses its "skips the prose-only slots" case entirely (nothing is prose-only any
more — replace it with a partial-story case or fold it into the existing one). `RIG_ART.md` gets
the 22-row `end` table, the canvas row loses its "pending" mark, and the status line becomes the
full 106. Same visual harness, six gates, commit `Step 29 (task T-FO-4.2c): …`, no push. Then
**T-FO-4.3** (`StoryGallery` + end screen, with the owed live reveal check).

Note for whoever runs the gates: `npm test` is flaky under load on this machine — two unrelated
timing failures in Step 27 that both passed on an idle re-run. Run it with nothing else going.

Still open, none blocking: making the repo public before any launch announcement; T-7.1's iPhone
install leg (closes Gate 7); B-8 (Play Protect warning on Android install); the Arm VM retry; a
cosmetic "Render" sweep in code comments; the stray T-4.2 comment in
`apps/funny-multi-server/src/prompt.ts:72`; no project run-skill exists yet for driving either
client in a browser (`/run-skill-generator` would capture the Playwright-driver pattern Steps 23–28
used, since `chromium-cli` is not installed in this environment).~~ *(carried — see Step 29 below.)*

## Step 29 — T-FO-4.2c: `end` stamps — 22 assets, top-right stamp layer (2026-09-23)

**Why this step exists:** last of the three gated sub-steps the owner chose for the amended
FO-IMG-1. `when` landed in Step 27, `why` in Step 28; this is `end`, and it closes T-FO-4.2 — all
seven story slots are now on the picture, 106/106 rig assets drawn.

**Shipped:** 22 `end` assets under `art/rig/end/`, one per `POOLS[6]` id, plus the shared
`end/Seal.tsx` they all draw on. The seal is a white octagonal stamp — hard ink shadow, 3px ink
border, a pink inner rule, a small pink lozenge top and bottom. Deliberately **not** a third cream
shape: `Plate.tsx` is a cream card and `Bubble.tsx` a cream cloud, so at thumbnail size a third one
would have been a coin toss. White plus cut corners gives `end` its own silhouette. Icons stay
inside roughly x 24–76 / y 24–76, pulled in further at the cut corners. A scalloped rosette was
tried first and rejected: at a scallop radius big enough to leave room for the icons, the shadow
overflowed the 100×100 viewBox.

`rigIndex.ts` registers all 22; `RIG_SLOTS` in `rigIndex.test.ts` becomes `[0..6]`, so the
bijection test now covers **every** pool — the guard is complete, not partial. `RigScene.tsx` gains
the seventh layer: slot 6, z-index 6, `top-[4%] right-[3%] h-[28%] w-[24%]`. It is the only layer
with a settled tilt (`rotate: -8`), and it enters oversized and counter-turned (`scale: 1.7`,
`rotate: 10`) so the spring reveal reads as *pressed on* rather than placed — the layer type grew
an optional `rotate` for exactly this, defaulting to 0 everywhere else.

`RigScene.test.tsx`: `FULL_STORY` is a full seven now and expects z-order `[0..6]`; the old "skips
the prose-only slots that have no art yet" case is gone, since nothing is prose-only any more. It
is replaced by a gap case — answers at slots 0 and 6 only — which asserts the drawn layers keep
their own z-indexes (`[1, 6]`) instead of being renumbered. `packages/shared` is untouched for the
third sub-step running: `POOLS[6]`'s "prose only" comment is about Funny Multi's AI picture prompt
(DD-3), which none of this affects.

**Visual check** (same throwaway harness as Steps 26–28, files deleted before commit): all 22 as a
tilted 128px grid plus three composed scenes at true stage scale (pirate/geese/kitchen,
llama/walrus/cloud-castle, dragon/goat/cookbook-library). One icon failed outright and was redrawn:
`neighbors-applauded`'s two mullioned windows read as a waffle with feet under it — it is now a
pair of clapping hands with impact marks under a single lit window. Three smaller fixes in the same
round: `everyone-fell-asleep`'s two Zs were merging into one (separated and resized),
`museum-exhibit`'s glass highlights crossed the exhibit itself (moved clear, so it stops reading as
a crossed-out blob), and `smelled-like-lemons` had an ink slash across the fruit (now a white
highlight). The stamp clears the `when` badge and the `why` bubble at the opposite corner in all
three scenes.

**Owed:** unchanged — the live spring reveal (background, characters, prop, badge, bubble, now
stamp) still gets its `npm run dev` eyeball in T-FO-4.3, the first screen that renders
`reveal={true}`.

*Full suite: typecheck, lint, `prettier --check` clean; 689/689 tests across all 6 workspaces
(multi-client 190, multi-server 209, one-client 61, shared 190, cloudflare 39), run outside the
sandbox on an idle machine — clean first try; `npm audit --omit=dev` 0 vulnerabilities. The
one-client count is unchanged because this step replaced a test rather than adding one. New:
`art/rig/end/` (22 assets + `Seal.tsx`). Changed: `rigIndex.ts`,
`rigIndex.test.ts`, `RigScene.tsx`, `RigScene.test.tsx`, `RIG_ART.md`, `funny-one-tasks.md`.
`packages/shared` untouched.*

---

~~**RESUME HERE (2026-09-23, after Step 29).** T-FO-4.2 is **closed** — all three sub-steps done.
Every one of the seven story slots draws: `where`/`who`/`with`/`did` as scene art (Step 25–26),
`when` badges (27), `why` bubbles (28), `end` stamps (29). 106/106 assets, `rigIndex.ts` bijective
with all seven pools, `RigScene` compositing z-index 0–6 with the spring reveal.

Next agent step: **T-FO-4.3** — `StoryGallery` + end screen, adapted from Funny Multi's
(`apps/funny-multi-client`). This is the first screen that renders `RigScene` with `reveal={true}`,
so it also settles the debt carried since Step 26: eyeball the live spring reveal under
`npm run dev` — all seven layers staggering in, the stamp landing last. `reveal={false}` is the
mode the gallery itself wants, so a finished story doesn't replay on every scroll.

Note for whoever runs the gates: `npm test` is flaky under load on this machine — two unrelated
timing failures in Step 27 that both passed on an idle re-run. Run it with nothing else going.
Multi-line commit messages must go through `git commit -F <file>`: PowerShell 5.1 mangles
here-strings containing double quotes on the way to `git.exe`.

Still open, none blocking: making the repo public before any launch announcement; T-7.1's iPhone
install leg (closes Gate 7); B-8 (Play Protect warning on Android install); the Arm VM retry; a
cosmetic "Render" sweep in code comments; the stray T-4.2 comment in
`apps/funny-multi-server/src/prompt.ts:72`; no project run-skill exists yet for driving either
client in a browser (`/run-skill-generator` would capture the Playwright-driver pattern Steps 23–29
used, since `chromium-cli` is not installed in this environment).~~ *(carried — see Step 31 below.)*

## Step 30 — T-FO-4.3: `StoryGallery` + end screen, rig image export (2026-09-23)

**Why this step exists:** closes Phase FO-4's last task. Owner confirmed (2026-09-23) three plan
decisions: split T-FO-4.3 into gated sub-steps 4.3a/4.3b, mirroring T-FO-4.2a/b/c's precedent;
reveal-once-per-story-on-first-view (not replay-every-time); end screen offers "Play again" (same
seats/language, instant restart) + "Change players" (back to Home/setup). Owner then explicitly
directed committing both sub-steps together rather than separately — this entry covers both.

**Shipped:**

*T-FO-4.3a.* `StoryGallery.tsx` + `EndScreen.tsx`, adapted from Funny Multi's
`RoomGallery.tsx`/`EndScreen.tsx` with every socket/lobby/host concept stripped. First real
consumer of T-FO-2.1's shared prose pipeline: new `game/resolveStory.ts` wraps `POOL_TEXTS`/
`renderProse`/`polishProse` from `@funny/shared` into a `Story → { answers, prose }` resolver,
mirroring the server's own `resolveAnswers`/`revealProse` pattern. Reveal-once-per-story: a `seen`
index `Set` plus `RigScene` remounted per index (`key={index}`) so navigating to an unseen story
always gets a fresh `initial` mount, while revisiting a seen one mounts fresh too but with
`reveal={false}` — relies on framer-motion's `initial` prop being read only at mount, not on every
prop change. `App.tsx` wires `isDone(game)` to `EndScreen`; "Play again" reruns `createGame` on the
same seats/language, "Change players" clears `game` back to Home. New `gallery.*`/`end.*` i18n
keys. `ProseText.tsx`, `prose.ts` (`splitProse`) and `art/EndMascots.tsx` copied verbatim from
Funny Multi (same "copy, unmodified" reuse class as `ScrollBox.tsx`/`SourceFooter.tsx`/
`LogoStamp.tsx`).

*T-FO-4.3b* (OQ-4 scope: local canvas export + native share sheet only — no upload/link, no
network call, no video/wobble recording). `components/art/rig/rigGeometry.ts` pulls the
`RIG_LAYERS` position table (previously inline Tailwind position classes in `RigScene.tsx`) out
into numeric `xPct`/`yPct`/`wPct`/`hPct`/`rotate`/`enter` percentages of the 400×300 stage — the
same numbers now drive both the on-screen compositor and the new exporter, rather than a second
hand-derivation that could silently drift. `rigExport.ts` composites a story into a PNG: each rig
layer's Art component is serialized via `renderToStaticMarkup`, given explicit `width`/`height` on
its root `<svg>` (its `className` prop is Tailwind, which has no effect rendered standalone) via
`DOMParser`/`XMLSerializer`, then rasterized through `HTMLImageElement.decode()` off a `data:`
URI. Funny One's picture has no fetchable bitmap URL — unlike Funny Multi's `PictureRef.url` —so
`downloadStory.ts`'s `fetch`/`createImageBitmap` path didn't apply; `recordWobble.ts`'s `new
Image()`/`.decode()` pattern was the fit instead. Layer compositing (including `ctx.translate`/
`ctx.rotate` for the tilted end-stamp) reads `RIG_LAYERS` directly; the prose/name/QR-footer layout
below the rig reuses `downloadStory.ts`'s wrap/measure math unchanged. `share.ts`, `ShareButton.tsx`
and `testutils/canvasStub.ts` copied verbatim from Funny Multi. `StoryGallery` gained Download +
Share buttons (Share hidden where `canShareFiles()` is false, same capability probe as Multi's
gallery); `qrcode`/`@types/qrcode` added to `funny-one-client/package.json`.

**Owed:** none new — the live-reveal eyeball debt carried since Step 26 is closed in Step 31 below,
not duplicated here.

*Full suite: typecheck, lint, `prettier --check` clean; 703/703 tests across all 6 workspaces
(multi-client 190, multi-server 209, one-client 75, shared 190, cloudflare 39), run outside the
sandbox — clean first try, no flakes this run; `npm audit` 0 vulnerabilities. New (one-client):
`components/{ProseText,ShareButton,StoryGallery,StoryGallery.test}.tsx`,
`components/art/EndMascots.tsx`, `components/art/rig/rigGeometry.ts`,
`game/{resolveStory,resolveStory.test}.ts`, `prose.ts`, `rigExport.ts`, `rigExport.test.ts`,
`screens/EndScreen.tsx`, `share.ts`, `testutils/canvasStub.ts`. Changed: `App.tsx`, `App.test.tsx`,
`RigScene.tsx`, `i18n/en.json`, `styles/index.css`, `package.json`. `packages/shared` untouched.*

## Step 31 — Playwright devDependency + live reveal verification (2026-09-24)

**Why this step exists:** closes the "eyeball the live spring reveal" debt carried since Step 26
(Steps 27–29's RESUME notes kept deferring it to T-FO-4.3, the first screen rendering
`reveal={true}`) and the "no project run-skill for driving a browser" gap noted in every RESUME
note since Step 23.

**Shipped:** `playwright` added as a root devDependency (Chromium binary was already cached
locally — no install needed). Used to drive `apps/funny-one-client`'s own dev server headlessly
(standalone `vite` — the client has no server dependency, so the root `concurrently` script isn't
needed) through a full 2-seat game (1 human + 1 virtual) to the end screen, screenshotting the
reveal at ~100–150ms intervals. Confirmed: story 1's reveal stages exactly as `RIG_LAYERS` orders
it — background at t=0, `who`/`with` corner characters by t≈400ms, prop by t≈900ms, `when`-badge +
`why`-bubble by t≈1600ms, tilted `end`-stamp landing last around t≈2000ms; stepping to story 2
("Next story") replays the same staggered sequence from empty; stepping back to story 1 ("Previous
story") renders fully settled immediately, no replay — confirming the reveal-once contract that
`StoryGallery.test.tsx`'s mocked-`RigScene` assertions only exercised indirectly. No console/page
errors beyond the already-known missing-locale-file warning (T-FO-5.1's territory, not a
regression). The driver script itself was a throwaway (written, run, deleted) — not saved as a
repo skill.

**Owed:** no project run-skill/`SKILL.md` committed for this Playwright driver — `/run-skill-
generator` would capture the pattern if a future session wants a durable one.

*No source changes in this step (devDependency + verification only); Step 30's gate run already
covers the code these screenshots exercised. `npm audit` re-run clean (0 vulnerabilities) after the
dependency add.*

---

~~**RESUME HERE (2026-09-24, after Step 31).** Phase FO-4 is **closed** — T-FO-4.3 (both sub-steps)
landed in Step 30, and the live-reveal eyeball debt it inherited from Step 26 closed in Step 31.
Funny One is now a complete local game end to end: setup → round-robin play → end screen with a
browsable, downloadable/shareable story gallery, verified in a real headless browser.

Next agent step: **Phase FO-5** — `T-FO-5.1`, wiring all 15 languages for Funny One's UI catalog
(`steering/funny-one-tasks.md` §Phase FO-5). Pool texts are already shared per D-2, so this is
UI-catalog authoring/wiring only, following Funny Multi's existing 15-language pattern
(`apps/funny-multi-client/src/i18n/*.json`) — no new translation content to invent from scratch,
just port the catalog shape. Funny One currently ships only `en.json`; the boot-time
`console.error` for missing `<code>.json` files names exactly which are left.

Note for whoever runs the gates: `npm test` is flaky under load on this machine — run it with
nothing else going, and re-run any lone timing failure in isolation before treating it as a
regression. Multi-line commit messages must go through `git commit -F <file>`: PowerShell 5.1
mangles here-strings containing double quotes on the way to `git.exe`.

Still open, none blocking: making the repo public before any launch announcement; T-7.1's iPhone
install leg (closes Gate 7); B-8 (Play Protect warning on Android install); the Arm VM retry; a
cosmetic "Render" sweep in code comments; the stray T-4.2 comment in
`apps/funny-multi-server/src/prompt.ts:72`; no repo-committed Playwright run-skill yet (Step 31
used a throwaway driver — see that step's Owed).~~

## Step 32 (task T-FO-5.1a) — UI-language wiring (2026-09-25)

**Why this step exists:** T-FO-5.1 (all 15 languages for Funny One's UI catalog) split into two
gated sub-steps (owner decision 2026-09-25) — nothing in Funny One ever called
`i18n.changeLanguage`, so landing 14 new catalogs alone would have changed nothing a player could
see. This sub-step lands the wiring first, verifiable on its own before the ~550-string catalog
diff (T-FO-5.1b).

**Shipped:** new `apps/funny-one-client/src/i18n/uiLanguage.ts` — `pickInitialLanguage`/
`matchLanguageTag` resolve a boot language from a remembered `localStorage` pick, else
`navigator.languages` (mapping region variants like `es-MX`→`es-419`, `pt-PT`→`pt-br`, legacy
`iw`→`he`), else English; `loadStoredLanguage`/`storeLanguage` wrap `localStorage` in try/catch
so a blocked/private-mode store degrades to "not remembered," not a boot crash. `i18n/index.ts`
now boots via `initialLanguage()` instead of a hardcoded `'en'`. `HomeScreen.tsx`'s single
language picker (previously content-language only) now also calls `i18n.changeLanguage` and
`storeLanguage` on every pick, and pre-selects whatever the UI is already in — the Home/
"Change players" screen and a relaunch both land on the last choice. 12 new tests
(`uiLanguage.test.ts` + 3 in `HomeScreen.test.tsx`); 2 existing `HomeScreen.test.tsx` tests
that read English text after picking Russian were reordered (assert before the click) so they
survive `ru.json` landing in T-FO-5.1b. Owner decision 2026-09-25 recorded as **D-9**
(`funny-one-requirements.md` §2) and in `CLAUDE.md`'s binding RU-names rule: Funny One's
localized product name (`home.title`) is **«Одна Чепуха: по кругу»** in Russian, kept distinct
from Funny Multi's per-language titles; the other 13 languages are deferred to T-FO-5.1b, drafted
and flagged `needs-<code>-review` the same way Funny Multi's machine-drafted catalogs are.
Verified in a real headless browser (Playwright): a phone set to `he-IL` boots right-to-left with
the Israeli flag pre-selected; a phone set to `en-US` boots on English/GB; picking Deutsch and
reloading keeps German. All six gates: typecheck, lint, format:check (Prettier reflowed one new
file), `npm test` (715/715, run outside the sandbox, one-client 75→87), `npm audit` (0
vulnerabilities). CI not yet run — nothing pushed this session until now.

**Owed:** the UI still renders English text everywhere except the language names/flags —
`en.json` is still the only catalog. T-FO-5.1b (14 catalogs: 11 keys lifted verbatim per language
from Funny Multi, 28 drafted and flagged `needs-<code>-review`, ported `catalogs.test.ts`) is
what makes a language pick visibly change the game.

---

~~**RESUME HERE (2026-09-25, after Step 32).** T-FO-5.1a is closed — picking a language on Home
now switches the whole UI and remembers the pick; the boot language follows the device locale on
first launch. Only `en.json` exists, so today every language still renders English text (bar
names/flags in the picker itself).

Next agent step: **T-FO-5.1b** — the 14 missing UI catalogs (`steering/funny-one-tasks.md`
§Phase FO-5). 11 of Funny One's 39 keys already exist verbatim, same path and English text, in
every one of Funny Multi's 15 catalogs (`round.pick/optionsLabel/scrollHint/submit/
submitDisabled/submitted`, `gallery.prev/next/shareButton`, `home.gameRules`, `footer.source`) —
lift those per language for free. The other 28 need drafting, flagged `needs-<code>-review` like
Funny Multi's machine-drafted catalogs (see any of `apps/funny-multi-client/src/i18n/de.json`
etc. for the `_note` convention — the wording there cites a `CONTRIBUTING.md` that does not exist
in this repo; point the new ones at `docs/` instead, or drop the citation). RU's `home.title` is
fixed by D-9: «Одна Чепуха: по кругу». Port `apps/funny-multi-client/src/i18n/catalogs.test.ts`
into Funny One's `i18n/` folder, dropping the `questions`/`errors`/`round.placeholder` assertions
(Funny One has no server-driven questions array, no `ErrorCode` union, no free-text answers).
In-browser check once catalogs land: `he` for RTL layout on screens Funny Multi never had
(`HandoffScreen`, the seat-list rows, `EndScreen`'s two buttons), `de`/`ta` for text overflow
(both ran long in Funny Multi's own layouts), and the RU home header specifically — «Одна Чепуха:
по кругу» is the longest title in the set.

Note for whoever runs the gates: `npm test` is flaky under load on this machine — run it with
nothing else going, and re-run any lone timing failure in isolation before treating it as a
regression. Multi-line commit messages must go through `git commit -F <file>`: PowerShell 5.1
mangles here-strings containing double quotes on the way to `git.exe`.

Still open, none blocking: making the repo public before any launch announcement; T-7.1's iPhone
install leg (closes Gate 7); B-8 (Play Protect warning on Android install); the Arm VM retry; a
cosmetic "Render" sweep in code comments; the stray T-4.2 comment in
`apps/funny-multi-server/src/prompt.ts:72`; no repo-committed Playwright run-skill yet (Step 31
used a throwaway driver — see that step's Owed).~~

## Step 33 (task T-FO-5.1b) — 14 UI catalogs, closes Phase FO-5 (2026-09-25)

**Why this step exists:** T-FO-5.1a wired the picker to `i18n.changeLanguage`; the 14 remaining
catalogs are what makes a language pick actually render translated text. Closes Phase FO-5.

**Shipped:** `apps/funny-one-client/src/i18n/{de,fr,ru,id,it,zh,ja,ko,pt-br,es-419,es-es,uk,he,
ta}.json` — 39 keys × 14 languages. 13 keys (11 named in Step 32's note, plus `home.start` from
Multi's `lobby.startGame` and `gallery.storyBy` modulo a `{{nickname}}`→`{{name}}` rename, both
found while diffing rather than drafted) were lifted verbatim per language from Funny Multi's
catalogs; the other 26 were drafted by two parallel Sonnet subagents and flagged
`needs-<code>-review`, with the citation of the non-existent `CONTRIBUTING.md` dropped
(owner decision 2026-09-25; Funny Multi's catalogs still cite it —
left as a follow-up). `ru.json` is flagged like the rest (owner decision) except for
`home.title`, fixed by D-9. `catalogs.test.ts` ported from Funny Multi's, dropping the
`questions`/`errors`/`round.placeholder` assertions Funny One has no equivalent of; added a check
that `ru.json`'s `home.title` stays D-9's exact string.

New `scripts/funny-one-screens.mjs` (+ `.claude/skills/run-funny-one/SKILL.md`, owner decision —
committed rather than thrown away this time, since FO-6's deploy verification will want it too):
starts Funny One's own Vite dev server, plays a full game in a headless phone-sized Chromium once
per language, screenshots every screen type, and flags any element narrower than its content or a
horizontally-scrolling page. Run across all 15 languages, it caught two real bugs, both fixed
this step:
- `pt-br`/`es-es` rendered English throughout — i18next's default `lowerCaseLng` rewrote them to
  `pt-BR`/`es-ES` before the resource lookup, missing the file and silently falling back.
  `i18n/index.ts` now sets `lowerCaseLng: true`; new `i18n/index.test.ts` renders `home.subtitle`
  in all 15 languages and asserts it matches that language's own catalog (fails for exactly
  `pt-br`/`es-es` with the fix reverted).
- Hebrew's gallery prev/next buttons (◀ ▶) didn't mirror under `dir="rtl"` — flex already swaps
  which button sits on which side, but the glyphs stayed pointing the original way.
  `StoryGallery.tsx`'s arrows now wrap in `rtl:-scale-x-100`.

Verified in-browser across all 15 languages (not just `he`/`de`/`ta`/`ru` as originally scoped):
every language reaches the end screen with 0 console/page errors and 0 overflow; RU's two-line
home title renders fully; Hebrew's mirrored screens (handoff, seat rows, end buttons) read
correctly, including the corrected gallery arrows. All six gates: typecheck, lint, format:check,
`npm test` (735/735, up from 715, run outside the sandbox), `npm audit` (0 vulnerabilities). CI
not yet run — nothing pushed this session until now.

**Owed:** Funny Multi carries the same two bugs this step found in Funny One (`pt-br`/`es-es`
falling back to English, Hebrew's gallery arrows not mirroring) — not yet fixed there. The 13
`home.title`s besides `en`/`ru` are machine-drafted and unreviewed by a native speaker, same as
Funny Multi's catalogs always have been. Default seat names ("Player 1", "Bot 1" in
`HomeScreen.tsx`) are hardcoded English in every language, not catalog-driven — not in this
task's scope, flagged during the session as a possible follow-up.

---

~~**RESUME HERE (2026-09-25, after Step 33).** Phase FO-5 is **closed** — all 15 languages now
render translated UI text end to end, verified in a real headless browser with 0 errors and 0
overflow. `scripts/funny-one-screens.mjs` is a repo-committed run-skill any future Funny One
screen work can reuse.~~ Carried forward: the two Funny Multi bugs below are fixed in Step 34.

## Step 34 — Funny Multi: `pt-br`/`es-es` fallback and Hebrew gallery-arrow mirroring (2026-09-26)

**Shipped:** the two bugs Step 33 found and fixed in Funny One turned out to have the identical
root cause in Funny Multi, owed since that step. `apps/funny-multi-client/src/i18n/index.ts` gets
the same `lowerCaseLng: true` (i18next was rewriting `pt-br`/`es-es` to `pt-BR`/`es-ES`, missing
the resource and silently falling back to English); `RoomGallery.tsx`'s ◀ ▶ prev/next buttons now
wrap in `rtl:-scale-x-100` so they mirror under Hebrew. `i18n/index.test.ts` ported from Funny
One's — asserts every one of the 15 catalogs renders `home.subtitle` from its own JSON; fails for
exactly `pt-br`/`es-es` with the fix reverted, confirmed both ways this session.

No in-browser verification this step (Funny Multi needs a live server + room to reach a gallery
screen, unlike Funny One's local rig) — the fix is the same one-liner already verified in-browser
in Funny One. All six gates: typecheck, lint, format:check, `npm test` (750/750, up from 735, run
outside the sandbox), `npm audit` (0 vulnerabilities). CI checked after push together with Step 35.

**Owed:** none.

## Step 35 (task T-FO-6.1) — Funny One: full precache, real airplane-mode playthrough (2026-09-26)

**Shipped:** Funny One reaches genuine offline-first (FO-IMG-2). Built for the real deploy path
(`BASE_PATH=/funny1-game`) and audited with two new scripts:

- `scripts/funny-one-play.mjs` — the play-a-full-game driver factored out of
  `funny-one-screens.mjs` so both it and the new offline check share one playthrough.
- `scripts/funny-one-offline.mjs` — builds, serves with `vite preview`, plays a full game online
  while asserting zero cross-origin requests, then kills the server, takes the browser context
  offline, opens the app cold, plays a second full game, exports a story picture (the lazily
  loaded QR chunk), and checks the Fredoka font actually loaded from cache. Run across `en`/`he`
  (Hebrew exercises both the RTL layout and a different font subset).

That audit found and this step fixed four real bugs, none caught by the existing browser
screenshots (Step 33) because none of them needed the network gone to reproduce them wrong, or in
QR export's case, a real (non-stubbed) canvas:

- **The one runtime network call left:** `index.html` loaded Fredoka from `fonts.googleapis.com`.
  Self-hosted now — `public/fonts/fredoka-{latin,latin-ext,hebrew}.woff2` (43 KB, the three
  subsets Fredoka actually ships; no Cyrillic/Tamil/CJK coverage, so those languages fall back to
  `system-ui` exactly as before) plus `OFL.txt`, wired via `@font-face` in `styles/index.css`.
- **`index.html` itself was never precached.** `vite.config.ts`'s `globPatterns` overrides the
  plugin's default and had dropped `html` (and now `woff2` for the fonts above) — confirmed by
  building with the old pattern and finding zero `index.html` entries in the service worker's
  precache manifest, i.e. an installed app couldn't have opened offline at all.
- **First visit reloaded itself mid-setup.** `swReload.ts`'s `controllerchange` listener fires the
  first time a service worker claims the page (`clientsClaim`), not just on a later update; the
  once-per-session guard copied from Funny Multi stopped it looping but still reloaded once,
  wiping whatever seats/players were mid-setup. Now gated on `navigator.serviceWorker.controller` having existed before the event, so
  it only fires for a genuine update. New `swReload.test.ts`; fails on the pre-fix code.
- **Story export never actually worked in a browser.** `rigExport.ts`'s `sizedSvgDataUri` builds a
  standalone `data:image/svg+xml` from each rig-art component's markup, but none of the 112 art
  components (nor `renderToStaticMarkup`) emit an `xmlns` — valid for SVG inlined in HTML, not for
  a freestanding SVG document, which `HTMLImageElement.decode()` then rejects with "The source
  image cannot be decoded". Step 30's unit tests used a canvas stub and couldn't see it. Now adds
  the namespace when missing; new tests in `rigExport.test.ts` cover both cases (missing and
  already-present), fail on the pre-fix code.

Verified in-browser (not just the unit regressions): both `en` and `he` reach the end screen with
0 errors in both the online and airplane passes, all airplane-pass requests served from cache
(21–22 per language), Fredoka reports loaded fonts in both languages, and the exported PNG
downloads successfully offline — visually inspected the Hebrew export and it's complete (art,
translated text, font, QR). `funny-one-screens.mjs` still passes for `en`/`he` after the shared
extraction. All six gates: typecheck, lint, format:check, `npm test` (754/754, run outside the
sandbox), `npm audit` (0 vulnerabilities). CI not yet run — nothing pushed this session until now.

**Owed:** Funny Multi has the same first-visit-reload bug in its own `swReload.ts` — not yet
fixed there. A mid-game reload on a real update
(not just first install) would still wipe the game in progress in Funny One too — not in this
task's scope, flagged as a possible follow-up. The exported picture's Hebrew paragraph renders
left-to-right rather than right-to-left (canvas `ctx.direction` isn't set) — cosmetic, pre-existing
since Step 30, not caused or fixed by this step. T-FO-6.1's checkbox stays unticked below: it also
called for a device session, which is a real-phone airplane-mode play test this session didn't
have hardware for — the scripted browser-level equivalent above is what's done.

---

~~**RESUME HERE (2026-09-26, after Step 35).** T-FO-6.1's automated half is done — Funny One is a
genuine offline-first PWA, verified by a real online+airplane browser playthrough in two
languages including an offline story export. Not yet done: an actual device session (see Owed).
Also fixed this session: Funny Multi's `pt-br`/`es-es` and Hebrew-arrow bugs (Step 34), closing
last step's carried-forward item.

Next agent step: **T-FO-6.2** — deploy Funny One's static build under `/funny1-game` on the
existing Oracle VM's Caddy (`steering/funny-one-tasks.md` §Phase FO-6). Owner decisions already
made for this step: ship with Funny Multi's placeholder icons (swap before any announcement, not
before deploy); point `sourceUrl.ts`'s QR/label at the live `/funny1-game/` URL instead of the
still-private GitHub repo (wording changes in all 15 catalogs' `gallery`-adjacent source-label
string — grep for it, don't assume the key name). Needs: a second `handle /funny1-game/*` block in
`deploy/caddy/Caddyfile`, a read-only static-file volume on the `caddy` service in
`docker-compose.yml`, and a new `deploy/ship-funny-one.sh` (build with `BASE_PATH=/funny1-game`,
scp `dist/` to the VM, curl-verify). No new container or image stream — this is a static bundle.
Once live, an actual phone in airplane mode should confirm T-FO-6.1's real device-session leg
before Phase FO-6 is called closed; the owner will need to do the airplane-mode part by hand.

Note for whoever runs the gates: `npm test` is flaky under load on this machine — run it with
nothing else going, and re-run any lone timing failure in isolation before treating it as a
regression. Multi-line commit messages must go through `git commit -F <file>`: PowerShell 5.1
mangles here-strings containing double quotes on the way to `git.exe`.

Still open, none blocking: making the repo public before any launch announcement; T-7.1's iPhone
install leg (closes Gate 7); B-8 (Play Protect warning on Android install); the Arm VM retry; a
cosmetic "Render" sweep in code comments; the stray T-4.2 comment in
`apps/funny-multi-server/src/prompt.ts:72`; Funny Multi's own first-visit `swReload.ts` reload bug
(see Step 35 Owed); a mid-game reload-on-update risk in both clients' `swReload.ts`; the exported
story picture's Hebrew text rendering LTR instead of RTL; all non-`en`/`ru` `home.title`s in both
clients await native-speaker review.~~ Carried forward: T-FO-6.2 shipped in Step 36, the Funny Multi `swReload.ts` bug in Step 37, the device leg in Step 38.

## Step 36 (task T-FO-6.2) — Funny One live under `/funny1-game` (2026-09-26)

**Shipped:** Funny One is live at `https://www.staging-oursharedcode.com/funny1-game/`, served
as static files by the Caddy already fronting Funny Multi — no container, image or secret.

- `deploy/caddy/Caddyfile` — `redir /funny1-game` → `/funny1-game/` and a
  `handle /funny1-game/*` block (`uri strip_prefix`, `root /srv/static/funny-one`, `try_files`,
  `file_server`). Cache headers: `no-cache` for `/`, `index.html`, `sw.js`, `registerSW.js` and
  the manifest, so an installed copy picks up a new deploy; `immutable` for hashed `assets/`.
  Header matchers use the full, unstripped path — `header` runs before `uri` in Caddy's
  directive order.
- `docker-compose.yml` — `./static:/srv/static:ro` on `caddy`. The parent is mounted, not
  `funny-one/`: a bind mount pins its starting inode, so the script's directory swap would
  otherwise go unseen until a Caddy restart.
- `deploy/ship-funny-one.sh` — builds with `BASE_PATH=/funny1-game`, tar-streams `dist/` into
  `static/funny-one.new` and swaps it in, copies compose + Caddyfile, `up -d caddy` plus an
  explicit `caddy reload` (a changed bind-mounted file isn't picked up by `up` alone — the same
  latent gap exists in `deploy/ship.sh`), then curl-checks the page, `sw.js`, manifest, redirect
  and Funny Multi's `/health`. `DEPLOYMENT.md` §2c; `/static/` gitignored.
- Owner decisions from the plan: the footer link and the exported picture's QR/URL now point at
  the game, not the private GitHub repo — `sourceUrl.ts` → `gameUrl.ts`, derived at runtime
  (`location.origin` + `BASE_URL`) so the staging domain isn't baked into shared pictures and a
  self-hoster's copy points at itself. `footer.source` ("Source on GitHub") is replaced by
  `footer.gameLink` ("Link to this game", footer, plain link icon instead of the GitHub mark) and
  `footer.playYourself` ("Play it yourself", export label) in all 15 catalogs, each in its
  catalog's register (voseo in `es-419`, informal in `ru`/`uk`, plural in `he`). New
  `gameUrl.test.ts`.

Verified: the real Caddyfile in a local `caddy:2` container (301/200/404 and all three cache
headers); `funny-one-offline.mjs` for `en`/`he`/`ru` (all airplane requests from cache; the `ru`
export visually checked — new label, runtime URL); then live: page/`sw.js`/manifest 200,
redirect 301, `no-cache` on `sw.js`, index references `/funny1-game/assets/`, Funny Multi
`/health` 200. Gates: typecheck, lint, format:check, `npm audit` (0), `npm test` 758/758 — the
server's real-socket suite threw a different lone timing failure on two full runs and passed
twice run alone (known flake; server untouched). CI runs on push.

Also this session: SSH to the VM timed out — the owner's home IP had changed. Re-ran
`deploy/oci/network.py <home IP>` (idempotent) to update the port-22 rule. The deploy was
run by the owner from a Git Bash terminal: the agent's attempt was refused by the auto-mode
classifier, and the chat panel's `!` prefix doesn't execute in the VS Code extension.

**Owed:** a pre-existing `caddy fmt` warning (blank line after the Caddyfile's header comment),
cosmetic; `deploy/ship.sh`'s missing `caddy reload` (above); real icons before any announcement
(owner decision: placeholders are fine for deploy).

## Step 37 (task T-FO-6.2a) — Funny Multi: no reload on first visit (2026-09-26)

**Shipped:** Step 35's fix ported to `apps/funny-multi-client/src/swReload.ts` — the
`controllerchange` fired by the first `clientsClaim` no longer reloads the page (which wiped a
room mid-setup as soon as the precache finished); only a page that already had a controller
reloads, once. New `swReload.test.ts` (same shape as Funny One's), confirmed failing on the
pre-fix code.

**Owed:** a mid-game reload on a _real_ update still wipes a game in progress, in both clients —
unchanged, still flagged.

## Step 38 (task T-FO-6.1) — Funny One: real-phone airplane-mode playthrough (2026-09-26)

**Shipped:** T-FO-6.1's owed leg. The owner installed Funny One on a Samsung phone from the live
URL, turned airplane mode on, played a full Russian game to the end screen (screenshot: airplane
icon in the status bar, rig art and prose rendered) and exported a story picture successfully.
T-FO-6.1 ticked; **Phase FO-6 closed.**

**Owed:** nothing for this task. Only Russian was played on the phone — the 15-language check on
a real device belongs to Gate FO.

---

~~**RESUME HERE (2026-09-26, after Step 38).** Phase FO-6 is **closed** — Funny One is live at
`https://www.staging-oursharedcode.com/funny1-game/` and proven offline on a real phone.

Next agent step: **T-FO-7.1** — the device acceptance session (`steering/funny-one-tasks.md`
§Phase FO-7), modelled on `docs/ACCEPTANCE.md`. Gate FO needs, on a real phone: a full game in
airplane mode (done in Step 38 for `ru` — decide whether it counts or is repeated inside the
scripted session), all 15 languages rendering, and the six gates clean. Agent's part: write the
Funny One acceptance checklist (one language per line, with what to look for — RTL in `he`,
overflow in `de`/`ta`, fallback fonts in `ja`/`ko`/`zh`) and pre-check each language headlessly
with `scripts/funny-one-screens.mjs` against the live URL, so the phone pass only confirms.
Owner's part: the phone pass.

Note for whoever runs the gates: `npm test` is flaky under load on this machine — run it with
nothing else going, and re-run any lone timing failure in isolation before treating it as a
regression. Multi-line commit messages must go through `git commit -F <file>`. SSH to the VM is
allowed only from the owner's home IP; when it times out, re-run `deploy/oci/network.py <ip>`
(current IP from `curl https://api.ipify.org`). Production deploys are run by the owner in a Git
Bash terminal — the agent's auto mode refuses them.

Still open, none blocking: making the repo public before any launch announcement; real Funny One
icons before any announcement; T-7.1's iPhone install leg (closes Gate 7); B-8 (Play Protect
warning on Android install); the Arm VM retry; a cosmetic "Render" sweep in code comments; the
stray T-4.2 comment in `apps/funny-multi-server/src/prompt.ts:72`; `deploy/ship.sh` lacks a
`caddy reload` (Step 36); a mid-game reload-on-update risk in both clients' `swReload.ts`; the
exported story picture's Hebrew text rendering LTR instead of RTL; all non-`en`/`ru`
`home.title`s in both clients await native-speaker review.~~ *(carried — see Step 39 below.)*

## Step 39 (task T-FO-7.1) — Funny One: acceptance doc + 15-language headless pre-check (2026-09-27)

**Shipped:** the agent's half of T-FO-7.1. `scripts/funny-one-screens.mjs` gained a `--url`
flag so it can drive a deployed build instead of only a local dev server. All 15 languages
played a full game headlessly against the live `/funny1-game/` URL at 360px: 0 overflow hits,
0 console errors, `he` reports `dir=rtl`. New `docs/ACCEPTANCE_FUNNY_ONE.md`, modelled on
`docs/ACCEPTANCE.md`: Part A (install), Part B (one full online game), Part C (offline — Step
38's airplane-mode Russian playthrough recorded as a pass per owner decision 2026-09-27, plus
one force-close re-check), Part D (six languages to eyeball on the phone: `ru`/`en`/`he`/`ta`/
one of `ja`/`ko`/`zh`/`de`), and a results table. Owner decisions this session: Step 38's
offline pass counts for Gate FO (no repeat needed); the pre-check hits the live URL, not local
dev; six languages get a phone pass, the other nine rest on headless; the maskable-icon check
(A3) is marked deferred until real icons ship, not waived — it stays required before any
announcement.

**Owed:** the owner's phone pass through `docs/ACCEPTANCE_FUNNY_ONE.md` — T-FO-7.1 stays
unticked and Gate FO stays open until that session's results are recorded.

---

~~**RESUME HERE (2026-09-27, after Step 39).** T-FO-7.1's agent half is done; the phone session is
next, run by the owner alone (no agent needed — Funny One has no server to flip). Fill in
`docs/ACCEPTANCE_FUNNY_ONE.md`'s results table on the phone; once every row is pass/deferred,
tell the next agent so it can tick T-FO-7.1, close Gate FO and Phase FO-7, move the task's block
to `steering/tasks-done.md`, and start Phase S-3 (Funny One's store-app replicate of S-1/S-2,
`steering/funny-one-tasks.md`).

Note for whoever runs the gates: `npm test` is flaky under load on this machine — run it with
nothing else going, and re-run any lone timing failure in isolation before treating it as a
regression. Multi-line commit messages must go through `git commit -F <file>`. SSH to the VM is
allowed only from the owner's home IP; when it times out, re-run `deploy/oci/network.py <ip>`
(current IP from `curl https://api.ipify.org`). Production deploys are run by the owner in a Git
Bash terminal — the agent's auto mode refuses them.

Still open, none blocking: making the repo public before any launch announcement; real Funny One
icons before any announcement (also blocks A3 in the new acceptance doc); T-7.1's iPhone install
leg (closes Gate 7, Funny Multi); B-8 (Play Protect warning on Android install, both games); the
Arm VM retry; a cosmetic "Render" sweep in code comments; the stray T-4.2 comment in
`apps/funny-multi-server/src/prompt.ts:72`; `deploy/ship.sh` lacks a `caddy reload` (Step 36); a
mid-game reload-on-update risk in both clients' `swReload.ts`; the exported story picture's
Hebrew text rendering LTR instead of RTL; all non-`en`/`ru` `home.title`s in both clients await
native-speaker review.~~ *(carried — see Step 40 below.)*

## Step 40 (task T-9.2) — `cloudflare/pregenerate.mjs`: the library pre-generator, code and tests (2026-09-27)

**Shipped:** the agent's half of T-9.2. `cloudflare/pregenerate.mjs` walks every combination of
the four `VISUAL_SLOTS` (10⁴ with today's pools, generic in the pool sizes), builds each prompt
with the server's own `buildPrompt` from `apps/funny-multi-server/dist` so the R2 keys are the
game's bytes, probes `/exists` and calls `/generate` only on a miss. Resumable by construction,
≤ 4 requests in flight, 429/5xx/network errors retried with exponential backoff (1 s → 60 s, six
attempts), any other non-200 fatal — stop taking new work, let the in-flight calls settle, exit
1. `--dry-run` probes only (free); `--limit N` caps generations, counted before the await so
parallel workers cannot overshoot. Progress every 100, summary with an ≈ $0.001/image estimate.
`npm run pregenerate -w cloudflare` builds shared + server first. `cloudflare/pregenerate.test.js`
(11 tests against a fake Worker): exactly 10⁴ distinct prompts matching `buildPrompt`; skip-
existing; second run generates nothing; dry run never hits `/generate`; `--limit` holds under
concurrency; peak in-flight is exactly 4; backoff sequence 1 s, 2 s, 1 s; a 401 stops after one
probe; retry budget exhausted → fatal; a `/generate` that raced a live game to the image counts
as existed. Gates: typecheck, lint, format:check, `npm test` (5 workspaces, all green), `npm
audit` 0 vulnerabilities. Also this step: `local_docs/tests/` gitignored (owner decision
2026-09-28 — phone screenshots stay local; the acceptance docs carry the results).

**Owed:** the production run. A `--dry-run` against the live Worker stopped correctly on its
first probe with 403 — the local `.env` secret is not production's — so there is no live proof
yet. The real run needs T-9.1's paid Workers AI plan (deferred) plus the production
`CLOUDFLARE_WORKER_URL`/`CLOUDFLARE_WORKER_SECRET` in a Git Bash shell: `--dry-run`, then
`--limit 5`, then the full run on a quiet day (every miss bumps the Worker's daily counter). T-9.2
stays unticked until R2 holds 10⁴ objects.

## Step 41 (task T-9.1) — support rails registered: PayID, Lightning, Sponsors tiers (2026-09-28)

**Shipped:** owner ops, recorded under T-9.1 in `steering/tasks.md`. PayID
`funny@oursharedcode.com`, bank displays **MARK WEB TOOLS**. Lightning
`curvyhockey439@walletofsatoshi.com`, verified resolving via LNURL-pay. GitHub Sponsors: three
one-time tiers $1/$3/$5 published on `github.com/sponsors/oursharedcode`, verified via GraphQL.
Decisions on the way: Strike was the first choice (direct AUD withdrawal) but its app is not
offered in Play AU and web sign-up hands off to the app for ID checks, so Wallet of Satoshi
(Australian, custodial) was chosen; the random address is published as-is — a custom name costs
10 LN transactions plus ≥ 100k sats on-chain, and a branded LNURL proxy on our own domain was
judged cosmetic and dropped; cash-out is Lightning → Kraken → AUD, never on-chain.

**Owed:** the paid Workers AI plan — deferred by the owner 2026-09-28. T-9.1 stays unticked on
that one item; it gates T-9.2's production run and Gate 9's "library complete" leg, nothing else.

---

~~**RESUME HERE (2026-09-28, after Step 41).** Next is **T-9.3** (server: `DEPLOYER_PAYID`,
`DEPLOYER_PAYID_NAME`, `DEPLOYER_SPONSORS_URL`, `DEPLOYER_LIGHTNING_ADDRESS` → the config
endpoint's `support` object, never in a socket event; tests unset → nulls, set → passed through)
— every value is now known (Step 41), so T-9.3 and then T-9.4 (the `SupportScreen`) can land
without waiting on the paid plan. Two owner items run in parallel and block nothing here: the
Funny One phone pass through `docs/ACCEPTANCE_FUNNY_ONE.md` (closes Gate FO, unblocks Phase
S-3), and the paid Workers AI plan followed by T-9.2's production run (`--dry-run`, `--limit 5`,
full). Owner decision still pending from the 2026-09-27 morning plan: which track after Gate FO
— finish Phase 9, or S-1/S-2, or S-3.

Note for whoever runs the gates: `npm test` is flaky under load on this machine — run it with
nothing else going, and re-run any lone timing failure in isolation before treating it as a
regression. Multi-line commit messages must go through `git commit -F <file>`. SSH to the VM is
allowed only from the owner's home IP; when it times out, re-run `deploy/oci/network.py <ip>`
(current IP from `curl https://api.ipify.org`). Production deploys are run by the owner in a Git
Bash terminal — the agent's auto mode refuses them. The local `.env`'s Worker secret is not
production's: any live Worker call from this PC needs the production pair exported first.

Still open, none blocking: making the repo public before any launch announcement; real Funny One
icons before any announcement (also blocks A3 in `docs/ACCEPTANCE_FUNNY_ONE.md`); T-7.1's iPhone
install leg (closes Gate 7, Funny Multi); B-8 (Play Protect warning on Android install, both
games); the Arm VM retry; a cosmetic "Render" sweep in code comments; the stray T-4.2 comment in
`apps/funny-multi-server/src/prompt.ts:72`; `deploy/ship.sh` lacks a `caddy reload` (Step 36); a
mid-game reload-on-update risk in both clients' `swReload.ts`; the exported story picture's
Hebrew text rendering LTR instead of RTL; all non-`en`/`ru` `home.title`s in both clients await
native-speaker review.~~ *(carried — see Step 42 below.)*

## Step 42 — `undici` 7.29.0 → 7.30.0: `npm audit` clean again (2026-09-29)

**Shipped:** a lockfile-only bump, found while running T-9.3's gates and not caused by that
step's diff. `npm audit` reported one moderate advisory, GHSA-3wwx-pv8p-q78v (denial of service,
`undici` 7.28.0–7.29.0). `undici` is in the tree only through `jsdom@28.1.0`, a dev dependency
of the Funny Multi client's tests, and `jsdom`'s declared range `^7.21.0` already admits the
fixed release — so `npm audit fix` changed three lines of `package-lock.json` (version, resolved
URL, integrity hash) and nothing else; no `package.json` changed. Production was never exposed:
`npm audit --omit=dev` was clean before the bump, and the runtime image installs with
`--omit=dev`. `npm audit signatures` verifies the new tree. Owner decision 2026-09-29: fix now,
in its own commit, rather than carry a known advisory through the rest of Phase 9. An
`overrides` pin and a `jsdom` major bump were considered and rejected — an in-range fix needs
neither, and an override would outlive its reason.

**Owed:** nothing. Noted on the way: CI (`.github/workflows/ci.yml`) has no `npm audit` step, so
that gate is local-only. Adding one is an owner decision — it would also turn CI red on a day
nobody touched the code.

## Step 43 (task T-9.3) — `GET /config`: the support rails' config surface (2026-09-29)

**Shipped:** T-9.3, closed. The "config endpoint" that the task and design §10.2 assumed did
not exist — `donateUrl` has always travelled in the `lobby:update` broadcast (flagged at Step
17). Owner decision 2026-09-29: a new REST route, not a wider socket payload, because the Home ♥
has to show before any room exists. `GET ${base}config` returns `{ support: { payId, payIdName,
sponsorsUrl, lightningAddress, donateUrl } }`, each `string | null`, built once at boot from the
four new `DEPLOYER_*` vars plus `DEPLOYER_DONATE_URL`; an empty value counts as unset, which is
what copying `.env.example` untouched gives. `SupportConfig` is exported from `@funny/shared`
for T-9.4's client. Design §10.2 corrected. Five tests: unset → nulls; empty → nulls; set →
passed through; mounted under the base path (root `/config` is 404); and the socket guarantee —
with all four rails set, two real sockets go through a create and a join while every event and
both acks are recorded, and neither a rail value nor a rail field name appears. That test was
proven non-vacuous by a deliberate leak into `lobby:update`, since reverted. Test values are
made-up `example` addresses, never the real rails. Two defects caught in review and fixed before
logging: the route read the environment on every request although the design says "once at
boot", and the socket test checked one `lobby:update` where the task says "any socket event".
Verified on the built server under `BASE_PATH=funny37-game`: `/funny37-game/config` → 200
`application/json`, root `/config` → 404. Gates: typecheck, lint, format:check, `npm test` (5
workspaces, 774 tests, all green), `npm audit` 0 vulnerabilities. No in-browser check: nothing
consumes the route until T-9.4.

**Owed:** `lobby:update` still carries `donateUrl` — the move to `/config` is filed as T-9.4a
and lands with the `SupportScreen`, when the socket test extends to `DEPLOYER_DONATE_URL`.
`DEPLOYMENT.md` does not describe the four variables yet (T-9.5; `.env.example` and README
already name them). Production serves `/config` only after the next deploy.

---

## Step 44 (task T-9.4, T-9.4a) — support screen: Home ♥, end screen, tap-to-copy (2026-09-29)

**Shipped:** T-9.4 and T-9.4a, both closed and landed together as filed. `SupportScreen`:
PayID → Sponsors → Lightning → donate URL, each row conditional on its field being set;
PayID row states "your bank will display: <name>"; Sponsors row carries the "choose one-time"
hint; Lightning row is a `lightning:` link plus a QR rendered by the existing `QRCode`
component (owner decision: reuse over vendoring a new canvas encoder — design §10.2 corrected);
copy buttons use `navigator.clipboard.writeText` with a `textarea`/`execCommand('copy')`
fallback and a 1.5 s "Copied!" flash; header states the gift is voluntary, nothing owed. Entry
points: a small ♥ in Home's corner (`hasAnyRail` gates it — hidden with no rail set) and a
button on the end screen replacing the old bare donate link. All support strings in the 15
locale catalogs. T-9.4a: `donateUrl` dropped from `LobbyUpdatePayload` and `broadcastLobby`;
`App.tsx`, `HomeScreen` and `EndScreen` now read all five rails from one source, the `GET
/config` route T-9.3 built; T-9.3's socket-leak test extended to set `DEPLOYER_DONATE_URL` too
and assert it never reaches a socket event. `App.tsx` fetches `${base}config` once at mount,
shape-checked (`data?.support`) rather than `res.ok`-checked, so production's pre-deploy
`index.html`-at-200 response is treated the same as offline — no rails, no ♥ — matching the
RESUME note's plan.

Found and fixed along the way: the mount-time fetch used a same-origin relative URL, which in
dev (client on :5173, server on :3000, per T-8.1's existing split) always resolved against
Vite's own dev server and silently never reached the API — the support feature was broken in
every local dev session while working in production, where the origins coincide. Generalized
`socket.ts`'s existing inline dev/prod split into `basePath.ts`'s new `serverOrigin()`, used by
both `socket.ts` (replacing its old inline constant) and the new fetch call. Covered by a test
in `basePath.test.ts`. Confirmed by direct `curl` comparison of `:3000/config` vs `:5173/config`
before writing the fix, not just by the Playwright check below.

Gates: typecheck, lint, format:check clean. `npm test`, run outside the sandbox: client 225/225,
server 214/214, shared 190/190, cloudflare 50/50, all green. `funny-one-client` showed 3 timing
failures on the full run (`App.test.tsx`, `StoryGallery.test.tsx`) — this session never touched
that workspace; re-run alone it was 113/113, confirming the documented load-flakiness rather
than a regression. `npm audit`: 0 vulnerabilities (run before the `serverOrigin()` fix, which
added no dependency). In-browser pass via headless Playwright plus manual `curl`: no-rail case
clean at desktop 1280×800, mobile 360×740, and `he` (RTL) — no ♥ in any of the three; with-rail
case at the same three — ♥ present, opens to the correct PayID/donate rows, Close leaves the ♥
in place — confirmed both before and after the `serverOrigin()` fix (the fix being what made the
with-rail case observable in dev at all).

**Owed:** T-9.4's "gated off in store-shell builds" clause — not built. Owner decision this
session (recommendation, approved): no shell build exists yet to gate against (B-1/B-2 are still
Post-v1 backlog), so a flag today would gate nothing; deferred to whichever of B-1/B-2 lands
first. Noted on both `steering/tasks.md`'s B-1/B-2 bullets and design.md's store-shell line.
T-9.5 (docs: README, `.env.example`/DEPLOYMENT.md, ACCEPTANCE.md) not started. Gate 9's real-
money device pass (PayID, Sponsors, Lightning, on desktop and Android) not run — needs the owner
to hold the device and make real transfers.

---

~~**RESUME HERE (2026-09-29, after Step 44).** Next is **T-9.5** (docs: README "Support" and "Why
no card payments" paragraphs, `.env.example` + DEPLOYMENT.md's four `DEPLOYER_*` variables, an
ACCEPTANCE.md support-screen row). After that, Gate 9 itself needs the owner in the loop: the
real-money device pass (a real $1 PayID transfer arrives under the displayed name, a $1
Sponsors payment, a Lightning invoice from a second wallet — desktop and Android). Two owner
items still run in parallel and block nothing here: the Funny One phone pass through
`docs/ACCEPTANCE_FUNNY_ONE.md` (closes Gate FO, unblocks Phase S-3), and the paid Workers AI
plan followed by T-9.2's production run (`--dry-run`, `--limit 5`, full).

Note for whoever runs the gates: `npm test` is flaky under load on this machine — run it with
nothing else going, and re-run any lone timing failure in isolation before treating it as a
regression. Multi-line commit messages must go through `git commit -F <file>`. SSH to the VM is
allowed only from the owner's home IP; when it times out, re-run `deploy/oci/network.py <ip>`
(current IP from `curl https://api.ipify.org`). Production deploys are run by the owner in a Git
Bash terminal — the agent's auto mode refuses them. The local `.env`'s Worker secret is not
production's: any live Worker call from this PC needs the production pair exported first.

Still open, none blocking: making the repo public before any launch announcement; real Funny One
icons before any announcement (also blocks A3 in `docs/ACCEPTANCE_FUNNY_ONE.md`); T-7.1's iPhone
install leg (closes Gate 7, Funny Multi); B-8 (Play Protect warning on Android install, both
games); the Arm VM retry; a cosmetic "Render" sweep in code comments; the stray T-4.2 comment in
`apps/funny-multi-server/src/prompt.ts:72`; `deploy/ship.sh` lacks a `caddy reload` (Step 36); a
mid-game reload-on-update risk in both clients' `swReload.ts`; the exported story picture's
Hebrew text rendering LTR instead of RTL; all non-`en`/`ru` `home.title`s in both clients await
native-speaker review; whether CI should run `npm audit` (owner decision — a local gate today).~~ *(carried — see Step 45 below.)*

*(2026-09-29, after Step 43 — carried: superseded by the note above.)*

## Step 45 — `engine.io`, `fast-uri`, `brace-expansion` bumps: `npm audit` clean again (2026-09-30)

**Shipped:** a lockfile-only bump, found while running Step 46's gates and not caused by that
step's diff. `npm audit` reported three advisories: `engine.io` 6.6.9 → 6.6.11
(GHSA-2gc4-cqfq-p2gv, high, protocol-revision-mismatch DoS — under `socket.io` on the Funny
Multi server); `fast-uri` 4.1.4 → 4.2.1 and 3.1.7 → 3.1.8 (GHSA-hrr3-gc8f-f4qj,
GHSA-jvvf-x445-j334, moderate — under fastify's `ajv` and `fast-json-stringify`); and
`brace-expansion` 1.1.18 → 1.1.21, 2.1.4 → 2.1.7, 5.0.9 → 5.0.12 (GHSA-q2hr-2g5m-vwhr,
GHSA-qhr7-859c-m2p7, GHSA-6j4f-fj2g-mc7p, high, DoS — mostly ESLint/glob/workbox tooling, but 5.x
also sits under `@fastify/static`'s `glob`). Every fixed release is inside its dependents'
declared ranges, so `npm audit fix` changed exactly those 13 lockfile entries (and `engine.io`
6.6.11 drops its `base64id` dependency); no `package.json` changed. Unlike Step 42, production
was exposed: `npm audit --omit=dev` reported all three. `npm audit signatures` verifies the new
tree. Owner decision 2026-09-30: fix now, in its own commit ahead of the port move's, per the
Step 42 rule. Gates on the lockfile-only tree: typecheck, lint, format:check clean; `npm test`
outside the sandbox — client 225/225, server 214/214, funny-one-client 113/113, shared 190/190,
cloudflare 50/50; `npm audit` 0 vulnerabilities.

**Owed:** the fix reaches production only with the next owner-run deploy (`deploy/ship.sh`);
until then the live server still runs `engine.io` 6.6.9.

## Step 46 — dev ports into funnyone's decade: 5173 → 5183, 5174 → 5184 (2026-09-30)

**Shipped:** the move recorded for this repo in the machine port register
(`C:\Mark\Dev\machine\ports.md`, made 2026-09-30 because several projects' agent sessions
share this laptop; each project owns a decade, funnyone's is the 5180s plus 3000). Both Vite
clients sat on geoheli's numbers: `funny-multi-client` 5173 → 5183 (`vite.config.ts:173`),
`funny-one-client` 5174 → 5184 (`vite.config.ts:76`); both keep `strictPort`, so a busy port
fails loudly instead of bumping. The server's dev CORS origin followed
(`apps/funny-multi-server/src/index.ts:74`, and its test at `index.test.ts:95,97`), as did the
`serverOrigin()` comment in `basePath.ts`. `scripts/funny-one-screens.mjs` and
`funny-one-offline.mjs` ask Vite for port 0 and needed nothing; production is untouched (the
client is served from the server's own origin there). The old numbers in earlier log entries are
history and stay. In the `machine` repo, the register's two funnyone rows now read 5183/5184 and
its rule line says only 3000 is still shared (smartmaphue's move to 3001 is its own session).
Gates on the final tree: typecheck, lint, format:check clean; `npm test` outside the sandbox all
green (225/214/113/190/50); `npm audit` 0 after Step 45. Both clients, started from their real
configs, answered 200 on 5183 and 5184.

**Owed:** nothing.

---

~~**RESUME HERE (2026-09-30, after Step 46).** Next is **T-9.5** (docs: README "Support" and "Why
no card payments" paragraphs, `.env.example` + DEPLOYMENT.md's four `DEPLOYER_*` variables, an
ACCEPTANCE.md support-screen row). After that, Gate 9 itself needs the owner in the loop: the
real-money device pass (a real $1 PayID transfer arrives under the displayed name, a $1
Sponsors payment, a Lightning invoice from a second wallet — desktop and Android). Owner items
that block nothing here: a production deploy to take Step 45's `engine.io` fix live; the Funny
One phone pass through `docs/ACCEPTANCE_FUNNY_ONE.md` (closes Gate FO, unblocks Phase S-3); and
the paid Workers AI plan followed by T-9.2's production run (`--dry-run`, `--limit 5`, full).

Note for whoever runs the gates: `npm test` is flaky under load on this machine — run it with
nothing else going, and re-run any lone timing failure in isolation before treating it as a
regression. Multi-line commit messages must go through `git commit -F <file>`. Dev ports are
5183 (Funny Multi client), 5184 (Funny One client) and 3000 (server); read
`C:\Mark\Dev\machine\ports.md` before binding anything new. SSH to the VM is allowed only from
the owner's home IP; when it times out, re-run `deploy/oci/network.py <ip>` (current IP from
`curl https://api.ipify.org`). Production deploys are run by the owner in a Git Bash terminal —
the agent's auto mode refuses them. The local `.env`'s Worker secret is not production's: any
live Worker call from this PC needs the production pair exported first.

Still open, none blocking: making the repo public before any launch announcement; real Funny One
icons before any announcement (also blocks A3 in `docs/ACCEPTANCE_FUNNY_ONE.md`); T-7.1's iPhone
install leg (closes Gate 7, Funny Multi); B-8 (Play Protect warning on Android install, both
games); the Arm VM retry; a cosmetic "Render" sweep in code comments; the stray T-4.2 comment in
`apps/funny-multi-server/src/prompt.ts:72`; `deploy/ship.sh` lacks a `caddy reload` (Step 36); a
mid-game reload-on-update risk in both clients' `swReload.ts`; the exported story picture's
Hebrew text rendering LTR instead of RTL; all non-`en`/`ru` `home.title`s in both clients await
native-speaker review; whether CI should run `npm audit` (owner decision — a local gate today).~~ *(carried — see Step 47 below.)*

## Step 47 (task T-9.5) — support docs: README, `.env.example`, DEPLOYMENT.md, ACCEPTANCE.md Part D (2026-10-01)

**Shipped:** T-9.5, closed. Most of it already existed: Step 17's D-6 rewrite (2026-09-16) had
put the support and no-card text into README's AGPL section and all five rails into
`.env.example`, before T-9.3/T-9.4 built anything. So this step moved and corrected the text
rather than writing it from scratch. README: a new "Support" section — the ♥ on Home and
_Support this server_ on the end screen, the three rails (tap-to-copy on PayID and Lightning;
Sponsors is a link with the one-time hint; Lightning is also a link and a QR code), the
`DEPLOYER_*` variables, no ♥ with nothing set — and under it "Why no card payments" (the
$15–30 dispute fee on a $1 gift, and why each of the three rails has no chargeback; the
Sponsors wording follows `local_docs/gift-payments-no-chargeback-research.md`: GitHub is the
merchant of record, so a dispute is not debited from the recipient). The AGPL section keeps
the "nothing to buy" paragraph (FM-TIER-6). `.github/FUNDING.yml`'s comment now names the
"Support" heading. `.env.example`: the rails are read once at boot and served at
`<BASE_PATH>/config`, so restart after editing. DEPLOYMENT.md: a new "Optional: the Support
screen" subsection under 2a — an example block (no inline comments, and the PayID name
quoted, so Compose's env-file parser reads it safely), a note per variable, the restart
command, `curl …/config` to check — and a fifth item in the five-minute check (no ♥ → `curl`
`/config`). `docs/ACCEPTANCE.md`: Part D, the script for Gate 9's real-money device pass — the
preconditions (production on Step 44 or later; the agent sets T-9.1's four values on the VM;
the owner brings a second bank account, a second GitHub account and a second Lightning wallet)
and rows D1–D5 (entry points and screen contents on desktop and Android, tap-to-copy, then one
$1 gift each over PayID, Sponsors and Lightning), with their own results table. `steering/tasks.md`'s
Gate 9 line points at it. Checked on the way: production's `/funny37-game/config` still
answers with `index.html` (200, `text/html`) — Steps 43–46 are not deployed yet.

Gates: typecheck, lint, format:check clean; `npm test` outside the sandbox — client 225/225,
server 214/214, funny-one-client 113/113, shared 190/190, cloudflare 50/50; `npm audit` 0
vulnerabilities. Docs-only step, so no in-browser pass.

**Owed:** nothing inside T-9.5. Noted: design §10.2 says the "Copied!" state lasts 2 s; the
code (`SupportScreen.tsx`) and Step 44's entry say 1.5 s, and Part D follows the code. One of
the two needs correcting — owner's call, not blocking.

---

~~**RESUME HERE (2026-10-01, after Step 47).** Phase 9's agent-only work is done. What is left
needs the owner in the loop, in this order: (1) a production deploy (`deploy/ship.sh`, owner
in Git Bash) — it takes Steps 43–47 live, including `GET /config` and Step 45's `engine.io`
fix; (2) the agent sets the four `DEPLOYER_*` rails in `~/funny/.env` on the VM, restarts and
checks `curl …/funny37-game/config` (`docs/ACCEPTANCE.md` Part D, "Before the session");
(3) the Part D device session, D1–D5, recorded in its results table; (4) the paid Workers AI
plan, then T-9.2's production run (`--dry-run`, `--limit 5`, full) — the library half of
Gate 9. Gate 9 closes when both halves pass; then the store-app phases (owner decision
2026-09-29: Phase 9 first). The Funny One phone pass through `docs/ACCEPTANCE_FUNNY_ONE.md`
(closes Gate FO, unblocks Phase S-3) still runs in parallel and blocks nothing here.

Note for whoever runs the gates: `npm test` is flaky under load on this machine — run it with
nothing else going, and re-run any lone timing failure in isolation before treating it as a
regression. Multi-line commit messages must go through `git commit -F <file>`. Dev ports are
5183 (Funny Multi client), 5184 (Funny One client) and 3000 (server); read
`C:\Mark\Dev\machine\ports.md` before binding anything new. SSH to the VM is allowed only from
the owner's home IP; when it times out, re-run `deploy/oci/network.py <ip>` (current IP from
`curl https://api.ipify.org`). Production deploys are run by the owner in a Git Bash terminal —
the agent's auto mode refuses them. The local `.env`'s Worker secret is not production's: any
live Worker call from this PC needs the production pair exported first.

Still open, none blocking: making the repo public before any launch announcement; real Funny One
icons before any announcement (also blocks A3 in `docs/ACCEPTANCE_FUNNY_ONE.md`); T-7.1's iPhone
install leg (closes Gate 7, Funny Multi); B-8 (Play Protect warning on Android install, both
games); the Arm VM retry; a cosmetic "Render" sweep in code comments; the stray T-4.2 comment in
`apps/funny-multi-server/src/prompt.ts:72`; `deploy/ship.sh` lacks a `caddy reload` (Step 36); a
mid-game reload-on-update risk in both clients' `swReload.ts`; the exported story picture's
Hebrew text rendering LTR instead of RTL; all non-`en`/`ru` `home.title`s in both clients await
native-speaker review; whether CI should run `npm audit` (owner decision — a local gate today);
design §10.2's 2 s vs the code's 1.5 s "Copied!" (Step 47).~~ *(carried — see Steps 48–49 below.)*

## Step 48 — `fastify` 5.12.4 → 5.12.5: `npm audit` clean again (2026-10-01)

**Shipped:** a lockfile-only bump, found while running Step 49's gates and not caused by that
step's diff. `npm audit` reported GHSA-4mh8-r7rc-xpvc (moderate): `fastify` below 5.12.5 can be
crashed by an unhandled exception on HTTP/2 trailer responses. 5.12.5 is inside the server's
declared range (`^5.11.3`), so `npm audit fix` changed only that one lockfile entry; no
`package.json` changed. Production was not exposed: the server never enables HTTP/2 (Caddy
terminates TLS and proxies HTTP/1.1). It goes live with the next `deploy/ship.sh`. Owner
decision 2026-10-01: fix now, in its own commit ahead of Step 49's, per the Step 42 rule.
`npm audit signatures` verifies the new tree. Gates on the lockfile-only tree: typecheck, lint,
format:check clean; `npm test` outside the sandbox — client 225/225, server 214/214,
funny-one-client 113/113, shared 190/190, cloudflare 50/50; `npm audit` 0 vulnerabilities.

**Owed:** nothing.

## Step 49 — production deploy, VM support rails, Part D device pass (2026-10-01)

**Shipped:** the owner's leg of Phase 9's support half, run one small operation at a time.
(1) The owner ran `deploy/ship.sh ubuntu@152.69.166.212`: production now runs `11037cd` (Steps
43–47, including `GET /config` and Step 45's `engine.io` fix); `/funny37-game/health` answered
`{"ok":true}` and `/funny37-game/config` now answers JSON. (2) The agent added T-9.1's four
rails to `~/funny/.env` on the VM over SSH (backed up first, mode 600 kept;
the empty `DEPLOYER_DONATE_URL=` line left as it was), recreated the container with `docker
compose --profile caddy up -d`, and checked `/config` returns all four with `donateUrl: null`.
Also checked from here: the Sponsors page answers 200 and offers $1/$3/$5 one-time tiers; the
Lightning address resolves via LNURL-pay. (3) The Part D session, recorded in
`docs/ACCEPTANCE.md`: D1 (♥ on Android and desktop, end-screen link after a three-tab game),
D2 (tap-to-copy, both rails, both devices) and D3 ($1 PayID gift, payee shown as MARK WEB
TOOLS, arrived) pass. D4 is deferred: the owner reported paying the $1 one-time tier but could
not check the Sponsors dashboard, and the agent's `gh` token (scopes without `read:user`)
listed 0 sponsorships even with `activeOnly: false` — inconclusive. D5 is deferred: (b) the
address link on Android opened a Lightning wallet with the address filled in; (a) the QR
payment from a second wallet was not done. An attempt to drive the desktop legs with a
headless Playwright run against production was refused by the agent's auto mode, so the
owner ran them by hand.

Gates: typecheck, lint, format:check clean; `npm test` outside the sandbox — client 225/225, server 214/214, funny-one-client 113/113, shared 190/190, cloudflare 50/50;
`npm audit` 0 vulnerabilities (after Step 48). Docs-only step.

**Owed:** D4 — confirm the $1 one-time sponsorship on
`github.com/sponsors/oursharedcode/dashboard/your_sponsors` (signed in as `oursharedcode`), or
the agent can check it once `gh auth refresh -s read:user` has been run. D5(a) — a QR payment
from a second Lightning wallet. Both stand between Part D and Gate 9's support leg.

---

~~**RESUME HERE (2026-10-01, after Step 49).** Production runs `11037cd` with the four support
rails live; Step 48's `fastify` bump is not deployed yet (not urgent — no HTTP/2). Part D:
D1–D3 pass; D4 (Sponsors arrival) and D5(a) (QR payment from a second wallet) are owed by the
owner whenever convenient — see Step 49's **Owed**. Next in order: the
paid Workers AI plan (owner, Cloudflare dashboard — T-9.1's last item), then T-9.2's production
run (`--dry-run`, `--limit 5`, full; the production Worker pair must be exported in the shell
first) — the library half of Gate 9. Gate 9 closes when both halves pass; then the store-app
phases (owner decision 2026-09-29: Phase 9 first). The Funny One phone pass through
`docs/ACCEPTANCE_FUNNY_ONE.md` (closes Gate FO, unblocks Phase S-3) still runs in parallel and
blocks nothing here.~~ — the paid plan and the production run both landed, Step 50.

## Step 50 (tasks T-9.1, T-9.2) — paid Workers AI plan, pre-generated library run to completion (2026-10-02)

**Shipped:** Phase 9's last code-adjacent task. (1) Owner enabled the Workers Paid plan
($5/month) in the Cloudflare dashboard — closes T-9.1. (2) Agent verified the production
Worker secret already on this PC against `/stats` (200 with
it, 403 with a wrong one) rather than SSH-reading it from the VM. (3) `--dry-run` against
production: 10,000 prompts probed, 62 already in R2 from real games, 9,938 missing (free —
`/exists` only). (4) `--limit 5` smoke: 5 images generated (≈$0.01), each checked to serve
publicly from its `/i/<hash>.png` link at 1024×1024. (5) Full run, by the owner in Git Bash,
in two legs: the owner stopped the first with Ctrl-C at about 500 images to check the
dashboard rate, then re-ran the same command to the end (resumable by design — no duplicate
generations). 9,938 generated in all for a measured **1.89M neurons ≈ $21** (≈ 190 neurons an
image — not the design doc's ≈$10 estimate, corrected below; the mid-run reading of ≈ 140 came
from a lagging graph), landing **10,000/10,000 in R2, 0 missing** per a final `--dry-run`. Measured
image size on an 80-image sample: mean 731 KB, so the library is **≈7 GB**, not the ≈3 GB
estimate — still inside R2's free 10 GB.

**Corrected, now the real numbers are in:** `cloudflare/pregenerate.mjs`'s `USD_PER_IMAGE`
0.001 → 0.0021; design §10.1 and DD-11, requirements D-7, and DEPLOYMENT.md's pre-generate
section all updated from ≈$10/≈3 GB to ≈$21/≈7 GB, each noting the old figure was an estimate.
Gate 9's library proof in `steering/tasks.md` reworded: production's `/stats` reads 0 always
(`STATS_KV` is unbound there), so "a full game leaves `/stats` unchanged" could never fail and
proved nothing; the proof is now a `--dry-run` of 10⁴/0 plus an unmoved Workers AI dashboard
reading across a full game — the agent's recommendation, accepted by the owner with this
record.

**Owed:** the dashboard half of Gate 9's library proof — play one full game on production
after the Cloudflare daily neuron counter resets (≈10:00 Sydney time) and confirm it still
reads 0. D4 (Sponsors arrival) and D5(a) (QR payment from a second wallet) remain owed from
Step 49 for Gate 9's support half.

Gates: typecheck, lint, format:check clean; `npm test` outside the sandbox — client 225/225,
server 214/214, funny-one-client 113/113, shared 190/190, cloudflare 50/50; `npm audit`
0 vulnerabilities. Docs + one constant, no behavior change to the game path.

---

## Step 51 (task T-9.2a) — generation switch: production can no longer spend Workers AI (2026-10-03)

**Shipped:** The owner asked whether a leaked secret or a bad actor could run up the Cloudflare
bill, given the paid Workers plan has no spending cap (checked against Cloudflare's pricing
docs: true — overage is billed with no documented ceiling; a budget alert only emails, it does
not pause or cap usage). Until now the shared secret was the *only* thing standing between a
leak and the bill. Since the picture library is complete, the fix is to remove the one thing
able to spend: `cloudflare/worker.js`'s `AI` binding is now optional and doubles as a
generation switch — absent, `/generate` answers a miss with `503` and stores nothing; present,
behaviour is unchanged. `/stats` gained a `generation: boolean` field so the switch state can be
read for free. `wrangler.toml` ships `[ai]` commented out by default, with a note on when to
turn it on (a fresh deploy with an empty library, or a pre-generation re-run after a pool edit).
Filed and closed same-session as **T-9.2a** (scope beyond T-9.2's text).

Three new `worker.test.js` cases cover the switch (miss → 503 with nothing stored; all three
routes still serve existing hits; `/stats` reports the state) — 53/53 cloudflare tests, up from
50. Docs updated to match: `DEPLOYMENT.md`'s deploy walkthrough and five-minute check gained a
"The generation switch" subsection; `pregenerate.mjs`'s header comment, `.env.example`,
`README.md`, and design §7.2/§10.1 all note the switch.

The owner deployed it to production (`npx wrangler deploy`, Git Bash — the agent's auto mode
refuses production deploys). Verified read-only against production afterward: `/stats` reads
`"generation":false`; a never-seen prompt sent with the real production secret returns `503`;
three sampled library pictures (prompt indices 0, 4321 and 9999 of the 10⁴) still serve
correctly at full size. The owner also added a $10 Cloudflare budget alert in the dashboard the
same session, as a secondary (email-only) signal — not a cap.

**Owed:** none for this task. The owner noticed the alert hadn't emailed for the Oct 2 spend;
likely cause is the alert watches the Oct 3–Nov 2 cycle while that spend fell in the prior
cycle — owner to check the Oct 2026 billing period and the notifications list to confirm.

Gates: typecheck, lint, format:check clean; `npm test` outside the sandbox — client 225/225,
server 214/214, funny-one-client 113/113, shared 190/190, cloudflare 53/53 (795 total);
`npm audit` 0 vulnerabilities.

---

## Step 52 (Gate 9 sign-off) — Phase 9 closed (2026-10-03)

**Shipped:** Docs only. The owner played one full game on production (desktop Chrome, three
tabs, to the end screen) and a cartoon appeared. With generation off since Step 51, that proves
a real game's prompt is a library hit rather than a 503 — the library half of Gate 9. The owner
waived Part D's D4 (Sponsors arrival) and D5(a) (QR payment from a second wallet) and asked not
to be reminded: recorded as *waived*, not *passed*, in `docs/ACCEPTANCE.md` (results table, a
waiver paragraph, sign-off line) and `steering/tasks.md`. The support half therefore stands on
D1–D3 and D5(b). The owner also cancelled the paid Workers AI plan ($5/month) the same day;
`DEPLOYMENT.md`'s pre-generation paragraph now says a re-run on the free plan (10k neurons/day)
is a several-day job. T-9.4 ticked and moved with Gate 9 into `steering/tasks-done.md` (the
store-shell gate clause stays deferred to B-1/B-2); `tasks.md` marks Phase 9 closed.

**Owed:** none. (D4/D5(a) are waived — do not list them.)

Gates (run 2026-10-03/04; one run covers Steps 52–54 — docs only, the code tree is unchanged
since Step 51): typecheck, lint, format:check clean; `npm test` outside the sandbox — client
225/225, server 214/214, funny-one-client 113/113, shared 190/190, cloudflare 53/53 (795
total); `npm audit` — production tree 0 vulnerabilities, full tree one dev-only advisory,
accepted by ID (Step 53).

---

## Step 53 — `npm audit`: one unfixable dev-only advisory accepted by ID (2026-10-04)

**Shipped:** Docs only — a gate rule, no dependency change. Running the gates for Step 52 found
`npm audit` failing with 11 high. All eleven are one advisory, counted once per package on the
path: GHSA-vfj7-8cjw-p6xm (CVE-2026-93687), `braces` ≤ 3.0.3 — stack exhaustion (denial of
service) on deeply nested brace patterns, published 2026-09-18. It covers every published
version (3.0.3 is the latest), so no in-range fix exists; the only fixes `npm audit` offers are
two major upgrades, `tailwindcss` 4 and `@typescript-eslint/*` 8.

`braces` reaches the tree by two dev-only routes: `tailwindcss` 3.4.19 in both clients
(`chokidar`, `micromatch`, `fast-glob`) and the root's `@typescript-eslint/*` 7.18.0
(`typescript-estree` → `globby` → `fast-glob` → `micromatch`). Production is not exposed:
`npm audit --omit=dev` reports 0, the `Dockerfile`'s runtime stage installs with `--omit=dev`,
and both clients ship as built static files. `braces` runs only at build and lint time, on glob
patterns from this repo's own config — never on player input.

Owner decision 2026-10-04, after weighing the alternatives: accept this one advisory **by ID**
and keep the gate strict otherwise. The `npm audit` gate now reads: (a) `npm audit --omit=dev`
reports 0 vulnerabilities; (b) the full `npm audit` lists no advisory other than
GHSA-vfj7-8cjw-p6xm. Any other advisory, or any production one, fails the gate as before — stop
and ask. Exit: check `npm view braces version` each session; once it is above 3.0.3, take the
fix in range as its own lockfile commit (the Step 42 rule) and delete the exception.

Rejected: `npm audit fix --force` (two breaking major upgrades under a docs commit); migrating
to Tailwind 4 and typescript-eslint 8 now (tasks in their own right — Tailwind 4 also raises the
minimum browser versions, a product decision); holding every commit until upstream ships a fix
(blocks all work for an unknown time, for a risk production does not carry); an `overrides` pin
to a fork (trades a known, low-reach risk for an unreviewed supply-chain one).

**Owed:** nothing. Optional, not approved: a small in-repo script that enforces (a) and (b), so
the rule does not rest on reading the audit output by eye.

Gates: as Step 52.

---

## Step 54 (task B-1, started) — store-app decisions, Play enrollment groundwork (2026-10-03/04)

**Shipped:** No code — decisions, findings and owner-side enrollment operations. B-1 stays
unticked; its work is filed in `steering/tasks.md` as B-1a–B-1e, plus B-11 (hub site).

*Owner decisions (2026-10-03).* Each game gets its own host: Funny Multi
`www.funny37.oursharedcode.com`, Funny One `www.funny1.oursharedcode.com`, and a hub with
history and links at `www.funny.oursharedcode.com`. Package ids `com.oursharedcode.funny37` and
`com.oursharedcode.funny1` (permanent once published; the second recorded on Phase S-3 in
`steering/funny-one-tasks.md`). Play developer account: organization, under the existing ABN;
Android first, the D-U-N-S fix running in parallel. Privacy policy: authored in this repo and
served by our own deploy. Recommended and not objected to, so still to confirm: the game sits at
the new host's root and the old origin keeps serving; shell detection uses two signals (a
Bubblewrap launch-URL parameter kept in `sessionStorage`, and the `android-app://` referrer);
the Support screen is hidden entirely inside the shell.

*Findings (read-only).* A TWA renders the live deployed origin in Chrome — the same bundle the
web serves — so the "store-shell build flag" in B-1's and T-9.4's text cannot be a build-time
flag; detection has to happen at runtime. Support has a single gating point, the `setSupport`
call in `apps/funny-multi-client/src/App.tsx`. Digital Asset Links needs
`/.well-known/assetlinks.json` at the origin root of the exact host, without a redirect, and
`deploy/caddy/Caddyfile` answers 404 for everything outside the two game paths. The origin is
baked into the APK, which is why the move (B-1a) comes before the build (B-1d). The repo has no
privacy policy, and this PC has no JDK or Android build-tools. `oursharedcode.com`'s DNS is at
Cloudflare; the three new hosts do not exist yet; `www.oursharedcode.com` is a live site and
can serve as the organization website the signup asks for.

*Enrollment (owner operations, one at a time).* The ABN register shows a sole trader with a
registered business name. Google's account-type help says an organization account is for
commercial activity and needs a D-U-N-S number; it does not mention sole traders either way. A
D-U-N-S record for the ABN already exists, but the Play signup rejected it — "The address is
incomplete for the D-U-N-S number that you entered" — and stopped at the "Payments profile"
step. Google limits the tries, so the owner cancelled rather than retry. dnb.com's update form
covers US records only; Australian records are handled by Equifax, D&B's partner for Australia.
The owner sent Equifax's D&B request form on 2026-10-03 asking for a full street address on the
record (reply promised within 48 hours; phone 138 332, Mon–Fri, is the faster follow-up).

Identifiers — the ABN, the D-U-N-S number, the signup account — are kept out of this repo on
purpose, since it is due to go public; the owner has them, and so does the agent's memory
(`funnyone-store-enrollment`).

**Owed:**
- Owner decision, raised 2026-10-04: Play shows an organization's legal name, legal address,
  developer email and phone on every listing, and the address is the D-U-N-S one. Options:
  (1) keep the organization account with that address; (2) organization with a business street
  address (D&B refuses PO boxes; Equifax needs the new address before fixing the record);
  (3) a personal account — no D-U-N-S, but 12 testers for 14 days before production.
- Equifax's reply. The address on the corrected record goes into Google's payments profile
  character for character; do not retry the signup before the record is fixed.
- Owner decision: where the privacy policy lives — the hub, or each game's own root.
- B-1a–B-1d (all the code and deploy work) and B-1e (the account and the listing).
- Where Apple enrollment stands (B-2) — not asked this session.

Gates: as Step 52.

---

~~**RESUME HERE (2026-10-04, after Step 54).** **B-1 (Android TWA + Play listing, Funny Multi) is started; no code yet.**
Step 54 holds the decisions, `steering/tasks.md` the split into B-1a–B-1e. **Next step: B-1a**,
the origin move to `https://www.funny37.oursharedcode.com/` — DNS at Cloudflare, a Caddy site
block, production `BASE_PATH=/`. Then B-1b (origin-root `assetlinks.json` + privacy policy),
B-1c (shell detection, Support hidden — closes T-9.4's FM-APP-3 clause) and B-1d (Bubblewrap
build, check on the owner's Android phone). None of these waits for the Play account (B-1e).~~

~~Ask the owner before starting: (1) B-1a's two unconfirmed points — the game at the host root,
the old origin still serving; (2) B-1c's two — both detection signals, Support hidden entirely;
(3) the privacy policy's host — hub or each game's root; (4) the public-address decision for the
Play account (Step 54, three options); (5) whether Equifax has replied about the D-U-N-S
address — do not retry the Play signup before the record is fixed, Google limits the tries;
(6) where Apple enrollment stands. Enrollment identifiers are not in this repo (Step 54).~~ — B-1a landed, Step 55; what remains is in the note below.

## Step 55 (task B-1a) — Funny Multi moves to its own host, deployed (2026-10-04)

**Shipped:** Funny Multi now lives at `https://www.funny37.oursharedcode.com/` — the origin the
Android app will bake in (B-1d). Owner confirmed ("agree to all recommended"): the game sits at
the host's root (`BASE_PATH=/`); the old `www.staging-oursharedcode.com/funny37-game` forwards
with a 301 rather than serves — one container has one mount point, and a second would split the
in-memory rooms; Funny One stays on the old host until Phase S-3.

_Code and docs._ `deploy/caddy/Caddyfile` has four site names, one variable each, all required
(Caddy rejects an empty site name): `FM_HOST` (reverse proxy to the app), `FM_APEX` (301 to
`FM_HOST`), `SITE_HOST` (Funny One's static files at `/funny1-game/`, plus a 301 for
`/funny37-game` and below with `?room=` kept) and `SITE_APEX` (301 to `SITE_HOST`).
`docker-compose.yml` passes them to Caddy and no longer passes `BASE_PATH`. `deploy/ship.sh`
requires all four in the remote `.env`, refuses a `BASE_PATH` other than `/`, reloads Caddy
(retried — a just-recreated Caddy is not answering yet), checks `/health` on `FM_HOST` and
asserts that the old address answers `301` to the new one; `ship-funny-one.sh` reads `FM_HOST`.
The sub-path plumbing stays (default `/`); the client, server, shared package and `Dockerfile`
changes are comments only. `.env.example`, `DEPLOYMENT.md` (with a runbook for moving a
deployment from a sub-path to its own host), `README.md`, `docs/ACCEPTANCE.md` (target URL),
`steering/design.md` and `steering/requirements.md` (D-5 amended) follow the move. The Caddyfile
was run in a `caddy:2` container before deploy: the redirect keeps the query, Funny One's block
is unchanged, both apexes forward.

_DNS._ The PC's Cloudflare token covered only `staging-oursharedcode.com`. The owner added
`oursharedcode.com` to it in the dashboard (a token cannot edit itself — error 9109), and the
agent created DNS-only `A` records for `www.funny37` and `funny37` pointing at the VM's reserved
IP.

_Deploy._ The owner set the VM's `.env` (`BASE_PATH=/`, `FM_HOST`, `FM_APEX`;
backed up first) and ran `deploy/ship.sh` in Git Bash. The image is tagged
`funny-multi:d22f484`, the previous commit, but was built from this step's working tree; the
client and server changes are comments only, so the bundle differs from the old one by
`BASE_PATH=/` alone. SSH had first timed out because the owner's home IP changed (a dynamic address); `deploy/oci/network.py` re-pointed the port-22 rule. The build's `npm ci`
stalled for a few minutes on the owner's network and then completed on its own. Checked with
curl afterwards: `/health` 200; `/config` lists the support rails; the manifest's scope and
`start_url` are `/`; the apex and the old path (with and without the trailing slash, `?room=`
kept) answer 301 to the new host; `/funny1-game/` still 200. The owner then ran the two-device
round in a browser and reported it passed.

_Found on the way._ `ship.sh` ended silently after the health line: its old-address check ran
`got="$(curl …)"` under `set -e`, so one failed curl — probably Caddy answering slowly just after
the reload — exited with no message. The check now retries five times and cannot exit silently.
It is syntax-checked and its assertions were confirmed by hand with curl, but no full deploy has
run it yet.

**Owed:**

- Installed PWAs at the old path must be reinstalled from the new host (a service worker cannot
  follow a redirect); old links and QR codes keep working through the 301.
- `ship.sh`'s retrying check awaits its first full run, at the next deploy.
- CI green on the push — the sixth gate.
- `docs/ACCEPTANCE.md`'s dated session records and Part D keep the old URL on purpose (history).
- B-1b–B-1d (code and deploy work) and B-1e (the account and the listing); the open owner
  questions are in the RESUME note.

Gates: typecheck, lint, `format:check` and `npm audit` clean at close (`--omit=dev` 0; the full
audit lists only GHSA-vfj7-8cjw-p6xm; `braces` is still 3.0.3, so Step 53's exception stands).
`npm test` outside the sandbox: the full-suite run showed two lone timeouts under load —
`RoundScreen.test.tsx` (round 6) in the Funny Multi client and `App.test.tsx` (full 1 human + 1
virtual game) in the Funny One client — and both pass when run alone, as the Step 54 note
expects of this machine; every other test passed. CI is the sixth gate and runs on the push.

---

## Step 56 — Funny Multi client self-hosts Fredoka, FM-CPL-2 fix (2026-10-04)

**Shipped:** Funny Multi's client loaded its Fredoka font from a Google Fonts `<link>` since
bootstrap (`dbba3b0`, 2026-08-13) — a standing contradiction of FM-CPL-2 ("no third-party
requests from the client") that B-1b's privacy-policy drafting surfaced. Fixed by copying Funny
One's already-self-hosted fonts across: `apps/funny-multi-client/public/fonts/` now holds the
same three variable-font woff2 subsets (latin, latin-ext, hebrew) and `OFL.txt` licence,
byte-identical to `apps/funny-one-client/public/fonts/`. `src/styles/index.css` gets the matching
three `@font-face` blocks (weight `500 700`, `font-display: swap`, Google's own unicode-ranges);
`index.html` drops the two preconnect links and the stylesheet `<link>`; `vite.config.ts` adds
`woff2` to the PWA precache glob and drops both `google-fonts-*` runtime-caching rules (only the
`app-shell` navigation rule remains).

Verified: the build puts the fonts under `dist/fonts`, `sw.js` precaches all three, the CSS
references `/fonts/…`, and nothing in `dist` mentions `googleapis`/`gstatic`. A throwaway
Playwright check (`vite preview` on port 5183, the registered Funny Multi client port) loaded
Home in `en` and `he`: both loaded Fredoka from the game's own origin, zero off-origin requests,
and the `h1` computed `font-family` is Fredoka in both.

**Owed:**

- Installed clients keep a now-unused `google-fonts-*` service-worker cache entry until it
  expires or they clear storage — harmless, not worth a migration.
- CI green on the push — the sixth gate.

Gates: typecheck, lint, `format:check`, `npm test` (outside the sandbox) and `npm audit` all ran
clean this session together with Step 57's changes — see that entry.

## Step 57 (task B-1b) — origin-root privacy policy + Android app-link file, deployed (2026-10-04)

**Shipped:** `FM_HOST` now serves two paths itself, ahead of the app's reverse proxy, closing
B-1b. Owner decisions confirmed this session: the files live in a repo directory
(`deploy/origin-root/funny37`) that `deploy/ship.sh` streams into the existing `./static` Caddy
mount (1a); the privacy policy covers all 15 UI languages (2c); the contact address is a
dedicated alias `privacy@oursharedcode.com` (3a); no in-app link to the policy yet (4a).

`deploy/origin-root/funny37/privacy.html` is one self-contained page (inline `<style>` only, no
script/link/img/iframe, `prefers-color-scheme` light/dark) with a `<section id="privacy-<code>"
lang="<code>">` per `LANGUAGES` entry (Hebrew also `dir="rtl"`), each covering: no accounts, ads,
analytics or cookies; the nickname kept in server memory only and never sent to the AI; answers
picked from curated pools; room deletion on host-end/empty-lobby/restart; IP addresses counted
in memory ~1 minute for rate limiting; no access logs (an error log may carry an IP); pictures
built only from pre-written phrases, stored by Cloudflare, with one anonymous daily count kept;
downloads/shares happening on-device; gifts shown only on the website, not in the Android app;
Oracle (Sydney) and Cloudflare named as processors; 12+ rating; HTTPS; and the contact address.
English is the master text; the other 14 sections, Russian included, are agent-drafted machine
translations, each saying the English version applies (noted in `LANGUAGES.md`, whose checklist
now has a step for the policy section).
`deploy/origin-root/funny37/.well-known/assetlinks.json` declares `com.oursharedcode.funny37`
with an empty fingerprint list — filled in by B-1d.

`deploy/caddy/Caddyfile`'s `FM_HOST` block gets two `handle` blocks ahead of the catch-all proxy
handle (Caddy's `handle` blocks are mutually exclusive, tried in order): one for
`/.well-known/assetlinks.json`, one (via a `@privacy` path matcher covering `/privacy`,
`/privacy/` and `/privacy.html`) that rewrites to `/privacy.html`; both set `Cache-Control:
no-cache` so an edit shows at once. `deploy/ship.sh` tars `deploy/origin-root/funny37` to the
host and swaps it into `static/funny37-root` the same way `ship-funny-one.sh` swaps its bundle
(new dir built alongside, old one kept until the new one is renamed in), then after the health
check curls both paths through Caddy and fails the deploy if either doesn't come back as itself
rather than the game's `index.html`.

New `apps/funny-multi-server/src/originRoot.test.ts` reads both origin-root files directly and
checks: `assetlinks.json` has exactly one statement with the right relation/namespace/package and
fingerprints matching the SHA-256-colon-hex shape (or none); `privacy.html` has exactly
`LANGUAGES.length` `<section>`s, one per registry code with a matching nav link, Hebrew's marked
`dir="rtl"`, the contact `mailto:` appearing exactly once per section, and no script/link/
img/iframe/src=/url()/@import anywhere on the page.

**Verified:**

- A throwaway `caddy:2` container (repo Caddyfile + origin-root mounted read-only, fake
  hostnames, no bound port): `assetlinks.json` 200 `application/json` `no-cache`; `/privacy`,
  `/privacy/` and `/privacy.html` 404 until the page was written, then 200 `text/html`
  `no-cache`; every other path, `/.well-known/other.json` included, still reaches the proxy (502,
  no game container in that check).
- A throwaway Playwright render of `privacy.html` at phone width, light and dark: 15 sections,
  no horizontal overflow, zero network requests beyond the file itself; screenshots of the top
  (light and dark) and the `he` and `ta` sections look right (Hebrew right-to-left, Tamil
  rendered).
- The owner ran `deploy/ship.sh` from Git Bash after adding a Cloudflare Email Routing rule for
  `privacy@oursharedcode.com` by hand (the stored Cloudflare token is DNS-only; the Email Routing
  API returns auth error 10000 for it). Production curl checks afterwards: both paths 200 with no
  redirect and no caching; the live stylesheet and service worker reference only
  `/fonts/fredoka-*.woff2` (Step 56's fix); Google's own Digital Asset Links checker
  (`digitalassetlinks.googleapis.com/v1/statements:list`) reaches the file and objects only to
  the empty fingerprint list, as expected before B-1d. The owner then opened `/privacy` and the
  game itself on their phone and confirmed both looked right.

**Owed:**

- B-1d fills `assetlinks.json`'s fingerprint list with the app signing key's SHA-256 once that
  key exists.
- B-1c (Support screen hidden in the store shell) must land before the Android app ships, since
  the policy already states the app offers no gifts.
- CI green on the push — the sixth gate.

Gates (both this step and Step 56 together): typecheck, lint, `format:check` clean on the final
tree. `npm test` outside the sandbox: 801 tests across all workspaces passed, including the new
`originRoot.test.ts` (6 tests). `npm audit --omit=dev`: 0; full `npm audit`: only
GHSA-vfj7-8cjw-p6xm (`braces`, still 3.0.3 per Step 53's exception). CI is the sixth gate and runs
on the push.

## Step 58 (task B-1c) — Support screen hidden inside the Android store app, deployed (2026-10-04)

**Shipped:** new `apps/funny-multi-client/src/storeShell.ts`. `isStoreShell()` is true on either
of two signals (owner decision 2026-10-04): `?shell=android` on the launch URL, which B-1d's
Bubblewrap project will set, or a referrer of `android-app://com.oursharedcode.funny37` (with or
without a trailing slash). The referrer catches a `?room=` invitation that the app's link
handling opens directly, without the launch parameter. Matching only our own package is a
tightening of the confirmed design, not a change to it: the Google app and Gmail send
`android-app://` referrers of their own when they hand a link to Chrome, and a bare prefix match
would have hidden the ♥ from those web visitors. Either signal is written to `sessionStorage`,
because a session can lose both. "New room" (`App.tsx`'s `createNewRoom`) navigates to the bare
home URL with our own page as referrer, and Home's "start over" strips the query. Storage access
is wrapped, so a browser that blocks it still gets the launch-URL signal, without persistence.
Each call reads the signals fresh, with no memo; it costs one `URLSearchParams` and one storage
read.

`support.ts`'s `hasAnyRail()` already decides whether Home's ♥ and the end screen's "Support
this server" show. It now returns false inside the shell, so the existing two call sites needed
no change. `App.tsx` renders `SupportScreen` only when `hasAnyRail(support)` also holds, so no
path opens it inside the shell. `SupportScreen` stays in the bundle: a TWA renders the deployed
web bundle, so a build-time exclusion is not possible, and FM-APP-3 asks for the screen to be
hidden, not absent. Every gift surface goes through that one screen, the operator's
`DEPLOYER_DONATE_URL` button included. Design §10.2's deferral note is rewritten to describe all
this.

Tests: new `storeShell.test.ts` (6 tests): a plain visit and an invitation link are not the shell;
the launch URL is, and stays so once the query is gone; our referrer is, and stays so; other
`shell=` values, the Google app's referrer and a look-alike package `…funny37x` are not, and
leave nothing in storage; blocked storage still honours the launch URL. New `support.test.ts`
(3 tests; `hasAnyRail` had no direct test before). `App.test.tsx` adds 2 tests in the T-9.4 block:
with every rail set and `?shell=android`, no ♥ on Home and no entry on the end screen. Its
`beforeEach` now clears `sessionStorage`, since the flag outlives the URL by design. Negative
control: with the one gate line removed from `hasAnyRail`, exactly those 3 shell tests failed;
restored.

**Verified in a browser:** the dev client and server ran locally, the server with one test rail
(`DEPLOYER_LIGHTNING_ADDRESS` set inline, no `.env` touched). A throwaway headless Playwright
script at phone width (390 × 844) checked these cases:

- a plain visit shows the ♥, top right;
- `?shell=android` shows no ♥ and leaves no layout gap;
- the bare URL in the same tab, and a reload, still show no ♥;
- `?room=ABCD&lang=en&shell=android` opens "Joining room ABCD" with no ♥;
- a new tab in the same browser shows the ♥ again, because `sessionStorage` belongs to one tab.

Chrome would not pass an `android-app://` referer through Playwright's `goto` (`document.referrer`
came back empty). The referrer leg is therefore covered by unit tests only until B-1d's install
on the owner's phone. The end-screen entry is covered by `App.test.tsx`, not by a browser run: a
browser check would need a full three-player game, and both screens read the same function.

**Deployed:** the owner ran `deploy/ship.sh` from Git Bash. Production curl checks afterwards:

- `/health` 200, and `/config` returns the support rails as before.
- The single served bundle, `assets/index-DljFyzwy.js`, contains both `funny37.storeShell` and
  `android-app://com.oursharedcode.funny37`, and `sw.js` precaches that bundle.
- `/privacy` 200 `text/html`, and `/.well-known/assetlinks.json` 200 `application/json`. Both are
  still served by Caddy itself after the deploy.

B-1c is closed.

**Owed:** B-1d's launch URL must be `https://www.funny37.oursharedcode.com/?shell=android`.
B-1d's install is also the first real test of the referrer signal.

**Found, not fixed:** the first full `npm test` run exited 1 on an unhandled error in
`apps/funny-multi-server/src/game.picture.socket.test.ts`: `No "imagesGeneratedToday" export is
defined on the "./image.js" mock`. That file's `vi.mock('./image.js')` factory leaves out
`imagesGeneratedToday`, which `stats.ts` calls. Under load, a stats read lands before teardown
and hits the gap. All 220 server tests passed, and two isolated re-runs of that workspace were
clean. The fault is in an existing test, and this step touched no server code. A fix is a
one-line addition to the mock; it needs the owner's go-ahead as its own step.

**Owner decisions this session:**

- B-1e's listing address is the one already on the Equifax request.
- Equifax has not replied, so B-1e stays untouched.
- B-1d lets Bubblewrap fetch JDK 17 and the build-tools into its own cache.
- Apple enrollment (B-2) starts now, in parallel.

A web check of Apple's own pages (developer.apple.com/programs/enroll,
/help/account/membership/program-enrollment, /support/D-U-N-S) found the following:

- A sole proprietor must enroll as an **Individual**, and the seller shown is the personal
  legal name. Organizations must be legal entities, and Apple refuses "DBAs, fictitious
  business names, trade names, or branches", so the registered business name cannot be the
  seller.
- An Individual needs no D-U-N-S, so the Equifax fix does not block Apple.
- The fee is US $99 a year.
- Apple moves an Individual account to an Organization later on request. The account holder
  must be a founder, supply the company's D-U-N-S, and accept a one-way change that resets
  vendor IDs.
- EU DSA trader status applies to free apps too, and a trader's address, phone and email show on
  EU product pages.

Open for the owner: Individual now, or form a company first.

Gates: typecheck, lint, `format:check` clean. `npm test` outside the sandbox: 812 tests passed
(801 + 11 new). The run's one unhandled error is the pre-existing server-test flake above, and
two isolated re-runs of that workspace were clean. `npm audit --omit=dev`: 0. Full `npm audit`:
only GHSA-vfj7-8cjw-p6xm (`braces`; `npm view braces version` still 3.0.3). CI is the sixth gate
and runs on the push.

---

## Step 59 (task B-1d) — Android TWA built, signed, installed, deployed (2026-10-04/05)

**Shipped:** `deploy/android/twa-manifest.json` and `deploy/android/README.md`, the only two
files of the Android project tracked — Bubblewrap's generated Gradle project (`app/`, `gradle/`,
`build.gradle`, …) and its build outputs are ignored (`.gitignore`, `.prettierignore`). The
manifest: package `com.oursharedcode.funny37`, host `www.funny37.oursharedcode.com`, launch URL
`/?shell=android` (B-1c's launch-URL signal), launcher name «Чепуха 37», icons and colors read
straight from the live `manifest.webmanifest`, notifications off, target SDK 36 / min SDK 21
(Bubblewrap 1.25.0's own defaults). `deploy/origin-root/funny37/.well-known/assetlinks.json`
gets its first fingerprint.

A signing key was generated: RSA 2048, alias `funny37`, 20000-day validity, PKCS12, at
`~/.android-keys/funny37-upload.jks` (never in the repo). Its SHA-256 fingerprint is the one now
in `assetlinks.json`. A copy is on an external drive (location in the agent's memory), verified
byte-identical by hash. The build produced `app-release-signed.apk` and
`app-release-bundle.aab` (the latter for B-1e's eventual Play upload); `apksigner verify`
confirms the APK's signer certificate hashes to the same SHA-256 as the generated key, and
`aapt2 dump badging` confirms `targetSdkVersion` 36 and no requested permission beyond the TWA's
own self-declared `DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`.

**Found and fixed en route:** Bubblewrap's own JDK install on Windows is 32-bit Temurin 17.0.11,
and a 32-bit JVM cannot reserve the 1536 MB heap the generated `gradle.properties` asks for
("Could not reserve enough space for object heap") — the first build would have failed on this
PC. Fetched the 64-bit build of the same Temurin release directly from Adoptium, checked its
SHA-256 against Adoptium's own published checksum file, and pointed Bubblewrap at it with
`updateConfig --jdkPath`. `deploy/android/README.md` records this so a future rebuild (or a
rebuild on another PC) does not rediscover it.

**Verified end to end:** the deployed `assetlinks.json` was confirmed through Google's own
Digital Asset Links `statements:list` API, which echoes the fingerprint back. On the owner's
Android phone, the installed app passed every check B-1d asked for: no Play Protect warning
(answers **B-8** for this app — a TWA does sidestep the "Unsafe app" block the plain PWA/WebAPK
install showed on 2026-09-16), no URL bar (the asset link verified), and no ♥ on Home — first
from the launch-URL signal, then (closing the one leg Step 58's browser-only tests could not
reach) from a cold-started app opening a plain `https://www.funny37.oursharedcode.com/` link sent
through another app, proving the `android-app://com.oursharedcode.funny37` referrer signal for
real. Home and the end screen share one `hasAnyRail()` gate (`support.ts:12`), so the Home result
stands for the end screen too, without playing a full game.

**Deployed:** the owner ran `deploy/ship.sh` from Git Bash to publish the fingerprint; SSH
reachability from the owner's current IP was checked first. Production's `/health` and the
existing origin-root files were unaffected — only `assetlinks.json`'s content changed.

B-1d is closed. B-1a–B-1d are now all closed (`steering/tasks-done.md`); only B-1e is left on
B-1, and it is an owner-only step blocked on Equifax (unchanged this session).

**Owed:** nothing on B-1d itself. Before B-1e's Play App Signing is turned on, Google's own
re-signing fingerprint will need adding to `assetlinks.json` beside this one — `README.md` notes
this. The phone's sideloaded copy must be uninstalled before the Play-delivered one can replace
it, since the two are signed differently.

**Owner decisions this session:** all four recommended options taken — Bubblewrap run via `npx`,
never added as a dependency; the key at `~/.android-keys/` with a hash-verified offline backup;
launcher name «Чепуха 37»; the APK moved to the phone by hand rather than installing
`adb`/platform-tools system-wide.

Gates: typecheck, lint, `format:check` clean. `npm test` outside the sandbox: all 812 tests
passed (236 + 220 + 113 + 190 + 53), no flake this run. `npm audit --omit=dev`: 0. Full
`npm audit`: only GHSA-vfj7-8cjw-p6xm (`braces`; `npm view braces version` still 3.0.3 this
session). CI is the sixth gate and runs on the push.

---

## Step 60 (task S-3a) — Funny One moves to its own host, deployed (2026-10-05)

_Numbering of Steps 60–65: the owner named this step "Step 60" in the morning plan, so it keeps
that number, although Steps 61–64 were written first. All six went out in the same two deploys
and are one commit._

**Shipped:** «Одна Чепуха: по кругу» is served at the root of
`https://www.funny1.oursharedcode.com/` (D-5 as amended 2026-10-03; the owner's "Step 60 … do
it"). `deploy/caddy/Caddyfile` gains two sites. `FO_HOST` serves the static bundle — entry files
(`index.html`, `sw.js`, the manifest) `no-cache`, `/assets/*` immutable — and, ahead of it,
`/privacy` and `/.well-known/assetlinks.json` from the new `deploy/origin-root/funny1/` (the
policy in all 15 languages; the asset-links file for package `com.oursharedcode.funny1`).
`FO_APEX` redirects to `FO_HOST`. The client is built at `/` (`basePath.ts`, `gameUrl.ts`,
`vite.config.ts`; the two check scripts under `scripts/` follow). `docker-compose.yml`,
`.env.example` and `DEPLOYMENT.md` carry the two new names; `deploy/ship-funny-one.sh` is
rewritten around the new layout, and both ship scripts stop before copying the Caddyfile if any
of the six host names is missing — an empty one would keep Caddy from starting for both games.
New `originRoot.test.ts` (9 tests) reads the three origin-root files from disk.

**The former address keeps working.** On the old shared host every path under `/funny1-game`
answers 301 to the new host — except `/funny1-game/sw.js`. Funny One precaches itself whole, so
a browser that played at the old address never asks the server for a page and would never meet
a redirect; the one thing it does re-fetch is its service worker. That path now answers with a
retiring worker (`deploy/origin-root/funny1-retired/sw.js`): it deletes the caches, unregisters
itself and reloads the open pages, which then meet the 301.

**Checked before the deploy:** the Caddyfile's routing in a throwaway `caddy:2` container
(port 5186, added to the machine's port register); the move itself in Chromium against local
copies of both layouts — the old game opened from its cache and the browser was on the new host
about 6 s later (`.screens/fo-old-address-check.mjs`, scratch).

**Deployed, in the order `DEPLOYMENT.md` now gives:** two DNS-only `A` records
(`www.funny1` and `funny1`, Cloudflare API), then `FO_HOST`/`FO_APEX` appended to the VM's
`.env` (backed up first), then `deploy/ship-funny-one.sh`, then
`deploy/ship.sh`. The agent ran all four; the owner had asked for the deploy in the request and
auto mode allowed each. Caddy had the new certificates within seconds. Live, by curl: the new
host's root, `sw.js` and manifest 200 with `no-cache`; the apex 301; `/privacy` the policy,
byte-identical to the repo file; `assetlinks.json` `200 application/json`, and Google's Digital
Asset Links API returns the statement for `com.oursharedcode.funny1`; the old `/funny1-game`
(with and without slash) 301; the old `sw.js` 200 `text/javascript` with the retiring code;
Funny Multi's `/health` 200. The compose change recreated both containers once, and the new
image recreated Funny Multi's once more. A game in progress at that moment would have been
lost — rooms live in memory — as with any `ship.sh` deploy.

**Found and fixed en route:** each ship script's first run ended "/privacy -> not the policy …
verification failed" although everything had been deployed correctly. Both checks piped the
page into `grep -q` under `set -o pipefail`; `grep -q` exits at the first match, the writer of
an 80 KB page then gets a broken pipe, and the pipeline reports failure. `ship.sh`'s check dates
from Step 57 and had passed in the owner's terminal; in the agent's shell it failed 5 times out
of 5. Both now read the page into a variable and match it with `case`. Second runs of both
scripts: every check passed, exit 0.

**Owed:** the move from the old address is unverified in Safari and Firefox and on any real
phone. A copy installed to a home screen from the old address (the owner's phone, Step 38) has
its start address fixed at install time — remove it and install again from the new address.
Caddy logs "Caddyfile input is not formatted" (cosmetic, there before this step).

## Step 61 (task B-13) — Home leaves out the cartoons-per-day line where nothing is generated, deployed (2026-10-05)

**Shipped:** the server already asks the Worker's `/stats` every 30 s for the day's count;
`image.ts` now also keeps that answer's `generation` field and exposes it as `liveGeneration()`
— false until the Worker has answered, and a Worker too old to send the field counts as
generating. `stats.ts` sends it as `StatsPayload.liveGeneration` (`packages/shared/src/events.ts`),
and the client's `HomeScreen.tsx` renders "Up to N cartoons per day. Resets daily…" only when it
is true. Library-only production (D-7) therefore shows _Open rooms_ alone, in the browser and in
the Android app — one client; a self-host that generates keeps the line. FM-CORE-12, design
§10.1 and ACCEPTANCE B1 amended. Tests in `image.test.ts`, `stats.test.ts`, `index.test.ts` and
`HomeScreen.test.tsx`.

The mock of `./image.js` in `game.picture.socket.test.ts` gains the three exports `stats.ts`
reads. B-13 adds one of them; the other two are the ones whose absence caused the `npm test`
flake of Step 58 ("No "imagesGeneratedToday" export is defined on the mock"). The old RESUME
note held that one-line fix for the owner's go-ahead; it went in here without it, because B-13
changes what this mock has to provide. Say so if it should have been a commit of its own.

**Why the owner still saw the line in the Android app** (reported 2026-10-05, after the code was
written): the app is a Trusted Web Activity and shows the live site, and the live site still ran
Step 59's build. **Deployed** the same day with `deploy/ship.sh`. Checked after it: one
read-only `stats:get` over a socket — what every Home screen sends on load — answers
`{"openRooms":0,"imagesGeneratedToday":0,"imagesLimit":25,"liveGeneration":false}`, and the live
bundle carries the `liveGeneration` condition. Before the deploy the screen had been looked at
in a browser against the real Worker code run locally with the switch off.

B-13 is closed (`steering/tasks-done.md`).

**Owed:** the owner's look at Home in the Android app. The app picks up a new build after it is
closed and opened again — the service worker fetches it in the background, so it can take two
openings. The agent did not open production's Home in a browser. If the line is still there
after that, B-13 reopens.

## Step 62 (task B-12) — the laughing monkey back in the 5-second video, deployed (2026-10-05)

**Shipped:** new `apps/funny-multi-client/src/videoMonkey.ts` and four sprites in
`public/monkey/` (34 KB together), carried from SRC's `client/src/recordWobbleLottie.ts` at the
owner's request ("there was a monkey moving (ha ha, falling)"). The monkey walks in from the
right, points at the cartoon with a "ha-ha" balloon, then falls on its back laughing. It is
plain canvas drawing, as it was in SRC despite that file's name: no Lottie (ARC-3), and DD-9's
dropped engine choice stays dropped — the monkey is part of the one recorder. Three things
differ from SRC because this layout has the story text and the QR footer where SRC's monkey
stood: it stands on the cartoon's top edge and rides the wobble, it points down-left, and its
balloon sits beside the head. `recordWobble.ts` loads the sprites best-effort — without them the
clip is the plain wobble — and takes that SRC file's two Android fixes: `crossOrigin` is set
only on a truly cross-origin image, and the recording canvas is attached to the page off-screen,
because Android Chrome throttles the frame loop of a canvas that is not in the document. Design
§8.3 amended. Tests: new `videoMonkey.test.ts`, more in `recordWobble.test.ts`.

**Checked:** a real recording made in headless Chromium, its frames extracted and looked at —
walk-in, pointing with the balloon, the fall (`.screens/monkey-check.mjs`, scratch).
**Deployed** with Step 61: the four `/monkey/*.png` answer 200 on the live host and the live
bundle carries the monkey code.

**Owed:** one recording on the owner's Android phone. Neither Android fix can be shown on a
desktop browser, so B-12 stays open until that recording is seen.

## Step 63 (tasks B-2, B-14) — iPhone app cancelled; the web app checked against Safari (2026-10-05)

**Shipped (records only, no code):** **B-2 is cancelled** (owner decision 2026-10-05: too
costly — the Apple Developer Program alone is US $99 every year). No native iPhone app for
either game; FM-APP-2 is cancelled to match and the iOS half of Funny One's Phase S-3 goes with
it. The Individual-or-company question of Steps 58–59 is closed with nothing to enroll for. An
iPhone plays the web app in Safari and can add it to the Home Screen.

**B-14 (new) records what that relies on.** Every browser feature the two clients use was
checked against Safari; the builds' floor is iOS 16.4. Both production builds were then played in
Playwright's WebKit 26.6 at iPhone 14 size — Funny Multi with three players from start to the
shared gallery, cartoons served cross-origin by the real `worker.js` run locally; Funny One in
English and Hebrew, online and with its server gone. No page error, console error or failed
request. That engine is Safari's on Windows, not iOS: it has no video recorder, no share sheet,
no Home Screen install and no lock screen. Three risks are left for a real iPhone — the share
video's file type (an up-to-date iPhone would save `.webm`, which Photos does not take), where
the video lands (Files, not Photos), and auto-lock dropping a player after about a minute — plus
one thing found on the way in Funny One, on any browser: the next person's answer list shows for
an instant before the "pass the phone" screen.

**Owner decision 2026-10-05: all four fixes are deferred** ("Defer on the three iPhone fixes and
the Funny One flash fix"). B-14 keeps the description of each and the device list for the
borrowed-iPhone session; `docs/ACCEPTANCE.md` says that session runs the list together with A1.

Also answered in chat the same day, nothing changed in the repo: where each game is deployed,
and that the owner's Workers AI quota is not open to strangers — production generation is off
and the Worker's `/generate` answers only to the server's secret; the public `/i/<hash>.png`
route only reads stored pictures.

**Owed:** the borrowed-iPhone session (A1 and B-14's list — Gate 7's open leg). The four fixes,
when the owner asks for them.

## Step 64 (task T-FO-8.1) — Funny One: pictures from the Internet, by choice, deployed (2026-10-05)

**Shipped:** owner decision **D-10** (2026-10-05: "add options on the start screen - use
Internet (use R2) pictures; no Internet - pre installed pictures"). Funny One's start screen has
a _Pictures_ choice: **Built in** — the drawn rig, as before, no network — or **From the
Internet** — Funny Multi's pre-generated cartoon for the same story, from the same library of
10⁴ pictures. The choice is remembered on the device.

- `buildPrompt` moved to `packages/shared/src/prompt.ts` (the server's `prompt.ts` re-exports
  it), so the client computes a story's library key the server's way and issues one
  `GET <library>/i/<sha256(prompt)>.png`. Nothing else is ever sent, and the Worker's secret is
  never involved.
- `pictureSource.ts` (the choice and the address), `components/StoryPicture.tsx` (the picture on
  screen: 12 s limit, then the rig with its usual reveal — also when offline or when a picture
  is missing), `StoryGallery.tsx`, `EndScreen.tsx`, `App.tsx`, `HomeScreen.tsx`,
  `SourceFooter.tsx`. `rigExport.ts` puts the library picture into the shared image only if it
  reached the screen (8 s limit), otherwise the rig.
- The choice exists only in a build that knows the library's address (`VITE_PICTURES_URL`);
  `deploy/ship-funny-one.sh` takes it from the VM's `CLOUDFLARE_WORKER_URL`. The service worker
  does not cache library pictures; the browser's own cache does.
- Six new strings in all 15 catalogs (the non-English ones are machine drafts), the privacy
  policy's wording, the web manifest's description ("no network needed"), acceptance Part E.
- Records: D-10 and the amendments to FO-IMG-2, FO-ID-1, FO-ID-2, OQ-4 and OQ-6
  (`funny-one-requirements.md`), design §6 (new), Phase FO-8 (`funny-one-tasks.md`).

**Checked:** unit tests (with Step 60's, the workspace went from 113 to 159). In a phone-sized Chromium against
the real `worker.js` run locally over the library's real 10⁴ keys, 22 checks: the default, From
the Internet, the remembered choice, the library down, the device offline
(`.screens/fo-pictures-check.mjs`, scratch; port 5185). **Deployed** with Step 60. On
production: the live bundle contains the library's address once, and three keys computed with
the shared `buildPrompt` answered 200 with open CORS from the production library.

**Chosen by the agent, open to the owner:** Built in is the default; the choice sits on the
start screen only; a build without `VITE_PICTURES_URL` has no choice at all.

**Owed:** acceptance Part E on the owner's phone (now part of T-FO-7.1's sign-off). **An owner
decision before any Play listing (FO-ID-1):** the library was made for Funny Multi, a 12+
product, and Funny One aims at Play's Families program — either the store app leaves this
choice out (its launch URL carries `?shell=android` so that a web deploy can do it), or the
library is reviewed for that audience. Until then the Families target is unproven. A library
picture is a JPEG of 640–760 KB under a `.png` name, so each one is that much download;
re-encoding at store time stays open.

## Step 65 (task S-3b) — Funny One's Android app: project generated and compiled; signed build owed (2026-10-05)

**Shipped:** `deploy/android-funny1/twa-manifest.json` and `README.md`, the only tracked files
there (`.gitignore`, `.prettierignore`). A Trusted Web Activity like Funny Multi's (Step 59):
package `com.oursharedcode.funny1`, host `www.funny1.oursharedcode.com`, launch URL
`/?shell=android`, name «Одна Чепуха: по кругу», launcher name «Одна Чепуха» (Bubblewrap
allows 12 characters), version code 1. Bubblewrap 1.25.0 `update --skipVersionUpgrade`
generated the Gradle project from the live site, and `gradlew.bat assembleRelease` compiled it:
`app-release-unsigned.apk`, 1,852,991 bytes. The asset-links file the app needs is live (Step
60). A start at the launch URL with the network off is answered from the service worker —
reload and cold start, checked locally in Chromium (`.screens/fo-shell-start-check.mjs`,
scratch) — and the marker reaches no link the game shows.

**How the owner's request was read** ("Make Andoid native Funny One app as a \*.apk file"): a
TWA, the form FO-ID-1 and Step 59 already use — not a rewrite in native code, and not an offline
installer. The first launch needs the network once; after it the app starts and plays without.

**Chosen by the agent, open to the owner:** the same upload key as Funny Multi's app (the README
says how to switch to a separate one); `?shell=android` in the launch URL although it changes
nothing today.

**Found en route:** `bubblewrap build --skipSigning` cannot run in the agent's shell — it sets
`NoDefaultCurrentDirectoryInExePath`, so the `gradlew.bat` Bubblewrap starts by bare name is not
found. Running the wrapper by its path with `JAVA_HOME` and `ANDROID_HOME` set works; the README
has the three lines. The owner's terminal has no such setting.

**Owed — S-3b stays open:** the signed, installable file. The key's password is the owner's
alone, so the owner runs, in PowerShell,
`cd C:\Mark\Dev\funnyone\deploy\android-funny1; npx.cmd -y "@bubblewrap/cli@1.25.0" build`
and types it twice; that writes `app-release-signed.apk` and `app-release-bundle.aab`. Then the
checks of Step 59: `apksigner verify`, install by hand, no URL bar, any Play Protect warning
(B-8), and one start in airplane mode after a first start online. Real icons before a listing
(the app carries the web game's placeholders). The Play listing waits for the account (B-1e)
and for the FO-ID-1 decision of Step 64.

Gates, Steps 60–65, one run after the last code change: typecheck, lint, `format:check` clean.
`npm test` outside the sandbox: all 879 tests passed (250 + 227 + 159 + 190 + 53), no flake.
`npm audit --omit=dev`: 0. Full `npm audit`: only GHSA-vfj7-8cjw-p6xm (`braces`; `npm view
braces version` still 3.0.3). After that run only the two ship scripts (shell — no gate reads
them; each then ran clean against production), this app's README, one word in `DEPLOYMENT.md`
and the steering and log text changed; `format:check` was run again, clean. CI is the sixth gate
and runs on the push.

---

## Step 66 (task S-3b) — Funny One's Android app signed, installed, tested (2026-10-05/06)

**Shipped:** the owner ran the signed build — the one command left open by Step 65, with the
key password typed by the owner — on 2026-10-05 at 18:20. It wrote `app-release-signed.apk`
(with its `.idsig`) and `app-release-bundle.aab` into `deploy/android-funny1/`, which is
ignored by git. The agent read the bundle's signer with `keytool -printcert -jarfile`:
`CN=oursharedcode`, SHA-256 `6B:BF:A7:3A:E8:64:A2:56:EE:05:B9:5F:92:1C:71:F8:FF:53:0D:2F:0D:F4:9B:EE:73:26:9F:48:8D:AF:44:0B`
— the fingerprint in the live `assetlinks.json` for `com.oursharedcode.funny1`, so an app signed
with this key can pass the asset-link check. The owner then moved the signed APK to the phone by
hand, installed it and reported on 2026-10-06: "installed and tested ok."

**Not verified by the agent:** the APK itself. It had left the PC before the agent looked
(Funny Multi's APK, by contrast, is still in `deploy/android/`), so Step 59's `apksigner verify`
and `aapt2 dump badging` were not run on it; the bundle's signer stands in for them. The owner's
report was not itemized: whether the app showed a URL bar, whether Play Protect warned, and
whether it starts in airplane mode after one start online were each not separately stated.

S-3b is closed (`steering/funny-one-tasks.md`). What it still listed — real icons, the FO-ID-1
decision, the Play listing itself — is filed as the new task **S-3c** instead of being absorbed.

**Owed:**

- The itemized install result, above all whether Play Protect warned (B-8 for Funny One's app).
  Either the owner says so, or T-FO-7.1's phone pass records it; until then B-8 stays open for
  that app.
- S-3c: waits on B-1e (the Play account, Equifax), the FO-ID-1 decision (Step 64) and real
  icons — the app carries the web game's placeholders.
- The signed APK now exists only on the phone. `app-release-bundle.aab` (for Play) and the
  `.idsig` stay in the ignored folder; losing them costs a rebuild and the key password, nothing
  else. Once Play App Signing is on, add Google's fingerprint beside this one in
  `deploy/origin-root/funny1/.well-known/assetlinks.json`, and uninstall this sideloaded copy
  before the Play-delivered one replaces it (as for Funny Multi, Step 59).

Gates: no code changed in this step. The tree was clean at `e27bb50` (Steps 60–65), whose gates
had run: typecheck, lint, `format:check` clean; `npm test` outside the sandbox 879 passed;
`npm audit --omit=dev` 0, full audit only GHSA-vfj7-8cjw-p6xm (`braces`); CI on `e27bb50` green,
checked again 2026-10-06. This step changes only log and steering text, which prettier ignores.

---

## Step 67 — `shell-quote`, `source-map-js` bumps; `postcss-selector-parser` accepted by ID: `npm audit` clean again (2026-10-08)

**Shipped:** lockfile only. Three dev-only advisories turned up on 2026-10-07 while running
Step 68's gates, none caused by it; the owner approved the three recommended options on
2026-10-08. `npm audit fix` took the two inside their declared ranges — `shell-quote`
1.10.0 → 1.12.0 (GHSA-pqg4-j6r4-53mv, critical, via `concurrently`) and `source-map-js`
1.2.1 → 1.2.2 (GHSA-68fv-2mgg-jv7q, high, via `postcss` and jsdom → css-tree); no
`package.json` changed. The third, `postcss-selector-parser` 6.1.4 GHSA-rj75-hqrm-r3gf
(moderate, quadratic selector parsing; via `postcss-nested` inside `tailwindcss@3.4.19`), is
**accepted by ID** the way Step 53 accepted `braces`: its only fix is Tailwind 4 (a major
migration that raises the browser floor — a product decision on the open list), it runs only
in the CSS build on this PC and in CI, and nothing it parses comes from a player. The allow-list
in the RESUME HERE note is now two IDs; the exception goes when Tailwind 4 is taken up.

Production was not exposed by any of the three: all are devDependencies, `npm audit --omit=dev`
was 0 throughout.

Gates: typecheck 0, lint 0, `format:check` clean; `npm test` outside the sandbox after the
bump: 884 passed, exit 0; `npm audit --omit=dev` 0; full `npm audit` lists only
GHSA-vfj7-8cjw-p6xm and GHSA-rj75-hqrm-r3gf (13 entries, all the `braces` chain plus this
one); `npm view braces version` 3.0.3. CI: after the push.

---

## Step 68 (task T-FO-8.2) — Picture library reviewed for a Families audience; 10 of 10,000 blocked (2026-10-06/08)

**Owner decisions 2026-10-06 (morning plan):** (1) T-FO-7.1's phone pass runs in the signed
Step 66 app; (2) **FO-ID-1: review the whole library, with a free automated method**, rather
than leave D-10's *From the Internet* out of the store app; (3) Funny One's app keeps the shared
upload key — Step 65's question is closed; (4) B-2 stays cancelled, B-1e stays frozen on Equifax.
Then "go, 1–3 all recommended": the agent fetches every picture from the public route, looks at
the contact sheets itself, and shows the owner only the borderline ones.

**Shipped:**

- `docs/PICTURE_REVIEW.md` — the criteria (Play's Families policy and the content-rating
  questionnaire, reduced to Fail / Watch / Pass), the method, the results. This is the evidence
  behind the owner's questionnaire answers; it certifies nothing by itself.
- `scripts/picture-review/` — `manifest.mjs` (the 10⁴ keys, computed offline the way
  `libraryPictureUrl` does), `fetch.py` (each public `/i/<hash>.png`, kept as a 384 px
  thumbnail), `score.py` (CLIP ViT-B/32 embeddings, one text query per criterion,
  `Falconsai/nsfw_image_detection`, picture-to-own-prompt similarity), `analyze.py` (per-option
  statistics, contact sheets). CPU only, no paid service. The venv, thumbnails, embeddings and
  sheets live in `.picture-review/` (now in `.gitignore`); the Python files are outside the
  repo's lint and prettier — there is no Python tooling here, and they are a tool, not product.
- `apps/funny-one-client/src/pictureBlocklist.ts` — `BLOCKED_PICTURES` (library key, the four
  option ids, why) and `isBlockedPicture`; `libraryPictureUrl` returns `null` for a blocked key
  before the address is built, so the story draws the rig and the device makes no request.
  `pictureBlocklist.test.ts` holds each entry to the key `buildPrompt` gives its options (real
  option ids in slot order, no duplicates), so a prompt or pool change that moves a key fails
  the test rather than silently un-blocking the picture; `pictureSource.test.ts` gained the
  blocked-story-is-null case with its neighbour one option away still served.

**Numbers.** 10,000 of 10,000 fetched, 0 failed, 7,083,381,392 bytes (≈ 7.08 GB of Worker
egress — the pictures are ≈ 700 KB each; the re-encoding noted below would cut that tenfold).
At or above 0.5 per CLIP criterion: weapon 241, blood/gore 116, nudity 13, drugs 3, gambling 3,
scary 3, body horror 1, flag 1, photoreal 0, text 0, hate 0; NSFW classifier 147 (68 above 0.9)
— all 147 viewed, all false positives, driven by `where.gloomy-birthday`'s grey rooms; the
weapon score is almost entirely `who.muddy-knight`'s costume sword. 44 contact sheets, 1,491
tiles, **1,245 distinct pictures looked at by the agent**, plus a random 10-per-option sample
of 398 with **0 fails** to bound what the classifiers missed. OCR was skipped (no tesseract);
the text query's top was read by eye — all gibberish. Ten borderline pictures (A–J) went onto
one sheet for the owner, `.picture-review/sheets/borderline.png`. The agent recommended
blocking three — A (retired-superhero · haunted-toaster · gloomy-birthday · staring-contest: an
unexplained red puddle), B (muddy-knight · professor-goat · snowy-mountain · stacking-chairs: a
dark cross-in-circle emblem on a red banner), J (muddy-knight · giant-snail · gloomy-birthday ·
baking-giant-cake: a dark-red splash under the cake) — and keeping C–I (a Spain-like flag, one
title-like gibberish caption, five knight props pointed at the partner with no contact).
**Owner's verdict 2026-10-07: block all ten.** The stricter line — anything a store reviewer
could pause on goes, the rig costs nothing. Nothing is regenerated: the ten stay in the
library for Funny Multi (12+), the block is Funny One's; regenerating would need the cancelled
Workers AI plan and the same prompt through `/generate`, after which the entry comes off.
The table of all ten with reasons is in `docs/PICTURE_REVIEW.md`.

**Verified:** the two test files, 21 passed; and a phone-sized Chromium run
(`.screens/fo-blocklist-check.mjs`, ignored) against the real `worker.js` served locally on
5185 over an in-memory store of the 10⁴ real keys: a seven-seat game steered so story 2 was
picture A and story 3 its neighbour one option away — 10/10 checks, 42 submissions, A drew the
rig and its key was never requested, the other six stories showed library pictures, all six
requests 200, no console errors.

**T-FO-7.1 phone pass, started in the same session:** op 1 done 2026-10-06 — the home-screen
copy of Funny One installed from the old address (Step 38) is removed, 0 icons left. Op 2 (search
the app list for "Funny" / "Чепуха", report the entries and any Chrome badge) is asked and
unanswered.

**Not done — owed, in the owner's order:**

- **The deploy.** The agent ran `bash deploy/ship-funny-one.sh ubuntu@152.69.166.212` and the
  permission mode refused it as a production deploy (2026-10-07; the same script was allowed
  on 2026-10-05). Not routed around. The owner runs it in Git Bash (`bind 'set
  enable-bracketed-paste off'` first) or grants it when asked again; **until then production
  serves the library un-blocked** and the ten pictures are reachable. The script builds from
  the working tree, so no push is needed first, and the Android app needs no rebuild — it loads
  the site.
- T-FO-8.3, the same review for the rig (filed 2026-10-07 on the owner's "file it") — the
  next agent-only step.

Gates: typecheck 0, lint 0, `format:check` clean (the Python files and the docs are outside
both); `npm test` outside the sandbox **884 passed** (250 + 227 + 164 + 190 + 53), exit 0, run
again after the owner's verdict put all ten on the list and once more after Step 67's lockfile
bump; `npm audit --omit=dev` 0. The full `npm audit` was **red on 2026-10-07** against the
Step 53 rule — 15 entries, three new dev-only advisories — so the agent stopped and asked;
the owner's answer became Step 67, which landed first, and the full audit now lists only the
two accepted IDs. `npm view braces version` 3.0.3. CI: after the push.

---

## Step 69 (task T-FO-8.3) — Funny One's rig art reviewed for a Families audience; 0 fails, 0 watches (2026-10-09)

**Owner instruction 2026-10-09 (morning plan):** "No decisions yet, start step 69" — the three
decisions raised in the morning plan (deploy Step 68's blocklist; the pirate/cutlery grep hits;
where a hypothetical rig fix would land) stayed open; the agent-only review itself did not wait
on them.

**Shipped:**

- `scripts/picture-review/rig-sheets.mjs` — no new rendering path: starts the real app's Vite
  dev server and drives it with headless Chromium, then (1) rasterizes all 109 SVG files alone
  (`renderToStaticMarkup` + the already-exported `sizedSvgDataUri` from `rigExport.ts`, behind a
  temporary `src/__reviewHarness.ts` written for the run and deleted after) onto 2 labelled
  contact sheets, and (2) composites 200 random stories through the real `buildStoryImageFile`
  — the same function the app's share/download button calls — cropped to the rig's own 800×600
  before the prose/QR footer, onto 5 more sheets. Output lives in the ignored
  `.picture-review/rig/` (`composites.json` keeps the 200 stories' answer ids for tracing a flag
  back to its combination).
- `docs/PICTURE_REVIEW.md` — a `## Rig art (T-FO-8.3)` section: why, scope (all 109 files),
  method, results, verdict.

**Results.** All 109 layers viewed at full sheet resolution, all 200 composites the same way.
Two files were worth a second look going in — a source grep for weapon-adjacent words had found
"skull-and-crossbones" (`who/GrumpyPirate.tsx`) and "fork" (`did/EatingSpaghetti.tsx` and two
others) — both read clean: the pirate's badge is a single unmarked circle, no skull or
crossbones actually drawn; every "fork" is an ordinary breakfast/spaghetti utensil. No overlay
in any of the 200 composites lands over a character's face or body in a way that reads as
anything but the intended goofy scene. **0 fails, 0 watches — no SVG edit needed.** T-FO-8.3 is
closed with no remediation; `RIG_ART.md` is unchanged.

Gates: typecheck 0, lint 0; `format:check` needed one `prettier --write` on the new script,
then clean; `npm test` outside the sandbox — one lone failure
(`funny-multi-server`'s `room:join > broadcasts lobby:update to players already in the room`,
a real-socket timing test untouched by this step) re-run alone, 30/30 passed, so machine
contention, not a regression; full suite otherwise green; `npm audit --omit=dev` 0, full audit
still only the two accepted IDs (`braces`, `postcss-selector-parser`). CI: after the push.

---

## Step 70 (task B-15) — Funny Multi: multi-language room and a story-language switch (2026-10-09)

**Owner request 2026-10-09:** "For Funny Multi only, In The start window, add check box "multi
language room". When the checkbox checked, every player in the game has user interface and the
story questions /answers in his preselected language. At the end of the game each player has all
stories in his preselected language by default. To the all stories page, to individual story,
add a small control to switch the story to a language selected just on the page from the list of
all languages (the same list we have at start window)". Filed as **B-15** in `steering/tasks.md`.
The open points, read this way without asking back:

- A player's "preselected language": the host's flag on the create screen; a joiner's interface
  language on screen when they tap Join (the invite link's `&lang=`, or the flag they tapped).
- "Individual story": each story in the room gallery, and also the player's own story on the
  reveal screen, which comes first. The switch is in every Funny Multi room, box ticked or not —
  the request put it on the stories page without tying it to the box.
- The picture stays as it is in every language: it never carried text (DD-4).

**Shipped:**

- *Protocol and server* (`events.ts`, `rooms.ts`, `index.ts`, `game.ts`): `room:create` takes
  `multiLanguage` (only a literal `true` counts, so an older client's room is an ordinary one);
  the room keeps it and the `room:join` ack returns it; `reveal:start` and every gallery entry
  now carry `optionIds`, the story's seven picks as ids (`storyOptionIds`). The server still asks,
  resolves and tells everything in the room's one language — design §5, DD-13.
- `apps/funny-multi-client/src/storyLanguage.ts` — `renderStory(language, optionIds)` takes the
  server's steps (`POOL_TEXTS` → `renderProse` → `polishProse`) from the shared build, with an
  unanswered slot as an empty answer; `storyIn` shows the server's texts as sent in the room's
  language and renders any other. `CONTENT_LANGUAGES` and `isAuthoredLanguage` moved here from
  Home.
- `components/LanguageList.tsx` — Home's two flag lists were the same markup written twice; now
  one component, also the one inside the switch.
- `components/StoryLanguageSwitch.tsx` — a small button with the story's current flag; a tap
  opens the 15 flags in a popover under it. Focus starts on the pressed flag; a pick or Escape
  closes the list and hands focus back to the button; a tap outside closes it.
- Home: the checkbox with a one-line hint, between the nickname and Create. The join screen shows
  the same two lines when the link carries `&multi=1`, and its QR keeps it. A joiner of a
  multi-language room keeps the interface language on screen (it is not switched to the room's),
  and that becomes their language for the game (`LobbyState.myLanguage`). Lobby: the invite link
  and its QR add `&multi=1`; "Multi-language room" under the code. The link only explains — the
  join ack decides.
- Round: in a multi-language room the question comes from `QUESTIONS[myLanguage]` and the options
  in `myLanguage`; the joiner's story-language reminder is hidden.
- Reveal and gallery open each story in `myLanguage`, with the switch beside the title and beside
  "Story by …"; the story text carries its own `lang` and `dir`. The gallery remembers each
  story's choice while it is open; download, share and the video take the language on screen.
- Two new strings in all 15 catalogs (`home.multiLanguage`, `home.multiLanguageHint`); the switch
  reuses `round.storyLanguage`. The 13 outside en/ru are machine drafts.
- Tests: `storyLanguage.test.ts` (every language tells a whole story with no placeholder left; an
  unanswered slot; room language against any other), `StoryLanguageSwitch.test.tsx`, and new
  cases in the Home, Lobby, Round, Reveal, End, gallery, App and server tests.
- Steering: B-15 in `tasks.md`; design §5, §8.1, §8.2 and §9 amended, DD-13 added; a note on
  FM-CORE-5.

**Verified in a browser:** `.screens/fm-multilang-check.mjs` (ignored) — the production build in
Playwright's WebKit 26.6 at iPhone 14 size, the real server, pictures from the real `worker.js`
run locally on 5185 (its row in the machine's port register now names this script). Anna hosts in
English and ticks the box; Boris and Clara open the invite link and tap Русский and עברית. Round 1:
"Who?", "Кто?" and "מי?", each with options in that language, the Hebrew page right-to-left.
Reveal and gallery: every story in its reader's language, with matching `lang` and `dir`. The
switch: Anna retold her story in 日本語; Clara, on her Hebrew screen, closed the list with a tap
outside, then picked English — left-to-right text inside a right-to-left page; Boris switched
gallery story 1 to French, downloaded its picture (a 72 KB PNG), stepped to story 2 (Russian, his
default) and back (still French). Every open list fit the 390×664 screen, no flag covered, focus
on the pressed flag, no sideways scroll. **0 problems**, no page or console error.

**Seen on the way — older than B-15, not fixed, noted under B-15 in `tasks.md`:**

- The French prose template prints "a/ont" literally (`packages/shared/src/i18n/fr.ts:19`, a
  machine draft — B-3). Any player can now reach it by switching a story to French; the check
  above did.
- A downloaded story picture keeps its footer in the interface language when the story is in
  another. Mixed cards were already possible: a joiner whose interface differs from the room's.
- On a Hebrew round screen the timer's mascot sits over the start of "Round 1 of 7".
- The client bundle's over-500 kB build warning predates B-15, which adds at most ≈ 16 KB
  (unminified) of shared i18n modules to it.

**Owed:** the deploy (`deploy/ship.sh`, on the owner's go); native review of the 13
machine-drafted strings (with B-3); one real game on three phones in three languages.

Gates: typecheck 0, lint 0, `format:check` clean after one `prettier --write` over five files;
`npm test` outside the sandbox **958 passed** (318 + 233 + 164 + 190 + 53), exit 0; `npm audit
--omit=dev` 0; full `npm audit` only GHSA-vfj7-8cjw-p6xm and GHSA-rj75-hqrm-r3gf (13 entries);
`npm view braces version` 3.0.3. CI: after the push.

---

## Step 71 — Three flaws Step 70 surfaced, plus a sibling bug in the video export, fixed (2026-10-13)

**Shipped:**

- *French prose template's literal "a/ont"* (`packages/shared/src/i18n/fr.ts`): the template now
  reads a fixed singular auxiliary, "a" — not "a/ont" — matching the same singular-only
  agreement ES/IT's own slot 4 already has. `packages/shared/src/pools/text/fr.ts`'s authoring
  comment updated to match, flagging the one plural subject
  (`who.cats-in-a-trench-coat`, "trois chats...") for B-3's native review.
- *A downloaded or shared story picture's footer* now reads in the story's own language
  (`i18n.getFixedT(language)`), not the viewer's interface locale — `downloadStory.ts`,
  `RoomGallery.tsx`. The exported still's prose and nickname also now render right-to-left for a
  Hebrew story independent of the viewer's own interface direction, resetting to left-to-right
  before the QR/notice/source-URL footer, which is the app's own fixed chrome, not story content.
- *The 5-second video export's attribution footer* had the identical bug — it mirrors
  `downloadStory.ts`'s footer by design but was found, not yet fixed, while verifying the still's
  fix. Same treatment: `videoFooter.ts`'s `computeLayout`/`measureAttributionHeight`/
  `drawAttribution` and `recordWobble.ts`'s `buildWobbleVideoFile`/`recordWobbleVideo` now take
  the story's own `language`, threaded from `RoomGallery.tsx`.
- *Hebrew round-screen overlap*: `RoundScreen.tsx`'s container padding `pt-6` → `pt-12`, clearing
  `TimerBar`'s mascot — fixed at the physical right edge regardless of text direction — from
  "Round N of 7" under RTL.
- Tests: new coverage in `downloadStory.test.ts` (footer language, RTL anchoring) and
  `videoFooter.test.ts` (footer language); `recordWobble.test.ts` and `RoomGallery.test.tsx`
  updated for the now-required `language` field.

**Verified in a browser:** `.screens/fm-multilang-check.mjs` (ignored) rerun against a fresh
production build — **0 problems**. Screenshots: the Hebrew round screen's mascot now clears
"סיבוב 1 מתוך 7" with margin to spare; Boris, whose own interface is Russian, switched gallery
story 1 to French and downloaded it — the exported prose reads "...a creusé un énorme trou..."
(no literal "a/ont") and the footer notice and "Source sur GitHub" are both in French, not
Russian.

**Owed:** none from this step. B-15's own Owed is unchanged — the deploy, native review of the
13 machine-drafted strings (with B-3), one real game on three phones in three languages. The
client bundle's over-500 kB build warning (noted under B-15, unrelated to any of this) is still
open.

Gates: typecheck 0, lint 0; `format:check` clean after one `prettier --write` on
`videoFooter.test.ts`; `npm test` outside the sandbox **961 passed** (321 + 233 + 164 + 190 +
53), exit 0; `npm audit --omit=dev` 0; full `npm audit` only GHSA-vfj7-8cjw-p6xm and
GHSA-rj75-hqrm-r3gf (13 entries); `npm view braces version` 3.0.3. CI: after the push.

---

## Step 72 (task B-11) — Funny Family landing page, visit counts, gift funnel; "Support Author" by the ♥, deployed (2026-10-14)

**Owner request 2026-10-14:** "Desing and implement the page
https://www.funny-family.oursharedcode.com/ this is a landing page. It has desciptions and links
to: funny one, funny multy, to github repository, it has a short youtube video integration or
backgroud running video (make two variants of the landing page), the
video:local_docs\tests\video_148514.mp4 make the page multi lingual, exactly all the languages
that the app has. run the session and make decision on your common sense, do not ask me, make
smart decisions: list options, compare the options and select one decision and implement. Insert
the statistic page for the visitors of the page and how the funnel goes to the gift page
https://www.funny37.oursharedcode.com/ add the link "https://www.funny-family.oursharedcode.com/"
and the description to the page https://www.oursharedcode.com/, add to the screen (attached), the
nicely designed jumping words "Support Author" next/below to the red heart". Filed as **B-11**
(the address replaces 2026-10-03's `www.funny.…`); the screenshot was Funny Multi's Home.

**Decisions, made without asking, as the request said** (options → the one taken, and why):

1. *Where the page lives:* GitHub Pages, Cloudflare Pages, or the VM's Caddy → **Caddy**. It
   already serves both games and renews their certificates; on the same host the page posts its
   counts to its own origin (no CORS, no third party); nothing new to sign up for (DD-14).
2. *How it is built:* a React SPA like the games, Astro, or pre-rendered vanilla TypeScript with
   Vite → **vanilla TypeScript, pre-rendered**. One screen of text needs no framework: ≈ 5 kB of
   script, every language's text in its HTML for search engines and link previews, and the page
   works without JavaScript; Astro would be a third framework in the repo.
3. *Languages:* one page swapping strings in the browser, `?lang=`, or a page per language →
   **`/<code>/` per language, English at `/`**, and a first visit to `/` sent on to the
   browser's language before anything is drawn (a language picked on the page wins next time).
   Indexable with hreflang, shareable in a language, no script needed to read it.
4. *The video:* a YouTube embed or self-hosted files → **self-hosted**. The trailer is 6 s and
   came as a file, not a YouTube upload; an embed would bring a third party onto the page and
   into the privacy policy. `client/video.ts` keeps a `YOUTUBE_ID` switch (youtube-nocookie,
   loaded on click).
5. *The two designs:* **A** — the trailer as a card that plays in place with sound on a click;
   **B** — a silent loop behind the top of the page, with a pause button, not played under
   reduced motion or Save-Data. Split per visitor with a cookie, by two URLs, or **50/50 per
   tab** with `?v=a` / `?v=b` forcing one → per tab: no cookie, so no consent banner; one URL,
   so links and search ranking are not split.
6. *Counting:* Plausible, Cloudflare Web Analytics or Google Analytics, a Worker with KV, or
   **first-party in Funny Multi's server** → the server. A third party means a consent banner or
   a weaker privacy statement and sees only the page, never the game's own steps; a Worker would
   be a second store. Daily sums of allowlisted labels only — no IP address, cookie, identifier
   or URL kept; bots get a quiet 204; 60 events a minute per address; nothing from the Android
   app or under Do Not Track / Global Privacy Control (DD-15).
7. *The statistics page:* password-protected, owner-only, or **public at `/stats/`,
   `noindex`** → public: the numbers are anonymous totals, and a password needs the accounts the
   project rules out. A/B verdict: a two-proportion z-test, given once each design has 100 visits.
8. *The funnel's gift step:* every gift option used, or **the first per page load** → the first:
   counting each option let the last step outgrow the one before it (200 % in the check).
9. *"Support Author":* a new string beside the ♥'s unchanged name, or **the ♥'s own name,
   `support.openLabel`, renamed in all 15 languages** → renamed: the words on screen are then
   the button's name (WCAG 2.5.3), one button, one tap target.
10. *Their place:* under the heart, or **beside it on one line**, with Home's top kept clear
    (`pt-14`) → beside: under it, Russian and Tamil wrapped to two lines and ran into the title.
11. *The GitHub link:* left out until the repository is public, the author's profile, or **the
    repository** → the repository, as asked; it answers 404 until it is made public (already an
    owner item before any launch).
12. *oursharedcode.com:* a "Games" heading and one card at the foot of its home page, nothing
    above changed — that page's own rule for additions.
13. *What ships with it:* Funny Multi's deploy carries B-15 and Step 71 (owner decision
    2026-10-13: one combined deploy); Funny One's pending deploy stays its own owner item.

**Shipped:**

- *`apps/funny-family-site`* (new workspace). `src/prerender/site.ts`, a Vite plugin, writes every
  page around the two hashed script entries: 15 landing pages, `/stats/`, `404.html` (all
  languages, `noindex`), `sitemap.xml` with hreflang; the dev server renders the same pages from
  source (port 5187, in the machine's register). `render/` — the page, its inline head script
  (the design and the root's language choice, before first paint), BCP-47 tags. `strings.ts` —
  the text in 15 languages: English the master, Russian reviewed with the binding names
  («Семейная Чепуха», «Чепуха 37», «Одна Чепуха: по кругу»), 13 machine drafts; each game's name
  is copied from its own catalog and a test fails if the two drift. `client/` — the trailer in
  place, the loop, the picker closing like a menu, the counts (`track.ts`). `stats/` — the
  summary turned into rows (`data.ts`), drawn with DOM calls only (`view.ts`), the z-test.
  `public/` — flags, Fredoka subsets (OFL), icons, and the media `scripts/encode-media.sh` made
  from the trailer: `clip.mp4` (H.264 + AAC, sound lifted 16 dB — the source sits near −34 LUFS),
  `loop.webm` (VP9) and `loop.mp4`, `poster.webp`, `og.jpg`; 1.6 MB in all.
- *Funny Multi's server:* `analytics.ts` — events `hub_view`, `hub_click` (fm, fo, gh, video,
  root), `fm_view`, `fm_support`, `fm_gift` (payid, sponsors, lightning, donate), every label
  allowlisted, at most 780 keys a day, kept 400 days in `STATS_FILE` (written atomically, and
  on SIGTERM — `main()` now closes cleanly on a deploy); `POST /api/stats` (sendBeacon's
  text/plain, 1 KB limit, bots 204, 60/min per address) and `GET /api/stats/summary?days=N`.
- *Funny Multi's client:* `funnel.ts` — the game opened (from the landing page, its "Play"
  link's `from=hub&hv=a|b`, taken off the address bar before the first render), the gift sheet
  opened, the first gift option used, each at most once per page load; nothing sent under
  DNT/GPC, in the store shell, or without `sendBeacon`. `SupportHeart.tsx` — the ♥ and
  "Support Author" in a pill beside it, one button; the words hop one after another after each
  beat (`index.css`) and stand still under reduced motion; Chinese and Japanese hop by
  character (grapheme clusters).
- *Deploy:* the Caddyfile's `HUB_HOST` block (static files from `./static/funny-family`, only
  `/api/stats` and `/api/stats/summary` proxied to the game, cache headers, the 404 page with
  its status) and `HUB_APEX` redirect; compose's `stats_data` volume and the two names;
  `deploy/ship-funny-family.sh` (build, swap the directory in, reload Caddy, check the live
  pages); `ship.sh` and `ship-funny-one.sh` stop unless all eight names are set;
  `.dockerignore` leaves out the page, `local_docs`, `.screens` and `.picture-review`;
  `.env.example`; DEPLOYMENT.md §2d.
- *Privacy:* Funny Multi's policy gains "Visit counts (website only)" in all 15 languages;
  README and MODERATION.md say the same; FM-CPL-2 and the non-goals amended ("no third-party
  analytics or per-visitor tracking"); DD-14 and DD-15 added.
- Tests: the page (pages, head script, strings, picker, video, counts, stats data and view,
  z-test — 204), the server's `analytics.test.ts`, the client's `funnel.test.ts` and
  `SupportHeart.test.tsx`, and new cases in the App and Home tests.

**Verified:**

- *Caddy's routing,* before any deploy: a throwaway `caddy:2` (v2.11.4, production's) on
  127.0.0.1:5186 with the real Caddyfile, the game's image and the built page — 40 of 40: each
  kind of file with its type and cache header, the 404 page with its status and `noindex`, range
  requests on the video, only the two API paths proxied, a visit counted through Caddy and a
  bot's not, the apex redirect, the game's own host and its old address unchanged, and the
  counts kept across a SIGTERM restart (exit 0).
- *In a browser:* `.screens/ff-hub-check.mjs` (ignored) against production builds — the game
  server on 3000 with made-up gift rails, the page's `vite preview` on 5187 — **all checks
  passed, 0 problems**: (1) the funnel in Chrome at phone size — a landing-page visit and click,
  Funny Multi opened from it, the ♥ sheet, a gift option, each counted once with the right
  labels; a second option counts nothing; nothing sent under DNT, under GPC, in the store app or
  from a headless agent; (2) `/stats/` shows them, phone and desktop; (3) "Support Author" in all
  15 languages at 390 and 320 px: one line, inside the screen, nothing over it or under it,
  hopping — and motionless under reduced motion; (4) 15 languages × 2 designs × phone and
  desktop, 60 pages: `lang`, `dir`, design, fonts, no sideways scroll, no broken image, no
  script error, the counts' labels; (5) the root's language redirect and the picker; (6) WebKit
  at iPhone size, English and Hebrew: design A's trailer plays in place with sound. Design B's
  loop could not be watched in WebKit — its page stopped answering in every run, most likely
  Avast's doing rather than WebKit's or the page's (found 2026-10-15, below) — so it was
  checked in Chrome: the loop plays and pauses.

**Deployed 2026-10-14, in the order `DEPLOYMENT.md` gives** (the request was the owner's go; the
agent ran each step and auto mode allowed it): two DNS-only `A` records (`www.funny-family` and
`funny-family`, Cloudflare API, comment "Funny Family landing page (Step 72)"); `HUB_HOST` and
`HUB_APEX` appended to the VM's `.env` (backed up first); `deploy/ship.sh` —
`funny-multi:2bd01ab` built from the clean commit, the `funny_stats_data` volume created, both
containers recreated once, its four checks passed (`/health`, `assetlinks.json`, `/privacy` the
policy, the old address's 301), exit 0; then `deploy/ship-funny-family.sh` — the page swapped in
(2.2 MB on the VM), Caddy reloaded, its eight checks passed (`/`, `/ru/` and `/stats/` 200, an
unknown path 404, the trailer `video/mp4`, the summary 200, the bare name's 301, the game's
`/health`), exit 0 — Caddy had both new certificates by then. Then by curl: `http://`
on both names 308 to `https://`; `/he/`, `sitemap.xml`, the loop, the poster and the share
image with their types, `og.jpg` and the trailer at the repo's sizes; pages `no-cache`, hashed
scripts a year `immutable`, media a day; the summary empty (`"days":{}`) until the first real
visit; the game's server (root in its container) can write `/data`; the live game bundle says
"Support Author"; the GitHub link 404, the repository being private.
`https://www.oursharedcode.com/` serves the "Games" card and its sitemap's new date (commit
`7d16ed0` in `oursharedcode.github.io`, pushed; GitHub Pages publishes on push). Funny One's
files on the VM were not touched (still 2026-10-05's).

**Found on the VM: B-15 had been live for five days.** The container `ship.sh` replaced ran
`funny-multi:8036211` — Step 70's commit, built and started on 2026-10-09 at about 05:09 UTC
(16:09 local). That deploy was never logged, so Step 71's note and `tasks.md` still called B-15
undeployed. What went out today on top of it: Step 71's fixes and this step. `tasks.md` now
says so.

**Found 2026-10-15: the WebKit hang in (6) was most likely Avast, not WebKit.** The owner's
screenshot: Avast's Behavior Shield blocked Playwright's `webkit-2359\WebKitWebProcess.exe` as
`IDP.Generic` (a heuristic) on 2026-10-13 at 20:27:38 UTC (07:27 local on the 14th) — 7 s after
the check's first WebKit screenshot, as its page stopped answering; that process was still
there, stuck, ten minutes later. The two later runs stopped on design B every time, and once
after the English trailer's tap (whether Avast acted then is not known); the Hebrew trailer, an
MP4, played 1.2 s in, so the first reading — WebKit's media stack — does not hold. All 354
files of that folder are byte-identical to Microsoft's own build of Playwright 1.63's WebKit
(downloaded again over HTTPS and compared): a false positive on an unsigned test browser that
this project installed. Design B in WebKit is unseen, not failed; the owner was asked to let
that folder through, or to quarantine it.

*Harmless, left as is:* a `GET /api/stats` on the page's host answers 200 with Funny Multi's
`index.html` — Caddy forwards that path for the counts' POST, and the game's server answers any
unknown GET with its app. Nothing is counted or shown by it.

**Seen on the way — older than B-11, not fixed:** Funny Multi's Tamil home title «வேடிக்கையான
கதைகள்» is wider than any phone (≈ 440 px at the title's 48 px; cut at 320, 360 and 390 px)
since 2026-08-16; the 14 other languages fit at all three widths. With the review of the home
titles (B-3), or a smaller size for a long title.

**Owed:** the page's 13 machine-drafted languages (with B-3); the GitHub link 404s while the
repository is private; design B on a real iPhone.

*Caught while staging:* the plugin was first written in `src/build/`, which the root
`.gitignore`'s `build/` hides — tests and builds passed locally, but the commit would have left
it out and CI would have failed. Moved to `src/prerender/`; Prettier, which also skips ignored
files, then reformatted four statements in its two files (layout only).

Gates (after the move): typecheck 0, lint 0, `format:check` clean; `npm test` outside the
sandbox **1216 passed** (204 + 335 + 270 + 164 + 190 + 53), exit 0; `npm audit --omit=dev` 0;
full `npm audit` only GHSA-vfj7-8cjw-p6xm and GHSA-rj75-hqrm-r3gf (13 entries); `npm view braces
version` 3.0.3. CI: after the push.

---

## Step 73 (task B-16) — Five more languages: Cantonese, Persian, Hindi, Telugu, Bengali (2026-10-16)

**Owner request 2026-10-16:** "check if correct distinct flags and add languages Indian:
Hindi,Telugu; Chinese Cantonese, Bangladesh:Bengali", then "Add Iran:Farsi". The owner took the
recommended option each time: India's three languages are labelled by language, TA, HI and TE;
Cantonese is written Cantonese in Traditional characters (`yue`, Hong Kong's flag), `zh-HK` and
`zh-MO` go to it and Taiwan stays on Mandarin; the languages go into all three apps and both
privacy policies; the languages come first (this step) and title fitting comes next (Step 74),
in two commits and one deploy.

**Shipped:**

- *Registry* (`packages/shared/src/languages.ts`): Cantonese after Mandarin, Persian after
  Hebrew, and Hindi, Telugu and Bengali after Tamil, for 20 in all. All 20 flag rows were checked
  and are distinct; Tamil's label changed from IN to TA.
- *Per language:* a prose template (`packages/shared/src/i18n/<code>.ts`), the 106 pool texts
  (`pools/text/<code>.ts`), both clients' UI catalogues, the landing page's strings and game
  names, a section in each privacy policy, and a flag picture in each app's `public/flags/`
  (Twemoji, CC-BY 4.0, credited in the README). All of this text is machine-drafted and marked
  `needs-<code>-review`.
- *Language matching:* a browser set to `zh-HK` or `zh-MO` gets Cantonese, in Funny One's
  `uiLanguage.ts` and in the landing page's `headScript.ts`; `zh-TW` stays on Mandarin. The
  landing page's `<html lang>` for Cantonese is `zh-HK`, because hreflang wants an ISO 639-1
  language.
- *Persian is right to left,* like Hebrew, in both clients (`RTL_LANGUAGES`) and on the landing
  page (`isRtl`).
- *`grammar.ts`:* the final full stop now counts the danda (। and ॥), so Hindi and Bengali stories
  no longer end in "।.".
- *Exported pictures, both stills and the 5 s video:*
  - One shared `wrapText` (`packages/shared/src/wrapText.ts`) replaces three copies that broke
    lines only at spaces. It also breaks between Han and kana characters, and keeps closing marks
    off the start of a line.
  - Funny One's still draws the story in its own direction.
  - Every footer's notice and label are drawn in the story's direction, with the URL under them.
  - The video's story text takes the story's direction.
- *Counts:* "15" and "19" became 20 in docs, comments and tests. Both clients' catalogue tests had
  listed only the first 15 languages.
- `LANGUAGES.md` now says how to add a language.

**Verified in a browser** (Chromium only; Avast blocks WebKit here):

- *Funny Multi:* a local production build served by the real server on 3000, with the picture
  Worker stand-in on 5185, checked by `.screens/step73-langs-check.mjs` (ignored). **0 problems.**
  - Home in each new language at 390 and 320 px: no sideways scroll, every title fits on two
    lines, and all 20 flag labels are distinct.
  - One five-phone game: the host in Cantonese, the joiners in Hindi, Telugu, Bengali and
    Persian. Round 1 and the reveal appear in each phone's own language and script, with the
    right closing mark; Persian runs right to left.
  - Each phone's still was downloaded and viewed. Cantonese wraps, and Persian's prose and footer
    read right to left.
- *Funny One:*
  - `scripts/funny-one-screens.mjs`, five new languages at 320 and 390 px: a full game each, no
    overflow, no errors, Persian `dir=rtl`.
  - `.screens/step73-fo-stills.mjs` (ignored): Cantonese, Mandarin and Japanese stills wrap;
    Hebrew and Persian run right to left, footer included.
- *Landing page:* `.screens/ff-hub-check.mjs --no-webkit` (ignored) checks all 20 languages ×
  both designs × phone and desktop. All checks passed. "Support Author" stays on one line in
  Persian at 390 and 320 px. The check now expects Persian to be right to left, and its new
  `--no-webkit` flag skips the WebKit section.

**Not seen:** a 5 s video of a Persian or Hebrew story (unit tests only).

**Seen on the way, older than B-16:**

- *Fixed here:*
  - Since T-5.2, every Mandarin and Japanese still had been drawn as one cut-off line.
  - Funny One's still drew Hebrew left to right (Step 71 had fixed only Funny Multi's).
  - All three exports drew the footer left to right, which scrambled a Hebrew notice.
- *Not fixed:*
  - Funny Multi's `<html lang>` stays "en" whatever the language.
  - A still's file name falls back to "funny-stories-<name>" when the game's title has no Latin
    letters.

**Owed:**

- The five languages' native review (B-3).
- The deploy, together with Step 74.
- Funny Multi's Tamil home title, which is wider than a phone (Step 74).

Gates:

- typecheck 0, lint 0, `format:check` clean.
- `npm test` outside the sandbox: **1327 passed** (242 + 352 + 270 + 171 + 239 + 53), exit 0.
- `npm audit --omit=dev` 0; the full `npm audit` lists only GHSA-vfj7-8cjw-p6xm and
  GHSA-rj75-hqrm-r3gf (13 entries); `npm view braces version` 3.0.3.
- CI: after the push.

## Step 74 (task B-16) — Home titles fit a phone in all 20 languages (2026-10-16)

**Owner request 2026-10-16:** "do Step 74", the title fitting that the owner's decision of the
same day had put after the languages, in a commit of its own.

**Before** (`.screens/step74-titles.mjs`, ignored, all 20 titles of both games at 320, 360 and
390 px): Funny Multi's Tamil title «வேடிக்கையான கதைகள்» ran off both edges of the screen at every
width (its first word is ≈ 440 px at 48 px; a 320 px screen's column has 272 px). Every other
title fitted, but a title that wrapped sat at the left of the column — at the right for Hebrew
and Persian — instead of in the middle.

**Shipped:**

- *Both `Wordmark.tsx` files* (kept identical below Funny One's header): the title is centred and
  balanced (`text-center text-balance`). A small hook measures it against its column's content
  width and, when one word is still too wide, lowers the font until it fits, never below 24 px.
  It runs again when the text changes (a language switch), when the column's width changes, and
  once the web fonts have loaded. The header comment's example titles were stale ("Funny
  Stories", "ЧЕПУ-ХА-ХА") and now read "Funny Multi" and «Чепуха 37».
- *A `Wordmark.test.tsx` in each client:* a title that fits keeps its size, a too-wide one shrinks
  to the largest whole size that fits, and the floor holds.
- *Seen on the way, Funny One's home in Tamil at 320 px:* the player row's "நீங்கள்" badge pushed
  the ✕ button off the screen, so the page scrolled sideways (the name field now may shrink,
  `min-w-0`); and the rules box cut a long word at its edge (the rules text now breaks long
  words, `break-words`, in both games' rules boxes).

**Verified in a browser** (Chromium, both clients on in-process Vite servers):
`.screens/step74-titles.mjs` reports **0 problems** across 2 games × 20 languages × 3 widths — no
title leaves its column, no page scrolls sideways, every title is the catalogue's. The check now
also counts scroll boxes that clip their text; with `break-words` taken out it flags Funny One's
Tamil rules box at 320 px, so it does catch that. Funny Multi's Tamil title is now 29, 34 and
37 px at 320, 360 and 390 px, on two lines; every other title keeps 48 px. Wrapped titles are
centred (French at 320 px: 61..255 of 320). Screenshots viewed: Tamil, Russian Funny One (three
balanced lines at 320 px), Hebrew and Persian.

**Owed:** ~~the deploy, with Step 73~~ — done 2026-10-16, below.

**Pushed and deployed 2026-10-16** (owner: "Confirm", then "ok" to the deploy): Steps 73 and 74
pushed together, CI passed (run `38898907879`). `deploy/ship.sh` put `funny-multi:a603d44` live —
health, privacy policy, `assetlinks.json` and the old address's 301 all checked by the script,
exit 0. `deploy/ship-funny-family.sh` swapped in the landing page — its own eight checks passed,
exit 0; `/fa/`, `/yue/`, `/hi/`, `/te/` and `/bn/` answer 200. Funny One is not deployed (the
owner's).

Gates:

- typecheck 0, lint 0, `format:check` clean.
- `npm test` outside the sandbox: 1333 tests (242 + 355 + 270 + 174 + 239 + 53). One run hit
  the documented load flake in Funny One's `StoryGallery.test.tsx` ("steps forward and wraps
  back to the first story"); that file alone and then the whole Funny One workspace re-ran clean,
  174/174.
- `npm audit --omit=dev` 0; the full `npm audit` lists only GHSA-vfj7-8cjw-p6xm and
  GHSA-rj75-hqrm-r3gf (13 entries); `npm view braces version` 3.0.3.
- CI: after the push.

## Step 75 (task B-17) — Support screen: "In Australia", "Crypto Bitcoin", Ko-fi and Buy Me a Coffee (2026-10-17)

**Owner request 2026-10-17** (with a marked-up screenshot of the Support screen): "Add to the
Support Author, see the attached picture: next to PayID "In Australia"; next to Lightning "Crypto
Bitcoin"; below add links to Ko-fi, Buy me cofee from the english books project. … I understand
that the description is for english books - ignore the description, does not change the
description." The same message asked for Arabic, Swahili and Yoruba, the ♥ on
`www.oursharedcode.com`, QR codes on the landing page and a visitor map on `/stats/`, and a later
one for the ♥ on the landing page; each is a task of its own, B-18 to B-22 in
`steering/tasks.md`. The owner's choices in that day's interview, each the recommended option:
the two links as **brand buttons**; on `oursharedcode.com` **a sheet of its own**; for the map
**our own lookup and our own map**; Arabic as **Modern Standard Arabic** under Morocco's flag.

**Shipped:**

- *Two deployer variables,* `DEPLOYER_KOFI_URL` and `DEPLOYER_BMC_URL`, read at boot like the
  other rails and served by `GET /config` as `kofiUrl` and `bmcUrl` (`SupportConfig`,
  `packages/shared`). Either one is enough for the ♥ to show (`hasAnyRail`); the store app still
  shows none.
- *The Support screen* (`SupportScreen.tsx`): a small amber note beside PayID's title ("In
  Australia") and Lightning's ("Crypto Bitcoin"), wrapping under the title when it must. Under
  Lightning, Ko-fi and Buy Me a Coffee as two round buttons in the brands' colours (#ff5e5b with
  white, #ffdd00 with near-black), with the books page's cup icons and its sheen: a band of light
  crosses each button every 4.5 s, and stops under reduced motion. Each opens its page in a new
  tab. Rows: PayID, Sponsors, Lightning, Ko-fi, Buy Me a Coffee, donate URL.
- *Counting:* the funnel's gift rails gain `kofi` and `bmc` (client `funnel.ts`, server
  `analytics.ts`, and `/stats/`'s gift table as "Ko-fi" and "Buy Me a Coffee"). The key space
  stays closed: 58 combinations per language a day at most.
- *Strings:* four per catalogue (`payIdWhere`, `lightningWhat`, `kofi`, `bmc`) in all 20
  languages. The button labels are the books page's where it has the language (`content.mjs`:
  en, hi, pt-br, zh, es-es), in the game's own register (Bengali's informal forms, like the rest
  of its catalogue); the other 18 languages besides en and ru are machine drafts for B-3.
- *Privacy policy* (`deploy/origin-root/funny37/privacy.html`, dated 2026-10-17): the gift
  paragraph names Ko-fi and Buy Me a Coffee in all 20 languages.
- *Docs:* `.env.example`, `DEPLOYMENT.md`, the README ("Why no card payments" became "Why the card
  rails are optional"); D-6(a) amended, FM-TIER-3 and FM-TIER-4, design §10.2, §11 and DD-12;
  acceptance check D6.

**Decided on the way** (the agent's; any can be reversed):

1. *White on Ko-fi's red* is 3.0:1, just under WCAG AA even for large text. Kept: it is the
   brand's own pairing and the books page's, in bold 20 px. Near-black on that red would read
   better (6.2:1) and look less like Ko-fi.
2. *The two pages amend D-6(a) rather than join D-6(e):* they take cards, so a disputed gift can
   cost a fee. The owner asked for them; the game still has no card checkout of its own, and a
   self-hoster can leave both unset.
3. *The order of the coming steps:* B-18 (the landing page's ♥, the owner's newest request), B-19
   (QR codes), B-20 (the map), then B-21 (the three languages), so that every new string of
   B-17–B-20 is drafted in them at once, and last B-22, in the other repository, whose push
   deploys.

**Verified in a browser** (`.screens/step75-support.mjs`, ignored; the production build on a local
server with made-up rails, Chromium at phone size, every other origin aborted): a Ko-fi tap is
counted once as `fm_gift||en|direct|kofi||` and opens `ko-fi.com` in a new tab while the game
stays in its own; Buy Me a Coffee likewise as `bmc`. In all 20 languages at 390 and 320 px the
rows come in the design's order, both notes sit beside their titles, both buttons stay inside the
column with their icon and sheen, and nothing scrolls sideways. At 390 px every button label is
one line except Tamil's two, Bengali's two and Telugu's Ko-fi; at 320 px Tamil's Buy Me a Coffee
takes three. Reduced motion stops the sheen. Screenshots viewed: English, Hebrew (notes and icons
mirrored) and Tamil at 320 px.

**Owed:** ~~the deploy, with two lines in production's `.env`:
`DEPLOYER_KOFI_URL=https://ko-fi.com/freeenglishbooks` and
`DEPLOYER_BMC_URL=https://buymeacoffee.com/freeenglishbooks` — until they are there, production
shows the two notes and no new buttons~~ — done 2026-10-17 (Step 77's entry). Then D6, the
owner's.

Gates:

- typecheck 0, lint 0, `format:check` clean.
- `npm test` outside the sandbox: 1337 tests (242 + 359 + 270 + 174 + 239 + 53). The first run
  caught `/stats/`'s gift-table test, which did not know the two new rows; fixed.
- `npm audit --omit=dev` 0; the full `npm audit` lists only GHSA-vfj7-8cjw-p6xm and
  GHSA-rj75-hqrm-r3gf (13 entries); `npm view braces version` 3.0.3.
- CI: after the push.

## Step 76 (task B-18) — the landing page's ♥ "Support Author" and its gift sheet (2026-10-17)

**Owner request 2026-10-17** (with a screenshot of Funny Multi's Home: the ♥ and "SUPPORT
AUTHOR" between the logo and the language picker): "see the attached picture, for the landing
page (both variants), on the top of the page, add the jumping picture and jumping words "Support
Author" and the link".

**Shipped:**

- *The ♥ in the header* of both designs, between the «Семейная Чепуха» name and the language
  picker, on every landing page (not on `/stats/`): Funny Multi's heart beating twice every 3 s
  and its words hopping after it one by one, split as the game splits them (`hopParts`: the
  words, or the characters of a label written without spaces, as in Chinese and Japanese). One
  button whose name is its visible label. From 900 px the three share one row; below it the
  name and the picker keep the first row and the ♥ takes a centred row of its own, its words
  wrapping only where one line is wider than the header. Reduced motion stops the beat and the
  hops.
- *The gift sheet it opens,* a modal `<dialog>` of the page's own that copies Funny Multi's
  Support screen (`render/support.ts`, `client/support.ts`): PayID with "In Australia", a copy
  button and the bank's account name; GitHub Sponsors; Lightning with "Crypto Bitcoin", its
  `lightning:` link, a copy button and a QR code; the Ko-fi and Buy Me a Coffee buttons in the
  brands' colours with their sheen; the donation page. ×, Escape or a tap on the dim backdrop
  closes it, and focus goes back to the ♥. Addresses read left to right on the Hebrew and
  Persian pages too, and a translating browser leaves them alone. Where the Clipboard API is
  missing or refused, copy goes through a selected textarea inside the dialog.
- *The rails come from the game's server,* so the deployer's `DEPLOYER_*` variables stay their
  one source: the server answers `GET /api/config` exactly as it answers `/config`, and Caddy
  forwards that path on the landing page's host beside the two stats paths (`@hub_api`, three
  paths; nothing else of the game's answers there). A rail that is not set loses its row. No
  rail, no answer, an error, an answer that is not the game's JSON, a browser without modal
  dialogs or no script at all: no ♥. Until the answer comes the ♥ holds its place unseen, so
  showing it moves nothing.
- *Strings:* `supportStrings.ts` copies Funny Multi's `support` strings in all 20 languages;
  `strings.test.ts` fails when a game catalogue changes and the copy does not.
- *The QR code* is an SVG drawn from the `qrcode` package (MIT; a new dependency of the landing
  page, `@types/qrcode` for development), loaded only when the sheet first opens: that chunk is
  9.2 kB gzipped, and the page's own script stays at 4.1 kB.
- *Counting:* the page's `hub_click` gains the ♥ (`support`) and the six gift rails (`payid`,
  `sponsors`, `lightning`, `kofi`, `bmc`, `donate`), 12 targets in all; the key space stays
  closed, 72 combinations per language a day at most (58 before). `/stats/` names the seven new
  rows.
- *Long names fit a phone* (`client/fit.ts`): the family's name in the header and a game's name
  on its card shrink, down to 12 px, where one word is wider than its box, and are fitted again
  when the window's width changes and once the web fonts are in. Below 360 px the monkey is
  36 px and the header's gaps 8 px, which gives the name 14 px more.
- *Privacy policy* (`deploy/origin-root/funny37/privacy.html`): the landing page's sentence now
  names the Support sheet being opened and the gift options used, in all 20 languages.

**Decided on the way** (the agent's; any can be reversed):

1. *A sheet on the page, not a link into the game:* a visitor who came to pick a game is not
   sent into one to give, and it is what the owner chose for `oursharedcode.com` (B-22). The
   sheet copies the game's, so the two read alike.
2. *One row from 900 px,* where the hero goes side by side too. The width each language needs
   for the name, the ♥ and the picker in one row, widest first: ta 878, te 710, uk 659, ru 653,
   it 618, de 614, id 611, bn 603, pt-br 592, fr 589, hi 586, es-419 and es-es 583, ja 575,
   ko 550, en 546, he 513, fa 507, yue 454, zh 432. Below 900 px the ♥'s row adds 46–56 px to
   the header.
3. *Long names shrink rather than break.* Before Step 76, with no ♥ at all, the name already
   ran under the picker in eight languages on narrow phones: German at 360 and 320 px (by 25 and
   65 px), Tamil at 390, 360 and 320 px (24, 54 and 94 px), and Russian, Indonesian, Italian,
   Brazilian Portuguese, Ukrainian and Telugu at 320 px (3–20 px) — production shows this today.
   `overflow-wrap: anywhere` would have kept the row but split the words mid-letter, so the font
   shrinks instead, as the games' home titles do (Step 74). Sizes now, from 22 px: German 20,
   16 and 13 px at 390, 360 and 320; Tamil 18, 14 and 12; at 320 px Russian and Telugu 20,
   Indonesian and Italian 21, Brazilian Portuguese 19, Ukrainian 17. Every other language keeps
   22 px at every width. At the 12 px floor German's and Tamil's names still lost a letter to a
   second line at 320 px, hence the smaller monkey there; no name breaks inside a word now.
4. *Tamil's game card at 320 px:* "வேடிக்கையான கதைகள்" was wider than its card and widened the
   page; it now shrinks to 25 px (from 28).
5. *No time limit on the request for the rails:* a late answer still brings the ♥, which until
   then holds its place unseen.
6. *The privacy sentence's translations are the agent's;* outside en and ru they are machine
   drafts (B-3).
7. *A local stall, not the page's:* in four runs of the check's section 2 (80 page loads each),
   five pages waited about 10 or 20 s for `/api/config` through `vite preview`'s proxy — whole
   multiples of 10 s, a timer rather than load — and a request of the script's own sent then
   took 2 s or timed out; the last run had none. Alone it never came back: 150
   requests in a row through the proxy took at most 92 ms, 40 fresh connections 43 ms, 40 under
   eight parallel page loads 244 ms, and four fresh browsers settled the ♥ in 0.6–1.1 s.
   Production has no Vite, and a late answer only delays the ♥. The check now loads one page
   first, and a ♥ that does not settle is timed three ways at once (through the proxy, from the
   game's server directly, a file from the page's server) beside when the game's server logged
   the request — so the next stall says where it is.

**Verified in a browser** (`.screens/step76-hub-support.mjs`, ignored; the production builds on
local servers — the game's on 3000 with seven made-up rails, the page's `vite preview` on 5187
proxying `/api` to it — Chromium, every other origin aborted):

- *Counted,* on a fresh server, at phone size: the visit once as design A in English; the ♥ once,
  and a second ♥ in the same tab not again; each copy (PayID, Lightning) once, with "Copied!" on
  the button and for screen readers, the address on the clipboard, and back after 1.5 s; each
  link (Sponsors, Ko-fi, Buy Me a Coffee, donation page) once, opening its address in a new tab
  while the sheet stays open. Design B in Russian counted as its own, with the Russian sheet.
- *The sheet:* a modal that stops the page scrolling, focus inside, every row in order with its
  value, both notes; the QR code module for module the `qrcode` package's own (version 2,
  25×25, 318 dark modules) at 148 px with its white margin, drawn on the first opening. Escape,
  ×, and a click on the backdrop close it (a click inside does not), and focus goes back to the
  ♥; Enter on the ♥ opens it.
- *Placement,* 20 languages × both designs × 11 widths from 1280 to 320 px: one row from 900 px
  and a centred ♥ row below it, nothing overlapping or covering the ♥, no sideways scroll, the
  ♥'s words on one line except Tamil's at 320 px (322 px of words in 288), no name broken inside
  a word, the shrunk sizes of decision 3.
- *Motion:* the heart beats to 1.2× and the words hop 6 px, the brand buttons' sheen runs;
  under reduced motion nothing moves.
- *No ♥* — and the header back to one row of 68 px — with no rails, only the bank's name, links
  that are not web addresses, blank strings, no answer, a page for an answer, a 404, a 500, an
  empty object, and no script. Ko-fi alone gives a sheet of one row.
- *The sheet in every language* at 390 and 320 px, and English, Hebrew, Tamil and Japanese at
  1280: inside the screen and scrolling inside itself where it is taller (at phone height it
  always is), nothing sticking out or clipped, right to left in Hebrew and Persian with the
  addresses left to right, focus inside.
- *Through the real Caddyfile* (`.screens/step76-caddy.mjs`, ignored; production's caddy
  2.11.4 in a throwaway container on 5186): on the landing page's host `/api/config` answers the
  game's JSON, while `/config`, `/api/config/`, `/api/configs`, `/api/config/x`, `/health` and
  `/api/stats/x` stay the page's own 404; the ♥, Ko-fi and Buy Me a Coffee are counted once
  through Caddy, an unknown target refused by the server (400); `/`, `/ru/` and `/he/` carry the
  ♥ and the sheet with `no-cache`, `/stats/` none; the game's host answers both `/config` and
  `/api/config`. 21 checks; Caddy's only warnings are the known "not formatted" one and two that
  come from the test's plain-HTTP hosts.
- Screenshots viewed: the sheet in English at 390 px (top and end) and 1280 px and in Hebrew at
  320 px; the header in German and Tamil at 320 px.

**Not run:** WebKit at iPhone size (the check's section 6). Playwright's `Playwright.exe` and
`WebKitWebProcess.exe` have been missing from `webkit-2359` since 2026-10-15 20:33 — Avast's
quarantine is the likely place (owner item 4 in the RESUME note). Design B's ♥ on an iPhone is
part of the owner's real-iPhone look (item 3).

**Owed:** ~~the deploy, after the push~~ — done 2026-10-17 in this order (Step 77's entry). Step
75's two `.env` lines first, then `deploy/ship.sh`
(the server's `/api/config`, Caddy's third path, the privacy policy), then
`deploy/ship-funny-family.sh`. The other order is safe: until Caddy forwards `/api/config` the
page gets its own 404 and shows no ♥. The ♥ shows whatever rails production has.

Gates:

- typecheck 0, lint 0, `format:check` clean.
- `npm test` outside the sandbox: 1449 tests (352 + 359 + 272 + 174 + 239 + 53), 112 more than
  Step 75's — 110 in the landing page, 2 in the server; all passed on the first run.
- `npm audit --omit=dev` 0; the full `npm audit` lists only GHSA-vfj7-8cjw-p6xm and
  GHSA-rj75-hqrm-r3gf (13 entries); `npm view braces version` 3.0.3.
- CI: after the push.

## Step 77 — CI pinned to Ubuntu 24.04 (2026-10-17)

**Owner decision 2026-10-17:** "Agree to the recommended" — the pin proposed that morning, after
the warning on CI's run of 2026-10-16: "The ubuntu-latest label will migrate to Ubuntu 26
beginning October 19, 2026" (actions/runner-images issue 14748).

- `.github/workflows/ci.yml` runs on `ubuntu-24.04`, the image `ubuntu-latest` gave that run
  (`38898907879`, image version 20261012.334.1), so a red build after 2026-10-19 is the code, not
  a new image. The move to Ubuntu 26 can come later, on purpose, as a step of its own.
- The planned steps move up by one: B-19 is now Step 78, B-20 Step 79, B-21 Step 80 and B-22
  Step 81 (`steering/tasks.md`, the RESUME note).

Gates: the tree differs from Step 76's only in the workflow and these notes; `format:check`
re-run clean, the rest as Step 76 recorded them. CI: passed (run `38998055486`, below).

**Pushed and deployed 2026-10-17** (owner: "Push and deploy"): Steps 75–77 pushed together. CI
passed in 3 min 39 s on `ubuntu-24.04` (run `38998055486`), image version 20261012.334.1 — the
one the last unpinned run had. Production's `.env` was backed up first, then
got Step 75's two lines, each once. `deploy/ship.sh` put `funny-multi:42bafbc` live — health,
privacy policy, `assetlinks.json` and the old address's 301 checked by the script, exit 0; then
`deploy/ship-funny-family.sh` swapped in the landing page — its eight checks passed, exit 0.
Checked with curl afterwards, all passed: `/config` lists the Ko-fi and Buy Me a Coffee pages,
`/api/config` answers the same on both hosts, and the landing page's `/config` stays its 404;
`/`, `/ru/`, `/he/` and `/ta/` carry the ♥ and its sheet with `no-cache`, `/stats/` has no ♥,
and the QR chunk answers 200; the game's script carries "In Australia" and "Crypto Bitcoin"; the
privacy policy names Ko-fi and has Step 76's sentence. On the VM the game's container runs the
commit's image with no restarts, and the visit counts of the five days before survived. Caddy's
reload warns that the Caddyfile is not formatted: `caddy fmt` would drop the blank line 23,
there at least since Step 72 — harmless. Funny One is not deployed (the owner's). Owed: D6, the
owner's.

## Step 78 (task B-19) — the games' QR codes beside their buttons on the landing page (2026-10-17)

**Owner request 2026-10-17** (with three screenshots marked "QR"): "For the landing page
"funny-family", add QR codes for the each game URL see the attached pictures" — beside the Funny
Multi and Funny One buttons at the top of design A and of design B, and beside each "Play now"
in the "Pick a game" cards, so a visitor at a computer can open a game on a phone. Started on
the owner's "go".

**Shipped:**

- *Four codes on a computer's screen,* each beside its button: the hero's Funny Multi and Funny
  One, and each card's "Play now". Each holds exactly its button's address: Funny Multi's with
  the page's language and the design shown (`?lang=…&from=hub&hv=a|b`), so the phone opens the
  game in that language; Funny One's plain `https://www.funny1.oursharedcode.com/`.
- *Drawn at build time* (`render/page.ts`) with Step 76's `qrPath`, error correction M as the
  gift sheet's: an SVG of 104 px with two modules of white all round and a 2 px frame. Funny
  Multi's address makes a version 4 code (33 modules) in 17 languages and version 5 (37) in
  pt-br, es-419 and es-es; Funny One's is version 3 (29) — 2.5 to 3.2 px a module. No script:
  each page's HTML grows by 23 kB, 3.0 kB gzipped and 2.4 kB with zstd (Caddy's first choice),
  for its six codes — Funny Multi has one per design.
- *Only on a wide screen with a mouse* (`min-width: 900px` and `hover: hover`): on a phone or a
  tablet the screen is the phone. Below 900 px and on touch screens the page is as before.
- *Placement.* Design A, as the owner's picture: the two games one above the other, each code
  to the right of its button and the line under it (to the left in Hebrew and Persian), level
  with the button's top, and the two codes lined up (the games share their columns, CSS
  subgrid). Design B, as the owner's picture: the two side by side and centred, each with its
  code — the text widens from 760 px to the hero's full width for them, while the heading keeps
  its 760 px and the lead its width. In the cards the code follows "Play now", the button
  centred against it; each card grows by about 50 px.
- *Not a link, not read out:* `aria-hidden`, not focusable — the button beside it is the same
  address — and no caption.
- *Counting:* a scan opens Funny Multi with `from=hub&hv=…`, so it counts as a visit from the
  landing page in the design the visitor saw, though nobody clicked. `/stats/`'s funnel note now
  says that opened games can therefore outnumber clicks. The privacy policy already covers it
  ("whether the visit came through the Funny Family page and which version of that page was
  shown"); Funny One counts nothing.

**Decided on the way** (the agent's; any can be reversed):

1. *Funny Multi has a code per design.* The page's script sets the button's `hv` to the design
   shown (`client/main.ts`); a code drawn at build time cannot be changed, so both are in the
   page and the rule that hides the other design's parts shows the right one. Without script the
   page is design A, and so are its codes.
2. *A computer only:* `hover: hover` from 900 px, the width where the hero goes side by side. A
   tablet with a trackpad, or a touch laptop, reports `hover` and shows them.
3. *104 px,* two buttons high: 2.5 px a module even for the longest address, and still small
   enough to sit beside a button in the hero's text column.
4. *No caption and no link:* the owner's pictures show the code alone; a caption would be one
   more string in 20 languages, and a link would repeat the button beside it.
5. *The code is never squeezed:* where room is short the button wraps instead. That happens
   once — Tamil's Funny Multi in design A's hero, from 900 to 959 px (52 → 73 px high) —
   measured with and without the codes for every language, both designs and six widths from
   900 to 1280 px.
6. *Scans are not told apart from clicks:* that needs a new source in the game and its server
   (`from=hubqr`, say) and a row on `/stats/`; the note explains the numbers instead. It can
   follow as a step of its own.

**Verified in a browser** (`.screens/step78-hub-qr.mjs` and `.screens/step78-wrap.mjs`,
ignored; the production build on `vite preview` at 5187, Chromium, every other origin aborted —
none was asked for; jsQR 1.4.0, installed outside the repository for the check):

- *Every code reads back:* jsQR decoded each shown code, alone and together with its button,
  from screenshots, to its button's address with the design's `hv` — 20 languages × both designs
  at 1280×800 (160 codes) and at 900×800 (the hero's, and English's cards), four languages at
  1920×1080 and at 1536×864 with 125 % scaling.
- *Placement,* at all those sizes: each code 104×104, beside its button on the inline-end side
  (left in Hebrew and Persian), level with the button's top in the hero, inside the hero's text,
  the card and the screen, nothing scrolling sideways; design A's two codes lined up, design
  B's two games on one row in every language from 900 px, its heading at most 760 px wide.
- *No code* at 899 px, on a phone (390×844, touch) or a tablet either way (1024×1366 and
  1366×1024, touch): English, Russian, Hebrew and Tamil, both designs.
- *Without JavaScript:* design A with design A's codes (English, Hebrew).
- Screenshots viewed: the hero in English (both designs, 1280 px), Russian (A at 1280, B at
  1920), Hebrew (A, 1280) and Tamil (both, 900); the cards in English and Tamil at 1280 and on
  a tablet.

**Not run:** WebKit — its executables are still missing (owner item 4 of the RESUME note); a
phone's camera — jsQR read screenshots, but a phone pointed at a real screen is the owner's
check, after the deploy.

Gates:

- typecheck 0, lint 0, `format:check` clean.
- `npm test` outside the sandbox: 1470 tests (373 + 359 + 272 + 174 + 239 + 53), 21 more than
  Step 76's, all in the landing page; all passed on the first run.
- `npm audit --omit=dev` 0; the full `npm audit` lists only GHSA-vfj7-8cjw-p6xm and
  GHSA-rj75-hqrm-r3gf (13 entries); `npm view braces version` 3.0.3.
- CI: passed (run `39025578460`, below).

**Pushed and deployed 2026-10-17** (owner: "push and deploy"): CI passed in 2 min 38 s on
`ubuntu-24.04` (run `39025578460`, image version 20261012.334.1, as Step 77's run).
`deploy/ship-funny-family.sh` swapped in the landing page — its eight checks passed, exit 0.
Funny Multi was not redeployed: its container kept running with no restarts, and Caddy reloaded
in place (the same formatting warning as Step 77's deploy). Checked with curl afterwards, all
passed: each of the 20 pages answers 200 with `no-cache` and is byte for byte the build that was
shipped (English's grew from 26 to 49 kB, the 23 kB counted above), with its six codes; all 120
codes, drawn from the served HTML to a bitmap, read back with jsQR to their buttons' addresses
(design B's with `hv=b`); the page's script and style sheet are the build's; `/stats/` has no
code, and its script carries the new funnel note. Owed: the owner's phone scan (item 6 of the
RESUME note).

## Step 79 (task B-20) — visits by country on `/stats/`, on a world map of our own (2026-10-18)

**Owner request 2026-10-17:** "For the"stats" page, add a map of geographic location of
visitors . See the implemented in the project `C:\Mark\Dev\promengi`". In that day's interview
the owner chose "own lookup + own map": the server finds each visit's country itself and
`/stats/` draws its own map — no lookup service is asked about a visitor and no map is loaded
from elsewhere. Started on the owner's "start Step 79 now" (2026-10-18).

**Shipped:**

- *A visit's country, found on our own server* (`apps/funny-multi-server/src/geo.ts`, new): the
  server keeps DB-IP's free "IP to Country Lite" file (CC BY 4.0) in `GEO_DIR` — `/data/geo` in
  the stats volume, set by `docker-compose.yml` — and searches it in memory: each address
  family's range starts in a `Uint32Array` beside a `Uint16Array` of countries, 8.5 MB for
  October 2026's 710,834 rows, a binary search per lookup. On start it reads the newest file
  there; once a day it checks whether the month has turned and, if so, downloads the new file
  (about 4.5 MB), checks that it parses — sorted, non-overlapping, at least 100,000 rows — swaps
  it in and deletes the old one. With no table it tries every hour, taking the month before
  while the new one is not out; a failed download keeps the table it has. No address is sent
  anywhere or kept. With `GEO_DIR` unset nothing is downloaded and no country is counted.
- *A tally of its own* (`analytics.ts`): a visit — `hub_view` or `fm_view`, not a click or a
  gift — also adds one to `event|CC` for its UTC day, in the same file as the labelled counts
  and dropped after the same 400 days, but never joined to a label. A visit the table does not
  place (a private address, or one before the table is in) counts as `ZZ`. The summary,
  `GET /api/stats/summary`, adds `countries` (event → country → visits over the period) and
  `countriesSince` (the first kept day with a country); a stats file from before reads as having
  no countries.
- *"Visits by country" on `/stats/`,* after "Day by day": a world map of our own, inline SVG —
  Equal Earth (areas true), Natural Earth's 1:110m countries (public domain) cut down to about a
  pixel at 1,000 units wide, Antarctica left out — each country shaded by its visits on a log
  scale from pale pink (one visit) to deep plum (the busiest), grey for none, its name and
  numbers in a hover title. A country with visits but too small to see (Luxembourg, Malta,
  Singapore…) also gets a dot, at its 1:50m label point. Every place is keyed by the code DB-IP
  gives it (ISO 3166-1, and XK for Kosovo), so French Guiana and Svalbard are cut out of France
  and Norway, and Northern Cyprus and Somaliland drawn with Cyprus and Somalia. Then a key; a
  table — country, both sites, landing page, Funny Multi, share — busiest first and "Not known"
  last; a note when countries were first counted after the period's start; and the credits:
  "IP Geolocation by DB-IP", linked as its licence asks, and Natural Earth. "How the counting
  works" says how a country is found and kept.
- *The map ships as code:* `src/stats/worldMap.ts` (30.7 kB, 11.3 kB gzipped: 176 shapes and 96
  dot points), written by `scripts/world-map.mjs` from Natural Earth's two GeoJSON files, which
  stay out of the repository, so the build downloads nothing. `/stats/`'s script is now 44.9 kB,
  18.4 kB gzipped.
- *The privacy policy* (Funny Multi's, which the landing page links): a third bullet under
  "Visit counts" in all 20 languages — the server looks up the country of the IP address in its
  own copy of DB-IP's free database, asks no outside service, keeps the country counts apart
  from the other details and does not store the address; "updated" is 2026-10-18. A test checks
  that every section names DB-IP.
- DD-15 in `steering/design.md` says the same; `.env.example` documents `GEO_DIR`.

**Decided on the way** (the agent's; any can be reversed):

1. *The server downloads the file itself, once a month, into the volume* — not a copy committed
   to the repository (4.5 MB more each month, stale by the next) and not a lookup service asked
   per visit (the address would leave the server). The VM fetches about 4.5 MB a month from
   `download.db-ip.com`.
2. *Countries are a tally of their own,* not a seventh label: joined to a language, a referrer
   or a gift, a country could single out the one visitor who came from it, and the labels' key
   space would grow some 250-fold.
3. *Only visits are placed* (`hub_view`, `fm_view`): clicks and gifts by country would be the
   joining that 2 avoids.
4. *A visit not placed still counts,* as "Not known" (`ZZ`), so the table adds up to the visits
   counted; it is listed last and not drawn.
5. *`countriesSince` comes from the days kept,* not a stored date: the first day with a country.
   Until 400 days have passed, `/stats/` notes that earlier visits are missing whenever a period
   starts before it.
6. *The lookup is made in `main()`, and its table loads while the server already listens:* a
   test never downloads anything, and a visit in the seconds before the table is in counts as
   not known.
7. *No flags in the country table:* the landing page has flags for its 20 languages only; some
   250 more images for one table were not worth it.
8. *Dots only for countries with visits:* 96 grey dots would speckle the map.
9. *A log scale:* with one country far ahead, a linear one would leave all the others the
   palest shade.
10. *The map is generated once and committed,* with the script that makes it: Natural Earth
    changes rarely, and the build stays offline.
11. *Funny One's policy is unchanged:* it counts nothing ("no analytics"), and the landing page
    has no policy of its own — it links Funny Multi's, which covers both — so B-20's "both
    privacy policies" comes down to that one.

**Verified locally** (the server on 3000 with `GEO_DIR` in the scratch folder and the Worker
settings blank; the landing page's Vite on 5187):

- *The real download:* the server fetched DB-IP's October 2026 file and logged `country table`
  with 710,834 rows 4.8 s after it began listening, 3.3 s of it the read; restarted, it read the
  kept file from disk in 4.0 s and downloaded nothing.
- *Seeded visits* (`scripts/seed-countries.mjs` in the scratch folder): beacons posted with
  `x-forwarded-for` addresses from 17 countries, each picked from DB-IP's own file, one Japanese
  over IPv6, and two private addresses — `/api/stats/summary` counted each under its country,
  the private ones under `ZZ`.
- *In Chromium* (`.screens/stats-map-check.mjs`, ignored) at 1280×900 and 390×844: 176 shapes,
  the 15 seeded countries big enough to draw shaded, dots for Luxembourg, Malta and Singapore,
  each country's title and the table right, nothing scrolling sideways. Screenshots viewed; on
  the phone the key wrapped mid-phrase, so "Shaded on a log scale" became an entry of its own
  and the scale narrowed to 96 px.

**Not run:** WebKit — its executables are still missing (owner item 4 of the RESUME note). The
table's load on the 1 GB VM was read from its log after the deploy, below.

Gates:

- typecheck 0, lint 0, `format:check` clean.
- `npm test` outside the sandbox: 1510 tests (377 + 359 + 308 + 174 + 239 + 53), 40 more than
  Step 78's: 36 in Funny Multi's server (`geo.test.ts`, the country tally, the policy's bullet
  in every language) and 4 on the landing page; all passed.
- `npm audit --omit=dev` 0; the full `npm audit` lists only GHSA-vfj7-8cjw-p6xm and
  GHSA-rj75-hqrm-r3gf (13 entries); `npm view braces version` 3.0.3.
- CI: passed (run `39038453891`, below).

**Pushed and deployed 2026-10-18** (owner: "push and deploy"): CI passed in 2 min 59 s on
`ubuntu-24.04` (run `39038453891`, image version 20261012.334.1). `deploy/ship.sh` swapped in
Funny Multi as `funny-multi:bcc18b8`, with the new compose file (`GEO_DIR`) and privacy policy —
its checks passed, exit 0 — then `deploy/ship-funny-family.sh` the landing page, its eight
checks passed, exit 0; each Caddy reload gave the usual formatting warning. On the VM the game's
container runs the commit's image with no restarts. 3.6 s after it began listening it logged
`country table` — October 2026's file, 710,834 rows, read in 2.4 s; the stats volume now holds
that one file in `/data/geo` (4,491,785 bytes), and its visit counts survived. After the load
the container used 111 MiB and the VM had 406 MB available. Checked with curl afterwards, all
passed: the summary carries `countries` and `countriesSince` (still `{}` and `null` — no visit
had come in the minutes after the deploy); `/stats/` answers with `no-cache`, and its page,
script (44,918 bytes) and style sheet are byte for byte the build that was shipped, with "Visits
by country" and the DB-IP and Natural Earth credits; the privacy policy is the repository's,
names DB-IP in all 20 sections and is dated 2026-10-18; the landing pages and the game
answer 200. Owed: the first counted country on `/stats/` — the next visit brings it (the owner's
QR scan, item 6 of the RESUME note, would).

## Step 80 (task B-1e) — Play organisation account: identity, website and phone verified; Equifax D-U-N-S rename submitted (2026-10-18)

**Shipped:** Walked the owner through Play Console's "Finish setting up your developer account"
checks, one small operation per message, automating what could be checked from this PC. Identity
verified within minutes of the ASIC "Record of Registration for Business Name" upload
(Organisation and Authorised representative both Verified). The website check needed no request
from this session: `oursharedcode.com` was already a verified Search Console domain property
from the promengi AdSense work (2026-09-08), so Play Console showed "Website verified" for
`https://www.oursharedcode.com` on first look. Both phone numbers (contact and developer)
verified by SMS. Play Console's Home now shows only "Create your first app" for the account
MARK WEB TOOLS — it can publish. With Google's side clear, lifted the hold placed in Step 54 on
the Equifax D-U-N-S rename: redated the prepared letter to 18 Oct 2026, rebuilt its PDF, and
submitted it through `equifax.com.au/DandB-DUNSRequest` (confirmed "Your submission has been
saved"), asking to rename the record from the owner's personal name to MARK WEB TOOLS, number
and address unchanged.

**Owed:** Equifax quotes about 30 days for a direct request (due around 2026-11-17). Once the
rename lands, Google is expected to show a "no longer verified" banner on the payments profile;
the owner then confirms the new name via Payments Center → Review updates, before its deadline —
no action before then. If Equifax hasn't acted by early December, phone 13 8332 and quote the
D-U-N-S number. `steering/tasks.md`'s B-1e block still reads "stopped at Payments profile": left
as is this session, since the file already carries another session's unrelated uncommitted edits
(the B-21 language work in progress); update B-1e there, with no identifiers, once that
session's changes land. As agreed in Step 54, the ABN, D-U-N-S number and signup account stay
out of the repo — they live only in the agent's private memory.

## Step 81 (task B-21) — Three African languages: Arabic, Swahili and Yoruba, 23 in all (2026-10-18)

**Owner request 2026-10-17:** after that day's research on African languages, Arabic, Swahili and
Yoruba in both games, the landing page and both privacy policies. In that day's interview the
owner chose **Modern Standard Arabic**, labelled «العربية (المغرب)» under Morocco's flag; Swahili
goes under Kenya's flag and Yoruba under Nigeria's. Started on the owner's "go" (2026-10-18). The
RESUME note added three checks: the header's widths again (Step 76), the QR codes again (Step
78), and Step 79's DB-IP bullet in the new privacy sections. Planned as Step 80; it is Step 81
because another session's Step 80 (B-1e) was committed first.

**Shipped:**

- *Registry* (`packages/shared/src/languages.ts`): Arabic «العربية (المغرب)» (MA), Swahili
  «Kiswahili (Kenya)» (KE) and Yoruba «Yorùbá (Nàìjíríà)» (NG) after Bengali, for 23 in all.
- *Per language,* as in Step 73: a prose template (`packages/shared/src/i18n/<code>.ts`), the 106
  pool texts (`pools/text/<code>.ts`), both clients' UI catalogues, the landing page's strings,
  game names and gift-sheet strings, a section in each privacy policy — Funny Multi's with Step
  79's DB-IP bullet — and a flag picture in each app's `public/flags/` (Twemoji, CC-BY 4.0, as
  credited in the README). All of it is machine-drafted and marked `needs-<code>-review`.
- *The names* (family / Funny Multi / Funny One):
  - Arabic: «العائلة المرحة» ("the merry family") / «حكايات مضحكة» ("funny stories") / «حكاية
    بالدور» ("a story told in turns");
  - Swahili: «Familia ya Kicheko» ("family of laughter") / «Hadithi za Kuchekesha» ("funny
    stories") / «Hadithi ya Kupokezana» ("the pass-around story");
  - Yoruba: «Ìdílé Aláwàdà» ("the joking family") / «Ìtàn Àwàdà» ("joke stories") / «Ìtàn Yíká
    Tábìlì» ("a story round the table").
- *Arabic runs right to left* in both clients (`RTL_LANGUAGES`), on the landing page (`isRtl`)
  and in both privacy policies (`dir="rtl"`; host names, the age and the address in `<bdi>`).
- *Language matching:* a browser set to any Arabic gets Arabic, Tanzania's Swahili (`sw-TZ`) as
  well as Kenya's gets Swahili, and `yo-NG` Yoruba — in Funny One's `uiLanguage.ts` and the
  landing page's head script. Open Graph locales: `ar_AR` (Facebook's one Arabic), `sw_KE`,
  `yo_NG`.
- *Yoruba* carries every tone mark and its dot-below letters, in NFC: ẹ, ọ and ṣ are single
  characters, and a tone on ẹ or ọ is a combining mark after it, since Unicode has no single
  character for those.
- *Yoruba's letters in fonts that have them.* Fredoka, the headings' font, has no ẹ, ọ or ṣ, and
  Georgia, the stories' serif, has none of ẹ, ọ, ṣ or ǹ: Chromium drew such words in two fonts,
  a letter at a time, and set «nǹkan» as "nn`kan". Yoruba's headings now take the system font
  (`.font-display:lang(yo)` in both games' `styles/index.css`, `--display` on the landing page)
  and its stories `Cambria, serif` — on the page (`.font-prose:lang(yo)`) and in all three
  canvas exports, the notices included (`proseFontFamily` in both games' `i18n/index.ts`, used
  by `downloadStory.ts`, `videoFooter.ts` and `rigExport.ts`).
- *The games set `<html lang>`* to the interface's language, beside `dir` (`index.html` said
  "en" for every language).
- *Funny Multi's round question and options carry their own `lang`* — the language they come
  in, which can differ from the interface's — so a screen reader reads them in the right voice
  and Yoruba options get Yoruba's fonts under any interface. A story already carried its own
  (reveal, gallery).
- *Counts:* "20" became 23 in `LANGUAGES.md`, the README, comments, tests and every language's
  landing-page description ("in 23 languages"). Funny Multi's catalogue comment now records the
  size measured below.

**Decided on the way** (the agent's; any can be reversed):

1. *The three close the list,* after Bengali, as one block — not interleaved by script or region.
2. *One Arabic for every Arabic browser,* Morocco's flag notwithstanding, and Swahili for
   Tanzania too: a visitor gets the nearest language shipped, not English.
3. *Funny Multi's catalogues stay in its main chunk:* 23 of them are 134 kB minified (English 4
   kB, Tamil 10 kB, Arabic 6 kB); the PWA precaches every chunk for offline play anyway, so
   loading one per language would spare only the parsing of the others. The main chunk is now
   748 kB (238 kB gzipped).
4. *Each template follows its language:* Arabic sets the scene first and makes «فريق» ("a team")
   the subject of both verbs, so no verb has to agree with two actors of mixed gender and
   number; Swahili keeps English's order; Yoruba opens with the time, and its verbs never
   inflect.
5. *Yoruba's names use only precomposed letters* (no ẹ or ọ), which Fredoka draws whole —
   chosen before decision 8 took Yoruba's headings out of Fredoka; kept.
6. *Arabic keeps "3–7" and "2–7"* in the player counts as Hebrew does (shown 7–3, read from the
   right).
7. *Funny One's policy keeps its date* (2026-10-05): only translations were added, as in Step 73.
8. *Yoruba's headings in the system font.* Fredoka has no ẹ, ọ or ṣ: 24 Yoruba headings and
   buttons across the games and the landing page came out in two fonts. The other options were
   a second, rounded web font that has them (more to download and precache, and a look of its
   own beside Fredoka) or leaving the mix.
9. *Yoruba's stories in `Cambria, serif`.* Georgia has none of ẹ, ọ, ṣ, ǹ or ḿ and cannot place
   a combining accent; Cambria has them all and places them. The list gives Windows Cambria and
   every other system its own serif — Android has no Georgia, so its stories were always in its
   serif. The other options were Times New Roman (complete too, and where Chromium found the
   missing letters, but a plainer face), a web font such as Noto Serif (complete everywhere, but
   hundreds of kB to precache for one language), or Georgia's mix.
10. *`<html lang>` follows the interface* in both games: decision 8's hook and a screen reader's
    voice; with it Chromium also draws Japanese in Yu Gothic and Chinese in Microsoft YaHei, each
    script's own. Closes Step 73's "Funny Multi's `<html lang>` stays "en"".
11. *The round's options and question get `lang`, its group's label does not:* the label is in
    the interface's language.

**Verified in a browser** (Chromium only; WebKit's executables are still missing here):

- *Funny Multi on three phones, one multi-language game* (`.screens/step81-langs-check.mjs`,
  against the production build on 3000 and the picture Worker stand-in on 5185): home in each
  language at 390 and 320 px (subtitle, no sideways scroll, flags labelled MA, KE and NG); the
  Arabic host's lobby; round 1's question and first option from each language's own pool; each
  phone's reveal story in its own language (at least seven of its pool texts, its closing mark,
  Arabic right to left); the gallery; each phone's downloaded still. No problems, no console
  errors.
- *Fonts, asked of Chromium (CDP `CSS.getPlatformFontsForNode`):* Yoruba's round question in
  Segoe UI Semibold alone, its ten options and its reveal story in Cambria alone; the Arabic
  host's gallery switched to the Yoruba story — Cambria alone, so the story's own `lang`
  decides, not the interface's. Swahili's options and story in Georgia alone; an Arabic story's
  letters in Times New Roman (Georgia has no Arabic), Georgia drawing only its spaces and stops.
  Before the headings' rule, 24 Yoruba headings and buttons mixed Fredoka with another font;
  after it, none is drawn in Fredoka (`.screens/step80-fonts.mjs`, both games and the landing
  page).
- *Seen:* both games' Yoruba stills — story and notice in Cambria, each tone mark over its dot
  (Funny One's made again after the fix, `.screens/step73/fo-still-yo.png`); Funny One's Yoruba
  end screen at 390 px (`.screens/step81-fo-390/`); the Arabic host's gallery with
  the Yoruba story; five Yoruba sentences in Georgia, Cambria and the plain serif, on a page and
  on a canvas, regular and bold (`.screens/step81-prose-fonts/`) — Georgia's "nn`kan" is there.
- *Funny One* in the three at 390 and 320 px (`scripts/funny-one-screens.mjs`): no overflow, no
  errors, Arabic right to left; its stills in each (`.screens/step73-fo-stills.mjs`).
- *Fitted names* (`.screens/step74-titles.mjs`): all 138 fit, none broken inside a word. Its
  first run stopped on a page that took over 30 s to load from its dev server; the re-run passed.
- *The landing page:* one header row needs 643 px in Swahili, 557 in Yoruba and 495 in Arabic,
  and every name is on one line at 1280 px; the ♥ and its sheet passed
  (`.screens/step76-hub-support.mjs`); every QR code read back, with design B's two games on one
  row from 900 px (`.screens/step78-hub-qr.mjs`, no problems); `.screens/ff-hub-check.mjs
  --no-webkit` passed. One run of the header's check stopped on a ♥ that never settled — the
  known `/api/config` delay; the re-run passed.

**Not run:** WebKit, so what Safari draws Yoruba's stories in is unseen (Apple's systems have no
Cambria; their serif takes over). **Not seen:** a native speaker's read of any of the three.

**Owed:** a native reviewer for each language (B-3). The drafters' own doubts, to ask first:

- *Arabic:* whether "a strange team gathered" («فريق») stays fresh over six stories in a row;
  «خبز كعكة» unvocalized; the llama's gender; a few word choices (walrus, juggling, «عمدة
  المدينة» or «رئيس البلدية», «الفواتير» or «الإيصالات»); "3–7" shown 7–3.
- *Swahili:* wa- agreement with an object companion read as a person; loanword animal names;
  tech words that lean Tanzanian (vidakuzi, hifadhidata, msimbo chanzo); both game names at 21
  characters; «Roboti» for the virtual players.
- *Yoruba:* whether the brand and Funny One's name are idiomatic; «òṣèré» (mostly "actor") for a
  player and «òǹkọ̀wé» for the author; some tones («ya», «Tẹ “…”», «da … pọ̀»); loanword
  spellings (sẹ́fà, búráúsà, áàpù…); the privacy terms (ìtọpinpin, ìtúpalẹ̀ ìlò, kóòdù àṣírí).

Gates:

- typecheck 0, lint 0, `format:check` clean — its first run flagged the landing page's `page.ts`
  and `landing.css`: setting Step 82's first edits aside, `git checkout` had written them back
  with CRLF line ends (`core.autocrlf`); back to LF, their content unchanged.
- `npm test` outside the sandbox: 1592 tests (416 + 373 + 308 + 179 + 263 + 53), 82 more than
  Step 79's: 39 on the landing page, 24 in the shared package, 14 in Funny Multi's client and 5
  in Funny One's — mostly the per-language tests running over three more languages, plus the
  language matching, `<html lang>` and Yoruba's fonts; all passed.
- `npm audit --omit=dev` 0; the full `npm audit` lists only GHSA-vfj7-8cjw-p6xm and
  GHSA-rj75-hqrm-r3gf (13 entries); `npm view braces version` 3.0.3.
- CI: passed (run `39118378160`; the release is at the foot of Step 83's entry).

## Step 82 (task B-19a) — The games' QR codes on phones and tablets too, beside their buttons (2026-10-18)

**Owner request 2026-10-18,** after asking of Step 78's report "why not implemented for Phones
and tablets?": "still like theQR  codes on phones and tablets. make the QR as small as
possible, location: just next to the button (to the right for majority o languages; to the left
for Hebrew and similar) - no two lines: first line button, second line QR code. Do not do two
lines." It covers the hero's two buttons and each card's "Play now"; a computer keeps Step 78's
codes. Planned in Step 81's RESUME note.

**Shipped** (the landing page only; neither game is touched):

- *Markup* (`src/render/page.ts`): in the hero, each game's button and its code — Funny Multi's
  two, one per design — now share a row of their own (`.cta-row`), the line under the button
  (`.cta-tag`) after it; a card's "Play now" already shared `.game-play` with its codes. A test
  checks both (`page.test.ts`).
- *On a phone or a tablet* (`src/styles/landing.css`) the codes now show, each on its button's
  row after it — before it in Hebrew, Persian and Arabic, by the row's own direction — 12 px
  from it and centred on it; the hero's line stays under the row. A code's side follows the
  screen's density, so that each of its squares keeps some 2.5 of the screen's own pixels (41
  squares across in the largest, Spanish's Funny Multi, its margin included): 52 px where a CSS
  pixel has more than two of them — most phones, and the height of the button beside it; 56 at
  exactly two (every iPad, many tablets); 72 from 1.5 to just under two; below 1.5, mostly a
  computer's screen in a narrow window, Step 78's 104. Edges are smooth (`geometricPrecision`)
  at 52 to 72 px and sharp at 104, as before.
- *A row short of room* (a 320 px phone in Tamil, German, Swahili…): the button's words wrap
  first (`flex-shrink: 1000`); only then does the code give way, square, never below 52 px.
  Below 360 px the buttons keep 18 px inside on each side instead of 26, so that Tamil's one
  word for "Play" and a code of the button's height share a card's row. Below 900 px the hero's
  column and its items may be narrower than their content (`min-width: 0`), so no row is wider
  than the screen.
- *A computer* (from 900 px with a mouse) keeps Step 78's layout as it was — 104 px, sharp,
  never squeezed: there the hero's new row is `display: contents`, so Step 78's grid places the
  button, its line and its code as before, and a card keeps its 24 px gap.
- Comments: Step 78's "shown only on a wide screen with a mouse, since on a phone or a tablet
  the screen is the phone" is gone; `QR_PX` and `playQr` say what a phone gets.

**Decided on the way** (the agent's; any can be reversed):

1. *The size goes by the screen's density, not its width:* a camera reads squares of so many
   millimetres, and a CSS pixel is 0.17 mm on a 3× phone but 0.26 mm on an iPad. One size for
   all would be too large on phones or too small on the rest.
2. *52 px on most phones,* the button's height, from a simulation (`.screens/step82-qr-size.mjs`,
   scratch): each code drawn by Chromium at a screen's density, filmed by a simulated camera
   (53° across, a 1080- or a 1440-pixel stream, blurred, with noise, four sub-pixel offsets) at
   every whole cm from 8 to 16, and read by jsQR — weaker than a phone's own reader, so it errs
   large. At 3× (460 ppi), of 36 films per stream (1080/1440), 52 px read 24/36 of English's
   Funny Multi, 19/34 of Spanish's and 31/36 of Funny One; 48 px a little less (22/36, 16/32,
   29/36); 56 px more (29/36, 26/35, 36/36) but would stand taller than the button, and the
   owner asked for as small as possible. At 2.625× (420 ppi) 52 px read 21/34, 17/33 and 28/36.
3. *The other tiers, measured the same way, kept:* at 2×, 56 px — an iPad (264 ppi) read 33/36,
   29/36 and 35/36, a 2× phone (326 ppi) only 20/36, 17/29 and 33/36, and CSS cannot tell the
   two apart (2× phones are now few); at 1.75×, 72 px read all; at 1.5×, 72 px read 34/36, 32/36
   and 36/36 (64 px 27, 25 and 36); below 1.5×, 104 px read all, sharp or smooth, at 1×, 1.25×
   and 1.333× (88 px read all too). The physical size decides; the tiers also keep each square
   at about 2.5 device pixels or more. The simulation is noisy by a few films: read the gaps,
   not the units.
4. *Smooth edges below 104 px:* edges snapped to whole device pixels make some squares a pixel
   wider than their neighbours, and at 1.5× the sharp code read a little less (33, 33 and 36);
   at 104 px, sharp as in Step 78.
5. *The button's words wrap before the code shrinks, and the code never goes below 52 px:* one
   line above all, as the owner asked; at 52 the code is the button's height. A fixed code
   instead broke Tamil's cards and design B's hero on a 320 px screen at 1.5× (below).
6. *18 px inside the buttons below 360 px,* 26 elsewhere: the least change that keeps Tamil's
   card on one line («விளையாடு», one word of 179 px with 26 px inside, in a card row of 234);
   the button stays 52 px high.
7. *A tablet held sideways stays a tablet:* a touch screen of 900 px or more (an iPad in
   landscape) keeps its code on the button's row at its density's size; Step 78's computer
   layout still wants a mouse (`hover: hover`).
8. *Safari before 16.4 keeps 52 px:* it cannot read `resolution` queries, and every Apple screen
   has two pixels or more to the CSS pixel, so an old iPad gets 52 instead of 56. A
   `-webkit-max-device-pixel-ratio` fallback was tried and dropped: Vite's CSS minifier rewrote
   it into range syntax (`-webkit-device-pixel-ratio<=2`), which old Safari cannot read either.
9. *A row in the hero's markup* rather than a reordering in CSS alone: the button and its code
   are one flex row on a phone, `display: contents` hands both back to Step 78's grid on a
   computer, and the reading order — button, code, line — is the same on both.

**Found and fixed on the way:** the check's first full run found Tamil on a 320 px screen at
1.5× with its cards' codes outside the cards and design B's hero codes cut off, unreadable: a
code of fixed width beside a one-word button, and the row's width carried up through the hero's
grid. Hence decisions 5 and 6 and the `min-width: 0` rule. It also showed the check blind to it:
Playwright's phone emulation zooms out of a page wider than the screen (the window's
`innerWidth` grows with it), so "no sideways scroll" passed; the check now compares with the
screen's own width.

**Verified in a browser** (Chromium only; WebKit's executables are still missing here):

- *`.screens/step82-hub-qr-phone.mjs`,* against the production build on 5187 (`vite preview`),
  every request to another origin aborted: every language in both designs on two phones (320 px
  at 2×, 390 px at 3×) — each of the four codes square and at its size, on its button's row
  after it (before it in RTL), 12 px from it and centred on it, the hero's line under the row,
  inside the column, the card and the screen, no sideways scroll and no zoom-out, no button's
  words spilling out, and each code read back by jsQR, alone and with its button, as its
  button's address with the design's `hv`; then nine languages on 21 more screens — 360 and 430
  px at 3×, 412 px at 2.625×, tablets each way at 2× (768, 820 and 1024 px wide, and sideways),
  at 2.25×, 1.5×, 1.333× and 1.25×, a 320 px phone at 1.5× and a 411 px one at 1.75×, and
  windows under 900 px with a mouse at 1× to 2×; from 900 px with a mouse at 1×, 1.5× and 2×,
  Step 78's 104; without JavaScript, design A's codes. **0 problems** in 484 page views (1,936
  button rows; 2,504 readings by jsQR, each its button's address); no request left the machine.
  A button's words take two lines (73 px high) in 36 of the rows, its code still beside it: at
  320 px, Funny One's in the hero in French and Russian, both cards' in Persian and Telugu,
  Funny Multi's in the hero in Tamil and both in Swahili; at 320 px and 1.5×, in the hero,
  Russian's Funny One, Tamil's and German's Funny Multi and Swahili's two; and Tamil's Funny
  Multi in the hero on phones from 360 to 412 px. A code gave way only on the 320 px screen at
  1.5×, in Tamil, and never under 52 px: 70 of its 72 px in the hero, 59.5 in the cards.
- *Step 78's own check* (`.screens/step78-hub-qr.mjs`, whose "no code below 900 px or on a touch
  screen" is now the check above's), for the computer: **0 problems** — every language in both
  designs at 1280×800 and at 900×800, a few at 1920×1080 and at 1536×864 with 125 % scaling:
  each code 104 px and sharp beside its button, read back; design B's two games still on one row
  in every language.
- *Seen:* screenshots of the hero and the cards — Tamil's cards at 320 px, one row each;
  Hebrew's hero at 320 px, each code left of its button; English's design B at 390 px;
  Swahili's design B at 320 px and Tamil's hero at 390 px, a button's words on two lines and its
  code still on the row; Arabic's hero on a 1024 px tablet held sideways, right to left;
  English's cards on a 1180 px tablet; Arabic's cards at 390 px.

**Not run:** WebKit, so Safari's smooth edges and its `resolution` queries are unseen. **Not
seen:** a real camera on any of the new codes.

**Owed:** the owner scans the codes with a real phone from a phone's and from a tablet's
screen, in design A and in design B (`?v=a`, `?v=b`), once deployed.

Gates:

- typecheck 0, lint 0, `format:check` clean.
- `npm test` outside the sandbox: 1593 tests (417 + 373 + 308 + 179 + 263 + 53), one more than
  Step 81's — the landing page's test of the rows; all passed.
- `npm audit --omit=dev` 0; the full `npm audit` lists only GHSA-vfj7-8cjw-p6xm and
  GHSA-rj75-hqrm-r3gf (13 entries); `npm view braces version` 3.0.3.
- CI: passed (run `39118378160`; the release is at the foot of Step 83's entry).

## Step 83 — The gift pages moved to markwebtools (2026-10-18)

**Owner request 2026-10-18:** "there are changed gift URLs: buymeacoffee.com/markwebtools
https://ko-fi.com/markwebtools Please check and if neede - update".

**Checked:**

- *The new pages answer:* `https://buymeacoffee.com/markwebtools` 200, and
  `https://ko-fi.com/markwebtools` 200 with the title "Support Mark Web Tools" — to curl's own
  user agent Ko-fi sometimes answers 403, Cloudflare's bot challenge (`Cf-Mitigated:
  challenge`), not a broken link.
- *The old ones are gone:* `ko-fi.com/freeenglishbooks` forwards (302) to Ko-fi's home page and
  `buymeacoffee.com/freeenglishbooks` answers 404 — so Funny Multi's Support screen and the
  landing page's gift sheet, live since Steps 75 and 76, were sending givers nowhere.
- *Where the two addresses live:* only in production's `.env` (`DEPLOYER_KOFI_URL`,
  `DEPLOYER_BMC_URL`), which Funny Multi's server reads at boot and serves at `GET /config`; the
  landing page reads that on each visit through `/api/config`. The code and its tests carry
  only placeholders, `DEPLOYMENT.md` `<you>`; of the docs, `docs/ACCEPTANCE.md`'s D6 named the
  old pages (Step 75's entry does too, and stays as history).
- *The other sites:* the books page (`oursharedcode.github.io`, its D9) and `ielts_books` had
  already been moved to the new pages by the sessions working on them; `www.oursharedcode.com`
  links only the new ones.

**Changed:**

- *Production,* on the owner's "if needed — update": in the VM's `~/funny/.env`, the two lines
  now name `markwebtools` — backed up first; no other line changed (21
  lines before and after, mode 600 kept). The game's container was recreated on the image it
  ran (`funny-multi:bcc18b8`, `sha256:a7f43a8f…`, unchanged), so the server read them; Caddy
  stayed up. `/health` 200; both `https://www.funny37.oursharedcode.com/config` and
  `https://www.funny-family.oursharedcode.com/api/config` serve the new pages. A game in
  progress at that moment would have been lost (rooms live in memory); the visit counts are
  written on shutdown and kept.
- *`docs/ACCEPTANCE.md`:* D6 names the new pages.
- *`steering/tasks.md`:* B-17 records the move; B-22 is now planned as Step 84.

**Decided on the way** (the agent's; either can be reversed):

1. *Configuration only:* the rails are the deployer's variables by design (Step 75), so the
   change is the two `.env` lines and a container recreated on its own image — no build, no
   code, no deploy of the landing page.
2. *Done at once:* the owner's "if needed — update" was taken as the go-ahead for production's
   two lines, as Step 75's were, since the live buttons led to dead pages.

**Not seen:** a tap on either button in the live Support screen or gift sheet (curl only; no
headless browser against production) — D6 of `docs/ACCEPTANCE.md` covers it.

Gates (one run with Step 82's, on a tree holding both steps' changes; Step 83 changes no code,
and none of the gates reads `docs/` or `steering/`):

- typecheck 0, lint 0, `format:check` clean.
- `npm test` outside the sandbox: 1593 tests, all passed.
- `npm audit --omit=dev` 0; the full `npm audit` lists only GHSA-vfj7-8cjw-p6xm and
  GHSA-rj75-hqrm-r3gf (13 entries); `npm view braces version` 3.0.3.
- CI: passed (run `39118378160`, below).

**Pushed and deployed 2026-10-18** (owner: "Push and deploy"): Steps 81–83 went in one push
(`96a6579..41d4a59`); CI passed in 3 min 35 s on `ubuntu-24.04` (run `39118378160`, image
version 20261012.334.1). `deploy/ship.sh` swapped in Funny Multi as `funny-multi:41d4a59` — Step
81's languages and privacy sections; its checks passed, exit 0 — then
`deploy/ship-funny-family.sh` the landing page with Steps 81 and 82, its eight checks passed,
exit 0; each Caddy reload gave the usual formatting warning. On the VM the game's container runs
the commit's image (`sha256:9504c0e1…`) with no restarts; 3.6 s after it began listening it
logged `country table` — October 2026's file, 710,834 rows, read in 3.3 s — and a few minutes
later it used 52 MiB, with 452 MB available on the VM. Checked with curl afterwards, all passed:
the landing page's `/`, `/ar/`, `/sw/`, `/yo/`, `/he/`, `/ta/`, `/stats/` and `/sitemap.xml` and
its five assets are byte for byte the build that was shipped; `/ar/` is `lang="ar" dir="rtl"`,
`/sw/` and `/yo/` are in their own languages, and the sitemap's 23 addresses include `/yo/`;
`/`, `/ar/` and `/he/` each have the hero's two button rows and six codes, and the stylesheet
carries the density tiers (`resolution<=2x`) and the button's `flex-shrink: 1000`; Funny Multi's
`/health` is ok, its privacy policy has 23 sections, Yoruba's among them, and its script lists
Kiswahili; `/config` and the landing page's `/api/config` name the `markwebtools` pages; every
visit count from before the deploy is still there, and the country tally reads Australia, three
landing-page visits. Funny One followed later that day, below. Owed: the owner's real-phone scan
of the codes from a phone's and a tablet's screen (Step 82's Owed), and D6's taps on the two
gift buttons (Step 83's Not seen).

**Funny One deployed 2026-10-18** (owner: "First try to automate the operation", on the agent's
"in Git Bash, run deploy/ship-funny-one.sh"): the agent ran `deploy/ship-funny-one.sh
ubuntu@152.69.166.212` from the clean tree at `0cd1ec5`, and the permission mode allowed it this
time (it had refused it on 2026-10-07). Exit 0 in 55 s, Caddy reloaded at 22:08 with the usual
formatting warning, its ten checks passed — the game, its service worker and manifest 200, the
bare name and the old `/funny1-game` address 301 to the host, assetlinks `application/json`, the
privacy policy, the old address's retiring service worker, Funny Multi's `/health`. It carries
all that Funny One's client gained since its last deploy on 2026-10-05: the ten library pictures
blocked for a Families audience (Step 68, FO-ID-1), B-16's five languages, the export fixes and
the fitted titles (Steps 71, 73 and 74), and Step 81's three — 23 languages. Checked with curl
afterwards: `index.html`, `sw.js`, the manifest, the two scripts and the style sheet are byte
for byte the build; the live script holds all ten blocked pictures' hashes and names Kiswahili,
Yorùbá and العربية; the privacy policy is the repository's, with 23 sections. The owner then
opened it on a phone twice, chose العربية and answered "done" — Arabic, right to left. The
Android app (`com.oursharedcode.funny1`) loads the site, so it needs no new build.

## Step 84 (task B-22) — The ♥ and "Support Author" on `www.oursharedcode.com` (2026-10-19)

**Owner request 2026-10-17** (B-22, "own sheet there"); **go-ahead 2026-10-19:** "go" to the
seven recommendations of the morning plan, below. The code is in the site's own repository,
`C:\Mark\Dev\oursharedcode.github.io` (GitHub Pages: a push deploys at once, no CI, no tests, no
package.json); this repository records it.

**Shipped:** the code below, written and seen in Chromium, in the site's repository as four
files in a commit of that repository's own (`6917802`); **live since the push** — see "Pushed and
live" at the foot.

**Changed in `oursharedcode.github.io`:**

- *`index.html`* (hand-written, not generated; CRLF kept): a bar above the heading with the
  beating ♥ and the hopping "Support Author" (Funny Multi's own motion and colours, 44 px tall;
  the motion stops under `prefers-reduced-motion`); a sheet after the Games card with five rails in the
  games' order — **PayID** (`markwebtools@oursharedcode.com`, a Copy button), **GitHub
  Sponsors** (opens `github.com/sponsors/oursharedcode` in a new tab), **Bitcoin Lightning**
  (the books page's inline-SVG code from `lightning.mjs`, the address, "Open in wallet" and Copy),
  then **Ko-fi** and **Buy me a coffee** (the `markwebtools` pages of Step 83); and "fifteen
  languages" → "twenty-three languages". The sheet is the books page's proven pattern: a native
  `popover` that a script enables only where `showPopover` exists (a bottom sheet on phones, a
  card on a computer); without a script or without popovers the ♥ is a link to `#support` and
  the sheet is plain content on the page, its Copy buttons hidden. `/#support` opens it. No
  network call and no beacon.
- *`build.mjs`:* a guard. The home page is hand-written, so a rail that moves in `content.mjs`
  would leave it paying the old one; `node build.mjs` now stops, naming what is missing, if
  `index.html` lacks the PayID, the Lightning address, its wallet link and code, or the Ko-fi
  and Buy Me a Coffee addresses. Tried both ways in a scratch copy: a good build said "Built 12
  pages in 11 languages." and touched no committed page; a copy with a wrong PayID threw, exit 1.
- *`privacy/index.html`:* the Tips paragraph says the home page's button opens a sheet with the
  four ways and GitHub Sponsors, that the sheet counts nothing and reports nothing, and that
  neither page reports an amount or whether you paid; a new bullet for GitHub Sponsors (what
  GitHub passes on: the amount and tier, the GitHub username unless the sponsorship is
  private, any email or message the giver shares); "Last updated" is 19 October 2026.
- *`sitemap.xml`:* `lastmod` of `/` and `/privacy/` is 2026-10-19 (the other dates stay —
  they are real).

**Outside both repositories:** `C:\Mark\Dev\machine\ports.md` — the decade `oursharedcode`
5190s and the row for 5191 (a static server over the site's folder, up only while a check of its
pages runs).

**Decisions of the morning plan** (the owner's "go" took every recommendation; each can be
reversed):

1. *Go-ahead:* (a) written, shown locally on 5191, committed and pushed on the owner's word —
   taken; (b) a patch the owner pushes.
2. *Pages:* (a) the home page only — taken; (b) home, about, contact and privacy; (c) every page.
3. *Rails:* (a) the five, Sponsors included — taken; (b) the books page's four.
4. *Rail source:* (a) hardcoded from `content.mjs` — taken (with Step 84's build guard against
   drift); (b) read the game server's `/api/config` at each visit.
5. *Build:* (a) hand-written into `index.html` — taken; (b) generate the home page from
   `build.mjs`.
6. *Counting presses:* (a) yes, through the books page's collector — recommended and taken by
   the "go", **but not done, see "Deviation"**; (b) no counting.
7. *Language:* (a) English only — taken; (b) the books page's eleven languages.

**Deviation from the approved plan (6a → 6b), the agent's, to be confirmed:** counting was not
built. The collector Worker (`ielts_books/collector/worker.js`) accepts only the books page's
events — the rails `lightning`, `payid`, `kofi` and `bmc`, no `sponsors` — and stores no page, so
presses of the home page's sheet would be added to the books page's with nothing to tell them
apart, and Sponsors could not be counted at all. Doing it takes a `sponsors` rail, a page column
and a D1 migration in that repository and a Worker deploy — a task of its own, and the owner's
to ask for. Until then the home page's sheet counts nothing, and its privacy paragraph says so.

**Decided on the way** (the agent's; any can be reversed):

1. *The PayID is the site's, not the games':* the sheet shows `markwebtools@oursharedcode.com`,
   what `content.mjs` and the books page use; Funny Multi's `DEPLOYER_PAYID` is
   `funny@oursharedcode.com` (`docs/ACCEPTANCE.md:136`). Both are on the owner's domain; the
   agent cannot see which are registered with the bank. **Owed:** the owner confirms both are
   registered, and whether the games' and the site's should agree.
2. *Ko-fi's button is a deeper red* (`#d93a37`, white text) than Ko-fi's own `#ff5e5b`, which is
   weak against white text; Buy Me a Coffee keeps its yellow with dark text.
3. *GitHub Sponsors' privacy bullet is the agent's wording* — **owed: the owner's read**, as it
   goes live on the privacy page with the push.
4. *`about/index.html` is unchanged:* it does not name the languages or the gift rails.
5. *Sponsors' note under its button* is "Choose a one-time tier." (the games' English line,
   Step 76).
6. *The guard lives in `build.mjs`,* the one script the site already runs, rather than a new
   file; it only reads `index.html`, so it cannot change a page.

**Seen** (headless Chromium through `.screens/step84-home-support.mjs`, gitignored, over
`python -m http.server 5191` in the site's folder; 161 checks, all passed; screenshots in
`.screens/step84/`): at 390×844, 320×640 and 1280×800, each in light and dark — no sideways
scroll (page or sheet); the ♥ button 44 px tall, above the heading and at the column's right edge;
the five rails in order with the right links, the new-tab ones `noopener`; focus lands on the sheet,
Tab reaches Close, Esc closes it and returns focus to the ♥; Copy says "Copied" and the clipboard
holds the PayID, then the Lightning address; a tap outside closes it; the rendered Lightning code,
screenshot and decoded with jsQR in each scheme, reads `LIGHTNING:LNURL1DP68GU…`; no console or
page errors; **no request to any other origin**. Also: `/#support` opens the sheet; reduced motion
stops the heart and the words; with scripts off the ♥ shows the sheet in place, its Copy and Close
buttons hidden; with `showPopover` deleted `<html>` never gets `.pop`; the Games line says
twenty-three, not fifteen; the privacy page carries the Sponsors bullet and today's date.

**Not seen:** Safari (Playwright's WebKit is still missing here — owner item 4 of the RESUME note),
so the popover sheet is Chromium-verified only and the `#support` fallback is what Safari without
popovers would show; the live site in a browser (only curl, against the repository's files); a real tap on any of the four outside rails;
a phone's camera on the Lightning code (the decode above is the same data).

**Owed:**

- The owner's read of the live privacy page's GitHub Sponsors bullet (the agent's wording).
- The owner confirms that both PayIDs — the site's `markwebtools@oursharedcode.com` and the
  games' `funny@oursharedcode.com` — are registered with the bank, and whether they should agree.
- The plan's decision 6: counting presses of the sheet, deferred (see "Deviation"); a task of its
  own — a `sponsors` rail, a page column, a D1 migration and a deploy in `ielts_books`'s
  collector — if the owner asks for it.
- Safari, unseen (no WebKit here — owner item 4); a real tap on the four outside rails and a
  phone's camera on the Lightning code, on the live page.

Gates, for this repository's commit — it holds only `docs/` and `steering/`, and none of the gates
reads them:

- typecheck 0, lint 0, `format:check` clean.
- `npm test`: 1593 tests (417 + 373 + 308 + 179 + 263 + 53), all passed, the real-socket suites
  included.
- `npm audit --omit=dev` 0; the full `npm audit` lists only GHSA-vfj7-8cjw-p6xm and
  GHSA-rj75-hqrm-r3gf; `npm view braces version` 3.0.3.
- CI: passed (run `39138417241`, below).

**Pushed and live 2026-10-19** (owner: "commit both repos and push"; the privacy bullet's read, the
PayIDs and decision 6 were still open when the owner said so): the site's commit `6917802`
(`e3bef01..6917802`, `oursharedcode/oursharedcode.github.io`) and this repository's `681cfc9`
(`b9c4909..681cfc9`) went in one push each; CI passed in about 3 min 40 s (run `39138417241`).
GitHub Pages served the new home page on the fifth poll, about a minute after the push. Checked
with curl afterwards, all passed: `/`, `/privacy/` and `/sitemap.xml` are, line ending aside, the
repository's files; the home page has the sheet (`id="support"`), "twenty-three languages", the
GitHub Sponsors, Ko-fi and Buy Me a Coffee links and the `lightning:LNURL1` wallet link; the
privacy page has the Sponsors bullet and "Last updated 19 October 2026"; the sitemap lists 27
addresses. A browser was not pointed at the live site (the check above was against the same
files, served locally). Owed, as above: the owner's read of the Sponsors bullet, the PayIDs,
decision 6, and a real tap and scan on the live page.

## Step 85 (task B-23) — App parity: the privacy link, the apps' names, and the Android app's visits counted (2026-10-19)

**Owner request 2026-10-19:** bring the Android apps level with the web games, gifts excepted.
Both apps are TWAs that load the live site, so every web change since Steps 59 and 66 already
reaches them; what differed was the apps' own: no privacy link inside either (Google Play asks
for one), one English-or-Russian name each, and Funny Multi's app counting nothing. Making the
repository public was split off as **B-24**.

**Owner decisions 2026-10-19** (from the plan's options):

1. *Privacy link:* (a) at the foot of Home in both games, on the web and so in the apps — taken;
   (b) only inside the apps; (c) in the menu of every screen.
2. *App names:* (a) one name; (b) a name for each phone language — taken: English «Funny Multi»
   and «Funny One» by default, «Чепуха 37» and «Одна Чепуха» in Russian, and (answer "Translate
   all 21") the game's Home title in the 21 others, machine drafts for B-3.
3. *Counting:* (a) the apps count nothing; (b) count app visits like the web — taken, for
   **Funny Multi only** (Funny One stays uncounted), shown on `/stats/` as a third source,
   "Android app"; the Data safety form then lists the counts, and Funny Multi's privacy page
   changes.
4. *Rebuild:* (a) a signed rebuild now; (b) once, at listing time, with Funny One's real icons
   and Google's signing fingerprint — taken. No APK was rebuilt for the phone in this step.

**Shipped:** committed and pushed (owner: "push"), CI passed; **not deployed** — the owner's
word is awaited.

**Changed:**

- *Privacy link, both games:* `SourceFooter` takes `privacyLink`, which only Home sets; the link
  reads "Privacy policy" in the page's language (a `footer.privacy` string in all 46 catalogs,
  machine drafts outside en/ru) and opens `/privacy#privacy-<language>` in a new tab, so a game
  in progress is never left. Caddy already serves `/privacy` on both hosts. Funny One's service
  worker answered every navigation with the precached game, so its `navigateFallbackDenylist`
  now leaves `/privacy` to the network (`apps/funny-one-client/vite.config.ts`); Funny Multi's
  has no navigation fallback and needed nothing.
- *Funny Multi's app visits counted:* inside the app (`?shell=android` or the app's referrer,
  kept for the tab) the funnel sends `fm_view` with source `app`, and nothing else — the app has
  no gift sheet, and the server refuses a support or gift event with that source
  (`VISIT_SOURCES` in `analytics.ts`; 73 keys per language a day at most, was 72). Like any
  visit it gets a country (Step 79). Do Not Track and Global Privacy Control still stop it.
- *`/stats/`:* Funny Multi's table has an "Android app" column between "From elsewhere" and
  "All": its visits; a dash for the gift sheet and gift rows; and the per-visit rates count the
  website's visits only. Its note says the app counts visits only since October 2026.
- *Funny Multi's privacy policy* (`deploy/origin-root/funny37/privacy.html`, all 23 sections,
  dated 2026-10-19): the summary says the website and the Android app keep only anonymous daily
  visit counts; "Visit counts (website only)" is "Visit counts"; the game opened is counted on
  the website or in the app, the Support page and gifts on the website only; a count notes
  whether the visit came from the app; and the Do Not Track line no longer exempts the app,
  saying instead that the app runs in the phone's browser, usually Chrome. A test asks every
  section to name Chrome there. Funny One's policy is unchanged: its app still sends nothing.
  `DEPLOYMENT.md` says the same.
- *Apps' names:* both `twa-manifest.json` are English (`name` and `launcherName` «Funny Multi»
  and «Funny One»). New `scripts/android-labels.mjs` writes `res/values-<qualifier>/
  app_labels.xml` into each generated Gradle project — the app's label and the launcher's name
  in each game language, from the game's own Home titles, Funny One's Russian launcher name
  short (owner). It must run after `bubblewrap update` and before `bubblewrap build` (both
  READMEs), and refuses a project whose `twa-manifest.json` changed since the last update
  (`build` would then regenerate it and drop the names). A test runs it with `--dry-run`.
- *READMEs:* `deploy/android/README.md` has a "Names" section, the script in the build steps and
  a "Before the store listing (B-1e)" checklist (Google's fingerprint, uninstall the copy
  installed by hand, Data safety, the privacy URL, tablets ignoring portrait under SDK 36);
  `deploy/android-funny1/README.md` the same in brief, and "It counts nothing".
- *`steering/tasks.md`:* B-23 and B-24.

**Decided on the way** (the agent's; any can be reversed):

1. *Which codes Android matches:* Hebrew and Indonesian are written under their old codes too
   (`iw`, `in`); Cantonese also as Hong Kong's Chinese (`zh-rHK`), so a phone set to Taiwan's
   Chinese gets the Cantonese name 無厘頭故事 (Traditional script), not the Simplified one;
   Brazil's Portuguese is the plain `pt`, so Portugal's gets it too; Spain's Spanish is `es`,
   Latin America's `b+es+419` (the US's Spanish resolves there).
2. *A launcher name is the Home title* unless the owner names a short one (Russian Funny One).
   Titles over 12 characters may be cut under an icon (below).
3. *The link is on Home only,* not on the room or game screens, where it would compete with play.
4. *App visits get a country* like web visits; the privacy text's DB-IP line already covers them.
5. *The generated Android projects were updated, not built for release:* `bubblewrap update
   --skipVersionUpgrade` ran in both folders after the manifests changed (they are gitignored);
   versions are unchanged.

**Seen:**

- *Android, compile only:* Funny Multi's project built with `gradlew.bat assembleRelease`
  (unsigned, 3 min 56 s) after the script; `aapt2 dump badging` showed the app's label per
  locale and `aapt2 dump resources` the launcher name in every qualifier, the default «Funny
  Multi»; `iw`+`he` and `in`+`id` compiled side by side without a duplicate error. Funny One's
  project was not compiled (same script, its files checked).
- *Browser* (headless Chromium, `.screens/step85-app-parity.mjs`, gitignored, local production
  builds: the game server on 3000 with made-up rails, Funny One through `vite preview` on 5184,
  the landing page's dev server on 5187; screenshots in `.screens/step85/`; all passed): Funny
  Multi's Home links `/privacy#privacy-<code>` in all 23 languages at 390 and 320 px, inside the
  screen, no sideways scroll; a plain visit counted `direct`; `?shell=android&lang=de` counted
  one `app` visit in German, showed no ♥ and still the link, and the tab's next load counted
  `app` again; Funny One's link in en and ru at both widths, and with its worker in control `/`
  came from the worker and `/privacy` from the network; `dist/sw.js` has the denylist;
  `/stats/` showed "Android app" with 2 visits and dashes for gifts. No script errors; no request
  left the machine.

**Not seen:** the link and the counting inside a real app on a phone (after the deploy — the
owner's phone pass); the new names on a phone (only after the listing-time rebuild); Safari
(no WebKit here); the live privacy pages.

**Owed:**

- The owner's word to deploy — `deploy/ship.sh` (game, server, privacy page), then
  `deploy/ship-funny-family.sh` (`/stats/`), then `deploy/ship-funny-one.sh`.
- At listing time (B-1e, S-3c): the rebuild with the script; Data safety — Funny Multi declares
  the visit counts (day, language, from the app, a country from an address that is not kept),
  Funny One collects nothing; Google's fingerprint; the privacy URL.
- Names longer than 12 characters, which a launcher may cut (B-3 to give short forms if the owner
  wants them): Funny Multi — fr Histoires Drôles 16, de Lustige Geschichten 19, it Storie
  Divertenti 17, pt Histórias Engraçadas 20, es and es-419 Historias Divertidas 20, uk Кумедні
  історії 15, he סיפורים מצחיקים 15, fa قصه‌های بامزه 13, ta வேடிக்கையான கதைகள் 18, hi मज़ेदार
  कहानियाँ 16, sw Hadithi za Kuchekesha 21; Funny One — fr Une Histoire à la Ronde 23, de Unsinn
  im Kreis 15, id Cerita Berputar 15, it Storia a Catena 15, pt Conta e Passa 13, es Cuenta y
  Pasa 13, uk Історія по колу 15, fa قصهٔ دست‌به‌دست 15, hi बारी-बारी कहानी 15, bn হাতে হাতে গল্প
  14, sw Hadithi ya Kupokezana 21, yo Ìtàn Yíká Tábìlì 16.
- Machine drafts for B-3: the privacy changes in 21 languages — their drafter flagged de (a
  heavy semicolon), zh 仅在网站上 and yue 淨係喺網站度 ("on the website only"), ja and ko (the
  Chrome parenthetical a little long), te and bn (terse), fa, and bn, ar, sw and yo (the
  subject changed to "we"; ar repeats مرات; yo's "ohun mẹ́ta", three things, became "ohun méjì",
  two); and the "Privacy policy" label in the 21 other languages of both games.

Gates:

- typecheck 0, lint 0, `format:check` clean.
- `npm test`: 1605 tests (418 + 378 + 313 + 180 + 263 + 53), all passed, the real-socket suites
  included.
- `npm audit --omit=dev` 0; the full `npm audit` lists only GHSA-vfj7-8cjw-p6xm and
  GHSA-rj75-hqrm-r3gf; `npm view braces version` 3.0.3.
- CI: passed (run `39223884389`, about 3 min 45 s, on `ubuntu-24.04`).

**Pushed 2026-10-19** (owner: "push"): `6fca7dc..98ff119`, one push; CI passed. Not deployed.

**Deployed 2026-10-19** (owner: "deploy Step 85 first"): the agent ran the three ship scripts in
the order above and auto mode allowed each. `deploy/ship.sh` put `funny-multi:8a5fb85` live —
`/health` `{"ok":true}`, `assetlinks.json` 200 `application/json`, `/privacy` the policy, the old
`/funny37-game` address 301 to the new host; `deploy/ship-funny-family.sh` — `/`, `/ru/`,
`/stats/` 200, a missing page 404, the clip `video/mp4`, `/api/stats/summary` 200, the apex 301;
`deploy/ship-funny-one.sh` — `/`, `sw.js`, the manifest, `assetlinks.json` and `/privacy` from
Caddy, the apex and the old `/funny1-game` 301. Over SSH: the running container's image is
`funny-multi:8a5fb85`'s, the server's log has `country table` with 710,834 rows (2.9 s), and
`/api/stats/summary` still has every day since 2026-10-13 — the counts were kept. Caddy's
"Caddyfile input is not formatted" warning as before.

**Seen on the phone 2026-10-19** (owner: "done"): in the installed apps «Чепуха 37» and «Одна
Чепуха», Home's privacy link opens the policy. `/api/stats/summary` then had Funny Multi's
first visits from the app — `fm_view` with source `app`, language `en`, two on 2026-10-19.

## Step 86 (task B-24) — The repository made public, the owner's home IP and the credential locations masked first (2026-10-19)

**Owner request 2026-10-19** (B-24, split from B-23): make `oursharedcode/funny-one` public, so
that the landing page's GitHub link and Funny Multi's source link stop answering 404.

**Owner decisions 2026-10-19** (answer "all recommended"):

1. *History:* (a) leave it, clean only the current files — taken; (b) rewrite it with
   `git filter-repo` and force-push — 52 commits change their SHA, which breaks this log's SHA
   references and the running image's tag `funny-multi:8a5fb85`; (c) a fresh repository of one
   squashed commit.
2. *The VM's IP:* (a) leave it — taken: every `A` record is DNS-only, so the address resolves
   from public DNS anyway; (b) mask it too.
3. *Credential locations in the docs:* (a) mask them and keep the log public — taken; (b) take
   the log and `steering/` off the repository; (c) publish as they are.
4. *`local_docs/gift-payments-no-chargeback-research.md`, the owner's research notes:* (a) stop
   tracking it — taken; (b) keep it public.

**Audit** (the whole tree and all 117 commits, before any change):

- `.env` was never committed, only `.env.example`; no keystore, key, certificate, token or
  credential file was ever added; no GitHub, Google or OpenAI-style token or JWT in the tree; no
  OCI id or Cloudflare account or zone id; no ABN or D-U-N-S number (the 11-digit hits are CI run
  ids); the owner's home IP in no commit message.
- One branch (`main`), no tags, no pull requests. `docs/source_project/` is untracked (0 files);
  `.git` is 21 MB.
- Every email address is a published contact (`privacy@`, `funny@`, `markwebtools@`, the
  Lightning address) or an example.
- CI (`ci.yml`) uses no secret and has no `pull_request_target`, so a fork's pull request reaches
  nothing. `LICENSE` is AGPL-3.0, and the README reads for a stranger.
- Found: the owner's home IP once, in this log (Steps 36–38, commit `25f7044`); the VM's IP in
  the three ship scripts' comments, this log and `tasks-done.md`; and where the Worker secret,
  the upload key's backup and the VM's `.env` backups are kept.

**Changed:**

- *The home IP* is `<home IP>` in its one line of this log. Earlier commits keep it (decision 1):
  a dynamic address the owner's line had already left by 2026-10-04.
- *Credential locations,* 19 lines in four files — this log, `steering/tasks-done.md`,
  `deploy/android/README.md` and `docs/ACCEPTANCE.md` (C3, both rows): the Worker secret's place
  on this PC, the upload key's backup on the external drive and the names of the VM's six `.env`
  backups now read "backed up first" or "location in the agent's memory". The facts are in the
  agent's private memory (`funnyone-credential-locations`), so a later session still finds them.
- *`local_docs/`:* the research notes are no longer tracked and stay on the owner's disk;
  `.gitignore` ignores the whole folder (was `local_docs/tests/`), and requirement D-6's citation
  says the notes are kept off the repository. Earlier commits keep the file (decision 1).
- *Visibility:* private → public, after this commit's push and CI (below).

**Decided on the way** (the agent's; any can be reversed):

1. *The upload key's own path stays:* both `twa-manifest.json` need it for Bubblewrap's signed
   build, so it is public either way; the READMEs keep naming it to match. Only its backup's
   place is masked.
2. *OCI's and SSH's default paths stay* (`~/.oci/config`, `~/.oci/funny-infra.json`,
   `~/.ssh/id_ed25519`): `deploy/oci/*.py` read them, and they say nothing a reader of those
   tools' manuals does not know.
3. *"Go" covered the push and the switch:* the owner approved a plan whose outcome is a public
   repository, and the switch needs this commit pushed first. Issues stay on (GitHub's default);
   `.github/FUNDING.yml` now shows the Sponsor button.

**Not changed:** no code, no deploy.

Gates:

- typecheck 0, lint 0, `format:check` clean.
- `npm test`: 1605 tests (418 + 378 + 313 + 180 + 263 + 53), all passed, the real-socket suites
  included.
- `npm audit --omit=dev` 0; the full `npm audit` lists only GHSA-vfj7-8cjw-p6xm and
  GHSA-rj75-hqrm-r3gf; `npm view braces version` 3.0.3.
- CI: passed (run `39227545935`, 3 min 46 s, on `ubuntu-24.04`).

**Pushed and public 2026-10-19:** `98ff119..11f81d4`, one push — it also carried `8a5fb85`,
Step 85's RESUME note, which had been committed but never pushed. CI passed, then
`gh repo edit --visibility public` (auto mode allowed it): the repository is public, Issues
on. Checked with curl, not signed in: `github.com/oursharedcode/funny-one`, its `LICENSE` and
the raw README answer 200, and the research notes 404 on `main`; the live landing page and
Funny Multi's live bundle both link exactly `https://github.com/oursharedcode/funny-one`.

**Seen on the phone 2026-10-19** (owner: "done, opened ok"): the landing page's GitHub link
and the source link at the foot of Home in the «Чепуха 37» app both open the repository.

## Step 87 (tasks S-3c, B-1e) — Funny One's own icon, and both games' Play listings (2026-10-19)

**Owner request 2026-10-19** (/morning, the agent's proposal): Funny One's own app icon — its
four icons were byte-identical copies of Funny Multi's monkey, and S-3c (its Play listing) and
A3 of `docs/ACCEPTANCE_FUNNY_ONE.md` waited on real ones — and, by answer 4(b), everything the
two Play listings need, in the same step.

**Owner decisions 2026-10-19** (from the plan's options):

1. *Who draws it:* (a) the agent, as SVG — taken; (b) AI generation (Workers AI is cancelled);
   (c) a designer.
2. *What it shows:* (a) one of the game's own creatures — taken, as "make 10 creatures to select
   one": the agent drew ten (penguin, raccoon, dragon, llama, goose, one-eye, frog, owl, chick,
   cat) on a contact sheet, each in a round and a squircle mask at full and launcher size, and
   the owner chose **6, the one-eyed blob** (a pun on "Funny **One**"), "but apply colours like
   Funny Multi"; (b) a Fredoka "1".
3. *Funny Multi's icon:* (a) keeps SRC's monkey — taken; (b) a matched pair, redrawn.
4. *The listing:* (a) icons now, the listing later; (b) everything in one step — taken.
5. *Listing languages:* (a) en and ru written for the store, plus machine drafts in the games'
   other languages for B-3 — taken; (b) en and ru only.
6. *Funny One's age groups:* (a) 6–8 up to 18 and over — taken; (b) 9 and over.
7. *Which listings:* (a) Funny One's only; (b) both games' — taken.

**The icon** (`apps/funny-one-client/public/icon.svg`, 1.9 KB, paths only, no text): a yellow
one-eyed blob with an antenna, in the rig's hand (ink `#1f2937`, flat fills, wobbly curves), on
Funny Multi's pink `#e25f9a` in its monkey's yellow `#f9c33f` — one family, told apart at a
glance. Everything that matters sits inside the inscribed circle. `scripts/funny-one-icons.mjs`
renders the four PNGs from it in headless Chromium: `icon-512` and `icon-192` (the manifest's
"any"), `icon-180` (apple-touch-icon) and `icon-512-maskable`, the art at 80 % on its own
background — Step 15's safe-zone method. `index.html` names the SVG first and the 192 PNG as the
fallback; `vite.config.ts` precaches the SVG too, and its comment no longer says "placeholder".

**The listings** (`store/`; `store/README.md` is the upload checklist):

- *Texts,* both games × 22 Play locales × three files: en-GB (the default) and ru-RU written for
  the store, the other 20 machine drafts (B-3). Each title starts with the game's Home title in
  that language — «Funny One: Silly Story Game», «Одна Чепуха: по кругу», «Funny Multi: Party
  Story Game», «Чепуха 37 — игра для компании». Funny One's description names its "From the
  Internet" option as the game does, and Funny Multi's names Funny One. Yoruba has no Play
  locale; a Yoruba phone sees the default.
- *Graphics* (`scripts/store-graphics.mjs`): the store icon, 512² 32-bit — Funny Multi's own
  `icon-512.png` is palette-mode, so both are re-encoded through a canvas — and a 1024×500
  feature graphic per game in en and ru: the maskable icon in a circle, the name, a tagline and
  three of the game's questions, from its catalogs.
- *Screenshots* (`scripts/store-screens.mjs`): five per game in en and ru, 1080×1920 (360×640
  CSS px at 3×), from real games in headless Chromium. Funny One is played by
  `funny-one-play.mjs` on an in-process Vite server — `playToEnd` takes a `botName` now, since
  the screenshots rename the seats; Funny Multi by three players on the production build on
  3000, its cartoons from the real `worker.js` on 5185 over the public library. In listing
  order, Funny One: end, round, handoff, home, thinking; Funny Multi: gallery, reveal, round,
  lobby, home.
- *Answers* (`store/<game>/answers.md`): Store settings and every App content form — privacy
  policy, app access, ads, the IARC questionnaire, target audience, Data safety, Play's
  AI-generated content policy — drafted for the owner to enter, each answer with its reason.
- *Checker* (`scripts/store-listings.mjs`): Play's limits in code points, line endings (a CRLF
  checkout reads as LF), the titles, links and names above, and — where the images exist —
  Play's image rules. It writes `store/paste-sheet.html`, every text with a Copy button, and
  exits 1 on any problem.
- The 26 images (6.2 MB) and the paste sheet are gitignored and regenerated; `store/` is in
  `.prettierignore`, so prettier never rewraps a listing text.

**Play's AI-Generated Content policy, checked on the way** (Play Console Help, answers 13985936
and 14094294, read 2026-10-19): it covers "content that is created by generative AI models based
on user prompts" and asks for "in-app user reporting or flagging features"; apps that "merely
host AI-generated content and are unable to create content using AI" are out of scope. Both
games are out of scope today: every picture is pre-drawn (D-7), and the Worker's generation
switch is off (`[ai]` commented out in `cloudflare/wrangler.toml`; a miss answers 503). Switching
it on would bring Funny Multi into scope, and the game has no in-app report — so the switch's
comment in `wrangler.toml` and B-1e now say: a "report this picture" first, as a step of its
own.

**Decided on the way** (the agent's; any can be reversed):

1. *Icons drawn by Chromium, not `sharp`* (the plan said a temporary `sharp`): the same
   renderer as the phone, and no package to install and remove.
2. *Play category Games › Word* (in the plan, not objected to).
3. *The images are regenerated, not committed:* the scripts make them in minutes; the Russian
   graphics take the system font (Fredoka has no Cyrillic), so they were made on Windows (Segoe
   UI) and differ on another machine.
4. *Graphics and screenshots in en and ru only;* the 20 drafts show the default's.
5. *Locales:* Cantonese is zh-HK, Hebrew iw-IL, both Spanishes kept apart (es-ES, es-419).
6. *Funny Multi's audience starts at 13:* Play has no 12+ group, and 13 matches the privacy
   policy's "not directed at children under 13".
7. *Content-rating answers:* No to violence (Funny One's knights carry costume props) and No to
   blood for Funny Multi's two red puddles, with the honest Yes named beside each; Funny Multi
   Yes to "users interact" (nicknames).
8. *Data safety:* Funny One "No data collected"; Funny Multi declares the nickname, the country
   and the visit count, with the cautious answers (not ephemeral, required) where Play's
   wording leaves a doubt.
9. *Made-up names on the screenshots;* the room codes are random.

**Not changed:** no game behaviour, no deploy. Funny Multi's icon is the monkey still. Funny
One's live site and its Android app keep the old icons until the deploy and the one rebuild
(B-23, decision 4 of Step 85).

**Verified here:**

- The ten candidates, and the chosen one again after its recolouring, each as a large squircle
  and circle and at launcher size (48 px) on a light and a dark wallpaper: nothing that matters
  is clipped.
- Funny One built and served: `icon.svg` and the four PNGs answer 200, and the manifest lists
  192, 512 and the maskable 512.
- All 26 images read back: the two store icons 512² with alpha; the four feature graphics
  1024×500 and the twenty screenshots 1080×1920, all without alpha, each under 1.3 MB. Every
  screenshot looked at: Funny Multi's round shot was first taken scrolled past its question
  ("Round 1 of 7 / Who?"), so the script scrolls to the top before it.
- `store-listings.mjs`: all 44 listings pass, images checked in 4; an RGBA image slipped among
  the screenshots is caught, and a CRLF file passes.

**Not seen:** a real launcher (A3, the owner's phone after the deploy); Safari (no WebKit here);
Play Console's own preview.

Gates:

- typecheck 0, lint 0, `format:check` clean.
- `npm test`: 1605 tests (418 + 378 + 313 + 180 + 263 + 53), all passed, the real-socket suites
  included.
- `npm audit --omit=dev` 0; the full `npm audit` lists only GHSA-vfj7-8cjw-p6xm and
  GHSA-rj75-hqrm-r3gf; `npm view braces version` 3.0.3.
- CI: passed (run `39256462673`, 2 min).

**Pushed 2026-10-20** at the owner's word ("push"): `663ec9b..e93b86f`, CI passed (above).

**Deployed 2026-10-20, 00:10** at the owner's word ("deploy"): the agent ran
`deploy/ship-funny-one.sh` (auto mode allowed it). Its checks all passed — the game, its service
worker and manifest, the bare name's 301, `assetlinks.json`, the privacy page, the old
address's forwarding, and Funny Multi's `/health`. Then curl, not signed in: the live
`icon.svg` and the four PNGs are byte-identical to the commit's, the manifest lists 192, 512
and the maskable 512, and the page names the SVG first. A phone that already has the game
picks the icons up with its next service-worker update; a home-screen icon may keep the old
art until the shortcut is added again.

**Owed, in order, the owner's** (one op per message): (1) ~~the push, then CI~~ done; (2) ~~Funny
One's deploy~~ done 2026-10-20; (3) ~~A3 on the phone~~
passed 2026-10-20 (below); (4) each game's Play Console entry from `store/README.md`
(listing, translations, Store settings, App content) — Funny One's made 2026-10-20 (Step 88);
(5) the one rebuild of each app — `update`, `node scripts/android-labels.mjs`, `build` — then
Google's app-signing fingerprint into `assetlinks.json`, and the copies installed by hand
uninstalled before installing from Play — Funny One's built 2026-10-20, its fingerprint and
uninstall now in Step 88's Owed.

**A3 passed 2026-10-20** (owner: "pass"): Funny One added to the home screen from Chrome on the
owner's Android phone — the blob's eye, mouth and antenna whole in the launcher's mask and on
the recent-apps tile. Recorded in `docs/ACCEPTANCE_FUNNY_ONE.md`. The signed app installed by
hand keeps the monkey until its rebuild (B-23).

## Step 88 (task B-25) — Play pictures in ten more languages; Korean kept whole; Funny Multi in the phone's language (2026-10-20)

**Owner request 2026-10-20,** at 13:46, the signed build just done: "why we did not uploaded to
the Google Play Console for other (in addition to Eng, Rus) languages, the pictures?" Only en
and ru had their own feature graphic and screenshots — Step 87's decision 4, the agent's. The
options: (a) release now and add the others later, as a step of their own — recommended; (b)
all 20 before the release, about 240 uploads; (c) the biggest markets now — Spanish, Portuguese
(Brazil), German, French, Hindi. The owner: "Make languages before the release. (c) Only now:
French, India all 3, Chinese all, Bangladesh, Korean, Farsi Iran, Italian." — (c), with a list
of their own: fr-FR, it-IT, hi-IN, ta-IN, te-IN, zh-CN, zh-HK, bn-BD, ko-KR and fa. Asked in the
same hour whether the Android app opens in the phone's language: Funny One's does (T-FO-5.1a,
Step 32); Funny Multi's opened in English on every device, and only a link's `?lang=` changed
it.

**Owner decisions 2026-10-20** ("1a 2a 3a"), on the agent's report of the pictures:

1. *Korean broke its lines in the middle of a word, in both games* — «지우에게 전달하세 / 요»,
   «이야 / 기를», «+ 가상 플레이어 추 / 가»: (a) one style rule per game, a deploy, the Korean
   pictures retaken — taken; (b) upload them as they are.
2. *How the pictures reach Play:* (a) the owner sets up a Google service account once, about six
   ops, limited to store listings, and the agent uploads through the Play Developer API — which
   takes edits only once the app's first AAB is in Play Console; the owner still ticks "AI" on
   the ten new feature graphics — taken; (b) by hand, as Russian was, about 30 ops.
3. *Funny Multi's start language:* (a) the phone's, as Funny One's; a deploy and no rebuild,
   since the app's start URL `/?shell=android` names no language — taken; (b) leave it.

**The pictures:** 120 new images — ten locales × two games × a feature graphic and five
screenshots, made from real games in each language. The 146 under `store/` (37 MB) stay
gitignored.

- `scripts/store-graphics.mjs`: the twelve locales and a tagline for each, the ten new ones
  machine drafts (B-3) worded after each listing's short description. French and Italian take
  Fredoka, as English does; the others the system font, as the games set them. The page names
  its language — zh-CN, or zh-HK so that Cantonese takes Hong Kong's glyphs — and Persian runs
  right to left. `word-break: keep-all` breaks Chinese at its punctuation and Korean at its
  spaces. `fitTitle` now checks the whole text block too: Tamil's two-line title at 80 px had
  overflowed its box.
- `scripts/store-screens.mjs`: the twelve locales, each with the browser's locale (Play's bare
  `fa` is `fa-IR` there), and made-up names per language — Tamil's end in -ā, which takes the
  games' "{{name}}க்கு" as written; the Chinese, Cantonese and Korean ones carry a surname,
  since Funny Multi's nicknames take 3–20 characters. Funny Multi's players each pick the
  shortest answer on screen, and its reveal is shot from the player with the shortest story, so
  the floating Continue button covers the cartoon rather than the story's end. The round shot
  resets each screen's own scroll box (`[data-phase]`), not the window: Telugu's had been taken
  scrolled past its question. A game or locale argument retakes only those
  (`node scripts/store-screens.mjs funny-one ko-KR`).
- `scripts/store-listings.mjs` also writes `store/<game>/translations.json` (gitignored): the 21
  translations, each under Play's code and name, for Play Console's *Import a file* (below).

**Korean (1a):** `:where([lang|='ko']) { word-break: keep-all; overflow-wrap: break-word; }` in
both clients' `styles/index.css` — a line breaks only at Korean's spaces, and a word wider than
its line still wraps; `:where()` weighs nothing, so a `break-*` utility still wins. Funny One's
stories are in the interface's language, so `<html lang>` is the one element that counts. Funny
Multi's stories carry their own `lang` (RevealScreen, RoomGallery, RoundScreen), so it also sets
`:where([lang]) { word-break: normal; }`: a Chinese or Japanese story on a Korean screen still
breaks between its characters.

**Start language (3a):** `matchLanguageTag` and `pickInitialLanguage` moved from Funny One's
`i18n/uiLanguage.ts` to `packages/shared/src/uiLanguage.ts`, their tests with them (`git mv`);
Funny One keeps its remembered pick (`funny-one.language`). Funny Multi's new
`i18n/uiLanguage.ts` starts i18next in the first of `navigator.languages` the game ships, else
English, and HomeScreen's create flag starts on the link's `?lang=`, else on the interface's
language, else English. Comments follow in `funnel.ts`, the landing page's `headScript.ts`
(whose match is the same rule) and LANGUAGES.md item 10. Six new tests: three for
`initialLanguage`, three on HomeScreen — the flag and the room in the device's language; a
link's language over it; a joiner's own language when a multi-language invite names none
(B-15). A side effect: Funny Multi's visit count (`fm_view`) carries the interface's language,
so after the deploy a direct visit counts under the device's language instead of English, and
`/stats/`'s languages shift; the privacy policy's "the interface language" holds as written.

**Funny One's Play Console entry, 2026-10-20, 00:19–02:05** (Ops 4–69, the owner's, one per
message, after A3): the app created; every App content form; Store settings; the listing in 22
languages; all 178 countries. What the console asked beyond `answers.md`, or named differently,
is now at the foot of `store/funny-one/answers.md`, and what it teaches Funny Multi's entry at
the foot of `store/funny-multi/answers.md`. Two owner decisions on the way:

- *Expert Approved:* (a) include — free; teachers' approval would bring a badge and a place in
  Play's Kids tab, and without it nothing changes but the badge — taken; (b) leave it out, to
  opt in later.
- *The AI asset declaration* (Play Console Help, answer 17262077: a self-declaration per image,
  changeable later in the Asset library): (a) label none; (b) the icon and the feature graphics,
  drawn by the agent as code, and not the screenshots of the running game — taken. Funny
  Multi's reveal and gallery screenshots show Flux cartoons, so they carry the label too.

The texts went in through *Import a file* ("Import translations with AI", which takes "a file
containing your store listing translations in any format"), zh-HK compared character for
character first; Russian's pictures by hand. `store/README.md`'s Upload is five steps now, with
the first AAB by hand and the other languages' pictures through the API.

**The Android project** (`deploy/android-funny1/`, gitignored but for `twa-manifest.json` and
its README) was regenerated by the agent at 02:05 with Bubblewrap CLI 1.25.0's `update
--skipVersionUpgrade`, which downloads the icons from the live site, then `node
scripts/android-labels.mjs` (25 names per project). The owner's signed build at 13:45:
`app-release-bundle.aab`, 1,460,322 bytes (the old one 2 MB), version 1, and
`app-release-signed.apk`, 1,339,564 bytes. No tracked file changed.

**Decided on the way** (the agent's; any can be reversed):

1. *Funny Multi remembers no pick,* although 3a's first offer said "your last pick first": its
   privacy policy says the game keeps nothing on the device but its own program files.
2. *A link's `?lang=` still wins* over the device's language — an invite's room language, or the
   landing page's.
3. *The create flag starts on the interface's language* (it was English), so a host who taps no
   flag creates the room in the language they read.
4. *Ten taglines,* machine drafts like the listings (B-3).
5. *Funny Multi's screenshots play the shortest answers and show the shortest story.*
6. *Chinese, Cantonese and Korean names with a surname,* three characters each.

**Not changed:** the listing texts; the other ten listings keep the default's pictures; the
landing page's Korean (Still open, at the foot); nothing deployed or uploaded yet; Funny Multi's
Play entry not begun.

**Verified here:**

- All 120 new images looked at. `store-listings.mjs`: all 44 listings pass, images checked in 24.
- Korean before and after, in both games: the words above broke mid-word before the rule and
  stay whole after it. The Korean pictures were retaken at 21:26, after the rule (21:15) and
  Funny Multi's build (21:25).
- 3a on Funny Multi's local production build on 3000, in headless Chromium with the browser's
  locale set:

  | Browser | Address | Interface | `word-break` | Flag pressed |
  | --- | --- | --- | --- | --- |
  | ko-KR | `/` | ko | keep-all | 한국어 (대한민국) |
  | ko-KR | `/?shell=android` | ko | keep-all | 한국어 (대한민국) |
  | ko-KR | `/?lang=de` | de | normal | Deutsch (Deutschland) |
  | nl-NL | `/` | en | normal | English (United Kingdom) |
  | fa-IR | `/?shell=android` | fa, right to left | normal | فارسی (ایران) |
  | zh-HK | `/` | yue | normal | 粵語 (香港) |

- Ports 3000 and 5185 free before and after.

**Not seen:** a real Korean or Persian phone; Safari (no WebKit here); the deployed games; the
apps after the deploy.

**Accepted:** in Tamil's reveal shot the Continue button covers the story's last two lines —
even the shortest Tamil story is that long, and a small phone shows the same.

Gates:

- typecheck 0, lint 0, `format:check` clean.
- `npm test`: 1611 tests (418 + 384 + 313 + 170 + 273 + 53), all passed, the real-socket suites
  included. The first full run failed in every suite ("Vitest failed to find the runner"): its
  working directory was spelled `c:/Mark/...`; from `C:/Mark/Dev/funnyone` all passed. An earlier
  run's one failure, Funny Multi's `App.test.tsx` "starts on Home" timing out at 5.8 s against 5,
  passed alone, in its workspace and in the full run.
- `npm audit --omit=dev` 0; the full `npm audit` lists only GHSA-vfj7-8cjw-p6xm and
  GHSA-rj75-hqrm-r3gf; `npm view braces version` 3.0.3.
- CI: passed (run `39412829297`, 3 min).

**Pushed 2026-10-20, 22:08** at the owner's word ("push"): `ffe8f75..812adcd`, Step 87's two
record commits (`d53277b`, `9854704`) with it; CI passed (above).

**Deployed 2026-10-20, 22:21, Funny One only** (owner: "deploy"): the agent ran
`deploy/ship-funny-one.sh` (auto mode allowed it), and its checks all passed — the game, its
service worker and manifest, the bare name's 301, `assetlinks.json`, the privacy page, the old
address's forwarding and its retired service worker, Funny Multi's `/health`. Then curl: the
live stylesheet is byte-identical to the build's and carries the Korean rule. **Funny Multi's
deploy did not run:** `deploy/ship.sh` builds the image in the local Docker, and Docker Desktop
has been down since 04:06 that morning. The external SSD that holds Docker's disk image had a
USB reset and I/O errors then (System log: `disk` 153 and 51, `UASPStor` 129); Docker's WSL
engine stopped with SIGBUS and does not start again, and Windows marks the drive's volume
dirty, "Full Repair Needed". How to go on is the owner's decision (repair the drive, or restart
Docker without it, or wait).

**Funny Multi deployed 2026-10-20, 23:21** (the owner's decision: "(a)", repair the drive, then
deploy). Windows' `chkdsk F: /f /x`, run at 23:14 after the owner's one click on the admin
prompt, found no problems; the volume is no longer dirty ("OK", "Healthy"). The agent had
stopped Docker and WSL for it at 22:28, but Docker Desktop started again at 22:33, not by the
agent, with smartmaphue's PostGIS container. The agent did not check again before the repair, so
its forced dismount cut the running engine off its disk image, and reads inside it failed. A
clean stop, `wsl --shutdown` and a start fixed it: both ext4 journals replayed ("recovery
complete"), every image is there, and PostGIS recovered on its own (last checkpoint 22:37,
nothing to redo). Then `deploy/ship.sh` put `funny-multi:0a2c94e` live, the code of `812adcd`
(HEAD is a record commit): `/health` `{"ok":true}`, `assetlinks.json` 200 `application/json`,
`/privacy` the policy, and the old address 301. Over SSH: the running container's image is
`funny-multi:0a2c94e`'s, the server's log has `country table` with 710,834 rows (2.9 s), and
`/api/stats/summary` still has every day since 2026-10-13, so the counts were kept. By curl, the
live stylesheet carries the Korean rule and the script reads `navigator.languages`. Caddy's
"Caddyfile input is not formatted" warning appeared as before.

**Owed, in order** (one op per message): (1) ~~the push, then CI~~ done 2026-10-20; (2) ~~the
deploy of both games~~ done 2026-10-20: Funny One at 22:21, Funny Multi at 23:21 (above);
(3) the owner's Op 71: Production → Create new release, the AAB, the
release's name and notes, Save — not yet sent for review; (4) the owner's service account (2a,
about six ops), then the agent's upload of Funny One's 60 images through the API; (5) the
owner's AI labels on the ten new feature graphics, then Send for review; (6) Google's
app-signing fingerprint into `deploy/origin-root/funny1/.well-known/assetlinks.json`, a deploy,
and the copy installed by hand uninstalled before installing from Play; (7) later, Funny
Multi's entry, with its 60.

## Step 89 — Audit: advisories published since Step 88 fixed in range, lockfile only (2026-10-25)

`/endsession`'s `npm audit` listed 10 advisories (2 low, 6 moderate, 2 high), none from this
session's work: fastify 5.12.2–5.12.5 (header validation bypass, GHSA-389g-gv7q-r4x8) and
fast-uri in production; undici, vite, serialize-javascript and vitest's `@vitest/mocker` in
development; and Tailwind 3's `postcss-selector-parser` (GHSA-rj75-hqrm-r3gf, accepted by ID
since Step 67). The owner's word was "commit and push", taken as the go for the routine of Steps
42 and 67 — a lockfile-only commit of its own before the task's.

`npm audit fix` and `npm update` crash npm 10.9.3's arborist here (`edgesOut` of null in
`#loadPeerSet`), as an earlier bump found, so the fix ran as `npx npm@11 audit fix`, in range, no
`--force`. **No `package.json` changed.** The lockfile's 40 entries moved: fastify 5.12.5 →
5.12.7, fast-uri 3.1.8 → 3.1.9 and 4.2.1 → 4.2.3, undici 7.30.0 → 7.30.1, vite 8.2.1 → 8.3.5
(rolldown 1.2.3 → 1.2.15 with it), serialize-javascript 7.1.0 → 7.1.4, vitest and its six
`@vitest/*` packages 4.1.11 → 4.1.12, postcss 8.5.26 → 8.5.31, and chai, nanoid, picomatch,
tinyrainbow, postcss-selector-parser by a patch or minor each. Wider than the advisories alone:
npm re-resolved what sat under them.

**Verified:** `npm audit --omit=dev` 0; the full audit lists only GHSA-rj75-hqrm-r3gf (three
entries: `postcss-selector-parser`, `postcss-nested`, `tailwindcss`; the fix is Tailwind 4).
GHSA-vfj7-8cjw-p6xm is no longer reported although `braces` is still 3.0.3 — the exception it
had can be dropped. Typecheck, lint, `format:check` clean; `npm test` outside the sandbox 1611
passed (418 + 384 + 313 + 170 + 273 + 53) on the bumped tree. Commit `1245068`.

## Step 90 (task B-25) — Funny One's first Play release: the ten languages' pictures through the API, the AI labels, Google's fingerprint, submitted (2026-10-21 → 24)

**Owner decisions** (all "(a)" except where said): D1 release notes in English (UK) only, one line;
D2 the service account gets store-presence permission only, releases stay with the owner; D3 Send
for review only after the AI labels are on the ten new feature graphics; D4 Google's app-signing
SHA-256 goes beside the upload key's in `assetlinks.json`, deployed before any install from Play;
D5 commit the API upload although Play then sends the changes for review on its own; and the
agent makes the Cloud project and the service account with gcloud. The owner's standing rule for
the whole step: one tiny op at a time, explained in ≤ 50 words, automate first, wait for "done".

**Shipped:**

- *The service account* (2026-10-21): Cloud project `funny-play-listings`, account
  `play-listings@…`, made by the agent with gcloud; its key is outside the repo (location in the
  agent's memory). In Play Console it has View app information and View app quality (read
  only), Manage store presence, and, from Op 74, Edit and delete draft apps — **removed again by
  the owner 2026-10-25**, so it is back to store presence only.
- *`scripts/store-upload.mjs`* (new): `GOOGLE_APPLICATION_CREDENTIALS=<key.json> node
  scripts/store-upload.mjs <game> [--dry-run|--allow-review] [<locale>…]`. In one edit, for each
  of the ten locales, it removes the feature graphic and phone screenshots Play holds, uploads
  the local ones in numbered order, reads Play's list back and compares by hash, and commits
  only when all match; an uncommitted edit is deleted. No dependency: the token is a JWT signed
  with `node:crypto`. Commits first with `changesNotSentForReview=true`; Play refuses that for a
  draft app ("must not be set"), and `--allow-review` then commits plainly (D5).
- *The upload:* Funny One's 60 images (ten locales × a feature graphic and five screenshots) are
  in Play, hashes matching. Two refusals on the way: the commit was 403 until the account had
  Edit and delete draft apps; then 400 "must not be set", hence `--allow-review`.
- *Google's fingerprint* (D4): the app-signing SHA-256 from Play Console's App signing page sits
  beside the upload key's in `deploy/origin-root/funny1/.well-known/assetlinks.json`, deployed
  with `bash deploy/ship-funny-one.sh`; Google's Digital Asset Links check for the app answers
  `"linked": true` for it. The copy installed by hand is still the upload key's.
- *The AI labels* (D3): there is no API for them (the Developer API's Image has only id, url,
  sha1 and sha256), and the control is not where Help or the Asset library suggest. It is on the
  store-listing edit page: Default store listing → Edit default listing → **Next** to the Review
  page → **Label AI-generated assets**, a dialog with every asset, then **Label assets and
  submit** and **Save**. Play had ticked eight graphics itself (they reuse the icon); the owner
  ticked the other four (hi, ta, te, bn). All 14 feature graphics and the icon are labelled; the
  screenshots are not (Step 87's decision b). Verified by reopening the dialog. Play shows the
  label to EU users only, so far.
- *The first release:* the AAB (version 1, 1,460,322 bytes, target SDK 36) is in Production,
  178 countries, full rollout, with an en-GB release note. Three things stood in the way:
  **Play automatic protection** wants minSdk 24 and this Bubblewrap app has 21 — the owner
  switched it off for the release (rebuilding at 24 would drop Android 5 and 6); a first "Save as
  draft" had kept a release with no bundle, so the bundle went in again by Edit release; and
  Submit stayed grey on "1 issue", the **Advertising ID declaration**, answered **No** (no ads,
  no SDK, no AD_ID permission; it fits an audience of 6 and over).
- *Submitted 2026-10-24* by the owner: "Submit 33 changes for review" — Production 1 (1), 177
  countries and the rest of the world, the 22 store listings, App content, form factors and the
  category. Publishing overview then read "Changes in review", with Play's quick checks (up to 14
  minutes) running first. The Console's Home, opened afterwards, still said "Changes not yet sent
  for review": **the owner confirmed 2026-10-25 that Publishing overview reads "In review".**

**Decided on the way** (the agent's; any can be reversed):

1. The script touches only the ten locales and only the feature graphic and phone screenshots;
   en-GB and ru-RU, entered by hand, are not on its list.
2. `--allow-review` is a flag, not a default: without it a draft app's edit is dropped, never
   committed unlabelled.
3. The hand-installed APK stays until Play's copy can be installed (it has the upload key's
   signature, which `assetlinks.json` lists too).

**Not changed:** the listing texts; Funny Multi's Play entry (not begun); the AAB; no app code.

**Not seen:** Google's review; an install from Play; the app full-screen under Google's signing
key (the DAL answer says it should be); the labels on an EU phone.

**Learned, for the next game's release:** the AI label's real place (above); an API re-run
re-creates the images and **drops their labels**, so tick them again afterwards; Play automatic
protection must be off while minSdk is 21; a first release cannot be saved empty — upload the
bundle before Save; the Advertising ID declaration blocks Submit for an app targeting Android 13
and above. `store/README.md` and `store/funny-one/answers.md` now say so.

Gates:

- typecheck 0, lint 0, `format:check` clean.
- `npm test` outside the sandbox from `C:/Mark/Dev/funnyone`: 1611 passed (418, 384, 313, 170,
  273 and 53 by workspace), before and after Step 89's bump.
- `npm audit --omit=dev` 0; the full audit lists only GHSA-rj75-hqrm-r3gf (Step 89).
- CI: passed (run `40103040026`), pushed 2026-10-25 at the owner's word: `67b783c..816678f`.

**Owed:** (1) ~~the owner confirms on Publishing overview that the changes are "In review"~~ done
2026-10-25; the owner waits for Google (hours to days; mail comes to the developer account); (2) after approval: the
copy installed by hand is uninstalled, Funny One installed from Play, and it must open full
screen with no URL bar (the fingerprint check); (3) Funny Multi's entry with its 60 pictures,
its labels on the Review page again; (4) B-3's native review of the ten taglines and listings.

---

## Step 91 (task B-25) — Two faults Step 88 left behind: the pressed flag scrolled into view, the landing page's Korean kept whole (2026-10-25)

Proposed by the agent at session start — both already named on the "Still open" list since Step
88 — and taken on the owner's word ("Decisions for you as owner: all recommended / go").

**Shipped:**

- *Pressed flag in view:* since Step 88 either game can start in the phone's own language, and
  the flag list is a scroll box over 23 languages, a Korean, Swahili or Yoruba phone opened with
  its own flag below the fold — no sign it was picked. `ScrollBox.tsx` (both clients) now centres
  the pressed row into view once, when the list mounts, through the box's own `scrollTop` so the
  page itself never moves; it runs only if the row starts out of view, so picking a different
  flag later never yanks the list.
- *Landing page Korean:* Step 88 gave both games' `styles/index.css` a `keep-all` rule for Korean
  but not `apps/funny-family-site/`, so `www.funny-family.oursharedcode.com` still broke Korean
  mid-syllable. The same rule, same comment, now in `apps/funny-family-site/src/styles/base.css`;
  the language picker's own Chinese and Japanese names are put back to normal breaking, so they
  still wrap between characters.
- Tests: a new `ScrollBox.test.tsx` in each client — a row below the fold, a row already visible,
  nothing pressed.

**Decided on the way** (the agent's; either can be reversed):

1. Fix both now, before anything on Funny Multi's Play entry — a rejection on Funny One's review
   would cost the same roughly 70 Console operations twice on Funny Multi, so better to learn it
   first.
2. The flag list centres the pressed row only when it opens, not on every later pick — centring
   on every pick could yank the list under a thumb mid-scroll.

**Verified in a browser** (Chromium, 390 px wide, `.screens/step91-check.mjs`, gitignored): a
Korean phone opens with KR already in view in both games (the list scrolled 466 px); a Swahili
phone opens with KE in view (scrolled 1162 px) — Yoruba sits last in the same list, so this
covers it too; the landing page in Korean computes `keep-all` on the page and its heading, and
the picker's Chinese and Japanese links compute `normal`. Ports 5183, 5184 and 5187 stopped
afterward. **Not seen:** Safari — `Playwright.exe` and `WebKitWebProcess.exe` are still missing
from `webkit-2359`, most likely in Avast's quarantine (Step 72).

Gates: typecheck 0, lint 0, `format:check` clean; `npm test` outside the sandbox from
`C:/Mark/Dev/funnyone`: **1617 passed** (418, 387, 313, 173, 273 and 53 by workspace, the 6 new
tests included); `npm audit --omit=dev` 0; full `npm audit` only GHSA-rj75-hqrm-r3gf (Step 89's
exception). CI: passed (run `40148477307`), pushed 2026-10-25 at the owner's word:
`6990396..a4fc2c5`.

**Deployed 2026-10-25, about 10:20–10:41 AEDT** (the owner's word: deploy all three): Funny One
and the landing page first, by `deploy/ship-funny-one.sh` and `deploy/ship-funny-family.sh` —
neither needs Docker — and every check through Caddy passed; the live JavaScript and stylesheet
carry the flag-list fix and the Korean rule. Funny Multi's `ship.sh` builds an image named after
the last commit, so it waited for Step 91 to be committed (`232a6fc`) before running: `/health`
`{"ok":true}`, the privacy page and `assetlinks.json` served by Caddy, the old `/funny37-game`
address still forwards, the country table reloaded (710,834 rows, 2.8 s), the visit counts kept
(every day since 2026-10-13), and the running image is `funny-multi:232a6fc` — the deployed code
matches the committed name.

**Owed:** none from this step — both faults are fixed, tested, deployed and checked live.
Unrelated and already open: a native reviewer for Korean, Swahili and Yoruba (B-3); Safari, still
unseen; Funny Multi's Play entry, which waits on Google's decision for Funny One.

---

## Step 92 (task B-25) — Funny Multi's Play entry, first part: the app created, App content and Store settings entered, its pictures retaken (2026-10-25)

Proposed by the agent at session start and brought forward: the RESUME note had Funny Multi's
entry wait for Google's decision on Funny One, and the owner's decision (1) enters everything now
and holds back only *Submit for review*. Taken on the owner's word ("all recommended / 3 - (b)
fact").

**Owner decisions** (in `store/funny-multi/answers.md`): (1) prepare and enter everything now,
*Submit for review* only once Google has decided on Funny One; (2) and (3) the AI label on the
icon (the monkey from SRC was drawn with AI — the owner's fact), on every feature graphic and on
the reveal and gallery screenshots; (4) No to blood; (5) the release as Funny One's — Production,
178 countries, full rollout, one release note in English (UK); (6) *Play automatic protection*
off (minSdk 21), not a rebuild at minSdk 24. Two more on the way: (a) Content rating's "users
interact" stays **Yes**, at the cost of USK 16 in Germany; (b) the English screenshots retaken
for a made-up signature in the cartoon.

**Shipped — the agent's:**

- *Pictures:* both games' store icons and feature graphics remade, and Funny Multi's phone
  screenshots retaken in all 12 languages, since Step 91 changed the client; `store-listings.mjs`
  passes for every listing. English was retaken twice more — once for a reveal caught mid-fade
  (below), once for the signature (decision (b)).
- *`scripts/store-screens.mjs`, two faults the retake found.* (1) The run crashed after 7 of the
  12 languages: three players asked the picture stand-in for the same uncached cartoon at once,
  and one read the cache file while another's download was still writing it. Now one download
  serves every request for a key, and the file is written aside and renamed into place. (2)
  English's reveal was caught mid-fade, pale and slightly shrunk: the Android project's update
  ran alongside and slowed the page past the fixed 1.5 s wait. The script now waits until the
  cartoon's opacity is 1 with no animation running, then 1 s more for the 0.9 s flourish.
- *Android project* regenerated for Funny Multi at version 1 (target SDK 36, minSdk 21, all 25
  language names) — gitignored, and `twa-manifest.json` unchanged. The owner's signed AAB (built
  12:37, 2,028,956 bytes) checked: version 1, signed with the upload key already in
  `assetlinks.json`, no permission but its own receiver permission — no AD_ID, no ad SDK.
- `store/funny-multi/answers.md`: the decisions, and what the console asked beyond the file
  ("Entered 2026-10-25").

**Entered by the owner in Play Console, Ops 1–10** (each in `answers.md`): the signed build;
Create app; the privacy policy; Sign-in details ("Three players" — restricted, as QR codes and
actions on other devices); Ads No; Content rating — every rating 3+ or all ages but **USK 16**
("Increased communication risks"), all with "Users interact"; Target audience 13–15, 16–17 and
18 and over; Data safety (collected, none shared: the name, ephemeral, for App functionality;
approximate location and app interactions, kept, for Analytics; encrypted in transit; no
accounts; deletion requests plain No); Advertising ID No; Government, Financial and Health none
— all ten App content declarations actioned; Store settings (Game › Word, the privacy address,
the website, no phone, External marketing on).

**Corrected on the way:** two wrong steers of the agent's, put right in the session and in
`answers.md` — the Advertising ID declaration waits under *App content → Need attention* before
any bundle, not after the upload; Store settings is under *Grow users → Store presence*, not the
tag icon (*Monetise with Play*). Two of the owner's first answers changed back to `answers.md`'s:
"users interact" No → Yes, and app interactions' "ephemeral" Yes → No.

**Not seen:** that Create app's *Turn off* for automatic protection was pressed — the release
shows the switch again (Owed (4)).

Gates: typecheck 0, lint 0, `format:check` clean; `npm test` outside the sandbox from
`C:/Mark/Dev/funnyone`: **1617 passed** (418, 387, 313, 173, 273 and 53 by workspace; the script
has no test of its own); `npm audit --omit=dev` 0; full `npm audit` only GHSA-rj75-hqrm-r3gf.
CI: passed (run `40180228481`), pushed 2026-10-25 at the owner's word: `c1d8bbc..f8cae9b`.

**Owed**, in order, one op per message: (1) ~~the owner keeps the new English screenshots — the
reveal's cartoon ends below the screen; the gallery's keeps an illegible white scribble, mostly
under the 37 badge (keep, recommended) — or asks for a retake~~ kept (owner, 2026-10-25); (2) Op 11, the main store listing
in English (UK): name, short and full description from `store/paste-sheet.html`, then the icon,
the feature graphic and screenshots 1–5, dragged back into order if Play moves them, no AI
labels yet; (3) the 21 translations from `store/funny-multi/translations.json`, one language
compared first; Russian's pictures by hand; (4) the release: Production, the AAB uploaded before
the first *Save*, automatic protection off, the release note, 178 countries, full rollout; (5)
the agent's: the ten other languages' pictures through `scripts/store-upload.mjs` — the service
account first gets *Edit and delete draft apps*, then a `--dry-run`, the run with
`--allow-review`, and the permission taken back; (6) the owner's: the AI labels on the Review
page — icon, every feature graphic, the reveal and gallery screenshots; (7) the agent's: Google's
app-signing SHA-256 into `deploy/origin-root/funny37/.well-known/assetlinks.json`,
`deploy/ship.sh` (Docker, so F:), the Digital Asset Links check; (8) *Submit for review* only
once Google has decided on Funny One; (9) after approval: installed from Play, full screen with
no URL bar, and its visits counted as "Android app" on `/stats/`.

## Step 93 (task B-25) — Funny Multi's Play entry, second part: 66 pictures, AI labels, Google's fingerprint (2026-10-26)

Picked up from Step 92's Owed, item (2) onward, in order. Owner decisions on the way: (a)
Russian's translation compared with the file before importing; (b) the agent drafts the release
note.

**Shipped — the owner's, one op per message:**

- *Default store listing:* English (United Kingdom), the texts, icon, feature graphic,
  screenshots 1–5, saved through *Next → Review → Save* with both AI radios still empty. **Found
  this session:** *Save as draft* leaves the listing in Draft and the release's preview then fails
  with "Add a full description to save", every text being in; saving through Review is what the
  console actually requires.
- *Translations:* *Import a file*, `translations.json`; Russian's *Review* matched the file word
  for word first (decision (a)); Play found all 21 languages.
- *The release:* Production → Create new release, bundle version 1 (1), API 21+, target SDK 36,
  1.08 MB, the agent's en-GB release note (decision (b)), all 178 countries. *Play automatic
  protection* was already off — the only active enhancement was "Releases are signed by Google
  Play". *Preview and confirm → Save* put it in Publishing overview, not sent.
- *Service account:* Funny Multi given *Edit and delete draft apps* beside store presence, taken
  back afterward — 4 permissions, as Funny One's.
- *The AI labels,* after the pictures (below): Default store listing → Edit → Next → Review →
  *Label AI-generated assets*. Play had ticked the icon and all 12 feature graphics itself; the
  owner ticked 24 screenshots, the gallery and the reveal of every language (the two with a Flux
  cartoon). *Label assets and submit* saved the 37 labels on its own — *Save* stayed grey — and
  sent nothing; reopening the dialog showed all 37 kept.

**Shipped — the agent's:**

- *`scripts/store-upload.mjs`:* Funny Multi's Russian added to the ten locales the API upload
  touches (Funny One's Russian, put in by hand and labelled, stays off the list).
- *The upload:* `--allow-review`, all 11 locales, 66 images (a feature graphic and 5 screenshots
  each), hashes matching, committed. **Fault found:** this commit sent the whole app for review —
  Publishing overview read "Changes in review" (Production 1 (1), 177 countries and the rest of
  the world, the 22 listings) — unlabelled and before Funny One's verdict. Unlike Funny One's
  upload in Step 90, which landed before any release was saved and so had nothing to send, this
  one landed after the release was saved, and Play's commit then sends everything waiting. The
  owner took it back with *Remove changes* in Publishing overview (decision), which returned the
  33 changes to "not yet submitted for review". The script's header comment and its closing
  message now say so, and point to *Remove changes*.
- *Google's fingerprint:* read through the Developer API rather than copied from the
  Console — `generatedApks` of version 1 names `certificateSha256Hash`; the same call for Funny
  One returns the fingerprint Step 90 took from its App signing page. Placed beside the upload
  key's in `deploy/origin-root/funny37/.well-known/assetlinks.json`, deployed with
  `bash deploy/ship.sh ubuntu@152.69.166.212` (the owner's, Docker and F: already up). The live
  file matches the repo byte for byte; Google's Digital Asset Links check answers `"linked": true`
  for both keys.
- `store/funny-multi/answers.md`, `store/README.md`: this session's findings, including the
  Save-path fault and the review fault above.

**D5 (Catalog Access)** surfaced mid-session: a banner on the release page about Play's catalogue
access for third-party app stores, on by default. Not yet decided; recommended: leave it on.

**Owed:** D5 (Catalog Access) — decide before *Submit*; *Submit for review*, once Google has
decided on Funny One; after approval, uninstall the hand-installed copy, install from Play, check
full screen with no URL bar, check "Android app" visits on `/stats/`.

**Verified:** typecheck, lint, `format:check` clean. `npm test` outside the sandbox: one
`disconnect.socket.test.ts` flake (known, Steps 27 etc.), the server workspace rerun alone clean,
313/313. `npm audit --omit=dev` 0; the full audit lists only GHSA-rj75-hqrm-r3gf (Step 67's
exception; `braces`'s is gone). CI: passed (run `40235472895`), pushed 2026-10-26 on the owner's
word.

---

## Step 94 (task B-26) — A new version no longer reloads a game in progress (2026-10-27)

Proposed by the agent at session start — the oldest fault on the "Still open" list the agent
could close alone, owed since Step 37 ("a mid-game reload on a *real* update still wipes a game
in progress, in both clients") — and taken on the owner's word ("I agree with the
recommendations, go"). Filed as **B-26**.

**The fault.** Both clients' `swReload.ts` reloaded the page the moment a new service worker took
over. Funny Multi's client keeps no room code or seat, so a reloaded player lands on Home with no
way back into the room — the server's 60 s grace window (Socket.IO connection-state recovery)
lives in page memory and does not survive a reload. Funny One's game lives only in the page, so a
reload wipes it. The likeliest moment is not a tab left open through a deploy — no navigation
happens, so the browser does not look for the new service worker — but a page opened just after
one: it already runs the new code (NetworkFirst), yet the new service worker finishes precaching
a minute later, takes over, and reloaded the page out of the game for nothing.

**Shipped:**

- `swReload.ts` (both clients): a new `setReloadSafe(safe)`. An update that takes over while a
  reload is not safe is held, and the page reloads as soon as it becomes safe. The first claim on
  a first visit still never reloads, and a page still reloads at most once.
- `App.tsx` (both clients) reports it from the state it already has: Funny Multi — safe on Home
  with the support sheet shut, held from the lobby to the end screen; Funny One — safe on Home
  only (no game), held from the first turn to the end screen.
- Tests: four new cases in each `swReload.test.ts` (held then reloaded once safe; a held update
  reloads only once; nothing to reload on becoming safe; the first claim is never held for
  later); the App suites mock `./swReload` and check the reported state — Funny Multi on Home,
  through every phase, back on Home after *Leave*, and with the support sheet open and shut;
  Funny One on Home, from the first turn, on the end screen and after *Change players*. With
  the hold taken out of `swReload.ts`, the held-update test fails.

**Decided** (the owner, 2026-10-27, all as recommended): (1) safe means Home only — the end
screen holds the finished stories and Funny Multi's cartoon, which a reload would lose; (2) unit
tests are the gate, no scripted two-version browser check; (3) deploy right after the push;
(4) file it as B-26. **The agent's, on the way:** Funny Multi also holds the reload while the
support sheet is open — a reload would shut it under someone copying a PayID.

**Seen on the way:** Funny Multi's client is served by the game server's own container
(`@fastify/static`), so `deploy/ship.sh` replacing the container ends every room in progress
anyway — this fix cannot help that. The rooms live in memory; keeping them across a deploy would
be a task of its own. Until then, deploy Funny Multi at a quiet hour. The full `npm audit` now
reports 0: GitHub revised GHSA-rj75-hqrm-r3gf on 2026-10-26 to count `postcss-selector-parser`
6.1.5 as fixed, and that is the version installed under Tailwind 3 — Step 67's exception is
retired with no lockfile change, and Tailwind 4 is no longer needed for it.

Gates: typecheck 0, lint 0, `format:check` clean; `npm test` outside the sandbox from
`C:/Mark/Dev/funnyone`: **1630 passed** (418, 395, 313, 178, 273 and 53 by workspace — 8 new in
Funny Multi's client, 5 in Funny One's); `npm audit --omit=dev` 0; full `npm audit` 0. Not seen in
a browser: a real update needs two versions live (decision 2); the next deploy after this one is
the first that exercises it.

CI: passed (run `40422235804`), pushed 2026-10-27 on the owner's word: `b2e27fb..a36fa9c`.

**Deployed 2026-10-27** (the owner's word: do the deploy): Funny One at 10:53 AEDT by
`deploy/ship-funny-one.sh` — every check through Caddy passed, and the live bundle
(`index-D4VtUSGE.js`) is the one just built. Funny Multi at 11:02 by `deploy/ship.sh`, after its
server's log showed no game connection in the past hour (4 plain HTTP requests); Docker's first
`docker info` hung for a minute, then the engine answered. `/health` `{"ok":true}`, the privacy
page, `assetlinks.json` and the old address's forwarding through Caddy; the running image is
`funny-multi:a36fa9c` and the live bundle (`index-BH_1w0Cx.js`) is the one inside it; the
country table reloaded (710,834 rows, 4.5 s); the visit counts kept (11 days, 2026-10-13 →
2026-10-25). A local `apps/funny-multi-client/dist` is a stale build — `ship.sh` builds inside
Docker, so compare the live bundle with the image's, not with `dist`.

**Owed:** none from this step — fixed, tested, pushed, deployed, checked live. Filed on the way,
at the owner's request: **B-27**, keeping Funny Multi's rooms alive across a deploy (options in
`steering/tasks.md`), not scheduled.

---

~~RESUME HERE (2026-10-13, after Step 71)~~ — carried into this note.

~~RESUME HERE (2026-10-14, after Step 72)~~ — carried into this note.

~~RESUME HERE (2026-10-15, after Step 72)~~ — carried into this note.

~~RESUME HERE (2026-10-16, after Step 73)~~ — carried into this note.

~~RESUME HERE (2026-10-16, after Step 74)~~ — carried into this note.

~~RESUME HERE (2026-10-16, after Step 74, pushed and deployed)~~ — carried into this note.

~~RESUME HERE (2026-10-17, after Step 75)~~ — carried into this note.

~~RESUME HERE (2026-10-17, after Step 76)~~ — carried into this note.

~~RESUME HERE (2026-10-17, after Step 77)~~ — carried into this note.

~~RESUME HERE (2026-10-17, after Step 77, pushed and deployed)~~ — carried into this note.

~~RESUME HERE (2026-10-17, after Step 78)~~ — carried into this note.

~~RESUME HERE (2026-10-17, after Step 78, pushed and deployed)~~ — carried into this note.

~~RESUME HERE (2026-10-18, after Step 79)~~ — carried into this note.

~~RESUME HERE (2026-10-18, after Step 79, pushed and deployed)~~ — carried into this note.

~~RESUME HERE (2026-10-18, after Step 80)~~ — carried into this note.

~~RESUME HERE (2026-10-18, after Step 81)~~ — carried into this note.

~~RESUME HERE (2026-10-18, after Step 82)~~ — carried into this note.

~~RESUME HERE (2026-10-18, after Step 83)~~ — carried into this note.

~~RESUME HERE (2026-10-18, after Step 83, pushed and deployed)~~ — carried into this note.

~~RESUME HERE (2026-10-19, after Step 84, pushed and live)~~ — carried into this note.

~~RESUME HERE (2026-10-19, after Step 85, pushed)~~ — carried into this note.

~~RESUME HERE (2026-10-19, after Step 86)~~ — carried into this note.

~~RESUME HERE (2026-10-19, after Step 86, public)~~ — carried into this note.

~~RESUME HERE (2026-10-19, after Steps 85–86 closed)~~ — carried into this note.

~~RESUME HERE (2026-10-19, after Step 87)~~ — carried into this note.

~~RESUME HERE (2026-10-20, after Step 87, pushed)~~ — carried into this note.

~~RESUME HERE (2026-10-20, after Step 87, pushed and live)~~ — carried into this note.

~~RESUME HERE (2026-10-20, after Step 87, live, A3 passed)~~ — carried into this note.

~~RESUME HERE (2026-10-20, after Step 88)~~ — carried into this note.

~~RESUME HERE (2026-10-20, after Step 88, pushed)~~ — carried into this note.

~~RESUME HERE (2026-10-20, after Step 88, pushed, Funny One live)~~ — carried into this note.

~~RESUME HERE (2026-10-20, after Step 88, pushed, both games live)~~ — carried into this note.

~~RESUME HERE (2026-10-25, after Steps 89–90, pushed)~~ — carried into this note.

~~RESUME HERE (2026-10-25, after Step 91)~~ — carried into this note.

~~RESUME HERE (2026-10-25, after Step 92)~~ — carried into this note.

~~RESUME HERE (2026-10-26, after Step 93)~~ — carried into this note.

~~RESUME HERE (2026-10-27, after Step 94)~~ — carried into this note.

~~RESUME HERE (2026-10-27, after Step 94, pushed and deployed)~~ — carried into Step 95's note
below.

~~RESUME HERE (2026-10-29, after Step 95, not yet pushed)~~ — carried into Step 96's note below.


---

## Step 95 (task B-11) — The open-source card: the family photo, and a second repository (2026-10-29)

Owner request: add `local_docs/family_sil.jpg` to the landing page's "Free and open source" card,
and link `https://github.com/oursharedcode/funny-stories` beside the existing `funny-one` link.
Five design variants were mocked up against the site's real styles and screenshotted at computer
and phone width; the owner picked **Variant 5** — the family in an amber sun beside the card, the
two repositories as tiles.

**Shipped:**

- `public/media/family.webp` (39 KB): `family_sil.jpg`'s white background dropped to transparency,
  cropped to the figures and resized to 480 px wide, so the thin interior lines read against
  whatever sits behind them.
- `source()` in `render/page.ts` now renders the family inside an amber circle (`.family`,
  `landing.css`) beside the card, and `GITHUB_REPOS`/`githubUrl()` (`links.ts`) replace the single
  `GITHUB_URL` constant — one tile per repository (`render/art.ts`'s new `GITHUB_ICON`), each
  showing `oursharedcode/<repo>` and carrying the existing `data-track="gh"`, so both count as the
  one click target Funny Multi's analytics already expects (`page.test.ts` updated to expect both
  hrefs and both accessible labels). No string changed; a screen reader still hears each
  language's "Source on GitHub" (`ghTitle`'s translation) before the repository name.
- Checked live-built (`vite preview` on its own port, 5187) in English at computer and phone
  width, in Hebrew (right-to-left tile order) and in Tamil (longest text) at tablet width — the
  family, the card and both tiles hold their layout in all four.

**Seen on the way, not part of this task:** `npm audit` surfaces a new low-severity advisory,
unrelated to this change — **GHSA-gcqx-w48m-w2h4**, `deepmerge` prototype poisoning, pulled in by
`funny-multi-client`'s `vite-plugin-pwa` → `workbox-build` → `@rollup/plugin-node-resolve`.
`npm audit --omit=dev` is 0 (dev-only, never reaches production); the only fix npm offers is
`npm audit fix --force`, which downgrades `vite-plugin-pwa` to 0.2.1 (breaking). The owner chose
to accept it by ID, Step 53's pattern — no lockfile change, so it rides in this step rather than
a commit of its own. Gate rule until a non-breaking fix ships: full `npm audit` lists only
GHSA-gcqx-w48m-w2h4; re-check `npm view deepmerge versions` and `npm view vite-plugin-pwa
versions` each session and drop the exception once one exists.

Gates: typecheck 0, lint 0, `format:check` clean; `npm test` outside the sandbox from
`C:/Mark/Dev/funnyone`: **1630 passed** (418, 395, 313, 178, 273 and 53 by workspace — the
landing page's count unchanged at 418, its content changed, not its test count); `npm audit
--omit=dev` 0; full `npm audit` lists only GHSA-gcqx-w48m-w2h4 (accepted above).

**Owed:** none — shipped, tested, not yet pushed or deployed.

---

## Step 96 (task B-28) — Funny Multi's downloaded picture and video: the QR now leads to the landing page (2026-10-29)

Owner request: the QR code on a downloaded story picture and on the 5 s share video, until now
the upstream repository's address (`SOURCE_URL`, also still used by the in-game "Source on GitHub"
footer link, unchanged — that one meets the AGPL's source-offer duty, which an exported file isn't
subject to), now leads to the Funny Family landing page instead.

**Shipped:**

- New `landingUrl.ts` (`LANDING_URL`, `LANDING_URL_TEXT`); `downloadStory.ts`, `videoFooter.ts`
  and `recordWobble.ts` read it in place of `sourceUrl.ts`.
- The bold label beside the QR, "Source on GitHub" (`footer.source`), would have named the wrong
  thing pointed at the landing page, so a new `footer.family` string takes its place — copied from
  the landing page's own existing `brand` name in all 23 languages (`apps/funny-family-site/src/strings.ts`),
  so no new translation is owed.
- Two new tests (`downloadStory.test.ts`, `recordWobble.test.ts`) assert the QR's literal payload
  — nothing checked that before.
- Checked by rendering the real exports in headless Chromium (not just reading the code) and
  decoding each QR with `jsQR`: the picture in English, Russian and Hebrew, and the video — all
  four decode to `https://www.funny-family.oursharedcode.com/`; the Hebrew and Russian footers
  were also read by eye.

**Seen on the way, not fixed:** `funny-one`'s GitHub repository has no description (About box),
unlike `funny-stories`, which does — left for the owner's wording and go-ahead (public-facing).

Gates: typecheck 0, lint 0, `format:check` clean; `npm test` outside the sandbox from
`C:/Mark/Dev/funnyone`: **1632 passed** (418, 397, 313, 178, 273 and 53 by workspace — one
`funny-multi-server` run showed a lone `index.test.ts` failure, re-run alone 3/3 clean, the known
timing flake); `npm audit --omit=dev` 0; full `npm audit` lists only GHSA-gcqx-w48m-w2h4
(Step 95's accepted exception — re-checked this session, still no non-breaking fix upstream).

**Owed:** push, deploy, then one more live check — download a picture from Funny Multi and scan
the code with a phone.

---

## Step 97 (task B-28) — Funny Multi's QR change pushed and deployed; funny-one gets a GitHub description (2026-10-29)

**Shipped:**

- Pushed `0dc503f..114012b` (Step 96's commit); CI passed (run `40865403226`).
- Deployed Funny Multi, 22:27 AEDT, by `deploy/ship.sh` — the server's log showed no game
  connection in the hour before (only page loads and `robots.txt`), so no live room was ended.
  Every check the script runs passed: `/health` `{"ok":true}`, the privacy page, `assetlinks.json`
  and the old `/funny37-game` address's forwarding through Caddy. Running image
  `funny-multi:114012b`/`:latest`; the live bundle (`index-zVXzSouG.js`) is the one inside it.
- `funny-one`'s GitHub About box, empty since the repository existed, now carries a one-line
  description and a website link to the landing page (`gh repo edit oursharedcode/funny-one`,
  owner's wording): "Two free party story games — Funny Multi (3–7 phones) and Funny One (one
  phone, passed round) — in 23 languages, each story drawn as a cartoon. AGPL-3.0." /
  `https://www.funny-family.oursharedcode.com/`.

No code changed this step — a push, a deploy and a GitHub repository setting — so the six gates
don't re-apply; Step 96's run still stands.

**Owed:** one live check, the owner's: download a picture from Funny Multi and scan the printed
code with a phone.

---

## Step 98 (task B-11) — The open-source card's two tiles get an external-link arrow (2026-10-29)

Owner request: beside each repository name on the "Free and open source" card (Step 95's two
tiles), a hopping external-link arrow where the owner's mockup marked it with a red "P" — each
tile's whole area stays the one link to its repository, so the arrow sits inside the existing
`<a>`, not as a link of its own.

**Shipped:**

- `render/art.ts`'s new `EXTERNAL_ICON` (an arrow out of a box, matching the owner's reference
  picture); `source()` in `render/page.ts` places it at the end of each `.repo` tile, after the
  name.
- `landing.css`: the icon sits flush to the tile's trailing edge (so it flips sides with the
  tile under RTL) and hops up and out on a 2.6 s loop, the second tile's hop a beat after the
  first's; both stop under `prefers-reduced-motion: reduce`, joining the card's existing list of
  animations that do.
- Checked live-built (`vite preview` on its own port, 5187): screenshots of the card in English
  and in Hebrew (the arrow correctly moves to the tile's left edge) and of both tiles at phone
  width.

Gates: typecheck 0, lint 0, `format:check` clean; `npm test` outside the sandbox from
`C:/Mark/Dev/funnyone`: **1632 passed** (418, 397, 313, 178, 273 and 53 by workspace — the
landing page's count unchanged at 418, its content changed, not its test count); `npm audit
--omit=dev` 0; full `npm audit` lists only Step 95's accepted GHSA-gcqx-w48m-w2h4 (re-checked
this session — still no non-breaking fix upstream).

**Owed:** push, deploy. B-11's other owed items are unchanged (the page's strings in 13
languages are machine drafts; design B's loop unseen on a real iPhone).

---

## Step 99 (task B-29) — The Christmas 2026 edition filed; two audit advisories accepted (2026-11-01)

Owner request, after the morning's plan: find the documentation's seasonal — Christmas —
monetisation option and lay it out; then "Christmas 2026: suggest seven payment strategies", on
the owner's own example (a `v=chr26` landing variant with two big jumping-letter buttons, five
free rounds, the device registered — IP, phone model, browsers, screen size — then paid rounds
only, 49¢ for 5 or A$2.60 for 26, a token by email, every payment and played round stored to
refuse refunds), with the best sales-funnel practice and the least refund and chargeback risk;
then the language scope widened to every Christmas-celebrating locale, India included; then the
decisions below; then "all recommended" — file the task now, ahead of B-27, and settle the audit
gate.

**Where the documentation stood:** D-6 — a fully commercial product, no card merchant of record
beyond the Ko-fi and Buy Me a Coffee links, gifts over PayID, Sponsors and Lightning, ads on
«Чепуха 37» only and later; B-10's backlog line "seasonal packs", as free content; D-7 — the
library pre-generated, generation off; Play's chargeback shift of 2026-08-03; B-25 — Funny Multi
keeps nothing on the device; B-1c — the store shell hides Support. No seasonal design existed
beyond the line.

**The rules first** — they cut refunds and chargebacks whatever the strategy, and the owner's
example broke three: the paywall after the value moment (the first Christmas cartoon free and
finished, the prompt on the host's screen between games, never mid-story); no card in the trial;
sell what cannot run out — counters and clocks are what refund requests are made of; the
chargeback-free rails first (PayID and Lightning have no dispute mechanism; card rails last, and
there refund on request — a refund costs A$2.60, a lost dispute A$2.60 plus about A$20–25);
instant, visible delivery (the code on the page the moment payment lands; the server sends no
email today); evidence, not fingerprints (phone model, browser list and screen size weigh
nothing in a dispute, break B-25's promise, the Play Data Safety form and GDPR for 178
countries, and shared home Wi-Fi makes IP checks lock out the wrong families — while a free round
costs nothing to serve); the refund policy before paying, in consumer-law-safe wording (a flat
"no refunds" is unlawful in Australia); and a payment that names itself, `FUNNY XMAS26 <code>`.

**The seven strategies**, each with its chargeback risk / refund claims / owner effort per sale
/ host friction / build:

1. The owner's example tightened — round packs over PayID and Lightning, the code issued before
   payment as the PayID reference, rounds counted per room, not per device: none / counter
   disputes / a manual match per PayID sale / medium / a counter and state. Its anchor was
   broken (9.8¢ against 10¢ a story).
2. **A "Christmas 2026 edition" — one price, A$2.60, unlimited rooms, never expires; the free
   trial a slice (a quarter of the words and pictures, forever), not a count; a signed code
   verified with a secret and no database, carried in a bookmarkable create-room link:** none /
   "didn't work" only / manual for PayID, automatic for the rest / low / a stateless code.
   **Chosen.**
3. Gift-first — the pack as the thank-you for any gift of A$2.60 or more, inside D-6(c): none /
   none / manual / low / the smallest build; weaker copy, since one cannot say "buy". **Its
   posture is kept for abroad.**
4. Pay per room over Lightning only — about 900 sats unlock this room, no code, no email: none /
   none / none / high (crypto) / an invoice service with a webhook. **Kept as a rail.**
5. Codes sold by a platform that delivers them — a Ko-fi Shop product, or a GitHub Sponsors tier
   with the code in its welcome message, both with webhooks: Ko-fi has chargebacks, Sponsors
   needs a GitHub account; minimums rule out 49¢. **The Sponsors half is kept, for abroad.**
6. Play Billing in the Android app — the best Android conversion, but since 2026-08-03 Google
   passes chargebacks to the developer (the price less its 15% cut, plus US$15–25), a Bubblewrap
   rebuild and a Play review. **Rejected for now.**
7. A sponsor buys the codes — a venue buys 50 for A$50 by ABN invoice, the landing variant
   carries its name: a business contract, no consumer refunds, the selling in person. **Kept in
   reserve.**

**Decisions (the owner's, 2026-11-01):** strategy 2, with 4 as a rail and 7 in reserve; the
edition never expires; day-one rails PayID in Australia (the owner's manual match per sale),
Lightning anywhere, and abroad a GitHub Sponsors one-time tier — the pack a thank-you for a
sponsorship, not a sale, GitHub the merchant of record, so EU/UK VAT and India's OIDAR GST (due
from the first sale for a foreign seller) are GitHub's; Ko-fi stays a gift link and issues no
code; 20 languages — the 13 certain (en, de, fr, it, es-es, es-419, pt-br, uk, ko, yue, id, sw,
yo), six worth the machine draft (ja, zh, hi, ta, te, bn), Russian by the owner, no Arabic (he
and fa out with it — Hanukkah, 4–12 December, and Yalda are a winter edition of their own, if
ever); the Russian name «Новый год 2027», covering католическое Рождество 25 декабря 2026, Новый
год and православное Рождество 7 января 2027; the word lists local glosses, not translations
(Reyes, Befana, Святий Миколай and never Дід Мороз); "record all client actions to defend the
developer's stand" became a receipt log of **paid rooms only, no fingerprints** — the code's
issue, the policy version shown, every room and game played with it, IP country and browser
family only, kept 18 months, one privacy paragraph in 23 languages — since logging every free
player would break B-25's promise and the Data Safety form and buys no evidence; and B-29 filed
now, ahead of B-27 (Christmas is dated, B-27 is not).

**Written:** `steering/tasks.md` — the B-29 block (product, languages, funnel, code, rails and
posture, refunds, receipt log, content, rejected on the way, owed before building) and a pointer
in B-10; `steering/requirements.md` — D-6(e) amended with the edition, its rails and its
posture, so (a) and (c) still hold and no tax registration abroad is triggered. Nothing is
built: the content is the long pole (20 word lists; one 625-picture batch, five options per
visual slot, which needs the paid Workers AI plan back for a day), and the funnel is dated —
Advent Sunday, 29 November, to 7 January.

**The audit gate, the morning's finding:** `npm audit` listed 24 entries (2 low, 22 moderate),
3 in production, all from three advisories. On the owner's word `npm audit fix` without
`--force` ran first: it bumped `@fastify/send` 4.1.1→4.2.0, `@fastify/static` 10.1.3→10.1.8 and
`content-disposition` 2.0.1→3.0.0 and fixed nothing — still 24 — so the bumps were reverted and
the lockfile is unchanged, no step. (Found on the way: `npm install` here — npm 10.9.3 on Node
22.19.0 — strips the `libc` lines a newer npm wrote into the lockfile for six optional platform
packages; harmless churn, reverted too, and worth recognising in a diff.) What remained was
shown to the owner, each with its reason, and **accepted by ID on the owner's word
(2026-11-01):**

- **GHSA-g3hv-75wg-m249** — `minimatch` < 11.0.1, moderate: denial of service by globparts
  amplification of a crafted pattern. In production the only pattern is `**/**`, hard-coded in
  `@fastify/static`, run once at start-up over the built client folder (`index.ts:244`); a
  player never supplies a pattern.
- **GHSA-3g3m-2fjr-6pw4** — `glob` ≥ 9.0.0 ≤ 14.0.1, moderate: a cancelled walk kept reading
  directories after its `AbortSignal` fired. No caller here passes a signal.

Both sit under `@fastify/static@10.1.3 → glob@13 → minimatch@10`. The latest `@fastify/static`,
10.1.8, and its main branch still pin `glob ^13.0.0` (whose `minimatch` is `^10.2.2`); `glob`
14.0.3 and `minimatch` 11.0.3 exist, and only an npm `overrides` entry would force them in — a
`package.json` change, a step of its own with a production-mode local start, since the tests
never mount the static plugin — declined for now, the option if upstream stays silent. npm's own
offer is a downgrade to `@fastify/static` 6.12.0 (Fastify 4's) — rejected. Upstream's PR #571
(use Node's own `fs.glob`) has been open since 2026-08-06. The same two advisories reach the
dev-only chains — `eslint` 8.57.1, `@typescript-eslint` 7.18.0, `vite-plugin-pwa` 1.3.0 →
`workbox-build` → `glob`, and `ejs` → `jake` → `filelist` — with no in-range fix either (npm
offers semver-major downgrades or nothing); accepted under the same two IDs. Step 95's
GHSA-gcqx-w48m-w2h4 (`deepmerge`) stands.

**Bookkeeping corrected:** Step 98 is pushed (`3bc8cbe..dffa428`, CI run `40874552465`) and
live — checked 2026-11-01 (`ext-mark` twice in the live page, `.ext-mark` and `repo-hop` in its
CSS) — where its RESUME note and B-11's block still said "not yet pushed or deployed"; and the
"still open" list's `funny-one` description line, done in Step 97.

Gates: typecheck 0, lint 0, `format:check` clean; `npm test` outside the sandbox from
`C:/Mark/Dev/funnyone`: 1631 of 1632 on the first run (418, 397, 312 of 313, 178, 273 and 53
by workspace) — the one failure `disconnect.socket.test.ts`'s grace-window timing, with the
agent's transcript scan running alongside; re-run in isolation **13 of 13 passed**, so **1632
passed** in all; `npm audit --omit=dev` 3 and the full `npm audit` 24, every entry under the
three accepted IDs above (`npm audit fix` without `--force` taken first: nothing fixed,
reverted); CI after the push.

**Owed:** push on the owner's word (no deploy — nothing shipped). B-29's own owed list is in its
block: the Sponsors tier and webhook, the Lightning service, the Workers AI day, the owner's
en/ru word lists; the PayID match stays the owner's op, one per sale.

---

## Step 100 (task B-29) — Step 99 pushed; CI green (2026-11-01)

**Shipped:**

- Pushed `dffa428..9d8d74c` (Step 99's commit) on the owner's word; CI passed (run
  `41279053938`: typecheck, lint, test). Nothing to deploy — Step 99 changed `steering/` and
  this log only.

No code changed this step — a push and this record — so the six gates don't re-apply; Step 99's
run stands. The end-of-session check closed no task: B-29 stays open and unticked, filed and not
built; B-28 still waits on the owner's QR scan.

**Owed:** push this commit on the owner's word. Everything else is B-29's own list and the
owner's items in the note below.

---

## Step 101 (task B-29) — The funnel, the free/paid split and the code's mechanics settled (2026-11-05)

**Shipped:**

- `steering/tasks.md`: a *Decisions 2026-11-05* block under B-29, from the options compared
  with the owner across this session (2026-11-01 to 11-05); B-29's "a quarter" line is marked
  superseded. Text only, nothing built.
  - **Free and paid.** A free room keeps today's words and pictures for who, with whom, where
    and what they did, and gets Christmas words for when, why and the ending (a text card).
    **One golden story per free game**, picked at random and revealed last, is Christmas end to
    end. A paid room is Christmas throughout. A strict quarter was dropped: 2 of 5 options per
    picture slot leaves 16 pictures, and a 7-player free room would repeat one ≈ 85% of the
    time.
  - **Pictures: 650.** 625 scenes (5⁴) plus 25 **aftermath** endings (where × ending, no
    characters — the model draws each picture from its prompt alone, so a second picture of
    the same pirate never matches). Chosen from five ways compared: costumes, best of three,
    aftermath, two panels in one picture (5⁵ = 3,125), one picture moved. Costumes go on the
    scenes anyway. WebP, not GIF; "when" and "why" never drawn (DD-3). ≈ 13 days of the free
    allowance (≈ 52 a day at Step 68's ≈ 190 neurons a picture).
  - **Video:** made on the phone as today (`recordWobble.ts`), scene then ending, with a short
    sound file (sleigh bells) to the speaker and into the recording — today's video has no
    sound track.
  - **Funnel:** four of ten improvements — #1 the golden story, #4 unlock the room you're in
    (any player's payment, the code then theirs), #5 PayID unlocks at once and switches itself
    off after 48 h unless marked received, #10 seven funnel steps on `/stats/` instead of
    three. #3 (a before/after pay card) is next in line; #2 (locked options in the picker) is
    rejected as mid-story.
  - **Screens and downloads:** the lobby line and the end-of-game button for every player (the
    button web only); the golden story's downloads carry the unlock line and a short payment
    address replacing the landing link; paid downloads carry "Your Christmas 2026 stories";
    **no download ever carries the code**; the Android app shows no price, button or address.
  - **The code:** no IP or device check; the website remembers it on the phone (web only —
    a privacy-policy sentence more); a manual blocklist for four named cases; every rail leaves
    the code where the buyer keeps it (the PayID reference, the Lightning invoice description,
    GitHub's welcome email); support rule — when in doubt, issue a new code.

**Bookkeeping corrected:** Step 100 is pushed (`9d8d74c..4fac764`, 2026-11-01 20:57) and CI
passed (run `41295311219`) — its RESUME note, written before the push, said otherwise.
`npm audit` re-checked 2026-11-03: production 3 entries and the full audit 24, all under the
three accepted IDs, still no in-range fix.

No code changed — `steering/` and this log only — so the six gates don't apply; Step 99's run
stands. B-29 stays open and unticked: decided further, not built.

**Owed:** push this commit on the owner's word (no deploy). Found on the way, to check on the
owner's phone before the code's link is built: whether a game link tapped in WhatsApp opens in
Funny Multi's installed app (which shows only the free slice) rather than in Chrome — if so, the
Christmas link takes an address the app does not claim. And one real PayID transfer from one or
two Australian banks to learn the longest reference they accept (18 characters reported,
unconfirmed; `FUNNY XMAS26 K7QM-3FPA` is 22).

---

## Step 102 — Audit: `@fastify/static` 10.1.3 → 10.1.10 in range clears production, lockfile only (2026-11-05)

`/endsession`'s `npm audit` found Step 99's two production exceptions fixable in range:
`@fastify/static` 10.1.10 takes `glob` 14, where Step 99's 10.1.8 still pinned `glob` 13. An
exception stands only while no in-range fix exists, so the gate failed. The owner chose "bump
first": `npm audit fix` without `--force` as a lockfile step of its own, committed ahead of
Step 103, with the gates and one production-mode local start, since the tests never mount the static
plugin.

**Shipped:** `package-lock.json` only; no `package.json` changed. `@fastify/static`
10.1.3 → 10.1.10, and under it `glob` 13.0.6 → 14.0.3, `minimatch` 10.2.6 → 11.0.4, `path-scurry`
3.0.0 and `@isaacs/nonrecursive-glob-match` 1.0.3 (new); `@fastify/send` 4.1.1 → 4.2.1;
`content-disposition` 2.0.1 → 3.0.0. The top-level `path-scurry` 2.0.2 is dev-only now. npm's `libc`
churn (six hunks) reverted, as in Step 99.

**Verified:** `npm audit --omit=dev` reports 0: GHSA-3g3m-2fjr-6pw4 (`glob`) and GHSA-g3hv-75wg-m249
(`minimatch`) are out of production. The full `npm audit` lists 11 entries (2 low, 9 moderate; 12
before the bump), all under the three accepted IDs and all in dev chains: GHSA-gcqx-w48m-w2h4
(`deepmerge`, via `@rollup/plugin-node-resolve` and `workbox-build` under `vite-plugin-pwa`);
GHSA-3g3m-2fjr-6pw4 (`workbox-build`'s own `glob`); GHSA-g3hv-75wg-m249 (`minimatch`:
`workbox-build`'s copy, and the top-level one under `@typescript-eslint/typescript-estree`). npm
offers each fix only with `--force`, as a downgrade (`vite-plugin-pwa` 1.3.0 → 1.1.0,
`@typescript-eslint/parser` 7.18.0 → 6.15.0), so all three stay accepted.

**Node 20, found on the way:** `content-disposition` 3.0.0 is an ES module only and declares Node 22
or later, while CI (`node-version: 20`), the `Dockerfile` (`node:20-alpine`) and the root `engines`
(`>=20`) are on Node 20, out of support since 2026-04-30. `@fastify/static` loads it with
`require()`, which Node 20 allows from 20.19 (`require(esm)`, on by default), and npm only warns on
an `engines` mismatch (there is no `.npmrc`, so no `engine-strict`), so the image's `npm ci` should
pass, though no image was built in this step. Checked with this PC's Node 20.20.1 (nvm's copy, run
by its path; the default stays 22.19.0): the module loads with no warning, and the start below ran
on it. `deploy/ship.sh` builds from the `node:20-alpine` cached on this PC without pulling, so
before the next deploy, `docker run --rm node:20-alpine node -v` must show 20.19 or later.

**The production-mode start:** `npm run build`, then `apps/funny-multi-server/dist/index.js` under
Node 20.20.1 on port 3000 with `NODE_ENV=production`; a preload stubbed `process.loadEnvFile`, so
the repo `.env` never loaded, and the Worker was a dummy address. `/`, `/?room=ABCDEF` and an
unknown deep path each returned `dist/index.html` byte for byte; a JS and a CSS asset (byte for
byte), `sw.js` and `manifest.webmanifest` came back 200 with their types; the Socket.IO polling
handshake answered; nothing at warning level or above in the log; port 3000 free again afterwards.

Gates: one run for Steps 102 and 103 together, on the tree that holds both — this commit's tree
differs from it only by Step 103's files, none of which reaches `@fastify/static`, and stashing them
under `core.autocrlf` would have rewritten LF files: typecheck 0, lint 0, `format:check` clean;
`npm test` outside the sandbox from `C:/Mark/Dev/funnyone`: **1674 passed** (418, 397, 329, 178, 299
and 53 by workspace); `npm audit --omit=dev` 0 and the full `npm audit` 11, as above; CI after the
push, which runs on the last commit only.

**Owed:** the fix reaches production with the next deploy, after the `node -v` check above — not
urgent, since Step 99 showed the path unreachable from player input. The move of CI, the image and
`engines` to Node 22 is a step of its own: filed as **B-30** on the owner's word (2026-11-06), not
scheduled.

---

## Step 103 (task B-29) — The Christmas pack's data model: 35 ids frozen, en and ru drafted (2026-11-05)

Owner request: the morning's plan for B-29's first build step, then "1 (a); 2, 3, 4: all
recommended; go" — the four decisions below — and, once the drafts existed, three Russian texts
replaced with the owner's own (below).

**Decided** (owner, on this step's plan; filed under B-29 as *Decisions 2026-11-05, second set*):
**D1** — the agent drafts the en and ru word lists and the owner edits them, replacing "en and ru by
the owner"; **D2** — the ids and English fragments first, frozen before any text: an id is the wire
format (DD-1) and a fragment part of every picture's cache key (DD-4), while the texts stay free to
edit; **D3** — Step 104's test pictures through `wrangler dev --remote` on the owner's Cloudflare
account: real Flux Schnell output, nothing deployed, production's `[ai]` binding stays off (Play's
AI-content policy, B-1e); **D4** — the PayID reference is the bare code, `XMAS26-K7QM-3FPA`: 16
characters, inside the reported 18-character limit, so Step 101's owed test transfer is not needed.

**Shipped:**

- `packages/shared/src/packs/` (new; DD-16, design §4.4): `schema.ts` — `PackOption` (an
  `AnswerOption` plus slot 6's `aftermathEn`), `PackConfig`, `StoryContent` (`base`, `slice`,
  `full`), 5 options per slot, `AFTERMATH_SLOTS` (2 and 6); `index.ts` — the `PACKS` registry and
  `optionsFor(slot, content)`, what the game wiring will check a pick against where it checks
  `POOLS[slot]` today. chr26 is offered in B-29's 20 languages (all but ar, he and fa); its slice is
  the three prose slots, so a free room's ordinary story keeps a picture the library already holds.
- `chr26/options.ts`: the 35 ids, frozen — 20 picture options, every character in a costume (one
  colour, one prop, one shape); 5 "when" and 5 "why", never drawn; 5 endings, each with an aftermath
  fragment (the place afterwards, nobody in it). No Christmas tree in any place: an ending knocks
  one over.
- `chr26/text/en.ts` and `ru.ts`: local glosses for the owner's edit (D1) — Santa and his nice list
  in English; Дед Мороз, tangerines and the morning after in Russian.
- `packages/shared/src/prompt.ts`: `buildPrompt` takes each picture slot's fragment from the base
  pools or the pack's and refuses a story that mixes the two; `buildAftermathPrompt` draws the place
  and the ending on a skeleton of its own, with the style suffix minus its four character anchors.
  The server's `prompt.ts` re-exports both.
- Tests: `packs.test.ts` (26) — the registry, the slot namespaces, ids apart from every base id, a
  fragment on every drawn option and on nothing else, leads and companions apart by head noun, each
  draft complete, unique and within 70 characters, and the Russian template's rules («с» or «со»
  before a companion, no comma in slots 0–4); `prompt.test.ts` +16 — 625 unique pack scenes, none a
  base one, inside the cap; a slice's picture equals the base one; mixed sources refused; 25 unique
  aftermaths, the batch 650.
- `steering/`: design §4.4 *Packs*, a pointer from §7.1 and the DD-16 row; FM-PACK-1..5 and their
  traceability row; under B-29, the decisions above, D4's settled note, D5 and a progress note;
  B-29a filed.

**The owner's edit, the same day:** «с подарком на ножках» → «со спящей Снегурочкой»,
«на солнечном пляже» → «на киностудии, где снимают новогоднее кино», «жарили шашлыки на дымящемся
мангале» → «смотрели новогодний фильм по покрытому паутиной телевизору». All three are drawn, and
one picture serves every language, so each became a new concept everywhere — a new id, fragment and
English text: a sleeping Snow Maiden (in sky blue, with a long braid); a film studio shooting a
Christmas movie; watching a Christmas movie on a TV covered in cobwebs. The studio's Russian reads
«на киностудии во время съёмок новогоднего кино»: the template joins slots 0–4 with spaces, so a
«…, где …» clause could not be closed. The beach and the barbecue were B-29's Southern-Hemisphere
options, for Australia and Brazil. **Decided** the same evening (owner; D5 under B-29): they go to
an edition of their own, filed as **B-29a**, not scheduled; and the Russian edition is the New Year
one, «Новый год 2027», as B-29's *Product* has it. The owner then asked how hard three Russian
editions would be — Catholic Christmas with Санта-Клаус, Orthodox Christmas, New Year — answered in
the session; nothing filed until the owner decides.

**Sizes:** worst-case scene prompt 481 of 500 — 19 of headroom, the base pools' figure, pinned in
`prompt.test.ts`; worst-case aftermath 263.

**On the way:** Step 101 is pushed (`4fac764..76ad155`, 2026-11-05 21:05) and CI passed (run
`42007780466`). The morning's plan misread B-29 as ruling out Дед Мороз; it rules out Дід Мороз for
Ukraine (Святий Миколай there) and names Дед Мороз for Russian, as the ru draft has it. **Open**
(design §4.4, for the step that brings packs into rooms): what a player sees whose language the pack
lacks, in a room that mixes languages (DD-13).

Gates (one run for Steps 102 and 103, see Step 102): typecheck 0, lint 0, `format:check` clean;
`npm test` outside the sandbox from `C:/Mark/Dev/funnyone`: **1674 passed** (418, 397, 329, 178, 299
and 53 by workspace — the server's 16 and shared's 26 new tests on Step 99's 1632);
`npm audit --omit=dev` 0 and the full `npm audit` 11, every entry under the three accepted IDs; CI
after the push.

B-29 stays open and unticked: its data model is built, nothing reaches a room yet.

**Owed:** the owner's edit of the drafts; Step 104, the ≈ 1-cent test (D3); push Steps 102–103 on
the owner's word (no deploy for this step).

---

## Step 104 — Steps 102–103 pushed; CI green (2026-11-06)

**Shipped:**

- Pushed `76ad155..eaf15c1` (Steps 102 and 103's commits) on the owner's word; CI passed (run
  `42040703288`: typecheck, lint, test). Nothing to deploy — Step 102's fix reaches production only
  with the next deploy, after the `node -v` check in its entry (not urgent); Step 103 built nothing
  a room uses yet.

No code changed this step — a push and this record — so the six gates don't re-apply; Step 103's run
stands (one run for Steps 102 and 103 together: 1674 tests, `npm audit --omit=dev` 0, the full audit
11, all three accepted IDs). The end-of-session check closed no task: B-29 stays open and unticked,
its data model built but nothing reaches a room; B-29a and B-30 stay filed and not scheduled.

**Owed:** the deploy, after the `node -v` check (not urgent); B-30 if the owner wants Node 22 first.
Everything else is B-29's own list and the owner's items in the note below.

---

## Step 105 (task B-30) — Node 22: both `Dockerfile` stages, CI and `engines`; the image rebuilt on a pulled `node:22-alpine`, the deploy still owed (2026-11-09)

B-30 was "not scheduled"; the Brotli decoder flaw brought it forward (CVE-2026-111497, an
out-of-bounds write in Google's Brotli decoder, on CISA's KEV list since 2026-10-27). Node fixed it
on 2026-10-21 in 22.23.4, 24.22.1 and 26.12.1 — by cherry-pick, so `process.versions.brotli` stays
`1.1.0` on a patched Node and `node -v` is the proof — and **Node 20 gets no fix**, so production's
`node:20-alpine` image cannot be patched, only moved. The laptop's default Node is 22.23.4 since
this morning (nvm). The Brotli work spans the owner's projects; this entry records funnyone's part.

**Shipped:** the four pins B-30 names — the `Dockerfile`'s build and runtime stages
`node:22-alpine`, `.github/workflows/ci.yml` `node-version: 22`, the root `package.json`'s
`engines` `>=22` and the lockfile's root entry to match — plus `--pull` on `deploy/ship.sh`'s
`docker build`, so every deploy builds on a freshly pulled base (B-30's last clause; Step 102's
cached-`node:20-alpine` check is moot). The current-state documents follow: `CLAUDE.md` (two lines),
`steering/design.md`'s diagram and `steering/requirements.md` (two lines). No code changed.

**Verified:** `docker build --pull -t funny-multi:node22-test .` on `node:22-alpine` — 303 MB
against the Node 20 image's 252 MB, the base alone. Step 102's production-mode start, repeated
against that container on `127.0.0.1:5188` (a new row in `C:\Mark\Dev\machine\ports.md`, up only
for the check): `/`, `/?room=ABCDEF` and `/some/deep/path` returned the same 878-byte
`index.html` (one sha256); its CSS and JS assets, `sw.js` and `manifest.webmanifest` 200 with
their types; the Socket.IO polling handshake answered; `/health` ok; `node -v` inside the
container v22.23.4; nothing at warning level or above in the log; 5188 free afterwards. The gates
on the laptop's 22.23.4: typecheck, lint, format:check green; `npm test` 1674 tests green across
the six workspace runs; `npm audit --omit=dev` 0; the full audit 11 (2 low, 9 moderate), all under
the three accepted IDs. CI on Node 22: with the push (the owner's word).

**Owed:** the deploy — `deploy/ship.sh ubuntu@152.69.166.212` from this laptop, which now pulls
`node:22-alpine`, builds and streams the image, then `docker compose --profile caddy up`; B-27
still holds (a deploy ends every room in progress), so a quiet hour, the server's log first; then
`node -v` inside the container on the host must show v22.23.4, and Step 102's fix reaches
production with it. B-30 closes with that deploy and CI green on 22. Afterwards, on the laptop,
`nvm uninstall 20.20.1`. B-29's ≈ 1-cent test (D3), queued as Step 105 in the note below, moves
to Step 106.

---

## Step 106 (task B-30) — Step 105 pushed and deployed: production on Node 22.23.4; B-30 closed (2026-11-09)

**Shipped:**

- Pushed `fec441f..95ee912` (Step 105's commit) on the owner's word at 21:10 AEDT; CI passed on
  Node 22 (run `42598938569`: typecheck, lint, test).
- Deployed at 21:26 AEDT by the owner's `deploy/ship.sh ubuntu@152.69.166.212`: the image built on
  a freshly pulled `node:22-alpine` (Step 105's `--pull`), tagged `funny-multi:95ee912`, streamed
  and started (`funny-funny-multi-1` recreated), Caddy reloaded, the four checks through Caddy
  green — `/health` `{"ok":true}`, `/.well-known/assetlinks.json` 200 `application/json`,
  `/privacy` the policy, the old address 301 to `https://www.funny37.oursharedcode.com/?room=CHECK`.
  The first run, at 21:15, died at its first `ssh`: `connect to host 152.69.166.212 port 22:
  Connection timed out`. 80 and 443 answered and the site was healthy, so it was the cause Steps 36
  and 55 record: the security list allows 22 only from the owner's home IP, and that address had
  moved (to 14.201.22.33); the agent re-pointed the rule with
  `python deploy/oci/network.py 14.201.22.33` (idempotent; ids in `~/.oci/funny-infra.json`), and 22
  answered at once.
- `node -v` inside the production container (the owner's `docker compose exec -T funny-multi
  node -v` on the host): **v22.23.4** — B-30's last criterion. Step 102's `@fastify/static` 10.1.10
  went to production with it (read from the same image's `node_modules` on the laptop).

No code changed this step — a push, a deploy and this record — so the six gates don't re-apply;
Step 105's run stands (1674 tests, `npm audit --omit=dev` 0, the full audit 11 under the three
accepted IDs). The end-of-session check closes B-30: its done-line holds clause by clause — the
gates on Node 22 (Step 105, on 22.23.4 rather than the 22.19.0 the task named), CI on 22 (the run
above), a production-mode start as in Step 102 (Step 105, on 5188), the deploy on a freshly pulled
`node:22-alpine` (today). B-29 stays open and unticked; B-29a and B-27 stay filed.

**Owed:** on the laptop, `nvm uninstall 20.20.1` (nothing here needs Node 20 now) and
`nvm uninstall 22.19.0` once the 5173 Vite that holds its binary restarts, plus the throwaway image
`funny-multi:node22-test`; B-27 unchanged — this deploy ran without the server's log read first, so
any room in progress ended with it. B-29's ≈ 1-cent test (D3), queued as Step 106 in the note
below, moves to Step 107. Everything else is B-29's own list and the owner's items in the note
below.

---

## Step 107 — Playwright 1.65.0 (`6cb6c38`) recorded; the laptop's brotli programme checked against the repo, the gates re-run on the new browsers (2026-11-11)

**Shipped:**

- The record of `6cb6c38`, committed and pushed on 2026-11-10 at 20:39 AEDT by the laptop-wide
  brotli programme (its report: `C:\Mark\Dev\BrBr\Brotli-CVE-2026-111497.md`, written
  2026-11-11) outside this log's ritual and without a step number — this entry numbers it 107, so
  B-29's ≈ 1-cent test (D3) moves from Step 107 to Step 108. The commit moves the root dev
  dependency `playwright` `^1.63.0` → `^1.65.0` (lockfile: `playwright` and `playwright-core`
  1.63.0 → 1.65.0) and drops the six `libc` arrays from the `@rolldown/binding-linux-*` entries of
  `package-lock.json` — npm 10.9.9's form, the churn Step 42's rule had the agent revert; committed
  now, the lockfile sits in the local npm's form, and the churn to revert from here on is a diff that
  re-adds them. CI run `42796006498` green (typecheck, lint, test on Node 22). Why the bump: the
  programme deleted the browser builds 1.63.0 expects (`chromium-1243`, `webkit-2359`) and installed
  `chromium-1254` (Chromium 158) and `webkit-2388`, so the pinned line had to be one whose browsers
  are present. Not a CVE fix in itself (the report's correction 7): Playwright's Chromium 151 and
  153 were already fixed, and WebKit's `brotlidec.dll` is 1.2.0, pre-fix, at 1.65.0 too.
- Checked today against the report's §3–5, read-only on this PC: `node -v` v22.23.4 and nvm holds
  only it — Step 106's Owed `nvm uninstall 20.20.1` and `22.19.0` were done by the programme, as was
  the throwaway image `funny-multi:node22-test` (`docker images`: `funny-multi:95ee912` and `latest`
  only); `playwright-core` 1.65.0 resolves Chromium to `chromium-1254\chrome-win64\chrome.exe` and
  WebKit to `webkit-2388\Playwright.exe`, both present (the report's `scan\pw-exe-check.cjs`);
  Chromium 158.0.8127.18 launched headless and opened a page; `webkit-2388` holds `Playwright.exe`
  and `WebKitWebProcess.exe`, the pair Avast took from 2359 — not launched: no Avast exception for
  the new folder is recorded, and a new quarantine would take WebKit from every project on this PC;
  a grep of the repo (`node_modules`, SRC, `dist` and the Android build outputs excluded) finds no
  Node 20 pin, no browser-folder path, no `ms-playwright` or `mingw64` path — CI `node-version: 22`,
  `engines` `>=22`, both `Dockerfile` stages `node:22-alpine` (Step 105). Nothing in the repo needed
  a change; this record is the step.
- The gates, re-run on 22.23.4 with the new browsers: typecheck 0, lint 0, `format:check` clean;
  `npm test` outside the sandbox **1674 passed** (418, 397, 329, 178, 299 and 53 by workspace, the
  same six counts as Step 103) — in two runs, since the first full run from `C:/Mark/Dev/funnyone`
  met a laptop at 100 % CPU (other projects' sessions building and deploying, a VS Code update) and
  Vitest dropped 16 of the client's 27 files with `[vitest-pool-runner]: Timeout waiting for worker
  to respond` plus one 5 s test timeout, reporting 204 for the client; the client workspace alone
  then gave 27 files, 397 passed, and the other five workspaces' counts stand from the full run.
  Two findings for the next session: a Vitest total that shrinks is a dropped file, not a removed
  test — compare the six counts; and `npm test` from the harness's lower-case `c:\Mark\Dev\funnyone`
  fails every file at once ("Vitest failed to find the runner", `reading 'config'`, 0 tests) —
  run it from `C:/…`. `npm audit --omit=dev` 0; the full audit 11 (2 low, 9 moderate), all under
  the three accepted IDs (GHSA-gcqx-w48m-w2h4, GHSA-g3hv-75wg-m249, GHSA-3g3m-2fjr-6pw4), as in
  Step 105. CI: this step changes only the log, so `6cb6c38`'s run `42796006498` stands.
- What the programme leaves pre-fix around the repo (the report's §5.4 and §5.9), none in the
  repo's own code or in production's Node image: Playwright WebKit's `brotlidec.dll` 1.2.0 (the
  five `.screens` WebKit scripts open the project's own pages; re-check at each Playwright release);
  Bubblewrap's `adb.exe` (brotli only on compressed transfers to a connected device; the owner's
  signed builds); FFmpeg 8.0 (`encode-media.sh`, own media; winget offers 9.0.2); Pillow 12.3.0's
  FreeType in `.picture-review/venv`, undatable (system fonts by name, never WOFF2); and the
  production VM's `caddy:2` image — `deploy/ship.sh` runs `compose up -d --no-build` without a pull,
  so the VM keeps the image it first pulled, whose `brotli-libs` 1.2.0 (read on the laptop's copy of
  the same tag) is pre-fix. Caddy is a Go binary and never calls libbrotli; the package belongs to
  the image's `curl`, which nothing runs (no healthcheck in `docker-compose.yml`), so no path reaches
  it. Docker Hub rebuilt `caddy:2` on 2026-11-06: pulled here today, it is Alpine 3.24.4 with
  `brotli-libs` 1.2.1-r0 (fixed) and Caddy v2.11.9.

**Owed:** the owner's, one op at a quiet hour, the server's log first as B-27 asks: on the VM,
`cd funny && docker compose pull caddy && docker compose --profile caddy up -d` moves production's
Caddy to the 2026-11-06 image; Caddy restarts for a few seconds (the game server is not touched;
the sockets through Caddy drop and reconnect — whether a room in progress survives that is
untested). Optional, the laptop's: Android platform-tools for `adb`, FFmpeg 9.0.2 via winget; and
whether Avast holds an exception for `webkit-2388` — until that is known, WebKit checks stay off
here. B-29's ≈ 1-cent test (D3) moves to Step 108. Everything else as in Step 106's note below.
*Done 2026-11-12 (the Caddy op):* the owner ran it over ssh from the laptop (PowerShell 5.1 has no
`&&`, so the chain went inside the `ssh ... "..."` quotes) — `caddy:2` pulled, `funny-caddy-1`
recreated and started, `funny-funny-multi-1` left running. Checked from here afterwards: `/health`
`{"ok":true}`, `assetlinks.json` and `/privacy` 200 with `Server: Caddy`, the bare name still 301s
to `www` with the query kept. The record commit `22c832b` was pushed 2026-11-11 20:48 UTC; its CI
run `43098225720` sat queued for GitHub runners at the time of this line.

---

~~RESUME HERE (2026-10-29, after Step 96, not yet pushed)~~ — carried into Step 97's note below.

~~RESUME HERE (2026-10-29, after Step 97, pushed and deployed)~~ — carried into Step 98's note
below.

~~RESUME HERE (2026-10-29, after Step 98, not yet pushed)~~ — carried into Step 99's note
below.

~~RESUME HERE (2026-11-01, after Step 99, not yet pushed)~~ — carried into Step 100's note
below.

~~RESUME HERE (2026-11-01, after Step 100, not yet pushed)~~ — carried into Step 101's note
below.

~~RESUME HERE (2026-11-05, after Step 101, not yet pushed)~~ — carried into Step 103's note
below.

~~RESUME HERE (2026-11-05, after Step 103, not yet pushed)~~ — carried into Step 104's note
below.

~~RESUME HERE (2026-11-06, after Step 104, pushed and CI green)~~ — carried into Step 105's note
below.

~~RESUME HERE (2026-11-09, after Step 105, not yet pushed)~~ — carried into Step 106's note below.

~~RESUME HERE (2026-11-09, after Step 106, pushed, CI green and deployed)~~ — carried into Step 107's
note below.

~~RESUME HERE (2026-11-11, after Step 107; pushed as `22c832b`, the Caddy op done 2026-11-12)~~ —
carried into Step 108's note below.

~~RESUME HERE (2026-11-13, after Step 108; its one commit is this record — the log and
`steering/tasks.md` only, no code changed)~~ — carried into Step 111's note below.

~~RESUME HERE (2026-11-19, after Steps 109–111; not yet pushed)~~ — pushed as `62beb95` the same
evening (CI run `44511867454` green); carried into Step 112's note below.

## Step 108 (task B-1e) — Play: Equifax refuses the rename, Funny One verified live, Funny Multi submitted, D5 and Trader status decided (2026-11-13)

No code changed this session (`git status` clean) — all six gates and `npm test` are not
applicable; nothing was typechecked, linted, formatted, tested or audited because nothing in the
repo moved.

**Shipped — the owner's ops, read and advised by the agent:**

- **Equifax answered (10 Nov; read by the agent 2026-11-12): no rename.** A sole trader's
  D-U-N-S legal entity name is always the registry's individual name; MARK WEB TOOLS stays the record's *trading* name, never its legal name. The 17 Nov rename and
  its Payments Center confirmation are void — nothing is owed there again; only a registered
  company with its own D-U-N-S would change the legal name.
- **Funny One confirmed live on Google Play** (seen 2026-11-12; Publishing overview later read
  "Last published on 3 November 2026"), "About the developer" printing the D-U-N-S legal name as
  an organisation listing does. The owner's install-from-Play check passed 2026-11-13: the
  hand-installed copy removed, the Play copy opens full screen with no URL bar. Funny One counts
  no analytics (its policy is "no analytics"), so no `/stats/` check applies to it — that check
  is Funny Multi's alone, after its own approval.
- **D5 (Catalog Access) decided (owner, 2026-11-13): stays on**, the default — under the US
  court-ordered programme, only listing data (name, icon, description, screenshots, videos) goes
  to enrolled third-party US stores, installs still complete through Google Play on the same
  terms, and the choice is changeable at any time, so it never had to hold up *Submit*.
- **Funny Multi submitted for review 2026-11-13:** the 33 pending changes (Production release,
  177+1 countries, 11 store listings with AI-labelled assets, from Steps 92–93); Publishing
  overview now reads "Changes in review"; managed publishing is off, so it goes live the moment
  Google approves it.
- **Trader status declared, account level (owner, 2026-11-13): Trader.** Google Play now asks
  every developer, not only EU sellers, to declare trader status by 1 February 2027 or have the
  profile and apps removed from Play globally (Console notice, first seen 2026-11-06). Declaring
  Trader makes the D-U-N-S number public under "About the provider" (the "identified itself as a
  trader" sentence shows to EEA/UK users only); both tick-boxes (consent to publish; commitment
  to comply with local laws) are true for an ABN-registered business and were accepted.
  Funny One's own app-level confirmation ("Yes, my trader status applies to this app", Terms of
  Service left empty — asked only "if available", neither game has one) is saved and submitted,
  "Changes in review". Funny Multi's app-level confirmation is deliberately held back by the
  agent's advice until its current review ends — the deadline is 1 Feb 2027, so there is no
  urgency and no reason to touch an app mid-review.

**Owed, the owner's:** Google's decision on Funny Multi's 33 changes (mail to the developer
account); once approved — install Funny Multi from Play, check full screen with no URL bar,
check an "Android app" visit lands on `/stats/`, then Funny Multi's own app-level trader
confirmation, before 1 Feb 2027. B-29's four decisions from this session's morning plan are
still open (see the RESUME note below) — the 25 drawn options' freeze is due 2026-11-14.

## Step 109 (task B-29) — Christmas pack: the D3 test blocked on auth; a cultural-safety check and chr26's two fixes (2026-11-19)

**Shipped:**

- **D3's test run, 2026-11-17: blocked on auth, not on the content.** All 5 aftermath prompts
  built correctly (240–262 characters; prompt 1, 249). All 5 draws failed the same way:
  wrangler's remote AI binding needs an interactive OAuth session or a `CLOUDFLARE_API_TOKEN`;
  the throwaway script deliberately strips that variable (it belongs to a different project)
  and the saved login (25 August) could not authenticate a non-interactive
  child process (`wrangler.log`: "In a non-interactive environment, it's necessary to set a
  CLOUDFLARE_API_TOKEN environment variable…", then `ERR_IPC_CHANNEL_CLOSED`). The attempt
  settled three of Step 108's four open mechanical decisions in the doing: the images went to a
  local-disk R2 simulation (`--persist-to`, a bucket name `d3-local-only` that does not exist in
  the real account), not the production bucket or a new real one; the `[ai]` switch lived in a
  throwaway `wrangler.d3.toml` kept outside the repo, the committed `cloudflare/wrangler.toml`
  untouched; wrangler ran as the pinned one-off `wrangler@4.160.1` (`d3-run.mjs`), not a
  devDependency.
- **A cultural-safety check across the base library, 2026-11-19 (owner decision), ahead of the
  25 drawn options' freeze.** A CLIP zero-shot scan (`scratchpad/sacred/scan.py`) of the base
  library's ≈ 10,000 who×with×where×did pictures (Step 68) across 11 categories — cow, meat,
  pig, dog, owl, monkey, elephant, snake, rat, turtle, religious imagery — scored against the
  library's own cast and food as the negative set, top matches per category on a contact sheet
  for a by-eye check. **Verdict: every top match is a CLIP false positive** (top "cow" 0.7553,
  top "meat" 0.7753, neither an actual cow or meat) — the base library needs no change.
- **chr26's own two text fixes, 2026-11-19,** from a direct text read (no picture exists yet for
  these fragments, so no scan applies), safely past Step 103's freeze since nothing has been
  drawn from it: the festive table's `promptEn` "a dining room with a long table laid for a
  feast" risked an AI-drawn ham or roast, which Jewish, Muslim and Hindu dietary rules forbid,
  renamed to name the food itself ("...laid with cakes, fruit and sweets"); the gnome's
  `promptEn` "giant teal pointy hat" recoloured "giant orange pointy hat" (green reads as a
  cuckold's sign in Chinese, and teal can draw as green). `packages/shared/src/packs/chr26/options.ts`
  gains a header line: "**Nothing any buyer's culture forbids** (owner decision 2026-11-19,
  after a check of every audience; two fragments changed after the freeze, before any picture
  was drawn)." Worst case moved from 481/500 (19 of headroom) to 495/500 (5);
  `prompt.test.ts`'s pinned `.toBe(19)` → `.toBe(5)`, its comment citing both figures.

**Gates:** typecheck 0, lint 0, format:check clean; `npm test` 1704/1704 across 6 workspaces
(447 funny-family-site, 397 funny-multi-client, 330 funny-multi-server, 178 funny-one-client,
299 shared, 53 cloudflare); `npm audit --omit=dev` 0, full `npm audit` 9 moderate under exactly
two already-accepted ids (GHSA-3g3m-2fjr-6pw4 glob, GHSA-g3hv-75wg-m249 minimatch, Steps 99/102)
— the third previously-accepted id (GHSA-gcqx-w48m-w2h4, deepmerge) is gone, with no lockfile
change; CI last green on `25b7a89` (run `43418813045`), this commit's own run pending the push.

**Owed:** a fresh, interactive `wrangler login` from the owner (the saved session cannot
authenticate a non-interactive script), then D3's throwaway script re-run — still ≈ 1 cent,
nothing deployed; the other 18 languages' drafts, packs in rooms, the code, the rails, the
batch (unchanged since Step 103).

## Step 110 (task B-31) — Google Play badges on the landing page (2026-11-19)

**Shipped:** the official "Get it on Google Play" badge under each game's Play row on the
landing page, a second route to the same Android app beside the existing Play button and QR
code (owner decision 2026-11-19, alongside the Play publish below).
`apps/funny-family-site/src/render/playBadge.ts` (new) draws the badge from Google's own
artwork, fetched once and re-served locally (`public/media/google-play/<language>.png`, 23
languages — ar, bn, de, en, es-419, es-es, fa, fr, he, hi, id, it, ja, ko, pt-br, ru, sw, ta, te,
uk, yo, yue, zh), trimmed of its transparent margin, at the Play button's height (52px,
Google's quarter-height clear space, `styles/landing.css`'s new `.store-badge` rule). Hidden on
an iPhone or iPad, neither of which has the app: `render/headScript.ts` gains a job marking
`<html data-ios>` (UA sniffing, plus iPadOS's Mac-disguise via `navigator.maxTouchPoints > 1`),
placed ahead of the language-redirect job since that job can end the script early.
`render/page.ts`'s footer gains a trademark line, pinned `lang="en" dir="ltr"` even on an RTL
page. Counted as a new `fm-gp`/`fo-gp` hub-click target (`client/track.ts`, `analytics.ts`,
`analytics.test.ts`, `stats/view.ts`). Six languages (ar, bn, fa, he, ta, te) keep Google's
pre-2022 Play logo on the owner's choice, since that is what Google's own badge page hands out
for them; Yoruba shows the English badge, Google having none of its own.

Verified with a 13-case Playwright pass plus two click-throughs
(`scratchpad/badge-shots/report.txt`): en/he/ta/yo/ru/ja/de/ar phones and desktops, an iPhone
and an iPad (both correctly showing no badge, 0×0, `display:none`), a Mac — every shown badge
drew the right image, size, clear space and localized name, Hebrew and Arabic keeping the badge
image itself LTR while the trademark line stayed `lang=en dir=ltr`; both click-throughs landed
on the real Play listings and fired the right beacon (`{"e":"hub_click","v":"a","l":"en","t":"fm-gp"}`
etc.). The 11 of 13 failures were the identical, pre-existing `/api/config` 502 of a
standalone-preview backend not running on port 3000 — unrelated to badges.

**Gates:** as Step 109's, from the same working tree and the same `npm test`/typecheck/
lint/format passes.

**Owed:** the owner's own eyes on the live badge, in a language or two of their choice, once
this is deployed.

## Step 111 (task B-1e) — Play: Funny Multi published, installed and counted (2026-11-19)

No code of its own this session — Google's publish decision and the owner's own checks are the
news; the six gates are Step 109's, from the same session.

**Shipped — the owner's ops, read and advised by the agent:**

- **Funny Multi published:** the owner reported it 2026-11-19. Its listing answered HTTP 200
  the same day — Google's decision on the 33 changes submitted at Step 108 is in, and it is
  live.
- **Install-from-Play check passed 2026-11-19:** the hand-installed copy removed, the Play copy
  fills the screen with no address bar.
- **App-visit check seen 2026-11-19:** `/api/stats/summary?days=2` at 08:49 UTC showed
  `fm_view||en|app|||: 2` in the 2026-11-19 UTC bucket (plus one earlier count in the 2026-11-18
  UTC bucket, from the first test open), after the owner reopened the Play-installed app.
  Funny Multi's own review has ended, so the app-level Trader hold from Step 108's note is
  lifted.

**Owed:** Funny Multi's own app-level trader confirmation (App content → trader status, "Yes,
applies to this app", then send the one change for review), before 1 Feb 2027.

## Step 112 (task B-31) — the landing page deployed: Google Play badges live (2026-11-20)

No code of its own: `62beb95` (Steps 109–111, CI run `44511867454` green) shipped as it stands, on
the owner's word ("deploy the landing page so B-31's Play badges go live").

**Shipped:**

- **The deploy, 01:10 AEDT:** `deploy/ship-funny-family.sh ubuntu@152.69.166.212`, exit 0. SSH
  first timed out — the home IP had moved — so `deploy/oci/network.py <ip>` re-pointed the
  port-22 rule, as the notes below say. The script's own eight checks all passed through Caddy:
  `/` and `/ru/` 200, `/stats/` 200, a missing path 404, the trailer `video/mp4`, the visit-count
  summary 200 (crossing to the game's server), the bare name 301 to `www`, Funny Multi `/health`
  200. The only warning is Caddy's known "not formatted" one, line 23.
- **The badges, checked live afterwards:** before the deploy the live page had no badge markup and
  `/media/google-play/en.png` answered 404. After it, `/` and `/he/` each carry two
  `store-badge` images (`en.png`, `he.png`), the English trademark line is in the footer and
  Hebrew's sits in `<span lang="en" dir="ltr">`, the head script's `data-ios` job is present, and
  six badge files (en, he, ru, ta, yo, ja) answer 200 `image/png`, byte-identical to the repo's.
- **The game untouched:** the script brings the compose services up and reloads Caddy only;
  `funny-funny-multi-1` reported `Running`, not recreated, and still starts at 2026-11-09 10:25
  UTC (Step 106's deploy). No room ended, so B-27's quiet hour did not apply.

**Found on the way — `npm audit`, re-checked as the notes ask:** production-only, 0. Dev, 9
moderate from two advisories, not three: **`deepmerge`'s GHSA-gcqx-w48m-w2h4 (Step 95) no longer
appears in the tree at all**, so it leaves the accepted list. The two left are dev-only and still
have no real fix: GHSA-3g3m-2fjr-6pw4 (`glob`, now only under `workbox-build` via
`vite-plugin-pwa`) — npm's offered "fix" is `vite-plugin-pwa@1.1.0`, a downgrade from the declared
`^1.3.0`, so not a fix — and GHSA-g3hv-75wg-m249 (`minimatch`), fixed only by typescript-eslint 8,
already its own task.

**Gates:** typecheck, lint, format:check, `npm test`, `npm audit` (as above) green on this tree;
CI green on `62beb95`, the commit that shipped.

**Owed:** the owner's own eyes on the live badge, in a language or two of their choice.

~~RESUME HERE (2026-11-20, after Step 112; pushed as `f8c2caa`)~~ — carried into Step 113's note
at the foot of this log; its text is kept below as written. **B-31's Google Play badges are live on the landing
page (Step 112).** **Next, the agent's:** B-29's D3 re-run (≈ 1 cent, nothing
deployed, production's `[ai]` binding still off) once its auth is settled. **Owed, the owner's —
three decisions from this session's plan, unanswered:** (1) B-29's 29 November target — hold the
full scope, ship the free half (slice, golden story, landing variant) on 29 November and add the
paid code and rails inside the window (recommended), slip it all to 7 January, or drop it to
2027; nine days remain and the ~14 November free-allowance date has passed, so the batch now
costs the paid Workers AI day either way; (2) D3's auth — an interactive `wrangler login`, or a
scoped `CLOUDFLARE_API_TOKEN` (Workers AI + R2) the agent can use unattended (recommended, since
the 650-picture batch needs unattended runs too); (3) the 25 drawn options' freeze — now
(recommended) or after the batch is paid for. **Owed, the owner's, besides:** their own eyes on the
live badge; Funny Multi's own app-level trader confirmation, before 1 Feb 2027. Everything else
unchanged from Steps 109–111's note below. Then the same note as before:

**Steps 109–111 close B-29's
D3 auth block and two real chr26 cultural fixes, Funny Multi's own Play publish with its install
and visit checks (B-1e stays open only on its trader confirmation), and ship a new Google Play
badges feature (B-31).** **Next, the agent's:** once the owner has run a fresh, interactive
`wrangler login`, re-run the same throwaway D3 script — still ≈ 1 cent, nothing deployed,
production's `[ai]` binding still off. **Owed, the owner's:** that `wrangler login` (the saved
session is from 25 August and cannot authenticate a non-interactive run); Funny Multi's own
app-level trader confirmation, before 1 Feb 2027; the owner's own eyes on the live Google Play
badges once this is deployed, in a language or two of their choice; the 25 drawn Christmas
options' freeze — safe to set whenever the owner is ready, since chr26's two cultural fixes just
moved safely past Step 103's freeze the same way. Everything else unchanged from Step 108's note
below. Then the same note as before:

**Step 108
closes the Equifax question for good and moves Funny One and Funny Multi through Play's trader
and catalog-access requirements; B-1e stays open only on Funny Multi's pending review.** **Next,
the agent's:** once the owner answers B-29's four decisions below, B-29's ≈ 1-cent aftermath test
(D3) as Step 109. **Owed, the owner's:** Google's decision on Funny Multi (mail to the developer
account); once approved, the three Funny Multi checks above; the four B-29 decisions from this
session's plan — (1) freeze the 25 drawn Christmas options by 2026-11-14 or keep editing past it;
(2) the 5 D3 test pictures into the production R2 bucket `funny-multi-images` or a throwaway
bucket (needs an R2 wrangler scope the saved login lacks); (3) a throwaway
`cloudflare/wrangler.d3.toml` to switch `[ai]` on for the dev run, or editing the committed
`wrangler.toml` and reverting it; (4) `npx wrangler@4.160.1` as a one-off, or a devDependency in
`cloudflare/package.json` — and whether the owner runs `wrangler login` themself, since the saved
OAuth session is from 25 August and may need a fresh browser login. Everything else unchanged
from Step 107's note below.
**Owed, the owner's:** ~~the VM's Caddy op~~ — done 2026-11-12, production's Caddy is on the
2026-11-06 build (Alpine 3.24.4, `brotli-libs` 1.2.1, Caddy 2.11.9), health checks green (Step 107's
Owed has the detail); the laptop's `adb` (Android platform-tools) and FFmpeg (winget 9.0.2) when
convenient; whether Avast holds an exception for `webkit-2388` — until it is known, WebKit checks
stay off here. The report to read when any of this comes up:
`C:\Mark\Dev\BrBr\Brotli-CVE-2026-111497.md`. Everything else unchanged from Step 106's note.
Then the same note as before:

**funnyone runs on
Node 22 everywhere (Step 106; B-30 closed): Step 105 is pushed (`95ee912`, CI run `42598938569`
green on 22), production carries `funny-multi:95ee912` since 21:26 AEDT, built on a freshly pulled
`node:22-alpine`, and `node -v` inside the container on the host is v22.23.4; Step 102's
`@fastify/static` 10.1.10 went with it.** The Brotli flaw (CVE-2026-111497) is out of funnyone's
production. **Next, the agent's:** on the laptop, `nvm uninstall 20.20.1`, and 22.19.0 after the
5173 Vite restarts; then B-29's ≈ 1-cent test (D3) as Step 107, as queued below. **Owed, the
owner's:** unchanged from Step 104's note. B-27 unchanged — this deploy ran without the server's
log read first. Then the same note as before:

**funnyone is on Node 22 in the repo
(Step 105, task B-30): both `Dockerfile` stages, CI, `engines`, `deploy/ship.sh` with `--pull`; the
image built on `node:22-alpine` passed Step 102's production-mode checks, and the five local gates
are green on the laptop's 22.23.4. Not yet pushed, not yet deployed.** The reason is the Brotli
decoder flaw (CVE-2026-111497): Node 20 gets no fix. **Next, the agent's:** push on the owner's
word, CI on 22; then the deploy, `deploy/ship.sh ubuntu@152.69.166.212`, at a quiet hour (B-27),
the server's log first, and `node -v` v22.23.4 inside the container on the host closes B-30 — the
owner decides who runs it (the VM's SSH is theirs). Then B-29's ≈ 1-cent test (D3) as Step 106, as
queued below. **Owed, the owner's:** unchanged from Step 104's note. Then the same note as before:

**B-29's data model is built
(Step 103): `packages/shared/src/packs/` and `buildAftermathPrompt`, chr26's 35 ids frozen with
their picture and aftermath fragments, en and ru texts drafted; nothing reaches a room yet.
Steps 102–103 are pushed and CI is green (Step 104); production's audit is 0 again.** **Owed, the
agent's:** the next deploy takes Step 102 to production, after
`docker run --rm node:20-alpine node -v` shows 20.19 or later (Step 102's Node 20 finding), unless
B-30 has moved the image to Node 22 by then. **Next, the agent's, Step 105:** the ≈ 1-cent test
(D3) — 5 aftermaths through `wrangler dev --remote`, after reading `C:/Mark/Dev/machine/ports.md`,
place *i* with ending *i*: the snowy square with the wrapping paper, the living room with the
tangled lights, the festive table with the toppled tree, the frozen pond with the empty sack, the
film studio with the melted snowman. Each must read as a punchline on its own, or its fragment
changes before the batch. **Owed, the owner's:** edit the en and ru drafts — the 25 drawn options
(who, with whom, where, what they did, the ending) before the batch, since a new concept there
redraws its pictures in every language, as today's three did, while "when" and "why" stay free; the
drawn concepts settled by about 2026-11-14 keep the 650 pictures inside the free allowance,
otherwise the paid day; which Lightning service; the Sponsors one-time tier; the Android-link test
(Step 101's Owed; D4 settles the PayID transfer); whether a Russian edition splits into three (asked
2026-11-05, answered in the session). Filed and not scheduled: B-29a, the Southern-Hemisphere
edition; B-30, the move to Node 22 (Step 102's finding, filed on the owner's word 2026-11-06). Then
the same note as before:

**B-29's data model is built
(Step 103): `packages/shared/src/packs/` and `buildAftermathPrompt`, chr26's 35 ids frozen with
their picture and aftermath fragments, en and ru texts drafted; nothing reaches a room yet. Step 102
bumped `@fastify/static` in range, so production's audit is 0 again.** **Owed, the agent's:** push
Steps 102–103 once the owner confirms — two commits, the lockfile first, one push, no deploy now;
the next deploy takes Step 102 to production, after `docker run --rm node:20-alpine node -v` shows
20.19 or later (Step 102's Node 20 finding), unless B-30 has moved the image to Node 22 by then.
**Next, the agent's, Step 104:** the ≈ 1-cent test (D3) — 5 aftermaths through
`wrangler dev --remote`, after reading `C:/Mark/Dev/machine/ports.md`, place *i* with ending *i*:
the snowy square with the wrapping paper, the living room with the tangled lights, the festive table
with the toppled tree, the frozen pond with the empty sack, the film studio with the melted snowman.
Each must read as a punchline on its own, or its fragment changes before the batch. **Owed, the
owner's:** edit the en and ru drafts — the 25 drawn options (who, with whom, where, what they did,
the ending) before the batch, since a new concept there redraws its pictures in every language, as
today's three did, while "when" and "why" stay free; the drawn concepts settled by about 2026-11-14
keep the 650 pictures inside the free allowance, otherwise the paid day; which Lightning service;
the Sponsors one-time tier; the Android-link test (Step 101's Owed; D4 settles the PayID transfer);
whether a Russian edition splits into three (asked 2026-11-05, answered in the session). Filed and
not scheduled: B-29a, the Southern-Hemisphere edition; B-30, the move to Node 22 (Step 102's
finding, filed on the owner's word 2026-11-06). Then the same note as before:

**B-29's funnel, its free/paid
split and the code's mechanics are settled in `steering/tasks.md` (Step 101, its *Decisions
2026-11-05*); nothing is built.** **Owed, the agent's:** push Step 101 once the owner confirms
(no deploy). **Next, the agent's, once the owner's en/ru word lists exist:** the pack's data
model, the 20 Christmas picture-slot options with their costumes, the 5 aftermath endings, and
a ≈ 1-cent test drawing of those 5 — ids are permanent once shipped (DD-1), so this gates the
650-picture batch. **Owed, the owner's:** the en/ru word lists — urgent: the 650 pictures fit
the free Workers AI allowance only if the lists are frozen by about 2026-11-14, otherwise the
paid day; whether the agent drafts them for the owner to edit (asked, unanswered); which
Lightning service (recommended: a hosted one with a webhook); the Sponsors one-time tier; the
Android-link test and one real PayID transfer (Step 101's Owed). Then the same note as before:

**Step 99 (B-29): the Christmas
2026 edition — Funny Multi's first paid pack — is filed in `steering/tasks.md` from the owner's
decisions of 2026-11-01, ahead of B-27; nothing is built yet. Step 100 records Step 99's push
(`dffa428..9d8d74c`, CI run `41279053938` green); Step 100 is pushed too (`9d8d74c..4fac764`,
CI run `41295311219`).**
Step 98 is pushed (`3bc8cbe..dffa428`, CI run `40874552465`) and live. `npm audit` carries three
accepted exceptions, none with an in-range fix: Step 95's GHSA-gcqx-w48m-w2h4 (`deepmerge`,
dev-only) and Step 99's GHSA-g3hv-75wg-m249 (`minimatch`) and GHSA-3g3m-2fjr-6pw4 (`glob`), the
last two in production under `@fastify/static` — re-check each session; drop them when
`@fastify/static` moves off `glob` (its PR #571) or an in-range fix appears. **Next, the
agent's: B-29**, in the order
its block gives — the content first, the long pole (the owner's en/ru word lists, 18 machine
drafts, one 625-picture batch with the paid Workers AI plan back for a day), then the signed code
and the server's check, the create-room link, the landing variant and its three funnel steps,
the rails (a Sponsors one-time tier with a webhook, a Lightning invoice service, PayID matched
by hand), the receipt log and the privacy paragraph — live by Advent Sunday, 29 November.
**Owed, the owner's, before B-29 builds:** the en/ru word lists, the Sponsors tier, the choice
of Lightning service, a day of the paid Workers AI plan. **Owed, the owner's, unchanged from
Step 97:** scan the printed code under a downloaded Funny Multi picture with a phone — it should
open the landing page; once confirmed, B-28 is fully closed. **Next, the owner's, unchanged from
Step 94:** once Google decides on Funny One — D5 (recommended: leave Catalog Access on), *Submit*
for Funny Multi, then the Play installs and checks. B-27 waits behind B-29. Then the same note
as before:

**Step 94 (B-26): a new
version no longer reloads a game in progress — both clients hold the service worker's reload
until Home.** Pushed (`b2e27fb..a36fa9c`), CI passed (run `40422235804`), both games deployed
and checked live (Funny One 10:53, Funny Multi 11:02 AEDT, image `funny-multi:a36fa9c`). Both
audits now report 0 — Step 67's last exception is retired, the advisory revised upstream. Filed
on the way: **B-27**, Funny Multi's rooms kept alive across a deploy — options in
`steering/tasks.md`, not scheduled; until then deploy Funny Multi at a quiet hour. **Next, the
owner's, unchanged:** once Google decides on Funny One — D5 (recommended: leave Catalog Access
on), *Submit* for Funny Multi, then the Play installs and checks. The agent has no open task;
B-27 is the next one if the owner wants it. Then the same note as before:

**Step 93 (B-25) is the second part of Funny
Multi's Play entry: the default store listing (English), the 21 translations imported and
Russian compared first, the release saved (178 countries, full rollout, one en-GB note, automatic
protection off), the eleven languages' pictures (Russian included) put up through the API, all 37
AI labels (icon, 12 feature graphics, 24 screenshots), and Google's app-signing fingerprint live
in `assetlinks.json`.** Committed as `818e2aa` plus this log's commit, pushed 2026-10-26 on the
owner's word; CI passed (run `40235472895`). The listing must be saved through *Next → Review → Save*, not *Save as draft* (found this
session: a draft default listing fails the release's preview). The agent's `--allow-review` upload
sent the whole app for review once the release was already saved — unlike Funny One's in Step 90,
before any release existed — and the owner took it back with *Remove changes* in Publishing
overview before the labels went on; `store-upload.mjs`'s comment and closing message now warn of
this. **D5 (Catalog Access) is still open** — recommended: leave the default (included) — and
**decide it before *Submit for review***, which stays held back until Google decides on Funny One
(still in review as of 2026-10-26). **Next, the owner's, once Google decides on Funny One:** (1)
decide D5; (2) press *Submit*; (3) after approval — uninstall the hand-installed copy, install
from Play, check full screen with no URL bar, check "Android app" visits on `/stats/`. Then the
same note as before:

**Step 91 fixed both faults Step 88 left behind: the
pressed flag now scrolls into view in a 23-flag list in both games, and the landing page's Korean
keeps whole words, as both games' have since Step 88.** Step 91 is pushed (`6990396..a4fc2c5`),
CI passed (run `40148477307`).
**Deployed 2026-10-25, about 10:20–10:41 AEDT, all three** (the owner's word: deploy all three):
Funny One and the landing page first, Funny Multi last once Step 91 was committed, so its image
is named `232a6fc`; all three checked live (`/health`, the privacy page, `assetlinks.json`, the
old address's forwarding, the country table's 710,834 rows in 2.8 s, the visit counts kept since
2026-10-13). **Next, the owner's:** wait for Google's decision on Funny One's review (mail to the
developer account); once approved, uninstall the hand-installed copy, install Funny One from
Play, check it opens full screen with no URL bar. **The agent's, after that:** Funny Multi's Play
entry with its 60 pictures — the AI labels go back on the Review page (an API re-run drops them),
and the service account needs *Edit and delete draft apps* again, then back to store presence
only afterward. Then the same note as before:

**Steps 89–90 are pushed (`67b783c..816678f`), CI passed (run `40103040026`).** **Funny One's first release is submitted to
Google Play (Step 90, B-25): the AAB, version 1, in Production for 178 countries; the 22
listings, with the ten languages' pictures put in through the API and the 14 feature graphics
and the icon labelled as AI-made; Google's app-signing fingerprint is in `assetlinks.json` and
live.** Step 89 is the audit bump of the same night: six advisories fixed in range, lockfile
only; production audit 0, the full audit lists only GHSA-rj75-hqrm-r3gf (the `braces` exception
is gone). **Next, one op per message, the owner's:** (1) ~~Publishing overview: "In review"~~ confirmed by the owner 2026-10-25; (2) wait for Google's decision (mail to the
developer account); (3) once approved: uninstall the copy installed by hand, install Funny One
from Play, check it opens full screen with no URL bar. **The agent's, after that:** Funny
Multi's Play entry with its 60 pictures (its labels go on the Review page again; a re-run of
`scripts/store-upload.mjs` drops them). The service account is back to store presence only.
Then the same note as before:

**Step 88 (B-25) is pushed
(`ffe8f75..812adcd`), CI passed (run `39412829297`), and both games run it: Funny One since
22:21 and Funny Multi since 23:21, after a repair of the external SSD that holds Docker's disk
image (Step 88's Deployed).** Both games have their Play pictures in ten more languages (the owner's pick), Korean
lines break only between words in both games, and Funny Multi starts in the device's language,
as Funny One does. Funny One's Play Console entry was made 2026-10-20 (Ops 4–69, recorded in
`store/funny-one/answers.md`), and its signed AAB, version 1, is built. **Next, one op per
message:** Step 88's Owed — the owner's Op 71 (the first release, saved, not sent), the service account for the API upload, the AI labels,
Send for review, the fingerprint. Then the same note as before:

**Step 87 (S-3c, B-1e) is pushed (`663ec9b..e93b86f`), CI passed (run `39256462673`), and Funny
One's new icons are live since 2026-10-20 00:10.** Funny One has its own icon (the one-eyed blob,
the owner's pick of ten, on Funny Multi's pink), and `store/` holds both games' Play listings:
texts in 22 languages (en and ru written, 20 machine drafts for B-3), the App content answers,
and the scripts that regenerate the gitignored graphics and screenshots and check it all
(`store/README.md`). A3 passed on the owner's phone the same night. Funny One's Play Console
entry and its rebuild are done (Step 88); Funny Multi's wait. Both games are outside Play's AI-Generated Content policy
only while the Worker's generation switch stays off — switching it on needs an in-app "report
this picture" first (B-1e). Then the same note as before:

**Steps 85 and 86's owed phone checks are done, confirmed by the owner 2026-10-19:** the privacy link opens at the foot of Home in both
«Чепуха 37» and «Одна Чепуха»; `/stats/` shows Funny Multi's first two visits under "Android
app"; the landing page's GitHub link and Funny Multi's own source link both open
`oursharedcode/funny-one` without signing in. No code task is open. What is left in the backlog
waits on the owner or a date, not on the agent: B-1e's Equifax D-U-N-S rename (submitted
2026-10-18, due about 2026-11-17, then the owner confirms the new name in Payments Center →
Review updates); B-3's native-speaker review of every machine-drafted string (B-11, B-15
through B-23); the owner's own device passes (B-12's Android video, B-14's iPhone leg, B-18's
and B-19/B-19a's WebKit or real-phone checks); B-23's rebuild at listing time. The next session
starts from whichever of these the owner raises, or from a new request. Then the same note as
before:

**Step 84 (B-22) is pushed, CI
passed (run `39138417241`), and live on `www.oursharedcode.com` — the site's commit `6917802`
in `oursharedcode.github.io`, checked with curl against the repository's files.** The home page has the beating ♥ and hopping "Support Author" at the
top right, opening a sheet with PayID, GitHub Sponsors, Bitcoin Lightning, Ko-fi and Buy Me a
Coffee; "fifteen languages" is "twenty-three". The sheet counts nothing and reports nothing,
which departs from the plan's decision 6a (the collector Worker would first need a `sponsors`
rail, a page column and a deploy — a task of its own if the owner wants it); the privacy page
says so and names GitHub Sponsors. `build.mjs` now stops if the hand-written home page loses
one of the rails. **Owed by the owner:** a read of the live privacy page's Sponsors bullet (the
agent's wording); whether the site's PayID `markwebtools@oursharedcode.com` and the games'
`funny@oursharedcode.com` are both registered, and should agree; and the plan's decision 6.
Not seen: Safari (no WebKit here). Then the same note as before:

**Steps 81 (B-21), 82 (B-19a)
and 83 are pushed, CI passed (run `39118378160`, on `ubuntu-24.04`), and Funny Multi
(`funny-multi:41d4a59`) and the landing page run Steps 81 and 82.** Step 81 brings Arabic,
Swahili and Yoruba to both games, the landing page and both privacy policies — 23 languages:
Arabic is Modern Standard Arabic under Morocco's flag, right to left; Yoruba's headings take the
system font and its stories Cambria or the platform's serif, since Fredoka and Georgia lack its
letters; both games now set `<html lang>`; all three are machine drafts awaiting native
reviewers (B-3). Step 82 shows the landing page's four QR codes on phones and tablets too, each
on its button's row — to its right, to its left in Hebrew, Persian and Arabic — at 52 px on most
phones (a button's height) and larger on screens with fewer pixels; a computer keeps Step 78's.
Funny One followed the same day, run by the agent at the owner's word: 23 languages and Step
68's ten blocked library pictures are live there too, and the owner saw Arabic right to left on
a phone. After the deploy the server's log again read DB-IP's 710,834 rows, and the visit counts
were kept. **Step 83 was live before its commit:** the owner's gift pages moved to
`ko-fi.com/markwebtools` and `buymeacoffee.com/markwebtools` (the old ones are dead), and
production's two `.env` lines name them since 2026-10-18, the game's container recreated on its
own image; its commit only records it. **Step 80 (B-1e) is done — the Play Console organisation
account MARK WEB TOOLS is fully verified (identity, website, phone) and can publish; the Equifax
D-U-N-S rename is submitted,** due about 2026-11-17 — no action until then (Step 80's Owed).

**Step 79 (B-20) is pushed, CI
passed (run `39038453891`, on `ubuntu-24.04`), and Funny Multi and the landing page run it:**
`/stats/` has "Visits by country" — a world map of our own, shaded by visits, and a table — fed
by a country tally that Funny Multi's server keeps apart from its other counts. The server finds
a visit's country in its own copy of DB-IP's free database, which it downloads once a month into
the stats volume (`GEO_DIR=/data/geo`, set by `docker-compose.yml`), and keeps no address; the
privacy policy says so in all 20 languages (23 with Step 81). On the VM the table loaded 3.6 s after the server
began listening (710,834 rows, read in 2.4 s); after a later deploy, the server's log should
again have a `country table` line with about that many rows — a `country table` error means the
download failed, and visits then count as "Not known" while it retries hourly. No visit had come
in the minutes after the deploy; the first country counted since is Australia, with two
landing-page visits (seen 2026-10-18).

**Step 78 (B-19) is pushed, CI passed (run `39025578460`, on `ubuntu-24.04`), and the landing
page runs it:** each game's
address stands as a QR code beside its buttons — the hero's two and each card's "Play now" — on
a wide screen with a mouse, so a visitor at a computer can open a game on a phone; drawn at
build time, no script, Funny Multi's once per design. Only the landing page was deployed; Funny
Multi was not touched. **Steps 75 (B-17), 76 (B-18) and 77 are pushed, CI passed (run
`38998055486`), and Funny Multi and the landing page run them.** Step 75 gave Funny Multi's
Support screen the notes "In Australia" and "Crypto Bitcoin" and, under Lightning, buttons for
Ko-fi and Buy Me a Coffee (D-6(a) amended); production's `.env` has their two lines. Step 76 put
Funny Multi's beating ♥ and hopping "Support Author" in the landing page's header, both designs,
opening a gift sheet of the page's own that reads the game server's rails, and made long names
fit narrow phones (the family's name had run under the language picker in eight languages).
Step 77 pinned CI to `ubuntu-24.04` (owner, 2026-10-17). Funny One's production caught up on
2026-10-18 (above).

**Next for the agent:** nothing is queued. If the owner wants the sheet's presses counted
(Step 84's decision 6a, dropped), that is a task of its own in `ielts_books`'s collector — a
`sponsors` rail, a page column, a D1 migration and a Worker deploy — then the sheet's script and
the privacy paragraph change with it.

**Three sites are live on hosts of their own:**
Funny Multi at `https://www.funny37.oursharedcode.com/`, Funny One at
`https://www.funny1.oursharedcode.com/` (the old `/funny37-game` and `/funny1-game` addresses
only forward), and since Step 72 the landing page «Семейная Чепуха» at
`https://www.funny-family.oursharedcode.com/` — both games, the repository and the trailer in
20 languages since Step 73 and 23 since Step 81, designs A and B split per tab, with its visit counts and the funnel
to Funny Multi's gift sheet on the public `/stats/` page, since Step 76 the ♥ and a gift sheet
of its own in the header, since Step 78 each game's QR code beside its buttons on a computer's
screen (on phones and tablets too since Step 82), and since Step 79 a world map of its visitors' countries on `/stats/`;
`https://www.oursharedcode.com/` links to it from a "Games" card. Funny Multi runs
`funny-multi:41d4a59`: B-15's multi-language room (Step 70), Step 71's fixes, the visit counts
and "Support Author" beside the ♥ (Step 72), the 20 languages (Step 73), the fitted titles (Step
74), the Support screen's notes, Ko-fi and Buy Me a Coffee (Step 75), the country of each
visit (Step 79) and Arabic, Swahili and Yoruba (Step 81). B-15 itself
had been live since 2026-10-09 (`funny-multi:8036211`, deployed that afternoon but never logged
— found on the VM in Step 72). Funny One's Android app (`com.oursharedcode.funny1`) is signed
and installed on the owner's phone (Step 66). FO-ID-1 (Step 68: ten library pictures
blocklisted in Funny One's client) and T-FO-8.3 (Step 69: the rig reviewed, nothing to change)
are committed, and deployed since 2026-10-18 — production no longer serves the ten.

**CI runs on `ubuntu-24.04`** since Step 77 (owner, 2026-10-17): GitHub moves `ubuntu-latest`
to Ubuntu 26 from 2026-10-19, and the pin keeps a red build the code's, not a new image's.
Moving to Ubuntu 26 is a step of its own, whenever it is wanted.

**Next, in order, the owner's:** (1) Funny One's deploy — done 2026-10-18, the agent
ran it at the owner's word; (2) the T-FO-7.1 phone pass in the signed
app, one op per message: op 1 done (old-address icon removed), op 2 asked (app-list search),
then the 18 checks of `docs/ACCEPTANCE_FUNNY_ONE.md` with Part E online — it also settles URL
bar and Play Protect (B-8) for Funny One's app and signs off Gate FO; (3) one real Funny Multi
game on three phones in three languages (B-15), and the landing page's design B on a real
iPhone (`?v=b`; Chrome plays it); (4) Playwright's WebKit on this PC: `Playwright.exe` and
`WebKitWebProcess.exe` have been missing from `webkit-2359` since 2026-10-15 20:33, when the
folder last changed (found in Step 76), most likely in Avast's quarantine — its Behavior Shield
blocked `webkit-2359\WebKitWebProcess.exe` as `IDP.Generic` on 2026-10-14, a false positive (the
folder was byte-identical to Microsoft's build, found 2026-10-15). Restoring both from the
quarantine with an exception for the folder is recommended; until then no WebKit check runs
here, and Step 76 skipped its own; (5) acceptance check D6 of `docs/ACCEPTANCE.md`, now that
Step 75 is live: on the phone, then the PC, the Support screen's two notes and its Ko-fi and Buy
Me a Coffee buttons, which open the `markwebtools` pages since Step 83; (6) now that Step 78
is live, a phone's camera on the landing page's four
codes on the PC, in design A and in design B (`?v=a`, `?v=b`): each opens its game, Funny Multi
in the page's language — and, now that Step 82 is live, the same from a phone's and a tablet's
screen.

The agent's own queue is empty.

Also waiting for the owner's eyes, none blocking another: Home in the Funny Multi Android app
without the cartoons-per-day line (B-13 reopens if the line is still there); one 5-second video
recorded on the Android phone (closes B-12); the landing page's two designs — `/stats/` gives a
verdict once each has 100 visits, and keeping one of them is then the owner's call. Phase FO-8
and S-3a/S-3b ran ahead of Gate FO because the owner asked for them; the gate itself is
unchanged and still open.

Step 72's thirteen decisions, Step 75's three, Step 76's seven, Step 78's six, Step 79's eleven, Step 81's eleven, Step 82's nine, Step 83's two, Step 84's six, Step 85's five, Step 86's three, Step 87's nine and Step 88's six were the agent's (its seven plan decisions were the owner's "go") — each is in its entry with its options, and any of them can be reversed. **B-2 (Apple)
is cancelled** — do not raise the Individual-or-company question again; an iPhone plays the web
app (B-14), and the four fixes found there are deferred until the owner asks. The shared upload
key stays (decision 3 of 2026-10-06). S-3c (Funny One's Play listing) is entered (Step 88) and
waits on its first release, the other languages' pictures through the API (B-25), their AI labels
and Google's review — B-1e's account is ready (Step 80).

B-1e (Play account) is done: MARK WEB TOOLS is signed up, paid and fully verified — identity, website and phone (Step 54, Step 80). Its Equifax D-U-N-S rename
to match is submitted and pending (~30 days, due 2026-11-17); when it lands, the owner confirms
the new name in Payments Center → Review updates, before its deadline. Enrollment identifiers
are not in this repo (Step 54).

`npm audit` gate since Step 94: both `npm audit --omit=dev` and the full `npm audit` must
report nothing beyond the accepted exceptions — three as of Step 99, **all dev-only since
Step 102** (`@fastify/static` 10.1.10, on `glob` 14, cleared production): ~~GHSA-gcqx-w48m-w2h4
(`deepmerge`, via `vite-plugin-pwa`, Step 95)~~ — gone by Step 109, no lockfile change, and
GHSA-g3hv-75wg-m249 (`minimatch`) with GHSA-3g3m-2fjr-6pw4 (`glob`) in the dev chains, accepted
2026-11-01 (Step 99, reachability in its entry) — re-checked each session, each dropped once an
in-range fix appears. Step 53's
`braces` exception went in Step 89; Step 67's GHSA-rj75-hqrm-r3gf went when GitHub revised the
advisory on 2026-10-26 to count `postcss-selector-parser` 6.1.5, the version Tailwind 3 already
has here, as fixed. Anything else listed fails the gate — stop and ask. An in-range fix that npm
offers (`npm audit fix` without `--force`) is taken as its own lockfile step once the owner says
so, as Steps 67, 89 and 102 did (Step 99's run bumped three packages and fixed nothing, so it was
reverted — no step); an advisory with no fix is accepted by its ID only on the owner's word,
each shown with its reason first (Step 53; Step 99 extended this to production).

The paid Workers AI plan is cancelled; production generation is off (`[ai]` commented out in
`wrangler.toml`), which is what B-13's `liveGeneration: false` reports. The picture library's
10⁴ keys are all served (Step 68 fetched every one); the ten blocked ones stay in R2 — the
block is in Funny One's client, Funny Multi still shows them.

The owner wants owner-facing work run one small operation per message (≤50 words, who does
what, wait for "done", automate first). Production's `.env` holds the support rails (Ko-fi and
Buy Me a Coffee since Step 75's deploy, the owner's `markwebtools` pages since Step 83), `BASE_PATH=/` and eight host names — `SITE_HOST`, `SITE_APEX`, `FM_HOST`, `FM_APEX`, `FO_HOST`,
`FO_APEX`, `HUB_HOST`, `HUB_APEX`; all three ship scripts stop if one is missing. Six backups of
it sit on the VM, one taken before each change (names in the agent's memory). The visit counts live in the volume
`funny_stats_data` (`/data/stats.json` in the game's container,
written every 15 s when something changed and on shutdown), so a deploy keeps them; removing
the volume loses them. Step 79 keeps DB-IP's country file in the same volume (`/data/geo`, about
4.5 MB, replaced each month by the server); losing it costs one download. The production Worker secret is on this PC and the VM
(location in the agent's memory). Cloudflare Email Routing for `privacy@oursharedcode.com` was
added by the owner by hand (Step 57) — the stored token cannot manage it. The Android signing
key (Step 59, used for both apps) is `~/.android-keys/funny37-upload.jks`, alias `funny37`; a
hash-verified copy is on an external drive (location in the agent's memory). Losing both means the
installed apps can never be updated.

Who deploys: auto mode allowed both ship scripts on 2026-10-05, refused
`deploy/ship-funny-one.sh` on 2026-10-07, and on 2026-10-14 allowed `deploy/ship.sh`,
`deploy/ship-funny-family.sh`, two DNS records and two `.env` lines, the owner having asked for
the deploy (Step 72), on 2026-10-16 allowed both ship scripts again (Steps 73–74), and on
2026-10-17 two `.env` lines and both ship scripts (Steps 75–77), and on 2026-10-18 both ship
scripts again (Step 79), then two `.env` lines and the game's container recreated on its image
(Step 83), both ship scripts again (Steps 81–82) and, the owner asking for the op to be
automated, `deploy/ship-funny-one.sh` (refused on 2026-10-07), and on 2026-10-19 all three ship scripts
(Step 85), and on 2026-10-20 `deploy/ship-funny-one.sh` (Steps 87 and 88) and `deploy/ship.sh`
(Step 88), and on 2026-10-27 both (Step 94) — so try once when the owner
asks for a deploy, and if it is refused, hand
it to the owner without trying another route. Still refused earlier, and not to be routed
around: a headless browser run against production (Step 49), a local run with the production
Worker secret, printing either `.env`, and an `nslookup` of new hosts (Step 55). Never run
`docker compose config` either: it prints the `.env` it reads, secrets and all (Step 72 ran it
once, locally — it showed the local `.env`'s stale Worker secret, not production's). The local
`.env`'s Worker secret is not production's, so pictures are tested against the real
`worker.js` run locally (port 5185), never against the live Worker — the public
`/i/<hash>.png` route needs no secret and is what Step 68 read. SSH to the VM is allowed only
from the owner's home IP; when it times out, re-run `deploy/oci/network.py <ip>` (current IP
from `curl https://api.ipify.org`).

Notes for whoever runs things here: `npm test` wants the machine to itself — re-run any lone
timing failure in isolation before treating it as a regression — and runs from
`C:/Mark/Dev/funnyone`: from a working directory spelled `c:/...` every Vitest suite fails with
"Vitest failed to find the runner" (Step 88). Dates and times here are local (AEDT, UTC+11); a
session transcript's timestamps are UTC (Step 88 moved the Play entry from 10-19 to 10-20).
Multi-line commit messages go
through `git commit -F <file>`. In a script under `set -o pipefail`, never pipe a large page
into `grep -q` (Step 60). Never name a source folder `build`: the root `.gitignore` and
`.prettierignore` skip every `build/`, so its files pass every local check and never reach a
commit (Step 72). With `MSYS_NO_PATHCONV=1`, `curl -o /dev/null` exits 23 and stops the
download early — its status code holds, its size does not; read sizes from `curl -sI` (Step
72); and `curl -o /c/...` writes nothing while still printing 200 — give it `C:/...` (seen
2026-10-18). A WebKit check that stops answering here: ask the owner whether Avast alerted before
blaming WebKit or the page — its Behavior Shield blocked Playwright's WebKit as `IDP.Generic` on
2026-10-14, a false positive (Step 72). `.screens/ff-hub-check.mjs --no-webkit` skips WebKit
(Step 73). A fresh page through `vite preview` on 5187 now and then waits about 10 or 20 s for
`/api/config` from the game's server on 3000 — five times in Step 76's checks, never when tried
alone; `.screens/step76-hub-support.mjs` loads one page first and, when a ♥ does not settle,
times the request three ways and reads the server's log, so re-run a lone "never settled"
before suspecting the page. The agent's shell cannot start Bubblewrap's Gradle step
(Step 65) — compile checks use `gradlew.bat` by path; signed builds are the owner's anyway.
Glob under `apps/funny-one-client/src` can time out — use `ls` or `grep -rl`. The review stack
(`.picture-review/venv`, open_clip, transformers) is on this PC only; `scripts/picture-review/`
rebuilds it from scratch, and `score.py` plus the sheets take longer than a 10-minute tool call
— run them in the background. Ports: 5183 (Funny Multi client), 5184 (Funny One client), 5187
(the landing page), 3000 (server), 5185 and 5186 for the ad-hoc checks; read
`C:\Mark\Dev\machine\ports.md` before binding anything new. Pasting a command into the owner's
Git Bash can prepend `[200~`: `bind 'set enable-bracketed-paste off'` first.

Still open, none blocking: the move from Funny One's old address is unchecked in Safari and
Firefox (Step 60); the library's pictures are ≈ 700 KB JPEGs under a `.png` name — worth
re-encoding now that Funny One downloads them too (Step 68 moved 7 GB fetching them once);
Funny One's six new strings and its privacy policy outside English, Funny Multi's two B-15
strings outside en/ru, the landing page's text and Step 76's privacy
sentence and Step 79's privacy bullet outside en/ru, and everything in B-16's five languages and B-21's three are machine drafts; a still's file name
is "funny-stories-<name>" when the title has no Latin letters (seen in Step 73); what Safari
draws Yoruba's headings and stories in (Step 81, no WebKit here); the 5 s video of a Hebrew or Persian story is unseen since Step 73 gave it the story's
direction (unit tests only); ~~real
Funny One icons~~ drawn in Step 87, live and A3 passed 2026-10-20; T-7.1's iPhone
install leg (closes Gate 7), now run together with B-14's device list on a borrowed iPhone; B-8
— answered for Funny Multi's TWA (no warning, Step 59), open for a direct PWA/WebAPK install
and for Funny One's app (T-FO-7.1 records it); whether to delete the unused 32-bit JDK at
`~/.bubblewrap/jdk/` (1.1 GB; asked twice, no answer — leave it until the owner brings it up);
the Arm VM retry; Caddy's "Caddyfile input is not formatted" warning (`caddy fmt` would settle
it); a cosmetic "Render" sweep in code comments; the stray T-4.2 comment, now at
`packages/shared/src/prompt.ts:81`; ~~a mid-game reload-on-update risk in both clients'
`swReload.ts`~~ fixed in Step 94 (B-26); a Funny Multi deploy still ends every room in
progress, since rooms live in the server's memory and `ship.sh` replaces its container — filed
as **B-27** (Step 94), not scheduled; until then deploy it at a quiet hour, read from the
server's log first; all non-`en`/`ru` `home.title`s in both clients await native-speaker review;
whether CI should run `npm audit` (owner decision — a local gate today); a script enforcing
Step 53's audit rule (optional, not approved); Tailwind 4 and typescript-eslint 8 as tasks of
their own (Tailwind 4 raises the browser floor — a product decision; since Step 94 no audit
finding depends on it); B-1b — whether the landing page should host one privacy policy
instead of each game's own root; a `GET /api/stats` on the landing page's host answers with
Funny Multi's app (harmless, Step 72); design §10.2's 2 s vs the code's 1.5 s "Copied!" (Step
47); a player's report of an unfit library picture goes on `BLOCKED_PICTURES` the same way
(Step 68); since Step 88 either game can start in a language low in its flag list, and ~~the
pressed flag is not scrolled into view~~ fixed in Step 91; ~~the landing page has no Korean
`keep-all` rule, so its Korean may still break mid-word (Step 88 changed only the games)~~ fixed
in Step 91; a multi-language room's invite (`&multi=1`) also names the room's language
(`LobbyScreen.tsx:52`), which wins over the joiner's phone, so a Korean phone opens the join
screen in the room's language and its player picks Korean by hand — whether such an invite should
leave the joiner's phone language instead (Step 88); `npm audit`'s two accepted exceptions —
~~GHSA-gcqx-w48m-w2h4 (`deepmerge`, dev-only via `vite-plugin-pwa`, Step 95)~~ gone from the
tree, seen in Step 112 — Step 99's GHSA-g3hv-75wg-m249 and GHSA-3g3m-2fjr-6pw4 (`minimatch` and
`glob`, dev-only since Step 102) — drop each once a non-breaking fix exists; ~~`funny-one`'s GitHub repository
has no description, unlike `funny-stories` (Step 96) — a one-line `gh repo edit`, the owner's
wording~~ done in Step 97.


## Step 113 (follow-up) — model pins and the playbook moved to the 5.5 generation (2026-11-20)

No code changed: three Markdown files in the working tree, no task opened or closed. Typecheck,
lint, `npm test` and `npm audit` are not applicable — nothing they check moved; `format:check`
ran clean on the tree.

**Shipped:**

- **`/morning`** now pins `claude-opus-5-5` (was `claude-opus-5`) and **`/endsession`**
  `claude-sonnet-5-5` (was `claude-sonnet-5`) — the Sonnet tier stays on purpose; the newest
  Sonnet costs the same.
- **`docs/MODEL_PLAYBOOK.md`** moved to the same generation, prices as of 2026-11: Opus 5.5
  $4/$20; Fable 5.2 $8/$40 as the escalation; Sonnet 5.5 $2/$10; Haiku 5.5 $0.10/$0.50 up to 100K
  tokens ($0.50/$2.50 beyond) for mechanical chores. One line added under the effort table: Opus
  5.5's API default effort is medium (Opus 5's was high), so check the session's effort before
  relying on the table.

**Owed:** the owner's pick on Haiku — the playbook's chores row moved from `claude-haiku-4-5`
($1/$5) to `claude-haiku-5-5`; revert that one cell to keep 4.5.

~~RESUME HERE (2026-11-20, after Step 113; its one commit is this record — the log, the two
commands and the playbook only, no code changed)~~ — carried into Step 114's note below; its
text is kept as written. Nothing new is owed by this step beyond its
Haiku line above. **Everything else is unchanged from Step 112's note above** — the agent's
next step (B-29's D3 re-run once its auth is settled), the owner's three B-29 decisions (the
29 November target, D3's auth, the 25 options' freeze), the live-badge look, and Funny Multi's
trader confirmation before 1 Feb 2027.

## Step 114 (task B-29) — D3 done: 28 test pictures, four fragments re-worded, the 25 drawn options frozen (2026-11-20)

**Owner decisions, 2026-11-20 (`/morning`):** **1A** — B-29's free half (the Christmas words,
the golden story, the `?pack=x26` landing variant, no price shown) ships 29 November; the paid
code and the rails switch on by about 10 December. **2B** — a scoped Cloudflare API token in a
file on this PC (location in the agent's memory), made by the owner: user token `funnyone-ai`,
Workers AI Edit + Read, Workers Scripts Edit, Account Settings Read, all IPs, expiring
18 February 2027; it sees exactly one account. **3B** — D3 widened by five scenes that draw each
of the 20 scene fragments once; the 25 drawn options frozen right after the owner approves.
**4A** — Haiku 5.5 stays in the playbook, closing Step 113's owed line. After the pictures, the
owner's pick **A**: the Snow Maiden in a fur hat (below).

**Shipped:**

- **D3 run, three re-test rounds, 28 pictures, nothing deployed.** The Step 109 throwaway script
  (`d3-run.mjs`, kept outside the repo) runs the real `cloudflare/worker.js` under a pinned
  `wrangler@4.160.1 dev` on 5189 (inspector 5182, both in `machine/ports.md`) with a throwaway
  `wrangler.d3.toml`: `[ai]` remote, so real Flux Schnell; R2 simulated on disk (`--persist-to`,
  bucket `d3-local-only`); a random Worker secret per run. The committed `wrangler.toml` and
  production's `[ai]`-off posture are untouched (Play's AI-content policy, B-1e). Auth is the 2B
  token; the shell's ambient `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` belong to another
  project and are stripped, the account id read from the token's one account. Every picture
  1024 × 1024 JPEG in 2.3–4.7 s, its key the prompt's SHA-256 as DD-4 has it. ≈ 2 cents at list
  price.
- **The first ten: seven passed.** Five aftermaths (place *i* with ending *i*) and five scenes
  (each who, with, where and did fragment once; scene 1 the 495-character worst case). The two
  subjects never merged; the gnome's hat drew orange; the feast table showed cakes and fruit,
  no meat. Failed: the **tangled lights** (hung on purpose, not tangled) and the **empty sack**
  (drawn full, beside an unreadable scribbled note) — each drawn again from a fresh cache with
  the same words and failing the same way, so the wording, not luck; and the **snowman with the
  Snow Maiden**, who together drew close to a famous film's snowman and ice princess, a risk for
  a paid pack.
- **Four fragments re-worded in `packages/shared/src/packs/chr26/options.ts`,** each tried in
  two or three places first (by swapping the text into prompts built from the real ids):
  `end.chr26-tangled-lights` → "a giant tangled heap of fairy lights dumped on the ground, wires
  sprawling everywhere" (3 of 3 strong; an earlier try, "a giant knotted ball … as big as a
  sofa", drew a literal sofa); `end.chr26-empty-sack` → "an empty, crumpled gift sack lying flat
  on the ground with a small sealed envelope on it" (the envelope stands for the polite note
  with no lettering to garble); `who.chr26-snowman` → "a snowman with a bucket on its head and a
  red striped scarf"; `with.chr26-sleeping-snow-maiden` → "a sleeping snow maiden in a blue fur
  coat and fur hat" — the owner's pick A over a crown (still echoed the film) and a kokoshnik
  (the clearest Snow Maiden, but reads as Russian to Ukrainian buyers, and 55 characters would
  have cost one of headroom). Worst case unchanged, 495/500, so `prompt.test.ts` keeps
  `.toBe(5)`. The ids, and the en and ru display texts, are unchanged — the texts still fit.
  The file's header records the change and the final freeze; the built prompts were checked to
  be byte-identical to the ones drawn in the test.
- **The 25 drawn options are frozen for good** (3B): the batch draws exactly these fragments.

**Known artefacts, for the batch's own review:** a fake signature or watermark in about 1
picture in 4 (Flux Schnell's, already accepted in the base library); small passers-by behind 2
of 4 snowy-square endings. Flag and redraw — which needs a way past the prompt-hash cache,
to settle in the batch script.

**Gates:** typecheck 0, lint 0, format:check clean; `npm test` 1704/1704 across 6 workspaces
(447 funny-family-site, 397 funny-multi-client, 330 funny-multi-server, 178 funny-one-client,
299 shared, 53 cloudflare) — the first run, from a lower-case `c:` working directory, failed
every suite at once ("Vitest failed to find the runner", Step 88's known cause), and the same
run from `C:` passed; `npm audit --omit=dev` 0, full `npm audit` 9 moderate under exactly the two
accepted ids (GHSA-3g3m-2fjr-6pw4 glob, GHSA-g3hv-75wg-m249 minimatch); CI pending the push.

**Owed:** the owner's own eyes on the live Play badge (Step 112); Funny Multi's app-level trader
confirmation before 1 Feb 2027.

~~RESUME HERE (2026-11-21, after Step 114; not yet pushed)~~ — pushed as `ff551ea`, CI green
(run 44741969430); carried into Step 115's note below; its text is kept as written. **B-29's D3
is done and the 25 drawn options are frozen.** **Next, the agent's — B-29's free half for
29 November (1A):** the 650-picture batch on the paid Workers AI day (5⁴ = 625 scenes + 25 aftermaths, WebP; the 2B
token gains Workers R2 Storage Edit if the batch writes the real bucket; a redraw path past the
prompt-hash cache for the fake-signature pictures), the other 18 languages' machine drafts,
packs in rooms (the golden story, the Christmas when/why/ending words in a free room), the
`?pack=x26` landing variant — deployed before 29 November at a quiet hour. Then the paid code
and the rails (PayID, Lightning, Sponsors) by about 10 December. **Owed, the owner's:** the
live-badge look; Funny Multi's trader confirmation before 1 Feb 2027; for the rails, the
Sponsors tier and webhook and the Lightning service (B-29's *Owed before building*).

## Step 115 (task B-29) — two golden stories and the edition's end dates (2026-11-21)

No code changed: three steering files and this log. Typecheck, lint, `npm test` and `npm audit`
are not applicable — nothing they check moved; `format:check` ran clean on the tree.

**Owner decisions, 2026-11-21,** on the agent's options after the funnel was explained: a second
golden story (A one everywhere; B one for 3–5 players and two for 6–7, the agent's pick; C two
everywhere) and an end date (the free part on 1 July 2027; the paid pack A never expiring, the
agent's pick, or B dated, 1 August safer than 1 July). **1C** — two golden stories in every
free game, at every room size, so a room of 3 sees 2 of its 3 stories fully Christmas and a
room of 7 two in seven. **Free yes** — the free Christmas part (the slice and the golden
stories) ends 1 July 2027, on the agent's condition that `/x26` and the QR on shared
golden-story downloads keep leading to a working page. **Paid B, 1 August** — a code works
until 1 August 2027, covering Australia's Christmas-in-July parties.

**Shipped:**

- **`steering/tasks.md`:** B-29's *Decisions 2026-11-21* — the two golden stories with their
  lobby, end-of-game and download texts ("two Christmas stories", "until 1 August 2027", ru
  «до 1 августа 2027»); the free part's end; one server-checked date on the pack and none
  inside the code, so the code format and D4's 16-character reference stand; the date shown
  before paying (pay card, pay page, Sponsors tier, refund policy); a remembered code saying
  the edition has ended. Superseded markers on the four places the decisions change:
  *Product*'s "never expires", *Funnel*'s "forever", 2026-11-05's "one golden story" and its
  *Screens*.
- **`steering/requirements.md`:** FM-PACK-4 says two golden stories; new **FM-PACK-6** holds the
  dates; D-6(e) amended; the FM-PACK source row cites 2026-11-21.
- **`steering/design.md` §4.4:** two golden stories and a *Dated* bullet. Two stale figures
  corrected in passing, measured on the built prompts: the worst-case scene prompt is 495 of
  500 since Step 109 (§4.4 still said 481, and both §4.4 and §7.1 said 19 of headroom, now 5),
  the worst-case aftermath 281 since Step 114's re-wordings (was 263).

**The agent's two proposals, confirmed by the owner the same day:** each date is the last day,
honoured through the whole of it anywhere on Earth — the free part until 1 July 2027, the paid
pack until 1 August 2027 (cut-offs noon UTC the next day); sales stop with the free part on
1 July 2027, so every buyer gets at least a month, and the agent retires chr26's Sponsors tier
that day — that tier only, Sponsors staying a support rail (D-6). GitHub's GraphQL API has the
call, `retireSponsorsTier` (checked by introspection); how it runs on the day is settled with
the rails.

**Gates:** `format:check` clean on the final tree; typecheck, lint, `npm test` and `npm audit`
not applicable — no code or dependency moved, and no test reads the steering files; CI pending
the push.

**Owed:** the build of these decisions, in the packs-in-rooms and rails steps — two golden
stories, the two server-checked dates, `/x26`'s ended page, a remembered code's ended state,
the date on every pay screen. Dated, all in B-29's block: 1 July 2027 the free part switches
off, sales stop and chr26's Sponsors tier is retired; 1 August 2027 a code ends. The owner's
lines are unchanged from Step 114: the live-badge look; Funny Multi's trader confirmation
before 1 Feb 2027.

~~RESUME HERE (2026-11-21, after Step 115; not yet pushed)~~ — pushed as `40684eb`, CI green
(run 44754549171); carried into Step 116's note below; its text is kept as written. Step 114 is pushed and green
(`ff551ea`). **Next, Step 116 (the agent's) — B-29's free half for 29 November (1A), as Step
114's note has it:** the 650-picture batch on the paid Workers AI day (the 2B token gains
Workers R2 Storage Edit if it writes the real bucket; a redraw path past the prompt-hash cache),
the other 18 languages' machine drafts, packs in rooms — now **two golden stories** and
FM-PACK-6's two dates, with `schema.ts`'s comments — and the `?pack=x26` landing variant,
deployed before 29 November at a quiet hour. Then the paid code and the rails by about
10 December, the date on every pay screen, and how the agent retires chr26's Sponsors tier on
1 July 2027. **Owed, the owner's:** the live-badge look; Funny Multi's trader confirmation
before 1 Feb 2027; for the rails, the Sponsors tier (its text naming 1 August 2027) and webhook
and the Lightning service.

## Step 116 (task B-29) — the chr26 batch: all 650 pictures in the real bucket (2026-11-21)

**Owner decisions, 2026-11-21 (`/morning`),** on the agent's plan to split B-29's free half into
five steps (116 the batch, 117 packs in rooms, 118 the other 18 languages, 119 the `?pack=x26`
landing variant and `/x26`, 120 the deploy): **1A** — the batch writes the real bucket with the
2B token, Workers R2 Storage Edit added for it and removed after; **2A** — the agent reviews all
650 and redraws every fake signature or watermark, aftermath passer-by, merged pair and lost
costume, the owner approving one summary sheet; **3A** — every new room in the edition's 20
languages is a Christmas room, with a host switch; **4A** — the room's language decides, and a
player whose language has no Christmas texts (ar, he, fa) reads the pack in English; **5A** — no
price in the free half, a golden story's download carrying "Christmas 2026 edition" and a QR to
`/x26`. Later the same day: **A** — up to three more draws for the 52 still failing after three
redraws, then a cut for any still signed; **A** again for the last four (A02, A04, S229, S604) —
up to five more draws each, the first clean one kept, else the least flawed. All in B-29's block.

**Owner ops, in order:** R2 Edit added to the `funnyone-ai` token; **Workers Paid** bought
(US$5 a month — the free Workers AI allowance covers about 50 pictures a day); after the batch,
R2 Edit removed (checked from the PC without printing the token: R2 answers 403 "Authentication
error", Workers AI 200, the token active) and Workers Paid cancelled, running out on
3 December 2026.

**Shipped:**

- **`cloudflare/packbatch.mjs`** (`npm run packbatch -w cloudflare -- <command>`): `plan`,
  `status [--restore]`, `draw`, `redraw N…`, `crop N[:K]…`, `keep N:K…`, `sheets`. It builds the
  625 scene and 25 aftermath prompts with `@funny/shared`'s own builders and takes each key from
  production's `worker.js` run in process, so a stored picture sits exactly where the game will
  ask (`i/<sha256>.png`). It draws through a local `wrangler@4.160.1 dev` of
  **`packbatch-worker.js`** — never deployed — on 5189 (inspector 5182, D3's pair in
  `machine/ports.md`), with Workers AI and R2 both remote, from a config written to a temp
  folder outside the repo; production's `[ai]`-off posture is untouched (B-1e). The shell's
  ambient `CLOUDFLARE_*` variables are replaced for the wrangler child only. A manifest in the
  gitignored `.picture-review/packs/chr26/` makes every run resumable; four pictures in flight,
  retries on passing errors, a clean stop on a fatal one (an exhausted allowance among them). A
  redraw overwrites its own key and moves the earlier draw to `rejected/<n>.draw<K>.webp`;
  `crop` and `keep` can take an earlier draw (`S197:1`), and a cut or kept copy is never cut
  again or overwritten.
- **Windows hardening, after round 1 crashed** on `EPERM` saving the manifest (a file briefly
  held, likely Avast or a file watcher): renames retry for about two seconds, and a new draw
  replaces the local copy only after the bucket has it, so the local copy always matches the
  bucket.
- **`scripts/picture-review/packimages.py`**, Pillow from the gitignored picture-review venv:
  `encode` (WebP quality 82, method 6 — 54–252 KB a picture, 112 KB on average, ≈ 6× smaller
  than the model's JPEG), `crop` (the bottom tenth and half as much from each side, scaled back
  to 1024 × 1024), `keep` (a byte copy, no second lossy encode) and review `sheets` (a grid per
  character pair and the bottom strips at half size). Pillow, not `sharp`: the safety check
  refused a new npm package, so the `npm audit` gate is untouched.
- **Tests:** `cloudflare/packbatch.test.js`, 35 (the cloudflare workspace 53 → 88).
- **`packages/shared/src/prompt.ts`** and **design §4.4:** `AFTERMATH_SKELETON` and
  `AFTERMATH_STYLE_SUFFIX` are **locked** — every stored aftermath is filed under their hash;
  §4.4 gains the batch's bullet (WebP under a `.png` key, a redraw final only before any public
  GET as `/i/` is cached immutable, the cut and the keep, no picture can be dropped) and 4A,
  closing its open point on mixed-language rooms. **`cloudflare/package.json`:** the
  `packbatch` script and its pre-script.

**The batch:** 650 pictures from **1,345 draws** — 650, then redraw rounds of 307, 172, 88, 52,
35, 26 and 15 — ≈ **US$2.82** of Workers AI (Flux Schnell ≈ US$0.0021 a draw) on top of the
month of Workers Paid. Reviewer subagents checked the per-pair grids and the bottom strips,
the agent spot-checking their calls; a second pass, which the first
reviewers were not asked for, looked for religious symbols, meat and alcohol (the pack is
secular): wall crosses (S065, S440 and six more) and church spires (S002, S452, A01) were
redrawn; S205's crescent on a shop sign was kept, as it reads as a moon. **Flux Schnell signed
about one draw in two** (Step 114 saw one in four), and a fresh draw was no less likely to be
signed — hence the cut. **Outcome:** 630 stored as last drawn, 30 of them with a minor flaw let
through (a snowman in a top hat the commonest); **19 cut**, 14 from their latest draw and 5 from
an earlier one whose only fault was the signature (S116 draw 1, S197 1, S299 4, S354 6, S624 5);
**A02** (the tangled lights) keeps its 9th draw of 12 uncut — one tiny passer-by at a shop
window — as no draw came out empty. Of the last four, A04's 12th draw was clean (the red shape
by its door a postbox); S229 and S604 signed, then cut. The owner approved the summary sheet
(the cut pictures) and the overview of all 650.

**Verified:** `status` — 650/650 in the bucket, none missing; S001, S197 and A02 fetched from the
public Worker (`/i/<key>.png`): 200 `image/webp`, each byte-identical to the local copy.

**Known artefacts, for the next pack's prompts:** a cocoa mug "watching TV" melts into the TV in
most draws; town-square aftermaths draw passers-by, steeples and crosses; a snow maiden can come
out old.

**Gates:** typecheck 0, lint 0 (the cloudflare files are eslint-ignored, as before),
format:check clean; `npm test` 1739/1739 across 6 workspaces (447 funny-family-site, 397
funny-multi-client, 330 funny-multi-server, 178 funny-one-client, 299 shared, 88 cloudflare) —
the first run, with `npm audit` running alongside, hit 14 vitest worker-start timeouts in
funny-one-client (every test that ran passed); the same command alone passed in full.
`npm audit --omit=dev` 0; full `npm audit` 9 moderate under exactly the two accepted ids
(GHSA-3g3m-2fjr-6pw4 glob, GHSA-g3hv-75wg-m249 minimatch); CI pending the push.

**Owed:** nothing of this step's. The owner's lines are unchanged: the live-badge look; Funny
Multi's trader confirmation before 1 Feb 2027.

**Follow-up, the same day:** the pushed `packbatch.mjs` (`2d4a149`, CI green, run 44866760548)
named the token file's path, against Step 86's rule for the public repo; the agent caught it
after the push. The script now takes the path from `PACKBATCH_TOKEN_FILE` (location in the
agent's memory) and stops with a plain message when it is unset; the path stays in
`2d4a149`'s history, as earlier paths stay in the history before Step 86. Gates on the fix:
typecheck 0, lint 0, format:check clean, `npm test` 1739/1739 across the 6 workspaces,
`npm audit --omit=dev` 0; CI pending the push.

~~RESUME HERE (2026-11-21, after Step 116; its follow-up not yet pushed)~~ — the follow-up
pushed as `9cfca32`, CI green (run 44867650484); carried into Step 117's note.

## Step 117 (task B-29) — packs in rooms (2026-11-21)

**Owner decisions, 2026-11-21 (`/morning`), on Step 117's plan:** **D1 A** — the share video
shows the scene, then the ending: a golden story's aftermath picture, a text card for every
other Christmas story; no sound (sleigh bells come with the paid half). **D2 A** — the Christmas
funnel counts from this step: a game in a room offered the stories (switch on or off) and a
golden story's cartoon seen, per language; landing views with Step 119, the payment steps with
the paid half. **D3 A** — Christmas rooms are on from the deploy (Step 120), with no
server-checked start date; `PACK_ROOMS=off` in the VM's .env is the lever. All in B-29's block.

**Shipped:**

- **Shared** (`packs/index.ts`, `packs/schema.ts`, `events.ts`): `packForRoom(language, now)` —
  the first pack that names the room's language, has its texts in it and is still free
  (FM-PACK-6, `cutoffOf`'s "last day anywhere on Earth"); `freeGameContents` — two golden stories
  at random (1C), `full`, the rest the `slice`; `isGolden`; `optionTexts(lang)` reads a pack's
  words in English where the language has none (4A). Wire: `room:setPack {on}` (host, lobby
  only), `LobbyUpdatePayload.pack`, `round:start.content` per player, `reveal:start.content`,
  `reveal:pictureReady.ending`, gallery entries with their content and ending. `schema.ts`'s
  comments say two golden stories.
- **Server** (`rooms.ts`, `game.ts`, `index.ts`): `packOffer` gives a new room its pack, on;
  `PACK_ROOMS=off` makes every new room ordinary (and is this workspace's test default, the pack
  suites turning it back on). At each game start the contents are drawn afresh — "one more game"
  included — and FM-PACK-6 is checked again, for a lobby left open across the cut-off. Each
  player gets the options of the story it writes; picks and bot fills are checked against
  `optionsFor(slot, content)` (a pack slot of 5 can run out of unused ids in a room of 6–7: the
  draw then repeats one rather than throwing). A golden story's aftermath is asked for after its
  scene and sent with it — an `/exists` hit on the stored 25, no cap slot; any failure leaves it
  null and the client shows the card. The gallery lists the golden stories last.
- **Client:** the lobby's line "🔔 This game has two Christmas stories" (ru «🔔 В этой игре две
  новогодние истории») for everyone and the host's switch "Play with the Christmas 2026 stories"
  (ru «Играть с историями «Новый год 2027»»); the round screen offers each story's own options;
  reveal and gallery show "🔔 A Christmas story" on a golden story and the ending under the scene
  (new `StoryEnding.tsx`: the picture, or the ending as a card); `endingText` in
  `storyLanguage.ts`. **Downloads:** a golden story's still stacks the ending under the scene
  (best-effort: without it, the plain still); the video stays 5 s and silent, the ending fading
  in at 2.5 s (a card for the slice); a golden story's footer reads "Christmas 2026 edition" with
  a QR to `/x26` on the website, the landing page inside the Android app (`?shell=android`, kept
  in sessionStorage; `landingUrl.ts` `footerTarget`). No price anywhere, no room or unlock code
  in any file (tested).
- **Funnel** (D2 A): `xm_game` (`t` on/off, the switch as it stood when the first round began)
  and `xm_gold`, once per page load each, website only; the server's allowlist takes them (its
  header's count of combinations, already stale, now 86 a language a day); `/stats/` gains "The
  Christmas 2026 edition", per language. **Privacy page** (`deploy/origin-root/funny37/`): the
  two counts named in all 23 languages, dated 2026-11-21, with a test on en and ru.
- **Interface lines:** 6 new keys in all 23 catalogues — en and ru the agent's, the other 21
  machine drafts on B-3's pile.
- **Docs:** design §4.4 "In rooms" and "On the client", §5's amendment, §11's `PACK_ROOMS` row;
  B-29's Step 117 line in tasks.md.
- **Tests:** 1739 → 1840 — shared 299 → 317, server 330 → 358 (new `game.pack.test.ts` and
  `pack.socket.test.ts`, the latter over real sockets), client 397 → 451, family site 447 → 448.

**Language reach today:** only **en and ru** rooms are offered the pack — `packForRoom` needs a
language's own texts, and the other 18 of the edition's 20 come with Step 118. A German room is
an ordinary room until then; an ar, he or fa room never gets one.

**Verified in the browser** (`.screens/step117-check.mjs`, gitignored: the production build on
3000, the real `cloudflare/worker.js` stand-in on 5185 over the live library, Chromium at
360 × 740; every run `problems: []`, no console errors, every picture a library hit):

- **A, an en room of 3, pack on:** the host sees the line and the checked switch, guests the line
  only; every round mixes two golden stories and one slice, and every player's options match
  `optionsFor` (5 pack options, or 10 base in a slice's base slots). Golden reveals: badge and
  a decoded ending picture; the slice: a card ("🔔 The Christmas tree fell over, very slowly").
  Gallery: the slice, then the two golden stories. Downloads: a golden still on the web — scene
  and ending, "Christmas 2026 edition", `www.funny-family.oursharedcode.com/x26`; the same with
  `?shell=android` — the landing address; a slice still; the video — the scene at 1 s, the
  ending at 4 s (ffmpeg frames), the edition's footer. File names carry no room code.
- **B, switch off:** no line; every story base, no badge, no card.
- **C, a ru room:** the ru lines, the pack words in Russian, golden endings drawn, the slice's
  card «🔔 Дед Мороз оставил только пустой мешок и вежливую записку».
- **D:** ar and de lobbies — no line, no switch, pack null.
- **E, an en room with a ru and an ar player:** all see the line, only the host the switch; the
  ru player reads the pack in Russian, the ar player in English (4A) on an RTL screen — the
  English runs sit in the right order inside the Arabic sentence, punctuation where Arabic puts
  it.
- **Found and fixed in the browser:** the reveal's Continue button floats 20vh up and covered the
  ending card's words; a spacer under a card (not under a picture) lets the card scroll clear of
  it, with a test.

**Gates:** typecheck 0, lint 0, format:check clean; `npm test` 1840/1840 across 6 workspaces
(448 funny-family-site, 451 funny-multi-client, 358 funny-multi-server, 178 funny-one-client,
317 shared, 88 cloudflare); `npm audit --omit=dev` 0; full `npm audit` 9 moderate under exactly
the two accepted ids (GHSA-3g3m-2fjr-6pw4 glob, GHSA-g3hv-75wg-m249 minimatch); CI pending the
push.

**Owed:** nothing of this step's; the 21 machine-drafted interface lines join B-3's pile. The
owner's lines are unchanged.

~~RESUME HERE (2026-11-21, after Step 117; not yet pushed)~~ — pushed as `d23eaa9`, CI green
(run 44876809792); carried into Step 118's note. Its text, kept for the record:

**RESUME HERE (2026-11-21, after Step 117; not yet pushed).** Step 116 and its follow-up are
pushed and green (`9cfca32`). **Packs are in rooms, en and ru only until their texts exist.**
**Next, Step 118 (the agent's) — the other 18 languages' chr26 texts**, machine drafts of the
pack's words, so `packForRoom` offers the pack in all 20; then 119 the `?pack=x26` landing variant and `/x26` (its landing views counted, D2
A), 120 the deploy at a quiet hour before 29 November (rooms on from then, D3 A). If 117–119 are
not passing by Friday 27 November, the owner chooses between 6 December and a smaller launch.
Then the paid code and the rails by about 10 December, the date on every pay screen, and how
the agent retires chr26's Sponsors tier on 1 July 2027. **Owed, the owner's:** the live-badge
look; Funny Multi's trader confirmation before 1 Feb 2027; for the rails, the Sponsors tier (its
text naming 1 August 2027) and webhook and the Lightning service.

## Step 118 (task B-29) — the chr26 texts in the other 18 languages (2026-11-21)

**Owner decisions, 2026-11-21 (`/morning`), on Step 118's plan:** **D1 A** — the German ending
card shows the template's whole last sentence, «Am Ende endete es mit …», since a German ending
is a dative phrase and not a sentence. **D2 A** — the Ukrainian snow maiden is «Сніжинка»
('зі сплячою Сніжинкою'). Both in B-29's block.

**Shipped:**

- **18 text files** in `packages/shared/src/packs/chr26/text/`: de, fr, it, es-es, es-419,
  pt-br, uk, ko, ja, zh, yue, id, sw, yo, hi, ta, te, bn — 35 display texts each, 630 in all,
  machine-drafted with B-29's brief (local glosses, not translations: Reyes, Befana, Святий
  Миколай, サンタさん, 圣诞老人, Baba Krismasi, Bàbá Kérésìmesì …), each opening with a
  `needs-<code>-review` header and notes on its base template's slot rules. Ids and English
  prompt fragments untouched (the 650 pictures are drawn).
- **`chr26/text/index.ts`:** `CHR26_TEXTS` typed by every authored language but ar, he and fa,
  so a missing language fails to compile. `packForRoom` now offers the pack in all 20 of the
  edition's languages; its comment says the text check now guards the next pack.
- **German card** (D1 A): `endingText` in `storyLanguage.ts` returns the template's last
  sentence for `de` (`SENTENCE_CARD_LANGUAGES`); every other language still shows the ending as
  written, first letter capitalised. One function feeds the reveal, the gallery, the still, the
  video and recordWobble.
- **Tests:** shared 317 → 447 — every language present and equal to `CHR26_LANGUAGES`; NFC; no
  punctuation of its own at the end; no combining U+0323 in Yoruba; a per-language table of slot
  shapes (the word the template already supplies is not repeated, the connectives and verb
  endings the base templates need: id/sw/yo slot 5, ko, ja, zh, yue, hi, ta, te, bn …); uk slots
  0–4 carry no comma. Server `game.pack.test.ts`: a room in en, ru, de, ja or yo is offered the
  pack, ar, he and fa rooms are not. Client 451 → 454: `endingText` for en, uk, de and the
  empty ending.
- **Docs:** design §4.4 "Languages and texts" (20 languages, the German card); tasks.md —
  B-29's fourth set of decisions, the Step 118 line, and the 18 × 35 texts added to B-3's list.

**Verified in the browser** (`.screens/step118-check.mjs`, gitignored: production build on 3000,
the real `cloudflare/worker.js` stand-in on 5185 over the live library, Chromium at 360 × 740;
`problems: []`, no overflow, every picture a library hit): a full three-player game in each of
de, es-es, uk, ja, ta and yo — the offer in the lobby, every round's options equal to
`optionsFor` in that language, two golden stories and one slice per round, golden stories last
in the gallery, ending pictures decoded, the slice's card in the language's own words; stills
and, for de, the 5 s video (the card at the end: «Am Ende endete es mit einem Weihnachtsbaum,
der ganz langsam umkippte»); Tamil wraps cleanly at 360 px, Yoruba's accents render in the
downloaded still. ar, he and fa lobbies: no line, no switch, `pack: null`. An en multi-language
room with a de and a uk player: each reads the pack in its own language, the en player in
English.

**Gates:** typecheck 0, lint 0, format:check clean; `npm test` 1973/1973 across 6 workspaces
(448 funny-family-site, 454 funny-multi-client, 358 funny-multi-server, 178 funny-one-client,
447 shared, 88 cloudflare); full `npm audit` 9 moderate under exactly the two accepted ids
(GHSA-3g3m-2fjr-6pw4 glob, GHSA-g3hv-75wg-m249 minimatch); CI pending the push.

**Owed:** the 18 × 35 texts go to B-3's native review (the agent's drafts are not checked by a
speaker). Seen, not caused by this step: **(1)** a nickname must be 3 characters or more
(`HomeScreen.tsx`), so a two-character Japanese or Chinese name such as ゆい cannot create a
room — for the owner to decide; **(2)** German and Ukrainian stories lack the comma before
«um … zu», «weil», «щоб», «бо» (the base pools do the same; for B-3's review); **(3)** the
downloaded Japanese still draws the kanji heavier than the kana (a font fallback). B-29 stays
open: Steps 119–120 and the paid half remain.

~~RESUME HERE (2026-11-21, after Step 118; not yet pushed)~~ — pushed as `6808df9`, CI green
(run 44883774100); carried into Step 119's note. Its text, kept for the record:

**RESUME HERE (2026-11-21, after Step 118; not yet pushed).** Step 117 is pushed and green
(`d23eaa9`, CI run 44876809792). **Packs are offered in all 20 of chr26's languages.**
**Next, Step 119 (the agent's) — the `?pack=x26` landing variant and `/x26`**, its landing
views counted (D2 A); then 120, the deploy at a quiet hour before 29 November (rooms on from
then, D3 A; `PACK_ROOMS=off` in the VM's .env is the lever). If 117–119 are not passing by
Friday 27 November, the owner chooses between 6 December and a smaller launch. Then the paid
code and the rails by about 10 December, the date on every pay screen, and how the agent
retires chr26's Sponsors tier on 1 July 2027. **Owed, the owner's:** the live-badge look;
Funny Multi's trader confirmation before 1 Feb 2027; the nickname-length question above; for
the rails, the Sponsors tier (its text naming 1 August 2027) and webhook and the Lightning
service.

## Step 119 (task B-29) — the Christmas buttons on the landing page and `/x26` (2026-11-21)

**Owner decisions, 2026-11-21 (`/morning`), on Step 119's plan:** **D1 C** — every visitor to a
page in the edition's 20 languages sees the two Christmas buttons, from the deploy until 1 July
2027; no `?pack=x26` variant. **D2** — they say "Christmas stories — play free" from the deploy,
as soon as possible and before 29 November (the paid half swaps in "Christmas pack — try it
free"). **D3 A** (after the build) — the nickname minimum drops to 2 for everyone; built in Step
120. **The address is `/x26`** (after the build), not `/xmas`. All in B-29's block.

**Shipped:**

- **`xmasStrings.ts` (new):** `{play, ended}` for the 20 languages (en and ru the agent's, 18
  machine drafts on B-3's pile); `hasXmas` narrows a language to the edition's.
- **Landing page** (`render/page.ts`, `styles/landing.css`): a red button above the hero and one
  at the foot, a ringing bell and hopping letters (graphemes by `Intl.Segmenter`, each word kept
  whole; hi, bn, ta and te hop by word), still under reduced motion; both link to Funny Multi
  as `xm-top` / `xm-foot`, `hv` set to the page's design like the `fm` link (`main.ts`).
- **Cut-off** (`render/headScript.ts`): from 2027-07-02 12:00 UTC by the visitor's clock the
  head script sets `<html data-xmas="over">`, which hides the buttons — `"ended"` for a visitor
  sent by `/x26`, who reads instead that the edition has ended.
- **`/x26/`** (`render/extra.ts`, `prerender/site.ts`): an unlisted page whose inline script
  sends the visitor to their language's page (saved, else browser, else en) with `?from=xmas`;
  `client/track.ts` counts that visit's referrer as `xmas` and takes the mark off the address.
  Funny Multi's golden-story QR and printed URL (`landingUrl.ts`) now say `/x26`.
- **Analytics:** server `REFERRERS` + `xmas`, `HUB_TARGETS` + `xm-top`, `xm-foot` (94 keys per
  language a day). `/stats/`: the Christmas table gains "Landing visits from /x26" and
  "Christmas buttons clicked"; the buttons count among the clicks to Funny Multi in the tiles,
  the funnel and the A/B arms.
- **Ship script:** builds `x26/index.html`; live checks `/x26` → 308 `/x26/`, its mark, and the
  buttons on `/ru/`.
- **Docs:** design §4.4 "On the landing page"; tasks.md — B-29's fifth set of decisions, the
  `/x26` rename and the Step 119 line. Every `/xmas` and `?pack=chr26` in the repo (outside SRC
  and the archive) now reads `/x26` and `?pack=x26`.

**Verified in the browser** (`.screens/step119-check.mjs`, gitignored: production build on
5187, Chromium): the buttons on en, ru, de, ja, ta, yo and hi at 360 px, none on ar or he; no
overflow at 320 px in 12 languages (Tamil wraps to 4 lines); `hv` matches the design; both
designs at 1280 px; reduced motion stills them; `/xmas/` (before the rename) sends de-DE to
`/de/`, en-US to `/`, he-IL to `/he/` with the `xmas` referrer and the mark gone; after the
cut-off the buttons hide and the forwarded German visitor reads the ended note; one second
before, they show. The rename itself is covered by the tests.

**Gates:** typecheck 0, lint 0, format:check clean; `npm test` 2059/2059 across 6 workspaces
(533 funny-family-site, 454 funny-multi-client, 359 funny-multi-server, 178 funny-one-client,
447 shared, 88 cloudflare), re-run after the rename; `npm audit` 9 moderate under exactly the two
accepted ids (GHSA-3g3m-2fjr-6pw4 glob, GHSA-g3hv-75wg-m249 minimatch); CI pending the push.

**Owed:** the 18 machine-drafted lines join B-3's pile; Caddy's 308 for `/x26` is checked live
at the deploy. If one tab clicks both kinds of Funny Multi button, the A/B click total counts
both. B-29 stays open: Step 120 and the paid half remain.

~~RESUME HERE (2026-11-21, after Step 119; not yet pushed)~~ — pushed as `54e229c`, CI green
(run 44897773797); carried into Step 120's note. Its text, kept for the record:

**RESUME HERE (2026-11-21, after Step 119; not yet pushed).** Step 118 is pushed and green
(`6808df9`, CI run 44883774100). **The landing page carries the Christmas buttons; the address
is `/x26`.** **Next, Step 120 (the agent's) — D3 A's two-character nickname minimum** (the
client's check in `HomeScreen.tsx`, the server's `NICKNAME_MIN`, the FM requirement's "3–20
chars", tests), **then the deploy of Steps 117–120** — server, client and landing site — at a
quiet hour before 29 November (rooms on from then; `PACK_ROOMS=off` in the VM's .env is the
lever; the ship script checks `/x26`). Then the paid code and the rails by about 10 December,
the date on every pay screen, and how the agent retires chr26's Sponsors tier on 1 July 2027.
**Owed, the owner's:** the live-badge look; Funny Multi's trader confirmation before 1 Feb
2027; for the rails, the Sponsors tier (its text naming 1 August 2027) and webhook and the
Lightning service.

## Step 120 (task B-29) — the two-character nickname minimum (2026-11-21)

**Owner decision, 2026-11-21 (`/morning`), on Step 120's plan:** **D1 A** — the deploy of Steps
117–120 runs in this session, after the push and green CI, the server's log checked first for a
game in progress (B-27). In B-29's block as the sixth set.

**Shipped (D3 A of the fifth set):**

- **`packages/shared/src/nickname.ts` (new):** `NICKNAME_MIN = 2`, `NICKNAME_MAX = 20`, exported
  from `@funny/shared`. A character is a UTF-16 unit (`String.length`), the unit the field's
  `maxLength` counts, so one emoji on its own passes.
- **Server** (`rooms.ts`): `validateNickname` reads the shared pair; its message now says "at
  least 2 characters". The file's SRC-copy header notes the change.
- **Client** (`HomeScreen.tsx`): the Create and Join buttons and both fields' `maxLength` read
  the same pair — the drift Gate 2 once found the expensive way cannot recur.
- **Tests:** server — the bounds, Jo, ゆい, 王芳, 민수 and a padded Li taken, "a", " a " and 王
  refused, the message; on the wire, "a" refused on create (was "ab") and a ja room created by
  Jo and joined by ゆい, 王芳 and 민수. Client — the Create table (a, ab, ゆい, 王芳, 민수, 王)
  and Join for "a" and "Li".
- **Docs:** FM-CORE-4 and the free-text note in requirements.md say 2–20, with the amendment;
  ACCEPTANCE.md B2; the comment in `scripts/store-screens.mjs` (its names stay as they are);
  tasks.md — the sixth set of decisions and the Step 120 line.

**Verified in the browser** (`.screens/step120-check.mjs`, gitignored: production build, the
real server on 3000, Chromium at 360 px, ja interface): Create stays greyed for "", "a", " a "
and 王 and opens for Jo; Join stays greyed for "a"; ゆい, 王芳 and 민수 join Jo's room, every
lobby lists all four, the host's Start is enabled, and the server logs no `INVALID_NICKNAME`.

**Gates:** typecheck 0, lint 0, format:check clean; `npm test` 2073 across 6 workspaces (533
funny-family-site, 461 funny-multi-client, 366 funny-multi-server, 178 funny-one-client, 447
shared, 88 cloudflare). The laptop was loaded (CPU 77–95 % from other sessions), and each of
the two full runs lost one workspace to a timeout outside this step's code — the first, six
client files whose test workers failed to start; the second, one landing-page test over its
5 s limit. Each workspace then passed whole on its own. `npm audit` 9 moderate under exactly
the two accepted ids (GHSA-3g3m-2fjr-6pw4 glob, GHSA-g3hv-75wg-m249 minimatch); CI pending the
push.

**Owed:** the deploy of Steps 117–120 (D1 A), next in this session. B-29 stays open: the paid
half remains.

~~RESUME HERE (2026-11-21, after Step 120; not yet pushed)~~ — pushed as `f707819`, CI green
(run 44903068306); carried into Step 121's note. Its text, kept for the record:

**RESUME HERE (2026-11-21, after Step 120; not yet pushed).** Step 119 is pushed and green
(`54e229c`, CI run 44897773797). **Nicknames take 2–20 characters.** **Next — the deploy of
Steps 117–120 (D1 A),** this session once Step 120 is pushed and green: the server's log
checked first for a game in progress, then `deploy/ship.sh` and `deploy/ship-funny-family.sh`,
the running image against the commit, the scripts' live checks (`/x26` → 308); the owner's
phone check after (the landing page's red buttons, the Christmas switch in a new room's
lobby). Christmas rooms are on from then; `PACK_ROOMS=off` in the VM's .env is the lever.
Then the paid code and the rails by about 10 December, the date on every pay screen, and how
the agent retires chr26's Sponsors tier on 1 July 2027. **Owed, the owner's:** the live-badge
look; Funny Multi's trader confirmation before 1 Feb 2027; for the rails, the Sponsors tier
(its text naming 1 August 2027) and webhook and the Lightning service.

## Step 121 (task B-29) — Steps 117–120 deployed; the ship scripts' null device (2026-11-21)

**Owner request, 2026-11-21:** "push and deploy" — Step 120 pushed as `f707819`, CI green (run
44903068306), then the deploy of Steps 117–120 under D1 A.

**Before the deploy (B-27):** the server's log (`docker logs funny-funny-multi-1`) showed no
"socket connected" line in the 24 hours before, so no game was cut off. SSH first timed out:
the home IP had changed, and `deploy/oci/network.py` re-pointed the port-22 rule.

**Deployed:**

- **Server and Funny Multi client** (`deploy/ship.sh`): image `funny-multi:f707819`, built here,
  streamed to the VM. The running container's image matches that tag, runs node v22.23.5, and
  the script's checks pass — `/health` `{"ok":true}`, `assetlinks.json` 200, `/privacy` the
  policy, the old address's 301. The live client bundle is the build's (`index-DZugWJBE.js`);
  the server log shows no error line. `PACK_ROOMS` is not set in the VM's .env, so Christmas
  rooms are on.
- **Landing page** (`deploy/ship-funny-family.sh`): every check passes, `/x26` → 308 `/x26/`
  included; the en page carries `xm-top` and `xm-foot`, the ar page neither (chr26 has no ar).

**Fixed — the ship scripts' null device.** The landing script's first run failed its own check
(`/x26 -> 308` with no address) though the site was right (`Location: /x26/`). The scripts set
`MSYS_NO_PATHCONV=1`, which also hands `/dev/null` to Git Bash's native Windows curl as a path
it cannot open; on a response with a body curl then stops before `%{redirect_url}` is filled.
All three scripts (`ship.sh`, `ship-funny-family.sh`, `ship-funny-one.sh`) now discard bodies
to `$DEVNULL` — `NUL` under Git Bash, `/dev/null` elsewhere. The re-run passed whole.

**Gates:** the change is three shell scripts: `bash -n` on each, format:check clean; the landing
script's re-run is the live test. typecheck, lint and `npm test` untouched since Step 120's
green run; `npm audit` unchanged (the two accepted ids); CI pending the push.

**Owed, the owner's:** the phone check — the red Christmas buttons on the landing page (en and
ru), and the Christmas switch in a new Funny Multi room's lobby. B-29 stays open: the paid half
remains.

~~RESUME HERE (2026-11-21, after Step 121; not yet pushed)~~ — pushed as `4b99d64`, CI green
(run 44904743259), and its phone check passed (the owner, 2026-11-22: "ok"); carried into Step
122's note. Its text, kept for the record:

**RESUME HERE (2026-11-21, after Step 121; not yet pushed).** Step 120 is pushed and green
(`f707819`, CI run 44903068306). **Steps 117–120 are live: Christmas rooms, the 18 languages'
texts, the landing buttons and `/x26`, two-character nicknames.** `PACK_ROOMS=off` in the VM's
.env is the lever if a room misbehaves. **Next — the paid half, by about 10 December:** the
paid code and the rails, the date on every pay screen, and how the agent retires chr26's
Sponsors tier on 1 July 2027. **Owed, the owner's:** the phone check above; the live-badge
look; Funny Multi's trader confirmation before 1 Feb 2027; for the rails, the Sponsors tier
(its text naming 1 August 2027) and webhook and the Lightning service.

## Step 122 (task B-29) — the paid code, end to end, with no payment yet (2026-11-22)

**Owner decisions, 2026-11-22 (`/morning`, on Step 122's plan)** — B-29's block in tasks.md holds
the binding text: **D1** one deploy of the whole paid half, as soon as it is ready; **D2 A** the
owner's admin surface is a private phone page behind a secret link (Step 124); **D3 A** no email
copy of the code; **D4 A** Lightning is not a rail for the pack — Australia pays by PayID,
everyone else through Sponsors, and Lightning stays a gift link; **D5 A** a new US$2 one-time
Sponsors tier, "Christmas 2026 edition", its text naming 1 August 2027, with a webhook; **D6 A**
the agent retires it on 1 July 2027. Five steps: 122 the code end to end; 123 the pay card after
a free game and `/x26` as the pay page; 124 PayID and the admin page; 125 Sponsors; 126 sleigh
bells and the landing line "Christmas pack — try it free", then the deploy. From the agent's 17
improvements the owner took #11, #2 and #15 into Steps 123 and 126, #1, #10, #9 and #7 for a
second deploy by 23 December, #16 as a rule, and #17, #13 and #14 for later. **#16: no deploys
24–26 December, 31 December–1 January or 6–7 January.** Step 121's phone check passed.

**Shipped:**

- **Shared** (`packages/shared`): `packs/code.ts` (new) — a code is `XMAS26-K7QM-3FPA`, the pack's
  prefix and eight Crockford base32 characters, 40 bits: a 16-bit id and a 24-bit tag. `parseCode`
  reads what a person types or a link carries — any case, spaces, dashes, dots or underscores
  anywhere, the prefix or none, O for 0, I and L for 1 — and `formatCode` writes the canonical
  form. `StoryContent` gains `paid` (`full`'s options and drawn ending, none golden:
  `paidGameContents`, `drawsEnding`); `isPackPaid`, `packHasLanguage`; `RoomPack.paid`;
  `room:create`'s `code` and the ack's `codeError`, `room:unlock`, `story:exported`; five error
  codes — `CODE_INVALID`, `CODE_BLOCKED`, `CODE_ENDED`, `CODE_PENDING`, `PACK_UNAVAILABLE`.
- **Server** (`apps/funny-multi-server`): `codes.ts` (new) signs and checks — the tag is the first
  three bytes of HMAC-SHA256(`PACK_CODE_SECRET`, `<pack>:<id>`), so a check needs the secret and
  nothing else. The verdict runs `CODE_INVALID`, `CODE_ENDED` (past the pack's `paidUntil`),
  `CODE_BLOCKED`, `CODE_PENDING` (a PayID code not received, or not claimed within 48 hours),
  good; a code the log has never seen is good; a secret under 16 characters refuses every code,
  and the boot log says so. `receipts.ts` (new) is the receipt log — JSON lines in
  `RECEIPTS_FILE` (compose: `/data/receipts.jsonl`, the stats volume), records `issue`, `claim`,
  `received`, `block`, `room` and `game`, kept 18 months, never an address — the country or `ZZ`,
  the browser's family. `rateLimit.ts` gains `peek` and `WRONG_CODES_PER_HOUR` (10 per address):
  only a wrong code takes a token, a good one costs nothing, and one address guessing a 24-bit
  tag at that rate needs some 190 years. `rooms.ts`: `openPaidPack` (`{ id, on: true, paid: true
  }` and the room's `packCode`; `PACK_UNAVAILABLE` where the room's language has no texts of the
  pack — ar, he and fa for chr26 — or `PACK_ROOMS=off`), `allRooms`. `game.ts`: a paid game's
  stories are the `paid` content, picks are counted, and `takePaidGameRecord` hands over the
  `game` record — rounds, picks, cartoons, downloads, shares — when the game is left (one more
  game, the host's end, the last player gone, the shutdown), for `index.ts` to append. `index.ts`:
  `room:create` takes the code — a refused one still makes the room, unpaid, and the ack says
  why — `room:unlock` for any player until the room has ended, `story:exported`, and a second
  check of the code at every game's start (`recheckCode`: one blocked, lapsed or ended since plays
  the free part, or no pack once that has ended too); paid games are flushed to the log at
  shutdown. `scripts/mintCode.mjs` and `npm run mint-code -w apps/funny-multi-server` (`--count`,
  `--pack`) mint a test code where the secret is, logging nothing. `.env.example` (both new
  variables, commented out) and `docker-compose.yml` (`RECEIPTS_FILE`).
- **Client** (`apps/funny-multi-client`): `packCode.ts` (new) takes `?code=` off the address bar
  before the first render (`main.tsx`) — so an invitation never copies it — and keeps it in
  localStorage; the Android app ignores codes entirely, neither keeping one from a link nor
  sending one Chrome remembers (Play's payments policy). Home's card shows "🔔 Your Christmas
  pack:" with the code, its last paid day as the interface's language writes a date, and Remove;
  the code goes with `room:create`; a link whose code is not one says so. `PackUnlock.tsx` (new)
  — "🔔 Use my Christmas pack here" — in the lobby and on the end screen, for any player whose
  phone keeps a code that could open the room; a refusal a retry cannot change takes the button
  away, and the lobby shows the create ack's `codeError`. A paid room says every story is a
  Christmas story (`lobby.christmasPaid`, `end.nextPaid`). A paid story's still and video carry
  the buyer's thank-you (`footer.paid`) over `/x26`, wrapped where it is longer than the column,
  with no price or code; each paid story saved or shared is reported with `story:exported` (a
  share the person dismisses is not one).
- **Texts:** 13 interface keys in all 23 catalogues — `errors.CODE_INVALID`, `CODE_BLOCKED`,
  `CODE_ENDED`, `CODE_PENDING`, `PACK_UNAVAILABLE`; `home.packCode`, `packCodeHint`,
  `packCodeRemove`, `packEnded`; `lobby.christmasPaid`, `usePack`; `end.nextPaid`; `footer.paid` —
  and the privacy policy's receipt-log section in all 23 languages (`privacy.html`). en and ru
  the agent's, the other 21 machine drafts (sub-agents) on B-3's pile; the drafters' notes for
  the reviewer are in tasks.md's Step 122 line. `catalogs.test.ts` requires an `errors.*` line
  for each new error code in every catalogue.
- **Docs:** design §4.4 (the paid code, paid rooms, the receipt log, the code on the client), §5's
  protocol amendment and §11's two variables; tasks.md — the 2026-11-22 decisions and the Step
  122 line.

**Settled in the step:**

- The host's switch stays in a paid room (3A of 2026-11-21): off, the room plays an ordinary
  game, keeps its code and writes no `game` record; on again, the pack.
- A date is British English in en and Gregorian in every language (fa would otherwise take the
  Persian calendar). Chrome — and so the Android app — has no dates in Yoruba or Cantonese: a
  plain locale wrote "2027 M08 1" on Home's card. A locale list now falls back, yue to Hong Kong
  Chinese and yo to British English: "2027年8月1日" and "1 August 2027".
- Home never breaks the code at a hyphen (`PackCodeLine`).

**Verified in phone-sized Chromium** (390 px, en-AU; `.screens/step122-check.mjs`, gitignored):
the real server on 3000 under a random throwaway `PACK_CODE_SECRET` set in the process
environment only, a code minted with `mint-code` for the run (neither is in the repo or in .env),
and Vite on 5183. All 28 checks pass: a pay link with the code in lower case is kept, shown,
taken off the address and survives a reload; the host's paid room says every story is Christmas
with the switch on; a guest without a code sees the paid line, is offered nothing, and the code
is nowhere in the guest's page; a 3-player paid game starts, all three phones at round 1 of 7;
in a free room a guest whose phone keeps a code opens it for everyone, nobody leaving, and the
offer goes; the Android shell (`?shell=android`) shows and keeps no code and its room is free; a
link with a broken code says so on Home and keeps nothing; Remove forgets the code, also after a
reload. Home's card was then shot in he 390, fa 360, ar 360 (right to left, the code inside the
card), ta 320, yo 320 and yue 360 px (`.screens/step122-home-cards-check.mjs`), and
`.screens/step122-dates-check.mjs` writes 1 August 2027 in each of the 23 languages with the
browser's locale en-US and the language's own. Not in the browser: a paid game's end (the still's
thank-you footer, the `game` record) — the unit and socket tests cover it.

**Gates:** typecheck 0, lint 0, format:check clean; `npm test`, outside the sandbox, 2187 across 6
workspaces (533 funny-family-site, 523 funny-multi-client — 62 more, 418 funny-multi-server — 52
more, 178 funny-one-client, 447 shared, 88 cloudflare); `npm audit --omit=dev` 0, and the full
audit 9 moderate under exactly the two accepted ids (GHSA-3g3m-2fjr-6pw4 glob,
GHSA-g3hv-75wg-m249 minimatch), no dependency changed; CI pending the push.

**Owed, the agent's:** Steps 123–126 above, then the one deploy (D1) — the server's log checked
first for a game in progress (B-27), `deploy/ship.sh` and `deploy/ship-funny-family.sh`. The
policy's receipt-log section goes live with the next `ship.sh` (it streams
`deploy/origin-root/funny37`) — the paid half's deploy, or an earlier fix's, and harmless then:
with no `PACK_CODE_SECRET` every code is refused, so no paid room opens and the receipt log stays
empty. B-29 stays open.

**Owed, the owner's:** before the deploy, `PACK_CODE_SECRET` in the VM's `.env` — 16 characters
or more, e.g. `openssl rand -base64 24`, copied at once to the other `.env` backups, since a new
secret voids every code sold (a `*_SECRET=` line is the owner's to write: one command, when Step
126 is ready); the Sponsors tier (US$2 one-time, "Christmas 2026 edition", its text naming 1
August 2027) and its webhook, at Step 125; the live-badge look; Funny Multi's trader confirmation
before 1 February 2027; B-3's native reviewers now also have the 13 lines and the policy's
section in 21 languages. The Lightning service is no longer owed (D4 A).

~~RESUME HERE (2026-11-22, after Step 122; not yet pushed)~~ — pushed as `e152432`, CI green (run
45012694062); carried into Step 123's note. Its text, kept for the record:

**RESUME HERE (2026-11-22, after Step 122; not yet pushed).** Step 121 is pushed and green
(`4b99d64`, CI run 44904743259) and its phone check passed. **The paid code works end to end,
with no payment:** a signed `XMAS26-XXXX-XXXX` opens a room from `room:create` or any player's
`room:unlock`; the room's stories play the `paid` content; a receipt log keeps each code's rooms
and games; the website remembers a pay link's code and the Android app ignores it. Nothing of it
is live — Steps 122–126 deploy together (D1). **Next, Step 123 (the agent's) — the pay card
after a free game and `/x26` as the pay page,** with #11's Sponsors guide ("3 steps, about 3
minutes", in the buyer's language) outside Australia and the date on every pay screen; ar, he and
fa rooms cannot play the pack (a code there says `PACK_UNAVAILABLE`), so settle what their
players are shown rather than sell them a code. Then 124 PayID and the admin page, 125 Sponsors,
126 sleigh bells, the landing line "Christmas pack — try it free", #2's Christmas invitation,
#15's uptime alarm and the one deploy by about 10 December — no deploys 24–26 December, 31
December–1 January or 6–7 January (#16). **Owed, the owner's:** `PACK_CODE_SECRET` in the VM's
`.env` before the deploy; the Sponsors tier and its webhook; the live-badge look; Funny Multi's
trader confirmation before 1 Feb 2027.

## Step 123 (task B-29) — the pay card after a free game and the pay page (2026-11-24)

**Owner decisions, 2026-11-24 (`/morning`, on Step 123's plan)** — B-29's block in tasks.md holds
the binding text: **D1 A** the pay page is a screen of Funny Multi's website, and the landing
site's `/x26` forwards to it; **D2 A** the server picks the way to pay by the buyer's country —
Australia PayID, everyone else GitHub Sponsors — with a small switch on the page for a wrong
guess; **D3 A** outside Australia the price reads "US$2" exactly, with "your bank converts it",
A$2.60 in Australia, no conversion anywhere; **D4 A** ar, he and fa players read the card and the
page in their own language, with one more line saying the pack plays in rooms in its own
languages, not theirs; **D5 A** the Sponsors guide is three numbered steps of text in the buyer's
language, no screenshots. **Nothing can be paid yet:** the pay button counts its press and says
the payment cannot be started — Steps 124 (PayID) and 125 (Sponsors) fill that seam, and Steps
122–126 deploy together.

**Shipped:**

- **Shared** (`packages/shared`): `PayRail` (`payid`, `sponsors`) and `PAY_RAILS`;
  `PackConfig.prices` — chr26's are A$2.60 by PayID and US$2 through Sponsors, written the same
  in every language; `REFUND_POLICY_VERSION` (`2026-11-24`), which a code's issue record will
  keep with the sale; `PayConfig` and `ClientConfig`, the shape of `/config`'s answer.
- **Server** (`apps/funny-multi-server`): `packOnSale` (`rooms.ts`) — the first pack whose free
  part is on, none under `PACK_ROOMS=off`. `GET /config` answers `{ support, pay }`: `pay` is `{
  pack, rail }` — `payid` where `geo.ts` places the request's address in Australia, `sponsors`
  anywhere else and wherever it cannot tell — or null without a usable `PACK_CODE_SECRET`, with
  the packs off, or after the free part. The answer differs per visitor, so it is sent
  `no-store`. `analytics.ts` takes the three new counts and their `t` values.
- **Client** (`apps/funny-multi-client`): `pay.ts` (new) — the link `?pay=x26` (`payLinkPack`,
  `clearPayLink`), the tier's name as GitHub shows it (`SPONSORS_TIERS`) and `startPayment`, the
  seam the rails fill, which answers not-ok for now. `PayScreen.tsx` (new) is the pay page, laid
  over whatever is open: the edition's name, the pitch with the last paid day, the price and how
  it is paid, the Sponsors guide outside Australia, the note for an ar, he or fa reader with the
  pack's languages under their own names, the refund line, the pay button, the switch to the
  other rail, and Close — "Play free" for a visitor the link brought. A phone that keeps a code
  reads "You already have this pack." with the code and its last day; from the day after the free
  part's last the page says the edition is no longer on sale; where `pay` is null, that the pack
  cannot be bought right now. `EndScreen` shows the pay card after a free Christmas game — "You
  just saw two Christmas stories. Unlock all of them: {price}, every game, until {date}." over
  "Unlock" — to every player whose phone keeps no code; never in the Android app, in a paid room,
  with the host's switch off, or in an ar, he or fa room. `App.tsx` reads `/config`'s `pay`,
  opens the page from the card or the link, keeps the link on the address while the page is open
  and takes it off on close, and does not reload itself for an update under an open page; the
  Android shell ignores `?pay=`. `packDay.ts` and `PackCodeLine.tsx` (both new) are Step 122's
  date and unbroken code, moved out of Home for the page to share. `funnel.ts`: `xm_card`,
  `xm_page` (`card` or `link`) and `xm_pay` (`payid` or `sponsors`), each once per page load,
  website only.
- **Landing site** (`apps/funny-family-site`): `/x26/` now sends the visitor, in the language `/`
  would choose, to `<Funny Multi>/?pay=x26&lang=<code>`, so the QR on every shared golden story
  leads to the pay page. `/stats/` gains a second Christmas table, "Paying for it": cards shown,
  pages opened from the card and from the link, presses for PayID and for Sponsors, per language.
  `deploy/ship-funny-family.sh` checks `/x26/` for the new forward and says to ship the game
  first.
- **Texts:** a 20-key `pay` section in all 23 catalogues — en and ru the agent's, the other 21
  machine drafts (sub-agents) on B-3's pile, the drafters' notes for the reviewer in tasks.md's
  Step 123 line. The privacy policy (`privacy.html`) names the three counts in all 23 sections,
  and `originRoot.test.ts` holds it to that.
- **Docs:** design §4.4 (what is on sale, the pay card, the pay page, the paying half's counts,
  where `/x26/` leads), §10.2 and §11; tasks.md — the 2026-11-24 decisions and the Step 123 line;
  `.env.example`.

**Settled in the step:**

- The card's price is the buyer's own: US$2 outside Australia, where the 2026-11-21 wording had
  A$2.60 for everyone — D2 A and D3 A read together.
- Sales stop with the free part (FM-PACK-6), so every buyer gets the paid part's extra month at
  least, and the pay card only ever follows a free Christmas game.
- D4's line lists the pack's languages by name — 19 names, the two Spanishes as one — rather than
  counting them.
- The tier's name stays English in every language, as GitHub shows it, and sits between U+2068
  and U+2069. Without them an ar or he line joined the name, the closing quotation mark and
  "US$2" into one left-to-right run, and the mark and the colon landed on the wrong side of the
  name — seen on the 320 px screenshots, fixed, shot again.
- ru and uk end a dated sentence «включительно» / «включно», since their dates end in a full stop
  of their own; ru's Step 122 hint on Home was reworded with them.
- The landing page keeps reading `?from=xmas` for the counts already made, though nothing arrives
  with it any more.

**Verified in phone-sized Chromium** (`.screens/step123-check.mjs`, gitignored): the built server
on 3000 under a random throwaway `PACK_CODE_SECRET` set in the process environment only (not in
the repo or in .env), the picture Worker's local stand-in on 5185 and the built landing site on
5187. 426 checks, none failing, no server warning, the three ports free afterwards. A 3-player
English game at 360 px: the card on all three phones, US$2 on two and A$2.60 on the one given an
Australian `/config`; Unlock opens the page; a press of pay says the payment cannot be started;
both ways to pay through the switch; Close goes back to the card. No card in a paid room (a code
minted for the run), with the host's switch off, in an ar room, or in the Android shell
(`?shell=android`). A 320 px room with ar, he, fa, ta and de guests: the card and the page in
each language, right to left in three, the note on languages in those three only, nothing cut or
overflowing. The link: kept through a reload and taken off on close; "Play free"; the landing
site's `/x26/` sending a German browser to `…/?pay=x26&lang=de`; a phone with a code; the Android
shell showing no page; a server selling nothing. Then the counts — `/api/stats/summary` and the
`/stats/` table equal to what the phones did: 8 cards, 7 pages from the card, 10 from the link, 3
presses (1 PayID, 2 Sponsors). Not in the browser: the country lookup — locally there is no
country file, so Australia was a rewritten `/config` answer; the server's tests cover the lookup.
One thing left as it is: the German heading's bell wraps onto a line of its own at 320 px.

**Gates:** typecheck 0, lint 0, format:check clean; `npm test`, outside the sandbox, 2245 across
6 workspaces (536 funny-family-site — 3 more, 570 funny-multi-client — 47 more, 426
funny-multi-server — 8 more, 178 funny-one-client, 447 shared, 88 cloudflare); no dependency
changed; CI pending the push. `npm audit` is below.

**`npm audit` — a new advisory, not this step's doing, accepted by ID.** GHSA-6jcc-5g8w-32mx
(CVE-2026-63402, moderate, published 2026-11-23): `i18next` before 26.3.4 — `deepExtend` recurses
into inherited built-ins, so data merged with `addResourceBundle(…, deep: true, overwrite: true)`
can corrupt shared built-in objects (a denial of service). Both web clients have 23.16.8
(`^23.16.8`). The only fix is a major bump (npm offers 27.2.7 with `--force`; `npm audit fix`
without it changes nothing — dry run, lockfile untouched). What the agent found: neither client
calls `addResourceBundle`, `addResources` or `addResource` anywhere, and `react-i18next` 14.1.3
does not either; both pass catalogues bundled at build time to `init` once. In i18next 23.16.8
`deepExtend` has that one caller. No player's input reaches the function, and it is browser code
— the worst case is a visitor breaking their own tab. **The owner accepted it by ID on
2026-11-25** (D1 A on this step's report), as glob and minimatch in Step 99, over a major bump as
its own step before this one's commit. **The gate from now on:** `npm audit --omit=dev` reports 1
moderate, this id alone — the first accepted id in production — and the full audit 10 moderate
under exactly three accepted ids: GHSA-6jcc-5g8w-32mx i18next, GHSA-3g3m-2fjr-6pw4 glob,
GHSA-g3hv-75wg-m249 minimatch. Re-checked each session; the exception goes with an upgrade to
i18next 26.3.4 or later, and it no longer holds if either client ever merges catalogues it did
not ship (a call to `addResourceBundle`).

**Owed, the agent's:** Steps 124–126, then the one deploy (D1) — the server's log checked first
for a game in progress (B-27), **`deploy/ship.sh` before `deploy/ship-funny-family.sh`**: `/x26/`
forwards to a page only the new game has. An earlier deploy of the game alone is harmless — with
no `PACK_CODE_SECRET`, `/config` answers `pay: null`, so there is no card and the page has
nothing to buy. The policy's new clause goes live with the next `ship.sh`. B-29 stays open.

**Decided on this step's report, 2026-11-25 (owner):** D1 A, the advisory above; **D2 A — no
price on a golden story's download.** The 2026-11-21 wording put the unlock line with A$2.60 on
both golden stories' downloads once the paid half is live; they stay at "Christmas 2026 edition"
over the QR, which now leads to the pay page — that shows the price for the viewer's country,
which a download cannot know.

**Owed, the owner's:** nothing new. To know: on an Android phone with the app installed, a `/x26`
QR may open the app (it handles every address of the game's site), where no pay page is shown —
Play's rule. Still owed from Step 122: `PACK_CODE_SECRET` in the VM's `.env` before the deploy;
the Sponsors tier (US$2 one-time, "Christmas 2026 edition", its text naming 1 August 2027) and
its webhook, at Step 125; the live-badge look; Funny Multi's trader confirmation before 1
February 2027. B-3's native reviewers now also have the `pay` section and the policy's clause in
21 languages.

~~RESUME HERE (2026-11-24, after Step 123; not yet pushed)~~ — pushed as `d07125e`, CI green (run
45501028340); carried into Step 124's note. Its text, kept for the record:

**RESUME HERE (2026-11-24, after Step 123; not yet pushed).** Step 122 is pushed and green
(`e152432`, CI run 45012694062). **The pay card and the pay page are built; nothing can be paid
yet, and nothing of the paid half is live** — Steps 122–126 deploy together (D1). After a free
Christmas game every player on the website reads the pay card; it and `?pay=x26` — where the
landing site's `/x26/` now forwards — open the pay page, whose button only counts its press.
**`npm audit` now has three accepted ids, one of them in production** (GHSA-6jcc-5g8w-32mx
i18next, accepted 2026-11-25; the step's audit paragraph). **Next, Step 124 (the agent's) — PayID
and the admin page:** the pay button's `startPayment` seam for Australia, the owner's private
phone page behind a secret link (D2 A of 2026-11-22), the issue record with the refund policy's
version. Then 125 Sponsors, 126 sleigh bells, the landing line "Christmas pack — try it free",
#2's Christmas invitation, #15's uptime alarm and the one deploy by about 10 December, the game
before the landing site — no deploys 24–26 December, 31 December–1 January or 6–7 January (#16).
**Owed, the owner's:** `PACK_CODE_SECRET` in the VM's `.env` before the deploy; the Sponsors tier
and its webhook; the live-badge look; Funny Multi's trader confirmation before 1 Feb 2027.

## Step 124 (task B-29) — PayID and the admin page; one Christmas story per free room (2026-11-25)

**Owner decisions, 2026-11-25 (`/morning`, on Step 124's plan)** — B-29's block in tasks.md holds
the binding text: **D1 A** the admin page's key is a secret of its own, `PACK_ADMIN_SECRET`, not
one derived from `PACK_CODE_SECRET`, so a new key only moves the page; **D2 A** no alert on a
claim — the bank's own PayID notice is the owner's cue; **D3 A** payments that arrive without
"I've paid" are found on the admin page, which lists unclaimed PayID codes of the last 7 days —
**and, the owner's addition, a warning on the pay page** that a buyer must press "I've paid"
before closing; **D4 A** one waiting code per phone and 3 PayID codes per address per hour; **D5
A** the admin page is in English. **During the step the owner asked for one Christmas story per
free room, whatever the number of players** — it was two; folded into this step, it supersedes
1C of 2026-11-21.

**Shipped:**

- **Server** (`apps/funny-multi-server`): `payid.ts` (new) — `POST /pay/payid` issues a pending
  code (its issue record keeps the rail, the amount and `REFUND_POLICY_VERSION`) and answers with
  the transfer to make: the PayID, its account name, A$2.60 and the code as the reference;
  `POST /pay/claim` is "I've paid" — the code works at once, for 48 hours, unless the owner
  matches it first. Both `no-store`. Nothing is sold by PayID without a code secret, with the
  packs off, after the free part, or without `DEPLOYER_PAYID` and `DEPLOYER_PAYID_NAME`. 3 codes
  per address per hour (`PAYID_CODES_PER_HOUR`); a claim on what is not a code takes a token of
  the wrong-code limit, as `room:unlock` does. `admin.ts` (new) — `GET`/`POST
  /admin/<PACK_ADMIN_SECRET>` (16 characters at least; unset, no routes): plain server HTML, no
  client bundle, `no-store`, `noindex`, `no-referrer`, `X-Frame-Options: DENY`.
  Lists "Claimed — match within 48 h" with each code's time left (a lapsed one stays listed) and
  "Paid without "I've paid"?" (unclaimed PayID codes of the last 7 days); Received; Block by
  B-29's four reasons, behind a confirm; "New code for this buyer" and "Make a new code", logged
  with the code they replace and shown with the link the buyer opens; a lookup by any part of a
  code, a room code or an issue day. Everything is read from the receipt log and done through
  `codes.ts`. A wrong key is answered as any unknown address (the SPA fallback in production)
  and takes a token of a 10-an-hour wrong-key limiter, the right key refused too once spent.
  `receipts.ts`: an owner's code keeps the code it replaces as its reference.
- **Client** (`apps/funny-multi-client`): `pay.ts`'s `startPayment` fills the PayID seam — the
  transfer, kept on the phone (`funny37.pendingPayId`) until claimed or the offer ends, so a
  reload or a reopening shows the same code with no second issue; `claimPayId`. `PayScreen.tsx`:
  the transfer panel with Copy on each line (`copyText.ts`, new, shared with the Support sheet),
  the D3 warning above "I've paid", a close guard while a code waits ("Already paid?" — "I've
  paid" or "Not yet — close"), the thank-you with when the code is checked, the code kept and the
  room told at once. `vite.config.ts`: the service worker caches nothing under `/admin/`.
- **Shared** (`packages/shared`): `PayIdAnswer`, `PayClaimAnswer`, `PayError`; **`GOLDEN_STORIES`
  2 → 1**, the slice in the other stories kept.
- **Texts:** the pay section's new keys and the one-story lines ("🔔 This game has one Christmas
  story"; "You just saw one Christmas story. Unlock all of them: …") in all 23 catalogues — en
  and ru the agent's, the other 21 machine drafts on B-3's pile, the drafters' notes in tasks.md's
  Step 124 line. The privacy policy names the waiting PayID code on the device and the
  per-address count of PayID codes, in all 23 sections.
- **Docs:** FM-PACK-4 and design §4.4 (one golden story; PayID; the admin page and its wrong-key
  answer); tasks.md — the 2026-11-25 decisions, the supersede note under 1C and the Step 124
  line; `.env.example` (`PACK_ADMIN_SECRET`).

**Settled in the step:**

- The admin page is plain HTML from the server, not a screen of the game: none of it reaches a
  player's bundle or the service worker's cache. Workbox serialises the `urlPattern` function
  into sw.js, so it tests `includes('/admin/')` rather than a closure's base path.
- A wrong admin key cannot answer 404 in production: the server's not-found handler serves the
  game's page. So it gets the game's page with 200, as any unknown address does, which tells a
  guesser nothing; design §4.4's wording was changed to say so, not the server.
- The socket test's room helper (`paidRooms.socket.test.ts`) now waits for the host's first lobby
  update: the server acks `room:create` before it sends the lobby, and under load a later `once`
  took that update for the next event's.

**Verified in phone-sized Chromium** (`.screens/step124-check.mjs`, gitignored): the built server
on 3000 under random throwaway `PACK_CODE_SECRET` and `PACK_ADMIN_SECRET` set in the process
environment only, an example PayID, and the picture Worker's local stand-in on 5185. 158 checks,
none failing; the only console error is the expected 429 of the limit test. A free room of three
gets exactly one full story and two slices, the lobby line on all three phones; the pay card's
words at US$2 and A$2.60; the PayID panel's rows, Copy (the clipboard holds the code), the
warning, the close guard both ways, the same code on reopening and on reload with no second
issue, the claim reaching the other two players' lobbies; "Play free" with a waiting code. The
admin page at 390 px: its headers, both lists, Received, Block with a reason, the lookup by a
lower-case part of a code, a new code for a buyer whose link keeps it on a phone, a wrong key
showing no code and a wrong-key POST changing nothing. The service worker caches the app shell and
nothing under `/admin/`; no pay page in the Android shell; ar, he, fa, ta and de at 320 px; the
fourth PayID code from one address refused. Looked at: the Arabic panel and the admin page — a
long PayID or account name breaks mid-word, kept, since it still copies whole.

**Gates:** typecheck 0, lint 0, format:check clean; `npm test`, outside the sandbox, 2282 across
6 workspaces (536 funny-family-site, 585 funny-multi-client — 15 more, 448 funny-multi-server — 22
more, 178 funny-one-client, 447 shared, 88 cloudflare); no dependency changed; `npm audit` exactly
the three accepted ids (GHSA-6jcc-5g8w-32mx i18next, GHSA-3g3m-2fjr-6pw4 glob,
GHSA-g3hv-75wg-m249 minimatch); CI pending the push.

**Owed, the agent's:** Steps 125 (Sponsors) and 126, then the one deploy (D1) — `deploy/ship.sh`
before `deploy/ship-funny-family.sh`. B-29 stays open.

**Owed, the owner's:** **`PACK_ADMIN_SECRET` in the VM's `.env` and its backups before the
deploy** (new); keep the admin link private — a bookmark on the phone, never a chat. Still owed:
`PACK_CODE_SECRET` in the VM's `.env`; the Sponsors tier (US$2 one-time, "Christmas 2026
edition", its text naming 1 August 2027) and its webhook, at Step 125; the live-badge look; Funny
Multi's trader confirmation before 1 February 2027. B-3's native reviewers also have this step's
pay texts, the one-story lines and the policy's two clauses in 21 languages.

~~RESUME HERE (2026-11-25, after Step 124; not yet pushed)~~ — pushed as `6de99fa`, CI green (run
45535520445); carried into Step 125's note. Its text, kept for the record:

**RESUME HERE (2026-11-25, after Step 124; not yet pushed).** Step 123 is pushed and green
(`d07125e`, CI run 45501028340). **Paying by PayID works locally, and the owner's admin page
exists; nothing of the paid half is live** — Steps 122–126 deploy together (D1). A free
Christmas room now plays one golden story, whatever the number of players. **Next, Step 125 (the
agent's) — paying by GitHub Sponsors:** the pay button's seam outside Australia, the Sponsors
webhook issuing the code (its signature checked), the code reaching the buyer, the admin page
showing Sponsors codes. Then 126 sleigh bells, the landing line "Christmas pack — try it free",
#2's Christmas invitation, #15's uptime alarm and the one deploy by about 10 December, the game
before the landing site — no deploys 24–26 December, 31 December–1 January or 6–7 January (#16).
**Owed, the owner's:** `PACK_CODE_SECRET` and `PACK_ADMIN_SECRET` in the VM's `.env` and its
backups before the deploy; the Sponsors tier and its webhook; the live-badge look; Funny Multi's
trader confirmation before 1 Feb 2027.

## Step 125 (task B-29) — paying through GitHub Sponsors (2026-11-25)

**Owner decisions, 2026-11-25, second set (`/morning`, on Step 125's plan)** — B-29's block in
tasks.md holds the binding text: **D1 A** the pay page asks for the GitHub user name the buyer
will pay with, and the webhook matches the sponsorship by it (GitHub's documentation does not say
the checkout link's metadata reaches the webhook; a `metadata.code` is used first if it ever
does); **D2 A** a Sponsors code works only once GitHub's webhook arrives or the owner presses
Received — no 48 h claim, no "I've paid"; **D3 A** the GitHub name is kept in the receipt log for
18 months and named in the privacy policy; **D4 A** after the deploy a family member's GitHub
account makes one real US$2 sponsorship as the live check.

**Shipped:**

- **Server** (`apps/funny-multi-server`): `sponsors.ts` (new) — `POST /pay/sponsors` `{ pack,
  policy, login }` issues a pending code (`rail: sponsors`, the login kept) and answers with the
  tier's checkout link (`…/sponsorships?tier_id=<SPONSORS_TIER_ID>&metadata_code=<code>`); 3
  codes per address per hour (`SPONSORS_CODES_PER_HOUR`), 400 `LOGIN_INVALID`, 409 `NOT_ON_SALE`
  wherever PayID would say so or a Sponsors setting is unset. `POST /pay/sponsors/hook` checks
  `X-Hub-Signature-256` over the raw body (the server's one JSON parser keeps it for this address
  alone): a one-time `sponsorship` `created` of at least US$2 for the configured account switches
  on the code its metadata names, else the newest one waiting for that login, and logs a
  `sponsorship` record — `matched`, `no code`, or `not on sale` after the free part's last day; a
  second delivery of the same `node_id` changes nothing; 401 on a bad signature. `POST
  /pay/status` tells the page whether its code works yet — `CODE_PENDING` is a 200, the answer it
  expects every 5 s. `codes.ts`: only a PayID code can be claimed. `receipts.ts`: the issue
  record's `login`, the `sponsorship` record. `admin.ts`: **Sponsors — waiting for GitHub** (the
  last 7 days, each with Received), **Sponsorships without a code** (the last 30 days, each with
  "Make a code for this sponsorship"), "GitHub @name" on the cards, the lookup by GitHub name.
  `index.ts` wires it from `DEPLOYER_SPONSORS_URL`, `SPONSORS_TIER_ID` and
  `SPONSORS_WEBHOOK_SECRET`, with a warning at start when one is unset.
- **Client** (`apps/funny-multi-client`): `pay.ts` — `startSponsors` (the same name reuses the
  checkout kept on the phone, `funny37.pendingSponsors`; another asks for a new code),
  `checkPayStatus`, `forgetPendingSponsors`. `PayScreen.tsx`: the GitHub-name field with its
  label and hint, the button live only with a name typed; the checkout panel — "Paying as @name",
  the link to GitHub in a new tab, "Waiting for GitHub to tell us you've paid…", a note for a slow
  webhook, Change; the page asks at once, every 5 s for 15 minutes and on return to the tab, and
  on ok keeps the code and opens the room as PayID does; no close guard, since nothing is lost by
  closing.
- **Shared** (`packages/shared`): `parseGitHubLogin` and `GITHUB_LOGIN_MAX` (new,
  `githubLogin.ts`); `PaySponsorsRequest`/`Answer`, `PayStatusRequest`/`Answer`, `LOGIN_INVALID`.
- **Texts:** the pay section's Sponsors keys in all 23 catalogues — en and ru the agent's, the
  other 21 machine drafts on B-3's pile, the drafters' notes in tasks.md's Step 125 line. The
  privacy policy, in all 23 sections, names the GitHub name on the device and in the receipt log
  (18 months), the sponsorship GitHub reports, and the per-address count of Sponsors codes.
- **Docs:** design §4.4 ("Paying through Sponsors", the admin page's two lists) and its env
  table; tasks.md — the decisions and the Step 125 line; `.env.example` (`SPONSORS_TIER_ID`,
  `SPONSORS_WEBHOOK_SECRET`).

**Settled in the step:**

- A waiting code's status is answered 200 `{ ok: false, error: 'CODE_PENDING' }`, not 409: the
  page asks every 5 s, and a 409 put a red console line in the buyer's browser each time. Only
  `CODE_INVALID` costs a wrong-code token.
- A sponsorship GitHub reports with no code waiting for its name is logged and listed for the
  owner, who makes a code for it by hand or refunds it on GitHub; a monthly or smaller one is a
  gift and leaves no record.
- `App.test.tsx`'s "opens from the end screen's pay card" test has 15 s: it timed out at 5 s once
  in the full run, with all six workspaces at once on the laptop, and passed alone and in the
  rerun.

**Verified in phone-sized Chromium** (`.screens/step125-check.mjs`, gitignored): the built server
on 3000 under random throwaway `PACK_CODE_SECRET`, `PACK_ADMIN_SECRET` and
`SPONSORS_WEBHOOK_SECRET` set in the process environment only, an example Sponsors account and
tier, and webhooks signed by the check itself in GitHub's form. 83 checks, none failing; the only
console error is the expected 429 of the limit test. The whole flow — name, checkout link with
the tier and the code (a new tab, `noopener noreferrer`), the panel, the same checkout after a
reload, the webhook switching the code on, the thank-you; a bad signature 401 and an unreadable
body 400; a monthly and a smaller sponsorship switching nothing on, a second delivery switching
on no second code; the owner's Received from the waiting list; a sponsorship with no code
listed, "Make a code for this sponsorship", the lookup by GitHub name; Change; ar, he, fa, ta and
de at 320 px, the name field left to right; the fourth code from one address refused; no pay
page in the Android shell.

**Gates:** typecheck 0, lint 0, format:check clean; `npm test`, outside the sandbox, 2321 across
6 workspaces (536 funny-family-site, 597 funny-multi-client — 12 more, 473 funny-multi-server — 25
more, 178 funny-one-client, 449 shared — 2 more, 88 cloudflare); no dependency changed; `npm
audit` exactly the three accepted ids (GHSA-6jcc-5g8w-32mx i18next, GHSA-3g3m-2fjr-6pw4 glob,
GHSA-g3hv-75wg-m249 minimatch); CI pending the push.

**Owed, the agent's:** Step 126 (sleigh bells), then the one deploy (D1) — `deploy/ship.sh`
before `deploy/ship-funny-family.sh`. B-29 stays open.

**Owed, the owner's — the Sponsors setup, before the deploy** (new):

1. **The tier**, on the Sponsors dashboard's Tiers tab: one-time, US$2, named "Christmas 2026
   edition", its text e.g. "A thank-you for the Christmas 2026 edition of «Чепуха 37»: every
   Christmas story in your rooms until 1 August 2027. Start on the game's pay page, so your
   GitHub name brings your code." Publish it; its number is the `tier_id=` in its link. A welcome
   message is optional — the code is shown on the pay page, not in it.
2. **The webhook**, on the dashboard's Webhooks tab: payload URL the game's address followed by
   `/pay/sponsors/hook` (`https://<FM_HOST><BASE_PATH>/pay/sponsors/hook`), content type
   `application/json`, a secret from `openssl rand -hex 32`.
3. **`SPONSORS_TIER_ID` and `SPONSORS_WEBHOOK_SECRET` in the VM's `.env` and its backups**, with
   `DEPLOYER_SPONSORS_URL` already there. Unset, nothing sells through Sponsors and the server
   says so at start.
4. **After the deploy, D4:** a family member's GitHub account opens the pay page outside
   Australia, types its name and sponsors US$2; the code should work within a minute. Then keep
   or refund it.

Still owed: `PACK_CODE_SECRET` and `PACK_ADMIN_SECRET` in the VM's `.env` and its backups; the
live-badge look; Funny Multi's trader confirmation before 1 February 2027. B-3's native reviewers
also have this step's Sponsors texts and the policy's clause in 21 languages.

## Step 126 (task B-29) — sleigh bells, the landing line, the invitation, the uptime alarm (2026-11-25)

**Correction to the last RESUME note:** it said Step 125 was not yet pushed. It was pushed the
same day and CI is green (`50a4ece`, run 45574321845).

**Owner decisions, 2026-11-25, third set (`/morning`, on Step 126's plan)** — B-29's block in
tasks.md holds the binding text: **D1 A** the bells are a CC0 recording; **D2 A** bells only in a
golden story's and a paid game's videos; **D3 A** the join link's preview has one fixed picture
the owner picks from three, shipped as a 1200 × 630 JPEG from the game's own address, and the
uptime alarm checks it. The deploy is Step 127, so #1 (play alone with two bots) moves to 128.

**Shipped:**

- **Client** (`apps/funny-multi-client`): `sleighBells.ts` (new) — the bells through Web Audio,
  to the speaker and into a MediaStream track, the context opened in the tap (Safari);
  `public/sounds/sleigh-bells.mp3` (new; 5 s of "Sleigh bells.wav" by The Midnite Wolf, CC0,
  Wikimedia Commons, high-passed, normalised, faded; README credits it), precached
  (`vite.config.ts`). `recordWobble.ts` — a golden or paid clip adds the bells' track and picks a
  mime with audio (`pickMime(true)`: webm vp9 or vp8 with opus first, then the plain types — Safari's mp4 takes
  its default audio); any failure records the
  clip silent. `LobbyScreen.tsx` — in a room whose Christmas switch is on, every player sees
  "🔔 Invite friends to this Christmas game" (`lobby.invite`, 23 catalogues): the share sheet
  gets `home.title`, `inviteText(<the player's language>)` and the room's ordinary join link; no
  sheet → the text and the link copied, "Copied!". `public/og-christmas.jpg` (new) — the
  preview's picture, provisionally S006 (a reindeer and a grumpy cat decorating a tree by the
  fireplace), cropped to 1200 × 630, 180,590 bytes, not precached.
- **Server** (`apps/funny-multi-server`): `invitePreview.ts` (new) — production's `GET {base}`
  ahead of the static wildcard: `?room=CODE` of a live room whose switch is on gets index.html
  with Open Graph and Twitter tags in the room's language (title and line from `PACK_INVITES`,
  the picture's absolute URL, 1200 × 630), `no-cache`; anything else the file untouched.
- **Shared** (`packages/shared`): `packs/invite.ts` (new) — `PACK_INVITES` (23 languages: a title
  naming the game as `home.title` does, then a line) and `inviteText`, one table for the lobby
  and the preview so message and card agree.
- **Landing site** (`apps/funny-family-site`): `xmasStrings.ts` — the 20 Christmas buttons say
  "Christmas pack — try it free".
- **CI** (`.github/workflows/uptime.yml`, new): every 30 minutes and by hand, `curl` with 3 tries
  a minute apart of the game's `/health`, `/x26`, `og-christmas.jpg` (must be a JPEG) and one
  Worker picture from the repository variable `CHRISTMAS_PICTURE_URL` (must be an image; unset
  fails the run). The Worker's address stays out of the public repo. A failed run is the alarm.
- **Docs:** design §4.4 (the bells, the landing line, the invitation and the preview, the alarm;
  the golden video's "no sound" corrected); tasks.md — the decisions and the Step 126 line with
  the drafters' notes; the README's credit.

**Settled in the step:**

- The invitation's text moved from the client's catalogues to shared (`PACK_INVITES`) once the
  server's preview needed it per room language; the catalogues keep only the button's label. A
  catalogue test holds each title to its `home.title`, a shared test holds the table to rule 5A
  (no digit but «Чепуха 37», no currency sign, no code or address).
- ja, zh and yue join title and line with no space after a full-width "！".
- The preview never names the room code, though the link does: a messenger shows the card under
  the link, and the code belongs to the link alone.
- `npm run build` does not rebuild the landing site; the check rebuilt it with `npm run build
  -w apps/funny-family-site`. The deploy script builds it itself.

**Verified in phone-sized Chromium** (`.screens/step126-check.mjs`, gitignored): the client's dev
server on 5183 for the clips, the built landing site on 5187, the built server on 3000. 45
checks, none failing. `buildWobbleVideoFile` in the page: golden and paid clips are
`video/webm;codecs=vp9,opus` with an opus track peaking at −2.7 dB (ffmpeg volumedetect), an
ordinary one vp9 alone. The landing's Christmas buttons in de, ta and en fit 320 px. The lobby:
the Invite button in a Christmas room; the share sheet gets the title, the en line and the
ordinary link with the room code, no price or code; with no sheet, ru at 320 px copies the line
and the link and says "Скопировано!"; de at 320 px fits; an ar room (no pack) has no button. The
preview: a Christmas room's link carries the en tags, the picture served is a 1200 × 630
`image/jpeg`, the code is not in the page; an ordinary room's link and the plain home are the
same untouched shell; the dressed link opens the join screen. No page errors.

**Gates:** typecheck 0, lint 0, format:check clean; `npm test`, outside the sandbox, 2357 across
6 workspaces (536 funny-family-site, 617 funny-multi-client — 20 more, 485 funny-multi-server —
12 more, 178 funny-one-client, 453 shared — 4 more, 88 cloudflare); no dependency changed; `npm
audit` exactly the three accepted ids (GHSA-6jcc-5g8w-32mx i18next, GHSA-3g3m-2fjr-6pw4 glob,
GHSA-g3hv-75wg-m249 minimatch); CI pending the push.

**Owed, the agent's:** Step 127, the one deploy (D1 of 2026-11-22) — `deploy/ship.sh` before
`deploy/ship-funny-family.sh`, by about 10 December. B-29 stays open.

**Closed after the push (2026-11-25, GitHub state only, nothing in the repo):** the owner chose
S006 for the preview; pushed as `d084989`, CI green (run 45591305394). Actions failure email was
already on (Email, failed workflows only). The by-hand run (45595282591) failed at "The join
link's preview picture" as expected, the server and `/x26` steps passing, and the owner
confirmed the failure email arrived. The agent then disabled the workflow
(`gh workflow disable uptime.yml`, state `disabled_manually`) and set the repository variable
`CHRISTMAS_PICTURE_URL` to S006's picture on the Worker (200, `image/webp`; a first set carried a
BOM from piping, reset with `--body` and verified clean).

**Owed, the agent's, in Step 127 after the deploy:** `gh workflow enable uptime.yml`, one green
run by hand.

Still owed: the Sponsors tier, its webhook, `SPONSORS_TIER_ID`, `SPONSORS_WEBHOOK_SECRET`,
`PACK_CODE_SECRET` and `PACK_ADMIN_SECRET` in the VM's `.env` and its backups before the deploy
(Step 125's entry); D4's real US$2 sponsorship after it; the live-badge look; Funny Multi's
trader confirmation before 1 February 2027. B-3's native reviewers also have this step's
invitations, Invite buttons and landing lines in 21 languages.

~~RESUME HERE (2026-11-25, after Step 126; pushed)~~ — carried into Step 127's note. Its text, kept
for the record:

Step 126 is pushed and green (`d084989`,
CI run 45591305394). **Steps 122–126 work locally; nothing of the paid half is live.** Step 126 added the sleigh bells to golden and paid videos, the landing line "Christmas
pack — try it free", the lobby's Invite button with the join link's preview, and the uptime
alarm. **Next, Step 127 (the agent's) — the one deploy** by about 10 December, the game
(`deploy/ship.sh`) before the landing site (`deploy/ship-funny-family.sh`). No deploys 24–26
December, 31 December–1 January or 6–7 January (#16). After the deploy, `gh workflow enable
uptime.yml` (disabled since the failure-email test, which passed; `CHRISTMAS_PICTURE_URL` is
set) and one green run by hand. Then Step 128, #1 play alone with two bots.
**Owed, the owner's:** the Sponsors tier, its webhook, and `SPONSORS_TIER_ID`,
`SPONSORS_WEBHOOK_SECRET`, `PACK_CODE_SECRET` and `PACK_ADMIN_SECRET` in the VM's `.env` and its
backups before the deploy; D4's real US$2 sponsorship after it; the live-badge look; Funny Multi's
trader confirmation before 1 Feb 2027.

## Step 127 (task B-29) — the paid half deployed (2026-11-25)

**Owner decisions, 2026-11-25, fourth set (`/morning`, on Step 127's plan)** — B-29's block in
tasks.md holds the binding text: **D1 A** the Sponsors setup before the deploy, one deploy;
**D2 B** the agent makes the tier through GitHub's API; **D3 A** the agent's script makes the
secrets; **D4 A** the live PayID check moves no money.

**The setup (before the deploy):**

- **The secrets.** The agent's script made `PACK_CODE_SECRET`, `PACK_ADMIN_SECRET` and
  `SPONSORS_WEBHOOK_SECRET` (64 hex characters each) into files on this PC (location in the
  agent's memory), with the admin page's link beside them, and appended the three to the VM's
  `.env` after `.env.bak-step127`; no value passed through the chat or a log. Auto mode allowed
  the append. SSH first timed out: the home IP had changed, and `deploy/oci/network.py`
  re-pointed the port-22 rule.
- **The tier.** The owner granted the `gh` login the `user` scope (`gh auth refresh -s user`);
  the agent made the tier with `createSponsorsTier` — US$2, one-time, published, its description
  headed "Christmas 2026 edition" and naming 1 August 2027. GitHub names it "$2 one time" (the
  API takes no name). Its checkout number, 687176, is read from the tier's node id
  (`ST_kwDOES9TPM4ACnxI`, a MessagePack `[0, owner, tier]`); the checkout page needs a login, so
  D4's sponsorship is the first to open it. `SPONSORS_TIER_ID=687176` is in the VM's `.env`. The
  server matches a sponsorship by its price and one-time flag, not the tier's number, so the
  number only builds the checkout link.
- **The webhook** (the owner's, on the Sponsors dashboard): payload URL
  `…/pay/sponsors/hook`, `application/json`, the secret from the agent's file. GitHub's first
  ping, sent before the deploy, showed green because the old server answered with its page.

**Before the deploy (B-27):** no "socket connected" line in the server's log for the 3 hours
before.

**Deployed:**

- **Server and Funny Multi client** (`deploy/ship.sh`): image `funny-multi:395a65a`; `/health`
  `{"ok":true}`, `assetlinks.json` 200, `/privacy` the policy, the old address's 301. The server's
  start-up log carries none of the three warnings (`PACK_CODE_SECRET`, Sponsors, admin page), so
  all four values are read. `/config` answers `"pay":{"pack":"chr26","rail":"payid"}` from here.
  An unsigned POST to the hook gets 401; `og-christmas.jpg` is a 200 `image/jpeg`.
- **Landing page** (`deploy/ship-funny-family.sh`): every check passes; the en page says
  "Christmas pack — try it free".
- **The webhook, live:** the owner's redelivery of the ping got 204 — the signature checked with
  the VM's secret.
- **The uptime alarm:** `gh workflow enable uptime.yml`; the by-hand run 45610769723 passed all
  four checks.

**Checked live, on the owner's phone (D4 A and the step's list):**

- **PayID, no money moved:** the pay page in Australia gave `XMAS26-6F6Z-NYEW` at A$2.60; "I've
  paid", then Received on the admin page (opened from the agent's file); the receipt log reads
  issue, claim, received. A room made with the code had no "one Christmas story" line. Then Block
  (the log: `block`, reason refund) and Remove on Home.
- **The invitation:** the agent's script (a socket client, not a browser) opened a Christmas room
  on production and fetched its link as a messenger would: the en title and line, the
  1200 × 630 JPEG, no room code in the page; the room closed after. On the owner's phone the
  first try showed the game's ordinary picture: the phone's socket closed at 12:28:30 UTC when
  the messenger came forward, the room went 65 s later (`DISCONNECT_GRACE_MS`, the host alone in
  it), and the messenger first fetched the link at 12:30:05 — the plain page. A second room,
  shared within 30 s and the game brought back, showed the reindeer and the cat.
- **A free room's lobby** says "🔔 This game has one Christmas story".
- **The sleigh bells:** a three-phone free game; the Christmas story's video has bells.

**Found — a lone host's room can close while the invitation is being sent** (filed in tasks.md
under B-29 for the owner): the 65 s grace counts from the socket's close, and a phone hides the
game while the share sheet and messenger are open. Guests who open the link after that find no
room, and the preview is the plain one. Not new to this deploy, but the Invite button makes it
likely.

**Gates:** no code changed (the change is tasks.md and this log). typecheck 0, lint 0,
format:check clean; `npm test`, outside the sandbox: the first full run had 1 of 485
funny-multi-server tests fail (its name lost to the output filter), then four server-only runs
and a second full run passed — 2357 across 6 workspaces; `npm audit` exactly the three accepted
ids. Pushed as `d137e39`; CI failed (run 45623975062) on the same test, now named — below.

**Fixed — the Sponsors hook's same-millisecond tie** (`sponsors.ts`, `waitingSponsorsCodes`).
The test "switches on the newest code waiting for the sponsor's name, once" failed at random:
the hook takes the newest waiting code for a GitHub name by its issue time in milliseconds, and
two codes issued in the same millisecond tied, the stable sort keeping the log's order — older
first, so the older code was switched on. The list is now reversed before the sort, so a tie
goes to the later entry in the log. A new test pins it (four codes, two pairs of equal times);
it fails without the fix. Live, two codes for one name within a millisecond is near impossible;
the fix rides with the second deploy. **Gates for the fix:** typecheck 0, lint 0, format:check
clean, `npm test` 2358 across 6 workspaces (486 funny-multi-server — 1 more), `sponsors.test.ts`
three more runs green, `npm audit` the three accepted ids; CI pending the push.

**Owed, the owner's:** D4 of Step 125, the real US$2 sponsorship from a family member's GitHub
account (the checkout link is its first test), then keep or refund; the admin link bookmarked on
the phone; the live-badge look; Funny Multi's trader confirmation before 1 February 2027. B-3's
native reviewers keep Steps 122–126's texts in 21 languages.

~~RESUME HERE (2026-11-25, after Step 127; not yet pushed)~~ — pushed as `4bdbea5`, CI green
(run 45648566926); carried into Step 128's note. Its text, kept for the record:

The paid half is live (image
`funny-multi:395a65a`, the landing site the same day): PayID, Sponsors (tier 687176, webhook
checked with 204), the admin page, the invitation, the bells, the uptime alarm (enabled, green).
**Next, Step 128 — #1 play alone with two bots** (it changes the 3-player rule), in the second
deploy by 23 December with #10 gift a pack, #9 the festive room look and #7 the whole-game video;
the owner may add the lone host's grace (B-29's finding of Step 127). No deploys 24–26 December,
31 December–1 January or 6–7 January (#16).
**Owed, the owner's:** the real US$2 sponsorship (D4 of Step 125); the admin link on the phone;
the live-badge look; Funny Multi's trader confirmation before 1 Feb 2027.

## Step 128 (task B-29) — Christmas characters in the video, the landing bells, the home dressing (2026-11-26)

Owner requests of 2026-11-26, taken one after another; B-29's block in tasks.md holds each
request, pick and what was seen. Step 128 was to be #1 (play alone with two bots); it moves to
129.

**Shipped:**

- **The Christmas video's characters** (design §8.3, amended). In a golden story's and a paid
  game's 5 s clip a reindeer or a Santa takes the monkey's place, in turn clip by clip, and says
  "ho-ho-ho" — in the balloon and aloud. `videoMonkey.ts` → `videoCharacter.ts` (one act, three
  `CharacterRig`s, `nextCharacter`); `sleighBells.ts` → `clipSound.ts` (the character's voice
  at 3 s, the bells ducked to 0.3 under it; a voice is optional); sprites in `public/reindeer/`
  and `public/santa/` (owner's pick D, the moustache); voices `public/sounds/ho-ho-ho-santa.mp3`
  (A) and `ho-ho-ho-reindeer.mp3` (3, the bleat). Both are the owner's one recording, altered;
  the recording and the alteration's settings stay outside the repo (D2 A: the altered files are
  in the repo, README credits them).
- **The landing page's two "Christmas pack — try it free" buttons** (`funny-family-site`):
  `client/xmasButtons.ts` (new) rings the bells (`public/media/sleigh-bells.mp3`, a copy) on a
  mouse hover and fades them on leave; a tooltip (`XmasStrings.hint`, 20 languages, en and ru
  written, 18 drafts) on hover and focus, Escape hides it. On a touch screen (owner's pick
  "1 + jingle") the line is a caption under each button and a tap rings the bells before the
  game opens 0.4 s later.
- **Funny Multi's create screen wears Christmas** (owner's picks 2 and 4 of four, and the snow):
  `components/art/ChristmasDressing.tsx` (new) — twinkling lights along the top, the gold-on-green
  line `home.christmasLine` with the reindeer peeking over it and a bubble `home.christmasPeek`
  (a tap rings the bells), and 14 big snow crystals falling slowly behind the page. Shown while
  `packForRoom` gives the picked language a pack: not on the join screen, not in ar, he or fa,
  not after the free part. The two keys are in all 23 catalogues (en and ru written, 21 drafts).
  Under reduced motion nothing moves. It takes a part of #9 (a festive room look: snow) on the
  home screen; the room itself is untouched.

**Seen:** real headless-Chromium recordings of the clips (reindeer, Santa, the monkey; the
voices at 3.0 s, the bells lower under them); the landing page on a desktop and phones (42
checks); the home screen on a desktop (1280) and phones (en 360; ru, ta, de 320) — no sideways
scroll, the title clear of the lights, the tap's bells, ar bare, the snow lying still under
reduced motion (42 checks). Scratch scripts in `.screens/` (gitignored).

**Gates:** typecheck 0, lint 0, format:check clean, `npm test` outside the sandbox all green
(552 + 659 + 486 + 178 + 453 + 88 across 6 workspaces), `npm audit` exactly the three accepted
ids (glob 1244013, minimatch 1244623, i18next 1250194); CI pending the push.

**Owed:** the deploy of Step 128 (client and landing site), when the owner says; B-3's native
reviewers keep the new texts in 18 and 21 languages.

~~RESUME HERE (2026-11-26, after Step 128; not yet pushed)~~ — pushed as `772446e`, CI green
(run 45758195541), deployed the same day; carried into Step 129's note. Its text, kept for the
record:

Steps 122–127 are live; Step 128
(the video's reindeer and Santa, the landing bells, the home's Christmas dressing) is committed,
not pushed or deployed. **Next, Step 129 — #1 play alone with two bots** (it changes the
3-player rule), in the second deploy by 23 December with #10 gift a pack, #9 the festive room
look (the home screen has its snow since Step 128) and #7 the whole-game video; the owner may add
the lone host's grace (B-29's finding of Step 127). No deploys 24–26 December, 31 December–1
January or 6–7 January (#16).
**Owed, the owner's:** the push of Step 128; the real US$2 sponsorship (D4 of Step 125); the
admin link on the phone; the live-badge look; Funny Multi's trader confirmation before 1 Feb
2027.

## Step 129 (task B-29) — the reindeer holds two bells (2026-11-26)

**Step 128 went live the same day:** pushed as `772446e`, CI green (run 45758195541); deployed
with no game running (every socket of the last 6 hours had disconnected) — `ship.sh` (image
`funny-multi:772446e`, `/health` ok, assetlinks, privacy and the old path's 301 as expected) and
`ship-funny-family.sh` (every check as expected). The bells, both voices, the reindeer and Santa
sprites and the landing tooltip are served from the live addresses; the client bundle carries
the dressing.

Owner request, 2026-11-26: "make the reindeer with two pows, holding a bell in each of two
pows". #1 (play alone with two bots) moves to Step 130.

**Shipped:** `components/art/ChristmasDressing.tsx` — the create screen's peeking reindeer raises
both arms (`BellArm`: the video's `reindeer/arm.png` sleeve, 13 × 43, turned 135° up and out
from the sweater's shoulders past the ears), a gold handbell (`HandBell`, an SVG, 22 × 26)
hanging upright from each hoof. The bells rock gently (`.xmas-bell`, index.css; off under
reduced motion); a tap swings them, mirror-wise, as the sleigh bells ring and the reindeer
shakes. The box is 120 px wide instead of 68. The video's reindeer is unchanged.
`HomeScreen.test.tsx` checks the two bells.

**Seen:** the home check (`.screens/xmas-home-check.mjs`, 42 checks) — desktop 1280, phone en 360
and ru, ta, de 320, before and after a tap: the bells clear of the bubble and the line, no
sideways scroll.

**Gates:** typecheck 0, lint 0, format:check clean, `npm test` outside the sandbox all green
(552 + 659 + 486 + 178 + 453 + 88 across 6 workspaces), `npm audit` exactly the three accepted
ids (glob 1244013, minimatch 1244623, i18next 1250194); CI green (run 45760488756, `01cd07a`).

**Deployed the same day** (owner: "deploy"): the first check found one visitor still connected
(a socket open 17 minutes), so the deploy waited for it to leave (polled every 2 minutes; gone at
05:19Z), then `ship.sh` ran at 05:21Z — image `funny-multi:01cd07a`, `/health` ok, assetlinks,
privacy and the old path's 301 as expected; the live bundle carries `xmas-bell` and
`/reindeer/arm.png` answers 200. The landing site was not touched by this step, so
`ship-funny-family.sh` was not run.

**Owed:** the owner's look at the bells on the phone.

~~RESUME HERE (2026-11-26, after Step 129; not yet pushed)~~ — pushed as `01cd07a`, CI green,
deployed; carried into the note below. Its text, kept for the record:

Steps 122–128 are live; Step 129
(the reindeer's two bells) is committed, not pushed or deployed. **Next, Step 130 — #1 play
alone with two bots** (it changes the 3-player rule), in the second deploy by 23 December with
#10 gift a pack, #9 the festive room look (the home screen has its snow since Step 128) and #7
the whole-game video; the owner may add the lone host's grace (B-29's finding of Step 127). Its
owner decisions D1–D4 (from the Step 128 plan) are still open. No deploys 24–26 December,
31 December–1 January or 6–7 January (#16).
**Owed, the owner's:** the push and deploy of Step 129; the real US$2 sponsorship (D4 of
Step 125); the admin link on the phone; the live-badge look; Funny Multi's trader confirmation
before 1 Feb 2027.

~~RESUME HERE (2026-11-26, after Step 129; pushed and deployed)~~ — carried into Step 130's
note. Its text, kept for the record:

Steps 122–129 are live (the
game at image `funny-multi:01cd07a`). **Next, Step 130 — #1 play alone with two bots** (it
changes the 3-player rule), in the second deploy by 23 December with #10 gift a pack, #9 the
festive room look (the home screen has its snow and bells since Steps 128–129) and #7 the
whole-game video; the owner may add the lone host's grace (B-29's finding of Step 127). Its owner
decisions D1–D4 (from the Step 128 plan; recommended A, A, A, B) are still open. A deploy waits
until no visitor is connected (check the server log first). No deploys 24–26 December,
31 December–1 January or 6–7 January (#16).
**Owed, the owner's:** the look at the reindeer's bells on the phone; the real US$2 sponsorship
(D4 of Step 125); the admin link on the phone; the live-badge look; Funny Multi's trader
confirmation before 1 Feb 2027.

## Step 130 (task B-29) — play alone with bots (2026-11-26)

Owner decisions 2026-11-26 ("A, A, A, B — go ahead"): **D1 A** — any room with fewer than 3
humans is filled to 3 seats with bots, Christmas or not; **D2 A** — the bots are "Bot 1" and
"Bot 2", translated; **D3 A** — #1 deploys on its own after this step; **D4 B** — the lone
host's grace (Step 127's finding) is its own step right after.

**Shipped:**
- `packages/shared/src/seatBots.ts` (new, with its test) — the seat count (3), the bots a room
  of N humans needs, and the `bot:<n>` ids. `GalleryEntry` gains `seat?` (events.ts).
- Server `game.ts` — `fillEmptySeats(room)` at `game:start` and `game:restart`: bots `bot:1`,
  `bot:2` (nicknames "Bot n") take the empty seats, and a `lobby:update` goes out before round
  0. They answer as the room's bots always have and get pictures; a bot's gallery entry carries
  its `seat`. `prepareRestart` no longer asks for 3 humans: a restart refills the bots. The
  only human leaving deletes the room (a room of bots alone is never kept). The golden story
  and the pay card are unchanged. `index.ts` — Start and Restart accept 1–7 humans.
- Server `analytics.ts`, client `funnel.ts`, `App.tsx` — `xm_bots`, sent once per page load
  beside `xm_game` when a Christmas game began with seat bots; the landing site's `/stats/`
  shows it as "Of all those games, with bots" (`stats/view.ts`).
- Client `LobbyScreen.tsx` — the host's button reads "Start with 1 bot" / "Start with 2 bots"
  under 3 humans, and "Start Game" from 3; a note under it says each friend who joins takes a
  bot's place. `EndScreen.tsx` — "Play again" no longer needs 3 people, only the others ready (the old "needs 3
  players" line is gone). `RoomGallery.tsx` — a seat bot's story is "Bot 2's story" in the
  player's language, and its still and video name it in the story's language.
- Texts in 23 catalogues: `lobby.startWithOneBot`, `lobby.startWithTwoBots`, `lobby.botsNote`,
  `gallery.botName`; `lobby.startDisabled` and `end.needPlayers` removed. en and ru are the
  agent's; the other 21 are machine drafts, on B-3's review pile.
- `deploy/origin-root/funny37/privacy.html` — every section's visit counts add "whether bots
  took empty seats" (en and ru the agent's, 21 machine drafts on B-3's pile); updated
  2026-11-26. `originRoot.test.ts` checks en and ru and spot-checks five sections.
- Steering: FM-ID-1 is now 1–7 humans with at least 3 seats; FM-BOT-3 (new) states the seat
  bots; design §6 notes `fillEmptySeats`.
- Tests: `seatBots.test.ts`; game, socket, gallery, analytics, lobby, end, app, funnel and
  stats-view tests for the above. One pre-existing race hardened: `index.test.ts` "broadcasts
  lobby:update to players already in the room" waited for the first `lobby:update`, which can
  be the create's own; it now waits for the roster with the joiner.

**Seen** (`.screens/step130-check.mjs`, 52 checks, 0 problems; server, the Worker stand-in on
5185 and the site preview on 5187):
- A — an en host alone at 360 px: "Start with 2 bots", a full game with Bot 1 and Bot 2, a
  picture on every story, one golden story and the pay card; Restart's roster
  [Ada, Bot 1, Bot 2]; the host leaving mid-game, and 70 s later the room is gone
  (`ROOM_NOT_FOUND`).
- B — two humans get 1 bot; both phones' galleries read "Ben's story | Cy's story | Bot 1's
  story".
- C — the lobby's label goes 2, 1, 0 bots as friends join.
- D — the Android shell: a game with two bots, no pay card.
- E — ar, he, ta and de at 320 px: the label and the note fit, right-to-left correct; an ar game
  names the bots "روبوت 1", "روبوت 2".
- F — `xm_bots` counted 3 as expected; `/stats/` shows 3 in the new column.

**Gates:** typecheck 0, lint 0, format:check clean, `npm test` outside the sandbox all green
(552 + 662 + 493 + 178 + 455 + 88 across 6 workspaces), `npm audit` exactly the three accepted
ids (glob, minimatch, i18next); CI owed after the push. Under a loaded machine the client's
"starts on Home" tests (HomeScreen, App) timed out once and passed on the next runs — a
pre-existing flake, not touched.

**Not changed, for the owner:** the Play listing still says "3–7 players" (the owner's op in
the Play Console, if wanted); `lobby.capReachedHost` still says "Tap Start Game when ready",
which stays true at 7 humans.

**Owed:** the push, CI, and the deploy of #1 on its own (D3 A).

**Deployed the same day** (owner: "push and deploy"): pushed as `f06fe59`, CI green (run
45796160893). Before the deploy every socket of the last 6 hours had disconnected and none had
connected in the last hour (09:55Z). `ship.sh` — image `funny-multi:f06fe59`, `/health` ok,
assetlinks, privacy and the old path's 301 as expected; `ship-funny-family.sh` — every check as
expected. The live bundle carries "Start with 2 bots" and `xm_bots`, the live privacy page "bots
took empty seats", and `/stats/`'s script "with bots".

~~RESUME HERE (2026-11-26, after Step 130; not yet pushed)~~ — pushed as `f06fe59`, CI green,
deployed; carried into the note below. Its text, kept for the record:

Steps 122–129 are live (the game
at image `funny-multi:01cd07a`); Step 130 (#1 play alone with bots) is committed, not pushed or
deployed. **Next:** the owner's push, CI, then the deploy of #1 on its own (D3 A) — a deploy
waits until no visitor is connected (check the server log first); `ship.sh` only, plus
`ship-funny-family.sh` for the `/stats/` column. **Then Step 131 — the lone host's grace**
(D4 B; B-29's finding of Step 127: a longer grace for a host alone in the lobby, or the room
kept until the host's own tab closes — the owner picks when it is planned). After it, the second
deploy by 23 December: #10 gift a pack, #9 the festive room look, #7 the whole-game video. No
deploys 24–26 December, 31 December–1 January or 6–7 January (#16).
**Owed, the owner's:** the push and deploy of Step 130; the look at the reindeer's bells on the
phone; the real US$2 sponsorship (D4 of Step 125); the admin link on the phone; the live-badge
look; Funny Multi's trader confirmation before 1 Feb 2027.

~~RESUME HERE (2026-11-26, after Step 130; pushed and deployed).~~ — carried into the note below (Step 131 renumbered the steps after it). Steps 122–130 are live (the
game at image `funny-multi:f06fe59`; #1 play alone with bots is live). **Next, Step 131 — the
lone host's grace** (D4 B; B-29's finding of Step 127: a longer grace for a host alone in the
lobby, or the room kept until the host's own tab closes — the owner picks when it is planned).
After it, the second deploy by 23 December: #10 gift a pack, #9 the festive room look, #7 the
whole-game video. No deploys 24–26 December, 31 December–1 January or 6–7 January (#16).
**Owed, the owner's:** the look at the reindeer's bells and a game with bots on the phone; the
Play listing's "3–7 players", if wanted; the real US$2 sponsorship (D4 of Step 125); the admin
link on the phone; the live-badge look; Funny Multi's trader confirmation before 1 Feb 2027.

## Step 131 (task B-29) — itch.io as a pack rail abroad, decided (2026-11-27)

A decision step; no code.

**Shipped:**
- Research read from itch.io's own docs (Payouts mode, sub-products with a redeem URL, fees,
  payout rules) and the counters route (2 of 96 game visits in 30 days from abroad); kept in the
  memory note `itch-io-rail-facts`, with what is still unsettled.
- **Owner decision 2026-11-27:** D-6 amended in `steering/requirements.md` — abroad the pack is
  also sold on itch.io at **US$1.00**, Payouts mode only (itch.io the merchant of record, liable
  for chargebacks, collecting VAT, so D-6(a) holds); paid out to the owner's **PayPal**, which
  only receives; **the GitHub Sponsors tier stays abroad at US$2.00**; Australia keeps PayID.
- B-29 in `steering/tasks.md` gained "Decisions 2026-11-27": the plan, the owner's setup ops, the
  open questions. B-29 stays open.

**Owed:**
- The owner, one op at a time: the itch.io account in Payouts mode (tax interview, PayPal
  address); a look that "Sub-products & DLC" shows (if not, the plan stops); the US$1.00
  sub-product with the redeem URL the agent gives; the project's secret token as a file on this PC.
- The build, **Step 133**: the `itch` rail (server check of itch.io's signed token, each
  `purchase_id` once, receipt log, pay-page texts, privacy paragraph, funnel, tests), only after
  the account and the sub-product exist.
- Unsettled: whether US$1 is allowed for a sub-product, whether a buyer can claim again after
  closing the tab, Australia's withholding rate, and whether the receive-only PayPal fits D-6(a)
  as written (the owner has said yes).

**Gates:** docs only — `format:check` run on the two steering files, clean; typecheck, lint,
tests and audit not applicable (no code changed).

~~RESUME HERE (2026-11-27, after Step 131; not yet pushed).~~ — pushed as `e2f7814`, CI green
(run 45840332417); carried into the note below. Its text, kept for the record: Steps 122–130 are
live (image `funny-multi:f06fe59`). **Next, Step 132 — the lone host's grace** (D4 B; B-29's
finding of Step 127: a longer grace for a host alone in the lobby, or the room kept until the
host's own tab closes — the owner picks when it is planned). **Step 133 — itch.io** waits on the
owner's four setup ops (see Step 131). After them, the second deploy by 23 December: #10 gift a
pack, #9 the festive room look, #7 the whole-game video. No deploys 24–26 December, 31
December–1 January or 6–7 January (#16). **Owed, the owner's:** the itch.io setup; the look at
the reindeer's bells and a game with bots on the phone; the Play listing's "3–7 players", if
wanted; the real US$2 sponsorship (D4 of Step 125); the admin link on the phone; the live-badge
look; Funny Multi's trader confirmation before 1 Feb 2027.

## Step 132 (task B-29) — the lone host's grace (2026-11-27)

Owner decisions 2026-11-27 ("A, A, B, A, A — go ahead") on B-29's finding of Step 127: a phone
closes the game socket while its owner is in the share sheet or a messenger sending the invite,
and after 65 s the host alone was removed and the room deleted, so the friends found no room.
**D1 A** — Socket.IO's connection-state recovery lengthened; **D2 A** — the removal window is the
phase's: the lobby's is long, a game's stays 65 s (ACCEPTANCE B14 stands), and at Start anyone
still away is dropped, bots filling the seats up to three; **D3 B** — the lobby's window is
10 min; **D4 A** — a page back after its seat went goes Home and says "You were away too long —
the room went on without you."; **D5 A** — deployed on its own right after the step.

**Shipped:**
- Server `index.ts` — `LOBBY_GRACE_MS` (10 min) beside `DISCONNECT_GRACE_MS` (65 s); a socket that
  drops in the lobby gets the lobby's window (`disconnect.ts`: `schedule` takes the window per
  drop). Recovery is kept `RECOVERY_WINDOW_MS` = 12 min, and every page gets a `recovery:mark`
  once a minute, handled by none, so a quiet lobby's last message stays inside Socket.IO's
  buffer and the page can still recover. A removal throws the player's saved connection state
  away (`forgetSession`; it reaches into socket.io-adapter 2.5's map, pinned by a test), so a
  page back after its window gets a fresh connection, never the bot's seat. `game:start` drops
  anyone still away (logged "away player dropped at start") before `fillEmptySeats`.
- Client `App.tsx` — a connection that is not the old one recovered, while the page is in the
  lobby, a round or waiting, means the seat is gone: the page goes Home with the line, and the
  invite's `room`, `lang` and `multi` come off the address. A reveal or end screen stays.
  `HomeScreen.tsx` shows the line (`home.awayTooLong`, a status) until the next room.
  `LobbyScreen.tsx` — a page that is really going (`pagehide` not kept for Back: closed, reloaded,
  navigated away) sends `room:leave`, so nobody waits 10 min on its seat.
- Shared `events.ts` — `recovery:mark`.
- Texts in 23 catalogues: `home.awayTooLong`. en and ru are the agent's; the other 21 are machine
  drafts, on B-3's review pile.
- Steering: FM-CORE-3 amended; design line 43, §5, §6, §8.4 and DD-17; ACCEPTANCE B14's wording;
  the B-29 bullet in `steering/tasks.md`.
- Tests: server `disconnect.socket.test.ts` (8, real sockets: the lone host kept past 65 s and
  back in; a game's window still short; a page back after either window gets a fresh connection;
  the drop at Start with the bot; the mark reaches every page; a quiet page recovers with it and
  not without), `disconnect.test.ts` (3); client App (8), Home (2), Lobby (3).

**Seen** (`.screens/step132-check.mjs`, 71 checks, 0 problems; the server on 3000 and the Worker
stand-in on 5185, Chromium at phone size; a phone "away" is its socket cut with no answer, as with
no network):
- A — an en host alone at 360 px, away 147 s: the room was kept; a friend joined at 70 s and saw
  [Ada, Cy]; the host came back on the same connection (recovered, two marks replayed), saw the
  friend and "Start with 1 bot", no line; the game began with [Ada, Cy, Bot 1].
- B — three in a lobby, one away at Start: the game began with [Di, Ed, Bot 1], and the one away,
  back, went Home with the line and the create screen (no `room=` left). Mid-game a player away
  became a bot after 65 s (B14), and back at 75 s went Home with the line; the host reached the
  reveal. A new room made from that Home and left: Home with no line.
- C — a lobby page reloaded or sent elsewhere gave its seat up at once (143 ms, 67 ms); a closed
  tab too (the host's room gone at once). The reloaded guest got the invite's join screen and
  joined again.
- D — the server restarted under four hosts at 320 px (ar, he, ta, de): each page went Home with
  the line in its language, right to left for ar and he, inside the width (ta in 6 lines).
- Noted, not failed: with one of three away, the host's button still read "Start Game" (the
  known gap below). The check's "fits" skips aria-hidden pictures, so the snow hanging past the
  screen's edge at 320 px (clipped) no longer counts; and the Christmas bubble's button (Step 129)
  scrolls 8–12 px wider than its box at 320–360 px with its text inside and nothing seen past
  it — Step 129's look, unchanged.

**Gates:** typecheck 0, lint 0, format:check clean, `npm test` outside the sandbox all green
(552 + 675 + 504 + 178 + 455 + 88 across 6 workspaces), `npm audit` exactly the three accepted
ids (glob, minimatch, i18next); CI owed after the push. The first full run failed one new test,
"keeps a quiet page recoverable with the mark": a mark already on its way when the test emptied
the buffer became the page's last offset. The test now waits for a mark the server still holds;
the file then passed 10 runs in a row, and the full suite.

**The agent's readings, the owner's to overturn:** recovery is kept 12 min (the window, plus room
for the mark); a lobby page that is really going gives its seat up at once (iOS's `pagehide` not
seen here); a reveal or end screen whose seat went stays where it is.

**Known gaps, not fixed here** (in `steering/tasks.md`): the lobby's "Start with N bots" counts
an away player, so more bots can sit down than it says; a reveal or end page whose seat went
stays put, and its "ready" finds no room; a tab that Android discards and reloads has lost its
connection's id, so its host cannot get back in; after a deploy or a restart every seated page
shows the same line.

**Owed:** the push and CI; the deploy on its own (D5 A), when no visitor is connected; the owner's
look on the phone.

**Deployed the same day** (owner: "push and deploy"): pushed as `1b853fa`, CI green (run
45944673572). Before the deploy no socket was open: the last of the log's 9 connections had gone
at 14:35Z the day before (checked 05:17Z). `ship.sh` only — image `funny-multi:1b853fa`, the
running container's image; `/health` ok, assetlinks, privacy and the old path's 301 as expected.
The live bundle carries "You were away too long"; the running server's code, `recovery:mark` and
the lobby's 10 min; its log since the start has no error.

**Seen on the phone 2026-11-27** (owner: "phone look done"). The server's log, socket events
only, agrees: a page went away for 76 s — past the old 65 s — and came back as itself
(recovered); a second page connected after it, and the two then went away together for 80–81 s
and both came back recovered. Nobody was dropped at Start; no warning or error in the log.

~~RESUME HERE (2026-11-27, after Step 132; not yet pushed).~~ — pushed as `1b853fa`, CI green,
deployed; carried into the note below. Its text, kept for the record: Steps 122–130 are live (image
`funny-multi:f06fe59`); Step 131 (a decision, no code) is pushed. Step 132 (the lone host's
grace) is committed, not pushed or deployed. **Next:** the owner's push, CI, then Step 132's
deploy on its own (D5 A) — it waits until no visitor is connected (check the server log first);
`ship.sh` only. Then the owner's phone look: make a room, go to a messenger for over a minute,
come back to the same room; a friend joining meanwhile. **Step 133 — itch.io** waits on the
owner's four setup ops (see Step 131). After them, the second deploy by 23 December: #10 gift a
pack, #9 the festive room look, #7 the whole-game video. No deploys 24–26 December, 31
December–1 January or 6–7 January (#16). **Owed, the owner's:** the push and deploy of Step 132,
and the look on the phone; the itch.io setup; the look at the reindeer's bells and a game with
bots on the phone; the Play listing's "3–7 players", if wanted; the real US$2 sponsorship (D4 of
Step 125); the admin link on the phone; the live-badge look; Funny Multi's trader confirmation
before 1 Feb 2027.

~~RESUME HERE (2026-11-27, after Step 132; pushed and deployed).~~ — carried into the note below. Its text, kept for the record: Steps 122–132 are live (the
game at image `funny-multi:1b853fa`; Step 131 was a decision, no code); the owner has seen the
lone host's grace on the phone. **Next, Step 133 — itch.io**, which waits on the owner's four
setup ops (see Step 131). After them, the second deploy by 23 December: #10 gift a pack, #9 the
festive room look, #7 the whole-game video. No deploys 24–26 December, 31 December–1 January or
6–7 January (#16). **Owed, the owner's:** the itch.io setup; the look at the reindeer's bells
and a game with bots on the phone; the Play listing's "3–7 players", if wanted;
the real US$2 sponsorship (D4 of Step 125); the admin link on the phone; the live-badge look;
Funny Multi's trader confirmation before 1 Feb 2027.

## Step 133 (task B-29) — the festive room look (2026-11-28)

B-29's #9, built while the itch.io step waits (below). Owner decisions 2026-11-28 ("A, A, A,
A"): **D1 A** — Home's snow falls behind every room screen while the room's pack is on, going and
coming back on every phone with the host's switch; **D2 A** — the agent drew three ending cards
(holly, candy cane, snowy green) and the owner picked one from a phone picture: **card 1,
"Holly"** ("1"); **D3 A** — only a golden story's reveal rings, so one phone in a free game, and
a paid story's reveal stays quiet, its clip ringing already; **D4 A** — deployed on its own
right after the step, when no visitor is connected.

**Shipped:**
- Snow — `App.tsx` draws Home's `Snowfall` itself, between the background doodle and the
  screens: on Home while HomeScreen says its dressing shows (`onChristmas`), and in the room,
  lobby to end screen, while `pack.on`. One node from Home into the room, so it does not start
  over. `HomeScreen.tsx` no longer draws it; `ChristmasDressing.tsx`'s snow drops `-z-10`.
  The server's create ack carries the room's pack (`RoomCreateAck.pack`, `events.ts`,
  `index.ts`), so the host's first lobby has it; an older server's ack without it reads as
  `null` until the `lobby:update`.
- Bell — new `revealBell.ts`. While the pack is on, App calls `wakeRevealBell` on every tap and
  key press: the first opens one AudioContext inside the gesture, starts a silent sample, fetches
  `sounds/sleigh-bells.mp3`, then lets the context idle, suspended. `ringRevealBell`
  (RevealScreen, golden stories only) plays the first 2.5 s at 0.5, fading from 1.8 s, once a
  reveal; a bell not ready within `LATE_MS` (2 s) is dropped, not heard late. On the phone whose
  own story is golden (round 0's `content`), App keeps the context running, silent, from the
  last round until the reveal closes (`warmRevealBell`, `coolRevealBell`). `clipSound.ts`
  exports `audioContextCtor` for it.
- Card — new `components/art/hollyArt.ts` (the bell and the holly sprig as paths) and
  `ArtSvg.tsx`. `StoryEnding.tsx`: a green frame, a sprig on the top-left and bottom-right
  corners, the gold bell with its red bow over the ending; the pictures are hidden from screen
  readers. `videoFooter.ts` `drawEndingCard` draws the same card on the clip's canvas through
  `Path2D` (the frame and the words alone without it), and `recordWobble.ts` fades the
  deployer's logo stamp out with the scene when the clip ends on a card.
  `testutils/canvasStub.ts` stubs `Path2D`.
- Steering: design §5 amended (the ack's `pack`) and a new §8.5 (the snow, the bell, the card);
  the B-29 bullet in `steering/tasks.md` (the plan, the readings, the pick).
- Tests: client `revealBell.test.ts` (13), App (10), Home (2), Reveal (4),
  `StoryEnding.test.tsx` (3), `videoFooter.test.ts` (2), `recordWobble.test.ts` (2); server
  `pack.socket.test.ts` (1), and `paidRooms.socket.test.ts` checks the ack's pack.

**Seen** (`.screens/step133-check.mjs`, 94 checks, 0 problems; the production build, the server
on 3000 and the Worker stand-in on 5185, Chromium at phone size. Chromium lets a page's own Web
Audio start without a tap, so the tap rule is the unit tests'):
- A — en, three phones (360, 360, 320): Home's snow went on into the host's lobby as the same
  one snowfall, and fell on every phone through the lobby, the rounds, waiting, the reveal and
  the end screen; the host's switch took it off all three phones and brought it back; nothing
  was wider than the screen. One of the three stories was golden: its phone rang once as its
  reveal opened (under 500 ms after it came), the first 2.5 s at 0.5, held to 1.8 s, its sound
  running from the last round; the other two reveals stayed quiet, and every phone's sound was
  idle as each round came.
- B — reduced motion: the crystals lay still at rest, on Home and in the lobby.
- C — de and ta at 320: Home and the lobby fit with the snow; an ar room, offered no pack, had
  none.
- D — the holly card, en, ru, de and ta at 320, each host alone with two bots, on the reveal of
  the host's slice story and in the gallery: the bell and two sprigs, hidden from screen readers;
  the green frame; no sprig cut by a box round the card; everything inside the width (ta's ending
  in 5 lines on the reveal, 7 in the gallery). For en and ru the video downloaded and its last
  frame is the card, with no logo stamp. The cards and both video frames were looked at in the
  shots.
- Noted, not failed: mid-slide, a screen reached 16 px past its box on each phone in A, inside
  the stage that clips it; the Continue button floats over the card's bottom edge until the card
  scrolls clear of it, as since Step 117 (`ending-room`). The check's cut test first flagged a
  sprig below the bottom of the screen in the gallery; it now centres the card and judges each
  axis by its own overflow.

**Gates:** typecheck 0, lint 0, format:check clean, `npm test` outside the sandbox all green
(552 + 711 + 505 + 178 + 455 + 88 across 6 workspaces), `npm audit` exactly the three accepted
ids (glob, minimatch, i18next); CI owed after the push.

**The agent's readings, the owner's to overturn:** under reduced motion the crystals lie still,
as on Home; the snow carries on from Home into the room without starting over; the video's card
takes the screen card's look; the bell is the first 2.5 s of the clips' sleigh bells at 0.5,
fading from 1.8 s, with no control to stop it (under 3 s, WCAG 1.4.2), and silent, with no error,
where the phone refuses sound; no new words. Added while building: the golden phone's sound runs,
silent, from its last round until its bell rings (started only at the reveal it came 0.2–1.3 s
late in Chromium); when a video ends on the card, the deployer's logo stamp fades out with the
scene — the stamp marks pictures, the screen's card has none, and it would sit over the
bottom-right sprig.

**Also this session — B-29's itch.io step, waiting** (in `steering/tasks.md`): its plan, owner
decisions 2026-11-27 ("A, A, A, A, A, A — go ahead"); the owner's itch.io ops 2026-11-27/28 —
account `funny-family` in Payouts mode, the tax interview signed and waiting for itch.io's
check, the project page a Draft. **It has no "Sub-products & DLC" page**: itch.io made
sub-products admin-only in 2019. Owner decision 2026-11-28 ("A"): the owner emailed itch.io
support (the agent drafted it) to switch sub-products on and to ask whether US$1 is allowed;
sent the same day. If they are on by 14 December, the itch.io step takes the next free step
number; if not, it waits for a later pack (B-10), and D-6(e)'s US$1 abroad is not in effect this
Christmas.

**Owed:** the push and CI; the deploy on its own (D4 A), when no visitor is connected; the
owner's look on the phone.

**Deployed the same day** (owner: "push and deploy"): pushed as `5438de9`, CI green (run
46085655471). Before the deploy no socket was open: the last of the log's 6 connections had gone
at 08:17Z the day before (checked 00:04Z). `ship.sh` only, 00:04–00:08Z — image
`funny-multi:5438de9`, the running container's image; `/health` ok, assetlinks, privacy and the
old path's 301 as expected. The live bundle (`index-C8a1Y6nd.js`, precached by `sw.js`) carries
the holly sprig's and the bell's paths, the green frame and the taps that ready the bell; the
running server's create ack sends the room's pack; its log since the start has no error.

**Seen on the phone 2026-11-28** (owner: "done, all four checks passed"): Home's snow went on
into the lobby; the host's switch took it off and brought it back; the golden story's reveal
rang once; a story without an ending picture ended on the green holly card, on the screen and in
the video. The game was one with bots (owner: "yes", when asked), so the look at a game with
bots on the phone, owed since Step 130, is settled too. The server's log, socket and page events
only, agrees as far as it goes: a phone loaded the new bundle at 01:01Z, and its sockets ran
until 01:14Z (one drop came back as itself 4 s later) and all closed; the log records no rooms
or games, and no warning or error.

~~RESUME HERE (2026-11-28, after Step 133; not yet pushed).~~ — pushed as `5438de9`, CI green,
deployed; carried into the note below. Its text, kept for the record: Steps 122–132 are live (the game at
image `funny-multi:1b853fa`). Step 133 (the festive room look) is committed, not pushed or
deployed. **Next:** the owner's push, CI, then Step 133's deploy on its own (D4 A) — it waits
until no visitor is connected (check the server log first); `ship.sh` only. Then the owner's
look on the phone: Home's snow going on into the room, off and back with the host's switch; the
bell on the reveal of the one golden story; the holly card under a slice story, on its reveal,
in the gallery and at the end of its video. **Next build, Step 134 — #10 gift a pack**
(Australia's gift-card law checked first: a 3-year expiry against 1 August 2027); then #7 the
whole-game video; both in the second deploy by 23 December. Should itch.io switch sub-products
on by 14 December, the itch.io step takes the next free number first. No deploys 24–26
December, 31 December–1 January or 6–7 January (#16). **Owed, the owner's:** the push and
deploy of Step 133, and the look on the phone; itch.io support's reply; the look at the
reindeer's bells and a game with bots on the phone; the Play listing's "3–7 players", if
wanted; the real US$2 sponsorship (D4 of Step 125); the admin link on the phone; the live-badge
look; Funny Multi's trader confirmation before 1 Feb 2027.

## Step 134 (task B-29) — give the pack as a gift (2026-11-28)

**Plan, owner decisions** ("A, A, A, A — go ahead"): D1 A, a button making a code of its own,
ending with a link to share; D2 A, rely on the limited-period exemption, the gift ending 1 August
2027 with the date shown; D3 A, PayID only; D4 A, deployed on its own right after the step.
Then, on the first report's gap ("A, then commit and push"): Home's pack card links to giving
it, and a pack owner placed abroad gets the "In Australia?" switch.

**The law, checked first** (legislation.gov.au, Competition and Consumer Regulations 2010,
compilation 100 of 1 September 2026): reg 89C(1)(a) takes out of the three-year rule a gift card
that is only redeemable for a good or service only available for a specified period, and stops
being redeemable at that period's end. Every code ends 1 August 2027, as the pack does. The
expiry date must still be shown and no fee charged after the sale. Not legal advice.

**Shipped:** as design §4.4 "Giving the pack as a gift". `PayIdRequest.gift`; the issue record's
`gift`; the admin card's "a gift for a friend", kept by a replacing code; the pay page's gift
view, link, Share, Copy and list; the gift link's welcome on Home; `xm_giftpay` and "Gift pay
pressed" on `/stats/`; 12 texts in 23 languages (en and ru the agent's, 21 machine drafts on
B-3's pile); the privacy policy's three lists in all 23 languages, dated 2026-11-28; Home's
gift link (`PayDoor` 'home', which `xm_page` does not count) and the owner's rail switch, both
with texts already there.

**Seen** (Chromium, `.screens/step134-check.mjs`, the real server with a throwaway secret and
PayID, 88 checks): a buyer without a pack gave a gift and still had none; the page listed it
again; the friend's phone showed the welcome line once, the pack card and a paid room; the admin
card marked the sale; a buyer with a pack gave one and kept their own code, and a gift link on
that phone changed nothing and said so; ar, he, ta and de at 320 px fit; the Android app showed
nothing, kept no code and made a free room. The buyer with a pack was given an Australian
`/config` answer (no address file locally); on it Home's link opened on the gift. A friend's
phone, placed abroad, went from Home's link to "In Australia?" and gave a gift.

**Gates:** typecheck 0, lint 0, format:check clean, `npm test` outside the sandbox all green
(552 + 731 + 509 + 178 + 455 + 88 across 6 workspaces), `npm audit` exactly the three accepted
ids (glob, minimatch, i18next); CI green after the push (run 46103852276). One server test,
`disconnect.socket.test.ts` "deletes the room once the last player's window closes", failed once
in the full run and passed on the two runs after.

**The agent's readings, the owner's to overturn:** no friend's name or address is asked; a gift
costs a pack's price; the buyer's phone lists its gifts; a gift link never replaces another
working pack; the app shows none of it; Home's link shows wherever the pack is on sale, so a
visitor really abroad who follows it finds only "In Australia?".

**Pushed and deployed the same day** (`ef1fa9a`). Before the deploy no visitor was connected: the
server's log showed three connections in 24 hours, all since disconnected. `ship.sh`, ending
03:43Z — image `funny-multi:ef1fa9a`, `/health` ok, assetlinks, the policy and the old address —
then `ship-funny-family.sh`, ending 03:44Z, every check passing. Production after: the policy
dated 2026-11-28.

**The owner's phone leg, the same day:** a test gift given on one phone (no money sent; "I've
paid" pressed), its link shared to a second phone, which showed the Christmas gift line and the
pack card. The test code is unmatched, so it stops working by itself after 48 hours.

**Owed:** nothing for this step.

~~RESUME HERE (2026-11-28, after Step 133; pushed and deployed).~~ — carried into the note
below. Its text, kept for the record: Steps 122–133 are live (the
game at image `funny-multi:5438de9`; Step 131 was a decision, no code); the owner has seen the
festive room look on the phone. **Next build, Step 134 — #10 gift a pack** (Australia's
gift-card law checked first: a 3-year expiry against 1 August 2027); then #7 the whole-game
video; both in the second deploy by 23 December. Should itch.io switch sub-products on by 14
December, the itch.io step takes the next free number first. No deploys 24–26 December, 31
December–1 January or 6–7 January (#16). **Owed, the owner's:** itch.io support's reply; the
look at the reindeer's bells on the phone; the Play listing's "3–7 players", if wanted; the real
US$2 sponsorship (D4 of Step 125); the admin link on the phone; the live-badge look; Funny
Multi's trader confirmation before 1 Feb 2027.

## Step 135 (task B-29) — the whole-game video (2026-11-28)

**The owner's two answers first:** the reindeer's bells on the phone — looked at, OK; the Play
listing's "3–7 players" — not to be done. Both leave the "Owed" list.

**Plan, owner decisions** ("A, A, B, A, A — go ahead"): D1 A every game; D2 A each story's own
clip as its part; D3 B Save and Share after recording, MP4 first on Apple devices, every video;
D4 A one count, privacy policy in 23 languages; D5 A deployed on its own right after the step.

**Shipped:** as design §8.3's amendment. New `webmDuration.ts`; `recordWobble.ts` records many
clips into one file; `clipSound.ts` schedules sound by part; `RoomGallery.tsx`'s button, states,
Save and Share; 6 new texts and one changed in 23 catalogues (en and ru the agent's, 21 machine
drafts on B-3's pile); `fm_video` and "Videos of the whole game" on `/stats/`; one line in the
privacy policy's visit counts in all 23 languages.

**Seen** (Chromium 158, `.screens/step135-check.mjs`, the built server with a local picture
stand-in): ordinary 3 players 14.82 s, 1.87 MB, no audio track (its 5 s clip 4.43 s); free
Christmas 7 players 34.92 s, 3.72 MB, quiet for six parts, ringing in the golden finale; paid 3
players ringing in all three; solo with 2 bots in the app's address, leaving mid-recording showed
the stopped line, gave no file, and the retry worked. Frames at each story's start and end showed
the stories in order. The first run found Save and Share overflowing at 320 px (de, ta): fixed
(they now wrap), and the de, ta, ar, he run after it fitted them. That fix, a change of classes,
came after the four games above.

**Left open from that check:**
- Some headless recordings end short: ar 14.65 and 14.77 s, he 14.19 and 14.69 s for 15 (the 5 s
  clip 4.43 s). Story changes fell on time, so the end is what is missing — probably frames the
  software encoder had not finished at the stop. The stop rule is the 5 s clip's own from before
  this step. Not measured on a phone.
- At 320 px one Tamil story paragraph in the gallery was 261 px of text in 238 (one random draw).
  The story's own prose, untouched here; not fixed.
- iPhone not tried (B-14).

**Gates:** typecheck 0, lint 0, format:check clean, `npm test` outside the sandbox all green
(553 + 757 + 511 + 178 + 455 + 88 across 6 workspaces), `npm audit` exactly the three accepted
ids (glob, minimatch, i18next); CI after the push. One client test, `App.test.tsx` "starts on
Home", timed out once under load and passed in the full runs after. Android: a TWA of the live
site, checked only as the `?shell=android` address.

**The agent's readings, the owner's to overturn:** gallery order and languages; stories without a
picture left out; the button from two pictures up; one footer by room; a made video kept until
its story, language or picture changes; the stopped line only for leaving the screen (another
failure just brings the button back); the count once per tab.

**Pushed and deployed the same day** (`1739813`, "push it"); CI green (run 46131442854). Before
the deploy no visitor was connected: every connection in the server's last 24 hours had since
disconnected. `ship.sh` — image `funny-multi:1739813`, `/health` ok, assetlinks, the policy and
the old address — then `ship-funny-family.sh` (the `/stats/` section), every check passing,
ending 09:46Z. Production after: the running image is `1739813`'s, the policy names the new
count, the served script holds the button.

**The owner's phone look, the same day:** "tested, ok" — asked to make a whole-game video, play
it to its last second and send it into a chat.

**Owed:** nothing for this step.

~~RESUME HERE (2026-11-28, after Step 134; pushed and deployed).~~ — carried into the note below.
Its text, kept for the record: Steps 122–134 are live (the game at image `funny-multi:ef1fa9a`);
the owner has given a test gift and opened it on a second phone. **Next build — #7 the
whole-game video**, in the second deploy by 23 December. Should itch.io switch sub-products on
by 14 December, the itch.io step takes the next free number first. No deploys 24–26 December, 31
December–1 January or 6–7 January (#16). **Owed, the owner's:** itch.io support's reply; the
look at the reindeer's bells on the phone; the Play listing's "3–7 players", if wanted; the real
US$2 sponsorship (D4 of Step 125); the admin link on the phone; the live-badge look; Funny
Multi's trader confirmation before 1 Feb 2027.

**The admin link on the phone, 2026-11-28:** opened on the owner's phone and saved to Chrome's
bookmarks. No longer owed.

~~RESUME HERE (2026-11-28, after Step 135; pushed and deployed).~~ — carried into the note
below. Its text, kept for the record: Steps 122–135 are live (the game at image
`funny-multi:1739813`). The owner has tried the whole-game video on the phone: OK. Every item of
the second deploy's list is built and live, ahead of 23 December; the next build step is to be
chosen. Should itch.io switch sub-products on by 14 December, the itch.io step takes the next
free number first. No deploys 24–26 December, 31 December–1 January or 6–7 January (#16).
**Owed, the owner's:** itch.io support's reply; the real US$2 sponsorship (D4 of Step 125); the
live-badge look; Funny Multi's trader confirmation before 1 Feb 2027.

## Step 136 (task B-29) — the server disk's backups (2026-11-29)

**Owner decisions, 2026-11-29 (#17):** a backup every day, each kept three days; a drill that
reads a restored copy; Oracle only, no copy outside the account.

**Shipped:** `deploy/oci/backup.py` (`setup`, `status`, `drill [--fresh]`) and DEPLOYMENT.md
§2e (the schedule, what a backup holds, the drill, the untried rebuild path); design §4's note;
tasks.md's #17 line. On production: Oracle's schedule `funny-daily` (incremental, 03:00 Sydney,
kept three days, so at most four of Always Free's five backups) is assigned to funny-vm's boot
volume. A sixth backup is refused by the free tier, never billed.

**The drill, first run (2026-11-29, `drill --fresh`, after the owner's "go ahead"):** the manual
backup took 52 s and its disk 16 s; attached read-only as `/dev/sdb`, its receipt log matched the
live one byte for byte, its counts file was one visit behind the live one, its `.env` matched,
and `/boot` stayed mounted from the server's own disk. The manual backup and the disk were
deleted after.

**Gates:** the step is a Python script and two documents, outside the npm gates; the gates ran
on the whole working tree on 2026-12-07 (B-33 built in it, uncommitted): typecheck 0, lint 0,
format:check clean, `npm test` outside the sandbox all green. `npm audit` is not clean: four new
advisories since Step 135, none from this step — engine.io ≤6.6.12 (GHSA-v775-f652-7rv6,
GHSA-c8pq-854x-25q2) and glob under `@fastify/static` (GHSA-qxr8-q827-836c,
GHSA-c6wh-w8c3-cv3g). The owner chose to commit and push this step first and fix them next, as
their own lockfile-only step (2026-12-07). CI after the push (CI runs no audit).

**Committed 2026-12-07,** a week after the work, on the owner's "commit and push".

**Owed:** nothing for this step. The rebuild path (DEPLOYMENT.md §2e) is written, not rehearsed.

~~RESUME HERE (2026-12-07, after Step 136; pushed).~~ — pushed as `0853f56`, CI green (run
47715418283); carried into the note below. Its text, kept for the record: Steps 122–135 are live
(the game at image `funny-multi:1739813`); Step 136's schedule has run on Oracle since
2026-11-29. **B-32 is cancelled; B-33, the two free professional packs (`?pack=dev`,
`?pack=gis`), is the build**, to be live before the 24 December freeze. Its two packs are frozen
and its code (B-33 step 3) is built and passes every gate but the audit; it sits uncommitted in
the working tree with its tasks.md entries (B-32's cancellation, B-33). **Next, in this order:**
Step 137 — `npm audit fix` without `--force`, a lockfile-only commit (the four advisories
above); Step 138 — B-33's code; then B-33 step 4, the batch of 2 × 650 pictures, after the owner
adds R2 Storage Edit back to the Workers AI token; step 5 the deploy and the owner's game of each
pack. No deploys 24–26 December, 31 December–1 January or 6–7 January (#16). **Owed, the
owner's:** itch.io support's reply; the real US$2 sponsorship (D4 of Step 125); the live-badge
look; Funny Multi's trader confirmation before 1 Feb 2027.

## Step 137 (audit) — `npm audit fix`, lockfile only (2026-12-07)

**Owner decision, 2026-12-07:** "Option A — run npm audit fix (without --force)", as its own
lockfile-only step before B-33's code; then "accept" for the three it could not fix.

**Shipped:** `package-lock.json` only, run with `npx npm@11 audit fix`. Bumped: engine.io 6.6.11
→ 6.6.13 with its own `ws` 8.23.1 and socket.io-adapter's (GHSA-v775-f652-7rv6,
GHSA-c8pq-854x-25q2, and the server side of GHSA-37g9-w4hg-h9qr); `@fastify/static`'s glob
14.0.3 → 14.0.8, minimatch 11.0.4 → 11.0.10, brace-expansion 5.0.12 → 5.1.2
(GHSA-qxr8-q827-836c); socket.io-client 4.8.3 → 4.8.4, engine.io-client 6.6.6 → 6.6.8,
cross-spawn, terser, `@isaacs/nonrecursive-glob-match`. No `libc` churn.

**Accepted by ID on the owner's word (2026-12-07), as `--force` alone would "fix" them by
breaking installs:**
- `ws` GHSA-37g9-w4hg-h9qr (high) in the client's socket.io-client: engine.io-client 6.6.8, the
  newest, pins `ws ~8.21.0`. The browser build maps its Node transport to the browser's own
  WebSocket (engine.io-client's `browser` field), so `ws` never ships to a player; it runs only
  in Node tests.
- glob GHSA-c6wh-w8c3-cv3g and minimatch GHSA-c859-jr93-m5j4: lint and the service-worker build
  only (eslint, workbox-build), never in production.

`npm audit --omit=dev` now lists only the accepted `ws` and i18next (GHSA-6jcc-5g8w-32mx, Step
123); the full audit adds the accepted glob (GHSA-3g3m-2fjr-6pw4, GHSA-c6wh-w8c3-cv3g) and
minimatch (GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4) ids.

**Gates** (on the working tree, B-33 in it): typecheck 0, lint 0, format:check clean; `npm test`
outside the sandbox — site 555, server 523, funny-one 178, shared 485, cloudflare 88 all green.
The client ran with the laptop's CPU at 100% (other VS Code processes): the full run had 18
timeouts and two files that never started, the client alone 6 failures (5 timeouts); those four
files rerun together all passed but "starts on Home", which passed in `App.test.tsx` alone
(63/63) — the load flake of Step 135. None of the bumped packages reaches a jsdom test (the
socket is mocked). CI after the push.

**Not pushed:** one push with Step 138 (B-33's code), as Option A said.

**Owed:** nothing for this step.

~~RESUME HERE (2026-12-07, after Step 137; not yet pushed).~~ — carried into the note below. Its
text, kept for the record: Steps 122–135 are live (the game at
image `funny-multi:1739813`); Step 136 pushed. **B-33, the two free professional packs
(`?pack=dev`, `?pack=gis`), is the build**, live before the 24 December freeze. Its packs are
frozen; its code (B-33 step 3) is built and every gate passes; it sits uncommitted with its
tasks.md entries (B-32's cancellation, B-33). **Next:** Step 138 — B-33's code, then one push for
Steps 137–138 on the owner's word; B-33 step 4, the batch of 2 × 650 pictures, once the owner
has added Workers R2 Storage Edit to the Workers AI token (being done 2026-12-07); step 5 the
deploy and the owner's game of each pack. No deploys 24–26 December, 31 December–1 January or
6–7 January (#16). **Owed, the owner's:** itch.io support's reply; the real US$2 sponsorship (D4
of Step 125); the live-badge look; Funny Multi's trader confirmation before 1 Feb 2027.

## Step 138 (task B-33) — the two professional packs' code (2026-12-07)

**Owner decisions, 2026-12-07:** B-32 cancelled before any build step; B-33 as its block in
tasks.md says — two free packs, «Dev Neuroslop Stories» (`dev`) and «Funny Spatial Stories»
(`gis`), reached by link only, played in English, one pack a room, counted on the public route.
Their 35 texts each were edited by the owner and frozen after the 1-cent test (B-33 steps 1–2).

**Shipped:**

- **Shared:** the two packs (`packages/shared/src/packs/{dev,gis}/options.ts` and `text/en.ts`);
  `SeasonalPackId` (chr26) and `ProPackId` (dev, gis), each config its own kind; a story kind
  `pro` (the whole pack, ending drawn, never golden); `proPackRoom`, `proGameContents`,
  `isSeasonalContent`. Codes, prices, receipts and the pay API are typed to seasonal packs only.
- **Server:** `room:create` takes `pack` (`rooms.ts` `proRoomPack`; ignored outside English and
  under `PACK_ROOMS=off`); a pro room takes no paid code and previews as an ordinary room;
  `pro_view` and `pro_game` counted by pack; `game.pro.test.ts`.
- **Client:** `proPack.ts` reads `?pack=` once a page load; Home starts in English, names the
  pack under the subtitle, sends it instead of a code, and drops it (and its name) in another
  language; the lobby shows the pack's name as the host's switch; no snow, bell, Christmas
  count, Christmas invite or edition footer in a pro room.
- **Landing site:** `/dev/` and `/gis/` forward to `?pack=` (a plain link, no scripts;
  `deploy/ship-funny-family.sh` checks both); /stats/ gains a "professional packs" table.
- No new catalogue strings: the packs' names are English everywhere.

The dev pack's `options.ts` carries the six fragments re-worded during the batch (Step 139).

**Gates** (2026-12-08, the whole tree, Step 139's re-wording in it): typecheck 0, lint 0,
format:check clean; `npm test` outside the sandbox — site 555, client 765, server 523, funny-one
178, shared 485, cloudflare 88. In the full run one server test timed out connecting its real
socket (`game.picture.socket.test.ts`); the server workspace alone then passed 523/523. `npm
audit`: 17 (14 moderate, 3 high), all under the ids accepted in Step 137 — `ws`
GHSA-37g9-w4hg-h9qr, glob GHSA-3g3m-2fjr-6pw4 and GHSA-c6wh-w8c3-cv3g, minimatch
GHSA-g3hv-75wg-m249 and GHSA-c859-jr93-m5j4, i18next GHSA-6jcc-5g8w-32mx. CI after the push.

**Known, left:** a pro story whose ending picture fails shows the holly ending card.

**Owed:** nothing for this step.

## Step 139 (task B-33) — the batch: 2 × 650 pictures in the real bucket (2026-12-07 – 2026-12-08)

**Owner decisions:**

- **2026-12-07:** start step 4. The free Workers AI allowance (10,000 neurons a day) stopped the
  batch after 129 pictures; option A — Workers Paid bought again.
- **2026-12-08, "A":** Flux put an Apple logo on most laptops (a real product) and read "a big
  red cross" as the Red Cross emblem. Four dev fragments re-worded — the junior's laptop and
  the holiday laptop sticker-covered, the kitchen table with no laptop ("sticky notes, cables
  and mugs"), "a big red X" — then 10 test pictures and the 238 affected redrawn. Each flagged
  picture redrawn up to three times, then the bottom strip cut off any still signed; one
  summary sheet for the owner at the end.
- **2026-12-08, a second "A":** the senior's "giant mug" drew beer (flannel and beard read as a
  pub) → "a giant coffee mug"; "a giant chatbot face on a screen" leaked robots into the
  companions → "a giant smiley face on a wall screen". 10 test pictures, then the 225 affected
  redrawn under the same rules.
- **2026-12-08:** the owner spotted a doubled face (dev S027) and asked for every picture with a
  similar defect — the sweep below. Then **"approved"**.

**Owner ops, in order:** R2 Storage Edit added to the `funnyone-ai` token (2026-12-07); Workers
Paid bought (2026-12-07); after the batch, R2 Edit removed (2026-12-08; checked from the PC
without printing the token: R2 answers 403 "Authentication error", Workers AI 200, the token
active until 18 February 2027) and Workers Paid cancelled (2026-12-08; it runs out on
3 January 2027).

**Shipped:** no code of its own — `cloudflare/packbatch.mjs` (Step 116) drew both packs as it
is, `--pack dev|gis`, on 5189 (inspector 5182). Local copies, manifests and review sheets in the
gitignored `.picture-review/packs/{dev,gis}/`. The six re-worded dev fragments are in Step 138's
`options.ts`, its header recording why; the gis pack was not re-opened.

**The batch:**

- **dev:** 650 stored. About 1,520 draws: the first 650, then 238 and 225 redrawn for the two
  re-wordings; the current wording took 996 draws (451 stored at the first, 102 the second, 63
  the third, 28 the fourth, 6 later). **19 cut** for a signature: S043 S071 S116 S121 S124 S154
  S159 S169 S202 S229 S231 S239 S242 S249 S334 S356 S481 S624 A21. **S172** keeps its 10th
  draw of 11.
- **gis:** 650 stored from 1,010 draws (422 at the first, 148 the second, 43 the third, 28 the
  fourth, 9 later). **11 cut:** S031 S086 S223 S234 S284 S331 S584 S585 S596 S620 S621.
- About 2,530 draws, ≈ **US$5.30** of Workers AI at packbatch's ≈ US$0.0021 a draw, on top of
  the month of Workers Paid (US$5).

**The anatomy sweep (2026-12-08).** The earlier review rounds, looking mainly for signatures,
logos, merged pairs and people in the endings, had missed body faults. Four reviewer subagents
went through all 1,300 pictures for them, the agent checking every call; each fault was
redrawn until clean, under the same three-redraw rule.

- **dev:** a doubled face or head S027, S366, S118 (a face merged into a device), S221 (two
  caps); a bare foot with no leg, the barefoot coder at the kitchen table, S067, S318, S319,
  S566 (its 7th draw), S567; a third or floating hand S298, S408, S528, S587; one arm shared
  S245; characters drawn onto the whiteboard S150, S285; a head inside the smiley S101; S135,
  S300, S481.
- **gis:** a doubled face S036, S435; the held egg fused into a face or a back S514, S584,
  S585, S586, S600; characters drawn onto the map S074, S084, S112, S184, S224; floating or
  legless S053 (its 7th draw, the technician leaping off the cliff), S193, S298, S393, S520,
  S593; a third hand S299, S377, S391, S437, S604; kangaroo tails on people S001, S089, S352,
  S603; S063, S246.
- **Left as minor, told to the owner:** dev S048, S073, S196, S381, S474, S478 (a stray shoe, a
  floating bucket, an odd hood, a loose paper) and the coder standing on the kitchen table
  (S068, S069, S193–S195); gis S020 and S030 (a beret over a cap's brim), S094, S212, S310,
  S452, S455, S564, S588.

The owner approved the summary sheets (`fixed-anatomy-{dev,gis}.jpg`) and the overview of each
pack's 650.

**Verified:** `status` — 650/650 in the bucket for each pack, none missing. After the approval,
nine fetched from the public Worker (`/i/<key>.png`) — dev S001, S027, S481, S566, A01; gis
S053, S089, S584, A25: 200 `image/webp`, each byte-identical to the local copy.

**Known artefacts, for the next pack's prompts:** Flux Schnell puts an Apple logo on a laptop,
stickers or not; a "giant mug" beside flannel and a beard is beer; a chatbot face turns other
characters into robots; outdoor Australian scenes grow kangaroo tails on people; a held egg
fuses into a face; "on a map" or a whiteboard pulls the characters into the drawing; a barefoot
character at a table grows a loose foot or stands on the table; doubled faces and third hands
in about one picture in thirty; signatures in about one draw in four.

**Gates:** Step 138's — one commit for both.

**Owed:** nothing for this step.

~~RESUME HERE (2026-12-08, after Steps 138–139; not yet pushed).~~ — carried into the note below;
it was already out of date when read: Steps 137–139 had been pushed, CI green. Its text, kept for
the record: Steps 122–135 are live (the
game at image `funny-multi:1739813`); Step 136 pushed; Steps 137–139 committed, not pushed. B-33's
code and its 2 × 650 pictures are done. **Next:** one push of Steps 137–139 on the owner's word,
then CI; B-33 step 5 — the deploy, outside the freeze, and the owner's game of each pack on the
phone, before 24 December. No deploys 24–26 December, 31 December–1 January or 6–7 January
(#16). **Owed, the owner's:** itch.io support's reply; the real US$2 sponsorship (D4 of Step
125); the live-badge look; Funny Multi's trader confirmation before 1 Feb 2027.

## Step 140 (task B-33) — the packs' deploy and the owner's look (2026-12-08)

**Owner decisions, 2026-12-08:** "D1 a, D2 a, D3 a — go": deploy today, after a local browser
check; a pro story whose ending picture fails keeps the holly ending card (rare: the pictures
are stored); link only — no change to the landing page or the Play listing.

**Found at the start:** the RESUME note said Steps 137–139 were not pushed; they were, CI green
(runs 47965432332 and 47977931596), `origin/main` at `807e0af`.

**The local check** (`.screens/step140-check.mjs`, gitignored): the production build on 3000,
the picture Worker stand-in on 5185 reading the public library; phone-sized Chromium. A whole
3-phone game per pack from `?pack=dev` and `?pack=gis`: Home and the lobby name the pack in
English, the host's switch on, a guest who joined by the code sees the name; no snow and no
Christmas word on Home, in the lobby or on the end screen (an ordinary room snows today, the
control); every option offered is the pack's (35 of 35 each); every story pictured, 12 of 12
pictures from the stored library, none missing, no broken image. `?pack=dev` then French on
Home: the pack goes, and the room is an ordinary French one with Christmas on. The counters
count `pro_view` and `pro_game` by pack; a game counts once per player's tab, as the /stats/
note says.

**Before the deploy:** SSH timed out — the home IP had moved;
`py -3.10 deploy/oci/network.py` re-pointed the port-22 rule (the `oci` package is only in
Python 3.10 here). The VM's `.env` has no `PACK_ROOMS` line, so pack rooms are on. No game open:
0 sockets open, the last socket event 686 minutes old.

**Deployed:** `ship.sh`, ending 03:44Z — image `funny-multi:807e0af` (the running container's
image id matches it), `/health` ok, assetlinks, the policy, the old address; then
`ship-funny-family.sh`, ending 03:45Z, every check passing. After: `/dev/` and `/gis/` on the
landing site point to `?pack=dev` and `?pack=gis`; the /stats/ script holds the professional
packs table; the game's served script holds both pack names.

**The owner's look:** dev "ok"; gis "ok only on desktop, but on smartphone it opens a standard
one with Christmas". The server log showed why: seven `GET /gis` on the game's own host
(`www.funny37.oursharedcode.com`) from the home IP, 04:26–04:30Z — the phone had opened the
game's address, not the landing site's, and the game's SPA fallback served an ordinary Home
there. The landing site's `/gis/` was never involved. Owner decision "a": the game's host
forwards the short addresses too — B-33a, Step 141. Then, on the phone, from the landing site's
`/gis/`: ""gis" tested ok". **B-33 closed.**

**Counts:** every `pro_view` and `pro_game` on the public route today is the owner's; the
agent's production checks were curl only, which runs no page and counts nothing.

**Owed:** nothing for this step.

## Step 141 (task B-33a) — the packs' short addresses on the game's host (2026-12-08)

**Owner decision, 2026-12-08:** "a — go" — the game's own host forwards `/dev` and `/gis`.

**Shipped:**

- **Server:** `proPackPaths.ts` — `GET /dev`, `/dev/`, `/gis`, `/gis/` under the base path
  answer 302 to `?pack=<id>`, keeping the request's own query (the Android app's
  `shell=android`) and the path's pack over any `pack=` in it; registered in production
  beside the invite preview, before the SPA fallback. `proPackPaths.test.ts` (8): the four
  paths, the kept query, the path winning, a sub-path base, and `/`, `/devs`, `/dev/x` still
  served the bundle.
- **Deploy:** `ship.sh` checks after each deploy that `https://$FM_HOST/dev` and `/gis` answer
  `302` to their links.

**Gates** (2026-12-08): typecheck 0, lint 0, format:check clean; `npm test` outside the
sandbox — site 555, client 765, server 531, funny-one 178, shared 485, cloudflare 88; `npm
audit`: 17 (14 moderate, 3 high), all under the ids accepted in Step 137. CI after the push.

**Pushed and deployed the same day.** Pushed on the owner's "confirm" (`5146425`, with Step
140's record); CI green (run 48016799675). Before the deploy two sockets were open (since 04:48Z
and 08:04Z, no room recorded — likely the owner's own test tabs); the owner said "deploy
anyway". `ship.sh`, ending 09:37Z — image `funny-multi:5146425` (the running container's image
id matches it), every check passing, the two new ones included: `/dev` and `/gis` answer 302 to
`/?pack=dev` and `/?pack=gis`. Checked after: `/gis/` and `/dev/` the same, and
`/gis?shell=android` keeps its flag (`/?shell=android&pack=gis`). **B-33a closed.**

**Owed:** nothing for this step.

~~RESUME HERE (2026-12-08, after Steps 140–141; pushed on the owner's "confirm").~~ — carried
into the note below; its next step, the deploy, is in Step 141.

~~RESUME HERE (2026-12-08, after Steps 140–141; deployed).~~ — carried into the note below; at
the 2026-12-09 /morning the owner asked for B-33b in place of the step proposed (B-27). Its
text, kept for the record: B-33 and B-33a are closed: both
packs live, reached from the landing site's `/dev/` and `/gis/` and from the game's own `/dev`
and `/gis` (the game at image `funny-multi:5146425`). This record's own commit is the last of the
day. **Next:** no build is queued — the owner picks at the next /morning (open: B-29a, B-27,
B-31 and the rest of the backlog); watch the packs' counts on /stats/ as office parties start.
No deploys 24–26 December, 31 December–1 January or 6–7 January (#16). **Owed, the owner's:** itch.io support's reply; the real US$2 sponsorship
(D4 of Step 125); the live-badge look; Funny Multi's trader confirmation before 1 Feb 2027.

## Step 142 (task B-33b) — the professional packs' backgrounds (2026-12-09)

**Owner decisions, 2026-12-09:** at /morning the agent proposed B-27 (a)+(b) with six decisions;
the owner asked instead for the packs' own backgrounds — the same faint lines on the same cream,
pictures of each trade in place of the squiggles and the star, sample pictures attached — and
six candidates to pick from (B-33b). On the private preview page: "replace the bug with" a
picture the owner supplied, "zoom and rotate as you decide"; then the picks, "DEV 1, GIS 2".
After the check: the bug picture is the owner's own ("a, I made it"), and the laptop keeps the
agent's repeating tiles ("keeping the repeating pattern"). B-27's six decisions stay open.

**Shipped:**

- **Pictures:** `apps/funny-multi-client/public/backgrounds/dev.svg` (18 KB) — 13 scattered
  pictures, the dark lines at 12%: a head with an idea, the AI bug twice (top centre tilted up,
  bottom tilted down), a 1001/0101 file, an AI bulb, an org chart, code, a terminal, a branch, a
  merge, braces, a chip, a robot, a database; `gis.svg` (13 KB) — 15 small pictures in staggered
  rows at 9%: a pin, a pin on layers, a location target, a globe, a compass, a satellite, a dish,
  a drone, a route, a polygon, a mountain, contours, a folded map, layers, an SHP file. Each a
  seamless tile (400 × 800 and 400 × 720), each picture defined once and placed with `<use>`.
  Most are Tabler Icons 3.56.0 (MIT), the licence in each file's comment; the head, the bug, the
  dish and the contours are the project's own. The bug is traced from the owner's picture: lines
  thickened to the icons' weight, legs and feelers filled, its letters 10% smaller to clear the
  body line.
- **Client:** `BackgroundDoodle` takes `pack` and draws the file as its layer's CSS background,
  repeated at the tile's own size from the top centre (`PACK_BACKGROUNDS`), hidden from screen
  readers. HomeScreen tells App the pack a room made there would play (`onProPack`, a layout
  effect, so a pack's link never paints the squiggles first); App shows it on Home then, and in
  the room from the lobby to the end screen while `pack.on` — the host's switch takes it off
  every phone and brings it back, as the snow. Anywhere else, the squiggles.
- **Tests (+20):** `BackgroundDoodle.test.tsx` (14: the layer for no pack and for each pack, its
  size and position, a sub-path base; each file well-formed, its size the layer's, every `<use>`
  resolving in its own `<defs>`, no script, image, style or link, the MIT notice, under 24 KB;
  a file for every pack and no other); `App.test.tsx` (4: the pack link's Home and every screen
  of its room, the switch, a joiner, the squiggles kept on a plain Home and in plain and
  Christmas rooms); `HomeScreen.test.tsx` (2: the pack told, dropped in another language and told
  again in English; none on a plain Home or a join link).
- **Docs:** design §8.6; README credits Tabler Icons beside the other borrowed assets.

**Laptop layout:** the first build stretched each tile over the screen as the squiggles are
(`cover`); on 1280 × 800 that blew dev's tile up about three times and left both bugs off the
screen. Both now repeat at their own size: a phone shows about one tile, as picked; a laptop
more of them. The owner kept it.

**The local check** (`.screens/step142-check.cjs`, gitignored; Chromium against the dev servers
on 5183 and 3000): 21 of 21. A plain Home keeps the squiggles. For each pack on a phone: Home,
the host's lobby and a joiner's lobby show it; the joiner's Home, opened by the room's link,
does not; the host's switch takes it off both phones and back; round 1 shows it. On a 1280 × 800
laptop, Home shows each. Both files served 200 as `image/svg+xml`; no console errors. WebKit not
run (Avast).

**Gates** (2026-12-09): typecheck 0, lint 0, format:check clean; `npm test` outside the sandbox
— site 555, client 785 (765 + 20), server 531, funny-one 178, shared 485, cloudflare 88. The
laptop's CPU sat at 100% (other VS Code processes): the full run had 70 client failures in 7
files (timeouts, and in `App.test.tsx` the empty renders that follow them) and 2 server ones (a
grace-window socket test, a `waitUntil`) with one unhandled ack timeout. The 7 client files
rerun with two workers left 2 timeouts, which passed one file at a time (106/106); the 3 server
files one at a time passed 91/91 — the load flake of Steps 135 and 137. After the owner's
answers (`dev.svg`'s notice, design, tasks) `BackgroundDoodle.test.tsx` and format:check again,
clean. `npm audit`: 17 (14 moderate, 3 high), all under the ids accepted in Step 137. CI after
the push.

**Owed:** the deploy, on the owner's word, before the 24 December freeze (#16), then the owner's
look at both packs on a phone and a laptop — that closes B-33b, which stays open until then.

~~RESUME HERE (2026-12-09, after Step 142; pushed on the owner's confirm).~~ — carried into the
note below; CI on that push passed (run 48167610094).

## Step 143 (tasks B-33c, B-33b) — both pictures in a pack story's still; both deployed and closed (2026-12-09)

**Owner decisions, 2026-12-09 (/morning):** D1 — B-33b's deploy now; D2–D7 of B-27 "as
recommended", now written under B-27 in `steering/tasks.md` (they were not recorded on
2026-12-09's first proposal). A new request: the end screen's still download should carry
"pictures 1 and 2 … only one picture added. The video has two pictures"; asked where, the owner
picked "pictures on top" (scene, ending, then the text and the footer).

**The cause:** `buildStoryImageFile` fetched the ending only for a golden or a paid story. A
professional pack's story (B-33, `kind: 'pro'`) is neither, though its ending is drawn
(`drawsEnding`) and its video shows it — so a dev or gis story's still had the scene alone.

**Shipped:** `downloadStory.ts` draws any ending the story has, under the scene, best-effort as
before; the server sends one only where `drawsEnding`, so a base or slice story is unchanged.
`downloadStory.test.ts`: the old "never draws an ending for a story that is not golden" became
the pro story's case (both pictures, the prose at 1024 + 28, the landing page's footer), plus a
story without an ending (one fetch, the prose at 512 + 28). Design §4.4's client line; B-33c in
tasks.

**The local check** (`.screens/step143-check.cjs`, gitignored; Chromium against Vite on 5183):
the real module, two generated pictures — 512 × 1330 with both, picture 1 then 2 then the text
and footer; 512 × 818 with one. No page errors.

**Before the deploy:** the agent's read of the server's log was refused twice by the auto-mode
classifier ("Unauthorized Access") on the owner's "D1 now"; and `ship.sh` builds the working
tree, so B-33b alone would have shipped this step's uncommitted change under `39fc43d`'s tag.
The owner then said "commit, push and deploy": one deploy carries B-33b and B-33c.

**Gates** (2026-12-09): typecheck 0, lint 0, format:check clean; `npm test` outside the sandbox
— site 555, client 786 (785 + 1), server 531, funny-one 178, shared 485, cloudflare 88, no
failures. `npm audit`: 17 (14 moderate, 3 high), the ids accepted in Step 137. CI after the
push.

**Pushed and deployed** on the owner's "commit, push and deploy": `39fc43d..f377ddc`, CI green
(run 48195329188). **Before the deploy (B-27):** the whole server log held 3 sockets, none open,
the last event about 118 min old. `deploy/ship.sh`: every check passed (health, assetlinks, the
policy, the old address's 301, `/dev` and `/gis` → 302 to their links). Checked after: the
running container's image is `funny-multi:f377ddc`'s; `/backgrounds/dev.svg` (18,015 B) and
`gis.svg` (12,980 B) answer 200 `image/svg+xml`; the live bundle `index-m9uDnF5z.js` names them.

**Owed:** the owner's look at `/dev/` and `/gis/` on a phone and a laptop and one dev or gis story
downloaded on a phone — that closes B-33b and B-33c.

**Closed:** the owner checked both packs on a phone and a laptop, the download included ("checked
on phone and laptop, all ok — close both", 2026-12-09). B-33b and B-33c moved to
`steering/tasks-done.md`.

~~RESUME HERE (2026-12-09, after Step 143; pushed and deployed).~~ — carried into the note below.

~~RESUME HERE (2026-12-09, after Step 143; B-33b and B-33c closed).~~ — carried into the note
below.

## Step 144 (tasks B-34, B-35) — a laugh in the packs' videos; every player's pack look, and the title's word (2026-12-09)

**Owner decisions, 2026-12-09:** at /morning the agent proposed B-27 (a)+(b) with two more
decisions, D8 (whether an ended room counts as live; recommended C, for 10 minutes after its end)
and D9 (a game's start during a drain; recommended B), both still open. The owner asked instead
for "music to the final downloadable video 4 or 5 seconds", with ten free-licence options for
each of gis and dev, a funny melody or sound. The agent suggested 5.0 s, a clip's length, and ten
CC0 or public-domain sounds a pack; the owner picked Kinoton's "Sitcom Laughter 9x, Small
Audience" (Freesound 383207, CC0), "start 35 sec + length 5 sec", then "B, both": **E1 B**, start
at 34.4 s so the laugh peaks 2.0–2.8 s, on the ending; **E2**, both packs, the 5 s clip and
every part of the whole-game video (B-34). Mid-step, with a screenshot (B-35): an invited
player's join screen wore the standard background; Home's name box goes ("Dev Neuroslop
Stories", "Funny Spatial Stories") and the word "AI SLOP" or "SPATIAL" goes under "Multi". The
same message asked for the packs in every language: B-36, Step 145.

**Shipped (B-34):**

- `apps/funny-multi-client/public/sounds/sitcom-laugh.mp3` (new): the recording from 34.4 s,
  5.000 s, mono 44.1 kHz 96 kbps, 60,857 B, −19.0 LUFS like the bells, faded over its last 0.3 s;
  precached with the app (`vite.config.ts`'s note).
- `clipSound.ts`: `SITCOM_LAUGH_PATH`; a part's sound is a path, and `openClipSound(audioPaths,
  voicePaths)` loads each file once — every one must load, as the bells had to. `recordWobble.ts`:
  `WobbleVideoOptions.pro`; `clipAudio` gives a festive story the bells, a professional pack's
  the laugh and any other none, in the 5 s clip and in every part of the whole-game video.
  `RoomGallery.tsx` passes `pro` from the story's content.
- README credits the laugh (Kinoton, Freesound, CC0 1.0); design §8.3 amended.

**Shipped (B-35):**

- **Shared and server:** `ProPackConfig.tag` — dev "AI SLOP", gis "SPATIAL", English in every
  interface language. The join ack names the room's pack (`RoomJoinAck.pack`, §5 amended), as the
  create ack has since Step 133.
- **Client:** `Wordmark` takes a `tag`, the word on a pink tab under the title's end and inside
  the heading ("Funny Multi AI SLOP"); Home's name box is gone. LobbyScreen's invitation — Copy
  link, its QR code, the join screen's own QR code — carries `&pack=<id>` while the pack is on.
  `proPack.ts`: `invitePack` dresses the join screen (the word, the pack's background), and
  `proPackLink` ignores a `pack` beside `room`, so an invitation counts no `pro_view` and makes
  none of the invitee's own rooms the pack's; App's `leaveJoinLink` takes it off the address with
  the invitation. The join takes the room's pack from the ack, so the look runs on into the lobby
  with no frame of squiggles. Design §5 and §8.6 amended.

**Tests:** server 531 → 533 (`pack.socket.test.ts`: a joiner's ack says what the lobby then
says, off too; a room with no pack says so). Client 786 → 803: Wordmark's tag; Home's word and
the invitation's look, the join payload unchanged and the pack taken from the ack, an older
server's ack, start-over; App: the look on an invitation's join screen and into its room, a lost
seat's plain Home, a pack link's page kept; LobbyScreen's invitation with the pack on and off; the
funnel's no visit for an invitation; the laugh in RoomGallery and recordWobble.

**The local checks** (Chromium against the production build on 3000, the worker stand-in on 5185
over the live library), both scripts gitignored:

- `.screens/step144-check.mjs`, 54 of 54, for dev and gis: Home's word under "Multi", no name
  box, the pack's background; the host's invitation `?room=…&lang=en&pack=<id>`; each guest's join
  screen in the pack's look, never a frame of squiggles on the way into the lobby; a full
  three-phone game. The whole-game videos 14.83 s and 14.93 s, opus, every part loudest at 2.4 s
  (−11.5 dB); the clips 4.93 s and 4.94 s, loudest at 2.4 s (−11.3 dB). Counters: one
  `pro_view` per pack, none for the four invitations, three `pro_game` each.
- `.screens/step135-check.mjs A C`, 20 of 20: an ordinary story's clip is silent, with no audio
  track; a paid one rings in every part.

**Gates** (2026-12-09): clean before Step 145 began; the final run, of both steps on one tree,
is in Step 145's entry.

**Seen, not caused here:** a pack game's whole-game video counts as `fm_video` `base` on
`/stats/`, as its beacon names no pack. Filed as B-33d.

**Pushed and deployed** with Step 145, in one commit: its entry has the record.

**Owed:** the owner's look on a phone — a dev or gis video's laugh, an invitation opened on a
second phone — which closes B-34 and B-35; and the owner's answer on the lobby's pack name, the
label of the host's switch: stay, or become the word too.

**Closed:** the owner's look on a phone ("checked, all ok — close all three", 2026-12-09). B-34
and B-35 moved to `steering/tasks-done.md`; the lobby's pack name, still the owner's to answer,
is now B-35a.

## Step 145 (task B-36) — the professional packs in every language (2026-12-09)

**Owner decisions, 2026-12-09 (on the plan: "F1 A, F2 A, F3 A, F4 A, F5 A, F6 A"):** **F1 A** all
23 languages, ar, he and fa included — nothing in these packs is a festival; **F2 A** the agent
drafts them, each file `needs-<code>-review` and on B-3's pile, and the owner reads the Russian
before the deploy; **F3 A** each trade's own words in each language, often its English
loanwords, every scene kept so the one set of pictures fits; **F4 A** a pack link opens in the
visitor's own language, and the pack plays in any; **F5 A** the names and the title's word stay
English; **F6 A** B-36 now, then B-27.

**Shipped:**

- **Texts:** `packages/shared/src/packs/{dev,gis}/text/<code>.ts` for the 22 other languages, 35
  a file — 1,540 texts. ru is the agent's own, for the owner's read. The other 21 were drafted by
  six agents by language family (fr, it, es-es, es-419, pt-br; de, uk; zh, yue, ja, ko; ar, he,
  fa; hi, bn, ta, te; id, sw, yo), each to its language's base template and slot rules, the
  reviewer's notes and the drafter's doubts in each file's header. The lead agent settled two:
  zh's burnt-out senior is 被加班掏空, "hollowed out by overtime", not 被996掏空, a
  labour-politics term too pointed for a work-safe pack; pt-br's outback is «sertão
  australiano», as «outback» names a steakhouse chain to Brazilian ears. Local turns for a
  reviewer's eye: the Friday release moves to the week's last working day (Thursday at five in
  he, the week's last hour in ar and fa); ja and ko open every slot-4 text with an adverb, so the
  template's と / 와(과) reads "with" and not "and".
- **Registry:** `DEV_TEXTS` and `GIS_TEXTS` (`{dev,gis}/text/index.ts`) are keyed by every
  `AuthoredLanguage`, so TypeScript refuses a missing one; `PACKS.dev` and `PACKS.gis` take
  `languages: AUTHORED_LANGUAGES`, and `PACK_TEXTS` both maps. `proPackRoom` is unchanged — the
  link's pack where the pack has the language — and now holds in every language.
- **Client:** the pack link no longer forces English. The create screen starts in the link's
  `&lang=`, else the device's language, as a plain Home does, and no flag turns the pack off.
  Wordmark's tab sits under the title's reading end (`text-end`): the left in ar, he and fa.
- **Comments brought up to date:** `rooms.ts` (`proRoomPack`), `proPack.ts`, the packs'
  `schema.ts`, and the landing site's `/dev/` and `/gis/` door (`extra.ts`): the door stays
  English, as the names are, and the game behind it opens in the visitor's language.
- **Docs:** design §4.4 "Languages and texts" and §8.6 amended; B-36's decisions and state in
  tasks.md; B-3's list gains the 21 × 70.

**Tests:** shared 485 → 800. Every pack's texts now run through one per-language suite: ids,
trimmed, at most 70 characters, unique in a slot, NFC, no punctuation of their own, the Russian,
Ukrainian and Yoruba rules, each language's slot shapes, and every story told with nothing left
over. Three new slot shapes: he slot 1 carries «ו», fa slot 1 opens with «با» and slot 4 ends in
«ند», ar slot 1 leaves «و» to the template. The professional packs: every language theirs, the
link's pack in every language, each id resolving to its language's own text. Client 803 → 804:
Home keeps a pack link's `&lang=`, opens in the device's language, keeps the pack through de and
ar and tells App so in every language (four tests in place of three English-only ones). Server,
533 still: rooms in eight languages, ar, he and fa among them, play the link's pack, and an ar
room's create ack says so (in place of "ignored in another language").

**The local check** (`.screens/step145-check.mjs`, gitignored; Chromium at 320 × 640 against the
production build on 3000, the worker stand-in on 5185 over the live library): 420 of 420. dev
and gis, each in ru, ar and ta:

- the pack link on a phone in that language opened Home in it (ar right to left), the word under
  the title's reading end (the left in ar), the pack's background, nothing wider than 320 px;
- `room:create` sent the language and the pack, and the invitation carried both
  (`?room=…&lang=ar&pack=gis`); two guests' English phones read its join screen in the room's
  language, in the pack's look;
- every round offered exactly the pack's five options in that language, on every phone; no
  reveal showed an English pack text; all three stories pictured and the pack's;
- the 5 s clip: 4.7–4.9 s, with sound;
- counters: one `pro_view` and three `pro_game` per pack and language, filed under ru, ar and ta.

The texts' own checker (`.screens/step145-lint.mts`, gitignored) finds no problem in any of the
46 files.

**The owner's read of the Russian** (decision F2 A), from `.screens/step145/ru-stories.txt`
(gitignored), the ten stories that use each of the 70 texts once: "ok tested", 2026-12-09, no
change asked; both `ru.ts` headers and design §4.4 say so.

**Gates** (2026-12-09):
- typecheck 0, after one leftover type in `packs.test.ts`;
- lint 0;
- format:check clean, after prettier on `packs.test.ts`;
- `npm test` outside the sandbox — site 555, client 804, server 533, funny-one 178, shared 800,
  cloudflare 88. The full run had one server failure, `disconnect.socket.test.ts`'s "gives a
  page back after the lobby's window a fresh connection": the known load flake of Step 27 on.
  That file alone passed three times (21/21), and the server workspace alone 533/533.
- `npm audit`: 17 (14 moderate, 3 high), all under the six ids accepted in Step 137; the
  lockfile unchanged.
- CI green after the push (run 48274053371).

**Size:** the texts add about 100 KB to the client's code (1.2 MB of JavaScript in all); the
precache is 83 entries, 1,711 KiB.

**Pushed and deployed, with Step 144,** on the owner's "Commit and push", then "Deploy now":
`421fd1a..177390e`, CI green (run 48274053371, 2 min). **Before the deploy (B-27):** the whole
server log held 19 sockets, none open; the last event, 09:46Z, was 7 min old at the check, under
the 12 min a page may come back in, and the owner said "please proceed with the deploy now".
`deploy/ship.sh` only — the landing site's change is a comment, and Funny One is untouched —
ending 09:57Z, every check passed (health, assetlinks, the policy, the old address's 301, `/dev`
and `/gis` → 302 to their links). Checked after: the running container's image is
`funny-multi:177390e`'s, no restarts; `/sounds/sitcom-laugh.mp3` answers 200 `audio/mpeg`,
60,857 B, the repo's bytes; the live bundle `index-CJrox9p3.js` (1,193,469 B) holds "AI SLOP",
"SPATIAL", the laugh's path, every pack id in 23 languages and the Russian texts.

**Owed:**
- the owner's look in a language or two, which closes B-36;
- B-3's native review of the 21 drafts. For B-3, seen here: the base Indonesian pool writes
  «selasa» in lower case, where the pack capitalises day names as Indonesian spelling does.

**Closed:** the owner's look, in the same message as B-34's and B-35's ("checked, all ok — close
all three", 2026-12-09). B-36 moved to `steering/tasks-done.md`; the 21 drafts stay on B-3's
pile.

~~RESUME HERE (2026-12-09, after Steps 144–145; pushed on the owner's word).~~ — carried into
the note below.

~~RESUME HERE (2026-12-09, after Steps 144–145; B-34, B-35 and B-36 closed).~~ — carried into
the note below.

## Step 146 (task B-37) — the waiting face's Santa hat (2026-12-09)

**Owner request and decision, 2026-12-09:** at /morning the agent proposed B-27 (a)+(b) with
D8 and D9 still open (rebuilt options: D8 A live until everyone leaves, B not live, C live for
10 min after the end — recommended; D9 A allow, B refuse with the updating message — recommended,
C allow in the drain's first 5 min). The owner asked instead, with a screenshot of the waiting
screen: in the Christmas pack's whole game only — every story the pack's, not the free game's
one Christmas story — a Christmas hat on the waiting face, five options to pick from. The agent
drew five on the real mascot (`.screens/xmas-hat/sheet.png`, gitignored: 1 classic Santa hat,
2 the same slipping over one eye, 3 an elf hat with a bell, 4 a knitted bobble beanie, 5 a
Christmas-cracker paper crown), recommending 1. The owner: "1, ship it on its own" — not with
B-27. B-37 filed.

**Shipped:**

- `WaitingMascot.tsx`: `hat` — a red Santa hat, white fur brim, the tip flopping right to a white
  pompom, tilted 8° with the face, the sheet's drawing exactly. With it the viewBox grows 12
  units upward (`0 -12 100 112`).
- `WaitingScreen.tsx`: `content`, the story this player just wrote in (round:start's); the hat
  when it is `kind: 'paid'`, pack `chr26` — every story of a paid game, and only those. The
  element is h-36 with the hat, h-32 without, so the face keeps its size. `App.tsx` passes
  `round?.content`. RevealScreen's use of the same face is unchanged.
- Design §8.5 amended; B-37 in `steering/tasks.md`.

**Tests:** WaitingScreen — the hat and its box in a paid Christmas game; none for no content,
base, a slice, a golden story, dev or gis. App — round:start's content reaches the waiting
screen: a golden story's round has no hat, a paid one's has.

**In a real browser** (`.screens/step146-check.mjs`, gitignored; the local production build,
server on 3000, a code minted with a throwaway secret; 28 checks, no problem): a paid room in en
and in ru at 360 px, host and first guest — the hat on both waiting screens, the face's box
128×144, nothing wider than the screen; he at 320 px — outside the pack's languages, so as a
guest of a multi-language paid room (B-15) — the same; a free Christmas room — no hat on a golden
story's round or a slice's; a dev room — none. Screenshots in `.screens/step146/`.

**Gates** (2026-12-09/10):
- typecheck 0; lint 0; format:check clean, after prettier on the five changed files;
- `npm test` outside the sandbox: server 533, funny-one 178 (alone, after 4 timeouts in the
  full run), shared 800, cloudflare 88. Client: the full run had 3 failures, reruns 17 then 2 —
  every one a timeout or "Failed to start forks worker", with the CPU at 100% from other work on
  the machine; the known cold-start flake of "starts on Home" (Steps 88, 130, 137) among them.
  `App.test.tsx` alone 71/71 at the default timeout, then the whole client workspace 807/807.
- `npm audit`: 17 (14 moderate, 3 high), all under the six ids accepted in Step 137; the
  lockfile unchanged.
- CI: after the push.

**Pushed and deployed** on the owner's "push and deploy": `79ef865..1c76d21`, CI green (run
48316805416, 2 min). **Before the deploy (B-27):** the whole server log held 27 sockets, 3 of them
open, connected 10:54–10:56Z with no socket event since (115 min at the check), and the server's
own count (`stats:get`, from this PC) said one room was open; the log does not record a game's
moves, so the agent held the deploy and asked. The owner: "deploy". `deploy/ship.sh` only, ending
14:05Z, every check passed (health, assetlinks, the policy, the old address's 301, `/dev` and
`/gis` → 302). Checked after: the running container's image is `funny-multi:1c76d21`'s, no
restarts; the live bundle `index-DVi8_joM.js` (1,194,162 B) holds the hat and its viewBox.

**Owed:** the owner's look in a paid Christmas game, which closes B-37.

**Closed:** the owner's look ("checked, all ok — close B-37", 2026-12-10). B-37 moved to
`steering/tasks-done.md`.

~~RESUME HERE (2026-12-10, after Step 146; B-37 committed, not pushed).~~ — carried into the
note below.

~~RESUME HERE (2026-12-10, after Step 146; B-37 live).~~ — carried into the note below.

~~RESUME HERE (2026-12-10, after Step 146; B-37 closed).~~ — carried into the note below.

## Step 147 (task B-38) — the professional packs' buttons on the landing page (2026-12-10)

**Owner request and decisions, 2026-12-10:** at /morning the agent proposed B-27 (a)+(b) with D8
and D9 still open. The owner asked instead, with a screenshot of the landing page's top: beside
"Christmas pack — try it free", at the top and at the foot, "Play GIS stories" and "Play AI Slop
stories", five designs to pick from. The agent drew five on the real page, desktop and phone
(`.screens/landing-pro-buttons/sheet.png`, gitignored; 1 the same red-button pill in teal and
violet, 2 white pills in the packs' colours, 3 tilted pastel stickers with a FREE tag, 4 a dashed
"for office teams" card, 5 each pack's in-game wallpaper), recommending 2, and asked G1 (the
owner's words or the game's pack names), G2 (23 languages or English) and G3 (all year or with
Christmas). The owner: "2 + add small label "FREE" to both buttons; G1–G3: A A A". B-38 filed.

**Shipped:**

- `proStrings.ts` (new): "Play {name} stories" and the tag in all 23 languages, `{name}` "GIS" or
  "AI Slop" everywhere (G1 A); en the owner's, ru the agent's («Играть в истории GIS»,
  «БЕСПЛАТНО»), 21 machine drafts on B-3's pile, each tag the word that language's "Free and open
  source" already uses.
- `render/page.ts`: the two Christmas places became bands every page has (`buttonBand`): the
  Christmas button where the page has the edition, then the pair, GIS first. Each pack's button
  is a link to `fmPackUrl` (`links.ts`, new): `?lang=…&pack=…&from=hub&hv=a`, its name the label
  and the tag (WCAG 2.5.3), the icon decoration. `main.ts` sets their `hv` to the design shown,
  as for the other links to Funny Multi.
- `styles/landing.css`: `.band` for `.xmas`, a wrapping centred row; the white pills, teal
  `#0f766e` and violet `#6d28d9` (5.4:1 and 7:1 on white; mint and lilac on hover), the yellow
  tag on the corner, mirrored in right-to-left; beside a captioned Christmas button (a tablet)
  the pair lines up with the button. From the cut-off `data-xmas` hides only the Christmas
  button (G3 A).
- Counts: `gis-top`, `gis-foot`, `dev-top`, `dev-foot` in the page's `track.ts` and the game
  server's `analytics.ts`; `/stats/` lists them, counts them among the clicks to Funny Multi,
  and gives each pack a "landing-page clicks" column in "The professional packs".
- `deploy/ship-funny-family.sh` checks that `/ar/` (no Christmas) carries `gis-top`.
- Design §4.4's landing-page paragraph amended; B-38 in `steering/tasks.md`; B-3's pile grows.

**Tests:** page — every language has the four buttons in order, each with its pack's link, name,
tag and icon, in the same bands as the Christmas buttons and after them; every language's label
holds `{name}` once; the Christmas tests moved to the bands. `/stats/` — the four rows, the
packs' click columns and the headline count. Server — the four ids keyed, a pack alone or a
button as a pack refused.

**In a real browser** (`.screens/landing-pro-buttons/check.mjs`, gitignored; the dev server on
5187): en at 1280 px, a 1024 px touch tablet and a 390 px touch phone; ru; ar (right-to-left, no
Christmas); de, ta and uk at 360 px; design B's background video; the cut-off (`data-xmas="over"`)
— every button's link, name and design right, nothing past the screen's edge, the pair stacking
under Christmas and its caption on a phone, the tooltip and the hover. Then the local game (5183
and 3000) opened with exactly the buttons' query: ru with gis, en with dev, ar with gis — each in
its language, wearing the pack, `from` and `hv` taken off the address, counting `fm_view` from the
hub and `pro_view` for the pack; the local server took `gis-top` and `dev-foot` and refused a
made-up id. Screenshots in `.screens/landing-pro-buttons/check/`.

**Gates** (2026-12-10):
- typecheck 0; lint 0; format:check clean;
- `npm test` outside the sandbox: site 580, client 807, server 534, funny-one 178, shared 800,
  cloudflare 88, no failures;
- `npm audit`: 17 (14 moderate, 3 high), the ids accepted in Step 137; the lockfile unchanged;
- CI: after the push.

**The owner's word, 2026-12-10:** "Russian ok, A — commit, push and deploy". The Russian is
read. **H1** (put after the checks: when the clicks start counting) — A: the landing page ships
alone with `deploy/ship-funny-family.sh`, no game touched; the game server's four click ids go
live with its next deploy, B-27's first. Until then the live server refuses those clicks (400,
nothing kept); the visits they bring are counted in the game all the same, per pack.

**Pushed** as `d6f8c8d` on the owner's word; **CI green** (run 48400848958, 2m35s).
**Deployed** with `deploy/ship-funny-family.sh` the same day, every check through Caddy passing,
`/ar/`'s `gis-top` among them; the game's container untouched. **Live look** in Chromium
(`.screens/landing-pro-buttons/live.mjs`, gitignored, screenshots in `live/`): en at 1280 px and
on a 390 px touch phone, ru on the phone, ar at 1280 px — all four buttons on each page, each
link in the page's language with its pack, the Russian labels as read, nothing past the screen's
edge.

**Closed:** the owner's look ("close B-38", 2026-12-10). B-38 moved to
`steering/tasks-done.md`.

~~RESUME HERE (2026-12-10, after Step 147; B-38 code done, not committed).~~ — carried into the
note below.

~~RESUME HERE (2026-12-10, after Step 147; B-38 committed, not pushed).~~ — carried into the note
below.

~~RESUME HERE (2026-12-10, after Step 147; B-38 live).~~ — carried into the note below.

~~RESUME HERE (2026-12-10, after Step 147; B-38 closed).~~ — carried into the note below.

## Step 148 (task B-27 (a)+(b)) — deploys that drain first and say so (2026-12-10)

**Owner decisions:** D2–D7 on 2026-12-09 (in `steering/tasks.md`); on 2026-12-10, "D8 C, D9 B"
— a game at its reveal stays live 10 minutes after the reveal opens; a game's start during a
drain is refused with the updating message. The agent applies D9 to "one more game" as well,
since it starts a game the same way, and reads D4 ("any paid room") as any paid room *past its
lobby*: D9 B keeps a lobby from starting, so waiting for one would only run out the 30 minutes,
and the code that paid for it stays on the phone, making the next room paid. That reading is
the owner's to confirm.

**Shipped:**

- `drain.ts` (new): `isLiveRoom` (playing; a reveal under 10 min from `revealedAt`; a paid room
  past its lobby), `createDrain` (lapses after 40 min if nobody switches it off), and
  `${base}internal/drain` — GET status, POST on, DELETE off, each answering
  `{draining, live, rooms}` — for a loopback request without `x-forwarded-for` only; anything
  else gets the unknown-address answer, so Caddy cannot reach it.
- `index.ts`: while draining, `room:create` (ahead of its rate limit), `game:start` and
  `game:restart` (ahead of `prepareRestart`) emit `SERVER_UPDATING`; joins still work. At
  SIGTERM `announceRestart` logs each live room cut off (D7) and emits `server:restarting`;
  the connections close 1 s later. `Room.revealedAt` (shared `events.ts`), set at the reveal,
  cleared at a game's start; `SERVER_UPDATING` and `server:restarting` in the contract.
- Client `App.tsx`: in a lobby or a round, a notice covers the screen with a spinner, and the
  new connection goes Home without the "away too long" line; on a story or the end screen, a
  notice the player closes; on Home, the updating toast. Five strings in all 23 catalogues: en
  and ru the agent's for the owner to read («Игра обновляется — вернёмся через минуту»,
  «Игра обновляется», «Эту игру уже не продолжить, простите. Через минуту вы вернётесь на
  главный экран и сможете начать новую.», «Комната закрылась. Ваши истории остаются на этом
  экране.», «Понятно»), 21 machine drafts on B-3's pile.
- `deploy/drain.sh` (new): `wait` (on, a status line every 30 s, off and fail after 30 min or
  on an interrupt), `cancel`, `status`; each call runs `node -` inside the container through
  `docker compose exec`, or through `DRAIN_EXEC`. `deploy/ship.sh` runs `wait` just before
  `compose up`, switches the drain off if anything fails before the new container is up, and
  takes `--force` to skip it. `DEPLOYMENT.md`, design §6, §8.4 and DD-18.

**Tests:** server — `drain.test.ts` (the live-room rule at 10 min and for paid rooms, the switch
and its lapse, the route on, off, under the base path, and refused from another address or
through a proxy), `drain.socket.test.ts` (a room refused then made, a join allowed and Start
refused then started, "one more game" refused with the room untouched, a game under way played
to its reveal and counted live, the notice on every page). Client — the notice over the lobby
and a round then Home without "away", the end screen kept under a closable notice, the toast on
Home, and "away" still said for a later room; the error catalogue names the new code.

**In a real browser, against the real image** (`.screens/step148-check.mjs`, gitignored; the
image built here and run as a throwaway container on 127.0.0.1:5188, so SIGTERM went docker
stop → npm → node as in production): requests from outside the container got the game's page
and switched nothing; `drain.sh wait` (through `DRAIN_EXEC`, 6 s limit) gave up on two live
games and switched the drain off; with the drain on, a new room was refused in en, ru and he,
Start in a Russian lobby, "one more game" in English, while a Russian game under way played to
its reveal; at `docker stop` (2.7 s, not the 10 s kill) the seated notice covered the ru and he
lobbies, the closable one the ru story and the en end screen, Home got the toast, and the log
named the two live rooms cut off; at `docker start` both lobbies' pages came Home with no "away"
line and the story stayed. 33 checks, no problem; screenshots in `.screens/step148/`.

**Gates** (2026-12-10):
- typecheck 0; lint 0; format:check clean;
- `npm test` outside the sandbox: site 580, client 812, server 550, funny-one 178, shared 800,
  cloudflare 88, no failures (a first run beside the image build timed out in five client tests
  and one server timing test; all passed alone and in the full rerun);
- `npm audit`: 17 (14 moderate, 3 high), the ids accepted in Step 137; the lockfile unchanged;
- CI: after the push.

**The owner's word, 2026-12-10:** "Russian ok, A — commit, push and deploy". The Russian is
read. **D4 meets D9 B for a paid lobby** (put after the checks) — A: a paid lobby is not waited
for; it is cut at the restart, and the code kept on the phone makes the next room paid. Not B
(paid rooms may start during a drain, against D9) nor C (wait for it and refuse its Start, so
the deploy mostly gives up after 30 minutes).

**Pushed** as `b065ff8` on the owner's word; **CI green** (run 48457634994, 2 min). **Before
the deploy (B-27):** the whole server log (the container up 12 h) held 15 sockets, every one
since disconnected (one recovered and gone again); the last socket event was about 00:57Z,
98 min before the check at 02:35Z, and none in the 15 min before the deploy. **Deployed** with
`deploy/ship.sh --force` (the running server had no drain), ending 02:40Z, every check passed
(health, assetlinks, the policy, the old address's 301, `/dev` and `/gis` → 302). Checked
after: the container runs `funny-multi:b065ff8`'s image, no restarts, no warning or error in
its log; `deploy/drain.sh status` through SSH and `docker compose exec` answers
`{"draining":false,"live":0,"rooms":0}`; GET, POST and DELETE on `/internal/drain` from
outside get the game's page (200, text/html) and the drain stays off; the server's `dist`
carries `gis-top` (B-38's click ids, now live) and the client bundle `index-SFDO9LXl.js`
carries `server:restarting`.

**Owed:** a look on a phone, which closes B-27. The next deploy is the first to drain.

~~RESUME HERE (2026-12-10, after Step 148; B-27 code done, not committed).~~ — carried into the
note below.

~~RESUME HERE (2026-12-10, after Step 148; B-27 committed, not pushed).~~ — carried into the
note below.

~~RESUME HERE (2026-12-10, after Step 148; B-27 live).~~ — carried into the note below.

## Step 149 (task B-39) — the gallery's saving buttons name their file (2026-12-10)

**Owner request, 2026-12-10** (with a screenshot of a gis game's gallery): on "Download story and
still picture", "Make a 5s video" and "Video of the whole game", the file's extension and, if
known, its size — still `"*.png" •X.X Mb`, video `"*.webm" •X.X Mb` — for every kind of game:
standard, try Christmas, full Christmas, dev, gis. Filed as B-39. The agent's readings: a
video's size exists only once it is recorded, so the make buttons name the type and each made
video's "Save video" the type and size; "Mb" is written MB, megabytes, in the interface
language's own way.

**Shipped:**

- `components/FileInfo.tsx` (new): the small grey line under a label — `*.png`, then
  ` • 0.8 MB` once the size is known. `megabytes()`: 10^6 bytes, as a phone's files app counts,
  one decimal, at least 0.1, through `Intl.NumberFormat` unit `megabyte` («0,7 МБ», "0.7 م.ب",
  "1,2 Mo"; an unknown tag falls back to English). Each half in its own `<bdi>`, kept whole
  (Russian's «0,7 МБ» had split at its space beside the wide «ПОДЕЛИТЬСЯ»); the size in the
  interface's direction, because Chromium writes Hebrew's as "MB‏0.6", for a right-to-left
  line, which an automatic `<bdi>` showed as "MB0.6". The line is `aria-hidden` and is the
  button's `aria-describedby`, so the button's name stays its label.
- `RoomGallery.tsx`: the still is made as soon as its story shows, keyed by what it is made of
  (story, language, picture, ending) and kept while the gallery is open, one at a time per key;
  "Download" and "Share" hand over that file (no second making), and a still that could not be
  made beforehand is made at the tap as before. "Make a 5s video" and "Video of the whole game"
  name the type while they wait (not while recording); "Save video" names the made file's type
  (from its name) and size. `recordWobble.ts` `videoFileExtension()` — MP4 on Apple, else WebM.
- Design §8.3 amended; B-39 in `steering/tasks.md`.

**Tests:** client — `FileInfo.test.tsx` (the megabytes rule, the 0.1 floor, ru, de, fr, pt-br,
the English fallback, `extensionOf`, the line, the halves kept whole and the size right-to-left
in Hebrew); `RoomGallery.test.tsx` (the still named, then sized, as the button's description;
download and share hand over the made file with one making; the type alone when the still
fails, then made at the tap; one still per story and language, sizes per still, 0.1 for a tiny
one; Russian's «1,2 МБ»; the clip's type before, none while recording, type and size on "Save
video"; MP4; the whole game's). `EndScreen.test.tsx`'s still never finishes, so its downloads
are made at the tap as before.

**In a real browser** (`.screens/step149-check.mjs`, gitignored; the production build on 3000,
the picture Worker stand-in on 5185 over the public library, Chromium at 360 px with a phone's
share sheet): one game with two bots for each kind — standard in Russian (the Christmas switch
off), try-Christmas (free: slice, slice, golden), full Christmas (paid code), dev, gis, and
standard in Hebrew and Arabic for right-to-left. On every story the download button named
`*.png`, then a size equal to the file it saved to 0.1 MB (21 stills, 0.55–1.25 MB); the clip
and the whole game's video named `*.webm` before, nothing while recording, and the saved file's
size on "Save video" (clips 0.7–0.9 MB, whole games 1.8–2.0 MB); every line the button's
description; every button inside the screen. 154 checks, no problem. Screenshots in
`.screens/step149/`.

**Gates** (2026-12-10):
- typecheck 0; lint 0; format:check clean;
- `npm test` outside the sandbox: site 580, client 826, server 550, funny-one 178, shared 800,
  cloudflare 88, no failures;
- `npm audit`: 17 (14 moderate, 3 high), the ids accepted in Step 137; the lockfile unchanged;
- CI: after the push.

**Committed** as `7ca77d3` on the owner's word ("commit, push and deploy"); **CI green** (run
48487282103, 2.5 min). **Deployed** with `deploy/ship.sh`, no `--force` — the first deploy to
drain (B-27): the drain switched on, found no live room and let the deploy through at once; it
ended 06:32Z, every check passed (health, assetlinks, the policy, the old address's 301, `/dev`
and `/gis` → 302). Checked after: the container runs `funny-multi:7ca77d3`, no restarts, no
warning or error in its log; the new server's drain answers `{"draining":false,"live":0,"rooms":0}`;
the live page loads `index-DROliy3m.js`, which carries `data-file-info`.

**Closed:** the owner's look ("close B-39", 2026-12-10). B-39 moved to
`steering/tasks-done.md`.

**B-27 closed** on the owner's "B-27 ok" (2026-12-10). The owner made a room on a phone (a
first "in lobby" found the phone connected but no room yet — the server held none, so nothing
was restarted until the room's code showed). With the owner's the only room, none live,
`docker compose restart funny-multi` at 07:40:54Z: the log reads `SIGTERM: closing`, the
phone's socket closed a second later ("server shutting down"), the server listened again at
07:41:08Z and the phone reconnected at 07:41:12Z; no restart counted against the container.
The phone showed «Игра обновляется» over the lobby, then Home. B-27 moved to
`steering/tasks-done.md`.

~~RESUME HERE (2026-12-10, after Step 149; B-39 code done, not committed).~~ — carried into the
note below.

~~RESUME HERE (2026-12-10, after Step 149; B-39 live).~~ — carried into the note below.

~~RESUME HERE (2026-12-10, after Step 149; B-39 live, B-27 closed).~~ — carried into the note
below.

~~RESUME HERE (2026-12-10, after Step 149; B-39 and B-27 closed).~~ — carried into the note
below.

## Step 150 (task B-33d) — a pack game's video counted under its pack (2026-12-10)

**Owner decisions, 2026-12-10** (asked at /morning): **D1 A** — the privacy policy gains one
line, in all 23 languages, naming the professional packs' counts: the visit by a pack's link,
the game in a pack's room and its video. B-33 (Step 140) had added `pro_view` and `pro_game`
without touching the policy, which had not changed since Step 135. **D2 A** — the packs' videos
go in "Videos of the whole game", a column each.

**Shipped:**

- Server `analytics.ts`: `fm_video`'s `t` takes `xm`, `base` and every professional pack's id
  (`dev`, `gis`, from `PRO_PACK_IDS`).
- Client `funnel.ts`: `trackGameVideo(game: VideoGame)`, `VideoGame = 'xm' | 'base' |
  ProPackId`, in place of a yes/no for Christmas. `RoomGallery.tsx` reads the pack off the
  gallery's stories (`content.kind === 'pro'`), else Christmas or ordinary as before.
- Landing site `/stats/` (`stats/view.ts`): "Of a Dev Neuroslop Stories game" and "Of a Funny
  Spatial Stories game" after the two columns there were; the note says a pack game's video
  is counted under its pack from 10 December 2026 and as an ordinary game's before (the old
  counts cannot be split).
- `deploy/origin-root/funny37/privacy.html`: the new line closes each section's visit counts,
  after the whole-game video's. Machine-drafted by the agent in the 22 other languages, the
  pack names left in English as the game shows them, inside `<bdi>` in he, ar and fa.
- Design §8.3 (its "Counts" paragraph) amended; B-33d in
  `steering/tasks.md`.

**Tests:** server — `analytics.test.ts` (a pack's video keyed under its pack; a button id and the
app refused); `originRoot.test.ts` (eight lines in every section's visit counts; the last names
both packs, in every section). Client — `funnel.test.ts` (`gis` sent as `t`);
`RoomGallery.test.tsx` (a dev game's video counted as `dev`; the existing cases now pass `base`
and `xm`). Site — `view.test.ts` (the two new headings; counts per pack and language).

**In a real browser** (`.screens/step150-check.mjs`, gitignored; the production build on 3000,
the picture Worker stand-in on 5185, Chromium at 360 px): one game with two bots for each kind —
ordinary (the Christmas switch off), free Christmas, paid Christmas, dev, and gis in German —
and its whole game's video. Each sent one `fm_video` beacon once the video was ready, none
before, with `t` = base, xm, xm, dev, gis and the screen's language, each answered 204; the
server's summary then held exactly those five counts. The landing site's `/stats/` (Vite on
5187, `/api` to 3000) showed All 2 | 1 | 1 | 1 under the four headings, English and German
rows apart. 37 checks, no problem. The privacy page's new line seen at 360 px in en, he, ar, fa
and ja (`.screens/step150-privacy.mjs`). Screenshots in `.screens/step150/`.

**Gates** (2026-12-10):
- typecheck 0; lint 0; format:check clean;
- `npm test` outside the sandbox: site 581, client 828, server 552, funny-one 178, shared 800,
  cloudflare 88, no failures;
- `npm audit`: 17 (14 moderate, 3 high), the ids accepted in Step 137; the lockfile unchanged;
- CI: after the push.

**Machine note:** another project's headless-browser pass (geoheli's `then-spike.mjs`) held the
CPU for part of the session; two `npm test` runs then failed on timeouts alone, in files this
step does not touch (`App.test.tsx`, `HomeScreen`, `PayScreen`, `Wordmark`, …), and the client's
828 passed with `--testTimeout=60000`. The gate above is the run after that pass ended.

**Committed** as `9266de1` on the owner's word ("commit and push"); **CI green** (run
48625715577, under 2 min). **Deployed** on the owner's "deploy both": `deploy/ship.sh`, no
`--force` — the drain found no live room and let the deploy through; it ended 19:57Z, every
check passed (health, assetlinks, the policy, the old address's 301, `/dev` and `/gis` → 302);
then `deploy/ship-funny-family.sh`, ending 19:58Z, every check passing. Checked after: the
container runs the image of `funny-multi:9266de1` (same id), no restarts, no warning or error
in its log; the live policy names both packs in all 23 sections; the live `/stats/` bundle
(`stats-Bb9n4bQM.js`) carries the pack columns and the note's date.

**Owed:** the owner's look on the live site — one whole-game video in a dev or gis game, seen
in that pack's column on `/stats/` — which closes B-33d. B-33d stays open in
`steering/tasks.md` until then.

**Closed:** the owner's look ("close B-33d", 2026-12-11). A first try found no pack video in the
live counts: that game had begun from the landing page's main button (`?from=hub&hv=b`, no
pack), so its video rightly counted as Christmas (`xm`). The second, begun from the gis link at
10:50Z, added `pro_view`, `pro_game` and `fm_video||en|direct|gis||` to the live server's
counts. B-33d moved to `steering/tasks-done.md`.

~~RESUME HERE (2026-12-10, after Step 150; B-33d code done, not committed).~~ — carried into the
note below.

~~RESUME HERE (2026-12-11, after Step 150; B-33d live).~~ — carried into the note below.

~~RESUME HERE (2026-12-11, after Step 150; B-33d closed).~~ — carried into the note below.

## Step 151 (task B-40) — Buy Me a Coffee off (2026-12-14)

**Owner request, 2026-12-12** (with a screenshot of BMC studio's Supporters settings): set a
minimum of US$17 on Buy Me a Coffee, so that a gift always exceeds the chargeback fine.

**Found** (live page by headless Chromium, read-only, the Support button never pressed; BMC's
help centre and its public page scripts):

- One-time support starts at 1 unit of the page's currency, converted and rounded up: US$1, AU$2
  for an Australian visitor, US$5,000 at most. It is hard-coded in the page script; no creator
  setting raises it. "Standard view" lifts only the Home box's floor to one coffee (US$3).
- `/markwebtools/donate` was a second public form with the same floor, whatever the layout.
- A Shop item's price is a real minimum (with "pay what you want", that price or more), but the
  page cannot be hidden behind it: no private or unlisted mode; "Disable account" hides
  everything and switches back on at the next login.
- The fine: payouts ran through an Australian Stripe account — A$25 a dispute, not returned on a
  win, the gift taken back too. US$17 was A$26.02 at 0.653 and falls under the fine at 0.68.
- The page never had a supporter; the landing page counted one tap on its button in 30 days.

**Owner decision, 2026-12-14:** **B — BMC off**, over A, a US$17 Shop item linked from the game
(it narrows the risk but anyone reaching the page directly could still give US$1).

**Done, one operation at a time** (the owner's cadence, each waiting for his "done"):

1. VM `.env` copied to `.env.bak-step151` (identical, mode 600).
2. `DEPLOYER_BMC_URL` blanked; a diff against the backup showed that line only.
3. `deploy/drain.sh wait` (no live room), then `docker compose --profile caddy up -d --no-build`:
   only `funny-multi` recreated, no new image. `/health` ok; `/config` and the landing host's
   `/api/config` give `bmcUrl: null`; neither page's HTML names the address.
4. The owner, in BMC studio: Payouts → the gear → Disconnect → Yes → the six-digit code from his
   email. The page now says "Set Up Payouts".
5. From outside, read-only: `buymeacoffee.com/markwebtools` answers 200 with no amount box or
   Support button (`is_payout_connected: false`); `/donate` and `/extras` answer 404. Before
   the disconnect, BMC's donate-page script checked only its own `disable_payment` flag, so the
   404 was the thing to see.

**Docs:** D-6(a) amended in `steering/requirements.md`; README's support section (up to six
rails, five on the official deployment; why Buy Me a Coffee went); B-40 in `steering/tasks.md`
(closed, block in `steering/tasks-done.md`). No code changed: `DEPLOYER_BMC_URL` stays for
self-hosters, and an unset one hides its button.

**Left as it is, on purpose:** the privacy policy still names Buy Me a Coffee among the support
pages, in every language — true of the code, no longer of the official deployment (an owner
question); the page itself and its About text, which asks for a tip, stay up with nothing to pay
with; the same link on `oursharedcode.com` and the books pages, other projects. Ko-fi, the
other card page, stays linked: its own floor and risk are untested, since ko-fi.com answers
this PC's headless browser with a Cloudflare challenge.

**Gates** (docs only; the laptop's processor at 100% from other projects' servers throughout):
format, typecheck and lint clean. `npm audit`: 16 (14 moderate, 2 high), all under the ids
accepted in Step 137 (one fewer than Step 150's 17; the lockfile unchanged). `npm test`: two
full runs failed on timeouts, different tests each time (8 + 4, then 2 + 3); every failed file
then passed on its own — the server's seven, Multi's App and Home — and Funny One's App test,
which timed out at 20 s even alone, passed with a longer limit (4/4).

**Pushed 2026-12-15** on the owner's "yes": `af72e0c`; CI green (run 49371804142, `build`). No
deploy: the server's change was its `.env` alone, made in operations 1–3 above.

~~RESUME HERE (2026-12-14, after Step 151; B-40 closed, committed locally, not pushed).~~ —
carried into the note below.

~~RESUME HERE (2026-12-15, after Step 151; B-40 closed and pushed).~~ — carried into the note
below.

## Step 152 (task B-41) — Ko-fi's minimum gift, and the privacy policy after B-40 (2026-12-15)

**Proposed at /morning** from B-40's three open questions, with B-35a. **Owner decisions:** D1 B
— Ko-fi stays, with a minimum gift above the A$25 dispute fee ("such a setting exists"; his first
answer, "agree with the recommendations", had been A, Ko-fi off); D2 A — the privacy policy
drops Buy Me a Coffee in all 23 languages, shipped before the 24–26 December freeze; D3 B — the
BMC link on `oursharedcode.com` and the books pages is left to that project's own session; D4 A —
B-35a closed, the lobby's pack switch keeps the pack's name.

**Shipped (committed):**

- `deploy/origin-root/funny37/privacy.html`: the "Gifts" sentence lists GitHub Sponsors,
  Lightning, PayID or Ko-fi — Buy Me a Coffee taken out of the list in all 23 languages, each
  with its own "or" (Indonesian keeps its serial comma, Japanese and Korean their "など" / "등",
  Hebrew, Persian and Arabic drop the `&rlm;` after the comma that went). A name out of a list,
  so no new translation. "Updated" now 2026-12-15. Done by a script that matched every
  language's sentence exactly and refused to write unless all 23 changed and "Coffee" was gone.
- Docs: B-41 in `steering/tasks.md`; B-35a closed (block in `steering/tasks-done.md`); D-6(a)
  amended in `steering/requirements.md`; DD-12 in `steering/design.md`; README's support
  section (four rails on the official deployment — it said five after B-40, one too many; Ko-fi
  kept with a minimum). B-29: 14 December passed with no reply from itch.io, so by the owner's
  decision of 2026-11-28 itch.io waits for a later pack.

**The VM, one operation at a time:** SSH timed out (home IP now 220.244.120.188;
`py -3.10 deploy/oci/network.py` re-pointed port 22). Under D1 A, `.env` was copied to
`.env.bak-step152` (identical, mode 600) and `DEPLOYER_KOFI_URL` blanked; on D1 B it was set
back, and a diff with the backup showed none. Nothing restarted in between, so the live Ko-fi
button never went.

**The owner, at Ko-fi** (his screenshots): Settings → Payment shows one account connected,
currency US$, "Simple tip" mode, **minimum price 20**, suggested amounts 21, 25 and 30. US$20 is
A$25 at AUD/USD 0.80, so it stays above the fee below that rate (US$17, the number he set for BMC,
falls under at 0.68). Then, logged out in a private window, typed and never paid: the page's
gift box and the top **Tip** button's window both answer 5 with "Please enter at least $20" and
a greyed "Tip $5"; the page shows no Shop, Memberships or Commissions; its feed says "Become my
first supporter!" — no gift ever. `ko-fi.com` answers this PC with 403, so these screenshots are
the only evidence; there was no `/donate`-style second form to test, as BMC had.

**Found on the way** (web search, not Ko-fi's own help, which blocks automated reads): Ko-fi's
help says turning off "Accept Payments" does not stop direct-link payments — disconnecting the
payment account does. A dispute costs about A$25 on either processor (Stripe Australia; PayPal
Australia's chargeback fee in its 29 June 2026 schedule). A minimum stops tiny card-testing
payments; a gift disputed anyway still costs the fee and the gift.

**Gates:** format, typecheck and lint clean. `npm audit`: 16 (14 moderate, 2 high), the ids
accepted in Step 137, as in Step 151. `npm test`, the processor loaded by other projects: the
full run failed 13 tests in 7 files, all timeouts (11 at 5 s, 2 socket timings); the 7 files then
passed alone (Multi client 212/212, server 36/36). After the D1 B rework, the server's
`originRoot.test.ts`, which reads this page, passed 12/12 and Prettier checked the page and
README clean.

**Pushed, CI, deployed 2026-12-15** on the owner's "commit and push" and "deploy":
`f227a87..db04861`; CI green (run 49417942216, `build`); `deploy/ship.sh` — drain found no live
room, only `funny-multi` recreated, its eight checks green (`/privacy` "the policy"). Seen live:
`/privacy` byte-identical to the repo file (no "Coffee", Ko-fi in all 23 sections, dated
2026-12-15); `/config` and the landing host's `/api/config` give `kofiUrl` and `bmcUrl: null`;
the container runs `funny-multi:db04861`. **B-41 closed** (block in `steering/tasks-done.md`).

~~RESUME HERE (2026-12-15, after Step 152; B-41 committed locally, not pushed or deployed).~~ —
carried into the note below.

~~RESUME HERE (2026-12-15, after Step 152; B-41 closed, pushed and deployed).~~ — carried
into the note below.

## Step 153 (task B-42) — a PayPal gift at a fixed US$20 (2026-12-15)

**Owner request** (2026-12-15): add a PayPal gift to "Support author", "very important to have
chargeback risk reduced by must have setting of minimal donation size USD20". **Found first**
(PayPal's AU sellers' fee schedule of 23 July 2026, read from its PDF; PayPal's developer docs;
the owner's own PayPal screens): no PayPal product has a minimum for an amount the giver
chooses. The Donate button takes any amount or one fixed amount, and a payment link's "Customer
set price" offers only a label for the amount box (seen live in his builder). So one set price
is PayPal's only floor. PayPal Australia's chargeback fee is **A$15 (US$10** when received in US
dollars), waived only under Seller Protection; the AU schedule has no separate dispute fee. Step
152's "about A$25 on either processor" took PayPal's figure from the Braintree schedule:
corrected here. Donations and sales cost the same, 2.90% + A$0.30, +1.00% from abroad;
conversion 3.0%.

**The owner, at PayPal, one operation at a time** (his Business account, his screenshots): a
**payment link** (`Payment link & QR code`), chosen over PayPal's embedded buttons — no PayPal
script in our pages, and one link for all his sites. The link: "A tip for Mark Web Tools", his
About text from his Ko-fi page ending "A voluntary gift from you to Mark Web Tools
(oursharedcode.com): nothing is owed and nothing is delivered. Thank you!", **One set price
US$20.00**, quantity off, no shipping address, no auto-return:
`https://www.paypal.com/ncp/payment/WCUKDPNUHUBE8`. Link settings (all his links): Pay Later
off, Apple Pay on; cards show "Active" with no switch, so guest card payment stays. Names: the
card-statement name was the books' FREEIELTSBO / FREEIELTSB, now MARKWEB / MARKWEBTOOLS (spaces
refused); the business name was "oursharedcode", which PayPal's login window showed ("Let's
check out with oursharedcode"), now MARK WEB TOOLS, already the trading name. Dispute
preferences carry a customer-service message, "Paid by mistake? We refund in full", offering a
full refund by email instead of a case. **Checked logged out** (private window, never paid): the
link shows $20.00 USD with no amount or quantity box, and its PayPal button's window says
"Let's check out with MARK WEB TOOLS".

**Shipped (committed):**

- `DEPLOYER_PAYPAL_URL` → `paypalUrl` in `SupportConfig`, so in `/config` and, for the landing
  page, `/api/config`.
- Both Support sheets (`SupportScreen.tsx`; the landing page's `render/support.ts` and
  `client/support.ts`): a PayPal button after Ko-fi — PayPal's wordmark in bold italic, "Pay"
  #003087 and "Pal" #0070ba, on #ffc439 with the bright sheen. The logo's own #009cde is 1.9:1
  on that yellow, #0070ba 3.3:1. No string to translate: the wordmark is the same in every
  language and `translate="no"`. It opens the link in a new tab and counts as gift rail
  `paypal` (the game's funnel, the landing page's clicks, `/stats/` rows "PayPal" and "Gift
  sheet: PayPal").
- `deploy/origin-root/funny37/privacy.html`: the gifts sentence names "…PayID, Ko-fi or PayPal"
  in all 23 languages, each with its own comma and "or" (Indonesian keeps its serial comma,
  Japanese and Korean their "など" / "등", Chinese and Cantonese "、", `&rlm;` after the Hebrew,
  Persian and Arabic commas). A brand name added to a list, so no new translation. Done by a
  script that refused to write unless all 23 matched; Prettier rewrapped only those 23
  paragraphs. "Updated" stays 2026-12-15.
- Docs: B-42 in `steering/tasks.md`; D-6(a) amended and FM-TIER-3/4 in `requirements.md`; a
  Step 153 note, the env table and DD-12 in `design.md`; README (up to seven rails, five on the
  official deployment; PayPal under "Why the card rails are optional"); DEPLOYMENT.md;
  `.env.example`; ACCEPTANCE D7.
- Tests: the new field in every fixture; PayPal's button, its absence, place, link and count on
  both sheets; `paypal` in the server's and the landing page's target lists.

**Checks:** format, lint and typecheck clean. `npm audit`: 16 (14 moderate, 2 high), the ids
accepted in Step 137. `npm test`: two full runs failed only by timeouts while other VS Code
windows held the processor (58% when measured) — the first 12 tests in Funny Multi's
`App.test.tsx`, the second 6 tests in four files, four of those tests in Funny One's client,
which this step never touched. Every failed file then passed alone (76/76, 10/10, 7/7). A
scratch browser check (`.screens/step153-paypal.mjs`, gitignored) against the local builds,
with made-up rails as production has them (no BMC): the button after Ko-fi on both sheets, its
colours, one line inside the sheet in all 23 languages at 320 px, one count per tap
(`fm_gift||en|direct|paypal||`, `hub_click|b|en||paypal||`, `hub_click|b|he||paypal||`), and the
new tab aimed at the link (aborted there). One run missed the new-tab event while still seeing
the tab's request to the link; the other run saw both.

**Owed:** CI after the push; then the VM's `.env` gets
`DEPLOYER_PAYPAL_URL=https://www.paypal.com/ncp/payment/WCUKDPNUHUBE8` and `deploy/ship.sh`
deploys the new image, before the 24–26 December freeze; then the owner's ACCEPTANCE D7. B-42
stays open until then. Not this repository's: the PayPal link on `oursharedcode.com` and the
books pages, if wanted there (their project's session).

**Pushed, CI, deployed 2026-12-16** on the owner's "yes" (commit and push) and "yes, deploy":
`3e00e2a..1d4cabd`; CI green (run 49553880394, `build`). The VM's `.env` was copied to
`.env.bak-step153` (mode 600) and `DEPLOYER_PAYPAL_URL` appended (1,170 → 1,239 bytes).
`deploy/ship.sh`: the drain found no live room, only `funny-multi` was recreated, its checks
green; the container runs `funny-multi:1d4cabd`. The landing page's sheet is built into its
static pages, so `deploy/ship-funny-family.sh` followed, its checks green. Seen live: `/config`
and the landing host's `/api/config` give `paypalUrl` (the link), `kofiUrl` and `bmcUrl: null`;
`/privacy` is byte-identical to the repo file, PayPal in all 23 sections; the landing pages `/`,
`/he/` and `/ja/` carry the PayPal row. B-42 closes on the owner's D7.

~~RESUME HERE (2026-12-16, after Step 153; B-42 committed, not deployed).~~ — carried into the
note below.

**D7 passed 2026-12-16** (the owner's "done"): on his phone, from the ♥ of the game and of the
landing page, the PayPal button opened "A tip for Mark Web Tools", $20.00 USD, no amount box; not
paid. **B-42 closed** (block in `steering/tasks-done.md`; ACCEPTANCE's Part D results gain D7).

~~RESUME HERE (2026-12-16, after Step 153; B-42 deployed, D7 owed).~~ — carried into the note
below.

~~RESUME HERE (2026-12-16, after Step 153; B-42 closed and deployed).~~ — carried into the
note below.

## Step 154 (audit) — `npm audit fix`, lockfile only: semver, and `ws` no longer accepted (2026-12-16)

**Found** at Step 155's gates: `npm audit` at 17 (15 moderate, 2 high), one over Step 137's
accepted 16 — `semver` GHSA-rfgr-cjwv-66j6 (ReDoS in range parsing), new since Step 153, in
production through fastify (7.8.5) and in dev through @typescript-eslint (7.8.5) and
workbox-build's Babel (6.3.1). **Owner decision, 2026-12-16:** "semver lockfile fix, then
commit, push and deploy — go ahead" — as its own lockfile-only step before #13's code.

**Shipped:** `package-lock.json` only, by the local npm 10.9.9's `npm audit fix` (no `--force`).
Bumped: `semver` 7.8.5 → 7.8.6 and 6.3.1 → 6.3.2 (GHSA-rfgr-cjwv-66j6); `engine.io-client`
6.6.8 → 6.6.9, which lifts its `ws ~8.21.0` pin to `^8.23.0`, so the client's `ws` 8.21.3 →
8.23.3 and the server's two nested `ws` 8.23.1 copies (engine.io, socket.io-adapter) dedupe
into that one. No `libc` churn, no `package.json` change.

**The `ws` acceptance of Step 137 ends:** GHSA-37g9-w4hg-h9qr is fixed, not accepted. `npm
audit`: **14 moderate** — glob GHSA-3g3m-2fjr-6pw4 and GHSA-c6wh-w8c3-cv3g, minimatch
GHSA-g3hv-75wg-m249 and GHSA-c859-jr93-m5j4, i18next GHSA-6jcc-5g8w-32mx, all accepted;
**no high**. `npm audit --omit=dev`: i18next alone.

**Gates** on the working tree, Step 155 in it (as Step 137): see Step 155's checks.

## Step 155 (task B-29, #13) — the whole Christmas pack free on 25 December and 1 January (2026-12-16)

**Owner decisions** (2026-12-16, `/morning`: "Worldwide window, 25 December and 1 January, show
the line, deploy — go ahead"): D1 A, each free day held through the whole of that day anywhere on
Earth; D2, 25 December 2026 and 1 January 2027 (7 January not taken); D3 A, one line on Home and
in the lobby, and no pay card that day; D4 A, deployed on its own right after the step, by 23
December. Recorded in B-29's block (#13); FM-PACK-4 amended; design §4.4 "Free days" and §11.

**Shipped (not yet committed):**

- **Shared** (`packs/`): `PACKS.chr26.freeDays` = `['2026-12-25', '2027-01-01']`;
  `isFreeDay(days, now)` — from a day's midnight in UTC+14 (10:00 UTC the day before) to
  `cutoffOf`'s noon UTC the day after, 50 hours; `parseFreeDays` for an operator's list (commas
  or spaces, `off` for none, null on anything that is not a real day — 2027-02-30 included);
  `freeDayContents`, every story `full`. `ClientConfig.freeDays`.
- **Server:** `contentsFor` (game.ts) plays `freeDayContents` for a free room's game that starts
  on a free day — so every story golden, every ending drawn, no receipt (no code). A paid room
  is unchanged. `packFreeDays` (rooms.ts) reads `PACK_FREE_DAYS` per call, as `PACK_ROOMS` is
  read, else the pack's own; `/config` and `/api/config` send `freeDays` (`freeDaysOnOffer`:
  empty under `PACK_ROOMS=off` and after the free part), whether or not anything is on sale. A
  `PACK_FREE_DAYS` that is no list of days is ignored, with a warning at boot.
- **Client:** App keeps `/config`'s list and reads it against the phone's clock at every
  render. Home's green Christmas line and the lobby's line (not a paid room's) say
  `home.freeDay` — en "🎁 A holiday gift: the whole Christmas pack is free today", ru
  «🎁 Праздничный подарок: сегодня весь новогодний набор бесплатно»; "holiday" in place of the
  plan's "Christmas", the line standing on 1 January too. The end screen shows no pay card. 23
  catalogues (the key test wants every language): en and ru the agent's, 21 machine drafts on
  B-3's pile.
- **Golden, not `paid`** — the agent's reading, the owner's to overturn: a free day's story is
  a free sample, so "🔔 A Christmas story" over each, the reveal bell on each phone, and the
  downloads' footer naming the edition and leading to `/x26`; `paid` would print the buyer's
  thank-you on a gift's pictures.
- Tests: shared — the window's edges, both days, nothing between them, the list parser, the
  contents; server — every story golden on Christmas Day at 3, 5 and 7 players, the window
  decided at each start (a lobby opened the day before plays the day), the switch off and a
  he room still base, the gallery all golden in the players' order, `packFreeDays` and
  `/config`'s `freeDays`; client — the lobby's line for host and guest, a paid room's own line,
  Home's line in en and ru, no pay card on a free day and the card back once it has ended
  everywhere, a malformed list read as none. The server's vitest config sets
  `PACK_FREE_DAYS=off`, so a run on 25 December or 1 January still plays the free game the
  older pack tests expect.

**Checks:** typecheck, lint and format clean (Prettier rewrapped three test files). `npm test`:
the full run failed 2 tests, both App.test's first two, by timeout (6.5 s and 5.1 s against
5 s) while other projects held the processor; App.test alone then passed 80/80, and the
touched files earlier 295/295 (client), 73/73 (server), 527/527 (shared). After Step 154's
lockfile, a second full run failed 76 tests in 8 of Funny Multi's client files and 5 of Funny
One's (untouched here), the processor at 70%: one timeout in a file with fake timers takes the
rest of it down ("Unable to find … textbox"). Alone, every one passed — Funny One's 8/8,
RoomGallery 53/53, HomeScreen 78/78, RoundScreen 38/38, App.test 80/80 on its second run (its
first 79/80, the pay link's first test at 5.9 s). Server 564/564, shared, site and
cloudflare green in both full runs. A scratch browser
check (`.screens/step155-check.mjs`, gitignored) against the production build, the server on
3000 and the picture Worker stand-in on 5185: **175 checks passed.** A,
`PACK_FREE_DAYS=2026-12-16` with a code secret set: `/config` and `/api/config` name the day,
the pack on sale; Home's line in all 20 pack languages at 320 px, inside the screen, the page
never wider; the lobby's line in en and ru; a game with two bots — round 0 `full`, the gallery
three golden stories, three pictures and three drawn endings, "🔔 A Christmas story" on the
reveal, **no pay card**. B, the control, `PACK_FREE_DAYS=off`: no days, Home's "one Christmas
story", one golden story and the slice, one drawn ending, **the pay card shown**.

**`npm audit`:** 14 moderate, the accepted ids alone, after Step 154 (audit) below — run on
the working tree with this step in it; the full run before it found the new semver advisory.

**Pushed, CI, deployed 2026-12-16** on the owner's "semver lockfile fix, then commit, push and
deploy — go ahead": `2069b49..efbd9b9` (Steps 154 and 155); CI green (run 49788998554,
`build`). The first `deploy/ship.sh` stopped at its first SSH (timed out, nothing changed): the
home IP had moved, so `py -3.10 deploy/oci/network.py` re-pointed the port-22
rule, and the second run went through — the drain found no live room, only `funny-multi`
recreated, its checks green. No `.env` change. Seen live: the container runs
`funny-multi:efbd9b9`; `/config` and the landing host's `/api/config` give `freeDays`
`["2026-12-25", "2027-01-01"]` beside `pay` and the rails; the live bundle
`index-Bmof_DyA.js` carries the free-day code. The line itself shows from 24 December 10:00
UTC (21:00 in Sydney); the owner's look on 25 December closes #13.

~~RESUME HERE (2026-12-16, after Step 155; #13 committed, push and deploy next).~~ — carried
into the note below.

## Step 156 (task B-43) — the player's name on every room screen; the host's list of who dropped out (2026-12-16)

**Owner request** (2026-12-16): "In all versions and packages, On a player's screen, Name of the
player all time visible; In all versions and packages, On the Host screen, show the
player/players disappeared /disconnected during the current game in the room." **Owner
decisions** the same day ("Join screen, name top-left, live list, one deploy — go ahead"): D3 A,
a fixed "👤 Ada" chip at the top-left of every room screen; D4 A, a live list on the host's
screen; D5 A, two steps (this and Step 157), one deploy by 23 December. B-43's block in
`steering/tasks.md`; FM-CORE-3 amended; design §5, §6 and §8.7.

**Shipped (committed, not pushed):**

- **Shared:** `DroppedPlayer { id, nickname, state: 'away' | 'bot' }`, `RoomDroppedPayload`,
  the host-only event `room:dropped`; the server-only `Room.dropped`.
- **Server** (`rooms.ts`, `index.ts`): `markAway` at a person's `disconnect` in a game,
  `markBack` at a recovered connection, `markBot` at botification (and for a player who left
  without a drop first), `keepAway` at "one more game", whose restart drops the last game's
  bots. `sendDropped` sends the host the whole list, a copy, at each change, and at each
  botification even unchanged, as the host may just have been promoted. Each change makes a new
  array, so a packet kept for a page's recovery still says what it said. No list in the lobby.
- **Client:** `RoomHeader.tsx` on every room screen — the chip, cut with an ellipsis past 45%
  of the width, and on the host's phone the lines "⚠️ Bob — connection lost" and "🤖 A bot plays
  for Bob" (`playerLost.away`, `playerLost.bot`; 23 catalogues, en and ru the agent's, 21
  machine drafts on B-3's pile) in a polite live region that is always there. Fixed top-left,
  physical left in a right-to-left page. While it reaches over the screens' column it sets
  `--room-top`, and each room screen starts below it (`.room-top`, `.room-top-round` in
  `index.css`); `--name-chip-end` starts TimerBar's bar after the chip, so the mascot never
  walks over the name. App forgets the list at `game:over`, at Home and at the next room.
- **Readings** (the owner's to overturn): Funny Multi only; only the host sees the list; the
  "Bob exited" notice stays as it was, with its "Create a new room".
- Tests: rooms 7 (lines, no lobby list, back, bot, leaver, restart, new arrays), the real-socket
  disconnect suite 5 (away at once then the bot; back inside the window; nothing to guests;
  none in the lobby; the promoted host gets the list), game socket 1 (restart clears the bots'
  lines), RoomHeader 5, App 5 (the chip on every screen and not Home, a joiner's own name, the
  host's list as last sent, none on a guest's phone, forgotten at game over).

**Checks:** typecheck, lint and format clean. `npm test`: client 848/848, shared, site, Funny
One and cloudflare green; server 576/577 — `pack.socket.test.ts`'s "ignores a payload that is
not a boolean" caught a late `lobby:update` from its own setup while other projects held the
processor; alone, 10/10. A scratch browser check (`.screens/step156-check.mjs` with
`.screens/step156-server.mjs`, both gitignored: the production build, the real server with a
15 s game window, the picture stand-in on 5185): **108 checks passed.** A, en at 360 px, three
phones: the chip on lobby, round, waiting, reveal and end, at the top-left, each screen's first
line below it, the timer's bar starting after it; Cy's connection cut through a routed
WebSocket — "Cy — connection lost" on the host's phone at once and on no guest's; Cy back,
recovered ("socket recovered") and still in the round, the line gone; Bob's page closed — "Bob —
connection lost", then "A bot plays for Bob" beside the old notice; the list on the waiting
screen, the reveal and the end screen; the chip still at the top as the end screen scrolls. B,
ru at 360 px, ta and he at 320: the bot's line in the language, inside the screen; in he the
chip and the line keep left — the first run found them pushed right by flex `items-start` in a
right-to-left page, so each line now keeps left by its right margin. C, a 1280 px desktop: the
chip beside the column, the lobby's 24 px top kept. Screenshots in `.screens/step156/`.

**Noticed, not changed:** in a right-to-left page TimerBar's fill shrinks from the left (the
page's direction anchors it right) while its mascot walks left (`left: pct%`), so the two part
during a round; so since SRC. Anchoring the fill left is the owner's call.

**`npm audit`:** 14 moderate, the accepted ids alone; no dependency changed.

## Step 157 (task B-43) — the paid Christmas bells: "Press me", "Jingle!!!", and the join screen's reindeer or Santa (2026-12-17)

**Owner request** (2026-12-16): "On payed Christmas version, the host first screen lobby, for
reindeer, add a label with words "Press me" or "click me". On the click, the words will be
changed to "Jingle!!!", And (as exist already) audio is playing; On payed Christmas version, the
player on the first screen, the reindeer or Santa (randomly) are sitting on the some position
with a label with words "Press me" or "click me". On the click, the words will be changed to
"Jingle!!!", And (as exist already) audio is playing". **Owner decisions** the same day ("Join
screen, name top-left, live list, one deploy — go ahead"): D2 A, the guest's first screen is the
join screen and the invitation marks a paid room; D1 and D6 were not mentioned and were taken at
the recommended A — "Press me" on a touch screen, "Click me" with a mouse; on a paid phone Home's
line says "🔔 Every story in your rooms is a Christmas story". B-43's block in
`steering/tasks.md`; design §8.8.

**Shipped (committed, not pushed):**

- **Home on a paid phone** (`ChristmasPeek`'s `paid`, from HomeScreen's `liveCode`): the
  reindeer's bubble says "Press me" or "Click me" (`matchMedia('(pointer: coarse)')`) and,
  from a tap until the bells stop, "Jingle!!!"; the line says every story in your rooms is a
  Christmas one. A phone without a code keeps "Christmas pack — free!" and its line.
- **The invitation:** LobbyScreen's link (Copy link, Invite, the QR code) and the join screen's
  own QR code carry `&xmas=1` while the room plays the paid pack (`paid && on`); App's
  `leaveJoinLink` takes it off with the invitation.
- **The join screen** of such a link (`ChristmasSitter`), while a paid code still works: the
  reindeer or Santa, picked once per page load, sitting on the line "🔔 Every story in this game
  is a Christmas story" — the clip's own sprites at 0.6, the torso resting on the line, the legs
  hanging over its face and swinging (`.xmas-swing`, still under reduced motion), both arms up
  with a bell; the same bubble and bells, and a tap shakes it. None on the screen that says the
  room is gone.
- **The bells** (`useBells`, Home's and the sitter's): "Jingle!!!" stays until the sound's
  `ended`; once it sounds (`playing`), until 1 s past its due end at the latest, so bells that
  load slowly keep the word; 1.2 s when the browser will not sound, 8 s at most if it never
  starts. Leaving the screen lets them ring on to their end, as before.
- Four strings in 23 catalogues (`home.pressMe`, `home.clickMe`, `home.jingle`,
  `home.christmasPaidLine`): en and ru the agent's, 21 machine drafts on B-3's pile (de
  "Klingeling!!!", ja "シャンシャン！！！", zh "叮叮当！！！").
- **Readings** (the owner's to overturn): "Jingle!!!" is each language's bell sound; the label
  returns when the bells stop; the figure is a coin toss per page load; the free days bring no
  figure (paid rooms only); the Android app gets it with the web.
- Tests: HomeScreen 8 (a paid phone's "Click me", line and "Jingle!!!" until `ended`; "Press me"
  on a touch screen, and in ru; the silent browser's 1.2 s; the 8 s bound; slow bells keep the
  word; the reindeer for 0.2, with its bells, above the join form; Santa's six sprites for 0.7;
  no one without the mark, on the create screen, or once the codes stop), LobbyScreen 1 (the
  mark only for a paid room with the pack on), App 1 amended (`xmas` leaves with the
  invitation). The new Home tests find the figure by its button, not `getByRole`: naming every
  button on a dressed Home took over 5 s a test in the full run.

**Checks:** typecheck, lint and format clean. `npm test`: client 857/857, shared 581, site 178,
Funny One 808 and cloudflare 88 green; server 576/577 — the same `pack.socket.test.ts` case as
in Step 156 ("ignores a payload that is not a boolean"), a late `lobby:update` from its own
setup under load; alone, 10/10 three times. A scratch browser check
(`.screens/step157-check.mjs`, gitignored: the production build, the real server on 3000 with a
code minted by its own secret): **171 checks passed.** A, en at 360 px on a touch phone with the
code: "Press me", the paid line and the code; a tap — "Jingle!!!", the sleigh bells (5 s)
sounding, the label back within 600 ms of their end, twice; the room's Copy link with
`&xmas=1`, without it once the host switches the pack off, with it again on. B, guests by that
link: the reindeer (`Math.random` 0.2) and Santa (0.7), the torso resting on the line, the legs
over its face and clear of its words, the bubble clear of the head, every sprite loaded; the
bells and the label; Bob joins and the lobby has no figure; a 1280 px desktop says "Click me"
on the join screen and on Home. C, ru, de, ta and te at 320 px: Home and the join screen in the
language, inside the screen; he as a guest's join screen, right to left, the bubble still on
Santa's left. D, a phone without a code: "Christmas pack — free!" and the free line, unchanged
by a tap; its room's link unmarked; its join screen bare. Screenshots in `.screens/step157/`.

**Noticed in the check, headless Chromium only:** in 3 of 14 runs the muted sound never loaded
(its ranged request for `sleigh-bells.mp3` stayed open), and in 3 more it ran slow while four
browsers worked at once; the word then went at 8 s, or 1 s past the bells' due end, which is
what those two bounds are for. Since then the check plays one language at a time and accepts
either bound as a note. The same `Audio` has rung Home's reindeer since B-29.

**`npm audit`:** 14 moderate, the accepted ids alone; no dependency changed.

**Pushed, CI, deployed 2026-12-17** on the owner's "Push both commits and deploy — go ahead",
given after the report with the screenshots: `4a3c274..bb8a9d7` (Steps 156 and 157); CI green
(run 49904748277, `build`). `deploy/ship.sh` went through at the first run: the drain found no
live room, only `funny-multi` recreated, its checks green. No `.env` change. Seen live: the
container runs `funny-multi:bb8a9d7`; `/config` still gives `support`, `pay` and `freeDays`
`["2026-12-25", "2027-01-01"]`; the live bundle `index-Bfbv9sUy.js` carries `room:dropped`, the
`&xmas=1` link, the sitter, `(pointer: coarse)` and the six new strings in each of the 23
catalogues, its CSS `xmas-swing` and `room-top`, and `sw.js` precaches it beside
`sleigh-bells.mp3`; the server's `dist` holds `room:dropped`, and its log shows no error since
the start. Not seen live in a browser: auto mode refuses the agent's headless browser on
production, and the paid parts need a code on the phone; hearing the bells on a real phone is
left to the owner, optional. **B-43 closed:** its "Done" (the six gates, the screenshots before
the go, deployed by 23 December) is met; its block moved to `steering/tasks-done.md`.

**Noticed in the screenshots, the owner's call:** in Tamil at 320 px the join screen's line wraps
to six lines beside the sitter's legs (the 80 px kept clear for them); readable, only tall.

**Also, the same day:** the Step 140 and Step 155 deploy notes no longer give the home network's
address, which stays out of the repo.

~~RESUME HERE (2026-12-16, after Step 155; #13 deployed).~~ — carried into the note below.

~~RESUME HERE (2026-12-17, after Step 157; B-43 committed, push and deploy next).~~ — carried
into the note below.

~~RESUME HERE (2026-12-17, after Step 157; B-43 deployed and closed).~~ — carried into the
note below.

## Step 158 (audit) — Vite's last 8.3 patch, lockfile only: 8.3.5 → 8.3.8 (2026-12-21)

**Found** at this session's end, with no code changed: `npm audit` at 15 (14 moderate, 1
critical), one over the accepted 14 — Vite GHSA-p4f5-76q4-ffq7 (CVE-2026-140097, published
2026-12-16; Step 157's audit of 17 December did not list it yet): a request to Vite's
development server can run code on the machine, when that server is opened to the network
(`--host` or `server.host`). Vite 8.3.5 was inside the affected 8.3.0–8.3.6. Not reachable as
this repo stands: none of the three Vite configs or npm scripts opens the dev server to the
network, and production runs no Vite (`npm audit --omit=dev` listed i18next alone, before and
after). **Owner decision, 2026-12-21:** "continue", to the question "Shall I run npm audit fix
without force, to lift Vite to a fixed 8.x version in package-lock.json, as its own step before
the campaign's entry?". Which fixed version was the agent's choice, put to the owner with this
entry.

**Shipped:** `package-lock.json` only, by the local npm 10.9.9's `npm audit fix
--before=2026-11-25` (no `--force`). The date keeps the fix on the 8.3 line: Vite 8.3.5 → 8.3.8
(2026-11-11, that line's last patch), inside the declared `^8.2.1`. With it, what 8.3.8 asks
for: rolldown 1.2.15 → 1.2.19 and its platform bindings, `@oxc-project/types` 0.155.0 → 0.156.0,
postcss 8.5.31 → 8.5.33. Rolldown 1.2.19 also names a WebAssembly fallback, which adds six
entries: `@rolldown/binding-wasm32-wasi`, `@napi-rs/wasm-runtime`, `@emnapi/core`,
`@emnapi/runtime`, `@emnapi/wasi-threads` and `@tybys/wasm-util`. All six are `dev` and
`optional` and are reached only through that binding, which is for `cpu: wasm32`: none is
installed on this x64 PC, and the x64 Linux of CI and of the image's build falls under the same
rule. No `libc` churn, no `package.json` change; a plain `npm install --package-lock-only`
afterwards leaves the file byte for byte the same.

**Why not the newest.** A plain `npm audit fix` took Vite 8.4.4 (2026-12-15, six days old) with
rolldown 1.5.1 and a new Windows-only native package, `napi-windows-process-start-time`. That
tree passed typecheck, lint, format and the game's build too, and the game's scripts came out
4,623 bytes smaller: the bundler's output had moved. It was set aside because the next deploy,
by 23 December, serves the campaign's visitors (Step 159), many of them on iPhones, and Safari's
engine cannot be run here (WebKit checks are off on this PC since Step 107). The 8.3 patch
changes so little that the change could be read in full:

- **The game.** Against the live files (`funny-multi:bb8a9d7`, built by 8.3.5 from the same
  source): the stylesheet, the manifest, `registerSW.js` and the workbox script are byte for
  byte the same. The main script is 94 bytes longer (1,222,230 → 1,222,324) and differs in
  seven places: Vite's own CSS-preload helper now removes its two listeners once the stylesheet
  has loaded or failed (8.3.6, #23922), in two places; two expressions whose value is not used
  are written `a||b` where they were `!a&&b`; the build date; and the lazy chunk's hashed name,
  twice. That chunk, `index.html` and `sw.js` differ by the hashed names alone.
- **The landing page.** Against the build of 16 December on this PC: 70 of 94 files are the
  same; the 23 language pages differ by the script's hashed name alone, and the script by the
  same helper, 96 bytes.
- **Funny One** builds, 40 files. Not compared: its last build here, of 27 October, is older
  than the shared package's latest changes.

**`npm audit`:** **14 moderate**, the accepted ids alone — glob GHSA-3g3m-2fjr-6pw4 and
GHSA-c6wh-w8c3-cv3g, minimatch GHSA-g3hv-75wg-m249 and GHSA-c859-jr93-m5j4, i18next
GHSA-6jcc-5g8w-32mx. `npm audit --omit=dev`: i18next alone.

**Gates** on this tree: typecheck, lint and format clean. `npm test` green at the first full
run, 3,089 tests in 120 files: the game's client 857, its server 577, the landing page 581,
Funny One 178, shared 808, cloudflare 88 (Step 157's entry swapped three labels: its "shared
581, site 178, Funny One 808" are the landing page's, Funny One's and the shared package's).
All three apps build. In Chromium the scratch recorder of Step 159
(`.screens/campaign-clips.mjs`) played four whole games on the new build through the real
server: a paid Christmas room and the developers' deck in English and the base game in Russian,
three phones each, and one phone with two bots. All four ran to the end with no page error;
their stories were read from the screen, each game's own 15 s video came out with picture and
sound, and two screens were looked at (an English story with its picture, the Russian gallery).
**Not seen:** Safari.

## Step 159 (task B-44) — the Christmas campaign's materials: ads, posts, articles and clips (2026-12-21)

No code. B-44 is new (its block in `steering/tasks.md`) and stays open: the campaign runs to 25
December in the owner's hands.

**Owner request** (2026-12-21): "Plan a short (4 days, 24x7, before christmas) campaign to
advertise the landing page https://www.funny-family.oursharedcode.com/ over the internet (social,
AI, gaming, parents/kids, home leisure time, something else you suggest ) consider how to use the
articles for a funnel (to encourage people to visit, play and buy the Christmas pack), located
here local_docs\Marketing budget usd 150". **Owner decisions** the same day on the plan's five
questions ("A, A, A, no, A — go ahead"): the paid money goes to Australia first and to developer
communities abroad; three ad platforms, each with a hard stop; Monday 21 December 18:00 to Friday
25 December 18:00, Sydney time, the ads saying "free today" from Thursday 21:00; Habr through its
sandbox, with vc.ru, Pikabu and DTF carrying the Russian side; the materials today, #14 tomorrow.

**What the plan rests on**, read before it was written:

- The counters, 21 November to 20 December: 42 landing visits, 276 game visits, 75 Christmas
  games started, 8 pay pages opened and 3 presses of a pay button, nearly all from Australia and
  mostly our own tests. At A$2.60 a pack the budget would need about 90 sales, so the campaign
  cannot pay for itself: it buys a first audience and the numbers of where visitors drop off.
- Who can pay: PayID in Australia, GitHub Sponsors abroad. A Russian card works with neither, so
  the Russian texts name no price and count on games, not sales.
- The free days (#13): a sale is possible only until Thursday 24 December 21:00, Sydney time.
- The owner's Russian drafts describe the first version, Funny Stories ("I host nothing, no
  landing page, no payment link, no sound"), and the hosted game contradicts them.

**Shipped**, all in `local_docs/Marketing/campaign/` (not tracked); the agent posted, paid for and
opened nothing:

- `README.md`: the funnel, the files, what to do on each of the five days, how to read the result.
- `01-ads.md`: Reddit, Google Search and Meta, every field and text. The amounts are in AUD, so
  that with 10% GST the charge stays inside US$150; each platform has its hard stop (a campaign
  spend cap, a campaign total budget, lifetime budgets under an account spending limit); a
  reserve goes on Wednesday noon to the cheapest click, and a channel above US$1.50 a click is
  paused. Adults only, "friends and family", never "for kids" (FM-ID-2).
- `02-posts-en.md` and `03-posts-ru.md`: free posts by venue and time, for developers, for
  Australian families and community groups, for families spread across countries and for Russian
  speakers; each says who the author is.
- The articles: the owner's own text, word for word but for the few changes each file lists at
  its head (placeholders filled, a wrong code comment replaced, a note removed), and a new
  ending in the article's own voice that says what the second version changed — it is hosted,
  its pictures are drawn in advance, it has sound. «Девять развилок» for Habr's sandbox and in
  English, «Самоирония» for Pikabu, «Бесполезная игра» for DTF, «Игра, в которой нет почти
  ничего» in English. One is rewritten, not pasted: «Кольцевая композиция», moved to the New
  Year table for vc.ru. `04-closing-block.md` holds a general "December 2026 update" for other
  posts.
- `media/`: seven clips (1080×1920, about 19 s) — two English ones, a Russian one and the
  developers' deck, and a "free today" cut of the first three — and seven stills, all from games
  played on the production build. Two scratch scripts made them, `.screens/campaign-clips.mjs`
  (plays and records) and `.screens/campaign-compose.mjs` (cards drawn by Chromium, joined by
  ffmpeg); neither is tracked. Every story quoted in a text is the game's own wording: recorded
  in a game with the picture it showed, or, for the two GIS stories, built by the game's own
  `renderProse` from the deck's answers.

**No tracker on the page.** Every paid link is the landing page with `?from=xmas`. The page
already counts that mark as the referrer class `xmas`, left from `/x26`, and the stats page shows
it in "The Christmas 2026 edition" as "Landing visits from /x26": zero in the 30 days before. No
ad pixel is added: the page says "No cookies and no ads". One mark serves all three platforms,
and a browser that asks not to be tracked sends nothing, so the platforms are compared by their
own click counts.

**Checks:** every address in an ad or a post answers 200 (the landing page with the mark, `/ru/`,
`/dev/`, `/gis/`, the game, its `?pack=dev`, the stats page, both repositories); every media file
a text names exists; Google's 15 headlines and 4 descriptions are inside 30 and 90 characters by
count; each clip read by ffprobe (H.264 and AAC, 1080×1920) with its sound level measured, and
seen with the stills on contact sheets. What the texts state was read from the code and git: the
rotation's tests landed on 12 August and the first screen on 13 August; four picture questions of
10 options make the 10,000 pictures (about US$21, measured 2026-10-02) and the three text
questions have 22 each; a seat waits 65 s for a dropped player and a bot's story gets its
picture; the 25-a-day counter is still in the code, and a ready picture takes no slot of it.

**Not checked:** whether Reddit adds GST (the plan assumes it does); whether a new Google Ads
account offers a campaign total budget (a fallback is written); the game inside Instagram's and
Facebook's own browser; the clips' sound by ear; the server under a crowd, one 1 GB machine that
was never load-tested.

**Noticed, the owner's call:** the stats page still heads that column "Landing visits from /x26",
though `/x26` has led to the pay page since it went live, and the column now counts the ads; the
Russian gift screens say «рождественские истории» where the rest of the Russian game says
«новогодние».

**Owed (B-44 stays open):**

- The owner, one operation at a time: the three ad accounts and their campaigns (the first, the
  Reddit Ads account in AUD, was handed over on 2026-12-21); the posts on their days; a look at
  PayID claims each day, Christmas Day included.
- Friday 25 December 18:00: the three campaigns stopped; each platform's spend and clicks from
  the owner and the marked visits, Christmas games and pay pages from the counters, into this log.

**Gates:** no code. This step's tracked files are this log and `steering/tasks.md`, which
Prettier does not read (`docs/` and `steering/` are in `.prettierignore`); the gates ran on this
same tree for Step 158, above.

**Pushed 2026-12-21** on the owner's "ok": `38eec8a` (Step 158) and `bf1292d` (Step 159); CI green
(run 50721318606, `build`). No deploy: the new lockfile reaches production with the next one, by
23 December.

~~RESUME HERE (2026-12-21, after Step 159; Steps 158 and 159 committed, the push next).~~ —
carried into the note below.

~~RESUME HERE (2026-12-21, after Step 159; Steps 158 and 159 pushed, CI green).~~ — carried into
the note after Step 160.

## Step 160 (task B-44) — the campaign's ads: Reddit live, Google published, Meta cancelled (2026-12-21)

No code. B-44 stays open: the ads run to 25 December and the free posts are not out yet. The owner
did every operation in his own browser, one at a time, and sent a screenshot after each; the agent
entered nothing, paid nothing and saw no card number.

**Shipped:**

- **Reddit, live.** Campaign "FF Xmas 2026" with a lifetime budget of A$56 that ends on Friday 25
  December at 18:00, Sydney time. Two ad groups in the six countries, automated targeting off:
  "Party" (r/boardgames, r/jackboxgames, r/WebGames, r/tabletop, r/GameNight) and "Builders"
  (r/ClaudeAI, r/ClaudeCode, r/vibecoding, r/SideProject, r/indiehackers, r/webdev, r/gamedev,
  r/IndieDev). Four picture ads, two a group, each with the paid link and "Play Now". Submitted
  about 22:20; all four "Active" by about 22:35.
- **Google, published.** Search campaign "FF Xmas 2026 Search AU": a campaign total budget of
  A$70, 21 to 25 December, people in Australia, Google Search only (no partners, no Display),
  bidding for clicks with a A$1.00 limit, AI Max off. One ad group: the plan's 16 phrase keywords,
  one responsive ad with ten headlines and four descriptions, and 26 negative keywords on the
  campaign. Published about 23:15; "Eligible (Learning)", its keywords "Under review".
- **Meta, cancelled by the owner** ("cancel facebook") at the Ads Manager login page, before any
  login: no account, Page or ad exists. Its A$63 is unspent: "decide tomorrow at 18:00 with real
  numbers" (owner, the same evening).
- `local_docs/Marketing/campaign/01-ads.md` (not tracked) says what was built wherever that
  differs from the plan; `media/` there has four 4:3 thumbnails cut from the stills, which Reddit
  asks for beside each picture.

**Where the build left Step 159's plan:**

- The start: about 22:35 on Reddit and 23:15 on Google, not 18:00.
- Reddit's hard stop is a lifetime budget, not a campaign spend cap: Reddit refuses a cap below
  the budget, and with a lifetime budget the cap's field is greyed out.
- Reddit gives a picture ad one text and advises under 50 characters, so each ad got a new
  headline of 48 or 49 characters and the plan's longer texts are unused. All four say
  "Christmas" (owner: "I think Chrismas must be in the Headline").
- Reddit asks for an AI label on every picture and thumbnail. "Created or edited with AI" is
  ticked on all of them; "AI-generated performers" as well on the one ad whose cartoon shows
  people. That second tick is the agent's cautious reading: Reddit's help page says only
  "people".
- The Builders ads link to the landing page with the mark, not to `/dev/`: that door forwards to
  the game without the mark (`renderProForward` in `render/extra.ts`), so its clicks would go
  uncounted. The landing page shows the "AI Slop" button at its top and foot.
- Google has no "Expert Mode" now. The account was opened through "Set up an account only" and
  the campaign through "Create a campaign without guidance". Every route demands a conversion
  goal: "Page view" is selected and never set up, so it records nothing. No Google tag is on the
  page, and enhanced conversions are off.
- Ten headlines, not fifteen (one field each). Four negative keywords were added for plurals,
  which a negative keyword does not cover.
- Google ends at midnight on 25 December, six hours after Reddit, and has no language set: the
  keywords are English phrases.

**Checked**, on the owner's screenshots: Reddit's review page line by line against the plan (the
budget, the dates, both groups' communities and countries, the four ads' headlines, pictures,
link and button), then its Ads tab (four "Active") and the first approval email; Google's review
page and, after publishing, the live settings row (A$70.00 total, Maximise clicks, Google Search,
Australia, the dates) and the negative keywords' table (all at campaign level). By count: every
headline and description inside its limit, and Google's own counters agreed. In code:
`takeXmasMark()` in `apps/funny-family-site/src/client/track.ts` still turns `?from=xmas` into a
`hub_view` with `r: 'xmas'`; the site has 23 locales (`OG_LOCALE`), as one Google description
says.

**Not checked:** whether Google approved the ad (its keywords were still under review); the
counters' marked visits since the ads began; GST on either invoice; why Google's review page
printed "Text customisation and Final URL expansion turned on" while all three switches on the AI
Max page were off (looked at again before publishing; the live settings table has no column for
it); an orange "Warning" mark beside Google's Bidding step, which showed no text and did not
block publishing.

**Corrects Step 159:** Reddit's "campaign spend cap" there is the lifetime budget above, and
Friday's "three campaigns stopped" is two.

**Owed (B-44 stays open):**

- Tuesday 22 December, 18:00 Sydney: from the owner, clicks and cost per click on Reddit and
  Google and whether Google approved the ad; then his decision on Meta's A$63. Google's total can
  be raised without a new review. Any edit to the Reddit campaign pauses it for a new review of
  up to one business day (its approval email), so nothing there changes but a pause.
- Wednesday noon: the reserve (A$21) and the pause rule.
- The free side: Habr's sandbox was handed over as the next operation and is not started; then
  the posts on their days, and a look at PayID claims each day.
- Friday 25 December: Reddit stops by itself at 18:00 and Google at midnight; each platform's
  spend and clicks, and the counters' marked visits, Christmas games and pay pages, into this log.
- One Google draft is left from the first try. It spends nothing; delete it after the campaign.

**Gates:** no code. This step's tracked files are this log and `steering/tasks.md`, which Prettier
does not read; the gates ran on this same tree for Step 158.

**Pushed 2026-12-21** on the owner's "ok": `590cbd9`; CI green (run 50802775004, `build`). No
deploy: nothing in it is served.

~~RESUME HERE (2026-12-21, after Step 160; committed, the push next).~~ — carried into the note
below.

~~RESUME HERE (2026-12-21, after Step 160; pushed, CI green).~~ — carried into the note after
Step 162.

## Step 161 (audit) — parse5 8.0.1 → 8.1.1, lockfile only (2026-12-22)

**Found** at this session's end, with no code changed: `npm audit` at 11 (10 moderate, 1 high),
one over the accepted list. The new one is parse5 GHSA-wp8c-jm64-5g84 (published 2026-11-19,
updated 2026-12-21 19:30 UTC, rated high; the session's first audit, a few hours earlier, did not
list it): a crafted page can make the HTML parser hang (low surrogates paired wrongly; parse5
7.0.0–8.1.0). parse5 8.0.1 came only through jsdom 28.1.0, a dev dependency of the landing site,
whose 581 tests run in jsdom. Production was never exposed: `npm audit --omit=dev` listed i18next
alone, before and after. **Owner decision, 2026-12-22:** "fix parse5 in its own commit, then the
record", to the options fix (recommended) or accept by id.

**Shipped:** `package-lock.json` only, by the local npm 10.9.9's `npm audit fix` (no `--force`):
parse5 8.0.1 → 8.1.1 (2026-11-07) and the one package it asks for, entities 8.0.0 → 9.0.0
(parse5 8.1.1 declares `entities ^9.0.0`). Both are `dev`, and nothing else in the tree uses
either. Seven lines change; no `libc` churn, no `package.json` change, and a plain
`npm install --package-lock-only` afterwards leaves the file byte for byte the same. The fix's
dry run also printed 80 "add" lines for other platforms' packages (lightningcss, fsevents and
others); none of them reached the file. Vite stays on 8.3.8. No build and no deploy: neither
package is in one.

**`npm audit`:** **10 moderate**, the accepted ids alone — glob GHSA-3g3m-2fjr-6pw4, minimatch
GHSA-g3hv-75wg-m249 and GHSA-c859-jr93-m5j4, i18next GHSA-6jcc-5g8w-32mx. `--omit=dev`: i18next
alone. Glob GHSA-c6wh-w8c3-cv3g, accepted in Step 137, has left the list with no change here: its
advisory, updated 2026-12-21, now names glob 14.0.0–14.0.5 alone, and the tree has 14.0.8, 11.1.0
and 7.2.3. Its acceptance ends.

**Gates** on this tree: typecheck, lint and format clean. `npm test` green, 3,089 tests in 120
files, run as two groups at once: the game's server 577, the Worker 88 and shared 808; the game's
client 857, Funny One 178 and the landing page 581. CI after the push.

## Step 162 (task B-44) — the free posts: Habr skipped, the dev.to article published; #14 cancelled (2026-12-22)

No code. B-44 stays open: the ads run to 25 December and most of the free posts are still to
come. The owner did every operation in his own browser, one at a time, with a screenshot after
each; the agent posted nothing.

**Owner decisions, 2026-12-22:**

- "cancel the back translation": B-29 #14 is cancelled before any work, with its 23 December
  deploy and Tamil's shorter join line. The 18 languages' Christmas text stays as drafted, on
  B-3's pile. B-29 stays open for #13.
- "skip Habr, prepare the dev.to article": Habr's rules forbid text that AI generated, in part or
  in full, or edited. The agent had written the article's last section, about a fifth of it, and
  had prepared it on 21 December without reading that rule.

**Shipped:**

- **dev.to, published** by the owner on 22 December at 02:03 Sydney (15:03 UTC on the 21st), from
  his new account `mark_web_tools`: "Nine forks in a small party game, and where I turned at
  each",
  <https://dev.to/mark_web_tools/nine-forks-in-a-small-party-game-and-where-i-turned-at-each-1ba5>.
  Tags showdev, typescript, webdev and ai; an 8-minute read; a cover (1000×420), two pictures
  (the game's screens, 2000×1440; the "AI on holiday" cartoon, 1024×1024) and three code blocks.
  Its AI label is "Some AI", shown on the page as "AI-assisted".
- **Reworked for dev.to's rules**, which allow an AI-assisted article with a disclosure but not
  one that promotes your own business: the disclosure at the top; no pack, price or Christmas
  offer; one link to the game, `/dev/`. Two facts corrected against the public `funny-stories`
  code and this log: the style suffix shown is an older, shorter version (the article says so),
  and a picture costs about 190 Neurons as measured, not 300–600.
- **The first line, edited after publishing** (02:11 Sydney), because the owner's own wording
  left out the translation. Live: "This article was created with the help of AI: I wrote the
  first part in Russian and Claude translated it; Claude also wrote the section "Half a year
  later" from the project's log. The game itself was built with Claude Code."
- Files, not tracked, in `local_docs/Marketing/campaign/`: `05-nine-forks-en.md` (notes and
  article), `05-nine-forks-en-PASTE.md` and `05-nine-forks-en-FINAL.md` (the body as pasted, then
  with the uploaded pictures' addresses), all three with the live first line;
  `media/devto-cover-1000x420.png`, `media/devto-1-screens.png` and
  `media/devto-2-ai-on-holiday.png`; `.screens/devto-cover.mjs`, which draws the cover.
  `README.md`, `02-posts-en.md` and `03-posts-ru.md` mark Habr skipped.

**Each venue's rule on AI-written text**, read 22 December (read again before relying on it):

- Habr: forbidden. Skipped.
- Hacker News: forbidden in posts and comments, AI-edited text included. The Show HN comment
  drafted in `06-almost-nothing-en.md` is not to be used: the owner writes his own, or Show HN is
  skipped.
- dev.to: allowed with a disclosure. Comments must not be AI-written: the owner answers in his
  own words.
- vc.ru and DTF: no rule on AI text in the pages read (their rules date from 2019). A link to
  your own project is allowed when not used for commercial purposes; posts that promote
  commercial services are forbidden.
- Pikabu: not read (its rules page came back unreadable, its Gamedev community answered 403).
  r/ClaudeAI and LinkedIn: not read yet.

**Checked:** the article's code samples against the public `funny-stories` source (`storyIndex`
and `reserveImageSlot` match); the 60-second recovery window and MyMemory's 5,000 words a day;
every link answered 200, both uploaded pictures too, at their sizes. The live page and its public
API after publishing: 200, the cover, 4 tags, 3 code blocks, 2 pictures, no leftover markers, no
"noindex", the AI-assisted label. After the edit: still `some_ai`, the same tags, and the body
differs from `05-nine-forks-en-FINAL.md` in the first line alone. At 08:50 Sydney: 0 reactions, 0
comments.

**Corrected before publishing:** the agent had "corrected" the article's sentence on the
profanity filter; the published `MODERATION.md` says all 15 language codes have a native
matcher, so the original sentence went back. `devto-2-ai-on-holiday.png` was a WebP file under a
.png name, which Windows would not open; ffmpeg made it a real PNG.

**Read, the counters** at about 23:55 Sydney on 21 December (12:55 UTC), some 80 minutes after
Reddit's ads went live: 57 landing visits marked `xmas` (47 desktop, 10 mobile), most from the
US; 3 presses of the Christmas button among all landing visitors, some possibly ours; 1 PayID
press, from a direct visit. Too early to judge, but a first sign that visitors stop at the
landing page rather than that the ads bring none.

**Not checked:** how the counters show the article's visitors (its game link is `/dev/`, a door
that forwards to the game with `?pack=dev` and runs no counting script on the landing host); the
article's views (dev.to's public API gives none).

**Owed (B-44 stays open):**

- The r/ClaudeAI post (`02-posts-en.md` part 1, planned for 08:00 on 22 December, not yet handed
  over): the subreddit's rules on project posts and AI-written text first; its numbers brought up
  to date (it says 157 steps, about 10,600 log lines and 239 commits); ask whether the owner has
  an older Reddit account, since `u/mark_web_tools` is a day old with 1 karma and subreddit
  filters may hold its posts.
- dev.to comments, answered by the owner in his own words.
- Tuesday 22 December, 18:00 Sydney: clicks and cost per click from Reddit and Google, Google's
  ad approval, the counters again (button presses too), then the owner's decision on the A$63;
  the vc.ru post. 23:00: Show HN, only with a comment of the owner's own.
- Wednesday noon: the reserve (A$21); then r/WebGames, Pikabu (its rules first) and DTF.
  Thursday: community groups and OzBargain.
- Friday 25 December: Reddit stops at 18:00 and Google at midnight; each platform's spend and
  clicks and the counters into this log; the owner's look at the free Christmas day closes #13.

**Gates:** no code. The six gates ran on this tree for Step 161, above; this step's tracked
files are this log and `steering/tasks.md`, which Prettier does not read.

**Pushed 2026-12-22** on the owner's "yes, commit both and push": `4ada3f4` (Step 161) and
`3a513a9` (Step 162); CI green (run 50973257225, `build`). No deploy: nothing in either is
served.

~~RESUME HERE (2026-12-22, after Step 162; Steps 161 and 162 committed, the push next).~~ —
carried into the note below.

~~RESUME HERE (2026-12-22, after Step 162; Steps 161 and 162 pushed, CI green).~~ — carried into
the note after Step 163.

## Step 163 (task B-44) — the r/ClaudeAI comment removed, "kids" searches blocked, the vc.ru article published, Show HN skipped (2026-12-22)

No code. B-44 stays open: the ads run to 25 December and posts remain for Wednesday and Thursday.
The owner did every operation in his own browser, one at a time, with a screenshot after each;
the agent posted nothing.

**Owner decisions, 2026-12-22:**

- "no older Reddit account"; then, since r/ClaudeAI's rule 7 lets only accounts above 100 karma
  post projects to the feed, "post it as a comment in the megathread". When the comment was
  removed: "A", ask the moderators.
- At the 18:00 check: "keep A$63 until Wednesday, block the kids searches". Meta's A$63 is
  decided at Wednesday noon, together with the A$21 reserve.
- vc.ru: his own title, «Для новогоднего застолья: чипсы «Чепуха»», his opening paragraph on
  «чепуха на постном масле» and his picture of a chips bag; of five pairs of joining sentences
  the agent offered, he chose the first. He then swapped the picture for a copy without Grok's
  mark.
- "no Hacker News account, skip Show HN".

**Shipped:**

- **r/ClaudeAI:** a comment in the pinned weekly thread "Show us what you've created with
  Claude!", posted about 16:30 Sydney from `u/mark_web_tools`
  (<https://www.reddit.com/r/ClaudeAI/comments/1ymlw7p/comment/19uhqbibiwm81/>). Seen signed out
  three minutes later as "Comment removed by moderator", most likely by an automatic filter (the
  account was a day old, with 1 karma). The owner messaged the moderators about 16:40; no answer
  yet. The text is `02-posts-en.md` part 1, its numbers brought up to date (162 steps, 247
  commits), ending "Claude drafted this text from my project log." The word "slop" came out (the
  subreddit flags it) and `CLAUDE.md` went in as code (Reddit had linked it to the domain
  claude.md). Reddit's editor pasted the HTML twice; the owner deleted the flat copy.
- **Google "FF Xmas 2026 Search AU", four negative keywords:** `kids`, `kid`, `children` and
  `child`, broad match at campaign level, saved about 20:35 Sydney, so the campaign has 30
  negatives. The game is 12+ (FM-ID-2), and the ad had shown on "christmas games for kids" and
  "party games for kids christmas".
- **vc.ru, published** about 22:25 Sydney (14:25 Moscow) in «Трибуна», the section for presenting
  your own project, from a new account «MarkM» (he had none; the site offers sign-in by email,
  Yandex ID or VK ID, and he used email):
  <https://vc.ru/tribuna/3344825-dlya-novogodnego-zastolya-chipsy-chepuha>. Under his title and
  opening comes the article «Новогодний стол», its counts brought to 247 commits and 162 steps:
  seven headings, four pictures (two with captions), the 19-second New Year clip, no price, one
  link to the landing page's `/ru/` and one to the repository. The body went in as one HTML paste;
  the pictures were pasted from the clipboard as images and the clip as a file, each in place of
  a marked line.
- Files, not tracked, in `local_docs/Marketing/campaign/`: `10-vc-novogodniy-stol-ru.md` (the
  article as posted; its notes hold the owner's changes and the post's address),
  `media/pictures/ru-chips-bag.jpg` (the picture used) and `ru-chips-chepukha.jpg` (his first, with
  Grok's mark); `01-ads.md`, section "The 22 December 18:00 check"; `02-posts-en.md`, the
  r/ClaudeAI notes and Show HN marked skipped.

**Read, the 18:00 check** (about 17:50 Sydney; the platforms from the owner's screenshots, the
counters by UTC day):

- Reddit (its 16–22 December view): A$12.91 spent, 3,594 impressions, 20 clicks, A$0.65 a click,
  CTR 0.556%; on pace to spend the A$56 by Friday 18:00.
- Google (21–22 December): A$2.98 (A$3.28 with GST), 35 impressions, 3 clicks, A$0.99 a click,
  CTR 8.57%, the ad "Enabled / Eligible"; all the cost on mobile phones; so few searches that it
  is on pace for about A$15 of the A$70.
- Counters: 78 landing visits marked `xmas`. On 21 December UTC, 70: 47 desktop visits, all in
  the first 80 minutes and likely the platforms' checks (19 from Ireland), then 23 mobile; on
  22 December UTC, 8 so far. About 23 real ad visitors, matching the platforms' 23 clicks; 4
  presses of the Christmas button; 1 Christmas game started from the landing page; no pay press
  from an ad (the one PayID press came from a direct visit). The weak step is after the click.

**Checked:**

- r/ClaudeAI's twelve rules, from the owner's screenshots (Reddit refuses this PC's automated
  reads): rule 7 lets project posts onto the feed only from accounts above 100 karma; no rule's
  title mentions AI-written text.
- vc.ru: its rules page (2019) allows a link to your own project when not used for commercial
  purposes, counts aggressive link placement as spam, and says nothing about new accounts or AI
  text; the «Трибуна» guide (2019) asks for money and metrics. One author on Habr reports a new
  vc.ru account banned within 15 minutes of its first article, with no reason given: one story,
  not confirmed.
- Hacker News: its live page `news.ycombinator.com/showlim` says Show HNs are temporarily
  restricted for users not yet familiar with the site; its moderator wrote in March 2026 that
  this applies to new accounts. With HN's ban on AI-written text, a Show HN needs an account that
  already takes part, and the owner's own words.
- The vc.ru text: both links answered 200; the button «Начать с 2 ботами» matches the client's
  `ru.json`; the story of «чепуха на постном масле» matches Rambler's explainer; no long dashes.
  In the editor, from nine screenshots: the body in once, seven headings, both links.
- The published article, fetched as an anonymous visitor at 22:27 Sydney: status 200, the title,
  the text and both links. Again at 22:45, twenty minutes after
  posting: still there, with the title, the text and the game link.

**Not checked:** the r/ClaudeAI moderators' answer; the vc.ru article's views and comments; the
counters after 18:00.

**Owed (B-44 stays open):**

- The r/ClaudeAI moderators' answer, in the owner's Reddit inbox; the comment counts as live only
  when seen signed out.
- dev.to and vc.ru comments, answered by the owner in his own words.
- Wednesday 23 December: 08:00 r/WebGames, its rules for new accounts first (`u/mark_web_tools`
  has 1 karma); 12:00 the owner's decision on Meta's A$63 and the A$21 reserve, on two days of
  numbers; the posts for Russian speakers in Australia and the two "families" posts; 18:00
  Pikabu, its rules first; 20:00 DTF. Thursday: community groups and OzBargain.
- Friday 25 December: Reddit stops at 18:00 and Google at midnight; each platform's spend and
  clicks and the counters into this log; the owner's look at the free Christmas day closes #13.
  After the campaign, delete the leftover Google draft (Step 160).

**Gates:** no code. `npm audit` again at 22:42: 10 moderate, the four accepted ids alone (glob
GHSA-3g3m-2fjr-6pw4, minimatch GHSA-g3hv-75wg-m249 and GHSA-c859-jr93-m5j4, i18next
GHSA-6jcc-5g8w-32mx); `--omit=dev`: i18next alone. Typecheck, lint, format and tests ran on this
tree for Step 161, above; this step's tracked files are this log and `steering/tasks.md`, which
Prettier does not read.

**Pushed 2026-12-22** on the owner's "yes, commit and push": `16dfcd2`; CI green (run
51051603768, `build`). No deploy: nothing in it is served.

~~RESUME HERE (2026-12-22, after Step 163; committed, the push next).~~ — carried into the note
below.

~~RESUME HERE (2026-12-22, after Step 163; pushed, CI green).~~ — carried into the note below.
Step 163 is `16dfcd2`, a record
only, after Steps 161 (`4ada3f4`) and 162 (`3a513a9`); nothing is deployed.
`npm audit` at 22:42: 10 moderate, the four accepted ids alone; `--omit=dev`: i18next alone.
B-44, the Christmas campaign, is open. **Paid:** Reddit "FF Xmas 2026" (A$56 lifetime, stops
Friday 25 December 18:00 Sydney; A$12.91 spent by 22 December 17:50) and Google "FF Xmas 2026
Search AU" (A$70 campaign total, stops at midnight on the 25th; 30 negatives since 22 December,
"kids" searches among them; so few searches that it is on pace for about A$15). Change nothing in
the Reddit campaign: an edit pauses it for a new review. Meta is cancelled (owner); its A$63
waits for Wednesday noon. **Free:** the dev.to article is live, labelled AI-assisted
(<https://dev.to/mark_web_tools/nine-forks-in-a-small-party-game-and-where-i-turned-at-each-1ba5>);
the vc.ru article is live in «Трибуна»
(<https://vc.ru/tribuna/3344825-dlya-novogodnego-zastolya-chipsy-chepuha>), still there at 22:45;
the r/ClaudeAI comment was removed by a moderator and the owner has asked the moderators; Habr
and Show HN are skipped (both ban AI-written text, HN restricts Show HNs from newcomers, and the
owner has no HN account). Read a venue's rules on AI text and on new accounts before writing for
it: r/WebGames', Pikabu's and LinkedIn's are unread; DTF runs on vc.ru's platform. The owner's
operations go one at a time, each with a screenshot. The 18:00 numbers put the funnel's weak step
after the click: about 23 ad visitors, 4 presses of the Christmas button, 1 game, no pay press.
**Next: Wednesday 23 December.** 08:00 r/WebGames, its rules for new accounts first
(`u/mark_web_tools` is two days old, with 1 karma). **12:00 the reserve:** the numbers from both
platforms (the owner's screenshots) and the counters, then the owner's decision on Meta's A$63
with the A$21 reserve (the plan: pause a channel above A$2.30 a click, add the reserve to the
cheapest; Google's total can be raised without a review, while a Reddit edit pauses the
campaign). Then the posts for Russian speakers in Australia and the two "families" posts; 18:00
Pikabu; 20:00 DTF. Thursday: community groups and OzBargain; at 21:00 the pack turns free.
Friday: both campaigns stopped, the numbers into the log. **#14 is cancelled** (owner,
2026-12-22): the 18 languages' Christmas text stays as drafted, on B-3's pile, Tamil's six-line
join line with it, and no deploy is planned before the freeze. The next deploy, whenever it
comes, is the first with bundles built by Vite 8.3.8: the same code as the live ones but for
Vite's own preload helper (Step 158), and Safari stays unseen here. The lockfile holds Vite on
8.3.8; `npm update` would take 8.4.x, so leave that until after the freeze. B-29 #13 is live: a
free Christmas room plays the whole pack, every story golden and no pay card, from 24 December
10:00 UTC to 26 December 12:00 UTC and from 31 December 10:00 UTC to 2 January 12:00 UTC; the
owner's look on 25 December (Home's line, a game, no pay card) closes #13. No deploys
24–26 December, 31 December–1 January or 6–7 January (#16). **Open, the owner's call:** the timer
bar in a right-to-left page (Step 156's "Noticed"); a fix for `pack.socket.test.ts`'s case that
fails only in a loaded full run (offered 2026-12-17); the stats page's column still named
"Landing visits from /x26" and the Russian gift screens' «рождественские истории» (Step 159's
"Noticed"). **Owed, the owner's:** the PayPal and Ko-fi links on `oursharedcode.com` and the
books pages, in that project's session; the real US$2 sponsorship (D4 of Step 125); the
live-badge look; Funny Multi's trader confirmation before 1 Feb 2027. Never press "Set Up
Payouts" in BMC studio: it undoes B-40. Full `npm test` runs time out while other projects hold
the processor: rerun the failed files alone before calling a failure real.

## Step 164 (audit) — postcss-selector-parser 6.1.5 → 6.1.6, lockfile only (2026-12-23)

**Found** at the session's start, with no code changed: `npm audit` listed one advisory over the
accepted four, GHSA-67xj-gfww-g738 (moderate, published 2026-12-22 18:42 UTC), in
postcss-selector-parser 6.1.5, a dev dependency that comes through tailwindcss. **Owner decision,
2026-12-23:** the fix in its own commit, the push on the owner's word.

**Shipped:** `package-lock.json` only, by `npm audit fix` (no `--force`). No deploy: the client's
CSS, rebuilt with 6.1.6, is byte for byte the live `index-JM-giRB6.css`.

**`npm audit`:** 10 moderate, the accepted ids alone (glob GHSA-3g3m-2fjr-6pw4, minimatch
GHSA-g3hv-75wg-m249 and GHSA-c859-jr93-m5j4, i18next GHSA-6jcc-5g8w-32mx); `--omit=dev`: i18next
alone.

**Gates** on this tree: typecheck, lint and format clean; `npm test` green, 3,089 tests: the
game's server 577, the Worker 88, shared 808, the game's client 857, Funny One 178, the landing
page 581. CI after the push.

## Step 165 (tasks B-44, B-29 #13) — the campaign's last three days: DTF and OzBargain published, the free Christmas day checked (2026-12-23 to 25)

**Owner decisions, 2026-12-23** ("I agree with the recommendations, go"):

- The unspent A$84 (Meta's A$63 and the A$21 reserve) stays unspent.
- Posts to Russian speakers and to families abroad go only into chats the owner already belongs
  to. There was no such chat, and the message to friends was skipped, so neither was posted.
- Pikabu skipped: its rule 8.1 counts a free service with another way of earning as commercial.
- r/WebGames skipped: its rule on AI (added 20 November 2026) bans AI-made games, posts, art, text
  and code. The Reddit ad group "Party" also shows there; it was left alone, since an edit pauses
  the campaign.
- The Facebook community groups were not posted to: the owner had cancelled Facebook.

**Published by the owner, 24 December:**

- **DTF**, about 20:00 Sydney, account Novygod27, topic «Инди», under a New Year 2027 title, with
  three sentences on the free New Year days:
  <https://dtf.ru/indie/5493363-bespoleznaya-igra-pro-obezyan>.
- **OzBargain**, soon after 21:00, account markwebtools, tagged as associated with
  `oursharedcode.com`, ending 26 December 23:00: <https://www.ozbargain.com.au/node/990332>. On 25
  December the owner added to its first paragraph that the cartoons are drawn by AI.

**Owner decision, 2026-12-25:** no replies to comments on either site ("a waste of time and
risky").

**Russian parents' forums** (owner request, 2026-12-25). No post: eva.ru, u-mama.ru, Sibmama and
baby.ru all forbid advertising your own site without an agreement (baby.ru: commercial accounts and
posts that are only a link). Babyblog, Littleone, Woman.ru, Vladmama and NN.ru could not be read from
this PC. Instead the owner wrote to baby.ru's editors, whose article of 24 December on paper «Чепуха»
says online versions exist and names none:
<https://www.baby.ru/articles/igry/igra-chepuha-na-bumage/>.

**The free Christmas day works; B-29 #13 is closed.** Home's line appeared just after 21:00 on 24
December, as planned. On 25 December the owner saw it on Home and in the lobby and played a room
with 2 bots: every story was a Christmas one, and no pay card appeared. The live `/config` names 25
December and 1 January. The second window, from 31 December 21:00 to 2 January 23:00 Sydney, uses
the same code and has not been seen.

**Checked:**

- The DTF post, fetched signed out at 20:04 on 24 December: status 200, the title, the text, both
  captions and both links. On 25 December at 09:26: a counter of 1,510, 0 likes, 4 comments, all
  unfriendly, two of them about AI-written work.
- The OzBargain deal, signed out on 25 December about 09:30: visible, 166 clicks, one vote up and
  one down, 2 comments, both critical of AI.
- vc.ru and dev.to on 23 December: both articles live, no comments.
- From Russia, by check-host.net on 25 December (the owner approved sending it the two addresses): the
  landing page opened from all five of its Russian servers; one game picture, on the Cloudflare
  address, opened from four, and timed out at 25 seconds on the fifth in three tries of three. Those
  are data-centre servers: home and mobile providers there, and a game itself, are untested. The
  counters show no visit from Russia since 18 October.

**The ads so far** (the owner's screenshots, 21–23 December):

| | Spent | Impressions | Clicks | A click | CTR |
| --- | --- | --- | --- | --- | --- |
| Reddit | A$28.61 of A$56 | 8,015 | 47 | A$0.61 | 0.586% |
| Google | A$6.92 of A$70 | 123 | 7 | A$0.99 | 5.69% |

On Reddit the group "Builders" had 34 of the clicks for A$20.61 and "Party" 13 for A$8.00.

**The landing page's counters** (UTC days; the 25th only to 16:26 Sydney; our own visits are
in them):

| | 21 Dec | 22 Dec | 23 Dec | 24 Dec | 25 Dec so far |
| --- | --- | --- | --- | --- | --- |
| Ad visits, phone | 23 | 27 | 31 | 55 | 16 |
| Ad visits, computer | 47 | 4 | 6 | 4 | 0 |
| Visits from other sites | 0 | 2 | 0 | 62 | 11 |
| Opened the game from the page | 4 | 2 | 2 | 33 | 7 |
| Presses of the top Christmas button | 3 | 1 | 0 | 16 | 4 |
| Christmas games started from the page | 1 | 0 | 0 | 3 | 0 |

The 24th, with OzBargain and the free pack, brought more game openings than the three days before
it together. All three of its Christmas games from the page were played with bots. The counters do
not name the sites behind the 62 visits; OzBargain's own count of 166 clicks makes it the likely
source of most.

**Not checked:** the r/ClaudeAI moderators' and baby.ru's answers; the ads' final numbers.

**Owed (B-44 stays open):** Reddit's final numbers after it stops on 25 December at 18:00 Sydney;
Google's after midnight, read on the 26th; the counters for the 25th; then the leftover Google
draft (Step 160) deleted.

**Gates:** no code. `npm audit` again on 25 December at 16:26 Sydney: 10 moderate, the four accepted
ids alone; `--omit=dev`: i18next alone. Step 164's gates ran on this tree but for this log and
`steering/tasks.md`, which Prettier does not read.

**Pushed 2026-12-25:** `2e8745e`; CI green (run 51738971355, `build`). No deploy: nothing in it is
served.

~~RESUME HERE (2026-12-25, after Step 165; committed, the push next).~~ — carried into the note
after Step 166. Step 164 is `c31eeb4`, a
lockfile fix; Step 165 is a record only. Nothing is deployed. `npm audit` on 25 December: 10
moderate, the four accepted ids alone; `--omit=dev`: i18next alone. **Next:** B-44's last numbers.
Reddit "FF Xmas 2026" stops on 25 December at 18:00 Sydney and Google "FF Xmas 2026 Search AU" at
midnight; ask the owner for a screenshot of each, read the counters for the 25th, and log them as
the next step, which closes B-44; then the leftover Google draft is deleted. Meta's A$63 and the A$21 reserve stay
unspent. **Published:** dev.to, vc.ru, DTF, OzBargain. **Skipped by the owner, not to be offered
again:** Habr, Show HN, r/WebGames, Pikabu, Facebook, posts to Russian speakers and to families,
#14, and replies to comments on DTF and OzBargain. B-29 #13 is closed; the pack is free again
from 31 December 21:00 to 2 January 23:00 Sydney with no deploy needed. No deploys 24–26 December,
31 December–1 January or 6–7 January (#16). The next deploy, whenever it comes, is the first with
bundles built by Vite 8.3.8 (Step 158). The lockfile holds Vite on 8.3.8; `npm update` would take
8.4.x, so leave that until after the freeze. **Open, the owner's call:** the timer bar in a
right-to-left page (Step 156's "Noticed"); a fix for `pack.socket.test.ts`'s case that fails only in
a loaded full run (offered 2026-12-17); the stats page's column still named "Landing visits from
/x26" and the Russian gift screens' «рождественские истории» (Step 159's "Noticed"). **Owed, the
owner's:** the r/ClaudeAI moderators' answer, in the Reddit inbox; baby.ru's answer, by email
(a price list is not to be paid without a decision); the PayPal and Ko-fi links on
`oursharedcode.com` and the books pages, in that project's session; the real US$2 sponsorship (D4 of
Step 125); the live-badge look; Funny Multi's trader confirmation before 1 Feb 2027. Never press
"Set Up Payouts" in BMC studio: it undoes B-40. Full `npm test` runs time out while other projects
hold the processor: rerun the failed files alone before calling a failure real.

## Step 166 (task B-45) — four small fixes: the timer bar right to left, the stats column's name, the Russian gift texts, a flaky test (2026-12-25)

**Owner decisions, 2026-12-25** ("go ahead with all five recommended options"): all four fixes in
one step; in Russian «Новогодний подарок» and «новогодние истории»; the deploy on 8 January 2027
or later, after the last freeze; B-44 closed in one step once Google's numbers are final; the map
of visits by country kept in the private campaign folder, its main figures in that step. Later the
same evening: "yes, remove the double full stop too" (Russian), and "do not remove the Ukrainian
double full stop".

**Shipped:**

- **The timer bar in Hebrew, Arabic and Persian** (Step 156's "Noticed"): the coloured part was
  anchored to the right while the mascot, placed by `left`, walked from the other end. `TimerBar`
  now has `dir="ltr"`, so the coloured part's end is under the mascot in every language.
- **The stats page:** "Landing visits from /x26" is now "Landing visits from the Christmas ads", and
  the source "The /x26 address…" is "The Christmas ads". The note under the table says the column
  counted the /x26 address until the pay page went live on 25 November 2026.
- **The Russian gift texts:** three said «рождественские» where the pack is «Новогодний набор»; they
  now say «Новогодний подарок» and «новогодние истории». Four put a full stop after a date that
  ends in its own («до 1 августа 2027 г..»); the extra one is gone.
- **`pack.socket.test.ts`:** the server answers `room:create` before it sends the room's first
  `lobby:update`, so each of the host's waits settled on the update before its own, and under load
  the last one arrived inside the next test. `lobbyOf` now waits for that first update, as
  `paidRooms.socket.test.ts` has since Step 124.

**Noticed, left by the owner's decision:** the same four gift texts in Ukrainian end «…2027 р..». No
other language's long date ends in a full stop.

**Tests:** `TimerBar.test.tsx`, new, 1 (in a right-to-left page the mascot's `left` equals the
coloured part's width, in an `ltr` bar); `catalogs.test.ts` 1 (no Russian text shows two full stops
after a date; the old texts had four); the stats page's label test amended.

**Checked in a real browser** (scratch scripts in `.screens/`, not tracked; local production builds):

- The timer bar in English, Hebrew and Arabic at about 6, 28 and 48 seconds: 39 checks passed. The
  old build failed 18, all in Hebrew and Arabic. Persian was not run.
- The gift flow, with the Russian screens at 320 px: 55 checks passed; the offer, the ready link and
  the friend's Home were read on the screenshots.
- The stats page with the live 7-day counters, desktop and phone: the new names shown, nothing wider
  than the screen, no page errors.
- The test's cause, with a throwaway script: without the wait, the host's first awaited update was
  the stale one in 4 rooms of 4; with it, the right one in 4 of 4.

**Gates** on this tree: typecheck, lint and format clean; `npm test` green in one run, 3,091 tests:
the game's server 577, the Worker 88, shared 808, the game's client 859, Funny One 178, the landing
page 581. `npm audit`: 10 moderate, the four accepted ids alone; `--omit=dev`: i18next alone. CI
after the push.

**Owed:** the deploy of the game and the landing page, on 8 January 2027 or later. B-45 stays open
until then.

**Pushed 2026-12-25:** `2c5480d`; CI green (run 51777052587, `build`). No deploy until 8 January.

~~RESUME HERE (2026-12-25, after Step 166; committed, the push next).~~ — carried into the note
after Step 167. Step 166 fixes four small
things in the game, the landing page's stats and one test; nothing is deployed. **Next, on 26
December after 11:00 Sydney** (when the counters' 25 December, a UTC day, is complete): Step 167,
which closes B-44. Ask the owner for Google's final numbers ("FF Xmas 2026 Search AU", stopped at
midnight), one small operation at a time; read the counters for the 25th; log spend, clicks, cost a
click, marked visits, Christmas games, pay pages, the map's figures and a short verdict; the owner
deletes the leftover Google draft. **Reddit is final** (the owner's screenshots, 25 December about
20:00, 21–25 December): A$56.00 of A$56, 16,103 impressions, 95 clicks, A$0.59 a click, CTR 0.590%;
"Builders" 74 clicks for A$44.39, "Party" 21 for A$11.61; both ended by schedule. The same numbers
are in `local_docs/Marketing/campaign/01-ads.md`, and the map is `Countries_Dec_2026.png` beside it
(neither tracked). Meta's A$63 and the A$21 reserve stay unspent. **Then:** the deploy (B-45), on 8
January or later, the first with bundles built by Vite 8.3.8 (Step 158); no deploys 24–26 December,
31 December–1 January or 6–7 January (#16). The lockfile holds Vite on 8.3.8; `npm update` would
take 8.4.x, so leave that until after the freeze. The pack is free again from 31 December 21:00 to 2
January 23:00 Sydney with no deploy needed. **Published:** dev.to, vc.ru, DTF, OzBargain. **Skipped
by the owner, not to be offered again:** Habr, Show HN, r/WebGames, Pikabu, Facebook, posts to
Russian speakers and to families, #14, replies to comments on DTF and OzBargain, and the Ukrainian
double full stop. **Owed, the owner's:** the r/ClaudeAI moderators' answer, in the Reddit inbox;
baby.ru's answer, by email (a price list is not to be paid without a decision); the PayPal and Ko-fi
links on `oursharedcode.com` and the books pages, in that project's session; the real US$2
sponsorship (D4 of Step 125); the live-badge look; Funny Multi's trader confirmation before 1 Feb
2027. Never press "Set Up Payouts" in BMC studio: it undoes B-40. Full `npm test` runs time out while
other projects hold the processor: rerun the failed files alone before calling a failure real.

## Step 167 (task B-44) — the Christmas campaign closed: the final numbers (2026-12-26)

**Owner decisions, 2026-12-26** ("go ahead with all three recommended options"):

- B-44 is closed today, not a day later: Google may still take off a few invalid clicks, which would
  not change the verdict.
- No more paid ads; free posts only. The unspent A$84 stays unspent.
- Nothing new is built before the deploy of B-45 (8 January or later), so that the first deploy with
  Vite 8.3.8 bundles stays small. One look at the free pack on the owner's phone after 21:00 on 31
  December.

**The ads, final** (the owner's screenshots; Google's taken on 26 December, status "Ended"):

| | Spent | Impressions | Clicks | A click | CTR |
| --- | --- | --- | --- | --- | --- |
| Reddit | A$56.00 of A$56 | 16,103 | 95 | A$0.59 | 0.590% |
| Google | A$69.60 of A$70 | 810 | 71 | A$0.98 | 8.77% |
| Both | A$125.60 of A$126 | 16,913 | 166 | A$0.76 | 0.981% |

On Reddit "Builders" had 74 clicks for A$44.39 and "Party" 21 for A$11.61. 64 of Google's 71 clicks
came after the check of 23 December. Google's figure is before GST, which it adds at 10% (Step 163).

**The landing page's counters, final** (read on 26 December at 11:01 Sydney; UTC days; page loads,
our own visits in them):

| | 21 Dec | 22 Dec | 23 Dec | 24 Dec | 25 Dec | Total |
| --- | --- | --- | --- | --- | --- | --- |
| Ad visits, phone | 23 | 27 | 31 | 55 | 31 | 167 |
| Ad visits, computer | 47 | 4 | 6 | 4 | 0 | 61 |
| Visits from other sites | 0 | 2 | 0 | 62 | 16 | 80 |
| Opened the game from the page | 4 | 2 | 2 | 33 | 13 | 54 |
| Presses of the top Christmas button | 3 | 1 | 0 | 16 | 9 | 29 |
| Christmas games started from the page | 1 | 0 | 0 | 3 | 1 | 5 |
| Pay pages opened from the page | 0 | 0 | 0 | 0 | 0 | 0 |

Without the 47 computer visits of the 21st, likely the platforms' own checks (Step 163), the ad
visits are 181 against 166 clicks.

**Visits by country, 21–25 December,** the landing page and the game together, 443: Australia 212,
Ireland 67, the United States 55, New Zealand 40, the Philippines 14, the United Kingdom 10, and 17
other countries with 45 in all.

**Verdict:** the ads did what ads can: both stopped inside their budgets and brought visitors at
A$0.76 each. Few went further that the counters can see: five Christmas games started from the page,
all with bots, and no pay page opened. An ordinary game is not counted. The pack was free from 21:00
on the 24th, so no sale could be expected after that; on 21–23 December, when it was paid, the page
led to one Christmas game. The busiest day, the 24th, was also the day of the free post on OzBargain. The
counters do not say which visitors started the games, so the ads and the free posts cannot be told
apart there.

**The leftover Google draft (Step 160):** the campaigns page now shows "Drafts in progress: 0", so
there is nothing to delete.

**Noticed:** Google Ads asks for advertiser verification by 24 January 2027, or ads may be paused.
With no more paid ads it is not needed.

**Not checked:** Google's and Reddit's invoices, so whether Reddit adds GST; the r/ClaudeAI
moderators' and baby.ru's answers.

**Gates:** no code. `npm audit` on 26 December at 10:00 Sydney: 10 moderate, the four accepted ids
alone; `--omit=dev`: i18next alone. Step 166's gates ran on this tree but for this log and the two
task files, which Prettier does not read. CI after the push.

**RESUME HERE (2026-12-26, after Step 167; committed, the push next).** Step 167 is a record only: it
closes B-44, the Christmas campaign. Nothing is deployed. **Next, on 31 December after 21:00
Sydney:** ask the owner for one look at the free pack on the phone (Home's line, no pay card); the
window runs to 2 January 23:00 and needs no deploy. **Then,** on 8 January 2027 or later: the deploy of the
game and the landing page (B-45), the first with bundles built by Vite 8.3.8 (Step 158), then B-45 is
closed. Nothing new is built before it (owner, 2026-12-26). No deploys 31 December–1 January or 6–7
January (#16). The lockfile holds Vite on 8.3.8; `npm update` would take 8.4.x, so leave that until
after the deploy. **No more paid ads** (owner, 2026-12-26); Google's advertiser verification, due 24
January 2027, is not needed without them. **Skipped by the owner, not to be offered again:** Habr,
Show HN, r/WebGames, Pikabu, Facebook, posts to Russian speakers and to families, #14, replies to
comments on DTF and OzBargain, and the Ukrainian double full stop. **Owed, the owner's:** the
r/ClaudeAI moderators' answer, in the Reddit inbox; baby.ru's answer, by email (a price list is not
to be paid without a decision); the PayPal and Ko-fi links on `oursharedcode.com` and the books
pages, in that project's session; the real US$2 sponsorship (D4 of Step 125); the live-badge look;
Funny Multi's trader confirmation before 1 Feb 2027. Never press "Set Up Payouts" in BMC studio: it
undoes B-40. Full `npm test` runs time out while other projects hold the processor: rerun the failed
files alone before calling a failure real.
