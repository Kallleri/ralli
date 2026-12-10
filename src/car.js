// ---- Autot (omia, kuvitteellisia malleja eri vuosikymmeniltä), pöly ja renkaanjäljet
// Jokaisella mallilla oma sivuprofiili: runko ja ohjaamo [pituus, korkeus]
const SHAPES={
 hatch:{body:[[-1.95,.42],[-1.55,.34],[1.6,.34],[2,.45],[2,.72],[1.7,.86],[.8,.98],[-1.75,1.04],[-1.98,.86]],cab:[[-1.78,1.0],[-1.5,1.55],[-.1,1.58],[.85,.98]],w:1.78,cw:1.55,wr:.38,tx:.86,wf:1.28,wb:1.25,flare:.06,wing:{z:-1.72,y:1.8,w:1.72,h:.07,pl:true},lights:'rect',rl:3,stripe:1},
 pikku:{body:[[-1.52,.28],[-1.3,.24],[1.3,.24],[1.52,.3],[1.53,.6],[1.4,.76],[.58,.82],[-1.42,.84],[-1.53,.66]],cab:[[-1.38,.82],[-1.28,1.34],[.3,1.36],[.52,.82]],w:1.42,cw:1.3,wr:.25,tx:.67,wf:.95,wb:.95,bev:.07,lights:'round',hy:.56,chrome:true,rl:4,roofAcc:true,stripe:3,flare:.05},
 coupe:{body:[[-2.1,.4],[-1.7,.3],[1.7,.3],[2.1,.4],[2.1,.62],[1.2,.8],[.7,.88],[-1.5,.98],[-2.1,.86]],cab:[[-1.45,.94],[-.95,1.34],[.2,1.36],[.88,.9]],w:1.66,cw:1.4,wr:.33,tx:.77,wf:1.35,wb:1.3,flare:.04,duck:true,lights:'round',rl:2,stripe:2,hood:true},
 sedan60:{body:[[-1.98,.34],[-1.6,.26],[1.5,.26],[1.92,.36],[1.98,.6],[1.62,.78],[.8,.88],[-1.4,.9],[-1.98,.68]],cab:[[-1.62,.88],[-.95,1.46],[.12,1.48],[.78,.88]],w:1.6,cw:1.42,wr:.3,tx:.75,wf:1.22,wb:1.2,bev:.16,lights:'round',hy:.6,chrome:true,rl:2,roofRack:true},
 box80:{body:[[-2.2,.42],[-1.9,.32],[1.9,.32],[2.2,.42],[2.2,.7],[1.95,.8],[1.1,.86],[-1.95,.96],[-2.2,.88]],cab:[[-1.9,.95],[-1.45,1.4],[-.05,1.42],[.95,.88]],w:1.74,cw:1.5,wr:.35,tx:.84,wf:1.3,wb:1.3,flare:.12,wing:{z:-2.05,y:1.3,w:1.5,h:.06,pl:true},lights:'rect',rl:4,stripe:1,bev:.05,hood:true},
 groupb:{body:[[-2,.4],[-1.5,.3],[1.5,.3],[1.95,.42],[1.95,.7],[1.3,.8],[.6,.95],[-2,1.05],[-2.05,.85]],cab:[[-1,1.0],[-.62,1.5],[.1,1.52],[.78,.96]],w:1.92,cw:1.5,wr:.38,tx:.94,wf:1.18,wb:1.3,flare:.12,wing:{z:-2,y:1.75,w:1.86,h:.09,pl:true,high:true},lights:'rect',rl:2,engine:true,split:true,stripe:1},
 gt:{body:[[-2.1,.36],[-1.6,.28],[1.7,.28],[2.1,.36],[2.1,.52],[1.4,.62],[.5,.9],[-1.8,.95],[-2.1,.8]],cab:[[-1,.88],[-.5,1.24],[.3,1.25],[.66,.92]],w:1.72,cw:1.4,wr:.33,tx:.8,wf:1.35,wb:1.3,flare:.06,popups:true,duck:true,rl:2,stripe:2,hood:true,bev:.07},
 sedan70:{body:[[-2.35,.52],[-1.9,.42],[1.9,.42],[2.3,.52],[2.35,.82],[1.8,.95],[1,1],[-1.9,1.05],[-2.35,.95]],cab:[[-1.55,1.02],[-1.3,1.62],[.2,1.65],[.92,1.0]],w:1.78,cw:1.55,wr:.38,tx:.86,wf:1.45,wb:1.45,lift:.1,bullbar:true,roofRack:true,snorkel:true,mudflaps:true,lights:'rect',rl:4},
 sedan90:{body:[[-2.2,.4],[-1.8,.3],[1.8,.3],[2.2,.42],[2.2,.7],[1.7,.84],[.9,.92],[-1.8,1],[-2.2,.88]],cab:[[-1.6,.98],[-1.3,1.5],[-.1,1.54],[.82,.94]],w:1.78,cw:1.52,wr:.36,tx:.88,wf:1.33,wb:1.35,flare:.07,wing:{z:-2.05,y:1.45,w:1.76,h:.08,pl:true,high:true},scoop:true,lights:'rect',rl:3,stripe:1}
};
let _env=null;
function ENV(){ if(_env) return _env; const mk=(f)=>{ const c=document.createElement('canvas'); c.width=c.height=64; f(c.getContext('2d')); return c; };
  const side=mk(x=>{ const gr=x.createLinearGradient(0,0,0,64); gr.addColorStop(0,'#5f8fc4'); gr.addColorStop(.45,'#d6e6f2'); gr.addColorStop(.5,'#3c4a35'); gr.addColorStop(.58,'#273022'); gr.addColorStop(1,'#6a5a44'); x.fillStyle=gr; x.fillRect(0,0,64,64);
    x.fillStyle='#1f2a1c'; for(let i=0;i<9;i++){ const h=6+((i*37)%9); x.fillRect(i*7.4,32-h,5,h); } });
  const top=mk(x=>{ const gr=x.createRadialGradient(32,32,2,32,32,46); gr.addColorStop(0,'#fff6e0'); gr.addColorStop(.5,'#8fb4de'); gr.addColorStop(1,'#5f8fc4'); x.fillStyle=gr; x.fillRect(0,0,64,64); });
  const bot=mk(x=>{ x.fillStyle='#5a4c38'; x.fillRect(0,0,64,64); });
  _env=new THREE.CubeTexture([side,side,top,bot,side,side]); _env.needsUpdate=true; return _env; }
