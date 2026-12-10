// ---- Peli: valikko, kisa, kamera, ohjaus, kaksinpeli
const $=(s)=>document.querySelector(s);
const store={get(k,d){try{const v=localStorage.getItem('ksr_'+k);return v?JSON.parse(v):d;}catch(e){return d;}}, set(k,v){try{localStorage.setItem('ksr_'+k,JSON.stringify(v));}catch(e){}}};
const opts=Object.assign({mode:'cpu',stage:0,rally:0,car:'revontuli',level:1,damage:true,autoGas:true,slide:false,sound:true,voice:true,cam:0}, store.get('opts',{}));
const FREE=['revontuli','naali','haukka'];
let unlocked=store.get('unlocked',[]).filter(id=>CARS.some(c=>c.id===id)); FREE.forEach(id=>{ if(!unlocked.includes(id)) unlocked.push(id); });
const isOpen=(id)=>unlocked.includes(id);
if(!isOpen(opts.car)) opts.car='revontuli';
const save=()=>store.set('opts',opts);
if(!window.THREE){ $('#duoBox').hidden=false; $('#duoBox').textContent='3D-kirjaston lataus epäonnistui. Tarkista verkkoyhteys ja avaa sivu uudelleen.'; }
const renderer=new THREE.WebGLRenderer({canvas:$('#gl'),antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));
const scene=new THREE.Scene(); scene.fog=new THREE.Fog('#c3d6dc',130,430);
const camera=new THREE.PerspectiveCamera(62,1,.3,1500);
const hemi=new THREE.HemisphereLight('#dbeaff','#5a5a34',.78); scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffe6b8',.85); sun.position.set(.5,.6,.75); scene.add(sun);
function resize(){ const w=window.innerWidth,h=window.innerHeight; renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix(); }
window.addEventListener('resize',resize); resize();
const fx=makeFX(scene);

let track=null, world=null, stageIdx=-1;
function loadStage(i){
  if(i===stageIdx) return;
  if(world){ scene.remove(world.root); world.root.traverse(o=>{ if(o.geometry)o.geometry.dispose(); const m=o.material; if(m)(Array.isArray(m)?m:[m]).forEach(x=>{x.map&&x.map.dispose();x.dispose();}); }); }
  stageIdx=i; track=buildTrack(STAGES[i]); world=buildWorld(track); scene.add(world.root);
  const T=world.theme; scene.fog.color.set(T.fog[0]); scene.fog.near=T.fog[1]; scene.fog.far=T.fog[2];
  hemi.color.set(T.hemi[0]); hemi.groundColor.set(T.hemi[1]); hemi.intensity=T.hemi[2]; sun.color.set(T.sun[0]); sun.intensity=T.sun[1];
  fx.setDust(T.dust,T.grit); snowfall.visible=!!T.snow;
}
// lumisade kameran ympärillä
const SNOWN=450, snowPos=new Float32Array(SNOWN*3); for(let i=0;i<SNOWN;i++){ snowPos[i*3]=(Math.random()-.5)*60; snowPos[i*3+1]=Math.random()*30; snowPos[i*3+2]=(Math.random()-.5)*60; }
const snowGeo=new THREE.BufferGeometry(); snowGeo.setAttribute('position',new THREE.BufferAttribute(snowPos,3));
const snowfall=new THREE.Points(snowGeo,new THREE.PointsMaterial({color:'#ffffff',size:.22,transparent:true,opacity:.85,depthWrite:false})); snowfall.frustumCulled=false; snowfall.visible=false; scene.add(snowfall);
function snowUpdate(dt,v){ if(!snowfall.visible) return; const cp=camera.position;
  for(let i=0;i<SNOWN;i++){ snowPos[i*3+1]-=dt*(2.2+(i%5)*.5); snowPos[i*3]+=dt*.6; snowPos[i*3+2]-=dt*v*.0;
    let dx=snowPos[i*3]-0, dy=snowPos[i*3+1], dz=snowPos[i*3+2]; if(dy<-6){ snowPos[i*3+1]+=34; } if(dx>30) snowPos[i*3]-=60; }
  snowfall.position.set(cp.x,cp.y-8,cp.z); snowGeo.attributes.position.needsUpdate=true; }
let myCar=null, foeCar=null, ghostCar=null;
function ghostify(m){ m.traverse(o=>{ if(o.material){ const f=(x)=>{const c=x.clone(); c.transparent=true; c.opacity=.28; c.depthWrite=false; return c;}; o.material=Array.isArray(o.material)?o.material.map(f):f(o.material);} }); return m; }
function setModel(slot,spec,num,ghost){ const old={me:myCar,foe:foeCar,ghost:ghostCar}[slot]; if(old) scene.remove(old);
  const m=carModel(spec,num); if(ghost) ghostify(m); m.visible=false; scene.add(m); if(slot==='me') myCar=m; else if(slot==='foe') foeCar=m; else ghostCar=m; return m; }
const cpuSpec=()=>carById(['haukka','revontuli','susi','karppa'][opts.level]||'revontuli');
const RIVALS=['T. Laakso','S. Moreau','A. Lindqvist','J. Bauer','R. Costa'], RIVAL_F=[[1.18,1.22,1.27,1.32,1.38],[1.07,1.1,1.13,1.17,1.21],[1.0,1.03,1.05,1.08,1.11],[.95,.97,.99,1.01,1.04]]; // suhteessa vaikeimman tietokoneen aikaan
let rally=null;

// ---------- tila ----------
let G_=null; // käynnissä oleva kisa
const fmt=(t)=>{const m=Math.floor(t/60), s=t-m*60; return m+':'+(s<10?'0':'')+s.toFixed(2);};
function newRace(mode){
  const lane = mode==='time'||mode==='rally'?0:2.1;
  const mySpec=carById(opts.car), foeSpec=mode==='cpu'?cpuSpec():(net.opp&&net.opp.presence&&typeof net.opp.presence.car==='string'?carById(net.opp.presence.car):CARS[0]);
  const iAmSecond = mode==='duo' && net.opp && net.me>net.opp.peer;
  const me=makeCar(track,track.start, iAmSecond?lane:-lane, mySpec); me.dmgOn=!!opts.damage; if(mode==='rally'&&rally&&rally.dmg&&me.dmgOn) Object.assign(me.dmg,rally.dmg);
  const g={mode, me, warned:{}, t:0, count:3.8, state:'count', paused:false, foe:null, noteAt:0, prog:0, splits:[], rec:[], recT:0, best:null, sent:0, seq:0, lastContact:-9, lastHitSent:-9, hitN:0, toastT:0, shake:0, camH:me.h, camPos:null, wrongT:0, finT:0};
  if(mode==='cpu'){ g.foe=applyAI(makeCar(track,track.start,lane,foeSpec),opts.level); g.foe.prof=makeProfile(track,opts.level); g.foe.stuck=0; }
  if(mode==='duo'){ g.foe=makeCar(track,track.start,iAmSecond?-lane:lane,foeSpec); g.foe.net=null; }
  if(mode==='time'){ g.best=store.get('best_'+STAGES[stageIdx].id,null); }
  G_=g; fx.clear(); g.jumpT=0; g.bestJump=0; setModel('me',mySpec,'7'); myCar.visible=true;
  if(g.foe){ setModel('foe',foeSpec,'22'); foeCar.visible=true; } else if(foeCar) foeCar.visible=false;
  if(mode==='time'&&g.best&&g.best.rec) setModel('ghost',mySpec,'·',true); if(ghostCar) ghostCar.visible=false;
  if(mode==='rally'){ $('#delta').textContent='Erikoiskoe '+(rally.k+1)+'/'+rally.stages.length; $('#delta').style.color='var(--paper)'; $('#jump').hidden=true; }
  $('#menu').hidden=true; $('#panel').hidden=true; $('#hud').hidden=false; if(mode!=='rally') $('#delta').textContent=''; $('#jump').hidden=true; $('#toast').hidden=true; $('#tMenu').textContent=mode==='duo'?'✕':'II';
  $('#bar').innerHTML=''; for(const c of g.foe?['#ff4a3d','#3c7dff']:['#3c7dff']){const i=document.createElement('i'); i.style.background=c; $('#bar').appendChild(i);}
  try{navigator.wakeLock&&navigator.wakeLock.request('screen').catch(()=>{});}catch(e){}
}
function toast(text,secs){ const t=$('#toast'); t.textContent=text; t.hidden=false; if(G_) G_.toastT=secs||2; }

