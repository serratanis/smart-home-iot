#!/bin/bash
set -e
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then echo "Node.js 22.13+ veya 24 LTS gerekli. https://nodejs.org/"; exit 1; fi
node --input-type=module -e "import {DatabaseSync} from 'node:sqlite'; new DatabaseSync(':memory:').close()" >/dev/null 2>&1 || { echo "Node.js 22.13+ veya 24 LTS gerekli."; exit 1; }
echo "Orijinal React arayüzü hazırlanıyor..."
if [ ! -x frontend/node_modules/.bin/vite ]; then
  echo "Frontend paketleri eksik; ilk çalıştırmada yükleniyor."
  (cd frontend && npm ci --no-audit --no-fund)
fi
(cd frontend && npm run build)
echo "Uygulama başlatılıyor. Terminal açık kalsın; durdurmak için Ctrl+C."
if command -v open >/dev/null; then (sleep 2; open "http://localhost:${PORT:-4000}") & fi
exec node backend/model-server.mjs
