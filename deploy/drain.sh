#!/usr/bin/env bash
# Funny Family «Чепуха 37» — drain the game's server before a deploy (B-27 (a),
# owner decisions D2–D3 of 2026-12-09 and D8–D9 of 2026-12-10).
#
#   deploy/drain.sh wait   ubuntu@152.69.166.212 [remote-dir]
#   deploy/drain.sh cancel ubuntu@152.69.166.212 [remote-dir]
#   deploy/drain.sh status ubuntu@152.69.166.212 [remote-dir]
#
# The server's drain route (apps/funny-multi-server/src/drain.ts) answers only
# its own machine, so each call runs inside the game's container: over SSH,
# by `docker compose exec`. DRAIN_EXEC replaces that with a command of your
# own that runs the call's script from its standard input where the server
# can be reached as 127.0.0.1 — `docker exec -i <container> node -` for a
# container on this machine, `node -` for a server run here; the host is then
# named only in the messages. What each command does:
#   wait    switches the drain on — no new rooms, no game's start — then asks
#           every DRAIN_POLL_S seconds (30) how many rooms are live and returns
#           once none is. After DRAIN_LIMIT_S (1800, D3's 30 minutes) it
#           switches the drain off and fails, and so it does on an interrupt;
#           deploy/ship.sh runs it before replacing the container;
#   cancel  switches the drain off: new rooms and games again;
#   status  prints the number of live rooms.
# A server older than B-27 has no drain: `wait` fails and says so, and the
# deploy needs ship.sh's --force after the log check of Step 94.
set -euo pipefail

USAGE="usage: deploy/drain.sh wait|cancel|status user@host [remote-dir]"
CMD="${1:?$USAGE}"
HOST="${2:?$USAGE}"
REMOTE_DIR="${3:-funny}"
LIMIT="${DRAIN_LIMIT_S:-1800}"
POLL="${DRAIN_POLL_S:-30}"
# Git Bash rewrites arguments that look like POSIX paths; see deploy/ship.sh.
export MSYS_NO_PATHCONV=1

# One call to the route, by node inside the container (the image has no curl):
# prints the number of live rooms, or fails when the server cannot be reached
# or has no drain — its catch-all then answers with the game's index.html.
call() { # GET | POST | DELETE
  local js="const b=(process.env.BASE_PATH||'/').replace(/^\/?/,'/').replace(/\/?$/,'/');
fetch('http://127.0.0.1:'+(process.env.PORT||3000)+b+'internal/drain',{method:'$1'})
  .then((r)=>r.json())
  .then((s)=>{if(typeof s.live!=='number')process.exit(2);console.log(s.live)})
  .catch(()=>process.exit(3));"
  if [ -n "${DRAIN_EXEC:-}" ]; then
    # Split into words on purpose: a command and its arguments.
    # shellcheck disable=SC2086
    printf '%s' "$js" | $DRAIN_EXEC | tr -d '\r'
  else
    printf '%s' "$js" | ssh "$HOST" "cd '$REMOTE_DIR' && docker compose exec -T funny-multi node -" | tr -d '\r'
  fi
}

off() { call DELETE >/dev/null 2>&1 || true; }

case "$CMD" in
  status)
    call GET
    ;;
  cancel)
    call DELETE >/dev/null
    echo "    drain off: new rooms and games allowed again"
    ;;
  wait)
    live="$(call POST)" || {
      echo "    the running server has no drain (older than B-27) or does not answer:" >&2
      echo "    read its log for a quiet moment, then deploy with --force" >&2
      exit 1
    }
    trap 'off; echo "    interrupted: drain off, nothing deployed" >&2; exit 130' INT TERM
    echo "    drain on: no new rooms or games; live rooms: $live"
    waited=0
    while [ "$live" != 0 ]; do
      if [ "$waited" -ge "$LIMIT" ]; then
        off
        echo "    still $live live room(s) after $((LIMIT / 60)) min: drain off, nothing deployed — try later" >&2
        exit 1
      fi
      sleep "$POLL"
      waited=$((waited + POLL))
      live="$(call GET)" || {
        off
        echo "    the server stopped answering: drain off, nothing deployed" >&2
        exit 1
      }
      echo "    $(date +%H:%M:%S) live rooms: $live"
    done
    echo "    no live room: the drain stays on until the container is replaced"
    ;;
  *)
    echo "$USAGE" >&2
    exit 2
    ;;
esac