// ---------- ohjaus ----------
const keys={}, touch={left:false,right:false,gas:false,brake:false,hand:false}; let slideVal=0; const pointers=new Map();
function refreshTouch(){ for(const k in touch) touch[k]=false; for(const v of pointers.values()) if(v.k) touch[v.k]=true;
  document.querySelectorAll('.touch[data-k]').forEach(e=>e.classList.toggle('on',touch[e.dataset.k])); }
function keyAt(e){ const el=document.elementFromPoint(e.clientX,e.clientY); return el&&el.dataset?el.dataset.k:null; }
function setSlide(e){ const r=$('#slide').getBoundingClientRect(); slideVal=clamp((e.clientX-(r.left+r.width/2))/(r.width*.36),-1,1); $('#knob').style.transform='translateX('+(slideVal*(r.width/2-36))+'px)'; }
$('#hud').addEventListener('pointerdown',(e)=>{ if(e.target.closest('#slide')){ pointers.set(e.pointerId,{slide:true}); setSlide(e); e.preventDefault(); return; }
  if(!e.target.dataset||!e.target.dataset.k) return; e.preventDefault(); pointers.set(e.pointerId,{k:e.target.dataset.k}); refreshTouch(); });
window.addEventListener('pointermove',(e)=>{ const p=pointers.get(e.pointerId); if(!p) return; if(p.slide) setSlide(e); else { p.k=keyAt(e); refreshTouch(); } });
const lift=(e)=>{ const p=pointers.get(e.pointerId); if(!p) return; pointers.delete(e.pointerId); if(p.slide){slideVal=0; $('#knob').style.transform='';} refreshTouch(); };
window.addEventListener('pointerup',lift); window.addEventListener('pointercancel',lift);
window.addEventListener('blur',()=>{pointers.clear(); for(const k in keys) keys[k]=false; slideVal=0; refreshTouch();});
window.addEventListener('contextmenu',(e)=>e.preventDefault());
window.addEventListener('keydown',(e)=>{ keys[e.code]=true; if(!G_) return; if(/Arrow|Space/.test(e.code)) e.preventDefault();
  if(e.code==='KeyR') doReset(); if(e.code==='KeyC') cycleCam(); if(e.code==='Escape') pauseMenu(); });
window.addEventListener('keyup',(e)=>{keys[e.code]=false;});
function readInput(){
  let s=(keys.ArrowRight||keys.KeyD||touch.right?1:0)-(keys.ArrowLeft||keys.KeyA||touch.left?1:0);
  if(opts.slide&&Math.abs(slideVal)>.04) s=Math.sign(slideVal)*Math.pow(Math.abs(slideVal),1.3);
  const brake=keys.ArrowDown||keys.KeyS||touch.brake?1:0, hand=!!(keys.Space||touch.hand);
  const gas=(opts.autoGas&&!brake)||keys.ArrowUp||keys.KeyW||touch.gas?1:0;
  return {steer:s, throttle:gas, brake, hand};
}
function doReset(){ if(G_&&G_.state==='race'&&!G_.paused) resetCar(G_.me,track); }
function cycleCam(){ opts.cam=(opts.cam+1)%3; save(); }
$('#tReset').onclick=doReset; $('#tCam').onclick=cycleCam; $('#tMenu').onclick=pauseMenu; $('#tAbort').onclick=abortMenu;
document.addEventListener('visibilitychange',()=>{ if(document.hidden){ Sound.quiet(); if(G_&&G_.mode!=='duo'&&G_.state!=='done') pauseMenu(true); } });

