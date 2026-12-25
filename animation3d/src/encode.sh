#!/bin/sh
# picture from frames/, narration from voiceover.mp3 (offset 0): measured gain to -16 LUFS, peak-limited, padded to 28.6 s
set -e
cd "$(dirname "$0")/.."
N="I=-16:TP=-1.5:LRA=11"
M=$(ffmpeg -hide_banner -i voiceover.mp3 -af "loudnorm=$N:print_format=json" -f null - 2>&1)
v(){ printf '%s' "$M" | sed -n "s/.*\"$1\" : \"\([^\"]*\)\".*/\1/p"; }
G=$(awk "BEGIN{print -16-($(v input_i))}")
ffmpeg -loglevel error -y -framerate 30 -i frames/f%04d.jpg -i voiceover.mp3 -map 0:v -map 1:a \
 -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -vf "scale=out_color_matrix=bt709:out_range=tv" -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
 -af "volume=${G}dB,aresample=192000,alimiter=limit=0.8:attack=2:release=60:level=disabled:latency=1,aresample=48000,apad" -c:a aac -b:a 192k -ar 48000 -ac 2 -t 28.6 -movflags +faststart tuvalu-3d.mp4
