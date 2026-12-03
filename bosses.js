
/* ===== bosses.js — carregue DEPOIS do game.js =====
   Novo chefe (Noctrix, o cavalo colossal), chefes melhorados,
   arqueiros, capítulo 4 e ranking de missão. */
(function(){
 
/* ---------- MODELO DO CAVALO ---------- */
function mkHorse(o){
 const M=(c,e)=>new THREE.MeshStandardMaterial({color:c,emissive:e||0,roughness:.72,metalness:.18});
 const B=(w,h,d,c,e)=>new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c,e));
 const Sp=(r,c,e)=>new THREE.Mesh(new THREE.SphereGeometry(r,14,10),M(c,e));
 const Cy=(a,b,h,c,n)=>new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,n||8),M(c));
 const Co=(r,h,c,n)=>new THREE.Mesh(new THREE.ConeGeometry(r,h,n||5),M(c));
 const g=new THREE.Group(),rig=new THREE.Group(),legs=[],maneMats=[];g.add(rig);
 const add=(m,x,y,z)=>{m.position.set(x,y,z);rig.add(m);return m};
 const hide=o.c,steel=0x6f7685,gold=0xb08a3a,red=0x7a1414,hair=0x1a1620;
 // corpo
 add(Sp(.8,hide),0,1.85,-.1).scale.set(.95,.95,1.75);
 add(Sp(.72,hide),0,1.9,.85).scale.set(1,1.05,.9);
 add(Sp(.7,hide),0,1.9,-1.05);
 // armadura de guerra
 add(B(1.0,.12,.95,red),0,2.62,.05);
 add(B(.9,.1,.5,0x2a1a10),0,2.72,0);
 add(B(1.3,.75,.22,steel),0,1.95,1.5);
 [-1,1].forEach(s=>{add(B(.14,.65,1.1,steel),s*.78,1.95,-.1);add(B(.1,.1,1.1,gold),s*.8,2.3,-.1)});
 // pescoço e cabeça
 const neck=add(Cy(.26,.46,1.7,hide,10),0,2.65,1.5);neck.rotation.x=.5;
 const head=add(B(.4,.45,1.15,hide),0,3.3,2.35);head.rotation.x=.55;
 add(B(.36,.34,.4,0x15121a),0,2.95,2.85).rotation.x=.55;
 add(B(.3,.1,.9,steel),0,3.55,2.3).rotation.x=.55;
 const horn=add(Co(.07,.55,steel,5),0,3.9,2.1);horn.rotation.x=.3;
 [-.14,.14].forEach(x=>add(Co(.09,.3,hide,4),x,3.68,1.95));
 [-.21,.21].forEach(x=>{const e=add(B(.07,.07,.06,0xff2020,0xff2010),x,3.42,2.4);e.material.userData.keep=1});
 // crina em chamas
 for(let i=0;i<7;i++){const t=i/6,m=add(Co(.12,.55,hair,4),0,3.65-t*1.0,1.75-t*1.0);m.rotation.x=-.9;m.material.userData.keep=1;maneMats.push(m.material)}
 // cauda
 const tail=new THREE.Group();tail.position.set(0,2.3,-1.7);tail.rotation.x=.3;rig.add(tail);
 const tm=Cy(.07,.22,1.5,hair,6);tm.position.y=-.7;tm.material.userData.keep=1;maneMats.push(tm.material);tail.add(tm);
 // pernas
 [[-.5,.95],[.5,.95],[-.5,-1.0],[.5,-1.0]].forEach(([x,z])=>{
  const l=new THREE.Group();l.position.set(x,1.5,z);
  const up=Cy(.2,.14,.8,hide,8);up.position.y=-.4;
  const lo=Cy(.12,.1,.8,hide,8);lo.position.y=-1.1;
  const gr=B(.3,.25,.3,steel);gr.position.y=-1.0;
  const hf=B(.28,.16,.32,0x15121a);hf.position.y=-1.5;
  l.add(up,lo,gr,hf);rig.add(l);legs.push(l)});
 if(o.rider){
  const rider=new THREE.Group(),armor=M(0x293d49),trim=M(0xb7924d),cloth=M(0x722f32),visor=M(0x111820),bowMat=M(0xd4bd80);
  const put=(mesh,x,y,z)=>{mesh.position.set(x,y,z);rider.add(mesh);return mesh};
  put(B(1.05,1.2,.62,armor),0,4.35,-.1);
  put(B(.86,.12,.68,trim),0,4.62,.02);
  put(B(.72,.76,.58,armor),0,5.4,.02);
  put(Sp(.38,armor),0,6.18,.03);
  put(Co(.45,.65,trim,5),0,6.68,-.08);
  put(B(.62,.16,.1,visor),0,6.2,.36);
  const cape=put(B(1.1,1.65,.12,cloth),0,3.8,-.52);cape.rotation.x=-.12;
  [-1,1].forEach(side=>{
   const pa=put(Sp(.34,armor),side*.72,4.72,-.02);pa.scale.set(1,.8,1);
   const arm=put(Cy(.14,.19,1.05,armor,8),side*.83,4.24,.15);arm.rotation.z=side*.45;
   const glove=put(Sp(.2,visor),side*1.03,4.05,.6);
   const leg=put(B(.32,.9,.42,visor),side*.47,3.4,-.08);leg.rotation.x=-.4;
  });
  const lance=put(Cy(.07,.09,4.2,0xcfc7b0,8),-1.0,4.1,1.5);lance.rotation.x=Math.PI/2;put(Co(.16,.7,0xe1dfd7,6),-1.0,4.1,3.9).rotation.x=Math.PI/2;put(B(.5,.35,.04,0x9a1c1c),-1.0,4.35,.95);const shield=put(B(.12,1.0,.8,trim),1.15,4.1,.2);
  const saddle=add(B(1.7,.3,2.1,0x572c2e),0,2.85,-.15);
  rider.position.y=-.65;rig.add(rider);g.scale.setScalar(o.s||1);g.traverse(mesh=>{if(mesh.isMesh)mesh.castShadow=true});
  return{g,rig,rider,arm:new THREE.Group(),bl:null,legs,larm:null,cape:null,hair:null,cloth:[],lp:[0,Math.PI,Math.PI,0],ph:0,maneMats,tail};
 }
 g.scale.setScalar(o.s||1);g.traverse(m=>{if(m.isMesh)m.castShadow=true});
 return{g,rig,arm:new THREE.Group(),bl:null,legs,larm:null,cape:null,hair:null,cloth:[],lp:[0,Math.PI,Math.PI,0],ph:0,maneMats,tail}}
 