// ---------- paneelit ----------
function panel(title, rows, buttons){
  const box=$('#panel>div'); box.innerHTML=''; const h=document.createElement('h2'); h.textContent=title; box.appendChild(h);
  if(rows.length){ const tb=document.createElement('table'); for(const r of rows){ const tr=tb.insertRow(); for(const c of r) tr.insertCell().textContent=c; } box.appendChild(tb); }
  const row=document.createElement('div'); row.className='row'; for(const [label,fn,off] of buttons){ const b=document.createElement('button'); b.className='opt'; b.textContent=label; b.disabled=!!off; b.onclick=fn; row.appendChild(b); } box.appendChild(row);
  $('#panel').hidden=false;
}
function pauseMenu(force){
  if(!G_||G_.state==='done') return;
  if(G_.mode==='duo'){ panel('Poistutaanko?',[],[['Jatka ajamista',()=>{$('#panel').hidden=true;}],['Lopeta kaksinpeli',toMenu]]); return; }
  if(G_.paused&&force!==true){ G_.paused=false; $('#panel').hidden=true; return; }
  G_.paused=true; Sound.quiet(); panel('Tauko',[],[['Jatka',()=>{G_.paused=false;$('#panel').hidden=true;}],['Aloita erikoiskoe alusta',()=>newRace(G_.mode)],[G_.mode==='rally'?'Keskeytä ralli':'Valikkoon',toMenu]]);
}
function toMenu(){ G_=null; Sound.quiet(); $('#panel').hidden=true; $('#hud').hidden=true; $('#menu').hidden=false; rally=null; if(foeCar) foeCar.visible=false; if(ghostCar) ghostCar.visible=false; setModel('me',carById(opts.car),'7'); myCar.visible=true; fx.clear(); net.send({rn:null,c:null,fin:null,start:null,go:null,ack:null,gack:null,hit:null}); renderMenu(); }
const fmtGap=(d)=>d<=0?'':'+'+(d<60?d.toFixed(1):fmt(d));
function rallyResults(g){
  const R_=rally, k=R_.k, idx=R_.stages[k], st=STAGES[idx];
  if(!g.rallyDone){ g.rallyDone=true;
    if(!R_.par[idx]) R_.par[idx]=parTime(track,CARS[0],3);
    if(g.dnf){ const w=R_.par[idx]*RIVAL_F[opts.level][4]*1.03; g.t=w+60; }
    R_.times.push(g.t);
    if(g.me.dmgOn) R_.dmg=Object.assign({},g.me.dmg);
    const f=RIVAL_F[opts.level]; R_.rivals.forEach((r,n)=>{ const noise=1+(Math.sin(idx*7.3+n*13.1)*.5)*.03; r.times.push(R_.par[idx]*f[n]*noise); }); }
  const rows=[{name:'Sinä',total:R_.times.reduce((a,b)=>a+b,0),stage:g.t,me:true},...R_.rivals.map(r=>({name:r.name,total:r.times.reduce((a,b)=>a+b,0),stage:r.times[r.times.length-1]}))].sort((a,b)=>a.total-b.total);
  const lead=rows[0].total, pos=rows.findIndex(r=>r.me)+1, last=k===R_.stages.length-1;
  const body=rows.map((r,i)=>[(i+1)+'. '+r.name,i?fmtGap(r.total-lead):fmt(r.total)]);
  if(!last){ const nextStage=()=>{ R_.k++; prepare(R_.stages[R_.k],()=>newRace('rally')); };
    const hurt=R_.dmg&&Object.values(R_.dmg).some(v=>v>.02);
    panel((g.dnf?'Keskeytetty · ':'')+'Erikoiskoe '+(k+1)+'/'+R_.stages.length+' · '+st.name, [['Aika',fmt(g.t)+(g.dnf?' (+60 s)':'')],['Sijoitus',pos+'.'],...body],
      [[hurt?'Huoltoon':'Seuraava: '+STAGES[R_.stages[k+1]].name,()=>hurt?serviceMenu(nextStage,STAGES[R_.stages[k+1]].name):nextStage()],['Keskeytä ralli',toMenu]]); return; }
  let extra=[]; const prize=carById(R_.def.prize);
  if(pos<=3){ if(!isOpen(prize.id)){ unlocked.push(prize.id); store.set('unlocked',unlocked); extra=[['Avasit auton',prize.name+' · '+prize.era]]; } else extra=[['Palkintoauto',prize.name+' on jo autotallissa']]; }
  else extra=[['Palkintopallille',' pääset sijoilla 1-3']];
  const key='rally_'+R_.def.id, prev=store.get(key,null); if(!prev||pos<prev.pos||(pos===prev.pos&&rows[pos-1].total<prev.t)) store.set(key,{pos,t:rows[pos-1].total});
  if(pos<=3&&!isOpen('delta')&&RALLIES.every(r=>{const b=store.get('rally_'+r.id,null);return b&&b.pos<=3;})){ unlocked.push('delta'); store.set('unlocked',unlocked); extra.push(['Avasit auton','Lansia Delta · 1980-luku']); }
  panel(R_.def.name+': sijoitus '+pos+'.', [...body,...extra], [['Uusi ralli',()=>startRally()],['Valikkoon',toMenu]]);
  renderMenu();
}
function serviceMenu(next,name){ let budget=1; const R_=rally;
  const draw=()=>{ const keys=Object.keys(DMG_NAMES); panel((budget>0?'Huolto · yksi korjaus':'Huolto · korjaus tehty'), keys.map(k=>[DMG_NAMES[k],Math.round(R_.dmg[k]*100)+' %']),
    [...keys.filter(k=>R_.dmg[k]>.01).map(k=>['Korjaa: '+DMG_NAMES[k].toLowerCase(),()=>{ R_.dmg[k]=0; budget--; draw(); },budget<=0]),['Seuraava: '+name,next]]); }; draw(); }
function abortMenu(){
  const g=G_; if(!g||g.state==='done') return;
  if(g.mode==='duo'){ panel('Lopetetaanko kaksinpeli?',[],[['Jatka ajamista',()=>{$('#panel').hidden=true;}],['Lopeta kaksinpeli',toMenu]]); return; }
  g.paused=true; Sound.quiet(); const back=()=>{ g.paused=false; $('#panel').hidden=true; };
  if(g.mode==='rally') panel('Keskeytys',[],[['Jatka ajamista',back],['Keskeytä erikoiskoe · +60 s',()=>abortStage()],['Keskeytä koko ralli',toMenu]]);
  else panel('Keskeytys',[],[['Jatka ajamista',back],['Aloita alusta',()=>newRace(g.mode)],['Lopeta erikoiskoe',toMenu]]); }
function abortStage(){ const g=G_; if(!g||g.mode!=='rally') return; g.dnf=true; g.paused=false; g.state='done'; g.finT=-1; $('#msg').textContent=''; $('#panel').hidden=true; rallyResults(g); }
function startRally(){ const def=RALLIES[opts.rally], stages=STAGES.map((s,i)=>i).filter(i=>STAGES[i].rally===def.id);
  rally={def,stages,k:0,times:[],par:{},rivals:RIVALS.map(name=>({name,times:[]}))}; prepare(stages[0],()=>newRace('rally')); }
function showResults(){
  const g=G_; if(!g||g.state!=='done') return;
  if(g.mode==='rally'){ rallyResults(g); return; }
  const name=STAGES[stageIdx].name, avg=(track.length/g.t*3.6).toFixed(0)+' km/h';
  if(g.mode==='time'){
    const prev=g.best?g.best.t:null, rec=prev===null||g.t<prev;
    if(!g.saved){ g.saved=true; g.wasRec=rec; g.prev=prev; if(rec) store.set('best_'+STAGES[stageIdx].id,{t:g.t,splits:g.splits,rec:g.rec}); }
    panel(g.wasRec?'Uusi ennätys':name, [['Aika',fmt(g.t)],['Keskinopeus',avg],[g.prev===null?'':'Aiempi paras',g.prev===null?'':fmt(g.prev)]], [['Uudestaan',()=>newRace('time')],['Valikkoon',toMenu]]);
  } else if(g.mode==='cpu'){
    const foeT=g.foe.done?g.foe.time:g.t+(g.after||0)+Math.max(.1,(track.finish-g.foe.idx)*STEP/30), won=g.foe.done?g.t<=foeT:true;
    if(g.foeT===undefined){ g.foeT=foeT; g.won=won; }
    panel(g.won?'Voitit':'Hävisit', [['Sinä',fmt(g.t)],['Tietokone',(g.foe.done?'':'n. ')+fmt(g.foeT)],['Keskinopeus',avg]], [['Uudestaan',()=>newRace('cpu')],['Valikkoon',toMenu]]);
  } else {
    const o=net.opp&&net.opp.presence.fin, ot=o&&o.n===net.raceN&&Number.isFinite(o.t)?o.t:null, host=net.isHost();
    const title=ot===null?(net.opp?'Maalissa':'Vastustaja poistui'):Math.abs(ot-g.t)<.2?'Tasapeli viiveen rajoissa':g.t<ot?'Voitit':'Hävisit';
    const key=title+ot+host+!!net.opp; if(g.shownKey===key&&!$('#panel').hidden) return; g.shownKey=key;
    panel(title, [['Sinä',fmt(g.t)],['Vastustaja',ot===null?'ajaa vielä':fmt(ot)]],
      [[host?'Uusinta':'Isäntä aloittaa uusinnan', ()=>duoStart(), !host||!net.opp],['Valikkoon',toMenu]]);
  }
}

