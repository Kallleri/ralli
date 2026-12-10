// ---- Autot: nimet johdettu esikuvien nimistä; mallit ovat omia, eivät tarkkoja kopioita
// drive: vetotapa, a/b: painopisteen etäisyys etu/taka-akselista, k2: kääntöhitaus
const CARS=[
 {id:'revontuli', name:'Jaris GR', era:'2020-luku', drive:'awd', power:262, grip:1.03, a:1.24, b:1.26, k2:1.65, mass:1.0, turn:1.0, sound:1, desc:'Nykyaikainen neliveto. Tasapainoinen ja helppo.',
  shape:'hatch', paint:['#1553c7','#f2f4f7'], rim:'#d9dde2'},
 {id:'naali', name:'Kuupperi S', era:'1960-luku', drive:'fwd', power:168, grip:1.1, a:.98, b:1.05, k2:1.2, mass:.72, turn:1.14, sound:1.25, desc:'Pieni ja kevyt etuveto. Kääntyy kuin ajatus, mutta teho loppuu suorilla.',
  shape:'pikku', paint:['#b3201b','#f4f1e8'], rim:'#c9ccd0'},
 {id:'haukka', name:'Eskortti RS 2000', era:'1970-luku', drive:'rwd', power:215, grip:1.0, a:1.2, b:1.28, k2:1.6, mass:.95, turn:1.04, sound:.95, desc:'Takaveto. Perä irtoaa kaasulla.',
  shape:'escort', paint:['#f1f1ec','#c42b22'], rim:'#2b2d31'},
 {id:'hirvas', name:'Saappi', era:'1960-luku', drive:'fwd', power:160, grip:1.13, a:1.06, b:1.3, k2:1.55, mass:1.05, turn:1.08, sound:1.4, desc:'Sitkeä etuvetoinen veteraani. Loistava lumella ja kestää tönimistä.',
  shape:'sedan60', paint:['#2a5da8','#f4efe0'], rim:'#c9ccd0', snow:1.12, unlock:'Palkintopallisija Ruotsin rallissa'},
 {id:'ahma', name:'Kvattro Turbo', era:'1980-luku', drive:'awd', power:300, grip:1.05, a:1.2, b:1.25, k2:1.6, mass:1.03, turn:1.02, sound:.9, turbo:true, desc:'Kulmikas turboneliveto. Kova veto pienellä viiveellä.',
  shape:'box80', paint:['#ecedea','#1d3f8f'], rim:'#c4a24a', unlock:'Palkintopallisija Monte Carlossa'},
 {id:'karppa', name:'Pösö 205 T16', era:'1980-luku', drive:'awd', power:350, grip:1.0, a:1.28, b:1.02, k2:1.25, mass:.88, turn:1.1, sound:1.1, turbo:true, desc:'Keskimoottorinen B-ryhmän hirviö. Hurja teho ja hermostunut perä.',
  shape:'p205', paint:['#ffffff','#f2b705'], rim:'#f0f0f0', unlock:'Palkintopallisija Suomen rallissa'},
 {id:'kotka', name:'Possu 911 SC', era:'1970-luku', drive:'rwd', power:272, grip:1.07, a:1.34, b:1.0, k2:1.5, mass:.97, turn:1.03, sound:.82, desc:'Urheilukupee, paino takana. Hyvä veto ulos mutkista, perä heiluu.',
  shape:'porsche', paint:['#e2650f','#16181c'], rim:'#1c1e22', unlock:'Palkintopallisija Kreikan rallissa'},
 {id:'sarvi', name:'Mersu 280 E', era:'1970-luku', drive:'rwd', power:235, grip:1.04, a:1.3, b:1.4, k2:1.9, mass:1.35, turn:.98, sound:.75, desc:'Raskas safarisedan. Vakaa, ja törmäyksissä toinen väistää.',
  shape:'sedan70', paint:['#d8c38f','#6d1f1a'], rim:'#e8e6df', unlock:'Palkintopallisija Safarissa'},
 {id:'susi', name:'Subi Impressa 555', era:'1990-luku', drive:'awd', power:292, grip:1.1, a:1.22, b:1.3, k2:1.65, mass:1.04, turn:1.05, sound:1.05, turbo:true, desc:'1990-luvun nelivetosedan. Paras pito.',
  shape:'sedan90', paint:['#1a2a6c','#ffd21f'], rim:'#d8b13c', unlock:'Palkintopallisija Walesissa'},
 {id:'delta', name:'Lansia Delta', era:'1980-luku', drive:'awd', power:292, grip:1.1, a:1.2, b:1.2, k2:1.6, mass:1.0, turn:1.06, sound:1.0, turbo:true, desc:'Ryhmä A -legenda. Nelivetoinen, tasapainoinen ja nopea joka pinnalla.',
  shape:'delta', paint:['#f6f6f4','#1a4a9c'], rim:'#d6d6d6', unlock:'Palkintopallisija kaikissa kuudessa rallissa'}
];
const carById=(id)=>CARS.find(c=>c.id===id)||CARS[0];
