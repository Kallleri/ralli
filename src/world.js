// ---- Maisema (Three.js r128)
const C=(h)=>new THREE.Color(h);
function canvasTex(w,h,draw,repeat){ const cv=document.createElement('canvas'); cv.width=w; cv.height=h; draw(cv.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(cv); if(repeat){t.wrapS=t.wrapT=THREE.RepeatWrapping;} t.anisotropy=4; return t; }
function speckle(g,w,h,base,cols,n,s){ g.fillStyle=base; g.fillRect(0,0,w,h); const r=rng(5);
  for(let i=0;i<n;i++){g.fillStyle=cols[i%cols.length]; const d=s*(.4+r()); g.fillRect(r()*w,r()*h,d,d);} }

// Yhdistää värilliset geometriat yhdeksi (kärkivärit), jotta puhelin jaksaa piirtää metsän
function Batch(){ this.p=[]; this.n=[]; this.c=[]; }
Batch.prototype.add=function(proto, x,y,z, sx,sy,sz, ry, col){
  const P=proto.p, N=proto.n, cs=Math.cos(ry), sn=Math.sin(ry);
  for(let i=0;i<P.length;i+=3){ const px=P[i]*sx, py=P[i+1]*sy, pz=P[i+2]*sz;
    this.p.push(x+px*cs+pz*sn, y+py, z-px*sn+pz*cs); this.n.push(N[i]*cs+N[i+2]*sn, N[i+1], -N[i]*sn+N[i+2]*cs);
    this.c.push(col.r,col.g,col.b); } };
Batch.prototype.mesh=function(mat){ const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3)); g.computeBoundingSphere(); return new THREE.Mesh(g,mat); };
function proto(geo){ const g=geo.index?geo.toNonIndexed():geo; return {p:g.attributes.position.array, n:g.attributes.normal.array}; }