// ---------- kaksinpeli (room-ominaisuuden presence) ----------
const net={room:undefined, me:null, opp:null, full:false, raceN:0, seenStart:0, waitingGo:false, hitSeen:0, lastSeq:-1,
  send(p){ if(this.room) this.room.presence(p).catch(()=>{}); },
  isHost(){ return !!(this.me&&this.opp&&this.me<this.opp.peer); } };
function netRefresh(){
  if(!net.room) return;
  const all=net.room.peers(), mine=all.find(p=>p.sameTab); net.me=mine?mine.peer:null;
  const duo=all.filter(p=>p.kind==='viewer'&&(p.sameTab?opts.mode==='duo':p.presence.duo===1)).sort((a,b)=>a.peer<b.peer?-1:1);
  const inPair=duo.slice(0,2).some(p=>p.sameTab);
  const had=net.opp; net.full=duo.length>2&&!inPair;
  net.opp = inPair? duo.slice(0,2).find(p=>!p.sameTab)||null : null;
  if(G_&&G_.mode==='duo'){
    if(had&&!net.opp&&G_.foe){ toast('Vastustaja poistui',4); G_.foe=null; if(foeCar) foeCar.visible=false; if(G_.state==='wait') toMenu(); else showResults(); }
    else duoMessages();
  }
  if(net.opp) duoLobby();
  renderDuo();
}
function duoLobby(){ // vieras seuraa isännän aloitusta
  const s=net.opp&&net.opp.presence.start;
  if(opts.mode!=='duo'||!s||net.isHost()||s.vs!==net.me||!Number.isFinite(s.n)||s.n===net.seenStart||!STAGES[s.track]) return;
  net.seenStart=s.n; net.raceN=s.n; net.waitingGo=true;
  prepare(s.track,()=>{ newRace('duo'); G_.state='wait'; net.lastSeq=-1; net.hitSeen=0; net.send({rn:s.n,ack:s.n,fin:null,c:null,hit:null,gack:null}); duoMessages(); });
}
function duoStart(){
  if(!net.isHost()) return;
  const n=1+Math.floor(Math.random()*1e9), vs=net.opp.peer; net.raceN=n;
  prepare(opts.stage,()=>{ if(!net.opp){toMenu();return;} newRace('duo'); G_.state='wait'; net.lastSeq=-1; net.hitSeen=0; net.send({start:{n,track:stageIdx,vs},rn:n,fin:null,c:null,hit:null,go:null,gack:null}); duoMessages(); });
}
function duoMessages(){
  const g=G_; if(!g||g.mode!=='duo'||!net.opp) return; const p=net.opp.presence;
  if(g.state==='wait'){
    if(net.isHost()&&p.ack===net.raceN){ net.send({go:net.raceN}); g.state='count'; g.count=3.8; g.goSent=performance.now(); g.goAt=g.goSent+3080; }
    else if(!net.isHost()&&p.go===net.raceN){ g.state='count'; g.count=3.8; g.goAt=performance.now()+3000; net.send({gack:net.raceN}); }
    // isännän uusinta huomataan myös tulosruudulla
  }
  // isäntä mittaa edestakaisen viiveen ja ajoittaa oman lähtönsä sen mukaan
  if(g.state==='count'&&g.goSent&&p.gack===net.raceN){ g.goAt=g.goSent+3000+Math.min(600,performance.now()-g.goSent)/2; g.goSent=0; }
  if(p.rn!==net.raceN||!g.foe) return;
  const c=p.c;
  if(Array.isArray(c)&&c.length>=12&&c.every(Number.isFinite)&&c[11]!==net.lastSeq){ net.lastSeq=c[11];
    g.foe.net={x:c[0],y:c[1],z:c[2],h:c[3],vx:clamp(c[4],-80,80),vz:clamp(c[5],-80,80),w:clamp(c[6],-4,4),steer:clamp(c[7],-1,1),idx:clamp(c[8]|0,0,track.N-1),air:!!c[9],slip:clamp(c[10],0,1),at:performance.now()}; }
  const h=p.hit;
  if(h&&Number.isFinite(h.k)&&h.k!==net.hitSeen){ net.hitSeen=h.k;
    if(g.t-g.lastContact>.4&&g.state==='race'&&[h.x,h.z,h.w].every(Number.isFinite)){ g.me.vx+=clamp(h.x,-14,14); g.me.vz+=clamp(h.z,-14,14); g.me.w+=clamp(h.w,-2,2); g.me.impact=.6; g.lastContact=g.t; } }
  if(g.state==='done'&&g.finT<0&&p.fin) showResults();
}
function remoteUpdate(f,dt){
  const n=f.net; if(!n) return;
  const age=Math.min(.35,(performance.now()-n.at)/1000+.07);
  const px=n.x+n.vx*age, pz=n.z+n.vz*age, k=Math.min(1,dt*14);
  if(Math.hypot(px-f.x,pz-f.z)>12){ f.x=px; f.z=pz; f.y=n.y; }
  f.x+=n.vx*dt; f.z+=n.vz*dt; f.x+=(px-f.x)*k; f.z+=(pz-f.z)*k; f.y+=(n.y-f.y)*k;
  let dh=n.h-n.w*age-f.h; dh=Math.atan2(Math.sin(dh),Math.cos(dh)); f.h+=dh*k;
  f.vx=n.vx; f.vz=n.vz; f.w=n.w; f.steer=n.steer; f.idx=n.idx; f.air=n.air; f.slip=n.slip;
  f.lat=track.project(f.x,f.z,f.idx).lat;
}
function attachRoom(r){ net.room=r; r.onPeers(netRefresh,()=>{net.room=null;net.opp=null;net.err='Yhteys katkesi.';renderDuo();}); net.send({duo:opts.mode==='duo'?1:null,car:opts.car}); netRefresh(); }
async function initRoom(){
  net.standalone=!(window.claude&&window.claude.use)&&peerAvailable();
  try{ net.room=window.claude&&window.claude.use?await window.claude.use('room'):null; }catch(e){ net.room=null; }
  if(net.room) attachRoom(net.room);
  renderDuo();
}
async function joinCode(code){
  net.connecting=code; net.err=''; renderDuo();
  try{ const r=await createPeerRoom(code); net.connecting=''; net.code=code; attachRoom(r); }
  catch(e){ net.connecting=''; net.err=e.message||'Yhteys epäonnistui.'; }
  renderDuo();
}
function renderDuo(){
  const box=$('#duoBox'), btn=$('#go'); const duo=opts.mode==='duo'; box.hidden=!duo; btn.disabled=false; btn.textContent=opts.mode==='rally'?'Aloita ralli':'Lähtöviivalle';
  if(!duo) return;
  btn.disabled=true;
  if(net.room===undefined){ box.textContent='Yhdistetään…'; return; }
  if(net.room===null&&net.standalone){
    if(net.connecting){ box.dataset.s=''; box.textContent='Yhdistetään koodilla '+net.connecting+'…'; return; }
    if(box.dataset.s!=='code'){ box.dataset.s='code'; box.textContent='';
      const lab=document.createElement('div'); lab.textContent=(net.err?net.err+' ':'')+'Kirjoita neljän merkin huonekoodi. Kaveri kirjoittaa saman koodin omalla laitteellaan.';
      const inp=document.createElement('input'); inp.id='duoCode'; inp.maxLength=4; inp.autocomplete='off'; inp.autocapitalize='characters'; inp.placeholder='ABCD'; inp.value=net.codeIn||'';
      const b=document.createElement('button'); b.className='opt'; b.textContent='Yhdistä';
      const go=()=>{ const c=inp.value.replace(/[^A-Za-z0-9]/g,'').toUpperCase(); net.codeIn=c; if(c.length===4) joinCode(c); else inp.focus(); };
      b.onclick=go; inp.oninput=()=>{ inp.value=inp.value.replace(/[^A-Za-z0-9]/g,'').toUpperCase(); net.codeIn=inp.value; }; inp.onkeydown=(e)=>{ if(e.key==='Enter') go(); };
      const rnd=document.createElement('button'); rnd.className='opt'; rnd.textContent='Luo koodi'; rnd.onclick=()=>{ const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let c=''; for(let i=0;i<4;i++) c+=A[Math.floor(Math.random()*A.length)]; inp.value=c; net.codeIn=c; };
      box.append(lab,inp,rnd,b); }
    return; }
  box.dataset.s='';
  if(net.room===null){ box.textContent='Kaksinpeli ei ole käytettävissä tässä näkymässä. Avaa peli claude.ai:ssa kirjautuneena (ei julkisen linkin kautta).'; return; }
  if(net.full){ box.textContent='Kaksi pelaajaa on jo mukana. Odota vuoroasi.'; return; }
  if(!net.opp){ box.textContent=net.standalone?('Huonekoodi: '+net.code+'. Odotetaan toista pelaajaa. Kaverin pitää avata sama peli, valita Kaksinpeli ja kirjoittaa sama koodi.'):'Odotetaan toista pelaajaa. Avaa tämä sama peli toisella puhelimella ja valitse Kaksinpeli. Toisen puhelimen pitää olla kirjautunut samalle tilille tai tilille, jolle olet jakanut pelin.'; return; }
  if(net.isHost()){ box.textContent='Toinen pelaaja on valmiina. Sinä valitset erikoiskokeen ja lähetät molemmat matkaan.'; btn.disabled=false; btn.textContent='Aloita kaksinpeli'; }
  else { box.textContent='Yhteys kunnossa. Toinen puhelin valitsee erikoiskokeen ja aloittaa.'; btn.textContent='Odotetaan aloitusta'; }
}

