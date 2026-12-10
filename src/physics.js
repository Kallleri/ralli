// ---- Ajofysiikka: kaksipyörämalli, kyllästyvä rengaspito, kääntö- ja vastaohjausavut
const G=9.81;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
// Suurin hyödyllinen ohjauskulma: sen yli keula vain puskee. Nopeus- ja pitoriippuvainen, jotta kosketusnapin täysi ohjaus ei ylikyllästä rengasta
function steerMax(c, mu){ const S=c.spec, L=S.a+S.b, au=Math.max(Math.abs(c.u),5), D=c.dmg;
  const peak=(L*mu*G*1.12/(au*au)+.15)*S.turn;
  return Math.min(.66*S.turn*(1-.22*D.s), peak*(1-.2*D.s)); }
const MU={gravel:1.18, asphalt:1.48, snow:1.02, rock:1.14, mud:1.04};
function surfaceAt(track,c){ const d=track.def;
  if(c.idx<track.asph) return 'asphalt';
  if(c.idx>track.snowStart) return 'snow';
  return d.surface||'gravel'; }
function tire(a){ return Math.sin(1.35*Math.atan(7*a)); }
function makeCar(track, idx, lane, spec){
  const p=track.pts[idx], rx=-Math.cos(p.h), rz=Math.sin(p.h);
  return {spec:spec||CARS[0], dmg:{e:0,s:0,b:0,j:0}, dmgOn:false, pull:Math.random()<.5?-1:1, muNow:1.18, braking:0, x:p.x+rx*lane, z:p.z+rz*lane, y:p.y, vy:0, h:p.h, vx:0, vz:0, w:0, steer:0, idx, lat:lane, air:false, airT:0,
    gear:1, rpm:0, slip:0, offT:0, power:1, grip:1, boost:0, done:false, time:0, impact:0, landed:0, u:0, jumpX:0, jumpZ:0, jump:0};
}
function stepCar(c, inp, track, dt){
  const S=c.spec, L=S.a+S.b;
  const fx=Math.sin(c.h), fz=Math.cos(c.h), rx=-fz, rz=fx;
  const u=c.vx*fx+c.vz*fz, v=c.vx*rx+c.vz*rz, au=Math.abs(u);
  const rate=(inp.steer*c.steer<=0?8:5.5);
  c.steer+=clamp(inp.steer-c.steer,-dt*rate,dt*rate);
  const pr=track.project(c.x,c.z,c.idx); c.idx=pr.i; c.lat=pr.lat;
  const off=Math.abs(pr.lat)>track.def.hw+.6;
  const surf=surfaceAt(track,c);
  const D=c.dmg, mu=(off?.74:MU[surf])*c.grip*S.grip*(surf==='snow'&&S.snow?S.snow:1)*(1-.12*D.j); c.muNow=mu; c.braking=inp.brake>0&&u>3?1:0;
  c.boost+=((inp.throttle>0?1:0)-c.boost)*Math.min(1,dt*(S.turbo?2.6:20));
  let ax=0, ay=0, aw=0;
  if(!c.air){
    const beta= au>3? Math.atan2(v,au):0;
    const maxS=steerMax(c,mu), aCap=mu*G*1.12;
    // vastaohjausapu aktivoituu varhain, jotta perä ei karkaa käsistä
    const catchS=Math.sign(beta)*Math.max(0,Math.abs(beta)-.14)*.95;
    const d=clamp(c.steer*maxS + catchS + c.pull*D.s*.035, -.7,.7);
    const sg=u<-.5?-1:1;
    const base=Math.max(au,3.5);
    const af=Math.atan2(v+S.a*c.w, base)-d*sg, ar=Math.atan2(v-S.b*c.w, base);
    // etu- ja takarenkaan pito painojakauman mukaan; taka hieman vahvempi, joten raja-alueella keula antaa ensin periksi (loiva aliohjaus)
    let gf=mu*G*1.12*(S.b/L), gr=mu*G*1.26*(S.a/L);
    const turning=Math.abs(c.steer), low=clamp(1-au/42,0,1), brk=inp.brake*clamp(au/18,0,1);
    gf*=1+.12*brk; gr*=1-.2*brk*(1-.5*D.b);
    if(!inp.throttle&&!inp.brake&&au>10) gr*=1-.12*turning; // kaasunnosto kääntää keulaa sisään
    if(S.drive==='rwd') gr*=1-.2*inp.throttle*low*turning;
    else if(S.drive==='awd') gr*=1-.1*inp.throttle*low*turning;
    else { gr*=1-(inp.throttle?.05:.09)*turning; }
    if(inp.hand) gr*=.36;
    const Ff=-gf*tire(af), Fr=-gr*tire(ar);
    ay=Ff*Math.cos(d)+Fr; ax=-Math.abs(Ff*Math.sin(d))*.28;
    aw=(S.a*Ff*Math.cos(d)-S.b*Fr)/S.k2;
    // kääntöapu: jos keula puskee, auta kiertymään ohjauksen suuntaan
    if(u>5&&!inp.hand){ const want=c.steer*Math.min(u*Math.tan(maxS)/L, aCap/u);
      if((want-c.w)*Math.sign(c.steer)>0) aw+=(want-c.w)*4.5*S.turn*turning; }
    // vauriot: jarrut vetävät sivulle, moottori menettää tehoa
    if(inp.brake>0&&u>3) aw+=c.pull*D.b*inp.brake*1.1;
    if(inp.brake>0){ if(u>.6) ax-=12.5*mu*inp.brake*.85*(1-.55*D.b); else if(u>-9) ax-=6*inp.brake; }
    else if(inp.throttle>0){ if(u<-.6) ax+=10; else ax+=Math.min(9.4*Math.min(1,mu+.08)*(S.drive==='awd'?1:.88), S.power*c.power*(1-.5*D.e)*(S.turbo?.55+.45*c.boost:1)/Math.max(au,1))*inp.throttle*(1-.3*D.e); }
    else ax-=Math.sign(u)*Math.min(au*2,1.6);
    if(inp.hand&&au>2) ax-=Math.sign(u)*2.6;
    if(off) ax-=u*.22;
    aw-=c.w*(inp.hand?.4:1.3)*(1-Math.min(1,turning)*.85);
    // suuressa luisussa lisävakautta, ettei auto pyörähdä helposti
    { const stab=clamp((Math.abs(beta)-.24)/.4,0,1); if(!inp.hand) aw-=c.w*stab*3.4; }
    c.slip=au>5?Math.min(1,Math.abs(Math.atan2(v,au))*3+(inp.hand?.5:0)):0;
  } else { aw=-c.w*.6; c.slip=0; }
  ax-=u*au*.0021*(1+.5*D.e);
  c.vx+=(fx*ax+rx*ay)*dt; c.vz+=(fz*ax+rz*ay)*dt; c.w+=aw*dt;
  if(!c.air){
    const slow=clamp(1-au/6,0,1);
    if(slow>0){ const k=Math.min(1,slow*dt*12); const kw=u*Math.tan(c.steer*.55)/L; c.w+=(kw-c.w)*k;
      const nv=c.vx*rx+c.vz*rz; c.vx-=rx*nv*k; c.vz-=rz*nv*k; }
  }
  c.w=clamp(c.w,-3.4,3.4);
  c.h-=c.w*dt; c.x+=c.vx*dt; c.z+=c.vz*dt; c.u=u;
  const pr2=track.project(c.x,c.z,c.idx); c.idx=pr2.i; c.lat=pr2.lat;
  // lumipenkka: pehmeä seinä, johon voi nojata
  if(surf==='snow'&&!c.air&&track.def.theme==='lumi'){ const over=Math.abs(pr2.lat)-(track.def.hw+.15);
    if(over>0){ const p=track.pts[c.idx], s=Math.sign(pr2.lat), nx=-Math.cos(p.h)*s, nz=Math.sin(p.h)*s, vn=c.vx*nx+c.vz*nz;
      c.x-=nx*Math.min(over,dt*5); c.z-=nz*Math.min(over,dt*5); const k=Math.min(1,dt*9);
      if(vn>0){ c.vx-=nx*vn*k*1.15; c.vz-=nz*vn*k*1.15; } c.vx*=1-dt*.5; c.vz*=1-dt*.5; if(vn>6) c.impact=Math.max(c.impact,.2); } }
  // pystyliike
  const al=Math.abs(pr2.lat), near=pr2.y-Math.min(.35,Math.max(0,al-track.def.hw-1)*.09), mix=clamp((al-track.def.hw-6)/8,0,1);
  const gy=mix>0? near*(1-mix)+(track.terrain(c.x,c.z)+.1)*mix : near;
  const g=G*1.45, py=c.y+c.vy*dt-.5*g*dt*dt;
  if(py>gy+.03){ if(!c.air){ c.jumpX=c.x; c.jumpZ=c.z; } c.y=py; c.vy-=g*dt; c.air=true; c.airT+=dt; }
  else { const lim=Math.hypot(c.vx,c.vz)*.3+.5, gv=clamp((gy-c.y)/dt,-lim,lim);
    if(c.air&&c.airT>.18){ c.landed=Math.min(1,Math.max(0,gv-c.vy)/9); if(c.landed>.5){ const d=(c.landed-.5)*18; addDamage(c,2.5+d,0,-1); addDamage(c,2.5+d*.6,0,1); } c.vx*=1-c.landed*.06; c.vz*=1-c.landed*.06;
      const len=Math.hypot(c.x-c.jumpX,c.z-c.jumpZ); if(c.airT>.35&&len>7) c.jump=len; }
    c.vy=c.air?0:gv; c.y=gy; c.air=false; c.airT=0; }
  const sp=Math.hypot(c.vx,c.vz), gears=[0,13,21,29,37,62];
  let gr=1; while(gr<5&&sp>gears[gr]) gr++; c.gear=gr;
  c.rpm=clamp(.25+.75*(sp-gears[gr-1]*.6)/(gears[gr]-gears[gr-1]*.6),.2,1);
  if(c.air) c.rpm=Math.min(1,c.rpm+.2*inp.throttle);
}
// ---- Vauriot: moottori (e), ohjaus (s), jarrut (b), jousitus ja pito (j). Osuman suunta ratkaisee, mikä osa kärsii.
const DMG_NAMES={e:'Moottori',s:'Ohjaus',b:'Jarrut',j:'Jousitus'};
function addDamage(c, mag, hx, hz){ // hx,hz: iskun suunta autoon nähden (yksikkövektori kohti autoa osunutta pintaa)
  if(!c.dmgOn) return; const a=clamp((mag-2.5)/20,0,.55)/Math.pow(c.spec.mass,.35); if(a<=0) return;
  const fd=hx*Math.sin(c.h)+hz*Math.cos(c.h), D=c.dmg, add=(k,v)=>{ D[k]=clamp(D[k]+v,0,1); };
  if(fd>.5){ add('e',a); add('s',a*.55); add('b',a*.25); add('j',a*.3); }
  else if(fd<-.5){ add('j',a*.7); add('b',a*.5); add('e',a*.15); }
  else { add('s',a*.7); add('j',a*.6); add('b',a*.2); }
  c.dmgHit=Math.max(c.dmgHit||0,a);
}
const dmgTotal=(c)=>(c.dmg.e+c.dmg.s+c.dmg.b+c.dmg.j)/4;
function resetCar(c, track){
  const i=clamp(c.idx-4,track.start,track.finish), p=track.pts[i];
  Object.assign(c,{x:p.x,z:p.z,y:p.y,h:p.h,vx:0,vz:0,vy:0,w:0,steer:0,idx:i,lat:0,air:false,airT:0,offT:0,jump:0});
}
function circles(c){ const k=c.spec.shape==='pikku'?.72:1.05, fx=Math.sin(c.h)*k, fz=Math.cos(c.h)*k; return [[c.x+fx,c.z+fz,1],[c.x-fx,c.z-fz,-1]]; }
function hitStatic(c, obstacles){
  for(const [px,pz,end] of circles(c)) for(const o of obstacles(px,pz)){
    const dx=px-o.x, dz=pz-o.z, d=Math.hypot(dx,dz), min=.95+o.r;
    if(d>=min||d<1e-4) continue;
    const nx=dx/d, nz=dz/d, vn=c.vx*nx+c.vz*nz;
    c.x+=nx*(min-d); c.z+=nz*(min-d);
    if(vn<0){ addDamage(c,-vn*(o.soft?.35:1),-nx,-nz); const e=o.soft?.55:1.2; c.vx-=nx*vn*e; c.vz-=nz*vn*e; if(!o.soft){c.vx*=.82;c.vz*=.82;}
      const side=(Math.sin(c.h)*nz-Math.cos(c.h)*nx)*end; c.w+=side*vn*.09; c.impact=Math.max(c.impact,Math.min(1,-vn/18)); }
  }
}
// Autojen törmäys; painavampi auto väistää vähemmän
function hitCars(a,b,shareA,shareB){
  if(Math.abs(a.y-b.y)>1.6) return null;
  let best=null;
  for(const A of circles(a)) for(const B of circles(b)){ const dx=A[0]-B[0], dz=A[1]-B[1], d=Math.hypot(dx,dz), o=2-d;
    if(o>0&&d>1e-4&&(!best||o>best.o)) best={o,nx:dx/d,nz:dz/d,ea:A[2],eb:B[2]}; }
  if(!best) return null;
  const {nx,nz,o,ea,eb}=best, vn=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz;
  a.x+=nx*o*shareA; a.z+=nz*o*shareA; b.x-=nx*o*shareB; b.z-=nz*o*shareB;
  const j=(vn<0?-vn*.72:0)+o*1.4, ka=2*b.spec.mass/(a.spec.mass+b.spec.mass), kb=2-ka;
  const wa=(Math.sin(a.h)*nz-Math.cos(a.h)*nx)*ea*-j*.16*ka, wb=(Math.sin(b.h)*nz-Math.cos(b.h)*nx)*eb*j*.16*kb;
  if(shareA>0) addDamage(a,j*1.25,-nx,-nz); if(shareB>0) addDamage(b,j*1.25,nx,nz);
  if(shareA>0){ a.vx+=nx*j*ka; a.vz+=nz*j*ka; a.w+=wa; a.impact=Math.max(a.impact,Math.min(1,j/12)); }
  if(shareB>0){ b.vx-=nx*j*kb; b.vz-=nz*j*kb; b.w+=wb; }
  return {ix:nx*j*ka, iz:nz*j*ka, bx:-nx*j*kb, bz:-nz*j*kb, wa, wb, j};
}
// tietokonekuskin auto-ominaisuudet vaikeustason mukaan (kovin taso on myös hieman tehokkaampi ja pitävämpi)
const AI_TUNE=[{power:.9,grip:.97},{power:1.05,grip:1.2},{power:1.16,grip:1.4},{power:1.1,grip:1.7}];
function applyAI(c,level){ c.power=AI_TUNE[level].power; c.grip=AI_TUNE[level].grip; c.aiLv=level; return c; }
const AIP={sign:1,apex:.55,apexK:120,hys:[1.8,2.5,3.5,3.5],gain:6,reff:3,lat:[6.5,10.8,13.6,16],dec:[6,9.5,12.5,15]};
function makeProfile(track, level){
  const aLat=AIP.lat[level], dec=AIP.dec[level], P=track.pts, N=track.N, v=new Float32Array(N), m=new Float32Array(N);
  for(let i=0;i<N;i++){ m[i]=MU[surfaceAt(track,{idx:i})]/MU.gravel; const k=Math.abs(P[i].k); const ke=k/(1+k*AIP.reff); v[i]=k>0?Math.min(52,Math.sqrt(aLat*m[i]/ke)+1.5*m[i]):52; }
  for(const j of track.jumps) for(let i=j.i-8;i<j.i+6;i++) if(i>=0&&i<N) v[i]=Math.min(v[i],[22,30,38,44][level]);
  const air=new Uint8Array(N); for(const j of track.jumps) for(let i=j.i-1;i<j.i+12&&i<N;i++) if(i>=0) air[i]=1;
  for(let i=N-2;i>=0;i--) v[i]=Math.min(v[i], Math.sqrt(v[i+1]**2+(air[i]?0:2*dec*m[i]*STEP)));
  return v;
}
function aiInput(c, track, prof, laneBias){
  const P=track.pts, sp=Math.hypot(c.vx,c.vz), L=c.spec.a+c.spec.b;
  const li=Math.min(track.N-1, c.idx+3+Math.round(sp*.2)), p=P[li];
  // ajolinja: ulkokautta sisään käännyttäessä, kärkeen sisäkautta ja ulos
  const hw=track.def.hw, lim=Math.max(1.2,hw-1.7), N1=track.N-1;
  const kA=P[Math.min(N1,c.idx+5+Math.round(sp*.12))].k; let kF=0; for(let q=12;q<=34;q+=4){ const k=P[Math.min(N1,c.idx+q+Math.round(sp*.3))].k; if(Math.abs(k)>Math.abs(kF)) kF=k; }
  let want=0;
  if(Math.abs(kA)>.005) want=AIP.sign*Math.sign(kA)*Math.min(lim,AIP.apex*lim+Math.abs(kA)*AIP.apexK); else if(Math.abs(kF)>.007) want=-AIP.sign*Math.sign(kF)*Math.min(lim,.45*lim+Math.abs(kF)*70);
  c.aiLane=(c.aiLane||0)+(want-(c.aiLane||0))*.05;
  const lane=clamp(c.aiLane+laneBias,-lim-.4,lim+.4);
  const tx=p.x-Math.cos(p.h)*lane, tz=p.z+Math.sin(p.h)*lane;
  let e=Math.atan2(tx-c.x,tz-c.z)-c.h; e=Math.atan2(Math.sin(e),Math.cos(e));
  const dist=Math.hypot(tx-c.x,tz-c.z), delta=Math.atan(2*L*Math.sin(-e)/Math.max(dist,3));
  const maxS=steerMax(c,c.muNow);
  const target=prof[Math.min(track.N-1,c.idx+2)];
  return {steer:clamp(delta/maxS*1.1,-1,1), throttle:sp<target?1:0, brake:sp>target+AIP.hys[c.aiLv||0]?clamp((sp-target)/AIP.gain,0,1):0, hand:false};
}
// Tietokoneen aika koko pätkälle (rallin kilpakumppaneiden vertailuaika)
function parTime(track, spec, level){
  const c=applyAI(makeCar(track,track.start,0,spec),level===undefined?2:level), prof=makeProfile(track,level===undefined?2:level); let t=0, stuck=0;
  while(c.idx<track.finish&&t<400){ stepCar(c,aiInput(c,track,prof,0),track,1/60); t+=1/60;
    stuck=Math.abs(c.lat)>14||(t>4&&Math.hypot(c.vx,c.vz)<2)?stuck+1/60:0; if(stuck>1.5){ resetCar(c,track); stuck=0; } }
  return t;
}
