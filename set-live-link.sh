#!/bin/sh
# Puts the YouTube link on the page:  sh set-live-link.sh "https://youtube.com/live/..."
# Takes it off again:                 sh set-live-link.sh off
set -eu
cd "$(dirname "$0")"
LINK="${1:-}"
case "$LINK" in
  off) LINK="PASTE THE YOUTUBE LINK HERE" ;;
  https://youtube.com/?*|https://www.youtube.com/?*|https://m.youtube.com/?*|https://youtu.be/?*) ;;
  *) echo 'Use it like this: sh set-live-link.sh "https://youtube.com/live/..."'; exit 1 ;;
esac
printf '%s\n' "$LINK" > public/live-link.txt
exec sh deploy.sh
