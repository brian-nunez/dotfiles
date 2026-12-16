#!/usr/bin/env bash
# Turn RGB back on (original rainbow modes) and stop turning it off at login.
set -euo pipefail

systemctl --user disable rgb-off.service 2>/dev/null || true

args=()
while IFS= read -r line; do
  if [[ "$line" =~ ^([0-9]+):[[:space:]]+(.+)$ ]]; then
    id="${BASH_REMATCH[1]}"
    name="${BASH_REMATCH[2]}"
    if [[ "$name" == *MSI* ]]; then
      args+=(-d "$id" -z 1 -sz 60 -z 2 -sz 60 -m "rainbow wave")
    elif [[ "$name" == *"ENE DRAM"* ]]; then
      args+=(-d "$id" -m rainbow)
    else
      args+=(-d "$id" -m custom)
    fi
  fi
done < <(openrgb --noautoconnect --list-devices 2>/dev/null)

if [ "${#args[@]}" -gt 0 ]; then
  openrgb --noautoconnect "${args[@]}"
fi
