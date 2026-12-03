/* ===== features.js — carregue DEPOIS do bosses.js =====
   Menu de pausa (Esc/P), controles, dificuldade, som e música (WebAudio),
   barra de recarga das skills, conquistas, loot dos novos chefes,
   Modos Boss Rush (Panteão) e Torre das Sombras, Loja de Talentos, Skins e Clima Dinâmico. */
(function(){
 const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
 let open=false,diff=ls.get('jdiff')||'normal',muted=ls.get('jmute')==='1';
 const DF={facil:{n:'Fácil',dano:.7,vida:.8},normal:{n:'Normal',dano:1,vida:1},dificil:{n:'Difícil',dano:1.4,vida:1.35}};
 if(!DF[diff])diff='normal';

 /* ---------- DADOS EXTRAS NO SAVE ---------- */
 function ensureSv(){
  sv.talents=Object.assign({vit:0,atk:0,skl:0,flk:0},sv.talents||{});
  sv.skin=sv.skin||'padrao';
  sv.towerBest=sv.towerBest||0;
  sv.rushBest=sv.rushBest||0;
 }
 ensureSv();

 /* ---------- ESTILO ---------- */
 const st=document.createElement('style');
 st.textContent=`
 #pm{position:absolute;inset:0;z-index:30;display:none;align-items:center;justify-content:center;background:#000a;color:#eee;font-family:inherit}
 #pm .box{background:#14121cf0;border:1px solid #e0b84a;border-radius:10px;padding:1.2em 1.6em;min-width:min(86vw,380px);max-width:92vw;max-height:88vh;overflow:auto;text-align:center}
 #pm h2{margin:0 0 .6em;color:#e0b84a;letter-spacing:.1em}
 #pm button{display:block;width:100%;margin:.35em 0;padding:.6em;background:#2a2538;color:#eee;border:1px solid #6a5a8a;border-radius:6px;font-size:1em;cursor:pointer}
 #pm button:hover,#pm button.on{background:#e0b84a;color:#111}
 #pm .row{display:flex;gap:.4em}#pm .row button{margin:.35em 0}
 #pm p,#pm li{font-size:.9em;text-align:left;margin:.25em 0}#pm ul{padding-left:1.1em;margin:.3em 0}
 #skh{position:absolute;left:50%;bottom:4.5%;transform:translateX(-50%);display:none;gap:.5em;z-index:6;pointer-events:none}
 #skh .k{position:relative;width:3.1em;height:3.1em;border:1px solid #8a7ab0;border-radius:8px;background:#14121ccc;color:#fff;font:bold .9em monospace;display:flex;align-items:center;justify-content:center;overflow:hidden}
 #skh .k i{position:absolute;left:0;right:0;bottom:0;background:#000b;height:0}
 #skh .k small{position:absolute;top:1px;right:3px;font-size:.6em;color:#ccc}
 #skh .k.rd{border-color:#e0b84a;box-shadow:0 0 8px #e0b84a88}
 #toast{position:absolute;right:2%;top:13%;z-index:25;display:flex;flex-direction:column;gap:.4em;pointer-events:none}
 #toast div{background:#14121cf0;border-left:4px solid #e0b84a;color:#fff;padding:.5em .9em;border-radius:4px;font-size:.9em;animation:tin .3s}
 #mtag{position:absolute;right:2%;top:3.2%;z-index:5;background:rgba(12,10,18,.82);border:1px solid rgba(224,184,74,.65);border-radius:6px;padding:.4em .85em;color:#e0b84a;font-weight:bold;font-size:.88rem;text-shadow:0 2px 4px #000;pointer-events:none;display:none}
 .boon-box{background:#161224f5;border:2px solid #e0b84a;border-radius:12px;padding:1.2em 1.5em;max-width:540px;width:92vw;text-align:center}
 .boon-box h2{color:#e0b84a;margin:0 0 .3em}
 .boon-btn{display:block;width:100%;margin:.45em 0;padding:.7em 1em;background:#261f38;color:#f5ecd8;border:1px solid #9a6bff;border-radius:8px;cursor:pointer;text-align:left;font-size:.92rem}
 .boon-btn:hover{background:#e0b84a;color:#111;border-color:#fff}
 @keyframes tin{from{opacity:0;transform:translateX(30px)}to{opacity:1;transform:none}}`;
 document.head.appendChild(st);
 const W=document.getElementById('w')||document.body;
 const pm=document.createElement('div');pm.id='pm';W.appendChild(pm);
 const sh=document.createElement('div');sh.id='skh';W.appendChild(sh);
 const tt=document.createElement('div');tt.id='toast';W.appendChild(tt);
 const mtag=document.createElement('div');mtag.id='mtag';W.appendChild(mtag);
 const toast=t=>{const d=document.createElement('div');d.textContent=t;tt.appendChild(d);setTimeout(()=>d.remove(),4200)};

 /* ---------- ÁUDIO ---------- */
 let AC=null,master=null,mus=null;
 function ac(){
  if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=muted?0:.5;master.connect(AC.destination);music()}catch(e){AC=null}}
  if(AC&&AC.state==='suspended')try{AC.resume()}catch(e){}
  return AC}
 function tone(f,d,type,vol,to){try{const a=ac();if(!a)return;const t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type=type||'square';o.frequency.setValueAtTime(f,t);
  if(to)o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);g.gain.setValueAtTime(vol||.15,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.02)}catch(e){}}
 function noise(d,vol,fr){try{const a=ac();if(!a)return;const n=Math.floor(a.sampleRate*d),b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*(1-i/n);
  const s=a.createBufferSource();s.buffer=b;const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=fr||1500;const g=a.createGain();g.gain.value=vol||.2;s.connect(f);f.connect(g);g.connect(master);s.start()}catch(e){}}
 const SFX={
  hit(){noise(.1,.25,2200);tone(180,.09,'square',.12,70)},
  heavy(){noise(.2,.4,1400);tone(120,.2,'sawtooth',.2,40)},
  hurt(){noise(.18,.3,900);tone(130,.28,'sawtooth',.22,50)},
  skill(){tone(280,.4,'sawtooth',.14,1000);noise(.25,.15,3000)},
  heal(){tone(440,.3,'sine',.15,880);setTimeout(()=>tone(660,.3,'sine',.12,990),120)},
  roar(){tone(95,1,'sawtooth',.28,38);noise(.8,.25,500)},
  thunder(){noise(.65,.32,420);tone(65,.45,'sawtooth',.18,28)},
  win(){[392,494,587,784].forEach((f,i)=>setTimeout(()=>tone(f,.5,'triangle',.18),i*140))},
  ach(){tone(660,.15,'triangle',.15);setTimeout(()=>tone(990,.25,'triangle',.15),130)}};
 const sfx=n=>{try{SFX[n]()}catch(e){}};
 function music(){
  const a=AC;mus={g:a.createGain(),o:[]};mus.g.gain.value=.05;mus.g.connect(master);
  [55,82.4,110].forEach((f,i)=>{const o=a.createOscillator();o.type=i===2?'triangle':'sine';o.frequency.value=f;const g=a.createGain();g.gain.value=i===2?0:1;o.connect(g);g.connect(mus.g);o.start();mus.o.push(g)});
  const l=a.createOscillator(),lg=a.createGain();l.frequency.value=.12;lg.gain.value=.025;l.connect(lg);lg.connect(mus.g.gain);l.start();
  setInterval(()=>{const boss=typeof S!=='undefined'&&S==='play'&&E.some(e=>e.hp>0&&e.d.boss),t=AC.currentTime;
   mus.g.gain.setTargetAtTime(boss?.09:.05,t,1.5);mus.o[2].gain.setTargetAtTime(boss?.8:0,t,1.5)},1000)}
 function setMute(m){muted=m;ls.set('jmute',m?'1':'0');if(master)master.gain.value=m?0:.5}
 ['keydown','pointerdown'].forEach(ev=>addEventListener(ev,()=>ac(),{passive:true}));

 /* ---------- 5. AMBIENTAÇÃO DAS ARENAS (CLIMA DINÂMICO) ---------- */
 const climateGroup=new THREE.Group();sc.add(climateGroup);
 let curClimate='default',lightningT=6;
 function setClimate(mode){
  curClimate=mode||'default';
  climateGroup.traverse(o=>{if(o.isMesh){if(o.geometry)o.geometry.dispose();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose()}}});
  climateGroup.clear();
  forestTheme(false);windTheme(false);
  ashM.material.size=.17;ashM.material.opacity=.55;
  if(mode==='wind'){
   windTheme(true);
  }else if(mode==='forest'){
   forestTheme(true);
  }else if(mode==='volcano'){
   if(terrainMaterial)terrainMaterial.color.setHex(0x8a584c);
   if(grassTufts)grassTufts.visible=false;
   setSky(0x2e110c);
   hemi.color.setHex(0xff9a66);hemi.groundColor.setHex(0x2a0c08);hemi.intensity=.75;
   sun.color.setHex(0xff7733);sun.intensity=1.15;
   ashM.material.size=.26;ashM.material.opacity=.88;
   const obsidian=new THREE.MeshStandardMaterial({color:0x221414,roughness:.85}),lava=new THREE.MeshBasicMaterial({color:0xff5510});
   for(let i=0;i<20;i++){const a=i/20*6.283,r=28+(i*13%34),x=Math.cos(a)*r,z=Math.sin(a)*r,y=hg(x,z),h=3+(i%5)*1.4;
    const rk=new THREE.Mesh(new THREE.ConeGeometry(1.1+(i%3)*.4,h,5),obsidian);rk.position.set(x,y+h/2-.3,z);climateGroup.add(rk);
    if(i%2===0){const lv=new THREE.Mesh(new THREE.SphereGeometry(.55,8,6),lava);lv.position.set(x,y+.25,z);lv.scale.set(1.4,.35,1.4);climateGroup.add(lv)}}
  }else if(mode==='abyss'){
   if(terrainMaterial)terrainMaterial.color.setHex(0x6e5e82);
   if(grassTufts)grassTufts.visible=false;
   setSky(0x120a22);
   hemi.color.setHex(0x9a6bff);hemi.groundColor.setHex(0x12081c);hemi.intensity=.68;
   sun.color.setHex(0xb88aff);sun.intensity=.65;
   ashM.material.size=.22;ashM.material.opacity=.8;
   const monoMat=new THREE.MeshStandardMaterial({color:0x1a1228,roughness:.7,metalness:.2}),runeMat=new THREE.MeshBasicMaterial({color:0xb05cff});
   for(let i=0;i<16;i++){const a=i/16*6.283,r=29+(i*11%28),x=Math.cos(a)*r,z=Math.sin(a)*r,y=hg(x,z),h=5+(i%4)*1.8;
    const pl=new THREE.Mesh(new THREE.BoxGeometry(1.3,h,1.3),monoMat);pl.position.set(x,y+h/2-.2,z);pl.rotation.y=-a;climateGroup.add(pl);
    const rn=new THREE.Mesh(new THREE.OctahedronGeometry(.45,0),runeMat);rn.position.set(x,y+h+.7,z);climateGroup.add(rn)}
  }
 }
 window.getClimate=()=>curClimate;
 function climateForBoss(b){
  if(b==='noctrix')return'wind';
  if(b==='rootwarden')return'forest';
  if(b==='dragao')return'volcano';
  if(b==='imperador')return'abyss';
  return'default';
 }
 const _restoreSky=restoreStageSky;
 restoreStageSky=function(){
  if(curClimate==='volcano'){setSky(0x2e110c);return}
  if(curClimate==='abyss'){setSky(0x120a22);return}
  _restoreSky();
 };
 const _ashUp=ashUp;
 ashUp=function(dt){
  _ashUp(dt);
  if(P.aw)return;
  if(curClimate==='volcano')ashM.material.color.setHex(0xff6a1a);
  else if(curClimate==='abyss')ashM.material.color.setHex(0xb06aff);
  else if(curClimate==='forest')ashM.material.color.setHex(0x88ffd0);
 };
 const _P0=P0;
 P0=function(){_P0();setClimate('default');applySkin();mtag.style.display='none'};

 /* ---------- 4. SKINS E TALENTOS DE RUNAS ---------- */
 const SKINS={
  padrao:{n:'Manto Runcandel (Padrão)',c:0,cape:0x172729,blade:0xd0d4d0,em:0x000000,aura:0x9a6bff,desc:'Traje clássico de caçador das sombras.'},
  cinzarax:{n:'Armadura de Cinzarax',c:1500,cape:0x7a160e,blade:0xff7a22,em:0x551800,aura:0xff5510,desc:'Forjada com escamas ardentes do Dragão de Cinzas.'},
  imperador:{n:'Manto do Imperador Abissal',c:2000,cape:0x2a0e46,blade:0xc47aff,em:0x381066,aura:0x9a3cff,desc:'Tecido com a escuridão do Trono Sem Rosto.'},
  lunar:{n:'Veste da Lua Silenciosa',c:1200,cape:0x143e4e,blade:0x7ce8ff,em:0x103848,aura:0x44d8ff,desc:'Brilha com a luz mística do Bosque da Lua.'},
  vermont:{n:'Ouro Real de Vermont',c:1800,cape:0x821822,blade:0xffe066,em:0x443008,aura:0xffcc33,desc:'Armadura de gala dourada e escarlate.'}
 };
 let ownedSkins=['padrao'];try{ownedSkins=JSON.parse(ls.get('jskins')||'["padrao"]')}catch(e){}
 if(!ownedSkins.includes('padrao'))ownedSkins.push('padrao');

 function applySkin(){
  ensureSv();
  const sk=SKINS[sv.skin]||SKINS.padrao;
  if(P.cape)P.cape.traverse(m=>{if(m.isMesh&&m.material&&m.material.color)m.material.color.setHex(sk.cape)});
  if(P.bl&&P.bl.material){P.bl.material.color.setHex(sk.blade);if(!P.aw&&P.bl.material.emissive)P.bl.material.emissive.setHex(sk.em)}
  if(typeof aura!=='undefined')aura.color.setHex(sk.aura);
  if(P.aur&&P.aur.material)P.aur.material.color.setHex(sk.aura);
 }
 applySkin();

 const TALENTS={
  vit:{n:'🩸 Sangue de Dragão',max:5,cost:600,desc:'+30 de Vida Máxima permanente por nível.'},
  atk:{n:'⚔️ Força de Solderet',max:5,cost:700,desc:'+5 de Dano Base em todos os golpes por nível.'},
  skl:{n:'✨ Maestria Arcana',max:5,cost:800,desc:'+15% de dano nas Skills (Z/X/C/L) e -8% de recarga por nível.'},
  flk:{n:'🧪 Alquimia Carmesim',max:3,cost:1200,desc:'+1 Frasco de Vida (R) e +1 Frasco Espiritual (T) por nível.'}
 };
 function applyPlayerBonuses(){
  ensureSv();
  const t=sv.talents;
  if(!F||!F.pro){
   P.mhp=mhpF()+t.vit*30;P.hp=P.mhp;
   P.dm=dmgF()+t.atk*5+(t.skl*2);
   P.fh=3+t.flk;P.ff=2+t.flk;
  }
  if(window.JINSK){
   const cdMul=Math.max(.5,1-t.skl*.08);
   JINSK.SKL.KeyZ.cd=+(6*cdMul).toFixed(2);
   JINSK.SKL.KeyX.cd=+(5*cdMul).toFixed(2);
   JINSK.SKL.KeyC.cd=+(9*cdMul).toFixed(2);
   JINSK.SKL.KeyH.cd=+(14*cdMul).toFixed(2);
  }
  applySkin();
 }

 const _fight=fight;
 fight=function(cfg){
  const p=_fight(cfg);
  applyPlayerBonuses();
  const cBoss=cfg&&cfg.c&&cfg.c.boss;
  setClimate(cBoss?climateForBoss(cBoss):'default');
  return p;
 };

 /* ---------- TELAS DO LOBBY: TALENTOS, SKINS, PANTEÃO E TORRE ---------- */
 window.talentsMenu=function(){
  ensureSv();
  ov(`<main class="forge-screen">
   <header class="gear-header"><div><p class="lobby-eyebrow">ALTAR DE SOLDERET</p><h2>Talentos & Runas</h2><p class="gear-subtitle">Aprimore seus atributos permanentemente · Runas: ✦ ${sv.rn}</p></div><button onclick="lobby()">Voltar</button></header>
   <section class="item-grid forge-grid">${Object.entries(TALENTS).map(([id,t])=>{
    const lv=sv.talents[id]||0,full=lv>=t.max,price=t.cost*(lv+1),can=!full&&sv.rn>=price;
    return `<article class="item-card recipe-card"><div class="item-copy"><span class="item-slot">NÍVEL ${lv} / ${t.max}</span><h3>${t.n}</h3><p>${t.desc}</p><strong style="display:block;margin:.4em 0;color:#e0b84a">${full?'NÍVEL MÁXIMO':`Custo: ✦ ${price} runas`}</strong><button class="craft-button" onclick="buyTalent('${id}')" ${full||!can?'disabled':''}>${full?'✓ Completo':can?'Aprimorar':'Runas insuficientes'}</button></div></article>`;
   }).join('')}</section>
  </main>`);
 };
 window.buyTalent=function(id){
  ensureSv();
  const t=TALENTS[id],lv=sv.talents[id]||0,price=t.cost*(lv+1);
  if(lv>=t.max||sv.rn<price)return;
  sv.rn-=price;sv.talents[id]=lv+1;save();sfx('ach');
  toast('Aprimorado: '+t.n+' Nv.'+(lv+1));
  talentsMenu();
 };

 window.skinsMenu=function(){
  ensureSv();
  ov(`<main class="forge-screen">
   <header class="gear-header"><div><p class="lobby-eyebrow">GUARDARROUPA REAL</p><h2>Skins & Armaduras Visuais</h2><p class="gear-subtitle">Personalize o manto, a lâmina e a aura · Runas: ✦ ${sv.rn}</p></div><button onclick="lobby()">Voltar</button></header>
   <section class="item-grid forge-grid">${Object.entries(SKINS).map(([id,s])=>{
    const own=ownedSkins.includes(id),eq=sv.skin===id,can=own||sv.rn>=s.c;
    const hex=c=>'#'+c.toString(16).padStart(6,'0');
    return `<article class="item-card recipe-card"><div style="width:64px;height:64px;border-radius:10px;border:2px solid #e0b84a;background:linear-gradient(135deg,${hex(s.cape)} 45%,${hex(s.blade)} 100%);box-shadow:0 0 14px ${hex(s.aura)}88;flex-shrink:0"></div><div class="item-copy"><span class="item-slot">${eq?'EQUIPADO':own?'DESBLOQUEADO':`✦ ${s.c} RUNAS`}</span><h3>${s.n}</h3><p>${s.desc}</p><button class="craft-button" onclick="selectSkin('${id}')" ${eq||!can?'disabled':''}>${eq?'✓ Em uso':own?'Equipar':can?`Desbloquear (✦ ${s.c})`:'Runas insuficientes'}</button></div></article>`;
   }).join('')}</section>
  </main>`);
 };
 window.selectSkin=function(id){
  ensureSv();
  const s=SKINS[id];if(!s)return;
  if(!ownedSkins.includes(id)){
   if(sv.rn<s.c)return;
   sv.rn-=s.c;ownedSkins.push(id);ls.set('jskins',JSON.stringify(ownedSkins));
  }
  sv.skin=id;save();applySkin();sfx('ach');
  toast('Visual equipado: '+s.n);
  skinsMenu();
 };

 /* ---------- 3. NOVOS MODOS: BOSS RUSH (PANTEÃO) E TORRE DAS SOMBRAS ---------- */
 let runBuff={dmg:1,vamp:0,def:1};
 const RUSH_BOSSES=['kajin','quazito','dante','noctrix','rootwarden','dragao','imperador'];
 const BOSS_DESC={
  kajin:'Espadachim de elite com estocadas rápidas e cortes duplos.',
  quazito:'Fera colossal do gelo com saltos esmagadores e ondas de choque.',
  dante:'Mestre da lâmina ardente com combos de 3 golpes e projéteis de fogo.',
  noctrix:'Corcel de guerra blindado e seu cavaleiro lanceiro em investidas mortais.',
  rootwarden:'Arquimago do bosque místico com chuva de meteoros arcanos e orbes.',
  dragao:'Dragão ancestral de cinzas com sopro de fogo, voo vulcânico e garras.',
  imperador:'Soberano abissal com teleporte nas sombras, clones e tempestade do vazio.'
 };

 function cleanArena(){
  E.forEach(e=>{sc.remove(e.g);e.tele&&sc.remove(e.tele);e.breath&&sc.remove(e.breath)});E=[];
  PJ.forEach(p=>sc.remove(p.m));PJ.length=0;
  EP.forEach(p=>sc.remove(p.m));EP.length=0;
  DEAD.forEach(o=>sc.remove(o.e.g));DEAD.length=0;
  SP.forEach(s=>sc.remove(s.m));SP.length=0;
  RF.forEach(r=>sc.remove(r.m));RF.length=0;
 }

 function resetPlayerForArena(keepStats){
  ensureSv();
  const t=sv.talents;
  const curHp=P.hp,curMhp=P.mhp,curFp=P.fp,curMfp=P.mfp,curFh=P.fh,curFf=P.ff,curDm=P.dm,curMst=P.mst;
  const eqMst=Math.max(mstF(),120);
  Object.assign(P,{x:0,z:-14,face:0,s:'idle',t:0,inv:.5,st:keepStats?curMst:eqMst,mst:keepStats?curMst:eqMst,fp:keepStats?curFp:100,mfp:keepStats?curMfp:100,aw:0,cg:0,gc:0,bs:0,lock:null,stReg:0,vx:0,vz:0,vy:0,jy:0,air:0,sprint:0,buf:null,bufT:0});
  P.rig.rotation.set(0,0,0);P.arm.rotation.set(2.15,0,0);if(P.weapon)P.weapon.rotation.set(-.65,0,0);
  aura.intensity=0;if(P.aur)P.aur.visible=false;
  if(!keepStats){
   applyPlayerBonuses();
   // Poder Equalizado de Campeão para Arena (Panteão e Torre)
   P.mhp=Math.max(P.mhp,240+t.vit*25);P.hp=P.mhp;
   P.dm=Math.max(P.dm,28+t.atk*4+t.skl*2);
   P.fh=Math.max(P.fh,4+t.flk);P.ff=Math.max(P.ff,3+t.flk);
  }else{
   P.hp=curHp;P.mhp=curMhp;P.fh=curFh;P.ff=curFf;P.dm=curDm;
   applySkin();
  }
  cy=0;cp=.22;CF.snap=1;CF.k=1;
 }

 function spawnPantheonBoss(bKey){
  setClimate(climateForBoss(bKey));
  spawn(bKey,0,18);
  const b=E[E.length-1];
  if(b){
   b.d={...b.d,hp:600,poise:85};
   b.hp=600;b.poise=85;
  }
 }

 window.pantheonMenu=function(){
  ensureSv();
  ov(`<main class="forge-screen">
   <header class="gear-header"><div><p class="lobby-eyebrow">ARENA DOS CAMPEÕES · ⚖️ PODER EQUALIZADO</p><h2>🏆 Panteão dos Chefes</h2><p class="gear-subtitle">Atributos nivelados: Jin e todos os 7 chefes lutam no mesmo patamar de poder · Melhor tempo: <b style="color:#e0b84a">${sv.rushBest?sv.rushBest+'s':'Sem recorde'}</b></p></div><button onclick="lobby()">Voltar</button></header>
   <section class="gear-stats">
    <div><span>⚖️ BALANCEAMENTO</span><strong>Poder Equalizado (600 HP)</strong></div>
    <div><span>🧪 ENTRE LUTAS</span><strong>+45% Vida e +1 Frasco</strong></div>
    <div><span>✦ RECOMPENSA</span><strong>+8.000 Runas</strong></div>
   </section>
   <div style="margin:.4rem 0 1rem;padding:1rem;border:2px solid #e0b84a;background:linear-gradient(135deg,rgba(55,40,18,.95),rgba(18,14,24,.95));display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap">
    <div><span class="item-slot">MODO MARATONA COMPLETA</span><h3 style="margin:.25rem 0;color:#ffe08a">Panteão Completo (Kajin → Imperador Sem Rosto)</h3><p style="margin:0;font-size:.85rem;opacity:.85">Todos os 7 chefes têm poder igualado de Campeão. Use [E] para despertar Bradamante a qualquer momento!</p></div>
    <button class="lobby-primary" onclick="startBossRush()">⚔️ INICIAR PANTEÃO COMPLETO →</button>
   </div>
   <h3 class="forge-section-title">DUELAR CONTRA CHEFE INDIVIDUAL (+600 RUNAS · PODER EQUALIZADO)</h3>
   <section class="item-grid forge-grid">${RUSH_BOSSES.map((k,idx)=>{
    const d=ED[k];
    return `<article class="item-card recipe-card" style="grid-template-columns:1fr"><div class="item-copy"><span class="item-slot">CAMPEÃO #${idx+1} · ⚖️ ♥ 600 VIDA</span><h3>${d.n}</h3><p>${BOSS_DESC[k]||''}</p><button class="craft-button" onclick="startSingleBoss('${k}')">⚔️ Duelar agora</button></div></article>`;
   }).join('')}</section>
  </main>`);
 };

 window.towerMenu=function(){
  ensureSv();
  ov(`<main class="forge-screen">
   <header class="gear-header"><div><p class="lobby-eyebrow">ABISMO INFINITO DE SOLDERET · ⚖️ PODER EQUALIZADO</p><h2>🗼 Torre das Sombras</h2><p class="gear-subtitle">Poder inicial nivelado com progressão justa (+10% por andar) e bênçãos roguelite · Recorde: <b style="color:#e0b84a">Andar ${sv.towerBest||0}</b></p></div><button onclick="lobby()">Voltar</button></header>
   <section class="gear-stats">
    <div><span>🗼 RECORDE ATUAL</span><strong>Andar ${sv.towerBest||0}</strong></div>
    <div><span>👑 GUARDIÕES</span><strong>A cada 4 Andares (Poder Igualado)</strong></div>
    <div><span>✨ BÊNÇÃOS</span><strong>A cada 3 Andares (+350 ✦/andar)</strong></div>
   </section>
   <div style="margin:.4rem 0 1rem;padding:1rem;border:2px solid #9a6bff;background:linear-gradient(135deg,rgba(36,22,58,.95),rgba(14,12,20,.95));display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap">
    <div><span class="item-slot">MODO SOBREVIVÊNCIA INFINITA</span><h3 style="margin:.25rem 0;color:#d8bfff">Iniciar Escalada na Torre das Sombras</h3><p style="margin:0;font-size:.85rem;opacity:.85">Hordas e chefes com poder equilibrado. Cada andar vencido cura +25% de Vida e dá +350 Runas.</p></div>
    <button class="lobby-primary" onclick="startTower()">🗼 INICIAR ESCALADA →</button>
   </div>
   <h3 class="forge-section-title">BÊNÇÃOS DISPONÍVEIS DURANTE A SUBIDA</h3>
   <section class="item-grid forge-grid">
    <article class="item-card recipe-card" style="grid-template-columns:1fr"><div class="item-copy"><span class="item-slot">OFENSIVO</span><h3>🔥 Lâmina Voraz</h3><p>Aumenta em +30% todo o dano causado por espada e habilidades na escalada atual.</p></div></article>
    <article class="item-card recipe-card" style="grid-template-columns:1fr"><div class="item-copy"><span class="item-slot">SUSTENTAÇÃO</span><h3>🩸 Sede de Sangue</h3><p>Cada golpe ou habilidade que atingir um inimigo regenera 4% da sua Vida Máxima.</p></div></article>
    <article class="item-card recipe-card" style="grid-template-columns:1fr"><div class="item-copy"><span class="item-slot">VITALIDADE</span><h3>⚡ Espírito Renovado</h3><p>Ganha +40 de Vida Máxima, restaura 100% da Vida e Espírito e recebe +1 Frasco.</p></div></article>
   </section>
  </main>`);
 };

 window.startSingleBoss=async function(bKey){
  ensureSv();ov();runBuff={dmg:1,vamp:0,def:1};
  const t0=performance.now();
  let r=await new Promise(res=>{
   cleanArena();
   F={pro:0,rush:1,single:1,ri:0,waitNext:0,c:{t:ED[bKey].n,w:[],bi:[],boss:bKey},res:v=>{S='cut';ui(0);mtag.style.display='none';cleanArena();res(v)},wi:0,bs:-1,tt:0,busy:0,done:0,sp:0,hint:0};
   resetPlayerForArena(false);
   S='play';ui(1);
   spawnPantheonBoss(bKey);
   mtag.style.display='block';
   ban('DUELO — '+ED[bKey].n,'win',1500);
  });
  if(r==='win'){
   const sec=Math.round((performance.now()-t0)/1000);
   sv.rn+=600;save();
   ov(`<h2 style="color:#e0b84a">⚔️ VITÓRIA NO DUELO!</h2><p>Você derrotou <b>${ED[bKey].n}</b> em <b style="color:#e0b84a">${sec}s</b>!</p><p>Recompensa: +600 Runas</p><div class="g"><button onclick="startSingleBoss('${bKey}')">Lutar Novamente</button><button onclick="pantheonMenu()">Voltar ao Panteão</button><button onclick="lobby()">Lobby</button></div>`);
  }else if(r==='dead'){
   await ban('DERROTADO','dead',2000);pantheonMenu();
  }else pantheonMenu();
 };

 window.startBossRush=async function(){
  ensureSv();ov();runBuff={dmg:1,vamp:0,def:1};
  const t0=performance.now();
  let r=await new Promise(res=>{
   cleanArena();
   F={pro:0,rush:1,single:0,ri:0,waitNext:0,c:{t:'Panteão dos Chefes',w:[],bi:[],boss:'kajin'},res:v=>{S='cut';ui(0);mtag.style.display='none';cleanArena();res(v)},wi:0,bs:-1,tt:0,busy:0,done:0,sp:0,hint:0};
   resetPlayerForArena(false);
   S='play';ui(1);
   spawnPantheonBoss(RUSH_BOSSES[0]);
   mtag.style.display='block';
   ban('PANTEÃO 1 / '+RUSH_BOSSES.length+' — '+ED[RUSH_BOSSES[0]].n,'win',1600);
  });
  if(r==='win'){
   const sec=Math.round((performance.now()-t0)/1000);
   if(!sv.rushBest||sec<sv.rushBest)sv.rushBest=sec;
   sv.rn+=8000;save();give('rush');
   ov(`<h2 style="color:#e0b84a">🏆 PANTEÃO CONQUISTADO!</h2><p>Você derrotou todos os ${RUSH_BOSSES.length} chefes em sequência!</p><p>Tempo: <b style="color:#e0b84a">${sec}s</b> (Melhor: ${sv.rushBest}s)</p><p>Recompensa: <b style="color:#e0b84a">+8.000 Runas</b></p><div class="g"><button onclick="startBossRush()">Jogar Novamente</button><button onclick="pantheonMenu()">Menu do Panteão</button><button onclick="lobby()">Voltar ao Lobby</button></div>`);
  }else if(r==='dead'){
   const reached=(F?F.ri:0)+1;
   const bonus=(F?F.ri:0)*500;
   if(bonus>0){sv.rn+=bonus;save()}
   await ban('QUEDA NO PANTEÃO ('+reached+'/'+RUSH_BOSSES.length+')','dead',2200);
   ov(`<h2 style="color:#e0b84a">⚔️ FIM DO PANTEÃO</h2><p>Você chegou até o chefe <b>${reached} / ${RUSH_BOSSES.length}</b> (${ED[RUSH_BOSSES[Math.min(RUSH_BOSSES.length-1,reached-1)]].n}).</p>${bonus?`<p>Recompensa pelos chefes vencidos: <b style="color:#e0b84a">+${bonus} Runas</b></p>`:''}<div class="g"><button onclick="startBossRush()">Tentar Novamente</button><button onclick="pantheonMenu()">Menu do Panteão</button><button onclick="lobby()">Voltar ao Lobby</button></div>`);
  }else pantheonMenu();
 };

 window.startTower=async function(){
  ensureSv();ov();runBuff={dmg:1,vamp:0,def:1};
  let r=await new Promise(res=>{
   cleanArena();
   F={pro:0,tower:1,floor:1,cleared:0,floorMaxHp:100,waitNext:0,c:{t:'Torre das Sombras',w:[],bi:[],boss:'kajin'},res:v=>{S='cut';ui(0);mtag.style.display='none';cleanArena();res(v)},wi:0,bs:-1,tt:0,busy:0,done:0,sp:0,hint:0};
   resetPlayerForArena(false);
   S='play';ui(1);
   spawnTowerFloor(1);
  });
  const flReached=F?F.floor:1;
  const cleared=F?(F.cleared||0):0;
  if(flReached>sv.towerBest)sv.towerBest=flReached;
  const gain=cleared*350+(r==='dead'?100:0);
  if(gain>0){sv.rn+=gain;save()}else save();
  if(r==='quit'){towerMenu();return}
  if(r==='dead')await ban('FIM DA ESCALADA — ANDAR '+flReached,'dead',2200);
  ov(`<h2 style="color:#e0b84a">🗼 TORRE DAS SOMBRAS</h2><p>Andar alcançado: <b style="color:#e0b84a;font-size:1.4em">${flReached}</b> · Andares vencidos: <b>${cleared}</b> (Recorde: Andar ${sv.towerBest})</p><p>Recompensa: <b style="color:#e0b84a">+${gain} Runas</b></p><div class="g"><button onclick="startTower()">Subir Novamente</button><button onclick="towerMenu()">Menu da Torre</button><button onclick="lobby()">Voltar ao Lobby</button></div>`);
 };

 function spawnTowerFloor(fl){
  EP.forEach(p=>sc.remove(p.m));EP.length=0;
  DEAD.forEach(o=>sc.remove(o.e.g));DEAD.length=0;
  resetPlayerForArena(fl>1);
  const climates=['default','forest','wind','volcano','abyss'];
  const scale=1+(fl-1)*.1;
  if(fl%4===0){
   const bKey=RUSH_BOSSES[(Math.floor(fl/4)-1)%RUSH_BOSSES.length];
   setClimate(climateForBoss(bKey));
   spawn(bKey,0,18);
   const b=E[E.length-1];
   // Todos os chefes de andar na Torre têm vida base igualada (480) escalada pelo andar
   if(b){const eqHp=Math.round(480*scale);b.d={...b.d,hp:eqHp,poise:85};b.hp=eqHp;b.poise=85;F.floorMaxHp=eqHp}
   ban('ANDAR '+fl+' (GUARDIÃO) — '+ED[bKey].n,'win',1500);
  }else{
   setClimate(climates[fl%climates.length]);
   const pool=['soldier','bandit','wolf','archer','shadebeast'];
   const count=Math.min(6,2+Math.floor(fl/2));
   let sumHp=0;
   const spread=Math.min(2.1,.7+count*.22);
   for(let i=0;i<count;i++){
    const tk=pool[(fl+i*2)%pool.length];
    const an=count===1?0:(i/(count-1)-.5)*spread,dist=15+(i%2)*4;
    spawn(tk,Math.sin(an)*dist,-14+Math.cos(an)*dist);
    const e=E[E.length-1];
    // Hordas com poder base igualado (90 HP base, 110 para shadebeast)
    if(e){const baseHp=tk==='shadebeast'?110:90,eqHp=Math.round(baseHp*scale);e.d={...e.d,hp:eqHp};e.hp=eqHp;sumHp+=eqHp}
   }
   F.floorMaxHp=sumHp||100;
   ban('TORRE — ANDAR '+fl,'win',1100);
  }
  mtag.style.display='block';
 }

 function offerTowerBoon(nextFl){
  F.busy=1;
  P.vx=0;P.vz=0;P.s='idle';
  ov(`<div class="boon-box"><h2>✨ BÊNÇÃO DA TORRE (ANDAR ${nextFl})</h2><p>Escolha uma dádiva de Solderet para continuar subindo:</p>
   <button class="boon-btn" id="bn1"><b>🔥 Lâmina Voraz</b><br>+30% de dano em todos os golpes e skills nesta subida.</button>
   <button class="boon-btn" id="bn2"><b>🩸 Sede de Sangue (Vampirismo)</b><br>Cada golpe acertado recupera +4% da sua Vida Máxima.</button>
   <button class="boon-btn" id="bn3"><b>⚡ Espírito Renovado</b><br>+40 de Vida Máxima, restaura 100% da Vida/Espírito e +1 Frasco.</button>
   <button class="boon-btn" id="bn4"><b>🛡️ Couraça Abissal</b><br>Reduz em 20% o dano sofrido e aumenta +25 de Energia Máxima.</button>
  </div>`);
  const pickBoon=fn=>{fn();ov();sfx('ach');F.busy=0;F.waitNext=0;spawnTowerFloor(nextFl)};
  document.getElementById('bn1').onclick=()=>pickBoon(()=>{runBuff.dmg+=.3});
  document.getElementById('bn2').onclick=()=>pickBoon(()=>{runBuff.vamp+=.04});
  document.getElementById('bn3').onclick=()=>pickBoon(()=>{P.mhp+=40;P.hp=P.mhp;P.fp=P.mfp;P.fh++});
  document.getElementById('bn4').onclick=()=>pickBoon(()=>{runBuff.def*=.8;P.mst+=25;P.st=P.mst});
 }

 /* ---------- DESPERTAR RÁPIDO NO PANTEÃO E NA TORRE ---------- */
 const _awaken=awaken;
 awaken=async function(){
  if(F&&(F.rush||F.tower)){
   if(P.aw||!E.length)return;
   if(P.fp<60){msg('Energia espiritual insuficiente (60)');return}
   P.aw=1;setSky(0x2c2840);ringFx(P.x,P.z,4,0x9a6bff);sfx('skill');msg('⚡ BRADAMANTE DESPERTA!');
   return;
  }
  return _awaken();
 };

 /* ---------- DIFICULDADE E EFEITOS (ganchos) ---------- */
 const _hitE=hitE;
 hitE=function(e,d,h){
  sfx(h?'heavy':'hit');
  const sklMul=1+(sv.talents?sv.talents.skl*.15:0);
  let finalD=d*(runBuff.dmg||1)*sklMul/DF[diff].vida;
  // Limite de dano por golpe: nenhum golpe arranca mais que ~9% da vida de um chefe (~35% se atordoado)
  if(e&&e.d&&e.d.boss){const cap=e.d.hp*(e.stag>0?.35:.09);finalD=Math.min(finalD,cap)}
  if(runBuff.vamp>0&&P.hp>0)P.hp=Math.min(P.mhp,P.hp+P.mhp*runBuff.vamp);
  return _hitE(e,finalD,h);
 };
 const _hitP=hitP;
 hitP=function(dm,a,e){
  const hp=P.hp;
  // Parry perfeito: recompensa de vida e energia
  if(P.s==='guard'&&P.t<.26&&a&&a.p&&P.inv<=0){P.hp=Math.min(P.mhp,P.hp+P.mhp*.06);P.fp=Math.min(P.mfp,P.fp+12);sfx('ach');msg('PARRY PERFEITO! +Vida')}
  let baseDm=dm,mul=DF[diff].dano*(runBuff.def||1);
  if(F&&F.rush){baseDm=Math.min(dm,26)}
  else if(F&&F.tower){baseDm=Math.min(dm,26);mul*=1+((F.floor||1)-1)*.04}
  _hitP(baseDm*mul,a,e);
  if(P.hp<hp)sfx('hurt');
 };
 const _kill=kill;
 kill=function(e){
  if(e.breath){sc.remove(e.breath);e.breath=null}
  _kill(e);
  if(e.d.boss){
   // Remove clones invocados quando o chefe morre
   E.slice().forEach(c=>{if(c.d.k==='shadeclone'){if(c.tele)sc.remove(c.tele);sc.remove(c.g);E=E.filter(x=>x!==c)}});
   sfx('win');onBoss(e);
  }
 };
 const _msg=msg;
 msg=function(t){if(/ENFURECE/.test(t))sfx('roar');return _msg(t)};
 const _hud=hud;
 hud=function(){
  _hud();
  const b=E.find(e=>e.d.boss);
  if(b&&(b.s==='wind'||b.s==='act')&&b.a&&b.a.nm){const ba=document.getElementById('ba');if(ba)ba.textContent=b.a.nm}
  if(F&&F.rush){
   mtag.textContent=F.single?('⚔️ DUELO: '+ED[F.c.boss].n+' · ⏱ '+Math.floor(F.tt)+'s'):('🏆 PANTEÃO '+(F.ri+1)+' / '+RUSH_BOSSES.length+' · ⏱ '+Math.floor(F.tt)+'s');
  }else if(F&&F.tower){
   mtag.textContent='🗼 ANDAR '+F.floor+' · 👾 '+E.length+(runBuff.dmg>1?' · 🔥+'+Math.round((runBuff.dmg-1)*100)+'%':'')+(runBuff.vamp>0?' · 🩸'+Math.round(runBuff.vamp*100)+'%':'');
   if(!b&&E.length>0){
    const bo=document.getElementById('boss'),bn=document.getElementById('bn'),bh=document.getElementById('bh'),bp=document.getElementById('bp'),ba=document.getElementById('ba');
    if(bo&&bn&&bh){
     bo.style.display='block';
     bn.textContent='🗼 Andar '+F.floor+' — Horda das Sombras ('+E.length+' inimigo'+(E.length>1?'s':'')+')';
     if(ba)ba.textContent='';
     const curSum=E.reduce((s,x)=>s+Math.max(0,x.hp),0);
     bh.style.width=Math.max(0,Math.min(100,curSum/(F.floorMaxHp||100)*100))+'%';
     if(bp)bp.style.width='100%';
    }
   }
  }
 };

 /* ---------- CONQUISTAS ---------- */
 const ACH={
  sombra:'Intocável — vencer um chefe sem sofrer golpes',
  facil:'Primeiro Sangue — derrotar um chefe',
  dragao:'Matador de Dragões — derrotar Cinzarax',
  imp:'O Fim do Imperador — derrotar o Imperador Sem Rosto',
  mago:'Quebra-Feitiço — derrotar o Arquimago',
  cav:'Cavaleiro Desmontado — derrotar Noctrix',
  dificil:'Corajoso — derrotar um chefe no Difícil',
  rush:'Deus da Guerra — vencer o Panteão dos Chefes',
  torre10:'Senhor da Torre — alcançar o Andar 10 na Torre das Sombras'
 };
 let got=[];try{got=JSON.parse(ls.get('jach')||'[]')}catch(e){}
 function give(k){if(!ACH[k]||got.includes(k))return;got.push(k);ls.set('jach',JSON.stringify(got));toast('🏆 Conquista: '+ACH[k]);sfx('ach')}
 function onBoss(e){
  give('facil');const n=e.d.n||'';
  if((F&&F.taken|0)===0)give('sombra');
  if(diff==='dificil')give('dificil');
  if(/Cinzarax/.test(n))give('dragao');if(/Imperador/.test(n))give('imp');if(/Arquimago/.test(n))give('mago');if(/Noctrix/.test(n))give('cav')}

 /* ---------- LOOT DOS NOVOS CHEFES ---------- */
 try{if(typeof BOSS_LOOT!=='undefined'){BOSS_LOOT[6]=BOSS_LOOT[6]||{iron:2,moon:2,silver:1};BOSS_LOOT[7]=BOSS_LOOT[7]||{silver:3,wind:2,moon:2,iron:2}}}catch(e){}

 /* ---------- BARRA DE RECARGA DAS SKILLS ---------- */
 const SKN=[['KeyZ','Z'],['KeyX','X'],['KeyC','C'],['KeyH','H']],els={};
 SKN.forEach(([c,l])=>{const d=document.createElement('div');d.className='k';d.innerHTML=l+'<i></i><small></small>';sh.appendChild(d);els[c]=d});
 setInterval(()=>{
  const on=typeof S!=='undefined'&&S==='play';sh.style.display=on?'flex':'none';if(!on||!window.JINSK)return;
  const now=performance.now()/1000;
  SKN.forEach(([c])=>{const s=JINSK.SKL[c],t=JINSK.SKT[c]||0,left=Math.max(0,t-now),d=els[c];
   d.querySelector('i').style.height=left>0?(left/s.cd*100)+'%':'0';
   d.querySelector('small').textContent=left>0?Math.ceil(left):'';
   const ok=P.st>=s.st&&P.fp>=s.fp&&left<=0;d.classList.toggle('rd',ok);d.style.opacity=ok||left>0?1:.55;d.title=s.n})},100);

 /* ---------- BOTÕES NOVOS NO LOBBY ---------- */
 const _lobby=lobby;
 lobby=function(){
  runBuff={dmg:1,vamp:0,def:1};
  _lobby();
  applySkin();
  const nav=document.querySelector('.lobby-nav');
  if(nav&&!nav.querySelector('#b-rush')){
   const items=[
    ['b-rush','🏆','Panteão dos Chefes',pantheonMenu],
    ['b-tower','🗼','Torre das Sombras (Rec: Andar '+(sv.towerBest||0)+')',towerMenu],
    ['b-tal','✨','Talentos & Runas',talentsMenu],
    ['b-skin','🎨','Skins & Armaduras',skinsMenu]
   ];
   items.forEach(([id,ic,tx,fn])=>{
    const b=document.createElement('button');b.id=id;b.className='lobby-link';
    b.innerHTML=`<span aria-hidden="true">${ic}</span><span>${tx}</span><span aria-hidden="true">›</span>`;
    b.onclick=fn;nav.appendChild(b);
   });
  }
 };
 if(typeof S!=='undefined'&&S==='lobby')lobby();

 /* ---------- ARMAS ALTERNATIVAS (teclas 1-4) ---------- */
 const WEAPONS={
  blade:{k:'1',n:'⚔️ Espada Barisada',sc:1,J:{c:14,d:.55,h:.22,m:1,r:3.6,a:2.2},K:{c:30,d:1,h:.52,m:2.3,r:4,a:2.4}},
  dagger:{k:'2',n:'🗡️ Adagas Sombrias (rápidas)',sc:.7,J:{c:8,d:.34,h:.13,m:.6,r:2.8,a:2.0},K:{c:20,d:.7,h:.34,m:1.5,r:3.2,a:2.2}},
  hammer:{k:'3',n:'🔨 Martelo (lento, quebra postura)',sc:1.25,J:{c:20,d:.85,h:.38,m:1.5,r:3.8,a:2.4},K:{c:38,d:1.3,h:.7,m:3,r:4.6,a:2.8}},
  spear:{k:'4',n:'🔱 Lança (longo alcance)',sc:1.15,J:{c:15,d:.62,h:.26,m:1,r:5.2,a:1},K:{c:30,d:1.05,h:.55,m:2.2,r:6,a:1.2}}
 };
 let curWeapon=ls.get('jweapon')||'blade';if(!WEAPONS[curWeapon])curWeapon='blade';
 function setWeapon(id,quiet){
  const w=WEAPONS[id];if(!w)return;curWeapon=id;ls.set('jweapon',id);
  Object.assign(ATK.KeyJ,w.J);Object.assign(ATK.KeyK,w.K);
  if(P.weapon)P.weapon.scale.setScalar(w.sc);
  if(!quiet)toast('Arma: '+w.n);
 }
 setWeapon(curWeapon,true);
 addEventListener('keydown',e=>{
  if(open||e.repeat||typeof S==='undefined'||S!=='play'||P.s!=='idle')return;
  const m={Digit1:'blade',Digit2:'dagger',Digit3:'hammer',Digit4:'spear'}[e.code];
  if(m)setWeapon(m);
 });
 const _fight2=fight;
 fight=function(cfg){const p=_fight2(cfg);setWeapon(curWeapon,true);return p};
 const _P02=P0;
 P0=function(){_P02();if(P.weapon)P.weapon.scale.setScalar(WEAPONS[curWeapon].sc)};

 /* ---------- MENU DE PAUSA ---------- */
 function view(v){
  v=v||'main';let h='';
  if(v==='main'){
   h='<h2>MENU</h2><button id="b1">▶ Continuar</button><button id="b2">🎮 Controles</button><button id="b3">⚔ Dificuldade: '+DF[diff].n+'</button><button id="b4">'+(muted?'🔇 Som: desligado':'🔊 Som: ligado')+'</button><button id="b5">🏆 Conquistas ('+got.length+'/'+Object.keys(ACH).length+')</button>'+(S==='play'?'<button id="b6">🏠 Voltar ao lobby</button>':'')}
  else if(v==='ctrl'){
   h='<h2>CONTROLES</h2><ul><li><b>WASD</b> mover · <b>Shift</b> correr · <b>Espaço</b> pular</li><li><b>V</b> rolar · <b>F</b> defender/aparar</li><li><b>J</b> ou clique: ataque · <b>K</b>: golpe pesado</li><li><b>Q</b> travar alvo · <b>Tab</b> trocar alvo</li><li><b>R</b> poção de vida · <b>T</b> poção espiritual</li><li><b>L</b> onda sombria · <b>G</b> passo das sombras · <b>E</b> despertar</li></ul><p><b>Skills novas</b></p><ul><li><b>Z</b> Redemoinho de Lâminas (25 energia)</li><li><b>X</b> Lanças Sombrias (20 espiritual)</li><li><b>C</b> Quebra-Terra (30 energia)</li><li><b>H</b> Drenar Vida (40 espiritual)</li></ul><ul><li><b>Esc</b> ou <b>P</b> menu · <b>M</b> som</li><li><b>1</b> Espada · <b>2</b> Adagas (rápidas) · <b>3</b> Martelo (quebra postura) · <b>4</b> Lança (alcance)</li></ul><button id="bb">← Voltar</button>'}
  else if(v==='diff'){
   h='<h2>DIFICULDADE</h2><p>Fácil: você leva 30% menos dano e os inimigos morrem mais rápido. Difícil: você leva mais dano e os inimigos são mais resistentes.</p>'+Object.keys(DF).map(k=>'<button data-d="'+k+'" class="'+(k===diff?'on':'')+'">'+DF[k].n+'</button>').join('')+'<button id="bb">← Voltar</button>'}
  else if(v==='ach'){
   h='<h2>CONQUISTAS</h2>'+Object.keys(ACH).map(k=>'<p>'+(got.includes(k)?'🏆 ':'🔒 ')+ACH[k]+'</p>').join('')+'<button id="bb">← Voltar</button>'}
  pm.innerHTML='<div class="box">'+h+'</div>';
  const q=s=>pm.querySelector(s);
  q('#b1')&&(q('#b1').onclick=close);q('#b2')&&(q('#b2').onclick=()=>view('ctrl'));q('#b3')&&(q('#b3').onclick=()=>view('diff'));
  q('#b4')&&(q('#b4').onclick=()=>{setMute(!muted);ac();view('main')});q('#b5')&&(q('#b5').onclick=()=>view('ach'));
  q('#b6')&&(q('#b6').onclick=()=>{close();if(F&&F.res)F.res('quit')});
  q('#bb')&&(q('#bb').onclick=()=>view('main'));
  pm.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{diff=b.dataset.d;ls.set('jdiff',diff);view('main')})}
 function openM(){open=true;pm.style.display='flex';view('main')}
 function close(){open=false;pm.style.display='none'}
 addEventListener('keydown',e=>{
  if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();open?close():openM();return}
  if(e.code==='KeyM'&&!e.repeat){setMute(!muted);ac();toast(muted?'Som desligado':'Som ligado')}},true);

 /* ---------- LOOP DE ATUALIZAÇÃO (CLIMA, PANTEÃO E TORRE) ---------- */
 const _upd=update;
 update=function(dt){
  if(open)return;
  // Relâmpagos na Tempestade Abissal (Imperador)
  if(curClimate==='abyss'&&!P.aw){
   lightningT-=dt;
   if(lightningT<=0){
    lightningT=5+Math.random()*7;
    setSky(0x583688);sfx('thunder');
    setTimeout(()=>{if(curClimate==='abyss'&&!P.aw)setSky(0x120a22)},110);
   }
  }
  _upd(dt);
  if(P.s==='dead')return;

  // Progressão do Boss Rush (Panteão) — avaliada APÓS _upd(dt)
  if(F&&F.rush&&!F.busy&&!F.waitNext&&!E.length&&!F.done){
   if(F.single){
    F.done=1;F.waitNext=1;P.hp=Math.max(P.hp,1);
    ban('CHEFE ABATIDO!','win',2200).then(()=>{if(F&&F.res)F.res('win')});
    return;
   }
   F.ri++;
   if(F.ri>=RUSH_BOSSES.length){
    F.done=1;F.waitNext=1;P.hp=Math.max(P.hp,1);
    ban('PANTEÃO CONCLUÍDO!','win',2600).then(()=>{if(F&&F.res)F.res('win')});
    return;
   }
   F.waitNext=1;
   const nxB=RUSH_BOSSES[F.ri];
   P.hp=Math.min(P.mhp,P.hp+Math.round(P.mhp*.45));
   P.fp=Math.min(P.mfp,P.fp+50);P.fh++;
   ringFx(P.x,P.z,3,0x66ff99);sfx('heal');
   msg('CHEFE DERROTADO! +45% Vida · +1 Frasco');
   setTimeout(()=>{
    if(!F||!F.rush||P.s==='dead')return;
    EP.forEach(p=>sc.remove(p.m));EP.length=0;
    DEAD.forEach(o=>sc.remove(o.e.g));DEAD.length=0;
    resetPlayerForArena(true);
    spawnPantheonBoss(nxB);
    F.waitNext=0;
    ban('PANTEÃO '+(F.ri+1)+' / '+RUSH_BOSSES.length+' — '+ED[nxB].n,'win',1600);
   },1400);
   return;
  }

  // Progressão da Torre das Sombras — avaliada APÓS _upd(dt)
  if(F&&F.tower&&!F.busy&&!F.waitNext&&!E.length&&!F.done){
   F.waitNext=1;
   F.cleared=(F.cleared||0)+1;
   F.floor++;
   if(F.floor>=10)give('torre10');
   P.hp=Math.min(P.mhp,P.hp+Math.round(P.mhp*.25));
   P.fp=Math.min(P.mfp,P.fp+35);
   ringFx(P.x,P.z,2.8,0x66ff99);sfx('heal');
   msg('ANDAR VENCIDO! +25% Vida');
   setTimeout(()=>{
    if(!F||!F.tower||P.s==='dead')return;
    if((F.floor-1)%3===0){
     offerTowerBoon(F.floor);
    }else{
     F.waitNext=0;
     spawnTowerFloor(F.floor);
    }
   },1200);
  }
 };
 const _act2=act;
 act=function(k){if(open)return;return _act2(k)};
 /* skills: som */
 const _act3=act;
 act=function(k){const used=window.JINSK&&JINSK.SKL[k];const before=used?(JINSK.SKT[k]||0):0;_act3(k);
  if(used&&(JINSK.SKT[k]||0)!==before)sfx(k==='KeyH'?'heal':'skill')};
})();