// ---------- valikko ----------
const DRIVE={fwd:'Etuveto',rwd:'Takaveto',awd:'Neliveto'}, THEME_NAME={suomi:'Havumetsä',lumi:'Lumi',alpit:'Vuoristo',kreikka:'Kuiva vuori',safari:'Savanni',wales:'Sumu ja muta'};
const rallyStages=(r)=>STAGES.map((s,i)=>i).filter(i=>STAGES[i].rally===RALLIES[r].id);
const thumbCache={};
function stageThumb(i){ if(thumbCache[i]) return thumbCache[i]; const s=STAGES[i], tr=buildTrack(s), cv=document.createElement('canvas'); cv.width=300; cv.height=112; const g=cv.getContext('2d');
  const xs=tr.pts.map(p=>p.z), ys=tr.pts.map(p=>p.x), a=Math.min(...xs), b2=Math.max(...xs), c=Math.min(...ys), d=Math.max(...ys), k=Math.min(280/(b2-a),96/(d-c));
  g.strokeStyle='#7f9086'; g.lineWidth=6; g.lineJoin=g.lineCap='round'; g.beginPath();
  for(let n=tr.start;n<=tr.finish;n++){ const x=150+(xs[n]-(a+b2)/2)*k, y=56+(ys[n]-(c+d)/2)*k; n===tr.start?g.moveTo(x,y):g.lineTo(x,y); } g.stroke();
  return thumbCache[i]={cv,len:tr.length}; }
