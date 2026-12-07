#!/usr/bin/env sh
# Полный путь от чистого клона до .vsix:
#   1. зависимости всех пакетов workspace
#   2. сборка библиотек (mkon-js -> dist, нужно для бандла расширения)
#   3. упаковка расширения (vsce вызовет vscode:prepublish -> package)
set -eu

pnpm install --frozen-lockfile
pnpm run build:packages
vsce package --no-dependencies

