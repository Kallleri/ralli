// ---- Äänet (WebAudio) ja kartanlukija (puhesynteesi)
const Sound=(function(){
  let ac,master,vgain,o1,o2,filt,eg,ng,nf,noise,on=true,voice=null,clips={},decoded=false,nextFree=0;
  function init(){ if(ac){ac.resume&&ac.resume();return;} const A=window.AudioContext||window.webkitAudioContext; if(!A)return;
    ac=new A(); master=ac.createGain(); master.gain.value=on?.7:0; master.connect(ac.destination); vgain=ac.createGain(); vgain.gain.value=1.7; vgain.connect(master); loadClips();
    o1=ac.createOscillator(); o1.type='sawtooth'; o2=ac.createOscillator(); o2.type='square'; filt=ac.createBiquadFilter(); filt.type='lowpass'; eg=ac.createGain(); eg.gain.value=0;
    const g2=ac.createGain(); g2.gain.value=.5; o1.connect(filt); o2.connect(g2); g2.connect(filt); filt.connect(eg); eg.connect(master); o1.start(); o2.start();
    noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate); const d=noise.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
    const src=ac.createBufferSource(); src.buffer=noise; src.loop=true; nf=ac.createBiquadFilter(); nf.type='bandpass'; nf.Q.value=.6; ng=ac.createGain(); ng.gain.value=0; src.connect(nf); nf.connect(ng); ng.connect(master); src.start(); }
  function engine(rpm,thr,speed,slip,asph,air,pitch){ if(!ac)return; const t=ac.currentTime, f=(38+rpm*125)*(pitch||1);
    o1.frequency.setTargetAtTime(f,t,.04); o2.frequency.setTargetAtTime(f*.502,t,.04); filt.frequency.setTargetAtTime(300+rpm*1500+thr*700,t,.05);
    eg.gain.setTargetAtTime(.09+thr*.07,t,.05); ng.gain.setTargetAtTime(air?0:asph?slip*.22:Math.min(.2,speed/180)+slip*.2,t,.07); nf.frequency.setTargetAtTime(asph&&slip>.4?1900:600+speed*14,t,.1); }
  function quiet(){ if(!ac)return; eg.gain.setTargetAtTime(0,ac.currentTime,.1); ng.gain.setTargetAtTime(0,ac.currentTime,.1); }
  function thump(v){ if(!ac||v<.03)return; const s=ac.createBufferSource(); s.buffer=noise; const f=ac.createBiquadFilter(); f.type='lowpass'; f.frequency.value=500+v*900; const g=ac.createGain();
    g.gain.setValueAtTime(Math.min(.9,v*1.4),ac.currentTime); g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.25); s.connect(f); f.connect(g); g.connect(master); s.start(); s.stop(ac.currentTime+.26); }
  function beep(freq,len){ if(!ac)return; const o=ac.createOscillator(), g=ac.createGain(); o.frequency.value=freq; g.gain.setValueAtTime(.25,ac.currentTime); g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+len); o.connect(g); g.connect(master); o.start(); o.stop(ac.currentTime+len); }
  function loadClips(){ if(decoded||typeof VOICE==='undefined') return; decoded=true;
    for(const k in VOICE){ try{ const bin=atob(VOICE[k]), buf=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) buf[i]=bin.charCodeAt(i);
        const p=ac.decodeAudioData(buf.buffer,(b)=>{clips[k]=b;},()=>{}); if(p&&p.catch) p.catch(()=>{}); }catch(e){} } }
  // kartanlukija: toistaa klipit peräkkäin; jos edellinen puhe on vielä kesken, uusi odottaa tai jää pois
  function sayKeys(keys,fallbackText){ if(!on) return;
    if(ac&&keys.every(k=>clips[k])){ const now=ac.currentTime; if(nextFree>now+1.6) return; let t=Math.max(now+.02,nextFree);
      for(const k of keys){ const s=ac.createBufferSource(); s.buffer=clips[k]; s.connect(vgain); s.start(t); t+=clips[k].duration+(k==='sitten'?.04:.07); } nextFree=t; return; }
    say(fallbackText||''); }
  function say(text){ if(!text) return; try{ if(!on||!window.speechSynthesis)return; const u=new SpeechSynthesisUtterance(text); u.lang='fi-FI'; u.rate=1.35; u.volume=1;
      voice=voice||speechSynthesis.getVoices().find(v=>v.lang&&v.lang.toLowerCase().startsWith('fi')); if(voice)u.voice=voice; speechSynthesis.cancel(); speechSynthesis.speak(u);}catch(e){} }
  function setOn(v){ on=v; if(master) master.gain.value=v?.7:0; if(!v&&window.speechSynthesis) speechSynthesis.cancel(); }
  return {init,engine,quiet,thump,beep,say,sayKeys,setOn,get on(){return on;},get ready(){return !!clips.o3;}};
})();