function bar(label,v){ const d=document.createElement('div'); d.className='stat'; const l=document.createElement('span'); l.textContent=label; const t=document.createElement('i'); const f=document.createElement('b'); f.style.width=Math.round(clamp(v,.08,1)*100)+'%'; t.appendChild(f); d.append(l,t); return d; }
function renderMenu(){
  if(!STAGES[opts.stage]) opts.stage=0;
  const inRally=STAGES[opts.stage].rally===RALLIES[opts.rally].id; if(!inRally) opts.stage=rallyStages(opts.rally)[0];
  for(const [sel,key] of [['#modes','mode'],['#levels','level']]) document.querySelectorAll(sel+' button').forEach(b=>b.setAttribute('aria-pressed',String(String(opts[key])===b.dataset.v)));
  const rallyMode=opts.mode==='rally';
  $('#levelBox').hidden=opts.mode!=='cpu'&&!rallyMode; $('#levelBox .lbl').textContent=rallyMode?'Kilpailijoiden taso':'Vastustajan taso';
  // ralli-valinta
  const rb=$('#rallies'); rb.innerHTML='';
  RALLIES.forEach((r,i)=>{ const b=document.createElement('button'); b.className='opt rally'; b.dataset.v=i; b.setAttribute('aria-pressed',String(i===opts.rally));
    const n=document.createElement('span'); n.textContent=r.name; const sm=document.createElement('small'); sm.textContent=r.sub;
    const best=store.get('rally_'+r.id,null), got=isOpen(r.prize), tag=document.createElement('small'); tag.textContent=best?('Paras sija '+best.pos+'.'+(got?' · auto avattu':'')):(got?'Auto avattu':''); b.append(n,sm,tag); rb.appendChild(b); });
  // erikoiskokeet
  const sb=$('#stages'); sb.innerHTML=''; sb.classList.toggle('static',rallyMode);
  rallyStages(opts.rally).forEach((i,n)=>{ const s=STAGES[i], th=stageThumb(i), b=document.createElement('button'); b.className='opt stage'; b.dataset.v=i; b.setAttribute('aria-pressed',String(!rallyMode&&i===opts.stage));
    const name=document.createElement('span'); name.textContent=(rallyMode?(n+1)+'. ':'')+s.name+' · '+(th.len/1000).toFixed(1).replace('.',',')+' km';
    const sub=document.createElement('small'); sub.textContent=s.sub; const best=store.get('best_'+s.id,null), jb=store.get('jump_'+s.id,0), em=document.createElement('small'); em.textContent=(best?'Paras '+fmt(best.t):'')+(jb?(best?' · ':'')+'hyppy '+Math.round(jb)+' m':'');
    b.append(th.cv.cloneNode(true),name,sub,em); b.firstChild.getContext('2d').drawImage(th.cv,0,0); sb.appendChild(b); });
  $('#stageLbl').textContent=rallyMode?'Rallin erikoiskokeet':'Erikoiskoe · '+RALLIES[opts.rally].name;
  // autot
  const cb=$('#cars'); cb.innerHTML='';
  for(const c of CARS){ const open=isOpen(c.id), b=document.createElement('button'); b.className='opt car'; b.dataset.v=c.id; b.setAttribute('aria-pressed',String(c.id===opts.car)); b.disabled=false; b.classList.toggle('locked',!open);
    const n=document.createElement('span'); n.textContent=c.name; const sm=document.createElement('small'); sm.textContent=c.era+' · '+DRIVE[c.drive];
    b.append(n,sm); if(open){ const st=document.createElement('div'); st.className='stats'; st.append(bar('Teho',c.power/360),bar('Pito',(c.grip-.9)/.28),bar('Ketteryys',(c.turn-.9)/.3),bar('Paino',c.mass/1.4)); b.appendChild(st); const ds=document.createElement('small'); ds.className='desc'; ds.textContent=c.desc; b.appendChild(ds); }
    else { const lk=document.createElement('small'); lk.className='desc'; lk.textContent='Lukittu. '+c.unlock; b.appendChild(lk); }
    cb.appendChild(b); }
  $('#oGas').textContent='Kaasu: '+(opts.autoGas?'automaattinen':'nappi'); $('#oSteer').textContent='Ohjaus: '+(opts.slide?'liuku':'napit');
  $('#oDmg').textContent='Vauriot: '+(opts.damage?'päällä':'pois'); $('#oSound').textContent='Äänet: '+(opts.sound?'päällä':'pois'); $('#oVoice').textContent='Kartanlukija: '+(opts.voice?'puhuu':'vain kuva');
  $('#bG').hidden=opts.autoGas; $('#slide').hidden=!opts.slide; $('#bL').hidden=$('#bR').hidden=opts.slide;
  $('#bB').style.right=opts.autoGas?'0':''; $('#bH').style.bottom=opts.autoGas?'calc(min(17vw,80px) + 18px)':'';
  renderDuo();
}
function prepare(i,then){ $('#panel').hidden=false; $('#panel>div').innerHTML='<h2>Ladataan erikoiskoetta</h2>'; setTimeout(()=>{ loadStage(i); $('#panel').hidden=true; then(); },30); }
$('#modes').onclick=(e)=>{ const b=e.target.closest('button'); if(!b)return; opts.mode=b.dataset.v; save(); net.send({duo:opts.mode==='duo'?1:null}); netRefresh(); renderMenu(); };
$('#stages').onclick=(e)=>{ const b=e.target.closest('button'); if(!b||opts.mode==='rally')return; opts.stage=+b.dataset.v; save(); renderMenu(); prepare(opts.stage,()=>{}); };
$('#rallies').onclick=(e)=>{ const b=e.target.closest('button'); if(!b)return; opts.rally=+b.dataset.v; opts.stage=rallyStages(opts.rally)[0]; save(); renderMenu(); prepare(opts.stage,()=>{}); };
$('#cars').onclick=(e)=>{ const b=e.target.closest('button'); if(!b)return; const id=b.dataset.v; if(!isOpen(id)){ return; } opts.car=id; save(); net.send({car:id}); setModel('me',carById(id),'7'); myCar.visible=true; renderMenu(); };
$('#levels').onclick=(e)=>{ const b=e.target.closest('button'); if(!b)return; opts.level=+b.dataset.v; save(); renderMenu(); };
$('#oGas').onclick=()=>{opts.autoGas=!opts.autoGas;save();renderMenu();}; $('#oSteer').onclick=()=>{opts.slide=!opts.slide;save();renderMenu();};
$('#oDmg').onclick=()=>{opts.damage=!opts.damage;save();renderMenu();};
$('#oSound').onclick=()=>{opts.sound=!opts.sound;save();Sound.init();Sound.setOn(opts.sound);renderMenu();}; $('#oVoice').onclick=()=>{opts.voice=!opts.voice;save();Sound.init();Sound.setOn(opts.sound); renderMenu(); if(opts.voice) setTimeout(()=>Sound.sayKeys(['o3','sitten','v5'],'oikea kolme, sitten vasen viisi'),150); };
$('#go').onclick=()=>{ Sound.setOn(opts.sound); Sound.init();
  try{ const r=document.documentElement.requestFullscreen; if(r&&matchMedia('(pointer:coarse)').matches) r.call(document.documentElement).catch(()=>{}); }catch(e){}
  if(opts.mode==='duo') duoStart(); else if(opts.mode==='rally') startRally(); else prepare(opts.stage,()=>newRace(opts.mode)); };
// vieraan puhelimen äänet saa päälle vain kosketuksesta
window.addEventListener('pointerdown',()=>{ if(opts.sound) Sound.init(); },{once:true});

// ---------- nuotit ----------
const pctx=$('#pace canvas').getContext('2d');
function drawNote(n){
  const g=pctx; g.clearRect(0,0,96,96); g.strokeStyle='#0e1512'; g.fillStyle='#0e1512'; g.lineWidth=10; g.lineCap='round'; g.lineJoin='round';
  if(n.dir===0){ g.beginPath(); g.moveTo(8,70); g.quadraticCurveTo(48,6,88,70); g.stroke(); return; }
  const bend={neula:2.8,'1':1.9,'2':1.55,'3':1.25,'4':.95,'5':.65,'6':.4}[n.g];
  let x=48-n.dir*(n.g==='neula'?18:bend*8), y=90, a=0; g.beginPath(); g.moveTo(x,y); y-=28; g.lineTo(x,y);
  for(let i=0;i<10;i++){ a+=bend/10; x+=Math.sin(a)*n.dir*(n.g==='neula'?5.6:5); y-=Math.cos(a)*(n.g==='neula'?5.6:5); g.lineTo(x,y); } g.stroke();
  g.save(); g.translate(x,y); g.rotate(a*n.dir); g.beginPath(); g.moveTo(0,-14); g.lineTo(13,5); g.lineTo(-13,5); g.fill(); g.restore();
}
function paceUpdate(g){
  const notes=track.notes, i=g.me.idx, sp=Math.hypot(g.me.vx,g.me.vz);
  while(g.noteAt<notes.length&&notes[g.noteAt].i<i-4) g.noteAt++;
  const n=notes[g.noteAt], el=$('#pace');
  if(!n||(n.i-i)*STEP>130){ el.hidden=true; return; }
  const dist=Math.max(0,Math.round((n.i-i)*STEP/10)*10), nx=notes[g.noteAt+1], then=nx&&(nx.i-n.i)*STEP<70?'sitten '+nx.text:'';
  if(el.hidden||g.shown!==n){ g.shown=n; el.hidden=false; drawNote(n); el.querySelector('b').textContent=n.text; }
  el.querySelector('span').textContent=(dist?dist+' m':'nyt')+(then?' · '+then:'');
  if(opts.voice&&g.said!==n&&(n.i-i)*STEP<Math.max(45,sp*2.3)){ g.said=n; Sound.sayKeys([...n.voice,...(then?['sitten',...nx.voice]:[])], n.text+(then?', '+then:'')); }
}

