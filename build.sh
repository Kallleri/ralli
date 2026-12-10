cd "$(dirname "$0")"
SRC="src/stages.js src/track.js src/cars.js src/physics.js src/world.js src/car.js src/voice.js src/audio.js src/peerroom.js src/game.js"
# Clauden artifact (room-ominaisuus)
{ cat src/page.html; echo '<script>'; echo '(function(){"use strict";'; cat $SRC; echo '})();'; echo '</script>'; } > ralli.html
# Itsenäinen, offline-kykyinen versio (PeerJS ja three.js upotettu)
rm -rf dist; mkdir -p dist; cp pwa/* dist/
{ echo '<!doctype html><html lang="fi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
  echo '<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="apple-touch-icon.png"><meta name="theme-color" content="#0e1512"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">'
  echo '<style>:root{color-scheme:light}body{margin:0}[hidden]{display:none!important}</style>'
  grep -v 'cdnjs.cloudflare.com/ajax/libs/three.js' src/page.html
  echo '<script>'; cat vendor/three.min.js | sed 's#//\# sourceMappingURL=.*##'; echo '</script>'
  echo '<script>'; cat vendor/peerjs.min.js | sed 's#//\# sourceMappingURL=.*##'; echo '</script>'
  echo '<script>'; echo '(function(){"use strict";'; cat $SRC; echo '})();'; echo '</script>'
  echo '<script>if("serviceWorker" in navigator&&location.protocol.startsWith("http")) addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));</script>'; } > dist/index.html
