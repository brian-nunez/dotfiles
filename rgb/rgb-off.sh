#!/usr/bin/env bash
# Turn RGB off and keep it off at every login.
set -euo pipefail

if [ -z "${INVOCATION_ID:-}" ]; then
  systemctl --user enable rgb-off.service 2>/dev/null || true
fi

args=()
while IFS= read -r line; do
  if [[ "$line" =~ ^([0-9]+):[[:space:]]+(.+)$ ]]; then
    id="${BASH_REMATCH[1]}"
    name="${BASH_REMATCH[2]}"
    if [[ "$name" == *MSI* ]]; then
      args+=(-d "$id" -m direct -c 000000)
    else
      args+=(-d "$id" -m off)
    fi
  fi
done < <(openrgb --noautoconnect --list-devices 2>/dev/null)

if [ "${#args[@]}" -gt 0 ]; then
  openrgb --noautoconnect "${args[@]}"
fi
