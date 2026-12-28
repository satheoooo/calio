#!/usr/bin/env bash
source "$(dirname "$0")/common.sh"
glib-compile-schemas --strict extension/schemas
GSETTINGS_BACKEND=memory GSETTINGS_SCHEMA_DIR="$root/extension/schemas" gjs -m tests/unit/model.js
