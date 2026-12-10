// ---- Rallit ja erikoiskokeet. Reitit on suunniteltu kokeiden tunnetun luonteen mukaan, eivät mittausdatasta.
// Seg: ['s',pituus] suora, ['t',kulma°(+ oikea),säde], ['j',korkeus] hyppyri
function genSeg(seed,o){
  let a=seed*2654435761>>>0; const R=()=>{a=(a*1664525+1013904223)>>>0; return a/4294967296;}, between=(r)=>r[0]+R()*(r[1]-r[0]);
  const seg=[['s',110]]; let H=0, len=110, jumpsLeft=o.jumps||0, since=0;
  while(len<o.len){
    if(o.hair&&R()<o.hair){ // serpentiini: ensin poikittain, sitten neulansilmä takaisin
      const side=H>=0?1:-1, lead=side*82-H; if(Math.abs(lead)>8){ const r=between([30,50]); seg.push(['t',Math.round(lead),Math.round(r)]); len+=Math.abs(lead)/57.3*r; H+=lead; }
      const st=between([60,110]); seg.push(['s',Math.round(st)]); const r=between([18,21]); seg.push(['t',-side*164,Math.round(r)]); H-=side*164; const s2=between([60,100]); seg.push(['s',Math.round(s2)]); len+=st+s2+164/57.3*r; since+=st+s2; continue; }
    const dir=H>40?-1:H<-40?1:R()<.5?-1:1; let ang=between(o.ang); ang=Math.min(ang,100-dir*H); if(ang<20) ang=20;
    const r=between(o.r); seg.push(['t',Math.round(dir*ang),Math.round(r)]); H+=dir*Math.round(ang); len+=ang/57.3*r;
    const st=between(o.straight);
    if(jumpsLeft>0&&since>o.len/((o.jumps||1)+1.4)){ seg.push(['s',70],['j',+between(o.jumpH||[1.6,2.8]).toFixed(1)],['s',100]); len+=170; jumpsLeft--; since=0; }
    else { seg.push(['s',Math.round(st)]); len+=st; since+=st; }
  }
  seg.push(['s',120]); return seg;
}
const RALLIES=[
 {id:'suomi', name:'Suomi', sub:'Nopea sora ja hyppyrit', prize:'karppa'},
 {id:'ruotsi', name:'Ruotsi', sub:'Lumi ja penkat', prize:'hirvas'},
 {id:'monte', name:'Monte Carlo', sub:'Vuoristoasfaltti ja serpentiinit', prize:'ahma'},
 {id:'kreikka', name:'Kreikka', sub:'Kivinen ja kuuma vuoristosora', prize:'kotka'},
 {id:'safari', name:'Safari', sub:'Savanni, punainen pöly', prize:'sarvi'},
 {id:'wales', name:'Wales', sub:'Sumuinen metsä ja muta', prize:'susi'}
];
const STAGES=[
 {id:'ouninpohja', rally:'suomi', theme:'suomi', surface:'gravel', name:'Ouninpohja', sub:'Nopea soratie ja isot hyppyrit', hw:4.6, hill:7, forest:.75, lake:true, asphaltUntil:0, seed:7,
  seg:[['s',120],['t',35,110],['s',70],['j',2.4],['s',90],['t',-55,80],['s',60],['t',40,140],['s',80],['j',3.0],['s',110],['t',70,55],['s',50],['t',-85,45],['s',90],['j',2.0],['s',60],['j',2.6],['s',90],['t',50,120],['t',-45,100],['s',100],['t',-95,32],['s',70],['t',60,90],['s',120],['j',3.6],['s',130],['t',45,70],['s',40],['t',-30,150],['s',80],['t',110,28],['s',60],['t',-70,60],['j',2.2],['s',90],['t',-40,110],['s',60],['t',35,90],['s',70],['j',2.8],['s',160]]},
 {id:'ruuhimaki', rally:'suomi', theme:'suomi', surface:'gravel', name:'Ruuhimäki', sub:'Tekninen ja mutkainen metsätie', hw:4.0, hill:9, forest:1, lake:false, asphaltUntil:0, seed:23,
  seg:[['s',90],['t',-60,45],['s',40],['t',80,38],['s',30],['t',-40,70],['j',1.8],['s',70],['t',-100,26],['s',50],['t',65,55],['t',-65,50],['s',60],['t',150,20],['s',70],['t',-50,80],['s',50],['j',2.4],['s',80],['t',-75,40],['s',30],['t',45,45],['s',60],['t',-130,24],['s',60],['t',90,35],['s',40],['t',-35,90],['j',1.6],['s',60],['t',70,60],['s',40],['t',-90,30],['s',80],['t',55,50],['s',120]]},
 {id:'harju', rally:'suomi', theme:'suomi', surface:'gravel', name:'Harju', sub:'Jyväskylän yleisöpätkä, asfaltti vaihtuu soraan', hw:4.4, hill:11, forest:.45, lake:true, asphaltUntil:.45, seed:41,
  seg:[['s',100],['t',90,30],['s',70],['t',-90,28],['s',90],['t',-60,45],['s',60],['t',140,22],['s',80],['j',1.8],['s',60],['t',-80,35],['s',50],['t',50,60],['s',70],['t',-150,20],['s',90],['t',85,34],['s',50],['j',1.4],['s',60],['t',-45,70],['s',110]]},
 {id:'vargasen', rally:'ruotsi', theme:'lumi', surface:'snow', name:'Vargåsen', sub:'Nopea lumitie ja kuuluisa hyppy', hw:4.6, hill:8, forest:.9, lake:true, seed:11,
  seg:genSeg(11,{len:2200,r:[60,140],ang:[25,70],straight:[60,150],jumps:3,jumpH:[2.4,3.4]})},
 {id:'hagfors', rally:'ruotsi', theme:'lumi', surface:'snow', name:'Hagfors', sub:'Mutkikas lumimetsä', hw:4.2, hill:7, forest:1, seed:12,
  seg:genSeg(12,{len:1800,r:[28,80],ang:[40,100],straight:[30,90],jumps:1})},
 {id:'turini', rally:'monte', theme:'alpit', surface:'asphalt', name:'Col de Turini', sub:'Serpentiinit ylös, huipulla lunta', hw:4.0, hill:2, climb:.055, relief:2.6, forest:.5, seed:3, snowFrom:.7,
  seg:genSeg(3,{len:1900,r:[28,60],ang:[30,80],straight:[40,90],hair:.34})},
 {id:'sisteron', rally:'monte', theme:'alpit', surface:'asphalt', name:'Sisteron', sub:'Nopea rotkotie', hw:4.2, hill:4, climb:.025, relief:2.8, forest:.4, seed:14,
  seg:genSeg(14,{len:2100,r:[35,110],ang:[30,90],straight:[40,130]})},
 {id:'elatia', rally:'kreikka', theme:'kreikka', surface:'rock', name:'Elatia', sub:'Kivinen vuoristotie', hw:4.1, hill:6, climb:.03, relief:2.2, forest:.4, seed:21,
  seg:genSeg(21,{len:1900,r:[30,90],ang:[35,95],straight:[40,100],hair:.12,jumps:1})},
 {id:'tarzan', rally:'kreikka', theme:'kreikka', surface:'rock', name:'Tarzan', sub:'Kapea ja raju', hw:3.8, hill:10, relief:2, forest:.5, seed:22,
  seg:genSeg(22,{len:1700,r:[24,60],ang:[45,100],straight:[30,80],jumps:2})},
 {id:'naivasha', rally:'safari', theme:'safari', surface:'gravel', name:'Naivasha', sub:'Pitkät suorat savannilla', hw:5.2, hill:4, forest:.28, lake:true, seed:31,
  seg:genSeg(31,{len:2600,r:[55,150],ang:[25,75],straight:[90,220],jumps:3})},
 {id:'warrior', rally:'safari', theme:'safari', surface:'gravel', name:'Sleeping Warrior', sub:'Pehmeä hiekka ja kummut', hw:4.6, hill:9, relief:1.5, forest:.32, seed:32,
  seg:genSeg(32,{len:2000,r:[35,100],ang:[35,90],straight:[50,130],jumps:2})},
 {id:'sweetlamb', rally:'wales', theme:'wales', surface:'mud', name:'Sweet Lamb', sub:'Nummet ja vesikumpareet', hw:4.2, hill:11, relief:1.8, forest:.45, lake:true, seed:51,
  seg:genSeg(51,{len:1900,r:[30,90],ang:[35,100],straight:[40,110],jumps:3})},
 {id:'myherin', rally:'wales', theme:'wales', surface:'mud', name:'Myherin', sub:'Pimeä kuusimetsä', hw:4.0, hill:8, forest:1, seed:52,
  seg:genSeg(52,{len:2100,r:[26,100],ang:[35,100],straight:[40,120],jumps:1})},
 {id:'umea', rally:'ruotsi', theme:'lumi', surface:'snow', name:'Umeå', sub:'Lumikuja pohjoisessa', hw:4.4, hill:5, forest:.95, lake:true, seed:13,
  seg:genSeg(13,{len:2000,r:[45,120],ang:[25,80],straight:[60,140],jumps:2,jumpH:[2,3]})},
 {id:'gap', rally:'monte', theme:'alpit', surface:'asphalt', name:'Gap', sub:'Kapea ja jäinen alamäki', hw:3.9, hill:6, climb:-.03, relief:2.4, forest:.45, seed:15, snowFrom:.5,
  seg:genSeg(15,{len:1800,r:[26,70],ang:[35,90],straight:[40,100],hair:.2})},
 {id:'pyrgos', rally:'kreikka', theme:'kreikka', surface:'rock', name:'Pyrgos', sub:'Rannikon nopea sora', hw:4.4, hill:5, relief:1.2, forest:.35, lake:true, seed:23,
  seg:genSeg(23,{len:2300,r:[45,130],ang:[25,80],straight:[60,160],jumps:2})},
 {id:'kedong', rally:'safari', theme:'safari', surface:'gravel', name:'Kedong', sub:'Laakson tulvauomat', hw:5.0, hill:3, forest:.3, seed:33,
  seg:genSeg(33,{len:2400,r:[50,140],ang:[25,70],straight:[80,200],jumps:2})},
 {id:'hafren', rally:'wales', theme:'wales', surface:'mud', name:'Hafren', sub:'Märkä metsäpolku', hw:3.9, hill:9, forest:1, seed:53,
  seg:genSeg(53,{len:1800,r:[24,80],ang:[40,100],straight:[30,100],jumps:2})}
,
 {id:'leustu', rally:'suomi', theme:'suomi', surface:'gravel', name:'Leustu', sub:'Nopea ja aaltoileva, isot hyppyrit', hw:4.7, hill:8, forest:.7, lake:true, seed:61,
  seg:genSeg(61,{len:2700,r:[70,160],ang:[20,60],straight:[80,190],jumps:3,jumpH:[2.4,3.6]})},
 {id:'paijala', rally:'suomi', theme:'suomi', surface:'gravel', name:'Päijälä', sub:'Kapea ja nopea metsätie, harjanteita', hw:4.2, hill:10, forest:.85, lake:false, seed:62,
  seg:genSeg(62,{len:2200,r:[50,130],ang:[25,75],straight:[60,150],jumps:2})},
 {id:'jukojarvi', rally:'suomi', theme:'suomi', surface:'gravel', name:'Jukojärvi', sub:'Järvenrantaa ja hypyt', hw:4.5, hill:7, forest:.6, lake:true, seed:63,
  seg:genSeg(63,{len:2400,r:[55,140],ang:[25,70],straight:[70,170],jumps:3,jumpH:[2,3.2]})},
 {id:'fredriksberg', rally:'ruotsi', theme:'lumi', surface:'snow', name:'Fredriksberg', sub:'Nopea lumimetsä', hw:4.4, hill:7, forest:.9, lake:false, seed:64,
  seg:genSeg(64,{len:2300,r:[50,130],ang:[25,75],straight:[60,150],jumps:2,jumpH:[2,3]})},
 {id:'torsby', rally:'ruotsi', theme:'lumi', surface:'snow', name:'Torsby', sub:'Leveä ja nopea, korkeat hyppyrit', hw:4.8, hill:6, forest:.8, lake:true, seed:65,
  seg:genSeg(65,{len:2600,r:[70,160],ang:[20,60],straight:[90,200],jumps:3,jumpH:[2.4,3.4]})},
 {id:'rammen', rally:'ruotsi', theme:'lumi', surface:'snow', name:'Rämmen', sub:'Tekninen ja kapea lumitie', hw:4.0, hill:8, forest:1, lake:false, seed:66,
  seg:genSeg(66,{len:1800,r:[28,85],ang:[40,100],straight:[30,90],jumps:1})},
 {id:'peiracava', rally:'monte', theme:'alpit', surface:'asphalt', name:'La Bollène – Peira Cava', sub:'Jyrkkä nousu, neulansilmiä ja lunta', hw:3.9, hill:2, climb:.06, relief:2.8, forest:.4, seed:67, snowFrom:.55,
  seg:genSeg(67,{len:1800,r:[26,58],ang:[30,85],straight:[35,85],hair:.38})},
 {id:'stclement', rally:'monte', theme:'alpit', surface:'asphalt', name:'Saint-Clément – Freissinières', sub:'Kapea vuoristotie rotkon reunalla', hw:3.8, hill:3, climb:.025, relief:3, forest:.3, seed:68, snowFrom:.7,
  seg:genSeg(68,{len:2000,r:[28,75],ang:[30,90],straight:[35,100],hair:.16})},
 {id:'ancelle', rally:'monte', theme:'alpit', surface:'asphalt', name:'Ancelle – Pont du Fossé', sub:'Nopea alamäki laaksoon', hw:4.3, hill:4, climb:-.03, relief:2.4, forest:.45, seed:69, snowFrom:.35,
  seg:genSeg(69,{len:2300,r:[40,115],ang:[25,80],straight:[50,140],hair:.07})},
 {id:'loutraki', rally:'kreikka', theme:'kreikka', surface:'rock', name:'Loutraki', sub:'Rannikon tomuinen vuoristosora', hw:4.2, hill:6, relief:1.6, forest:.3, lake:true, seed:70,
  seg:genSeg(70,{len:2000,r:[32,95],ang:[35,95],straight:[40,110],hair:.1,jumps:1})},
 {id:'bauxites', rally:'kreikka', theme:'kreikka', surface:'rock', name:'Bauxites', sub:'Louhoksen punainen kivitie', hw:4.0, hill:8, climb:.03, relief:2.6, forest:.2, seed:71,
  seg:genSeg(71,{len:1800,r:[26,70],ang:[40,100],straight:[30,85],hair:.1,jumps:1})},
 {id:'kineta', rally:'kreikka', theme:'kreikka', surface:'rock', name:'Kineta', sub:'Nopea sora meren yllä', hw:4.4, hill:5, relief:1.8, forest:.3, lake:true, seed:72,
  seg:genSeg(72,{len:2400,r:[45,125],ang:[25,80],straight:[60,160],jumps:2})},
 {id:'hellsgate', rally:'safari', theme:'safari', surface:'gravel', name:"Hell's Gate", sub:'Kallioseinämien välissä, pölyä ja kiviä', hw:4.6, hill:6, relief:2.6, forest:.15, seed:73,
  seg:genSeg(73,{len:2000,r:[40,110],ang:[30,85],straight:[60,150],jumps:1})},
 {id:'soysambu', rally:'safari', theme:'safari', surface:'gravel', name:'Soysambu', sub:'Villieläinten tasanko, pitkät suorat', hw:5.2, hill:3, forest:.22, lake:true, seed:74,
  seg:genSeg(74,{len:2800,r:[60,160],ang:[20,70],straight:[100,240],jumps:2})},
 {id:'loldia', rally:'safari', theme:'safari', surface:'gravel', name:'Loldia', sub:'Karu ja kuoppainen, hypyt', hw:4.8, hill:8, relief:1.4, forest:.28, seed:75,
  seg:genSeg(75,{len:2200,r:[40,110],ang:[30,85],straight:[60,150],jumps:3})},
 {id:'dyfnant', rally:'wales', theme:'wales', surface:'mud', name:'Dyfnant', sub:'Leveä kuusimetsän tie, liukas', hw:4.4, hill:8, forest:1, seed:76,
  seg:genSeg(76,{len:2300,r:[45,120],ang:[25,80],straight:[50,140],jumps:1})},
 {id:'brechfa', rally:'wales', theme:'wales', surface:'mud', name:'Brechfa', sub:'Mutkainen ja kapea metsäpolku', hw:3.9, hill:10, forest:1, seed:77,
  seg:genSeg(77,{len:1900,r:[24,72],ang:[40,100],straight:[30,85],jumps:1})},
 {id:'gartheiniog', rally:'wales', theme:'wales', surface:'mud', name:'Gartheiniog', sub:'Kumpuilevaa nummea ja muta', hw:4.2, hill:12, relief:2, forest:.5, lake:true, seed:78,
  seg:genSeg(78,{len:2100,r:[32,95],ang:[35,95],straight:[40,110],jumps:2})}
];
