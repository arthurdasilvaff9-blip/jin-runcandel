/* ===== extras.js — carregue DEPOIS do features.js =====
   Relíquias com raridade, inimigos de elite, Novo Jogo+, modificadores do Panteão,
   desafio do dia, recordes por chefe, cenário mutável (zonas de perigo) e novo chefe (Bouvard). */
(function(){
 sv.relics=Array.isArray(sv.relics)?sv.relics:[];
 sv.ngp=sv.ngp||0;
 sv.bossTimes=sv.bossTimes||{};
 let mods={noflask:false,dmg2:false,fast:false,glass:false};
 const RN=['Comum','Raro','Lendário'],RC=['#cfcfcf','#6fb4ff','#ffb347'];
 const STAT={hp:{n:'Vida',v:[15,30,55],f:v=>'+'+v+' Vida'},dm:{n:'Dano',v:[2,4,7],f:v=>'+'+v+' Dano'},crit:{n:'Crítico',v:[4,8,14],f:v=>'+'+v+'% crítico'},ls:{n:'Vampirismo',v:[.3,.6,1],f:v=>'+'+v+'% vida por golpe'}};
 const NAMES=['Anel','Amuleto','Brasão','Talismã','Selo','Pingente'],ADJ=['das Sombras','de Solderet','do Dragão','Lunar','do Imperador','de Runcandel'];

 function genRelic(boost){
  const roll=Math.random()+(boost||0),r=roll<.6?0:roll<.9?1:2,keys=Object.keys(STAT).sort(()=>Math.random()-.5).slice(0,r+1),b={};
  keys.forEach(k=>b[k]=STAT[k].v[r]);
  return {r,n:NAMES[Math.random()*NAMES.length|0]+' '+ADJ[Math.random()*ADJ.length|0],b,eq:0};
 }
 function giveRelic(boost){
  if(sv.relics.length>=30){sv.rn+=100;return}
  const rl=genRelic(boost);sv.relics.push(rl);save();
  msg('RELÍQUIA: '+rl.n+' ('+RN[rl.r]+')');
 }
 function relicStats(){
  const s={hp:0,dm:0,crit:0,ls:0};
  sv.relics.forEach(r=>{if(r.eq)Object.keys(r.b).forEach(k=>s[k]+=r.b[k])});
  return s;
 }

 /* ---------- MENU DE RELÍQUIAS ---------- */
 window.relicsMenu=function(){
  const st=relicStats(),eqN=sv.relics.filter(r=>r.eq).length;
  ov(`<main class="forge-screen">
   <header class="gear-header"><div><p class="lobby-eyebrow">COFRE DE RELÍQUIAS</p><h2>💍 Relíquias</h2><p class="gear-subtitle">Equipadas ${eqN}/3 · Bônus: ${st.hp?'+'+st.hp+' Vida · ':''}${st.dm?'+'+st.dm+' Dano · ':''}${st.crit?st.crit+'% crítico · ':''}${st.ls?st.ls.toFixed(1)+'% vampirismo':''}${eqN?'':'nenhuma equipada'} · Drops: chefes, elites da Torre</p></div><button onclick="lobby()">Voltar</button></header>
   <section class="item-grid forge-grid">${sv.relics.length?sv.relics.map((r,i)=>`<article class="item-card recipe-card" style="grid-template-columns:1fr;border-color:${RC[r.r]}"><div class="item-copy"><span class="item-slot" style="color:${RC[r.r]}">${RN[r.r].toUpperCase()}${r.eq?' · EQUIPADA':''}</span><h3>${r.n}</h3><p>${Object.keys(r.b).map(k=>STAT[k].f(r.b[k])).join(' · ')}</p><button class="craft-button" onclick="relicToggle(${i})">${r.eq?'Desequipar':'Equipar'}</button> <button class="craft-button" onclick="relicSell(${i})">Vender (✦ ${150*(r.r+1)})</button></div></article>`).join(''):'<p>Nenhuma relíquia ainda. Derrote chefes e elites para encontrar!</p>'}</section>
  </main>`);
 };
 window.relicToggle=function(i){
  const r=sv.relics[i];if(!r)return;
  if(!r.eq&&sv.relics.filter(x=>x.eq).length>=3){return}
  r.eq=r.eq?0:1;save();relicsMenu();
 };
 window.relicSell=function(i){
  const r=sv.relics[i];if(!r)return;
  sv.rn+=150*(r.r+1);sv.relics.splice(i,1);save();relicsMenu();
 };

 /* ---------- APLICA RELÍQUIAS / MODIFICADORES NO INÍCIO DE CADA LUTA ---------- */
 const _upd=update;
 let hz=[],hzT=0,hzWarned=0;
 function clearHz(){hz.forEach(h=>{sc.remove(h.m);h.m.geometry.dispose();h.m.material.dispose()});hz=[]}
 function hazards(dt){
  const b=E.find(e=>e.d.boss&&e.p2&&e.hp>0);
  if(!b||S!=='play'||P.s==='dead'){if(hz.length)clearHz();hzT=0;hzWarned=0;return}
  if(!hzWarned){hzWarned=1;msg('⚠ O CHÃO ARDE! Fique fora das zonas')}
  hzT-=dt;
  if(hzT<=0){
   hzT=7;clearHz();
   for(let i=0;i<3;i++){
    const an=Math.random()*6.28,rr=3+Math.random()*10;let x=P.x+Math.cos(an)*rr,z=P.z+Math.sin(an)*rr;
    const d=Math.hypot(x,z);if(d>58){x*=58/d;z*=58/d}
    const m=new THREE.Mesh(new THREE.CircleGeometry(3.2,28),new THREE.MeshBasicMaterial({color:0xff3300,transparent:true,opacity:.25,side:THREE.DoubleSide,depthWrite:false}));
    m.rotation.x=-Math.PI/2;m.position.set(x,hg(x,z)+.25,z);sc.add(m);
    hz.push({x,z,r:3.2,t:0,m,hit:0});
   }
  }
  hz.forEach(h=>{
   h.t+=dt;const act=h.t>1.5&&h.t<6;
   h.m.material.opacity=h.t<=1.5?.25:act?.6:0;
   if(act){h.hit-=dt;if(h.hit<=0&&P.jy<1&&Math.hypot(P.x-h.x,P.z-h.z)<h.r){h.hit=1;hitP(9,{p:0},b)}}
  });
 }
 update=function(dt){
  const pm=document.getElementById('pm'),paused=pm&&pm.style.display==='flex';
  if(!paused&&F&&S==='play'){
   if(!F._rel){
    F._rel=1;
    const s=relicStats();P.mhp+=s.hp;P.hp=Math.min(P.mhp,P.hp+s.hp);P.dm+=s.dm;
    if(F.rush){
     F._mods={...mods};
     if(F._mods.glass){P.mhp=Math.min(P.mhp,80);P.hp=P.mhp}
    }
   }
   if(F._mods&&F._mods.noflask){P.fh=0;P.ff=0}
   hazards(dt);
  }
  return _upd(dt);
 };

 /* ---------- CRÍTICO, VAMPIRISMO, ELITES ---------- */
 const _hitE=hitE;
 hitE=function(e,d,h){
  const s=relicStats();
  if(s.crit&&Math.random()*100<s.crit){d*=1.5;msg('CRÍTICO!')}
  if(e.elite==='shield')d*=.6;
  if(s.ls&&P.hp>0)P.hp=Math.min(P.mhp,P.hp+P.mhp*s.ls/100);
  return _hitE(e,d,h);
 };
 const _hitP=hitP;
 hitP=function(dm,a,e){
  const m=F&&F._mods,hp=P.hp;
  if(m&&m.dmg2)dm*=1.8;
  if(sv.ngp&&F&&Number.isInteger(F.i))dm*=1.2;
  _hitP(dm,a,e);
  if(e&&e.elite==='vamp'&&P.hp<hp&&e.hp>0)e.hp=Math.min(e.d.hp*1.3,e.hp+(hp-P.hp)*.8);
 };
 const _spawn=spawn;
 spawn=function(t,x,z){
  _spawn(t,x,z);
  const e=E[E.length-1];if(!e)return;
  if(e.d.boss){
   if(F&&F.rush&&mods.fast)e.d={...e.d,sp:e.d.sp*1.25};
   if(sv.ngp&&F&&Number.isInteger(F.i)){const hp=Math.round(e.d.hp*1.5);e.d={...e.d,hp};e.hp=hp}
  }else if(F&&F.tower&&(F.floor||1)>=2&&t!=='shadeclone'&&Math.random()<.22){
   const kinds=[['shield','🛡 Elite Blindado'],['explosive','💥 Elite Explosivo'],['vamp','🩸 Elite Vampírico']],k=kinds[Math.random()*3|0];
   e.elite=k[0];e.d={...e.d,n:k[1]};e.g.scale.multiplyScalar(1.18);
  }
 };

 /* ---------- DROPS, RECORDES, EXPLOSÃO DE ELITE ---------- */
 const _kill=kill;
 kill=function(e){
  _kill(e);
  if(e.elite==='explosive'){
   ringFx(e.x,e.z,4.5,0xff6a1a);
   if(Math.hypot(P.x-e.x,P.z-e.z)<4.5)hitP(16,{p:0},e);
  }
  if(e.d.boss){
   if(F&&typeof F.tt==='number'){const k=e.d.k;if(!sv.bossTimes[k]||F.tt<sv.bossTimes[k])sv.bossTimes[k]=Math.round(F.tt)}
   if(F&&F._mods){const n=Object.values(F._mods).filter(Boolean).length;if(n){sv.rn+=400*n}}
   if(sv.ngp&&F&&Number.isInteger(F.i))sv.rn+=e.d.hp;
   if(Math.random()<.7)giveRelic(.05);
  }else if(e.elite){if(Math.random()<.4)giveRelic(0)}
  else if(F&&F.tower&&Math.random()<.04)giveRelic(0);
  save();
 };

 /* ---------- MODIFICADORES E DESAFIO DO DIA NO PANTEÃO ---------- */
 window.setMod=function(k,v){mods[k]=!!v};
 window.dailyChallenge=function(){
  const d=new Date(),seed=d.getFullYear()*372+d.getMonth()*31+d.getDate(),off=seed%3;
  mods={noflask:off!==0,dmg2:off!==1,fast:off!==2,glass:false};
  startBossRush();
 };
 const _pant=window.pantheonMenu;
 window.pantheonMenu=function(){
  _pant();
  const fs=document.querySelector('.forge-screen'),hd=fs&&fs.querySelector('header');if(!hd)return;
  const names={kajin:'Kajin',quazito:'Quazito',dante:'Dante',noctrix:'Noctrix',rootwarden:'Arquimago',dragao:'Cinzarax',imperador:'Imperador'};
  const rec=Object.keys(names).map(k=>names[k]+': '+(sv.bossTimes[k]?sv.bossTimes[k]+'s':'—')).join(' · ');
  const d=document.createElement('div');
  d.style.cssText='margin:.6rem 0;padding:.8rem 1rem;border:1px solid #9a6bff;background:rgba(30,20,50,.8);font-size:.85rem';
  const cb=(k,t)=>`<label style="margin-right:1rem;white-space:nowrap"><input type="checkbox" ${mods[k]?'checked':''} onchange="setMod('${k}',this.checked)"> ${t}</label>`;
  d.innerHTML=`<b style="color:#e0b84a">☠ MODIFICADORES (+400 ✦ cada, por chefe)</b><br>${cb('noflask','Sem frascos')}${cb('dmg2','Dano recebido ×1,8')}${cb('fast','Chefes rápidos')}${cb('glass','Vidro (80 de vida)')}<br><button class="craft-button" style="margin-top:.5rem;width:auto;padding:.4rem .9rem" onclick="dailyChallenge()">📅 Desafio do dia</button><div style="margin-top:.5rem;opacity:.8">🏅 Melhores tempos — ${rec}</div>`;
  hd.after(d);
 };

 /* ---------- NOVO CHEFE: BOUVARD GASTON, O HOMEM DE MIL ROSTOS ---------- */
 ED.bouvard={k:'bouvard',n:'Bouvard Gaston, o Homem de Mil Rostos',hp:840,sp:5.4,r:3.6,c:0x8a7a6a,s:1.6,boss:1,poise:90,
  at:[
   {id:'a',k:'cone',w:.4,rc:.4,dm:17,r:4.2,p:1,chain:'a2',cn:.7},
   {id:'a2',sub:1,k:'cone',w:.3,rc:.5,dm:17,r:4.2,p:1,chain:'a3',cn:.5},
   {id:'a3',sub:1,k:'cone',w:.5,rc:.9,dm:22,r:4.6,p:0},
   {id:'d',k:'dash',w:.6,rc:.8,dm:22,p:1,min:4,gc:1},
   {id:'b',k:'blink',w:.8,rc:.8,dm:26,r:4.5,p:0},
   {id:'m',k:'fan',w:.8,rc:.9,dm:17,sp:17,n:5,spread:1,min:5,col:0xe0b84a,p:0,gc:1}],
  at2:[
   {id:'s',k:'spin',w:.7,rc:.9,dm:22,rad:5,p:0},
   {id:'n',k:'fan',w:.9,rc:1,dm:15,sp:14,n:10,spread:5.76,col:0xffffff,p:0},
   {id:'i2',k:'rain',w:1,rc:.9,dm:24,rad:3.2,n:7,p:0,gc:1},
   {id:'sm',k:'summon',w:1.1,rc:1,dm:0,n:2,p:0,gc:1}]};
 CH.push({t:'Os Mil Rostos',xp:460,mem:'Memória — Cada rosto de Bouvard era alguém que Jin um dia amou.',
  intro:[['Narrador','A bússola vibra em Tikan. Uma figura troca de rosto a cada passo.'],['Jin','Bouvard Gaston. Eu sabia que você viria.']],
  w:[['bandit','archer','archer','soldier'],['shadebeast','wolf','wolf','bandit']],boss:'bouvard',
  bi:[['Narrador','Bouvard sorri com o rosto de Kajin, depois de Dante, depois de ninguém.'],['Bouvard','Qual rosto você quer matar primeiro, Jin?'],['Narrador','Dicas: ele some e reaparece, invoca clones e muda de estilo com metade da vida.']],
  out:[['Narrador','Os mil rostos se desfazem em fumaça. Resta apenas um, muito cansado.'],['Bouvard','Ele... sempre esteve olhando por mim...'],['Jin','Quem?']],
  nx:'Há algo maior por trás de todos os rostos. (Fim desta versão!)'});
 try{LN.push('TIKAN — OS MIL ROSTOS')}catch(e){}

 /* ---------- BOTÕES NO LOBBY: RELÍQUIAS E NOVO JOGO+ ---------- */
 const _lobby=lobby;
 lobby=function(){
  clearHz();
  _lobby();
  const nav=document.querySelector('.lobby-nav');
  if(!nav||nav.querySelector('#b-relic'))return;
  const items=[['b-relic','💍','Relíquias ('+sv.relics.length+')',relicsMenu]];
  if(sv.ch>=8)items.push(['b-ngp','🔥','Novo Jogo+: '+(sv.ngp?'ATIVO (chefes +50% vida, +20% dano)':'desativado'),()=>{sv.ngp=sv.ngp?0:1;save();lobby()}]);
  items.forEach(([id,ic,tx,fn])=>{
   const b=document.createElement('button');b.id=id;b.className='lobby-link';
   b.innerHTML=`<span aria-hidden="true">${ic}</span><span>${tx}</span><span aria-hidden="true">›</span>`;
   b.onclick=fn;nav.appendChild(b);
  });
 };
 if(S==='lobby')lobby();
})();