/* ---------- VISUAL EXTRA DOS CHEFES E ARQUEIRO ---------- */
function mkDragon(o){
  const M=(c,e)=>new THREE.MeshStandardMaterial({color:c,emissive:e||0,roughness:.75,metalness:.15});
  const B=(w,h,d,c,e)=>new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c,e));
  const Sp=(r,c,e)=>new THREE.Mesh(new THREE.SphereGeometry(r,14,10),M(c,e));
  const Cy=(a,b,h,c,n)=>new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,n||8),M(c));
  const Co=(r,h,c,n,e)=>new THREE.Mesh(new THREE.ConeGeometry(r,h,n||5),M(c,e));
  const g=new THREE.Group(),rig=new THREE.Group(),legs=[],wings=[],maneMats=[];g.add(rig);
  const add=(m,x,y,z,p)=>{m.position.set(x,y,z);(p||rig).add(m);return m};
  const hide=o.c,dark=0x4a1a12,belly=0xd9a14a,bone=0xe8dcc0,mem=0x5a1810;
  // corpo
  add(Sp(1,hide),0,2.4,0).scale.set(1.05,.95,1.9);
  add(Sp(.95,belly),0,2.0,.3).scale.set(.85,.7,1.5);
  add(Sp(.8,hide),0,2.45,1.5).scale.set(.95,.9,1);
  add(Sp(.75,hide),0,2.3,-1.4);
  // pescoço longo curvo
  add(Cy(.42,.62,1.5,hide,10),0,3.1,1.9).rotation.x=.75;
  add(Cy(.34,.44,1.4,hide,10),0,3.9,2.45).rotation.x=.35;
  add(Sp(.36,hide),0,4.55,2.65);
  // cabeça
  const head=add(B(.9,.7,1.5,hide),0,4.75,3.3);head.rotation.x=.1;
  add(B(.7,.28,1.3,dark),0,4.35,3.35).rotation.x=.18;
  add(B(.6,.36,.5,hide),0,4.8,4.1);
  [-.2,.2].forEach(x=>{add(Co(.05,.2,0xffffff,4),x,4.2,4.0).rotation.x=Math.PI;add(Co(.05,.2,0xffffff,4),x*1.6,4.2,3.5).rotation.x=Math.PI});
  [-1,1].forEach(q=>{
   add(B(.14,.14,.12,0xffb020,0xff8000),q*.4,4.95,3.6);
   const h1=add(Co(.17,1.6,bone,6),q*.4,5.35,2.65);h1.rotation.x=-1.0;h1.rotation.z=-q*.3;
   const h2=add(Co(.1,.7,bone,5),q*.52,5.0,3.0);h2.rotation.x=-.6;h2.rotation.z=-q*.8;
   add(Sp(.07,0x111111),q*.14,4.9,4.35)});
  // espinhos nas costas e pescoço
  for(let i=0;i<9;i++){const sp=add(Co(.18-i*.007,.6-i*.02,dark,4),0,3.55-i*.03-(i>5?(i-5)*.12:0),2.9-i*.62);sp.rotation.x=i<4?.5:0}
  // cauda segmentada com ponta de espinho
  const tail=new THREE.Group();tail.position.set(0,2.3,-1.9);rig.add(tail);
  for(let i=0;i<6;i++){const sg=Cy(.5-i*.07,.57-i*.07,1.1,i%2?hide:dark,8);sg.rotation.x=Math.PI/2;sg.position.set(0,-i*.08,-.4-i*1.0);tail.add(sg)}
  const tip=Co(.3,.9,bone,5);tip.rotation.x=-Math.PI/2;tip.position.set(0,-.5,-6.9);tail.add(tip);
  // asas: braço, dedos e membrana
  [-1,1].forEach(q=>{const w=new THREE.Group();w.position.set(q*.9,3.3,.5);
   const arm=Cy(.13,.1,3.4,dark,6);arm.rotation.z=Math.PI/2;arm.position.x=q*1.7;w.add(arm);
   [[-.2,0,q*.0],[.0,.5,0],[-.2,1.0,0]].forEach((f,i)=>{});
   [[3.0,-1.6],[3.3,-2.8],[3.0,-3.9]].forEach(([x,z])=>{const fb=Cy(.07,.05,Math.hypot(x-1.2,z)+.1,dark,5);const ang=Math.atan2(z,x-1.2);fb.rotation.z=Math.PI/2;fb.rotation.y=-q*ang;fb.position.set(q*((x+1.2)/2),0,z/2);w.add(fb)});
   const m1=B(3.6,.05,2.6,mem,0x220600);m1.position.set(q*1.9,-.02,-1.5);w.add(m1);
   const m2=B(2.2,.05,1.6,mem,0x220600);m2.position.set(q*2.5,-.03,-3.2);w.add(m2);
   const cl=Co(.14,.5,bone,4);cl.rotation.z=-q*Math.PI/2;cl.position.set(q*3.5,0,.05);w.add(cl);
   rig.add(w);wings.push(w)});
  // pernas robustas com garras
  [[-.85,1.0],[.85,1.0],[-.85,-1.1],[.85,-1.1]].forEach(([x,z],i)=>{
   const l=new THREE.Group();l.position.set(x,1.7,z);
   const up=Cy(.34,.24,.9,hide,8);up.position.y=-.45;
   const lo=Cy(.22,.18,.8,dark,8);lo.position.y=-1.1;
   const ft=B(.5,.2,.7,dark);ft.position.set(0,-1.5,.12);l.add(up,lo,ft);
   [-.16,0,.16].forEach(cx=>{const cw=Co(.06,.3,bone,4);cw.rotation.x=Math.PI/2;cw.position.set(cx,-1.5,.55);l.add(cw)});
   rig.add(l);legs.push(l)});
  g.scale.setScalar(o.s||1);g.traverse(mesh=>{if(mesh.isMesh)mesh.castShadow=true});
  return{g,rig,wings,arm:new THREE.Group(),bl:null,legs,larm:null,cape:null,hair:null,cloth:[],lp:[0,Math.PI,Math.PI,0],ph:0,maneMats,tail}}
 function decorate(m,o){
 const M=(c,e)=>new THREE.MeshStandardMaterial({color:c,emissive:e||0,roughness:.7,metalness:.2});
 const put=(p,x,y,z,ob)=>{ob.position.set(x,y,z);p.add(ob);return ob};
 if(o.k==='kajin'){
  const sd=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.07,14),M(0xd4b35a));sd.rotation.z=Math.PI/2;put(m.larm,-.12,-.5,.22,sd);
  put(m.larm,-.18,-.5,.22,new THREE.Mesh(new THREE.SphereGeometry(.14,10,8),M(0xa02828)));
  put(m.rig,0,.62,.3,new THREE.Mesh(new THREE.BoxGeometry(.5,.8,.05),M(0xa02828)));
  [-1,1].forEach(q=>put(m.rig,q*.58,1.95,0,new THREE.Mesh(new THREE.ConeGeometry(.1,.4,5),M(0xd4b35a))))}
 else if(o.k==='quazito'){
  [-1,1].forEach(q=>put(m.rig,q*.75,2.5,0,new THREE.Mesh(new THREE.ConeGeometry(.16,.6,5),M(0xf0eef8))));
  for(let i=0;i<5;i++){const c=put(m.rig,0,2.65-i*.2,-.2-i*.17,new THREE.Mesh(new THREE.ConeGeometry(.13,.5,4),M(0xffffff)));c.rotation.x=-1.2}
  for(let i=-2;i<=2;i++){const c=put(m.rig,i*.18,1.85,.55,new THREE.Mesh(new THREE.ConeGeometry(.07,.28,4),M(0xe6e4f0)));c.rotation.x=Math.PI}}
 else if(o.k==='dante'){
  if(m.bl){m.bl.material.emissive.setHex(0xff4a10);m.bl.material.userData.keep=1}
  [-1,1].forEach(q=>{const f=put(m.rig,q*.45,2.05,0,new THREE.Mesh(new THREE.ConeGeometry(.16,.55,6),new THREE.MeshBasicMaterial({color:0xff7a22})));f.material.userData.keep=1;
   put(m.rig,q*.45,1.7,0,new THREE.Mesh(new THREE.SphereGeometry(.26,10,8),M(0x2a1410)))})}
 else if(o.k==='rootwarden'){
  const wood=M(0x354b3b),crystal=new THREE.MeshStandardMaterial({color:0x8ed6a4,emissive:0x286b4d,emissiveIntensity:1.5});
  const heart=put(m.rig,0,1.55,.34,new THREE.Mesh(new THREE.OctahedronGeometry(.42,0),crystal));heart.rotation.z=.2;const arc=new THREE.MeshStandardMaterial({color:0xb06aff,emissive:0x8a3cff,emissiveIntensity:1.6});arc.userData.keep=1;crystal.color.setHex(0xc79bff);crystal.emissive.setHex(0x7a2cff);crystal.userData.keep=1;
   m.orbs=new THREE.Group();for(let i=0;i<5;i++){const o2=new THREE.Mesh(new THREE.SphereGeometry(.28,10,8),arc);const an=i/5*6.28;o2.position.set(Math.cos(an)*1.6,0,Math.sin(an)*1.6);m.orbs.add(o2)}put(m.rig,0,3.4,0,m.orbs);
   put(m.rig,0,3.7,0,new THREE.Mesh(new THREE.ConeGeometry(.6,1.3,7),M(0x2a1a4a)));put(m.rig,0,3.1,0,new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,.08,12),M(0x2a1a4a)));
  [-1,1].forEach(q=>{const branch=put(m.rig,q*.38,2.35,-.05,new THREE.Mesh(new THREE.CylinderGeometry(.08,.2,1.45,5),wood));branch.rotation.z=q*.65;
   const tip=put(m.rig,q*.76,3.05,-.05,new THREE.Mesh(new THREE.ConeGeometry(.17,.65,5),wood));tip.rotation.z=q*-.22})}
 else if(o.k==='imperador'){
   const mc=[0x2a1a4a,0x1a1030,0x3a1a5a,0x120a22,0x2a1a4a,0x1a1030];m.orbs=new THREE.Group();
   mc.forEach((c,i)=>{const mk2=new THREE.Mesh(new THREE.OctahedronGeometry(.34,0),M(c,0x6a2cff));const an=i/6*6.28;mk2.position.set(Math.cos(an)*1.5,0,Math.sin(an)*1.5);mk2.rotation.y=-an+Math.PI/2;m.orbs.add(mk2)});put(m.rig,0,3.4,0,m.orbs);
   put(m.rig,0,2.2,.3,new THREE.Mesh(new THREE.BoxGeometry(.55,.12,.1),new THREE.MeshBasicMaterial({color:0xff2020})));[-1,0,1].forEach(q=>put(m.rig,q*.3,2.95,0,new THREE.Mesh(new THREE.ConeGeometry(.1,.55+(q?0:.25),5),M(0x2a2236))));[-1,1].forEach(q=>put(m.rig,q*.75,2.05,0,new THREE.Mesh(new THREE.SphereGeometry(.3,8,6),M(0x2a2236))));
   put(m.rig,0,2.75,0,new THREE.Mesh(new THREE.CylinderGeometry(.4,.55,.5,8),M(0x2a1030)))}
  else if(o.k==='dragao'){
   const sc2=M(0x4a1a12),fire=new THREE.MeshBasicMaterial({color:0xff7a22});fire.userData.keep=1;m.wings=[];
   [-1,1].forEach(q=>{const w=new THREE.Group();w.position.set(q*.7,2.3,-.1);const pan=new THREE.Mesh(new THREE.BoxGeometry(2.6,.08,1.6),M(0x3a1410,0x220800));pan.position.x=q*1.4;w.add(pan);const bone=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,2.8,5),sc2);bone.rotation.z=Math.PI/2;bone.position.x=q*1.4;bone.position.z=.7;w.add(bone);m.rig.add(w);m.wings.push(w)});
   put(m.rig,0,1.9,.75,new THREE.Mesh(new THREE.BoxGeometry(.5,.55,1.3),M(0x6e2a1c)));
   put(m.rig,0,1.75,1.45,new THREE.Mesh(new THREE.BoxGeometry(.4,.28,.7),M(0x7a3220)));
   put(m.rig,0,1.35,.95,new THREE.Mesh(new THREE.SphereGeometry(.28,8,6),fire));
   [-1,1].forEach(q=>{put(m.rig,q*.22,2.4,.85,new THREE.Mesh(new THREE.ConeGeometry(.1,.7,5),M(0xd8c8a0))).rotation.x=-.5;put(m.rig,q*.2,2.0,1.65,new THREE.Mesh(new THREE.BoxGeometry(.08,.08,.05),fire))});
   for(let i=0;i<6;i++){put(m.rig,0,2.55-i*.05,.2-i*.4,new THREE.Mesh(new THREE.ConeGeometry(.12,.4,4),sc2))}
   const tl=put(m.rig,0,1.3,-1.7,new THREE.Mesh(new THREE.ConeGeometry(.35,2.4,6),M(0x5a2216)));tl.rotation.x=-Math.PI/2.4}
  else if(o.k==='cronomante'||o.k==='bouvard'){
   const gold=new THREE.MeshStandardMaterial({color:0xe5c158,emissive:0x4a3808,metalness:.7,roughness:.3});
   const chrono=new THREE.MeshBasicMaterial({color:0x44e0ff});chrono.userData.keep=1;
   if(m.bl){m.bl.material.color.setHex(0x66e8ff);m.bl.material.emissive.setHex(0x1188cc);m.bl.material.userData.keep=1}
   m.orbs=new THREE.Group();
   for(let i=0;i<6;i++){
    const an=i/6*6.28,orb=new THREE.Mesh(new THREE.OctahedronGeometry(.26,0),i%2?gold:chrono);
    orb.position.set(Math.cos(an)*1.7,0,Math.sin(an)*1.7);m.orbs.add(orb);
   }
   const halo=new THREE.Mesh(new THREE.TorusGeometry(1.1,.05,6,24),gold);
   halo.rotation.x=Math.PI/2;m.orbs.add(halo);
   put(m.rig,0,3.2,0,m.orbs);
   put(m.rig,0,2.22,.28,new THREE.Mesh(new THREE.BoxGeometry(.48,.1,.08),chrono));
  }
  else if(o.k==='rainhaenxame'){
   const ven=new THREE.MeshBasicMaterial({color:0x55ff77});ven.userData.keep=1;
   m.wings=[];
   [-1,1].forEach(q=>{
    const w=new THREE.Group();w.position.set(q*.45,1.8,-.22);
    const pan=new THREE.Mesh(new THREE.BoxGeometry(1.7,.05,.95),M(0x285c42,0x103320));
    pan.position.x=q*.95;w.add(pan);m.rig.add(w);m.wings.push(w);
   });
   m.orbs=new THREE.Group();
   for(let i=0;i<5;i++){
    const an=i/5*6.28,sp=new THREE.Mesh(new THREE.SphereGeometry(.2,8,6),ven);
    sp.position.set(Math.cos(an)*1.4,0,Math.sin(an)*1.4);m.orbs.add(sp);
   }
   put(m.rig,0,2.9,0,m.orbs);
   [-1,1].forEach(q=>put(m.rig,q*.22,2.42,.08,new THREE.Mesh(new THREE.ConeGeometry(.09,.5,5),M(0x55ff77,0x1a5528))));
  }
  else if(o.k==='sombra'){
   const dark=M(0x100c18),eye=new THREE.MeshBasicMaterial({color:0xff2255});eye.userData.keep=1;
   if(m.bl){m.bl.material.color.setHex(0x9a3cff);m.bl.material.emissive.setHex(0x5a10aa);m.bl.material.userData.keep=1}
   put(m.rig,0,2.05,.26,new THREE.Mesh(new THREE.BoxGeometry(.44,.08,.06),eye));
   [-1,1].forEach(q=>{
    const h=put(m.rig,q*.26,2.4,-.04,new THREE.Mesh(new THREE.ConeGeometry(.08,.45,5),dark));
    h.rotation.z=q*-.25;
   });
  }
  else if(o.k==='archer'){
  if(m.bl)m.bl.visible=false;
  const bow=new THREE.Mesh(new THREE.TorusGeometry(.6,.04,6,16,Math.PI),M(0x5a3a22));bow.rotation.z=Math.PI/2;put(m.arm,0,.7,.15,bow);
  put(m.rig,0,2.25,-.04,new THREE.Mesh(new THREE.ConeGeometry(.32,.5,6),M(0x3d5a3d)))}}
 
