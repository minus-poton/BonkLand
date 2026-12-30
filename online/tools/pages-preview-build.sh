#!/bin/sh
# Called only on qa/online-render-cis by the Cloudflare Pages build command.
# Existing dist creation and PvE assets remain managed by the original build.
set -eu
test -f online-play.html
test -d dist
mkdir -p dist/online
cp online-play.html dist/
cp -R online/client online/shared dist/online/
# No server runtime, QA evidence, config or secrets are copied to the public static site.
