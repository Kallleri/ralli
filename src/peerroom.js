// ---------- itsenäinen kaksinpeli (PeerJS / WebRTC), kun Clauden room-ominaisuutta ei ole ----------
// Tarjoaa saman rajapinnan kuin room: presence(patch), peers(), onPeers(fn, onClose).
// Huonekoodi → PeerJS-tunnus 'ksr78-<koodi>'. Ensimmäinen koodin ottanut on keskus, toinen liittyy siihen. Kolmas hylätään.
function peerAvailable(){ return typeof window.Peer==='function'; }
function createPeerRoom(code){
  return new Promise((resolve,reject)=>{
    const cfg=window.KSR_PEER||{}, hubId='ksr78-'+code.toLowerCase();
    const mine={}, opp={state:null,id:null}; let conn=null, peer=null, closed=false, done=false, listener=null, closeCb=null;
    const notify=()=>{ if(listener) try{ listener(); }catch(e){} };
    const room={ code,
      presence(patch){ Object.assign(mine,patch); if(conn&&conn.open) try{ conn.send({p:patch}); }catch(e){} return Promise.resolve(); },
      peers(){ const out=[{peer:peer.id,sameTab:true,kind:'viewer',presence:mine}]; if(conn&&conn.open&&opp.state) out.push({peer:conn.peer,sameTab:false,kind:'viewer',presence:opp.state}); return out; },
      onPeers(fn,onClose){ listener=fn; closeCb=onClose; },
      close(){ closed=true; try{ if(conn&&conn.open) conn.send({bye:1}); }catch(e){} try{ peer.destroy(); }catch(e){} } };
    addEventListener('pagehide',()=>room.close());
    const drop=(c)=>{ if(conn===c){ conn=null; opp.state=null; try{ c.close(); }catch(e){} notify(); } };
    const attach=(c)=>{ conn=c; opp.state=null; let rx=performance.now();
      const hb=setInterval(()=>{ if(conn!==c){ clearInterval(hb); return; } try{ c.send({h:1}); }catch(e){} if(performance.now()-rx>6000) drop(c); },1000);
      const open=()=>{ try{ c.send({p:Object.assign({},mine)}); }catch(e){} };
      c.on('data',(d)=>{ if(!d||typeof d!=='object') return; rx=performance.now(); if(d.bye){ drop(c); return; } if(d.full){ drop(c); fail('Huone on jo täynnä.'); return; } if(!d.p||typeof d.p!=='object') return; opp.state=Object.assign(opp.state||{},d.p); notify(); });
      c.on('close',()=>{ if(conn===c){ conn=null; opp.state=null; notify(); } });
      c.on('error',()=>{ if(conn===c){ conn=null; opp.state=null; notify(); } });
      if(c.open) open(); else c.on('open',open); };
    const fail=(msg)=>{ if(!done){ done=true; try{ peer.destroy(); }catch(e){} reject(new Error(msg)); } else if(!closed&&closeCb){ closeCb(); } };
    const joinAsGuest=()=>{
      peer=new window.Peer(undefined,cfg);
      peer.on('open',()=>{ const c=peer.connect(hubId,{reliable:true}); let ok=false;
        c.on('open',()=>{ ok=true; attach(c); if(!done){ done=true; resolve(room); } });
        setTimeout(()=>{ if(!ok) fail('Yhteyttä ei saatu. Tarkista koodi ja verkko.'); },12000); });
      peer.on('error',(e)=>fail(e&&e.type==='peer-unavailable'?'Huonetta ei löytynyt. Isäntä ei ole enää paikalla.':'Yhteysvirhe: '+(e&&e.type||'tuntematon')));
      peer.on('disconnected',()=>{ if(done&&!closed&&closeCb) closeCb(); }); };
    peer=new window.Peer(hubId,cfg);
    peer.on('open',()=>{ if(!done){ done=true; resolve(room); } });
    peer.on('connection',(c)=>{ if(conn&&conn.open){ c.on('open',()=>{ try{ c.send({full:1}); }catch(e){} setTimeout(()=>c.close(),200); }); return; } attach(c); });
    peer.on('error',(e)=>{ if(e&&e.type==='unavailable-id'&&!done){ try{ peer.destroy(); }catch(x){} joinAsGuest(); } else fail('Yhteysvirhe: '+(e&&e.type||'tuntematon')); });
    peer.on('disconnected',()=>{ if(done&&!closed&&closeCb) closeCb(); });
  });
}
