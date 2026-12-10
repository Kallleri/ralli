# KR78 Ralli

Selaimessa toimiva ralli­peli puhelimelle ja tietokoneelle: 36 erikoiskoetta kuudessa rallissa, yhdeksän plus yksi avattava auto, vauriot, kaksinpeli.

## Julkaisu GitHub Pagesiin
1. Luo repo (julkinen, jos käytät ilmaista Pagesia) ja lisää tämän kansion tiedostot sen juureen.
2. Repon Settings → Pages → Source: *Deploy from a branch*, branch `main`, kansio `/ (root)`.
3. Peli aukeaa osoitteessa `https://<tunnus>.github.io/<repo>/`.

`index.html` on valmis, yksittäinen tiedosto (PeerJS mukana). Se lataa three.js-kirjaston cdnjs:stä.

## Kaksinpeli
Molemmat pelaajat avaavat saman sivun, valitsevat **Kaksinpeli** ja kirjoittavat saman neljän merkin huonekoodin (tai painavat *Luo koodi* ja kertovat koodin kaverille). Pelaajien välillä on suora WebRTC-yhteys. Yhteyden muodostus käyttää PeerJS:n ilmaista julkista palvelinta (`0.peerjs.com`) ja Googlen STUN-palvelinta. Ne eivät ole takuulla saatavilla, ja joissain verkoissa (tiukat yritys- tai operaattoriverkot) suora yhteys voi vaatia TURN-palvelimen.

Oman PeerJS-palvelimen voi ottaa käyttöön lisäämällä ennen peliskriptiä: `<script>window.KSR_PEER={host:'palvelin.example',port:443,path:'/ksr',secure:true}</script>`.

## Rakentaminen lähteistä
`bash build.sh` tuottaa `ralli.html` (Clauden artefaktiversio) ja `dist/index.html` (tämä itsenäinen versio).

## Tarkistettavaa ennen julkista jakelua
- Kartanlukijan ääniklipit on tuotettu Piper-puhesynteesillä (suomen ääni `fi_FI harri`). Tarkista äänimallin lisenssi ennen julkaisua.
- Autojen nimet on johdettu oikeiden autojen nimistä (esim. Kuupperi S, Saappi, Possu 911 SC). Logoja tai tarkkoja muotoja ei käytetä, mutta arvioi nimien käyttö itse, jos julkaiset laajasti.
- three.js: MIT, PeerJS: MIT.
