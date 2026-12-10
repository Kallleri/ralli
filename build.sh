cd "$(dirname "$0")"
SRC="src/stages.js src/track.js src/cars.js src/physics.js src/world.js src/car.js src/voice.js src/audio.js src/peerroom.js src/game.js"
# Clauden artifact (room-ominaisuus)
{ cat src/page.html; echo '<script>'; echo '(function(){"use strict";'; cat $SRC; echo '})();'; echo '</script>'; } > ralli.html
# Itsenäinen versio GitHub Pagesiin (PeerJS mukana)
mkdir -p dist
{ cat src/page.html; echo '<script>'; cat vendor/peerjs.min.js | sed 's#//\# sourceMappingURL=.*##'; echo '</script>'; echo '<script>'; echo '(function(){"use strict";'; cat $SRC; echo '})();'; echo '</script>'; } > dist/index.html
