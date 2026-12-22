#!/bin/sh
cd "$(dirname "$0")/.." && ffmpeg -loglevel error -y -framerate 30 -i frames/f%04d.jpg -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -vf "scale=out_color_matrix=bt709:out_range=tv" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart tuvalu-3d.mp4