let _glow=null; function GLOW(){ if(_glow) return _glow; _glow=canvasTex(64,64,(c)=>{ const g=c.createRadialGradient(32,32,1,32,32,31); g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(.35,'rgba(255,255,255,.45)'); g.addColorStop(1,'rgba(255,255,255,0)'); c.fillStyle=g; c.fillRect(0,0,64,64); }); return _glow; }
function carModel(spec, number){
  const S=SHAPES[spec.shape]||SHAPES.hatch, [main,accent]=spec.paint;
  const g=new THREE.Group(), body=new THREE.Group(); body.position.y=S.lift||0; g.add(body);
  const paint=new THREE.MeshPhongMaterial({color:main,shininess:110,specular:'#aaa',envMap:ENV(),reflectivity:.3,combine:THREE.MixOperation}), acc=new THREE.MeshPhongMaterial({color:accent,shininess:70}),
    blk=new THREE.MeshLambertMaterial({color:'#15171a'}), glass=new THREE.MeshPhongMaterial({color:'#0d1a28',shininess:180,specular:'#e6f1ff',transparent:true,opacity:.58,depthWrite:false,envMap:ENV(),reflectivity:.55,combine:THREE.MixOperation}),
    rimM=new THREE.MeshPhongMaterial({color:spec.rim,shininess:80}), head=new THREE.MeshBasicMaterial({color:'#fff6d2'}), tail=new THREE.MeshBasicMaterial({color:'#8e1410'}), glowM=()=>new THREE.SpriteMaterial({map:GLOW(),color:'#ffffff',blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}),
    chr=new THREE.MeshPhongMaterial({color:'#cfd3d8',shininess:120,specular:'#fff',envMap:ENV(),reflectivity:.6,combine:THREE.MixOperation}), amber=new THREE.MeshBasicMaterial({color:'#ffe9a8'});
  function extr(pts,width,mat,bev){ const sh=new THREE.Shape(); pts.forEach((p,i)=>i?sh.lineTo(p[0],p[1]):sh.moveTo(p[0],p[1]));
    const geo=new THREE.ExtrudeGeometry(sh,{depth:width-2*bev,bevelEnabled:true,bevelSize:bev,bevelThickness:bev,bevelSegments:3});
    geo.translate(0,0,-(width-2*bev)/2); geo.rotateY(-Math.PI/2); const m=new THREE.Mesh(geo,mat); body.add(m); return m; }
  const box=(w,h,l,x,y,z,m,par)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,l),m); b.position.set(x,y,z); (par||body).add(b); return b;};
  const cyl=(r,len,x,y,z,m,axis)=>{ const geo=new THREE.CylinderGeometry(r,r,len,14); if(axis==='x')geo.rotateZ(Math.PI/2); else if(axis==='z')geo.rotateX(Math.PI/2); const b=new THREE.Mesh(geo,m); b.position.set(x,y,z); body.add(b); return b; };
  const bev=S.bev||.08, W=S.w, front=S.body[3][0], rear=S.body[0][0], noseY=S.body[3][1]+(S.body[4][1]-S.body[3][1])*.5;
  extr(S.body,W,paint,bev);
  const cabYs=S.cab, cabW=S.cw;
  extr(cabYs,cabW,glass,.05);
  { const rf=cabYs[1][1], bel=S.body[5][1], cz=(cabYs[1][0]+cabYs[2][0])/2, cl=cabYs[2][0]-cabYs[1][0]-.12;
    box(cabW-.12,rf-bel-.06,cl,0,(rf+bel)/2,cz,new THREE.MeshLambertMaterial({color:'#0b0c0e'}));
    const helm=new THREE.MeshPhongMaterial({color:'#f2f2f2',shininess:90}), visor=new THREE.MeshPhongMaterial({color:'#111',shininess:200,specular:'#fff'});
    for(const s of [-1,1]){ const hy=Math.min(rf-.3,bel+.62); const h=new THREE.Mesh(new THREE.SphereGeometry(.16,14,10),helm); h.position.set(s*cabW*.23,hy,cz-.05); body.add(h);
      const v=new THREE.Mesh(new THREE.SphereGeometry(.125,10,8,0,Math.PI*2,Math.PI*.3,Math.PI*.3),visor); v.position.set(s*cabW*.23,hy-.01,cz+.06); v.scale.z=.8; body.add(v);
      box(.42,.4,.12,s*cabW*.23,bel+.28,cz-.36,blk); }
    for(const s of [-1,1]) box(.04,.04,cl*.9,s*(cabW/2-.1),rf-.1,cz,chr); } // häkkiputki
  // katto maalattuna, pilarit
  const roofA=cabYs[1], roofB=cabYs[2]; extr([[roofA[0]+.12,roofA[1]-.04],[roofA[0]+.2,roofA[1]+.06],[roofB[0]-.1,roofB[1]+.06],[roofB[0]+.06,roofB[1]-.04]],cabW+.02,S.roofAcc?acc:paint,.04);
  for(const s of [-1,1]){ // B-pilari ja ovien raot
    box(.05,(roofA[1]-S.body[5][1])*.9,.07,s*(cabW/2),(roofA[1]+S.body[5][1])/2+.04,(roofA[0]+roofB[0])/2,paint);
    box(.02,.55,.03,s*(W/2+.005),.62,(roofA[0]+roofB[0])/2,blk); box(.03,.6,.03,s*(W/2+.01),.66,(front-.9),blk);
    box(.03,.14,.2,s*(W/2+.02),.82,front-1.0,blk); // kahva
    // peilit
    box(.13,.1,.2,s*(cabW/2+.1),S.body[5][1]+.18,cabYs[3][0]-.35,blk); }
  // etu: puskuri, ritilä, valot
  const frontX=front-.02;
  box(W*.9,.1,.1,0,S.body[3][1]+.02,front,blk); box(W*.58,.2,.06,0,noseY-.14,front+.0,blk);
  if(S.chrome){ box(W*.96,.07,.09,0,S.body[3][1]-.04,front+.06,chr); box(W*.96,.07,.09,0,S.body[0][1]+.02,rear-.06,chr); }
  const hy=S.hy||S.body[4][1]-.1;
  if(S.lights==='round'){ for(const s of [-1,1]){ const l=new THREE.Mesh(new THREE.SphereGeometry(.15,12,8),head); l.position.set(s*W*.34,hy,front-.04); l.scale.z=.55; body.add(l); const r=new THREE.Mesh(new THREE.TorusGeometry(.16,.025,6,14),chr); r.position.set(s*W*.34,hy,front-.02); body.add(r); } }
  else if(S.popups){ for(const s of [-1,1]){ box(.34,.07,.3,s*W*.32,S.body[5][1]-.06,front-1.0,head).rotation.x=-.5; box(.38,.1,.06,s*W*.32,S.body[4][1]-.2,front-.02,head); } }
  else { for(const s of [-1,1]){ box(W*.24,.12,.06,s*W*.3,hy,front-.03,head); box(W*.24,.04,.07,s*W*.3,hy+.1,front-.03,blk); } }
  // ralli-lisävalot
  for(let i=0;i<(S.rl||0);i++){ const x=(i-(S.rl-1)/2)*(S.rl>3?.26:.34); const yy=S.lights==='round'||S.chrome?S.body[3][1]+.12:noseY+.06;
    const l=cyl(.09,.1,x*(S.rl===2?1.2:1),yy,front+.02,amber,'z'); const rm=cyl(.105,.05,x*(S.rl===2?1.2:1),yy,front+.0,blk,'z'); }
  // takavalot
  for(const s of [-1,1]){ box(.2,.2,.06,s*(W*.36),S.body[8][1]+.06,rear+.0,tail); box(.3,.07,.07,s*W*.33,S.body[0][1]+.02,rear+.03,blk); }
  const hl=[],tl=[];
  for(const s of [-1,1]){ const a=new THREE.Sprite(glowM()); a.position.set(s*W*.3,hy,front+.12); a.scale.set(.9,.9,1); a.material.opacity=.55; body.add(a); hl.push(a);
    const b=new THREE.Sprite(glowM()); b.material.color.set('#ff2a18'); b.position.set(s*W*.36,S.body[8][1]+.06,rear-.1); b.scale.set(.8,.8,1); b.material.opacity=0; body.add(b); tl.push(b); }
  const dentM=new THREE.MeshBasicMaterial({color:'#0a0806',transparent:true,opacity:0,depthWrite:false}), dentR=dentM.clone();
  box(W*.98,.4,.06,0,noseY-.06,front+.075,dentM); box(W*.98,.3,.06,0,S.body[8][1]-.02,rear-.075,dentR);
  // vetokoukku ja pakoputki
  cyl(.045,.4,W*.3,.34,rear-.1,blk,'z');
  // sivuraidat ja numerolaatat
  const ac=acc;
  if(S.stripe===1){ for(const s of [-1,1]){ box(.03,.14,rear*-.0+ (front-rear)*.78,s*(W/2+.012),.64,(front+rear)/2,ac); box(.032,.05,(front-rear)*.7,s*(W/2+.015),.5,(front+rear)/2,ac); } }
  if(S.stripe===2){ box(.34,.012,front-rear-.4,0,S.body[4][1]+.02,(front+rear)/2+.1,ac).position.y=S.body[5][1]*.96; box(.2,.012,1.1,0,cabYs[2][1]+.07,(cabYs[1][0]+cabYs[2][0])/2,ac); }
  if(S.stripe===3){ for(const x of [-.14,.14]) box(.1,.012,front-.7,x,(S.body[4][1]+S.body[5][1])/2+.07,(front+.7)/2-.05,acc).rotation.x=-.08; }
  if(S.hood) box(W*.55,.01,front-.8,0,(S.body[4][1]+S.body[5][1])/2+.03,(front+.4)/2+.2,blk).rotation.x=-.12;
  if(S.flare) for(const s of [-1,1]) for(const z of [S.wf,-S.wb]) { const f=box(.14,.09,S.wr*2.5,s*(W/2+S.flare*.5),S.wr+.34,z,paint); f.scale.x=1; f.rotation.z=s*.12; }
  if(S.engine){ for(const s of [-1,1]) box(.5,.03,.9,s*.38,1.07,-1.45,blk); box(1.2,.06,.8,0,1.1,-1.5,paint); }
  if(S.split) box(W*.9,.05,.3,0,.3,front+.12,blk);
  if(S.duck) box(W*.82,.05,.34,0,S.body[8][1]+.15,rear+.12,paint).rotation.x=.18;
  if(S.scoop) box(.34,.12,.5,0,cabYs[2][1]+.12,0,blk);
  if(S.wing){ const wg=S.wing; box(wg.w,wg.h,.42,0,wg.y,wg.z,ac); if(wg.pl) for(const s of [-1,1]){ box(.04,.26,.5,s*wg.w/2,wg.y+.03,wg.z,blk); if(wg.high) box(.06,wg.y-S.body[0][1]-.5,.1,s*.55,(wg.y+S.body[0][1]+.5)/2-.1,wg.z+.1,blk); } }
  if(S.bullbar){ for(const s of [-1,1]){ cyl(.035,.55,s*.55,noseY-.12,front+.12,chr).rotation.z=0; cyl(.035,.5,s*.2,noseY-.14,front+.14,chr); } const top=cyl(.035,1.2,0,noseY+.12,front+.14,chr,'x'); const bot=cyl(.035,1.2,0,noseY-.36,front+.14,chr,'x'); }
  if(S.snorkel){ cyl(.05,1.2,W/2-.06,1.2,cabYs[3][0]-.15,blk).rotation.x=.0; box(.1,.1,.18,W/2-.06,1.82,cabYs[3][0]-.18,blk); }
  if(S.roofRack){ const ry=cabYs[2][1]+.12; for(const s of [-1,1]) box(.03,.07,1.0,s*.46,ry,(cabYs[1][0]+cabYs[2][0])/2,chr); box(cabW*.95,.03,.03,0,ry+.03,cabYs[1][0]+.3,chr); box(cabW*.95,.03,.03,0,ry+.03,cabYs[2][0]-.3,chr);
    if(spec.shape!=='pikku'){ cyl(.34,.26,0,ry+.38,cabYs[1][0]+.2,blk,'x').rotation.set(0,0,Math.PI/2); } else box(.5,.2,.7,0,ry+.14,0,blk); }
  if(S.mudflaps) for(const s of [-1,1]) for(const z of [S.wf+.45,-S.wb-.45]) box(.03,.3,.28,s*(W/2-.01),S.wr*.7,z,blk);
  // sivuikkunoiden kiilto
  // numerot ovissa ja katolla
  const nt=canvasTex(128,128,(c)=>{c.fillStyle='#fff';c.beginPath();c.arc(64,64,60,0,6.3);c.fill();c.fillStyle='#111';c.font='900 78px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(number,64,70);});
  const nm=new THREE.MeshBasicMaterial({map:nt,transparent:true});
  for(const s of [-1,1]){ const p=new THREE.Mesh(new THREE.PlaneGeometry(.5,.5),nm); p.position.set(s*(W/2+.03),.78,(roofA[0]+roofB[0])/2-.1); p.rotation.y=s*Math.PI/2; body.add(p); }
  { const lt=canvasTex(256,64,(c)=>{ c.fillStyle='rgba(255,255,255,.95)'; c.font='800 34px sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillText((spec.name||'RALLI').toUpperCase(),128,34); });
    const lm=new THREE.MeshBasicMaterial({map:lt,transparent:true,depthWrite:false});
    for(const s of [-1,1]){ const p=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.28),lm); p.position.set(s*(W/2+.034),.5,rear+1.15); p.rotation.y=s*Math.PI/2; body.add(p); } }
  const hp=new THREE.Mesh(new THREE.PlaneGeometry(.5,.5),nm); hp.position.set(0,S.body[5][1]+.035,(front+cabYs[3][0])/2+.15); hp.rotation.x=-Math.PI/2; body.add(hp);
  // pyörät: rengas, vanne puolikkain pinnoin, pultit, jarrulevy, arch-varjo
  const R=S.wr, tg=new THREE.CylinderGeometry(R,R,R*.82,18).rotateZ(Math.PI/2), rg=new THREE.CylinderGeometry(R*.64,R*.64,R*.86,14).rotateZ(Math.PI/2), hub=new THREE.CylinderGeometry(R*.14,R*.14,R*.9,8).rotateZ(Math.PI/2);
  const wheels=[], disc=new THREE.MeshBasicMaterial({color:'#050607'});
  for(const [sx,z] of [[-1,S.wf],[1,S.wf],[-1,-S.wb],[1,-S.wb]]){ const pivot=new THREE.Group(), spin=new THREE.Group(); pivot.position.set(sx*S.tx,R,z);
    spin.add(new THREE.Mesh(tg,blk), new THREE.Mesh(rg,rimM), new THREE.Mesh(hub,blk));
    for(let k=0;k<5;k++){ const sp=box(R*.9,R*.09,R*.1,sx*R*.43,0,0,rimM,spin); sp.rotation.x=k*Math.PI*2/5; }
    pivot.add(spin); g.add(pivot); wheels.push({pivot,spin,front:z>0,sx});
    const dm=new THREE.Mesh(new THREE.CylinderGeometry(R*.5,R*.5,R*.06,18).rotateZ(Math.PI/2),new THREE.MeshPhongMaterial({color:'#8a8d92',shininess:60})); dm.position.x=sx*R*.3; spin.add(dm);
    const lip=new THREE.Mesh(new THREE.TorusGeometry(R*.64,R*.04,6,18).rotateY(Math.PI/2),chr); lip.position.x=sx*R*.43; spin.add(lip);
    const cal=box(R*.12,R*.3,R*.36,sx*R*.34,R*.3,R*.1,new THREE.MeshPhongMaterial({color:'#c4281c',shininess:60}),pivot);
    const ar=new THREE.Mesh(new THREE.CircleGeometry(R*1.12,18),disc); ar.position.set(sx*(W/2+.012),R+(S.lift||0),z); ar.rotation.y=sx*Math.PI/2; body.add(ar); }
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(W*1.5,(front-rear)*1.25).rotateX(-Math.PI/2), new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,map:canvasTex(64,128,(c)=>{
    c.filter='blur(7px)'; c.fillStyle='rgba(0,0,0,.55)'; c.fillRect(12,14,40,100); })}));
  sh.position.z=(front+rear)/2; g.add(sh);
  g.rotation.order='YXZ'; const baseC=new THREE.Color(main), mudC=new THREE.Color('#6b5236');
  const vis={pitch:0,roll:0,bounce:0,bv:0,spin:0}, lift=S.lift||0;
  g.userData.update=function(c,groundY,slope,dt){
    g.position.set(c.x,c.y,c.z); g.rotation.y=c.h;
    const fx=Math.sin(c.h), fz=Math.cos(c.h), u=c.vx*fx+c.vz*fz;
    vis.pitch+=((c.air?Math.max(-.14,Math.min(.12,-c.vy*.018)):slope)-vis.pitch)*Math.min(1,dt*(c.air?3:12)); g.rotation.x=vis.pitch;
    const lat=c.w*u, soft=1+lift*3; vis.roll+=(Math.max(-.075*soft,Math.min(.075*soft,-lat*.0055*soft))-vis.roll)*Math.min(1,dt*7); body.rotation.z=vis.roll;
    if(c.landed>.05) vis.bv-=c.landed*1.8;
    vis.bv+=(-vis.bounce*160-vis.bv*14)*dt; vis.bounce+=vis.bv*dt; body.position.y=lift+Math.max(-.14,vis.bounce)+(c.air?.04:Math.sin(performance.now()*.05)*Math.min(.012,Math.abs(u)*.0005));
    const D=c.dmg||{e:0,s:0,b:0,j:0}, tot=Math.min(1,(D.e+D.s+D.b+D.j)/2.2);
    c.dirt=Math.min(.55,(c.dirt||0)+Math.abs(u)*dt*.00005); paint.color.copy(baseC).lerp(mudC,c.dirt);
    body.position.y-=D.j*.09; body.rotation.z+=D.j*.035;
    dentM.opacity=Math.min(.85,tot*1.6); dentR.opacity=Math.min(.7,D.j*1.2);
    const br=c.braking||0; tail.color.setHex(br>.1?0xff2a1c:0x8e1410); for(const t of tl) t.material.opacity=br>.1?.9:0; for(const h of hl) h.material.opacity=.45+.15*Math.sin(performance.now()*.01);
    vis.spin+=u*dt/R; for(const w of wheels){ w.spin.rotation.x=vis.spin; if(w.front) w.pivot.rotation.y=-c.steer*.45+(w.sx<0?D.s*.22:-D.s*.06); } };
  return g;
}
function makeFX(scene){
  const N=700, pos=new Float32Array(N*3), vel=new Float32Array(N*3), life=new Float32Array(N), age=new Float32Array(N), size=new Float32Array(N), alpha=new Float32Array(N), col=new Float32Array(N*3);
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3)); geo.setAttribute('size',new THREE.BufferAttribute(size,1));
  geo.setAttribute('alpha',new THREE.BufferAttribute(alpha,1)); geo.setAttribute('color',new THREE.BufferAttribute(col,3));
  const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{scale:{value:500}},
    vertexShader:'attribute float size; attribute float alpha; attribute vec3 color; uniform float scale; varying float a; varying vec3 c; void main(){ a=alpha; c=color; vec4 mv=modelViewMatrix*vec4(position,1.); gl_PointSize=min(size*scale/-mv.z, 220.); a*=smoothstep(1.5,5.,-mv.z); gl_Position=projectionMatrix*mv; }',
    fragmentShader:'varying float a; varying vec3 c; void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.) discard; gl_FragColor=vec4(c,a*(1.-d*d)); }'});
  const points=new THREE.Points(geo,mat); points.frustumCulled=false; scene.add(points);
  let next=0;
  function emit(x,y,z,vx,vy,vz,L,s,color){ const i=next=(next+1)%N; pos.set([x,y,z],i*3); vel.set([vx,vy,vz],i*3); life[i]=L; age[i]=0; size[i]=s; col.set([color.r,color.g,color.b],i*3); }
  // renkaanjäljet
  const M=900, sp=new Float32Array(M*18), sg=new THREE.BufferGeometry(); sg.setAttribute('position',new THREE.BufferAttribute(sp,3));
  const skid=new THREE.Mesh(sg,new THREE.MeshBasicMaterial({color:'#2a1d10',transparent:true,opacity:.33,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}));
  skid.frustumCulled=false; scene.add(skid); let sn=0; const last=new Map();
  const dust=C('#e6d3ae'), turf=C('#6d6a3c'), smoke=C('#cfd2d6'), grit=C('#8b7353');
  function car(c,key,track,dt){
    const sp_=Math.hypot(c.vx,c.vz), fx=Math.sin(c.h), fz=Math.cos(c.h), rx=-fz, rz=fx;
    const off=Math.abs(c.lat)>track.def.hw+.6, asph=!off&&surfaceAt(track,c)==='asphalt', snow=surfaceAt(track,c)==='snow'&&!off;
    const amount=c.air?0:(asph?c.slip*.8:Math.min(1,sp_/22)*(.35+c.slip));
    const wheelsXZ=[-1,1].map(s=>[c.x-fx*1.3+rx*s*.8, c.z-fz*1.3+rz*s*.8]);
    for(let k=0;k<2;k++){ const [x,z]=wheelsXZ[k];
      let n=amount*dt*36; while(n>0){ if(Math.random()<n){ emit(x-fx*.9+(Math.random()-.5),c.y+.2,z-fz*.9+(Math.random()-.5), c.vx*.38+(Math.random()-.5)*3, .8+Math.random()*2, c.vz*.38+(Math.random()-.5)*3, asph?.7:1.2+Math.random(), .75, asph?smoke:off?(snow||track.def.theme==='lumi'?dust:turf):dust);
          if(!asph&&Math.random()<.35) emit(x,c.y+.2,z,c.vx*.4-fx*5+(Math.random()-.5)*4,2+Math.random()*3,c.vz*.4-fz*5+(Math.random()-.5)*4,.6,.14,grit); } n--; }
      const id=key+k, prev=last.get(id);
      if(!c.air&&c.slip>.3&&sp_>6){ if(prev){ const w=.16, y=c.y+.06, o=sn*18; sn=(sn+1)%M;
            sp.set([prev[0]-rx*w,prev[1],prev[2]-rz*w, prev[0]+rx*w,prev[1],prev[2]+rz*w, x-rx*w,y,z-rz*w, prev[0]+rx*w,prev[1],prev[2]+rz*w, x+rx*w,y,z+rz*w, x-rx*w,y,z-rz*w],o); sg.attributes.position.needsUpdate=true; }
        last.set(id,[x,y_(c),z]); } else last.delete(id);
    }
    if(c.dmgOn&&c.dmg&&c.dmg.e>.35&&Math.random()<dt*40*c.dmg.e){ const k=c.dmg.e>.7; emit(c.x+fx*1.6,c.y+1,c.z+fz*1.6,c.vx*.6+(Math.random()-.5),1.6+Math.random(),c.vz*.6+(Math.random()-.5),1.1,.8,k?C('#151515'):C('#8d9196')); }
    if(c.landed>.15) for(let i=0;i<30;i++) emit(c.x+(Math.random()-.5)*3,c.y+.2,c.z+(Math.random()-.5)*3,(Math.random()-.5)*9,Math.random()*2,(Math.random()-.5)*9,1.2,1.5,dust);
  }
  const y_=(c)=>c.y+.06;
  function burst(x,y,z){ for(let i=0;i<18;i++) emit(x,y+.8,z,(Math.random()-.5)*12,Math.random()*5,(Math.random()-.5)*12,.35,.18,C(i%2?'#ffd35a':'#fff')); }
  function setDust(hex,grit_){ dust.set(hex); grit.set(grit_||hex); turf.set(hex).multiplyScalar(.7); }
  function update(dt){ for(let i=0;i<N;i++){ if(age[i]>=life[i]){alpha[i]=0;continue;} age[i]+=dt; const small=size[i]<.3;
      pos[i*3]+=vel[i*3]*dt; pos[i*3+1]+=vel[i*3+1]*dt; pos[i*3+2]+=vel[i*3+2]*dt;
      if(small) vel[i*3+1]-=14*dt; else { const d=1-dt*1.8; vel[i*3]*=d; vel[i*3+1]*=d; vel[i*3+2]*=d; size[i]+=dt*3.2; }
      alpha[i]=(small?.9:.27)*Math.max(0,1-age[i]/life[i]); }
    for(const k in geo.attributes) geo.attributes[k].needsUpdate=true; }
  function clear(){ life.fill(0); sp.fill(0); sg.attributes.position.needsUpdate=true; last.clear(); }
  return {car,burst,update,clear,mat,setDust};
}
