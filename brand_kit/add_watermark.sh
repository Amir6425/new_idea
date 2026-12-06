#!/usr/bin/env bash
# Puts the Raze.Dastan watermark on a finished video, exactly like the Remotion <Brand> component:
#   top-left (x=50, y=200 on 1080×1920), keyhole 52 px + «Raze.Dastan», opacity 0.32,
#   first shown at 1 s, visible 5 s (0.5 s fade in / out), then every CYCLE s; a window that would
#   run past UNTIL (end card / poll start) is skipped.
# usage: add_watermark.sh input.mp4 output.mp4 [UNTIL_seconds] [CYCLE_seconds=15]
set -euo pipefail
IN="$1"; OUT="$2"; DIR="$(cd "$(dirname "$0")" && pwd)"
DUR=$(ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "$IN")
UNTIL="${3:-$DUR}"; CYCLE="${4:-15}"
W=$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of default=nw=1:nk=1 "$IN")
K=$(python3 -c "print($W/1080)")                      # scale for non-1080 videos
X=$(python3 -c "print(round(50*$K))"); Y=$(python3 -c "print(round(200*$K))")
A="if(lt(T,1),0,if(gt(1+$CYCLE*floor((T-1)/$CYCLE)+5,$UNTIL),0,clip(min(mod(T-1,$CYCLE)/0.5,(5-mod(T-1,$CYCLE))/0.5),0,1)))"
ffmpeg -v error -y -i "$IN" -loop 1 -framerate 30 -i "$DIR/watermark_hires_x4.png" -filter_complex \
 "[1:v]scale=iw*$K/4:-1:flags=lanczos,format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='alpha(X,Y)*0.32*($A)'[wm];[0:v][wm]overlay=$X-8*$K:$Y-8*$K:shortest=1:format=auto[v]" \
 -map "[v]" -map 0:a? -c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p -c:a copy "$OUT"
echo "done → $OUT"