// ---------- simulaatio ----------
const DT=1/120; let acc=0, lastT=performance.now(), menuS=0, hudT=0;
function simulate(g,inp){
  const me=g.me;
  if(g.state==='count'){
    const before=Math.ceil(g.count-.8); g.count=g.goAt?(g.goAt-performance.now())/1000+.8:g.count-DT; const after=Math.ceil(g.count-.8);
    if(after!==before&&after<=3){ if(after>0){ $('#msg').textContent=after; Sound.beep(520,.18); } }
    if(g.count<=.8){ g.state='race'; $('#msg').textContent='AJA!'; Sound.beep(1040,.45); }
    return;
  }
  if(g.state==='wait') return;
  const racing=g.state==='race';
  if(racing){ g.t+=DT; if(g.t>.8&&$('#msg').textContent==='AJA!') $('#msg').textContent=''; }
  const mi=racing?inp:{steer:clamp(-me.lat*.08,-.4,.4),throttle:0,brake:Math.hypot(me.vx,me.vz)>1?.55:0,hand:false};
  stepCar(me,mi,track,DT); hitStatic(me,world.obstacles);
  if(me.jump>0){ showJump(me.jump,g); me.jump=0; }
  if(Math.abs(me.lat)>42){ me.offT+=DT; if(me.offT>.8){ resetCar(me,track); toast('Takaisin tielle'); } } else me.offT=0;
  const f=g.foe;
  if(f&&g.mode==='cpu'){
    const gap=(f.idx-me.idx)*STEP, lv=opts.level; let pw=AI_TUNE[lv].power;
    // helpot tasot hellittävät kun ne ovat edellä, kovat tasot ottavat kiinni eivätkä hellitä
    if(lv===0){ if(gap>70) pw*=.9; else if(gap<-70) pw*=1.08; } else pw*=1+clamp((-gap-20)/180,0,.12)*[0,.6,1,1.3][lv];
    f.power=pw; f.grip=AI_TUNE[lv].grip;
    // kovat vastustajat hakevat kylkeä ja töniä kun olette rinnakkain
    const bias=Math.abs(gap)<9?(lv>=2?clamp((me.lat-f.lat)*(lv===3?1.4:1),-2,2):lv===0?clamp((f.lat-me.lat),-1,1):0):0;
    const ai=f.idx>=track.finish?{steer:aiInput(f,track,f.prof,0).steer,throttle:0,brake:Math.hypot(f.vx,f.vz)>1?.6:0,hand:false}:aiInput(f,track,f.prof,bias);
    stepCar(f,ai,track,DT); hitStatic(f,world.obstacles);
    if(g.state==='done') g.after=(g.after||0)+DT;
    if(!f.done&&f.idx>=track.finish){ f.done=true; f.time=g.t+(g.after||0); }
    f.stuck=(Math.hypot(f.vx,f.vz)<2.5&&g.t>3&&!f.done)||Math.abs(f.lat)>14?f.stuck+DT:0;
    if(f.stuck>1.6){ resetCar(f,track); f.stuck=0; }
    const h=hitCars(me,f,.5,.5); if(h&&h.j>3){ fx.burst((me.x+f.x)/2,me.y,(me.z+f.z)/2); }
  }
  if(f&&g.mode==='duo'&&f.net&&g.t>.3){
    const h=hitCars(me,f,.6,0);
    if(h){ g.lastContact=g.t;
      if(h.j>1.8&&g.t-g.lastHitSent>.35){ g.lastHitSent=g.t; net.send({hit:{k:++g.hitN+net.raceN,x:-h.ix,z:-h.iz,w:h.wb}}); fx.burst((me.x+f.x)/2,me.y,(me.z+f.z)/2); } }
  }
  if(racing){
    if(g.mode==='time'){ g.recT-=DT; if(g.recT<=0){ g.recT+=.1; g.rec.push([+me.x.toFixed(2),+me.y.toFixed(2),+me.z.toFixed(2),+me.h.toFixed(3)]); } }
    const q=Math.floor((me.idx-track.start)/(track.finish-track.start)*4);
    if(q>g.splits.length&&q<4){ g.splits.push(g.t);
      let ref=null; if(g.best&&g.best.splits) ref=g.t-g.best.splits[q-1];
      if(ref!==null){ $('#delta').textContent=(ref<=0?'−':'+')+Math.abs(ref).toFixed(2); $('#delta').style.color=ref<=0?'var(--go)':'var(--stop)'; }
      else if(f) { const gap=(me.idx-f.idx)*STEP; $('#delta').textContent=(gap>=0?'Johdat ':'Jäljessä ')+Math.abs(gap).toFixed(0)+' m'; $('#delta').style.color=gap>=0?'var(--go)':'var(--stop)'; } }
    if(me.idx>=track.finish){ g.state='done'; me.done=true; g.finT=0; $('#msg').textContent='MAALI'; Sound.beep(880,.5);
      if(g.mode==='duo') net.send({fin:{n:net.raceN,t:+g.t.toFixed(3)}}); }
    const p=track.pts[me.idx], back=me.vx*Math.sin(p.h)+me.vz*Math.cos(p.h)<-3;
    g.wrongT=back?g.wrongT+DT:0; if(g.wrongT>1){ toast('Väärä suunta',.3); }
  }
}
function showJump(len,g){ const id='jump_'+STAGES[stageIdx].id, rec=store.get(id,0), isRec=len>rec&&len>10; if(isRec) store.set(id,len);
  g.bestJump=Math.max(g.bestJump,len); const el=$('#jump'); el.firstElementChild.textContent=Math.round(len)+' m'; el.lastElementChild.textContent=isRec?'Radan hyppyennätys':'Hyppy'; el.hidden=false; el.style.animation='none'; void el.offsetWidth; el.style.animation=''; g.jumpT=3; }
