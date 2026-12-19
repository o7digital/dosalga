#!/bin/bash
# Print a snapshot for inspection. The storefront serves /sitemap.xml dynamically.
set -eu
base="${1:-http://localhost:3000}"
curl --fail --silent --show-error "${base%/}/sitemap.xml"
