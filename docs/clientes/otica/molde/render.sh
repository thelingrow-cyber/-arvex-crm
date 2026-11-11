C=../crus
VIDS="IMG_3801.mov IMG_3664.mp4 fee33fd7-76d0-4c0d-96ae-4c83d5c31b3d.mp4 IMG_3800.mp4 4379395e-ef4e-43e6-99ba-61e23a4f3d5a.mp4 b5163d5c-5278-4537-8931-dd5789443e85.mp4"
for v in "$@"; do
 mkdir -p "v$v"
 B=$(python -c "import json;print(','.join(map(str,json.load(open('caixas.json'))['$v'])))")
 B=${B//[^0-9,]/}
 IFS=, read x0 y0 x1 y1 <<< "$B"
 w=$((x1-x0)); h=$((y1-y0)); i=0
 for f in $VIDS; do
  i=$((i+1)); tm=""
  [ $i = 1 ] && tm="zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,"
  ffmpeg -loglevel error -y -i $C/$f -i camada-v$v.png -filter_complex "[0:v]${tm}scale=$w:$h:force_original_aspect_ratio=increase,crop=$w:$h,setsar=1,fps=30[v];color=black:s=1080x1920:r=30[bg];[bg][v]overlay=$x0:$y0:shortest=1[b];[b][1:v]overlay=0:0,format=yuv420p[o]" -map "[o]" -an -c:v libx264 -crf 19 -preset veryfast -movflags +faststart "v$v/refletto-black-v$v-$(printf %02d $i).mp4"
 done
done
