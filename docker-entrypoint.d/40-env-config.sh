#!/bin/sh
set -eu

escape_js_string() {
  printf '%s' "$1" | sed 's/\\/\\\\/g; s/"/\\"/g'
}

api_base_url="$(escape_js_string "${API_BASE_URL:-http://localhost:8080}")"
ranking_api_base_url="$(escape_js_string "${CAR_RANKING_API_BASE_URL:-http://127.0.0.1:8000}")"

cat > /usr/share/nginx/html/env-config.js <<EOF_INNER
window.__APP_CONFIG__ = {
  apiBaseUrl: "${api_base_url}",
  carRankingApiBaseUrl: "${ranking_api_base_url}"
};
EOF_INNER
