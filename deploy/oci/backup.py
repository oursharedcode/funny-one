# Funny Family «Чепуха 37» — the server disk's backups (Step 136, B-29 #17).
#
# Oracle's Always Free tier allows five volume backups in all (boot and block
# volumes together, the home region); a sixth is refused, never billed. The
# schedule `funny-daily` takes an incremental backup of funny-vm's boot volume
# every day at 03:00 Sydney time and keeps each for three days, so at most four
# exist at once and one slot stays free for a manual backup or the drill.
# What the disk holds that matters: the compose volume `funny_stats_data` (the
# paid codes' receipt log, the visit counts, DB-IP's file), ~/funny/.env and
# its backups, the Caddy certificates and the static sites.
#
#   python deploy/oci/backup.py setup
#       Creates the schedule and assigns it to the boot volume. Idempotent.
#   python deploy/oci/backup.py status
#       The schedule on the disk and every backup: state, kind, made, expires.
#   python deploy/oci/backup.py drill [--fresh]
#       The restore test. Makes a disk from the newest backup (with --fresh, a
#       manual backup taken first and deleted after), attaches it read-only to
#       funny-vm for a few minutes, compares its receipt log, visit counts and
#       .env with the live ones over SSH, then unmounts, detaches and deletes
#       it. Prints counts, sizes and same/differs only, never a file's content.
#       The copy carries the same disk labels as the server's own, so the
#       drill ends by checking /boot and /boot/efi are still mounted from the
#       server's disk and remounts them if not. Do not reboot funny-vm mid-drill.
#
# Rebuilding a lost server from a backup: DEPLOYMENT.md, section 2e.
# Prereqs as network.py: `pip install oci`, an API key in ~/.oci/config, the
# ids in ~/.oci/funny-infra.json (vm.py), SSH as ubuntu with ~/.ssh/id_ed25519
# from the address network.py allows.
import json, os, subprocess, sys, time
from datetime import datetime, timezone
import oci

POLICY = "funny-daily"
KEEP_DAYS = 3
HOUR = 3                                   # Sydney time (the region's own clock)
FREE_BACKUPS = 5
DRILL_DISK = "funny-drill-disk"
VOLUME = "/var/lib/docker/volumes/funny_stats_data/_data"

cfg = oci.config.from_file()
state = json.load(open(os.path.expanduser("~/.oci/funny-infra.json")))
comp = state["compartment"]
host = f'{state["ssh_user"]}@{state["public_ip"]}'
compute = oci.core.ComputeClient(cfg)
blocks = oci.core.BlockstorageClient(cfg)
inst = compute.get_instance(state["instance"]).data
boot_id = compute.list_boot_volume_attachments(
    inst.availability_domain, comp, instance_id=inst.id).data[0].boot_volume_id


def wait(client, getter, ocid, *states, minutes=30):
    """Polls until the resource reaches one of `states` (a 404 counts as
    TERMINATED); the SDK's waiter takes several states only as a tuple."""
    return oci.wait_until(client, getter(ocid), "lifecycle_state", tuple(states),
                          max_wait_seconds=minutes * 60, max_interval_seconds=20,
                          succeed_on_not_found="TERMINATED" in states)


def ssh(script, *args, check=True):
    """Runs a bash script on funny-vm (fed on stdin, so no quoting through
    the local shell) and returns its output. Bytes, not text: on Windows a
    text pipe turns each \\n into \\r\\n, which bash then reads as part of the
    command. With check, a non-zero exit stops the script."""
    r = subprocess.run(["ssh", "-o", "BatchMode=yes", "-o", "ConnectTimeout=15", host,
                        "bash -s -- " + " ".join(args)],
                       input=script.encode("utf-8"), capture_output=True)
    out = r.stdout.decode("utf-8", "replace")
    if r.returncode != 0:
        msg = f"ssh failed ({r.returncode}): {r.stderr.decode('utf-8', 'replace').strip()}"
        if check:
            sys.exit(out + msg)
        return out + msg + "\n"
    return out


def live_backups():
    return [b for b in oci.pagination.list_call_get_all_results(
                blocks.list_boot_volume_backups, comp, boot_volume_id=boot_id).data
            if b.lifecycle_state not in ("TERMINATED", "TERMINATING")]


def all_free_backups():
    """Every backup in the region that counts against the five."""
    boot = blocks.list_boot_volume_backups(comp).data
    vol = blocks.list_volume_backups(comp).data
    return [b for b in boot + vol if b.lifecycle_state not in ("TERMINATED", "TERMINATING")]


def find_policy():
    for p in oci.pagination.list_call_get_all_results(
            blocks.list_volume_backup_policies, compartment_id=comp).data:
        if p.display_name == POLICY:
            return p
    return None


