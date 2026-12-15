# Funny Family — «Чепуха 37» (Funny Multi)

A 3–7 player party game for one screen per player, no free text: every answer is picked from a
curated, family-safe pool, and each finished story becomes an AI-generated cartoon. Web
client + real-time server; each round's cartoon is generated once and cached, so a repeated
story reveals instantly for everyone after the first time.

«Чепуха 37» is this game's product name; it ships under the «Семейная Чепуха» (Funny Family)
umbrella, which is planned to hold future games sharing this repo's rotation/pool engine.

## Play it

**https://www.funny37.oursharedcode.com/** — the reference deployment: a $0
Oracle Cloud _Always Free_ VM running this repo's Docker image behind Caddy. Open it on a
phone, create a room, and share the QR code.

## Deploy your own

Two pieces: a Cloudflare Worker (cartoon generation + cache) and the game server (which also
serves the client). The full walkthrough is [DEPLOYMENT.md](DEPLOYMENT.md) — it assumes
nothing beyond a Cloudflare account, a Linux host with Docker and a domain name. In short:

1. `cd cloudflare && npx wrangler deploy` (after creating the R2 bucket and the shared
   secret, and uncommenting `[ai]` in `wrangler.toml` so the Worker may generate) gives you
   the Worker URL.
2. On the host, a short `.env` from `.env.example` (Worker URL + secret, the host names).
3. From your PC, `deploy/ship.sh user@host` builds the image, streams it over SSH and starts
   it with Caddy in front for automatic HTTPS.

`docker compose up` alone gives you the container on `:3000` for a TLS proxy of your own.
There is no hosted or one-click option: the game keeps long-lived sockets open for the length
of a party, which free app platforms hibernate away.

## Local development

```bash
npm install
npm run dev
```

See [DEVELOPMENT.md](DEVELOPMENT.md) for the full command list, the six gates every commit
must pass, and conventions worth knowing before touching the code.

## AGPL, and what that means for you

This repo is licensed [AGPL-3.0-only](LICENSE).

The flag pictures in each app's `public/flags/` are [Twemoji](https://github.com/twitter/twemoji)
© Twitter, Inc. and other contributors, licensed under
[CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/). The Fredoka font is under the SIL Open
Font License (`public/fonts/OFL.txt`). Funny Multi's sleigh bells
(`public/sounds/sleigh-bells.mp3`, and the landing site's copy,
`apps/funny-family-site/public/media/sleigh-bells.mp3`) are cut from
[Sleigh bells.wav](https://commons.wikimedia.org/wiki/File:Sleigh_bells.wav) by The Midnite Wolf,
dedicated to the public domain under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
The laugh of the professional packs' videos (`public/sounds/sitcom-laugh.mp3`) is five seconds cut
from [Sitcom Laughter 9x, Small Audience](https://freesound.org/people/Kinoton/sounds/383207/) by
Kinoton, dedicated to the public domain under
[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
The reindeer and the Santa of its Christmas video (`public/reindeer/`, `public/santa/`) are this
project's own drawings, under the repo's licence. Most pictures in the professional packs'
backgrounds (`public/backgrounds/dev.svg`, `public/backgrounds/gis.svg`) are, or are built from,
[Tabler Icons](https://tabler.io/icons) © Paweł Kuna, under the MIT licence, which each file
carries; the rest of them, and their layout, are this project's own. The two "ho-ho-ho" of that video
(`public/sounds/ho-ho-ho-santa.mp3`, `public/sounds/ho-ho-ho-reindeer.mp3`) are the developer's
own voice, altered on purpose so that neither is his voice as he speaks.
The repo _is_ the product: there are no
secrets baked into any deployment, no server-side-only feature, nothing withheld from a
self-hoster. If you deploy your own copy — modified or not — the AGPL requires you to make
your source available to your users, same as everyone else deploying this game.

There is nothing to buy: no premium tier, no license keys, no paywall. A self-hosted
deployment gets every feature this repo has — a gift is support, never a key to anything.

## Support

The game is free to play. If you'd like to say thanks, the official deployment has a
**Support** screen — the ♥ in the corner of the Home screen, or _Support this server_ on the
end screen — for voluntary gifts: nothing is owed, nothing is unlocked. It offers up to seven
rails (five on the official deployment, which dropped Buy Me a Coffee on 2026-12-14 and added
PayPal on 2026-12-15):

- **PayID/Osko** (Australian banks): tap to copy the PayID. The screen also shows the account
  name your bank will display, so you can check it before you confirm.
- **GitHub Sponsors**: choose a _one-time_ tier — the Sponsors flow defaults to monthly. The
  **Sponsor** button on this repo is the same account, wired by `.github/FUNDING.yml`.
- **Bitcoin Lightning**: tap to copy the address, open it as a `lightning:` link in your
  wallet app, or scan its QR code from another device.
- **Ko-fi**, **PayPal** and **Buy Me a Coffee**: buttons that open those pages in a new tab.

On your own deployment the addresses are yours. None are in the code: set `DEPLOYER_PAYID`
and `DEPLOYER_PAYID_NAME`, `DEPLOYER_SPONSORS_URL`, `DEPLOYER_LIGHTNING_ADDRESS`,
`DEPLOYER_KOFI_URL`, `DEPLOYER_BMC_URL`, `DEPLOYER_PAYPAL_URL` (and, if you like, the older
single-link
`DEPLOYER_DONATE_URL`) in the server's `.env`, and gifts go to whoever runs the server. Leave
them all unset and neither the ♥ nor the screen appears. See
[DEPLOYMENT.md](DEPLOYMENT.md#optional-the-support-screen).

### Why the card rails are optional

There is no card checkout inside the game. The first three rails are chargeback-free: a
PayID transfer is a push from the payer's own bank; on GitHub Sponsors GitHub is the
merchant of record, so a dispute is not debited from the recipient's account; a Lightning
payment is final. Ko-fi, Buy Me a Coffee and PayPal take cards, and there a single disputed
$1 gift can cost the recipient $15–30 in dispute fees. The official deployment links Ko-fi
anyway, at its owner's choice (2026-10-17), with a minimum gift above the A$25 a dispute costs
in Australia (2026-12-15). Since 2026-12-15 it also links a PayPal payment link at a fixed
US$20, PayPal's only way to set a floor (its chargeback fee in Australia is A$15). It linked
Buy Me a Coffee too until 2026-12-14: there a gift starts at US$1 and no setting raises that
floor. On your own deployment, leave `DEPLOYER_KOFI_URL`, `DEPLOYER_BMC_URL` and
`DEPLOYER_PAYPAL_URL` unset to offer only the first three.

## Adding a language

See [LANGUAGES.md](LANGUAGES.md).

## Moderation and privacy posture

See [MODERATION.md](MODERATION.md). In short: there is no free-text input anywhere in this
game, so there is nothing to filter — every player choice is a validated pick from a curated
pool. No accounts, no third-party analytics or tracking, no third-party requests from the
client (fonts are self-hosted); room state is in-memory and dies with the room. The website
keeps only anonymous daily visit counts — no IP address, no cookie, none in the Android app or
when the browser sends Do Not Track or Global Privacy Control.

The privacy policy players read, in all 23 languages, is
[deploy/origin-root/funny37/privacy.html](deploy/origin-root/funny37/privacy.html), served by
Caddy at `https://<FM_HOST>/privacy`. Change it in the same commit as any change to what the
game collects, keeps or sends.

## License

[AGPL-3.0-only](LICENSE).
