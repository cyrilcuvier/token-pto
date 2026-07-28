#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

PATTERN='fetch\(|XMLHttpRequest|WebSocket|localStorage|sessionStorage|document\.cookie|console\.(log|info|debug|warn|error)'

if grep -rnE "$PATTERN" src/*.js; then
  echo "FAIL: forbidden network/storage/logging pattern found in src/*.js" >&2
  exit 1
fi

echo "OK: no forbidden network/storage/logging patterns in src/*.js"