def setup():
    schedule = oci.core.models.VolumeBackupSchedule(
        backup_type="INCREMENTAL", period="ONE_DAY", offset_type="STRUCTURED",
        hour_of_day=HOUR, time_zone="REGIONAL_DATA_CENTER_TIME",
        retention_seconds=KEEP_DAYS * 86400)
    policy = find_policy()
    if policy is None:
        policy = blocks.create_volume_backup_policy(
            oci.core.models.CreateVolumeBackupPolicyDetails(
                compartment_id=comp, display_name=POLICY, schedules=[schedule])).data
        print("created schedule", POLICY)
    else:
        s = policy.schedules[0] if policy.schedules else None
        if (len(policy.schedules) != 1 or s.period != "ONE_DAY" or s.hour_of_day != HOUR
                or s.retention_seconds != KEEP_DAYS * 86400 or s.backup_type != "INCREMENTAL"):
            policy = blocks.update_volume_backup_policy(
                policy.id, oci.core.models.UpdateVolumeBackupPolicyDetails(
                    schedules=[schedule])).data
            print("updated schedule", POLICY)
        else:
            print("schedule", POLICY, "already as wanted")
    for a in blocks.get_volume_backup_policy_asset_assignment(boot_id).data:
        if a.policy_id == policy.id:
            print("already assigned to funny-vm's boot volume")
            return
        blocks.delete_volume_backup_policy_assignment(a.id)
        print("removed another schedule from the boot volume")
    blocks.create_volume_backup_policy_assignment(
        oci.core.models.CreateVolumeBackupPolicyAssignmentDetails(
            asset_id=boot_id, policy_id=policy.id))
    print("assigned", POLICY, "to funny-vm's boot volume")


def status():
    assigned = blocks.get_volume_backup_policy_asset_assignment(boot_id).data
    names = [blocks.get_volume_backup_policy(a.policy_id).data for a in assigned]
    for p in names:
        for s in p.schedules:
            print(f"schedule {p.display_name}: {s.backup_type.lower()} every {s.period},"
                  f" {s.hour_of_day:02d}:00 {s.time_zone}, kept {s.retention_seconds // 86400} days")
    if not names:
        print("no schedule on funny-vm's boot volume")
    for b in sorted(live_backups(), key=lambda b: b.time_created):
        exp = b.expiration_time.strftime("%Y-%m-%d %H:%MZ") if b.expiration_time else "never"
        size = f"{b.unique_size_in_gbs} GB unique" if b.unique_size_in_gbs is not None else ""
        print(f"  {b.display_name}: {b.lifecycle_state} {b.source_type.lower()} {b.type.lower()},"
              f" made {b.time_created.strftime('%Y-%m-%d %H:%MZ')}, expires {exp} {size}")
    print(f"backups in the region: {len(all_free_backups())} of {FREE_BACKUPS}")


READ = r"""
set -eu
part=/dev/$1
m=/mnt/funny-drill
sudo mkdir -p "$m"
trap 'sudo umount "$m" 2>/dev/null; sudo rmdir "$m"' EXIT
# noload: the copy is read-only, so its journal is not replayed
sudo mount -o ro,noload "$part" "$m"
r="$m{VOLUME}"
l="{VOLUME}"
echo "mounted $(findmnt -n -o SOURCE,FSTYPE "$m")"
for f in receipts.jsonl stats.json; do
  echo "$f: restored $(sudo stat -c '%s bytes, changed %y' "$r/$f" | cut -c1-40)"
  echo "$f: live     $(sudo stat -c '%s bytes, changed %y' "$l/$f" | cut -c1-40)"
done
n=$(sudo stat -c %s "$r/receipts.jsonl")
echo "receipts.jsonl lines: restored $(sudo cat "$r/receipts.jsonl" | wc -l), live $(sudo cat "$l/receipts.jsonl" | wc -l)"
if sudo cmp -s -n "$n" "$r/receipts.jsonl" "$l/receipts.jsonl"; then
  echo "receipts.jsonl: the restored log is the live log's first $n bytes"
else
  echo "receipts.jsonl: DIFFERS from the live log's start"
fi
sudo python3 - "$r" "$l" <<'PY'
import collections, json, sys
for label, d in zip(("restored", "live    "), sys.argv[1:]):
    s = json.load(open(d + "/stats.json"))
    days = sorted(s.get("days", {}))
    total = sum(sum(v.values()) for v in s.get("days", {}).values())
    kinds = collections.Counter()
    for line in open(d + "/receipts.jsonl", encoding="utf-8"):
        try:
            kinds[json.loads(line).get("type", "?")] += 1
        except ValueError:
            kinds["unreadable"] += 1
    print(f"stats.json {label}: {len(days)} days ({days[0] if days else '-'} to"
          f" {days[-1] if days else '-'}), {total} counts; receipts by kind {dict(sorted(kinds.items()))}")
PY
if sudo cmp -s "$r/stats.json" "$l/stats.json"; then echo "stats.json: same as live"; else echo "stats.json: differs from live (visits since the backup)"; fi
if sudo cmp -s "$m/home/ubuntu/funny/.env" /home/ubuntu/funny/.env; then echo ".env: present, same as live"; else echo ".env: MISSING or differs"; fi
for f in docker-compose.yml deploy/caddy/Caddyfile; do
  if sudo test -f "$m/home/ubuntu/funny/$f"; then echo "$f: present"; else echo "$f: MISSING"; fi
done
echo "env backups: $(sudo sh -c "ls $m/home/ubuntu/funny/.env.bak-* 2>/dev/null | wc -l")"
""".replace("{VOLUME}", VOLUME)

