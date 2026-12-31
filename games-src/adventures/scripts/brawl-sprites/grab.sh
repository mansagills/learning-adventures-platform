#!/bin/bash
# grab.sh MARKER DEST f00 f10 ...
# Copies the PNG screenshots newer than MARKER (oldest first) to DEST/f00.png, DEST/f10.png, ...
# Screenshots are looked for in $SHOTS (default /tmp/claude-tool-results).
mark=$1; dest=$2; shift 2
shots=${SHOTS:-/tmp/claude-tool-results}
mkdir -p "$dest"
mapfile -t files < <(find "$shots" -name '*.png' -newer "$mark" -printf '%T@ %p\n' | sort -n | cut -d' ' -f2-)
if [ ${#files[@]} -ne $# ]; then echo "count mismatch: ${#files[@]} files, $# names"; printf '%s\n' "${files[@]}"; exit 1; fi
i=0; for n in "$@"; do cp "${files[$i]}" "$dest/$n.png"; i=$((i+1)); done
ls "$dest"
