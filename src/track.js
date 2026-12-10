const STEP = 2;
function rng(seed){ let a=seed>>>0; return ()=>{a=(a+0x6D2B79F5)|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296;}; }
function vnoise(x,z){ const h=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453; return s-Math.floor(s);};
  const i=Math.floor(x), j=Math.floor(z), fx=x-i, fz=z-j, u=fx*fx*(3-2*fx), v=fz*fz*(3-2*fz);
  return (h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v; }

function buildTrack(def){
  const pts=[]; let x=0,z=0,h=0; const jumps=[], corners=[];
  const push=(k)=>pts.push({x,z,h,k});
  // lähtöä edeltävä pätkä
  z=-40; for(let i=0;i<20;i++){push(0); z+=STEP;}
  for(const s of def.seg){
    if(s[0]==='s'){ for(let d=0;d<s[1]-1e-6;d+=STEP){ push(0); x+=Math.sin(h)*STEP; z+=Math.cos(h)*STEP; } }
    else if(s[0]==='t'){ const ang=s[1]*Math.PI/180, len=Math.abs(ang)*s[2], n=Math.max(2,Math.round(len/STEP)), dl=len/n;
      corners.push({i:pts.length, ang:s[1], r:s[2], n});
      for(let i=0;i<n;i++){ const dh=-ang/n; push(Math.sign(s[1])/s[2]); h+=dh/2; x+=Math.sin(h)*dl; z+=Math.cos(h)*dl; h+=dh/2; } }
    else jumps.push({i:pts.length, H:s[1]});
  }
  const finish=pts.length-1;
  for(let i=0;i<60;i++){ push(0); x+=Math.sin(h)*STEP; z+=Math.cos(h)*STEP; }
  const N=pts.length;
  for(let i=0;i<N;i++){
    const s=i*STEP, p=pts[i];
    let y=def.hill*(Math.sin(s*0.0085+def.seed)*.6+Math.sin(s*0.019+def.seed*2.3)*.28)+def.hill+(def.climb||0)*Math.min(s,finish*STEP);
    for(const j of jumps){ const d=(i-j.i)*STEP; // pitkä nousu, terävä harja, loiva alastulo
      if(d>-34&&d<=0){const t=(d+34)/34; y+=j.H*t*t*(1.6-.6*t);} else if(d>0&&d<16){const t=d/16; y+=j.H*(1-t*(2-t)*.9-t*.1);} }
    p.y=y;
  }
  const asph=Math.floor(finish*(def.asphaltUntil||0));
  // spatiaalihaku maastoa varten
  const CELL=24, grid=new Map(), key=(a,b)=>a*100003+b;
  pts.forEach((p,i)=>{const k=key(Math.floor(p.x/CELL),Math.floor(p.z/CELL)); if(!grid.has(k))grid.set(k,[]); grid.get(k).push(i);});
  function nearest(x,z,rings=3){ const ci=Math.floor(x/CELL), cj=Math.floor(z/CELL); let best=-1,bd=1e18;
    for(let a=-rings;a<=rings;a++)for(let b=-rings;b<=rings;b++){const l=grid.get(key(ci+a,cj+b)); if(!l)continue;
      for(const i of l){const p=pts[i], d=(p.x-x)**2+(p.z-z)**2; if(d<bd){bd=d;best=i;}}}
    return {i:best, d:Math.sqrt(bd)}; }
  // tarkka korkeus ja sivuetäisyys tunnetun indeksin lähellä
  function project(x,z,hint){ let best=hint,bd=1e18;
    for(let i=Math.max(0,hint-12);i<=Math.min(N-1,hint+14);i++){const p=pts[i], d=(p.x-x)**2+(p.z-z)**2; if(d<bd){bd=d;best=i;}}
    const p=pts[best], fx=Math.sin(p.h), fz=Math.cos(p.h), dx=x-p.x, dz=z-p.z, along=dx*fx+dz*fz, lat=dx*-fz+dz*fx;
    const q=pts[Math.max(0,Math.min(N-1,best+(along>=0?1:-1)))], t=Math.min(1,Math.abs(along)/STEP);
    return {i:best, lat, y:p.y+(q.y-p.y)*t}; }
  function wild(x,z){ return (vnoise(x/70+def.seed,z/70)-.45)*14*(def.relief||1)+(vnoise(x/23,z/23+def.seed)-.5)*3.5; }
  function terrain(x,z){ const n=nearest(x,z,4); const far=def.hill*.6+wild(x,z);
    if(n.i<0) return far;
    const p=pts[n.i]; let t=Math.min(1,Math.max(0,(n.d-def.hw-5)/45)); t=t*t*(3-2*t);
    const base=def.climb?p.y:def.hill*.6; // vuoristossa maasto seuraa tien korkeutta
    return (p.y-.35)*(1-t)+(def.climb? base+wild(x,z)-1 : p.y*.5+far*.75-1)*t; }
  // nuotit
  const notes=[];
  for(const c of corners){ const a=Math.abs(c.ang); let g= c.r<=22?'neula': c.r<=30?'1': c.r<=40?'2': c.r<=52?'3': c.r<=72?'4': c.r<=100?'5':'6';
    if(g==='neula'&&a<110) g='1';
    const dir=c.ang>0?'oikea':'vasen', vk=(c.ang>0?'o':'v')+(g==='neula'?'n':g);
    notes.push({i:c.i, dir:c.ang>0?1:-1, g, text:g==='neula'?'neulansilmä '+dir:dir+' '+g+(a>=90?' pitkä':''), voice:g!=='neula'&&a>=90?[vk,'pitka']:[vk]}); }
  for(const j of jumps) notes.push({i:j.i, dir:0, g:'hyppy', text:j.H>2.5?'iso hyppy':'hyppy', voice:[j.H>2.5?'isohyppy':'hyppy']});
  notes.sort((a,b)=>a.i-b.i);
  const snowStart=def.snowFrom?Math.floor(finish*def.snowFrom):N;
  return {def, pts, N, snowStart, finish, start:20, asph, notes, jumps, corners, nearest, project, terrain, length:(finish-20)*STEP};
}
