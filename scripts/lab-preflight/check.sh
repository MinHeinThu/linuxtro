#!/usr/bin/env bash
# Rocky Linux / Linux VM Preflight Capability Check (Read-Only, R5 / §7.3)
# Outputs JSON compatible with ProgressStore PreflightSnapshotSchema.

set -u

has_cmd() {
  command -v "$1" >/dev/null 2>&1
}

DISTRO="Unknown Linux"
if [ -r /etc/os-release ]; then
  # shellcheck disable=SC1091
  . /etc/os-release
  DISTRO="${PRETTY_NAME:-$DISTRO}"
fi
KERNEL="$(uname -r 2>/dev/null || echo unknown)"

CAPS=()
has_cmd losetup && CAPS+=("loop")
if [ "$(id -u)" -eq 0 ] || has_cmd sudo; then
  CAPS+=("root")
fi
has_cmd systemctl && [ -d /run/systemd/system ] && CAPS+=("systemd")
has_cmd ip && CAPS+=("netns")
has_cmd strace && CAPS+=("strace")
has_cmd gcc && CAPS+=("gcc")
has_cmd clang && CAPS+=("clang")
has_cmd lsscsi && CAPS+=("lsscsi")
has_cmd iostat && CAPS+=("sysstat")
has_cmd nc && CAPS+=("nc")
has_cmd docker && CAPS+=("docker")
has_cmd podman && CAPS+=("podman")
has_cmd fusermount && CAPS+=("fuse")
has_cmd ssh && CAPS+=("ssh")
has_cmd Xvfb && CAPS+=("xvfb")
has_cmd xdotool && CAPS+=("xdotool")
has_cmd lpstat && CAPS+=("cups")
has_cmd dbus-monitor && CAPS+=("dbus")
(has_cmd grub2-mkconfig || has_cmd grub-mkconfig) && CAPS+=("grub")
has_cmd tcpdump && CAPS+=("tcpdump")
has_cmd nmap && CAPS+=("nmap")

TIER_A=true
TIER_B=false
if printf '%s\n' "${CAPS[@]}" | grep -qx "loop" && printf '%s\n' "${CAPS[@]}" | grep -qx "root"; then
  TIER_B=true
fi
TIER_C=false

CAPS_JSON="["
for i in "${!CAPS[@]}"; do
  [ "$i" -gt 0 ] && CAPS_JSON+=","
  CAPS_JSON+="\"${CAPS[$i]}\""
done
CAPS_JSON+="]"

NOW_ISO="$(date -u +"%Y-%m-%dT%H:%M:%SZ")"

cat <<EOF
{
  "distro": "${DISTRO} (kernel ${KERNEL})",
  "tiers": {
    "A": ${TIER_A},
    "B": ${TIER_B},
    "C": ${TIER_C}
  },
  "capabilities": ${CAPS_JSON},
  "checkedAt": "${NOW_ISO}"
}
EOF