const slopeAt=(c)=>{ const p=track.pts, i=c.idx, a=p[Math.max(0,i-1)], b=p[Math.min(track.N-1,i+1)]; return -Math.atan((b.y-a.y)/(2*STEP))*Math.cos(c.h-p[i].h); };
const groundAt=(c)=>track.project(c.x,c.z,c.idx).y;
function chaseCam(g,dt){
  const c=g.me, sp=Math.hypot(c.vx,c.vz);
  const velH=sp>6&&c.u>0?Math.atan2(c.vx,c.vz):c.h;
  let target=c.h+Math.atan2(Math.sin(velH-c.h),Math.cos(velH-c.h))*.55;
  g.camH+=Math.atan2(Math.sin(target-g.camH),Math.cos(target-g.camH))*Math.min(1,dt*5.5);
  const sh=g.shake, jx=(Math.random()-.5)*sh, jy=(Math.random()-.5)*sh;
  if(opts.cam===2){ const fxh=Math.sin(c.h), fzh=Math.cos(c.h);
    camera.position.set(c.x+fxh*.5+jx*.3, c.y+1.62+jy*.3, c.z+fzh*.5); camera.lookAt(c.x+fxh*14, c.y+1.2-slopeAt(c)*13, c.z+fzh*14); }
  else { const d=opts.cam?11:6.6, hh=opts.cam?4.6:2.7, fxh=Math.sin(g.camH), fzh=Math.cos(g.camH);
    const y=c.y+hh; g.camY=g.camY===undefined?y:g.camY+(y-g.camY)*Math.min(1,dt*(c.air?3:9));
    const px=c.x-fxh*d, pz=c.z-fzh*d, gy=track.project(px,pz,c.idx).y;
    camera.position.set(px+jx, Math.max(g.camY,gy+1.3)+jy, pz); camera.lookAt(c.x+fxh*5, c.y+1.15, c.z+fzh*5); }
  const portrait=camera.aspect<1;
  const fov=(portrait?76:58)+Math.min(18,sp*.38);
  camera.fov+=(fov-camera.fov)*Math.min(1,dt*3); camera.updateProjectionMatrix();
}
function frame(now){
  requestAnimationFrame(frame);
  const dt=clamp((now-lastT)/1000,0,.25); lastT=now;
  if(!world) return;
  const g=G_;
  if(!g){ // valikon taustalla lennetään reittiä pitkin, valittu auto pyörii oikealla
    menuS=(menuS+dt*7)%((track.N-50)*STEP); const i=Math.floor(menuS/STEP), t=menuS/STEP-i, a=track.pts[i], b=track.pts[i+1], c=track.pts[i+16], wide=camera.aspect>1.25;
    camera.position.set(a.x+(b.x-a.x)*t, a.y+(b.y-a.y)*t+(wide?2.5:6), a.z+(b.z-a.z)*t);
    const lx=-Math.cos(a.h)*(wide?-20:0), lz=Math.sin(a.h)*(wide?-20:0); camera.lookAt(c.x+lx,c.y+(wide?1.4:2),c.z+lz); camera.fov=62; camera.updateProjectionMatrix();
    if(myCar){ myCar.visible=wide; if(wide){ const q=track.pts[Math.min(track.N-1,i+6)], ox=-Math.cos(q.h)*3, oz=Math.sin(q.h)*3;
        myCar.position.set(q.x+ox,q.y,q.z+oz); myCar.rotation.set(0,q.h+Math.PI*.78+Math.sin(now*.0006)*.55,0); } }
  } else {
    const inp=readInput();
    if(!g.paused){
      if(g.foe&&g.mode==='duo') remoteUpdate(g.foe,dt);
      acc+=dt; let n=0, imp=0, land=0; while(acc>=DT&&n<30){ simulate(g,inp); acc-=DT; n++;
        imp=Math.max(imp,g.me.impact); land=Math.max(land,g.me.landed); g.me.impact=0; if(g.me.landed>0){g.me._l=g.me.landed;} g.me.landed=0; if(g.foe&&g.mode==='cpu'){ if(g.foe.landed>0)g.foe._l=g.foe.landed; g.foe.landed=0; g.foe.impact=0; } }
      if(n===30) acc=0;
      Sound.thump(Math.max(imp,land*.7));
      g.shake=Math.max(g.shake*Math.pow(.02,dt), imp*.7, land*.4);
      const me=g.me, sp=Math.hypot(me.vx,me.vz), off=Math.abs(me.lat)>track.def.hw+.6;
      if(off&&sp>8&&!me.air) g.shake=Math.max(g.shake,.07);
      me.landed=me._l||0; me._l=0; myCar.userData.update(me,groundAt(me),slopeAt(me),dt); fx.car(me,'me',track,dt); me.landed=0;
      if(g.foe){ const f=g.foe; f.landed=f._l||0; f._l=0; foeCar.userData.update(f,groundAt(f),slopeAt(f),dt); fx.car(f,'foe',track,dt); f.landed=0; }
      if(g.mode==='time'&&g.best&&g.best.rec&&g.state!=='count'){ const k=g.t*10, i=Math.floor(k), a=g.best.rec[i], b=g.best.rec[i+1];
        ghostCar.visible=!!(a&&b)&&Math.hypot(a[0]-me.x,a[2]-me.z)>3.5;
        if(a&&b){ const t=k-i; ghostCar.position.set(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t); ghostCar.rotation.y=a[3]+(b[3]-a[3])*t; } }
      fx.update(dt);
      Sound.engine(g.state==='count'?(inp.throttle&&!opts.autoGas?.7:.3+Math.random()*.05):me.rpm, g.state==='race'?inp.throttle:.2, sp, me.slip, surfaceAt(track,me)==='asphalt'&&!off, me.air, me.spec.sound);
      if(g.mode==='duo'&&(g.state==='race'||g.state==='done')&&now-g.sent>50){ g.sent=now;
        net.send({c:[me.x,me.y,me.z,me.h,me.vx,me.vz,me.w,me.steer,me.idx,me.air?1:0,me.slip,++g.seq].map(v=>Math.round(v*1000)/1000)}); }
      if(g.jumpT>0){ g.jumpT-=dt; if(g.jumpT<=0) $('#jump').hidden=true; }
      if(g.toastT>0){ g.toastT-=dt; if(g.toastT<=0) $('#toast').hidden=true; }
      if(g.state==='done'&&g.finT>=0){ g.finT+=dt; const wait=g.mode==='cpu'&&g.foe&&!g.foe.done&&(g.after||0)<60; if(g.finT>1.6&&wait) $('#msg').textContent='Odotetaan tietokonetta…'; if(g.finT>1.6&&!wait){ g.finT=-1; $('#msg').textContent=''; showResults(); } }
      { const dm=me.dmg, on=me.dmgOn; $('#dmg').hidden=!on; if(on){ const box=$('#dmg').children; let k=0; for(const key of ['e','s','b','j']){ const el=box[k++], v=dm[key]; el.firstChild.style.width=Math.round(v*100)+'%'; el.className=v>.6?'bad':v>.3?'mid':''; if(v>.3&&!g.warned[key]){ g.warned[key]=1; toast(DMG_NAMES[key]+' vaurioitunut',2.5); } } } }
      hudT+=dt; if(hudT>.06){ hudT=0;
        $('#time').textContent=fmt(g.t); $('#speed b').textContent=Math.round(sp*3.6); $('#speed span').textContent='km/h · vaihde '+(me.u<-.5?'R':me.gear);
        const dots=$('#bar').children, pr=(c)=>clamp((c.idx-track.start)/(track.finish-track.start),0,1)*100+'%';
        if(g.foe){ dots[0].style.bottom=pr(g.foe); dots[1].style.bottom=pr(me); } else { dots[0].style.bottom=pr(me); if(dots[1]) dots[0].hidden=true, dots[1].style.bottom=pr(me); }
        if(g.state==='race') paceUpdate(g); else $('#pace').hidden=true;
        if(g.state==='wait') $('#msg').textContent=''; }
      chaseCam(g,dt);
    }
  }
  snowUpdate(dt,0);
  world.sky.position.set(camera.position.x,camera.position.y*.6,camera.position.z);
  fx.mat.uniforms.scale.value=renderer.domElement.height/(2*Math.tan(camera.fov*Math.PI/360));
  renderer.render(scene,camera);
}
Sound.setOn(opts.sound);
if(!STAGES[opts.stage]) opts.stage=0;
setModel('me',carById(opts.car),'7');
opts.rally=Math.max(0,RALLIES.findIndex(r=>r.id===STAGES[opts.stage].rally));
renderMenu(); loadStage(opts.stage); requestAnimationFrame(frame); initRoom();
window.__ralli={get game(){return G_;}, get track(){return track;}, get rally(){return rally;}, unlocked:()=>unlocked, Sound, net, renderer};
