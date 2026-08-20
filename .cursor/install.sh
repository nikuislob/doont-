#!/usr/bin/env bash
# Idempotent dependency install for the doont- repo.
#
# This repository holds several independent mini-apps that live on different
# branches. Depending on the checked-out branch, an npm project may sit at the
# repo root, one directory deep, or not exist at all (e.g. the empty main branch
# or a static HTML site). This script installs dependencies for whatever npm
# projects are present and is a safe no-op otherwise.
set -euo pipefail

install_project() {
  local dir="$1"
  [ -f "$dir/package.json" ] || return 0
  echo ">> Installing npm dependencies in: $dir"
  (
    cd "$dir"
    if [ -f package-lock.json ]; then
      npm ci
    else
      npm install
    fi
  )
}

# Root-level project (e.g. the meesho-clone branch).
install_project "."

# One-level-deep projects (e.g. multisig-wallet/ on its branch).
for entry in */; do
  dir="${entry%/}"
  [ -d "$dir" ] || continue
  case "$dir" in
    node_modules | .git | .cursor) continue ;;
  esac
  install_project "$dir"
done

echo ">> Install complete."