const _mk=mk;
mk=function(o){if(o.k==='cavalo')return mkHorse(o);if(o.k==='dragao')return mkDragon(o);const m=_mk(o);decorate(m,o);return m};
 
/* ---------- INIMIGOS E CHEFES ---------- */
/* Campos novos: id, chain (golpe seguinte), cn (chance), sub (só em combo),
   min/max (distância), gc (aproximador), keep (arqueiro mantém distância).
   Tipos novos: gallop, leap, kick, fan. */
Object.assign(ED,{
archer:{k:'archer',n:'Arqueiro de Kinzelo',hp:52,sp:3.4,r:11,keep:5,c:0x5a7a5a,s:1,
 at:[{id:'sh',k:'proj',w:.85,rc:1.2,dm:11,sp:16,p:0}]},
 
kajin:{k:'kajin',n:'Kajin, Cavaleiro de Elite',hp:420,sp:4.2,r:3.2,c:0xc9a44a,s:1.3,boss:1,poise:75,
 at:[
  {id:'a',k:'cone',w:.5,rc:.45,dm:17,r:3.9,p:1,chain:'a2',cn:.75},          // corte rápido + segundo corte
  {id:'a2',sub:1,k:'cone',w:.32,rc:.9,dm:16,r:3.9,p:1},
  {id:'b',k:'cone',w:1,rc:1.2,dm:26,r:4.5,p:0},                              // golpe esmagador (não dá para aparar)
  {id:'c',k:'dash',w:.75,rc:1,dm:22,p:1,min:4,gc:1}],                        // estocada
 at2:[{id:'d',k:'spin',w:.8,rc:1,dm:22,rad:4.6,p:0}]},                       // redemoinho
 
quazito:{k:'quazito',n:'Quazito, Lobo Branco',hp:480,sp:3.2,r:5.2,c:0xdcdbe8,s:2.2,boss:1,wp:'hammer',poise:80,
 at:[
  {id:'h',k:'cone',w:.85,rc:1,dm:22,r:6.2,p:1},                              // martelada
  {id:'s',k:'aoe',w:1.2,rc:1.3,dm:28,rad:6.5,p:0},                           // pancada no chão
  {id:'l',k:'leap',w:.9,rc:1.4,dm:26,rad:5.5,p:0,min:6,gc:1}],               // salto do lobo
 at2:[{id:'o',k:'fan',w:.9,rc:1.1,dm:18,sp:15,n:3,spread:.7,min:5,p:0}]},     // ondas de choque
 
dante:{k:'dante',n:'Dante Hairan',hp:540,sp:4.8,r:3.4,c:0xd0503a,s:1.45,boss:1,poise:80,
 at:[
  {id:'f',k:'cone',w:.4,rc:.4,dm:18,r:4,p:1,chain:'f2',cn:.8},               // combo de até 3 cortes
  {id:'f2',sub:1,k:'cone',w:.3,rc:.5,dm:18,r:4.2,p:1,chain:'f3',cn:.45},
  {id:'f3',sub:1,k:'cone',w:.45,rc:.9,dm:24,r:4.4,p:0},
  {id:'d',k:'dash',w:.65,rc:.8,dm:24,p:1,min:4,gc:1}],
 at2:[
  {id:'r',k:'spin',w:.7,rc:.9,dm:22,rad:4.6,p:0},
  {id:'p',k:'fan',w:.7,rc:.8,dm:18,sp:17,n:3,spread:.5,min:5,col:0xff7a2a,p:0}]},
 
noctrix:{k:'cavalo',rider:1,n:'Noctrix, Corcel de Guerra e seu Cavaleiro',hp:600,sp:5.4,r:4.8,c:0x24222c,s:2.5,boss:1,poise:85,
 at:[
  {id:'g',k:'gallop',w:1.1,rc:1.7,dm:28,p:0,len:26,wd:3.4,sp:28,dur:.9,min:8,gc:1}, // investida de guerra
  {id:'e',k:'aoe',rear:1,w:1.25,rc:1.3,dm:30,rad:7.5,p:0},                          // empinar e pisotear
  {id:'c',k:'kick',w:.65,rc:.9,dm:22,r:5.5,max:7,p:0},{id:'lc',k:'cone',rider:1,w:.8,rc:.9,dm:24,r:8.5,p:1,chain:'lc2',cn:.5},{id:'lc2',sub:1,k:'cone',rider:1,w:.45,rc:.9,dm:20,r:8.5,p:1},{id:'jv',k:'fan',rider:1,w:.85,rc:1,dm:18,sp:19,n:3,spread:.5,min:6,col:0xdcd8c0,p:0,gc:1}],                              // coice
 at2:[{id:'v',k:'fan',w:.8,rc:1.1,dm:18,sp:16,n:5,spread:1.2,min:5,col:0xff5a1a,p:0},{id:'ar',k:'rain',rider:1,w:1.2,rc:1,dm:22,rad:2.6,n:7,p:0,gc:1}]}, // ondas de fogo

imperador:{k:'imperador',n:'O Imperador Sem Rosto',hp:780,sp:5.2,r:3.8,c:0x16121f,s:1.7,boss:1,poise:95,seq:['a','m','b','d','i'],seq2:['a','b','n','s','b','i2','sm'],
  at:[
   {id:'a',k:'cone',w:.4,rc:.4,dm:18,r:4.2,p:1,chain:'a2',cn:.8},
   {id:'a2',sub:1,k:'cone',w:.3,rc:.5,dm:18,r:4.2,p:1,chain:'a3',cn:.5},
   {id:'a3',sub:1,k:'cone',w:.5,rc:.9,dm:24,r:4.6,p:0},
   {id:'d',k:'dash',w:.6,rc:.8,dm:24,p:1,min:4,gc:1},{id:'b',k:'blink',w:.8,rc:.8,dm:28,r:4.5,p:0},
   {id:'m',k:'fan',w:.8,rc:.9,dm:18,sp:18,n:5,spread:1,min:5,col:0x7a2cff,p:0,gc:1},
   {id:'i',k:'rain',w:1.2,rc:1,dm:24,rad:3,n:5,p:0,gc:1}],
  at2:[
   {id:'s',k:'spin',w:.7,rc:.9,dm:24,rad:5,p:0},
   {id:'n',k:'fan',w:.9,rc:1,dm:16,sp:14,n:12,spread:5.76,col:0x9a3cff,p:0},
   {id:'i2',k:'rain',w:1,rc:.9,dm:26,rad:3.2,n:9,p:0,gc:1},{id:'sm',k:'summon',w:1.1,rc:1,dm:0,n:2,p:0,gc:1}]},
 dragao:{k:'dragao',n:'Cinzarax, Dragão de Cinzas',hp:720,sp:5.2,r:9.5,c:0x7a2a1a,s:3.4,boss:1,poise:95,seq:['cl','cl','br','tl','dv','em'],seq2:['cl','br2','fr','dv','cl','tl','em2','br'],
  at:[
   {id:'cl',nm:'🐾 Garra Cortante',k:'cone',w:.6,rc:.5,dm:20,r:13,p:1,vis:1,claw:1},
   {id:'br',nm:'🔥 Sopro de Fogo',k:'cone',w:1.15,rc:1.1,dm:26,r:22,p:0,vis:1,fire:1},
   {id:'tl',nm:'🌀 Giro de Cauda',k:'spin',w:.9,rc:1.1,dm:26,rad:13,p:0},
   {id:'dv',nm:'💥 Mergulho Vulcânico',k:'leap',w:.9,rc:1.3,dm:30,rad:7.5,p:0,min:6,gc:1},
   {id:'em',nm:'☄️ Chuva de Meteoros',k:'rain',w:1.25,rc:1.0,dm:24,rad:3.6,n:6,p:0,gc:1}],
  at2:[
   {id:'fr',nm:'🔥 Anel de Fogo',k:'fan',w:.9,rc:1,dm:17,sp:15,n:12,spread:5.76,col:0xff6a1a,p:0},
   {id:'em2',nm:'☄️ Tempestade de Meteoros',k:'rain',w:1.1,rc:1,dm:26,rad:3.8,n:9,p:0,gc:1},
   {id:'br2',nm:'🔥 Rajada Ígnea',k:'fan',w:.8,rc:1,dm:18,sp:17,n:5,spread:1,min:5,col:0xff4a10,p:0,gc:1}]},
 shadeclone:{k:'shadeclone',n:'Clone de Sombra',hp:55,sp:5.2,r:2.8,c:0x1a1824,s:1.25,at:[{id:'cl',k:'cone',w:.5,rc:.7,dm:12,r:3.2,p:1},{id:'cd',k:'dash',w:.7,rc:.9,dm:14,p:1,min:4,gc:1}]},
 shadebeast:{k:'shadebeast',n:'Fera da Névoa',hp:72,sp:4.8,r:2.5,c:0x344c47,s:1.1,
 at:[{id:'bite',k:'cone',w:.55,rc:.65,dm:15,r:3.2,p:1},{id:'pounce',k:'leap',w:.8,rc:1,dm:17,rad:3.2,p:0,min:5,gc:1}]},
rootwarden:{k:'rootwarden',n:'Arquimago Raiz-Lunar',hp:660,sp:3.6,r:4.2,c:0x52654d,s:1.8,boss:1,poise:90,
 at:[{id:'slam',k:'aoe',w:1,rc:1.1,dm:28,rad:6.5,p:0},{id:'sweep',k:'cone',w:.7,rc:.9,dm:22,r:5.2,p:1},{id:'bolt',k:'fan',w:.9,rc:1,dm:18,sp:15,n:3,spread:.6,min:5,col:0xb06aff,p:0,gc:1},{id:'rain',k:'rain',w:1.3,rc:1.2,dm:24,rad:3.2,n:5,p:0,gc:1}],
 at2:[{id:'roots',k:'leap',w:.85,rc:1.25,dm:28,rad:5.5,p:0,min:5,gc:1},{id:'pulse',k:'aoe',w:.8,rc:1.2,dm:26,rad:7.5,p:0},{id:'nova',k:'fan',w:1,rc:1.2,dm:16,sp:13,n:12,spread:5.76,col:0xd08aff,p:0},{id:'rain2',k:'rain',w:1.1,rc:1,dm:26,rad:3.4,n:8,p:0,gc:1}]},
bouvard:{k:'bouvard',n:'O Cronomante, Senhor das Horas',hp:1450,sp:4.6,r:3.8,c:0x2b3e58,s:1.6,boss:1,poise:130,hover:2.2,
 seq:['t1','t2','t3','t4','t5'],seq2:['t1','t3','t6','t2','t7','t4'],
 at:[
  {id:'t1',k:'cone',w:.45,rc:.5,dm:18,r:4.2,p:1,chain:'t1b',cn:.75},
  {id:'t1b',sub:1,k:'cone',w:.32,rc:.7,dm:20,r:4.4,p:1},
  {id:'t2',k:'blink',w:.75,rc:.8,dm:26,r:4.5,p:0},
  {id:'t3',k:'fan',w:.85,rc:.9,dm:18,sp:16,n:5,spread:1.1,min:5,col:0x44e0ff,p:0,gc:1},
  {id:'t4',k:'dash',w:.65,rc:.85,dm:24,p:1,min:4,gc:1},
  {id:'t5',k:'aoe',w:1.1,rc:1.1,dm:26,rad:6.8,p:0}],
 at2:[
  {id:'t6',k:'spin',w:.75,rc:.9,dm:24,rad:5.2,p:0},
  {id:'t7',k:'rain',w:1.05,rc:.95,dm:25,rad:3.2,n:7,p:0,gc:1}]},
rainhaenxame:{k:'rainhaenxame',n:'A Rainha Enxame',hp:1600,sp:4.3,r:4.0,c:0x244634,s:1.65,boss:1,poise:125,hover:4.2,
 seq:['q1','q2','q3','q4'],seq2:['q1','q3','q5','q2','q6'],
 at:[
  {id:'q1',k:'fan',w:.8,rc:.9,dm:16,sp:14,n:4,spread:.9,min:5,col:0x55ff77,p:0,gc:1},
  {id:'q2',k:'summon',mob:'shadebeast',msg:'A RAINHA ENXAME CHAMA SUAS FERAS!',w:1.0,rc:1.0,dm:0,n:2,p:0,gc:1},
  {id:'q3',k:'cone',w:.55,rc:.75,dm:20,r:4.4,p:1},
  {id:'q4',k:'aoe',w:1.05,rc:1.1,dm:26,rad:6.2,p:0}],
 at2:[
  {id:'q5',k:'fan',w:.85,rc:.95,dm:16,sp:13,n:10,spread:5.2,col:0x88ff44,p:0},
  {id:'q6',k:'leap',w:.85,rc:1.1,dm:28,rad:5.5,p:0,min:5,gc:1}]},
sombra:{k:'sombra',n:'A Sombra Espelhada',hp:1750,sp:5.6,r:3.5,c:0x14101c,s:1.45,boss:1,poise:140,
 seq:['s1','s2','s3','s4'],seq2:['s1','s5','s2','s6','s3'],
 at:[
  {id:'s1',k:'cone',w:.38,rc:.4,dm:18,r:4.0,p:1,chain:'s1b',cn:.8},
  {id:'s1b',sub:1,k:'cone',w:.3,rc:.45,dm:18,r:4.2,p:1,chain:'s1c',cn:.55},
  {id:'s1c',sub:1,k:'cone',w:.42,rc:.8,dm:24,r:4.5,p:0},
  {id:'s2',k:'dash',w:.55,rc:.75,dm:24,p:1,min:4,gc:1},
  {id:'s3',k:'blink',w:.7,rc:.75,dm:26,r:4.2,p:0},
  {id:'s4',k:'fan',w:.75,rc:.85,dm:17,sp:18,n:3,spread:.6,min:5,col:0x9a3cff,p:0,gc:1}],
 at2:[
  {id:'s5',k:'spin',w:.65,rc:.85,dm:24,rad:4.8,p:0},
  {id:'s6',k:'fan',w:.8,rc:.9,dm:18,sp:16,n:7,spread:1.4,min:5,col:0xff2266,p:0,gc:1}]}
});
 