const THEMES={
 suomi:{fog:['#c3d6dc',130,430],hemi:['#dbeaff','#5a5a34',.78],sun:['#ffe6b8',.85],skyTop:[.24,.49,.82],skyHor:[.80,.87,.90],cloud:1,
  g:['#4f7a2e','#6f9438','#3b5f27','#c2a548'],trees:[['spruce',.55],['pine',.25],['birch',.2]],spr:['#1f4a2c','#274f28','#1a3f2e','#305a2a'],house:'fin',lake:'#2e6f9e',ridge:'#4d6b66',ridgeH:1,dust:'#e6d3ae',grit:'#8b7353',
  road:['#b59a75',['#d7c3a0','#8e7557','#a58b66','#cdb48c','#6f5c45'],'rgba(80,60,40,.38)'],edge:'#a2845c',verge:'#587c30',vergeIn:'#7d7a46'},
 lumi:{fog:['#cfdbe4',50,300],hemi:['#e8f0ff','#b4c0cc',.98],sun:['#fff2dd',.5],skyTop:[.52,.63,.77],skyHor:[.86,.9,.94],cloud:1.5,
  g:['#e6edf2','#f5f8fb','#c6d3dc','#eef3f6'],trees:[['spruce',.8],['pine',.12],['birch',.08]],spr:['#2f5543','#37604a','#2a4a3d','#436b53'],snowTrees:true,house:'fin',lake:'#e3ecf2',frozen:true,ridge:'#8d9eab',ridgeH:1,dust:'#ffffff',grit:'#e4edf3',snow:true,
  road:['#dfe7ee',['#f4f8fb','#b9c7d3','#cfd9e1','#a9b4be','#8d867b'],'rgba(95,115,135,.42)'],edge:'#f3f7fa',verge:'#f4f8fb',vergeIn:'#e5ecf1'},
 alpit:{fog:['#d5e0ea',170,560],hemi:['#e0ecff','#6a6a5c',.88],sun:['#fff0d0',.95],skyTop:[.2,.46,.85],skyHor:[.78,.87,.95],cloud:.5,
  g:['#8c8a7c','#a39f8d','#6f7e55','#9a9482'],trees:[['pine',.45],['spruce',.3],['birch',.1],['bush',.15]],spr:['#2e4d33','#365a3a','#2a4a35','#41603b'],house:'stone',ridge:'#808896',ridgeH:2.3,caps:true,dust:'#d8d4c8',grit:'#9a948a',rock:true,
  road:['#55585c',[],''],edge:'#8c8a7c',verge:'#7b8a5a',vergeIn:'#8c8a7c'},
 kreikka:{fog:['#ecdfc2',150,540],hemi:['#fff1d8','#8a7a4a',.92],sun:['#fff0c8',1.0],skyTop:[.16,.45,.82],skyHor:[.93,.9,.82],cloud:.22,
  g:['#9c8f55','#b7a463','#7a7a45','#c9b27a'],trees:[['olive',.4],['cypress',.2],['bush',.4]],spr:['#53603a','#5f6d3e','#4a5836','#6d7a45'],house:'stone',lake:'#2a79a8',ridge:'#a29078',ridgeH:1.7,dust:'#e3d2ab',grit:'#a8997a',rock:true,
  road:['#b9ae98',['#d8d0bd','#8f8672','#a39a85','#c9c0aa','#6f6858'],'rgba(90,80,60,.3)'],edge:'#a89572',verge:'#9a8f55',vergeIn:'#a89572'},
 safari:{fog:['#f0d9b0',150,560],hemi:['#fff0d0','#9a7a40',.92],sun:['#ffe0a0',1.0],skyTop:[.26,.5,.82],skyHor:[.96,.86,.7],cloud:.3,
  g:['#b9a051','#cdb25f','#8c8a3c','#d6b868'],trees:[['acacia',.4],['bush',.5],['mound',.1]],spr:['#6b7a3a','#7d8a40','#586a33','#8a9546'],house:'hut',lake:'#6c8f88',ridge:'#b08a62',ridgeH:1.3,dust:'#c8693a',grit:'#9d4a2a',
  road:['#b5532c',['#d97a4a','#8a3c1f','#a24a27','#c76a3a','#6d2f18'],'rgba(100,35,15,.4)'],edge:'#9d4a2a',verge:'#a08a45',vergeIn:'#a8602f'},
 wales:{fog:['#aebcc0',40,250],hemi:['#d3dde0','#4a5236',.72],sun:['#e8eee8',.42],skyTop:[.5,.58,.64],skyHor:[.72,.78,.8],cloud:1.7,
  g:['#4f6338','#667a40','#2f4a2a','#6e6f48'],trees:[['spruce',.8],['birch',.2]],spr:['#16352a','#1b3d2c','#12301f','#1f4630'],house:'farm',lake:'#51696d',ridge:'#5d6d62',ridgeH:1.5,dust:'#6b5a42',grit:'#3d3224',wall:true,sheep:true,
  road:['#6b5640',['#8a735a','#4e3d2b','#5b4733','#7a6248','#3a2d1f'],'rgba(35,25,15,.5)'],puddles:true,edge:'#4e4030',verge:'#4c5e32',vergeIn:'#5a4a35'}
};
function buildWorld(track){
  const def=track.def, TH=THEMES[def.theme]||THEMES.suomi, P=track.pts, R=rng(def.seed*97), root=new THREE.Group();
  const lam=new THREE.MeshLambertMaterial({vertexColors:true});
  // maasto paloina
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9; for(const p of P){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z);}
  x0-=240;x1+=240;z0-=240;z1+=300;
  let low=1e9; for(const p of P) low=Math.min(low,p.y);
  const CS=5, CH=24, grass=canvasTex(128,128,(g,w,h)=>speckle(g,w,h,'#d8d8d8',['#ffffff','#b4b4b4','#c6c6c6','#eeeeee'],1500,3),true);
  const gmat=new THREE.MeshLambertMaterial({vertexColors:true,map:grass});
  const g1=C(TH.g[0]), g2=C(TH.g[1]), g3=C(TH.g[2]), field=C(TH.g[3]), tmp=new THREE.Color(), snowC=C('#f4f7fa'), rockC=C('#7d7b74');
  let hiY=-1e9; for(const p of P) hiY=Math.max(hiY,p.y);
  const hc=new Map(), H=(i,j)=>{const k=i*65536+j; let v=hc.get(k); if(v===undefined){v=track.terrain(x0+i*CS,z0+j*CS); hc.set(k,v);} return v;};
  const nx=Math.ceil((x1-x0)/CS), nz=Math.ceil((z1-z0)/CS);
  for(let ci=0;ci<nx;ci+=CH)for(let cj=0;cj<nz;cj+=CH){
    const pos=[],col=[],uv=[],idx=[];
    for(let a=0;a<=CH;a++)for(let b=0;b<=CH;b++){ const i=ci+a,j=cj+b,x=x0+i*CS,z=z0+j*CS;
      pos.push(x,H(i,j),z); uv.push(x/9,z/9);
      const n=vnoise(x/38,z/38), f=vnoise(x/110+9,z/110);
      tmp.copy(g1).lerp(g2,n); if(f>.66) tmp.copy(field).lerp(g2,n*.35); else if(f<.34) tmp.lerp(g3,.7);
      const hy=H(i,j);
      if(TH.rock){ const steep=Math.abs(H(i+1,j)-hy)+Math.abs(H(i,j+1)-hy); tmp.lerp(rockC,Math.min(.85,steep*.16)); }
      if(def.snowFrom){ const lineY=low+(hiY-low)*.5+n*14; tmp.lerp(snowC,Math.min(1,Math.max(0,(hy-lineY)/10+.0))); }
      col.push(tmp.r,tmp.g,tmp.b); }
    for(let a=0;a<CH;a++)for(let b=0;b<CH;b++){const k=a*(CH+1)+b; idx.push(k,k+1,k+CH+1, k+1,k+CH+2,k+CH+1);}
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx); g.computeVertexNormals(); root.add(new THREE.Mesh(g,gmat));
  }
  // tie ja pientareet
  const texCache={};
  function roadTex(surf){ if(texCache[surf]) return texCache[surf];
    const T=TH.road;
    const t=canvasTex(256,256,(g,w,h)=>{
      if(surf==='asphalt'){ speckle(g,w,h,'#55585c',['#6a6d72','#44474b','#5d6065'],4000,2); g.fillStyle='#e8e8e0'; g.fillRect(7,0,6,h); g.fillRect(w-13,0,6,h); g.fillRect(w/2-3,0,6,h*.5); return; }
      const base=surf==='snow'?'#dfe7ee':surf==='mud'?'#6b5640':surf==='rock'?(TH.road[0]):T[0];
      const specs=surf==='snow'?['#f4f8fb','#b9c7d3','#cfd9e1','#a9b4be','#8d867b']:surf==='mud'?['#8a735a','#4e3d2b','#5b4733','#7a6248','#3a2d1f']:T[1].length?T[1]:['#d7c3a0','#8e7557','#a58b66'];
      speckle(g,w,h,base,specs,surf==='rock'?6500:5200,surf==='rock'?4:3);
      const rut=surf==='snow'?'rgba(95,115,135,.42)':surf==='mud'?'rgba(25,18,10,.55)':T[2]||'rgba(80,60,40,.38)';
      for(const cx of [.27,.73]){ const gr=g.createLinearGradient((cx-.11)*w,0,(cx+.11)*w,0); gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(.5,rut); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect((cx-.11)*w,0,.22*w,h); }
      if(surf==='mud'||TH.puddles){ const r=rng(21); for(let i=0;i<9;i++){ g.fillStyle='rgba(120,135,140,.55)'; g.beginPath(); g.ellipse((r()<.5?.27:.73)*w+(r()-.5)*10,r()*h,7+r()*8,3+r()*5,0,0,6.3); g.fill(); } }
      const r=rng(9); for(let i=0;i<260;i++){ g.fillStyle=surf==='snow'?'rgba(255,255,255,.7)':'rgba(235,220,190,.45)'; g.fillRect((r()<.5?.5:r()<.5?.04:.96)*w+(r()-.5)*24,r()*h,3,3);} },true);
    return texCache[surf]=t; }
  function ribbon(i0,i1,off0,off1,dy0,dy1,mat,vcol){
    const pos=[],uv=[],col=[],idx=[]; let n=0;
    for(let i=i0;i<=i1;i++,n++){ const p=P[i], rx=-Math.cos(p.h), rz=Math.sin(p.h);
      pos.push(p.x+rx*off0,p.y+dy0,p.z+rz*off0, p.x+rx*off1,p.y+dy1,p.z+rz*off1); uv.push(0,i*STEP/9, 1,i*STEP/9);
      if(vcol) col.push(vcol[0].r,vcol[0].g,vcol[0].b, vcol[1].r,vcol[1].g,vcol[1].b);
      if(i>i0){const k=(n-1)*2; idx.push(k,k+2,k+1, k+1,k+2,k+3);} }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    if(vcol) g.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); g.setIndex(idx); g.computeVertexNormals();
    const m=new THREE.Mesh(g,mat); root.add(m); }
  const dbl={side:THREE.DoubleSide};
  const mats={}, matFor=(surf)=>mats[surf]||(mats[surf]=new THREE.MeshLambertMaterial(Object.assign({map:roadTex(surf)},dbl)));
  const vm=new THREE.MeshLambertMaterial(Object.assign({vertexColors:true},dbl));
  const bounds=[]; if(track.asph>0) bounds.push(track.asph); if(track.snowStart<track.N) bounds.push(track.snowStart);
  for(let i=0;i<track.N-1;i+=60){ const e=Math.min(track.N-1,i+60);
    const cuts=[i,...bounds.filter(x=>x>i&&x<e),e];
    for(let k=0;k<cuts.length-1;k++){ const a0=cuts[k], b0=cuts[k+1]; ribbon(a0,b0,-def.hw,def.hw,.03,.03,matFor(surfaceAt(track,{idx:Math.min(track.N-1,a0+((k>0)?1:0))}))); }
    const sand=C(TH.edge), gr=C(TH.verge), gi=C(TH.vergeIn);
    if(TH.snow&&def.surface==='snow'&&def.theme==='lumi'){ const sw=C('#f1f5f9'), sh=C('#c9d6e0'), H=1.35, h0=def.hw+.1;
      for(const s of [-1,1]){ const o=(a)=>s*a, rb=(a,b,ya,yb,cols)=>s>0?ribbon(i,e,a,b,ya,yb,vm,cols):ribbon(i,e,-b,-a,yb,ya,vm,cols.slice().reverse());
        rb(h0,h0+.8,.03,H,[sh,sw]); rb(h0+.8,h0+1.9,H,H+.12,[sw,sw]); rb(h0+1.9,h0+5,H+.12,-.1,[sw,gi]); }
      ribbon(i,e,def.hw+5,def.hw+9,-.1,-.55,vm,[gi,gr]); ribbon(i,e,-def.hw-9,-def.hw-5,-.55,-.1,vm,[gr,gi]); }
    else { ribbon(i,e,def.hw,def.hw+1.2,.025,-.02,vm,[sand,sand]); ribbon(i,e,-def.hw-1.2,-def.hw,-.02,.025,vm,[sand,sand]);
    ribbon(i,e,def.hw+1.2,def.hw+7,-.02,-.55,vm,[gi,gr]); ribbon(i,e,-def.hw-7,-def.hw-1.2,-.55,-.02,vm,[gr,gi]); }
  }
  // puut, kivet, rakennukset
  const cone=proto(new THREE.ConeGeometry(1,1,7,1,true).translate(0,.5,0)), trunk=proto(new THREE.CylinderGeometry(1,1,1,5,1,true).translate(0,.5,0));
  const ball=proto(new THREE.IcosahedronGeometry(1,0)), box=proto(new THREE.BoxGeometry(1,1,1).translate(0,.5,0));
  const roof=proto(new THREE.CylinderGeometry(1,1,1,3,1,false).rotateZ(Math.PI/2).rotateX(-Math.PI/2));
  const spruces=TH.spr.map(C), birches=(TH.snow?['#8d8f8c','#a2a5a2','#797b79']:['#8fb53a','#a6c548','#76a234']).map(C), olives=['#6f7b4c','#7c8858','#5f6c42'].map(C), acaciaC=['#6d8a3c','#7f9a46','#5f7a34'].map(C), snowW=C('#f5f8fb'), cypC=C('#2f4a2a'), straw=C('#d9c07a'), brownT=C('#6a4a32'), mound=C('#9a5a36'), stone=C('#a9a396'), slate=C('#4a5058'), terra=C('#b5502e'), plaster=C('#e8dfc8'), wallC=C('#8a8a82');
  const white=C('#e9e7dc'), bark=C('#5a4130'), pine=C('#a4603a'), rock=C('#8d8f8a'), red=C('#9c2f24'), dark=C('#2f3134'), blue=C('#1d4f9e'), yellow=C('#f2c11a'), hay=C('#cfae55');
  const obstacles=new Map(), OC=8, okey=(a,b)=>a*100003+b;
  const solid=(x,z,r,soft)=>{const k=okey(Math.floor(x/OC),Math.floor(z/OC)); if(!obstacles.has(k))obstacles.set(k,[]); obstacles.get(k).push({x,z,r,soft});};
  const chunks=new Map(), batch=(x,z)=>{const k=okey(Math.floor(x/110),Math.floor(z/110)); if(!chunks.has(k))chunks.set(k,new Batch()); return chunks.get(k);};
  const lakeY=low-2.2;
  const kinds=[]; { let t=0; for(const [k,w] of TH.trees){ t+=w; kinds.push([k,t]); } kinds.forEach(e=>e[1]/=t); }
  function tree(x,z,y,rv){ const b=batch(x,z), ry=R()*6; let kind=kinds[kinds.length-1][0]; for(const [k,c] of kinds) if(rv<c){ kind=k; break; }
    const h=(kind==='olive'?3.5:kind==='acacia'?5:kind==='bush'?1.4:6)+R()*(kind==='bush'?1:8);
    if(kind==='spruce'){ let c=spruces[(R()*4)|0]; if(TH.snowTrees) c=c.clone().lerp(snowW,.35); b.add(trunk,x,y,z,.22,h*.3,.22,ry,bark);
      b.add(cone,x,y+h*.14,z,h*.24,h*.48,h*.24,ry,c); b.add(cone,x,y+h*.4,z,h*.19,h*.42,h*.19,ry+.5,c); b.add(cone,x,y+h*.64,z,h*.13,h*.38,h*.13,ry+1,c);
      if(TH.snowTrees) b.add(cone,x,y+h*.84,z,h*.05,h*.16,h*.05,ry,snowW); }
    else if(kind==='pine'){ b.add(trunk,x,y,z,.24,h*.8,.24,ry,pine); const c=spruces[1]; b.add(ball,x,y+h*.86,z,h*.17,h*.13,h*.17,ry,c); b.add(ball,x+.5,y+h*.7,z,h*.12,h*.09,h*.12,ry,c); }
    else if(kind==='birch'){ const c=birches[(R()*3)|0]; b.add(trunk,x,y,z,.17,h*.65,.17,ry,white); b.add(ball,x,y+h*.72,z,h*.16,h*.24,h*.16,ry,c); b.add(ball,x+.4,y+h*.54,z-.3,h*.11,h*.14,h*.11,ry,c); }
    else if(kind==='olive'){ const c=olives[(R()*3)|0]; b.add(trunk,x,y,z,.3,h*.55,.3,ry,brownT); b.add(ball,x,y+h*.7,z,h*.42,h*.3,h*.42,ry,c); b.add(ball,x+.9,y+h*.55,z+.3,h*.28,h*.2,h*.28,ry,c); }
    else if(kind==='cypress'){ b.add(cone,x,y,z,h*.07,h*1.1,h*.07,ry,cypC); b.add(cone,x,y+h*.3,z,h*.09,h*.9,h*.09,ry,cypC); }
    else if(kind==='acacia'){ const c=acaciaC[(R()*3)|0]; b.add(trunk,x,y,z,.18,h*.7,.18,ry,brownT); b.add(ball,x,y+h*.8,z,h*.55,h*.1,h*.55,ry,c); b.add(ball,x+1.2,y+h*.72,z,h*.3,h*.07,h*.3,ry,c); }
    else if(kind==='mound'){ b.add(cone,x,y,z,.8+R()*.4,1.8+R(),.8+R()*.4,ry,mound); }
    else { const c=(TH.snow?snowW:olives[(R()*3)|0]); b.add(ball,x,y+h*.4,z,h*.7,h*.45,h*.7,ry,c); } }
  const clear=(x,z,m)=>{const n=track.nearest(x,z,2); return n.i<0||n.d>def.hw+m;};
  for(let i=0;i<track.N;i+=2){ const p=P[i], rx=-Math.cos(p.h), rz=Math.sin(p.h);
    for(const side of [-1,1]){
      for(let band=0;band<3;band++){ if(R()>def.forest*(band?0.9:0.7)) continue;
        const off=def.hw+[6,13,32][band]+R()*[8,18,60][band], x=p.x+rx*off*side+(R()-.5)*4, z=p.z+rz*off*side+(R()-.5)*4;
        if(!clear(x,z,5.4)) continue; const y=band?track.terrain(x,z):p.y-.45;
        if(y<lakeY+.5) continue; tree(x,z,y-.2,R()); if(band===0) solid(x,z,.35); }
      if(R()<.06){ const off=def.hw+3+R()*3, x=p.x+rx*off*side, z=p.z+rz*off*side, s=.4+R()*.7;
        if(clear(x,z,2)){ batch(x,z).add(ball,x,p.y-.3,z,s*1.3,s*.8,s,R()*6,rock); solid(x,z,s*.8); } }
    }
    // talot teeman mukaan
    if(i%110===50 && i<track.finish){ const side=R()<.5?-1:1, off=def.hw+17+R()*8, x=p.x+rx*off*side, z=p.z+rz*off*side;
      if(clear(x,z,12)){ const y=track.terrain(x,z)-.2, b=batch(x,z), ry=p.h, sx=Math.sin(ry), cz=Math.cos(ry);
        if(TH.house==='fin'){ b.add(box,x,y,z,6,3.6,10,ry,red); b.add(roof,x,y+4.5,z,3.9,1.8,10.8,ry,TH.snow?snowW:dark);
          for(const e of [-1,1]){ b.add(box,x+sx*e*5,y,z+cz*e*5,6.15,3.65,.18,ry,white); b.add(box,x+sx*e*5.12,y,z+cz*e*5.12,5.7,3.4,.1,ry,red); b.add(box,x+sx*e*2.2+cz*-side*3.03,y+1.3,z+cz*e*2.2-sx*-side*3.03,.08,1.3,1.4,ry,white); } }
        else if(TH.house==='stone'){ b.add(box,x,y,z,7,4.2,9,ry,plaster); b.add(roof,x,y+5.2,z,4.4,1.7,9.8,ry,terra); for(const e of [-1,1]) b.add(box,x+cz*-side*3.53,y+1.3,z-sx*-side*3.53+sx*e*2.4,.08,1.4,1.1,ry,slate); }
        else if(TH.house==='farm'){ b.add(box,x,y,z,7,3.8,12,ry,stone); b.add(roof,x,y+4.6,z,4.6,1.7,12.8,ry,slate); b.add(box,x+cz*-side*3.53,y+.1,z-sx*-side*3.53,.1,2,1.1,ry,brownT); b.add(box,x+cz*6,y,z-sx*6,3,2.4,3.4,ry,stone); }
        else { b.add(trunk,x,y,z,2.6,2.3,2.6,ry,mound); b.add(cone,x,y+2.2,z,3.3,2.2,3.3,ry,straw); b.add(trunk,x+7,y,z+3,2.2,2,2.2,ry,mound); b.add(cone,x+7,y+1.9,z+3,2.9,1.9,2.9,ry,straw); }
        solid(x,z,4.5); } }
    // kiviaidat ja lampaat
    if(TH.wall&&i%16===0&&R()<.5||TH.rock&&i%30===0&&R()<.3){ const side=R()<.5?-1:1, off=def.hw+3.2; for(let k=0;k<5;k++){ const q=P[Math.min(track.N-1,i+k)];
        const wx=q.x+(-Math.cos(q.h))*off*side, wz=q.z+Math.sin(q.h)*off*side; if(!clear(wx,wz,2)) continue; batch(wx,wz).add(box,wx,q.y-.5,wz,.6,1.2,2.2,q.h,wallC); solid(wx,wz,.7); } }
    if(TH.sheep&&R()<.05){ const side=R()<.5?-1:1, off=def.hw+4+R()*20, x=p.x+rx*off*side, z=p.z+rz*off*side; if(clear(x,z,3)){ const y=track.terrain(x,z); for(let k=0;k<3;k++){ batch(x,z).add(ball,x+k*1.3,y+.5,z+(R()-.5)*2,.5,.35,.34,R()*6,white); } } } }
  // yleisö, paalit, mutkamerkit
  function crowd(i,side){ const p=P[i], rx=-Math.cos(p.h), rz=Math.sin(p.h);
    for(let n=0;n<16;n++){ const off=def.hw+4.5+(n%3)*1.1+R(), al=(R()-.5)*15, x=p.x+rx*off*side+Math.sin(p.h)*al, z=p.z+rz*off*side+Math.cos(p.h)*al;
      if(!clear(x,z,3)) continue; const b=batch(x,z), y=p.y-.4, c=[red,blue,yellow,white,dark][(R()*5)|0];
      b.add(box,x,y,z,.5,1.2,.35,p.h,c); b.add(ball,x,y+1.45,z,.22,.24,.22,0,C('#d9a47e'));
      if(n===3){ b.add(trunk,x,y,z,.05,3.2,.05,0,white); b.add(box,x,y+2.4,z+.7,.05,.8,1.3,0,white); b.add(box,x,y+2.68,z+.7,.07,.22,1.3,0,blue); b.add(box,x,y+2.4,z+.55,.07,.8,.22,0,blue); } } }
  for(const c of track.corners){ if(Math.abs(c.ang)<60) continue; const mid=c.i+(c.n>>1), out=c.ang>0?-1:1;
    if(R()<.65) crowd(mid,out);
    for(let i=c.i;i<c.i+c.n;i+=3){ const p=P[i], off=(def.hw+1.7)*out, x=p.x-Math.cos(p.h)*off, z=p.z+Math.sin(p.h)*off;
      if(c.r<40){ batch(x,z).add(box,x,p.y-.1,z,.9,.8,1.5,p.h,hay); solid(x,z,.75,true); } } }
  for(const j of track.jumps){ crowd(Math.min(track.N-1,j.i+3),R()<.5?-1:1); }
  crowd(track.start+5,1); crowd(track.start+5,-1); crowd(track.finish-4,1); crowd(track.finish-4,-1);
  // reunatolpat
  for(let i=8;i<track.N;i+=10){ const p=P[i]; for(const s of [-1,1]){ const off=(def.hw+1.4)*s, x=p.x-Math.cos(p.h)*off, z=p.z+Math.sin(p.h)*off;
      batch(x,z).add(box,x,p.y-.1,z,.12,.8,.12,p.h,white); batch(x,z).add(box,x,p.y+.55,z,.14,.18,.14,p.h,dark); } }
  for(const b of chunks.values()) root.add(b.mesh(lam));
  // lähtö- ja maaliportti
  function gate(i,text,bg){ const p=P[i], g=new THREE.Group(), w=def.hw+1.5;
    const pm=new THREE.MeshLambertMaterial({color:'#1a1d22'});
    for(const s of [-1,1]){ const m=new THREE.Mesh(new THREE.BoxGeometry(.4,5.6,.4),pm); m.position.set(s*w,2.8,0); g.add(m); }
    const t=canvasTex(512,64,(c)=>{ c.fillStyle=bg; c.fillRect(0,0,512,64); c.fillStyle='#fff'; c.font='italic 900 34px sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(text,256,34);
      for(let k=0;k<8;k++){c.fillStyle=k%2?'#fff':'#111'; c.fillRect((k%4)*14,k<4?0:32,14,32); c.fillRect(512-56+(k%4)*14,k<4?32:0,14,32);} });
    const bm=new THREE.MeshBasicMaterial({map:t});
    const ban=new THREE.Mesh(new THREE.BoxGeometry(w*2+.4,1.2,.25),[pm,pm,pm,pm,bm,bm]); ban.position.y=5; g.add(ban);
    g.position.set(p.x,p.y,p.z); g.rotation.y=p.h; root.add(g); }
  gate(track.start+3,'LÄHTÖ · '+def.name.toUpperCase(),'#0f6a45'); gate(track.finish,'MAALI','#b3261e');
  // järvi, taivas, kaukainen metsänraja
  if(def.lake&&TH.lake){ const m=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0+600,z1-z0+600).rotateX(-Math.PI/2), new THREE.MeshPhongMaterial({color:TH.lake,specular:'#ffe9bd',shininess:TH.frozen?12:90}));
    m.position.set((x0+x1)/2,lakeY,(z0+z1)/2); root.add(m); }
  const sky=new THREE.Group();
  const dome=new THREE.Mesh(new THREE.SphereGeometry(900,24,12), new THREE.ShaderMaterial({side:THREE.BackSide,fog:false,depthWrite:false,uniforms:{top:{value:new THREE.Vector3(...TH.skyTop)},hor:{value:new THREE.Vector3(...TH.skyHor)},cloud:{value:TH.cloud}},
    vertexShader:'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader:`uniform vec3 top; uniform vec3 hor; uniform float cloud; varying vec3 d; float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){ float y=max(d.y,0.); vec3 c=mix(hor,top,pow(y,.55));
        vec2 u=d.xz/(y+.12); float cl=n(u*1.3)*.6+n(u*3.1)*.28+n(u*7.)*.12; c=mix(c,mix(vec3(1.,.98,.95),hor*.92,clamp(cloud-1.,0.,1.)),smoothstep(.52-.28*(cloud-.5),.8-.2*(cloud-.5),cl)*smoothstep(.0,.12,y));
        float s=max(dot(d,normalize(vec3(.5,.42,.75))),0.); c+=vec3(1.,.82,.5)*(pow(s,600.)*1.2+pow(s,12.)*.18); gl_FragColor=vec4(c,1.); }`}));
  dome.renderOrder=-2; sky.add(dome);
  const ridge=new Batch(), rc=C(TH.ridge); for(let i=0;i<260;i++){ const a=i/260*Math.PI*2+R()*.02, h=(14+R()*16+vnoise(i/17,3)*26)*TH.ridgeH, w=13+R()*9;
    ridge.add(cone,Math.sin(a)*480,-30,Math.cos(a)*480,w,h+30,w,R()*6,rc);
    if(TH.caps&&h>40) ridge.add(cone,Math.sin(a)*480,h*.55,Math.cos(a)*480,w*.52,h*.5,w*.52,0,C('#f4f7fa')); }
  const rm=ridge.mesh(new THREE.MeshBasicMaterial({vertexColors:true,fog:false})); rm.renderOrder=-1; sky.add(rm);
  root.add(sky);
  function near(x,z){ const ci=Math.floor(x/OC), cj=Math.floor(z/OC), out=[];
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const l=obstacles.get(okey(ci+a,cj+b)); if(l) out.push(...l);} return out; }
  return {root, sky, obstacles:near, theme:TH};
}
