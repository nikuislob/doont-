#!/usr/bin/env bash
# Starts the branch's Vite/npm dev server on 0.0.0.0:5173.
#
# The runnable app may live at the repo root or one directory deep, so this
# script auto-detects the first npm project that defines a "dev" script. When no
# such project exists (e.g. empty main or a static site) it exits cleanly so the
# terminal does not fail the environment.
set -euo pipefail

has_dev_script() {
  local pkg="$1"
  [ -f "$pkg" ] || return 1
  node -e 'const fs=require("fs");const p=JSON.parse(fs.readFileSync(process.argv[1],"utf8"));process.exit(p.scripts&&p.scripts.dev?0:1)' "$pkg"
}

find_project() {
  if has_dev_script "./package.json"; then
    echo "."
    return 0
  fi
  for entry in */; do
    dir="${entry%/}"
    [ -d "$dir" ] || continue
    case "$dir" in
      node_modules | .git | .cursor) continue ;;
    esac
    if has_dev_script "$dir/package.json"; then
      echo "$dir"
      return 0
    fi
  done
  return 1
}

if ! proj="$(find_project)"; then
  echo "No runnable npm dev project found on this branch; nothing to serve."
  exit 0
fi

echo ">> Starting Vite dev server in '$proj' on http://0.0.0.0:5173"
cd "$proj"
exec npm run dev -- --host 0.0.0.0 --port 5173