AFTER = r"""
set -u
for p in /boot /boot/efi; do
  src=$(findmnt -n -o SOURCE "$p" || true)
  if [ -z "$src" ]; then sudo mount "$p" && src="$(findmnt -n -o SOURCE "$p") (remounted)"; fi
  echo "$p: $src"
done
echo "disks: $(lsblk -dn -o NAME,SIZE | tr '\n' ' ')"
"""

DISKS = "lsblk -dn -o NAME,TYPE | awk '$2==\"disk\"{print $1}'\n"


def drill(fresh):
    made = None
    disk = att = None
    try:
        if fresh:
            if len(all_free_backups()) >= FREE_BACKUPS:
                sys.exit("all five free backups are in use; no slot for a fresh one")
            name = "funny-drill-" + datetime.now(timezone.utc).strftime("%Y%m%d-%H%M")
            made = blocks.create_boot_volume_backup(oci.core.models.CreateBootVolumeBackupDetails(
                boot_volume_id=boot_id, display_name=name, type="INCREMENTAL")).data
            t = time.time()
            print("manual backup", name, "requested; waiting")
            made = wait(blocks, blocks.get_boot_volume_backup, made.id, "AVAILABLE", "FAULTY",
                        minutes=120).data
            print(f"  {made.lifecycle_state} after {int(time.time() - t)} s")
            if made.lifecycle_state != "AVAILABLE":
                sys.exit("the backup failed")
        ready = [b for b in live_backups() if b.lifecycle_state == "AVAILABLE"]
        if not ready:
            sys.exit("no backup to restore")
        src = max(ready, key=lambda b: b.time_created)
        print("restoring", src.display_name, "made", src.time_created.strftime("%Y-%m-%d %H:%MZ"))
        t = time.time()
        disk = blocks.create_boot_volume(oci.core.models.CreateBootVolumeDetails(
            availability_domain=inst.availability_domain, compartment_id=comp,
            display_name=DRILL_DISK,
            source_details=oci.core.models.BootVolumeSourceFromBootVolumeBackupDetails(
                id=src.id))).data
        disk = wait(blocks, blocks.get_boot_volume, disk.id, "AVAILABLE", "FAULTY").data
        print(f"  disk {disk.lifecycle_state}, {disk.size_in_gbs} GB, after {int(time.time() - t)} s")
        if disk.lifecycle_state != "AVAILABLE":
            sys.exit("the disk failed")
        before = set(ssh(DISKS).split())
        att = compute.attach_volume(oci.core.models.AttachParavirtualizedVolumeDetails(
            instance_id=inst.id, volume_id=disk.id, is_read_only=True,
            display_name="funny-drill")).data
        att = wait(compute, compute.get_volume_attachment, att.id, "ATTACHED", minutes=10).data
        new = []
        for _ in range(24):
            new = sorted(set(ssh(DISKS).split()) - before)
            if new:
                break
            time.sleep(5)
        if len(new) != 1:
            sys.exit(f"cannot tell the attached disk ({new})")
        print("  attached read-only as /dev/" + new[0])
        print(ssh(READ, new[0] + "1"), end="")
    finally:
        # Oracle's side first, so a failed SSH check cannot leave a disk or a
        # backup behind; the mount check last.
        if att is not None:
            compute.detach_volume(att.id)
            wait(compute, compute.get_volume_attachment, att.id, "DETACHED", minutes=10)
            print("detached")
        if disk is not None:
            blocks.delete_boot_volume(disk.id)
            wait(blocks, blocks.get_boot_volume, disk.id, "TERMINATED")
            print("deleted", DRILL_DISK)
        if made is not None:
            blocks.delete_boot_volume_backup(made.id)
            wait(blocks, blocks.get_boot_volume_backup, made.id, "TERMINATED")
            print("deleted", made.display_name)
        if att is not None:
            print(ssh(AFTER, check=False), end="")


cmd = sys.argv[1] if len(sys.argv) > 1 else ""
if cmd == "setup":
    setup()
elif cmd == "status":
    status()
elif cmd == "drill":
    drill("--fresh" in sys.argv[2:])
else:
    sys.exit("usage: python deploy/oci/backup.py setup | status | drill [--fresh]")