/* ---------- IA DOS INIMIGOS ---------- */
const pdim=e=>e.d.poise||(e.d.boss?70:25);
 
function clrFx(e){if(e.tele){sc.remove(e.tele);e.tele=null}if(e.breath){sc.remove(e.breath);e.breath=null}}
function begin(e,a){
 e.a=a;e.s='wind';e.t=0;e.hit=0;e.hit2=0;fl(e,0x441100);clrFx(e);
 const circ=(rad,x,z,col)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(rad,32),new THREE.MeshBasicMaterial({color:col||0xff2020,transparent:true,opacity:.34,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(x,hg(x,z)+.2,z);sc.add(m);e.tele=m};
 if(a.k==='aoe'){e.tc=[e.x+Math.sin(e.face)*5,e.z+Math.cos(e.face)*5];circ(a.rad,e.tc[0],e.tc[1])}
 else if(a.k==='spin'){e.tc=[e.x,e.z];circ(a.rad,e.x,e.z)}
 else if(a.vis){const gg=new THREE.CircleGeometry(a.r,24,-Math.PI/2-1.15,2.3);gg.rotateX(-Math.PI/2);const m=new THREE.Mesh(gg,new THREE.MeshBasicMaterial({color:a.fire?0xff5510:0xff2020,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}));m.position.set(e.x,hg(e.x,e.z)+.25,e.z);m.rotation.y=e.face;sc.add(m);e.tele=m}
 else if(a.k==='blink')circ(a.r||4.5,P.x,P.z)
 else if(a.k==='leap'){e.tc=[P.x,P.z];e.sx=e.x;e.sz=e.z;circ(a.rad,P.x,P.z)}
 else if(a.k==='rain'){const grp=new THREE.Group(),mag=e.d.k==='rootwarden'||e.d.k==='imperador',c1=mag?0xa040ff:0xff3b10,c2=mag?0xe0b0ff:0xffd040;e.tcs=[];
  for(let i=0;i<(a.n||5);i++){const ang=Math.random()*6.28,r=i===0?0:2.5+Math.random()*9,x=P.x+Math.cos(ang)*r,z=P.z+Math.sin(ang)*r;e.tcs.push([x,z]);
   const m=new THREE.Mesh(new THREE.CircleGeometry(a.rad,24),new THREE.MeshBasicMaterial({color:c1,transparent:true,opacity:.38,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(x,hg(x,z)+.2,z);grp.add(m);
   const rg=new THREE.Mesh(new THREE.RingGeometry(a.rad*.82,a.rad,24),new THREE.MeshBasicMaterial({color:c2,transparent:true,opacity:.75,side:THREE.DoubleSide}));rg.rotation.x=-Math.PI/2;rg.position.set(x,hg(x,z)+.23,z);grp.add(rg);
   const mt=new THREE.Group(),core=new THREE.Mesh(new THREE.SphereGeometry(a.rad*.36,10,8),new THREE.MeshBasicMaterial({color:c2})),sh=new THREE.Mesh(new THREE.SphereGeometry(a.rad*.52,10,8),new THREE.MeshBasicMaterial({color:c1,transparent:true,opacity:.65})),tl=new THREE.Mesh(new THREE.ConeGeometry(a.rad*.45,a.rad*1.8,8),new THREE.MeshBasicMaterial({color:c1,transparent:true,opacity:.55}));
   tl.position.y=a.rad*.95;mt.add(core,sh,tl);mt.userData.m=1;mt.position.set(x,38+i*2.5,z);grp.add(mt)}
  sc.add(grp);e.tele=grp}
 else if(a.k==='gallop'){const L=a.len||24,g=new THREE.PlaneGeometry(a.wd||3,L);g.rotateX(-Math.PI/2);g.translate(0,0,L/2);
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xff2020,transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false}));
  m.position.set(e.x,hg(e.x,e.z)+.25,e.z);m.rotation.y=e.face;sc.add(m);e.tele=m}}
 
pick=function(e,dist){
  {const sq=e.p2&&e.d.seq2?e.d.seq2:e.d.seq;if(sq){const id=sq[(e.si=e.si||0)%sq.length];e.si++;const a=e.d.at.concat(e.d.at2||[]).find(x=>x.id===id);if(a){begin(e,a);return}}}
 const d=e.d,A=(e.p2&&d.at2?d.at.concat(d.at2):d.at).filter(x=>!x.sub);
 let ok=A.filter(x=>(x.min==null||dist>=x.min)&&(x.max==null||dist<=x.max)&&(x.k!=='proj'||d.keep||dist>5));
 if(!ok.length)ok=A.filter(x=>!x.gc);if(!ok.length)ok=A;
 const gcs=ok.filter(x=>x.gc);let a;
 if(dist>8&&gcs.length)a=gcs[Math.random()*gcs.length|0];
 else{let B=ok.filter(x=>x.id!==e.last);if(!B.length)B=ok;a=B[Math.random()*B.length|0]}
 begin(e,a)};
 
function fan(e,a){
 const n=a.n||3,base=Math.atan2(P.x-e.x,P.z-e.z);
 for(let i=0;i<n;i++){const an=base+(i-(n-1)/2)*(a.spread||.7)/Math.max(1,n-1),dx=Math.sin(an),dz=Math.cos(an);
  const m=new THREE.Mesh(new THREE.SphereGeometry(.45,8,6),new THREE.MeshBasicMaterial({color:a.col||0xff4a2a}));
  m.position.set(e.x+dx*1.8,hg(e.x,e.z)+1.6*e.d.s,e.z+dz*1.8);sc.add(m);
  EP.push({m,t:2.6,dx,dz,sp:a.sp||14,dm:a.dm,e})}}
 
upE=function(e,dt){
 const d=e.d,dx=P.x-e.x,dz=P.z-e.z,dist=Math.hypot(dx,dz),ang=Math.atan2(dx,dz),horse=d.k==='cavalo';
 const pool=()=>e.p2&&d.at2?d.at.concat(d.at2):d.at;
 if(e.acc>0&&(e.accT-=dt)<0)e.acc=0;
 if(e.pt>0)e.pt-=dt;else if(e.poise<pdim(e))e.poise+=dt*8;
 if(d.boss&&d.at2&&!e.p2&&e.hp<d.hp*.5&&e.s!=='act'){e.p2=1;e.stag=0;e.si=0;e.last=null;ringFx(e.x,e.z,7,0xff3322);ringFx(e.x,e.z,4,0xffaa44);msg('— '+d.n.split(',')[0]+' SE ENFURECE —');sk=.5;hs=.15;e.cd=.5;e.s='move';clrFx(e);fl(e,0x2a0a04)}
 const spd=d.sp*(e.p2?1.3:1);
  if(e.rider){const ra=e.a,rw=e.s==='wind'&&ra&&ra.rider,rc=e.s==='act'&&ra&&ra.rider;e.rider.rotation.x+=((rw?-.45:rc?.55:0)-e.rider.rotation.x)*Math.min(1,dt*14);if(e.stag>0)e.rider.rotation.x=-.3}
  if(e.wings)e.wings.forEach((w,i)=>{w.rotation.z=(i?1:-1)*(.45+Math.sin(T*(e.s==='act'?11:3))*.4)});
  if(e.orbs){e.orbs.rotation.y+=dt*(e.p2?3.2:1.6);e.orbs.position.y=3.4+Math.sin(T*2)*.15}
 if(horse){e.rig.position.y*=.88;if(e.tail)e.tail.rotation.z=Math.sin(T*3)*.25;e.maneMats.forEach(mt=>mt.emissive.setHex(e.p2?0xff5a10:0x000000))}
 if(e.stag>0){clrFx(e);e.stag-=dt;e.jy=0;e.g.position.y=hg(e.x,e.z);e.rig.rotation.x+=(.6-e.rig.rotation.x)*.2;return}
 if(e.react>0){e.react=Math.max(0,e.react-dt);const k=e.react/.24;e.rig.rotation.x+=(.38*k-e.rig.rotation.x)*Math.min(1,dt*18);e.rig.rotation.z+=(e.recoil*.2*k-e.rig.rotation.z)*Math.min(1,dt*18)}
 else{e.rig.rotation.x*=.85;e.rig.rotation.z*=.85}
 if(d.k==='dragao'){const w=e.s==='wind',ac=e.s==='act',ak=e.a&&e.a.k,id=e.a&&e.a.id;let rx=0;
   if(w)rx=id==='br'?-.45:id==='cl'?-.38:ak==='leap'?-.35:ak==='spin'?-.1:-.25;else if(ac)rx=id==='br'?.22:id==='cl'?.48:0;
   e.rig.rotation.x+=(rx-e.rig.rotation.x)*Math.min(1,dt*10);
   e.rig.rotation.y=(ac&&ak==='spin')?Math.min(1,e.t/.25)*Math.PI*2:0;
   if(e.legs&&e.legs[0]&&(w||ac)&&id==='cl'){const l=e.legs[(e.si||0)%2];l.rotation.x=w?-1.45*Math.min(1,e.t/e.a.w):.75}
   if(e.wings&&(w||ac)&&(ak==='leap'||id==='br'))e.wings.forEach((wg,i)=>{wg.rotation.z=(i?1:-1)*(w?.9:.2)})}
  const turn=r=>{e.face+=angd(ang,e.face)*Math.min(1,dt*r)};
 
 if(e.s==='hit'){clrFx(e);e.t+=dt;e.arm.rotation.x+=(1.45-e.arm.rotation.x)*Math.min(1,dt*16);if(e.t>=e.stun){e.s='move';e.t=0;e.cd=.35;e.arm.rotation.x=.9}}
 
 else if(e.s==='move'){turn(horse?5:6);e.cd-=dt;
  const sn=Math.sin(e.face),cs=Math.cos(e.face);
  const sq=e.p2&&d.seq2?d.seq2:d.seq,nxId=sq?sq[(e.si||0)%sq.length]:null,nxA=nxId?pool().find(x=>x.id===nxId):null;
  const wantR=nxA?(nxA.gc||nxA.k==='rain'||nxA.k==='fan'||nxA.k==='blink'||nxA.k==='summon'?22:(nxA.r||nxA.rad||d.r)*.82):d.r*.8;
  if(d.keep&&dist<d.keep){e.x-=sn*spd*.9*dt;e.z-=cs*spd*.9*dt}               // arqueiro recua
  else if(dist>wantR){e.x+=sn*spd*dt;e.z+=cs*spd*dt}                          // avança até o alcance do próximo golpe
  else if(d.boss){if((e.sw=(e.sw||0)-dt)<0){e.sw=1+Math.random()*1.5;e.sd=Math.random()<.5?-1:1}  // chefe circula
   e.x+=cs*(e.sd||1)*spd*.4*dt;e.z-=sn*(e.sd||1)*spd*.4*dt}
  const canPick=nxA?(dist<=wantR+1.5):(dist<d.r+1.2||(pool().some(x=>x.gc)&&dist>7&&dist<26));
  if(e.cd<=0&&canPick)pick(e,dist);
  e.arm.rotation.x+=(.9-e.arm.rotation.x)*.2}
 
 else if(e.s==='wind'){const a=e.a;e.t+=dt;
  if(a.k==='kick')e.face+=angd(ang+Math.PI,e.face)*Math.min(1,dt*7);          // vira a garupa
  else if(a.k==='gallop'){if(e.t<a.w*.65)turn(2.6)}                            // trava a mira perto do fim
  else turn(a.k==='aoe'?.6:a.k==='leap'?3:a.k==='rain'?.5:2.2);
  if(horse){const q=Math.min(1,e.t/a.w),r=e.rig;
   if(a.rear){r.rotation.x+=(-1.1*q-r.rotation.x)*.3;r.position.y=Math.max(r.position.y,.7*q)}
   else if(a.k==='kick')r.rotation.x+=(.5*q-r.rotation.x)*.3;
   else if(a.k==='gallop')r.rotation.x+=(.18*q-r.rotation.x)*.3;
   else if(!a.rider)r.rotation.x+=(-.5*q-r.rotation.x)*.3}
  else e.arm.rotation.x+=(-1.2-e.arm.rotation.x)*.25;
  if(a.k==='rain'&&e.tele){const q=Math.min(1,e.t/a.w);e.tele.children.forEach(c=>{if(c.userData.m)c.position.y=hg(c.position.x,c.position.z)+1+38*(1-q*q)})}
  if((a.k==='gallop'||a.vis)&&e.tele){e.tele.position.set(e.x,hg(e.x,e.z)+.25,e.z);e.tele.rotation.y=e.face}
  if(e.t>=a.w){e.s='act';e.t=0;e.last=a.id;fl(e,0);if(a.vis&&e.tele){sc.remove(e.tele);e.tele=null}
   if(a.k==='cone'){
    if(a.claw){const sn=Math.sin(e.face),cs=Math.cos(e.face),cx=e.x+sn*6,cz=e.z+cs*6;
     [-.35,0,.35].forEach(off=>{const m=new THREE.Mesh(new THREE.TorusGeometry(4.2,.18,6,24,1.9),new THREE.MeshBasicMaterial({color:0xff7a22,transparent:true,opacity:.95,side:THREE.DoubleSide}));
      m.position.set(e.x+sn*3.5,hg(cx,cz)+2.2+off*1.2,e.z+cs*3.5);m.rotation.set(.35+off*.4,e.face-.95,off*.5);sc.add(m);RF.push({m,t:.38})});
     ringFx(cx,cz,5.5,0xff6a1a);sparkFx(cx,hg(cx,cz)+1.8,cz,0xffb040,18);sk=.35}
    if(a.fire){const grp=new THREE.Group(),L=a.r||22,outer=new THREE.Mesh(new THREE.ConeGeometry(5.2,L,16,1,true),new THREE.MeshBasicMaterial({color:0xff4500,transparent:true,opacity:.6,side:THREE.DoubleSide,depthWrite:false})),inner=new THREE.Mesh(new THREE.ConeGeometry(2.6,L*.9,12,1,true),new THREE.MeshBasicMaterial({color:0xffdd44,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false}));
     outer.rotation.x=-Math.PI/2;outer.position.z=L/2+2.5;inner.rotation.x=-Math.PI/2;inner.position.z=L*.45+2.5;grp.add(outer,inner);
     grp.position.set(e.x,hg(e.x,e.z)+3.2,e.z);grp.rotation.y=e.face;sc.add(grp);e.breath=grp;sk=.4}
    if(dist<a.r+1.5&&Math.abs(angd(ang,e.face))<1.3)hitP(a.dm,a,e)}
   else if(a.k==='proj')shootE(e,a);
   else if(a.k==='fan')fan(e,a);
   else if(a.k==='blink'){if(e.tele){sc.remove(e.tele);e.tele=null}ringFx(e.x,e.z,3,0x7a2cff);const bx=P.x-Math.sin(P.face)*3.5,bz=P.z-Math.cos(P.face)*3.5;e.x=bx;e.z=bz;e.face=Math.atan2(P.x-bx,P.z-bz);ringFx(bx,bz,3.5,0xb060ff);sk=.3;if(Math.hypot(P.x-bx,P.z-bz)<(a.r||4.5))hitP(a.dm,a,e)}
   else if(a.k==='summon'){sk=.3;ringFx(e.x,e.z,6,0x7a2cff);const mob=a.mob||'shadeclone',nc=E.filter(q=>q.hp>0&&q.d.k===mob).length;for(let i=0;i<(a.n||2)&&nc+i<4;i++){const an=Math.random()*6.28;spawn(mob,e.x+Math.cos(an)*5,e.z+Math.sin(an)*5)}msg(a.msg||'O IMPERADOR INVOCA CLONES DE SOMBRA')}
   else if(a.k==='rain'){if(e.tele){sc.remove(e.tele);e.tele=null}sk=.45;const mag=d.k==='rootwarden'||d.k==='imperador',c1=mag?0xb060ff:0xff5510,c2=mag?0xffffff:0xffe066;
    (e.tcs||[]).forEach(([x,z])=>{ringFx(x,z,a.rad,c1);ringFx(x,z,a.rad*.55,c2);sparkFx(x,hg(x,z)+1,z,c2,10);
     const ex=new THREE.Mesh(new THREE.SphereGeometry(a.rad*.75,12,10),new THREE.MeshBasicMaterial({color:c1,transparent:true,opacity:.85}));ex.position.set(x,hg(x,z)+.6,z);sc.add(ex);RF.push({m:ex,t:.42});
     if(Math.hypot(P.x-x,P.z-z)<a.rad+.4)hitP(a.dm,a,e)})}
   else if(a.k==='kick'){sparkFx(e.x-Math.sin(e.face)*2,hg(e.x,e.z)+1,e.z-Math.cos(e.face)*2,0xffe2b0,8);sk=.3;
    if(dist<a.r&&Math.abs(angd(ang,e.face+Math.PI))<1.1)hitP(a.dm,a,e)}
   else if(a.k==='aoe'||a.k==='spin'){ringFx(e.tc[0],e.tc[1],a.rad,0xff5533);if(e.tele){sc.remove(e.tele);e.tele=null}sk=.4;if(horse)e.rig.rotation.x=.3;
    if(Math.hypot(P.x-e.tc[0],P.z-e.tc[1])<a.rad)hitP(a.dm,a,e)}
   else if(a.k==='gallop'){e.gx=Math.sin(e.face);e.gz=Math.cos(e.face);if(e.tele){sc.remove(e.tele);e.tele=null}}}}
 
 else if(e.s==='act'){e.t+=dt;const a=e.a,k=a.k;let dur=.25;
  if(k==='dash'){dur=.5;if(e.t<.5){e.x+=Math.sin(e.face)*14*dt;e.z+=Math.cos(e.face)*14*dt;if(!e.hit&&dist<1.8+d.s*.5){e.hit=1;hitP(a.dm,a,e)}}}
  else if(a.claw){dur=.38;if(e.t<.22){e.x+=Math.sin(e.face)*10*dt;e.z+=Math.cos(e.face)*10*dt}}
  else if(k==='gallop'){dur=a.dur||.9;const v=(a.sp||26)*(e.p2?1.2:1);e.x+=e.gx*v*dt;e.z+=e.gz*v*dt;
   if(!e.hit&&dist<2.2+d.s*.9){e.hit=1;hitP(a.dm,a,e);sparkFx(P.x,hg(P.x,P.z)+1.3,P.z,0xffe2b0,10)}
   if(Math.random()<dt*14)sparkFx(e.x,hg(e.x,e.z)+.3,e.z,0xbbaa88,2);
   if(Math.hypot(e.x,e.z)>72)e.t=dur}
  else if(a.fire&&k==='cone'){dur=1.05;turn(1.1);
   if(e.breath){e.breath.position.set(e.x,hg(e.x,e.z)+3.2,e.z);e.breath.rotation.y=e.face;const s=1+Math.sin(e.t*28)*.12;e.breath.scale.set(s,s,1)}
   for(let n=0;n<3;n++){const q=3+Math.random()*(a.r-3);sparkFx(e.x+Math.sin(e.face)*q,hg(e.x,e.z)+1.2+Math.random()*2.2,e.z+Math.cos(e.face)*q,Math.random()<.5?0xff5510:0xffdd40,2)}
   if(!e.hit2&&e.t>.45){e.hit2=1;if(dist<a.r+1.5&&Math.abs(angd(ang,e.face))<1.3)hitP(Math.round(a.dm*.75),a,e)}}
  else if(k==='leap'){dur=.6;const q=Math.min(1,e.t/dur);e.x=e.sx+(e.tc[0]-e.sx)*q;e.z=e.sz+(e.tc[1]-e.sz)*q;e.jy=Math.sin(q*Math.PI)*5}
  e.arm.rotation.x+=(2.2-e.arm.rotation.x)*.4;
  if(e.t>=dur){e.jy=0;if(e.breath){sc.remove(e.breath);e.breath=null}
   if(k==='leap'){e.x=e.tc[0];e.z=e.tc[1];ringFx(e.x,e.z,a.rad,0xff5533);ringFx(e.x,e.z,a.rad*.5,0xffe08a);sk=.5;hs=.08;
    if(e.tele){sc.remove(e.tele);e.tele=null}if(Math.hypot(P.x-e.x,P.z-e.z)<a.rad)hitP(a.dm,a,e)}
   const nx=a.chain&&Math.random()<(a.cn==null?1:a.cn)?d.at.concat(d.at2||[]).find(x=>x.id===a.chain):null;
   if(nx)begin(e,nx);else{e.s='rec';e.t=0}}}
 
 else if(e.s==='rec'){e.t+=dt;if(e.t>=e.a.rc){e.s='move';e.cd=d.boss?.4+Math.random()*.9:1.1+Math.random()*1.2}}
 
 const moving=(e.s==='move'&&dist>d.r*.8)?spd:(e.s==='act'&&e.a&&e.a.k==='gallop'?14:0);
 wk(e,d.hover?0:moving,dt);
 const rr=Math.hypot(e.x,e.z);if(rr>74){e.x*=74/rr;e.z*=74/rr}
 const fly=d.hover?d.hover+Math.sin(T*2.8)*.55:0;
 e.g.position.set(e.x,hg(e.x,e.z)+fly+(e.jy||0),e.z);e.g.rotation.y=e.face};
 
/* ---------- RANKING DE MISSÃO ---------- */
/* ---------- NOVAS HABILIDADES DO JIN ---------- */
/* Z: Redemoinho de Lâminas · X: Lanças Sombrias · C: Quebra-Terra · H: Drenar Vida */
const SKL={KeyZ:{n:'Redemoinho de Lâminas',cd:6,st:25,fp:0},KeyX:{n:'Lanças Sombrias',cd:5,st:0,fp:20},KeyC:{n:'Quebra-Terra',cd:9,st:30,fp:0},KeyH:{n:'Drenar Vida',cd:14,st:0,fp:40}},SKT={};
function skillUse(k){
 const s=SKL[k],now=performance.now()/1000;
 if(P.s!=='idle'||P.jy>.1)return;
 if(SKT[k]&&now<SKT[k]){msg(s.n+' recarregando ('+Math.ceil(SKT[k]-now)+'s)');return}
 if(P.st<s.st){msg('Energia insuficiente');return}
 if(P.fp<s.fp){msg('Energia espiritual insuficiente ('+s.fp+')');return}
 P.st-=s.st;P.fp-=s.fp;if(s.st)P.stReg=.7;SKT[k]=now+s.cd;
 const mul=P.aw?1.3:1,foes=E.filter(e=>e.hp>0);
 if(k==='KeyZ'){ringFx(P.x,P.z,6,0xddddff);ringFx(P.x,P.z,3.5,0xffffff);sk=.25;P.inv=Math.max(P.inv,.35);
  foes.forEach(e=>{if(Math.hypot(e.x-P.x,e.z-P.z)<6+e.d.s*.6)hitE(e,P.dm*2*mul,true)})}
 else if(k==='KeyX'){const fx=Math.sin(P.face),fz=Math.cos(P.face);
  [-.35,0,.35].forEach(o=>{const an=P.face+o,dx=Math.sin(an),dz=Math.cos(an);
   const m=new THREE.Mesh(new THREE.TorusGeometry(1.2,.2,6,24,Math.PI),new THREE.MeshBasicMaterial({color:0x9a5cff,transparent:true,opacity:.9,side:THREE.DoubleSide}));
   m.rotation.order='YXZ';m.rotation.set(0,an,Math.PI);m.position.set(P.x+dx*1.5,hg(P.x,P.z)+1.8,P.z+dz*1.5);sc.add(m);
   PJ.push({m,t:.75,dx,dz,hit:new Set(),d:P.dm*2*mul})});
  ringFx(P.x+fx*1.5,P.z+fz*1.5,2,0x9a5cff)}
 else if(k==='KeyC'){const cx=P.x+Math.sin(P.face)*5,cz=P.z+Math.cos(P.face)*5;
  ringFx(cx,cz,5.5,0xffaa44);ringFx(cx,cz,3,0xfff0c0);sparkFx(cx,hg(cx,cz)+.5,cz,0xffcc88,12);sk=.5;hs=.06;
  foes.forEach(e=>{if(Math.hypot(e.x-cx,e.z-cz)<5.5+e.d.s*.6)hitE(e,P.dm*3*mul,true)})}
 else if(k==='KeyH'){let h=Math.round(P.mhp*.28);ringFx(P.x,P.z,6.5,0xb040ff);ringFx(P.x,P.z,3,0x66ff99);
  foes.forEach(e=>{if(Math.hypot(e.x-P.x,e.z-P.z)<6.5+e.d.s*.6){hitE(e,P.dm*1.8*mul,false);h+=Math.round(P.mhp*.05)}});
  P.hp=Math.min(P.mhp,P.hp+h);msg('DRENAR VIDA +'+h)}
 if(k!=='KeyH')msg(s.n.toUpperCase()+'!')}
window.JINSK={SKL,SKT};const _act=act;
act=function(k){if(SKL[k]){if(P.s==='dead'||DL||F.busy)return;skillUse(k);return}_act(k)};
(function(){const tc=document.querySelector('#tc');if(!tc)return;
 [['KeyZ','Z','Redemoinho (Z)'],['KeyX','X','Lanças Sombrias (X)'],['KeyC','C','Quebra-Terra (C)'],['KeyH','H','Drenar Vida (H)']].forEach(([c,l,t])=>{
  const b=document.createElement('button');b.dataset.c=c;b.textContent=l;b.title=t;b.setAttribute('aria-label',t);tc.appendChild(b)})})();

const _hitP=hitP;
hitP=function(dm,a,e){const h=P.hp;_hitP(dm,a,e);if(P.hp<h&&F)F.taken=(F.taken|0)+1};
 
chapter=async function(i){const c=CH[i];ov();await say(c.intro);let r;
 do{r=await fight({i,c});if(r==='quit'){lobby();return}if(r==='dead'){await ban('O DESTINO NÃO FOI ALTERADO','dead',2400);lobby();return}}while(r!=='win');
 const tk=F.taken|0,rk=tk<=1?'S':tk<=4?'A':'B',mul=rk==='S'?1.5:rk==='A'?1.2:1;
 await say(c.out);sv.xp+=c.xp;let up=0;while(sv.xp>=sv.lv*70){sv.xp-=sv.lv*70;sv.lv++;up++}
 if(i>=sv.ch)sv.ch=i+1;if(!sv.mem.includes(c.mem))sv.mem.push(c.mem);
 const gain=Math.round(c.xp*10*mul);sv.rn+=gain;save();
 ov(`<h2 style="color:#e0b84a">CAPÍTULO CONCLUÍDO</h2><p>Classificação: <b style="color:#e0b84a;font-size:1.6em">${rk}</b> · golpes sofridos: ${tk}</p><p>+${gain} runas${mul>1?' (bônus x'+mul+')':''}${up?' · ⬆ Nível '+sv.lv:''}</p><p>Memória recuperada: ${c.mem}</p><p><i>No próximo capítulo... ${c.nx}</i></p><div class=g><button onclick=lobby()>Voltar ao lobby</button></div>`)};
 
/* ---------- MISSÕES ---------- */
CH[0].w=[['soldier','soldier'],['soldier','soldier','archer']];
CH[0].bi.push(['Narrador','Kajin ataca em sequência (dois cortes rápidos) e tem um golpe esmagador que não pode ser aparado. Role!']);
CH[1].w=[['bandit','bandit','archer'],['wolf','wolf','wolf','wolf'],['bandit','wolf','wolf','archer']];
CH[1].bi.push(['Narrador','O Lobo Branco salta sobre o lugar onde você está. Role no último instante.']);
CH[2].w=[['soldier','bandit','archer'],['bandit','bandit','bandit','archer'],['soldier','soldier','bandit','archer']];
CH[2].bi.push(['Narrador','Dante ataca em combos de até 3 cortes. Role para o lado entre os golpes.']);
CH[2].nx='Kinzelo mandou levar a bússola pela estrada de Tikan, e algo colossal a guarda.';
 
CH.push({t:'A Bússola de Kinzelo',xp:220,mem:'Memória #026 — A bússola nunca aponta o norte. Aponta para quem é caçado.',
 intro:[['Narrador','Kashimir deixou uma pista: a bússola de Kinzelo está sendo levada por uma caravana na estrada de Tikan.'],['Jin','Na outra vida, perdi essa bússola e metade de Tikan com ela. Hoje ela será minha.'],['Murakan','Cuidado. Eu sinto o chão tremer. Há algo grande guardando a estrada.']],
 w:[['bandit','bandit','archer','archer'],['wolf','wolf','wolf','soldier','soldier']],boss:'noctrix',
 bi:[['Narrador','O chão treme. Da névoa surge um corcel negro, maior que uma carroça, com armadura de guerra e olhos em brasa.'],['Jin','Isso não é um cavalo. É uma muralha com cascos.'],['Narrador','Dicas: saia da linha vermelha da investida, role para fora do círculo do pisoteio e não fique atrás dele (coice).']],
 out:[['Narrador','Noctrix tomba de joelhos e a armadura de guerra rachou. A caravana foge, deixando a bússola para trás.'],['Jin','Ela está girando... sem parar.'],['Murakan','Ela aponta para alguém que usa mil rostos.'],['Narrador','Bouvard Gaston sabe que Jin está chegando.']],
 nx:'Bouvard Gaston, o homem de mil rostos. (Fim desta versão!)'});
CH.push({t:'Bosque da Lua Silenciosa',xp:280,mem:'Memória — As luzes verdes entre as árvores marcavam o caminho de volta.',
 intro:[['Narrador','Depois da estrada, a trilha desaparece sob árvores antigas e uma névoa azulada. Ruínas cobertas de raízes cercam o bosque.'],['Viajante','As marcas são recentes. Há algo protegendo o centro da mata.']],
 w:[['shadebeast','shadebeast','wolf'],['shadebeast','archer','wolf','wolf']],boss:'rootwarden',
 bi:[['Narrador','O chão se abre. Um guardião de madeira e pedra se ergue entre as ruínas; uma luz verde pulsa em seu peito.'],['Viajante','Vou abrir caminho sem destruir este lugar.'],['Narrador','Dica: afaste-se do círculo antes dos golpes de área. Quando o guardião saltar, role para fora do ponto marcado.']],
 out:[['Narrador','O guardião se desfaz em raízes e deixa cristais brilhando entre as pedras. A névoa começa a recuar.'],['Viajante','Esses materiais podem virar equipamento na forja.']],
 nx:'Novas trilhas se abrem para além do bosque: uma montanha negra de cinzas, onde algo enorme respira.'});
 
CH.push({t:'A Montanha das Cinzas',xp:380,mem:'Memória — O calor da montanha guardava o nome de quem foi queimado primeiro.',
  intro:[['Narrador','A trilha leva a uma montanha negra, onde brasas flutuam no ar e o chão está quente.'],['Jin','Tem algo enorme respirando lá dentro.'],['Murakan','Sinto cheiro de cinzas. Isso é um dragão, Jin.']],
  w:[['wolf','wolf','archer','archer'],['bandit','soldier','soldier','archer']],boss:'dragao',
  bi:[['Narrador','Asas gigantes cobrem o céu. Cinzarax pousa na arena, com fogo escorrendo pelas presas.'],['Jin','Se ele me acertar com isso, não sobra nada.'],['Narrador','Dicas: fuja do cone de fogo, role do ponto marcado quando ele mergulhar e saia dos círculos de meteoros. Na fase 2, ele solta um anel de fogo.']],
  out:[['Narrador','Cinzarax cai de lado e as brasas se apagam. Entre as cinzas, resta uma escama que ainda brilha.'],['Jin','Isso vai virar uma armadura e tanto.'],['Murakan','E o caminho para a fortaleza está aberto.']],
  nx:'Além da montanha, uma fortaleza em ruínas guarda o Imperador Sem Rosto.'});
 CH.push({t:'O Trono Sem Rosto',xp:420,mem:'Memória — Por trás do elmo do Imperador não havia ninguém, só a sombra de todos que Jin perdeu.',
  intro:[['Narrador','A bússola leva Jin a uma fortaleza em ruínas. No fim do salão, um trono vazio e uma sombra de armadura negra.'],['Jin','Kinzelo, Bouvard... todos respondiam a ele.'],['Murakan','Eu sinto o poder de Solderet nessa armadura. Cuidado, Jin.']],
  w:[['bandit','archer','archer','soldier'],['shadebeast','shadebeast','bandit','archer']],boss:'imperador',
  bi:[['Narrador','O Imperador Sem Rosto se levanta. Onde deveria haver um rosto, só há escuridão com dois olhos vermelhos.'],['Imperador','Você voltou ao passado, Jin Runcandel. Eu sou o que ele deixou para trás.'],['Narrador','Dicas: ele some e reaparece nas suas costas (saia do círculo vermelho), lança ondas de sombra em leque, invoca clones e solta uma nova de sombras na fase 2.']],
  out:[['Narrador','A armadura negra racha e desmorona, e a sombra se dissolve no ar.'],['Jin','Acabou... ou pelo menos esta parte.'],['Murakan','A bússola parou de girar. Aponta para você.']],
  nx:'O Imperador caiu, mas o passado ainda guarda segredos. (Fim desta versão!)'});
 LN.push('ACAMPAMENTO NA ESTRADA');
LN.push('BOSQUE DA LUA');LN.push('MONTANHA DAS CINZAS');LN.push('TRONO SEM ROSTO');
INFO.hi=()=>['Jin, o 13º filho, voltou ao passado lembrando de tudo.','Jin vence Kajin e conquista Bellop como aliado.','Bradamante despertou, Quazito caiu e Cyron agora observa Jin.','Jin é Flagbearer, tem Tikan como base e um Zipfel como amigo improvável.','Jin derrubou Noctrix, o corcel de Kinzelo, e conquistou a bússola.','Uma mata antiga, ruínas e um guardião de raízes aguardam.','Jin derrotou o Arquimago do bosque. Uma montanha de cinzas e um dragão o esperam.','Cinzarax caiu. Um trono vazio e uma armadura negra o esperam.'][sv.ch]||'';
CH.push({t:'O Ninho do Enxame',xp:460,mem:'Memória — O zumbido nunca vinha de um único inseto, mas de toda a colmeia.',
 intro:[['Narrador','Uma fenda verde-escura se abriu além das ruínas, tomada por feras e esporos.'],['Jin','Se não fecharmos isso agora, o enxame vai engolir a região.']],
 w:[['shadebeast','shadebeast','archer'],['shadebeast','wolf','wolf','archer']],boss:'rainhaenxame',
 bi:[['Narrador','Asas translúcidas vibram no ar. A Rainha Enxame desce cercada por esferas venenosas.'],['Narrador','Dica: elimine as feras invocadas rapidamente e desvie dos leques de veneno.']],
 out:[['Narrador','A Rainha cai e o enxame se dispersa na névoa.']],
 nx:'Um reflexo sombrio aguarda no espelho quebrado.'});
CH.push({t:'O Espelho Quebrado',xp:500,mem:'Memória — O pior inimigo sempre foi o reflexo do que eu poderia ter me tornado.',
 intro:[['Narrador','No centro de uma arena silenciosa, uma silhueta idêntica à sua empunha uma lâmina roxa.'],['Jin','...Você é um eco meu.']],
 w:[['shadeclone','shadeclone','archer'],['shadeclone','shadebeast','archer']],boss:'sombra',
 bi:[['Narrador','A Sombra Espelhada avança na mesma velocidade que você.'],['Narrador','Dica: cuidado com os combos de 3 golpes e saia do círculo quando ela sumir para aparecer nas suas costas.']],
 out:[['Narrador','A Sombra se desfaz em poeira violeta. Você superou seu próprio reflexo.']],
 nx:'Novos desafios aguardam.'});
LN.push('NINHO DO ENXAME','ESPELHO QUEBRADO');
INFO.mu=()=>'Território Runcandel'+(sv.ch>=3?'\nTikan — cidade livre das informações':'\n🔒 Tikan')+(sv.ch>=4?'\nEstrada de Kinzelo — liberada':'')+(sv.ch>=5?'\nBosque da Lua — liberado':'')+(sv.ch>=6?'\nMontanha das Cinzas — liberada':'')+(sv.ch>=7?'\nTrono Sem Rosto — liberado':'')+'\n🔒 Território Zipfel · 🔒 Reino de Vermont · 🔒 Masmorras';
})();
 
