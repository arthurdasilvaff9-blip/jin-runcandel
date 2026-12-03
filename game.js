
const $=s=>document.querySelector(s),wait=ms=>new Promise(r=>setTimeout(r,ms)),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),angd=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const CF={x:0,y:0,z:0,k:1,snap:1};let hs=0,hfT=0;const FLM=[];let S='title',F=null,E=[],T=0,cy=0,cp=.25,sk=0,DL=null,di=0,dres=null,msgT=0;
const K={},sv={lv:1,xp:0,ch:0,intro:0,mem:[],rn:0,materials:{iron:0,moon:0,bark:0,silver:0,wind:0},forge:{blade:0,armor:0,charm:0},loot:[]};let camDist=12.5;
try{Object.assign(sv,JSON.parse(localStorage.getItem('jsv3')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('jsv3',JSON.stringify(sv))}catch(e){}};
sv.materials=Object.assign({iron:0,moon:0,bark:0,silver:0,wind:0},sv.materials||{});
sv.forge=Object.assign({blade:0,armor:0,charm:0},sv.forge||{});
sv.loot=Array.isArray(sv.loot)?sv.loot:[];
sv.forge.blade=Math.max(0,Number(sv.forge.blade)||0);
const mhpF=()=>130+sv.lv*25+(sv.forge.armor?25:0),dmgF=()=>14+sv.lv*4+sv.forge.blade*4,mstF=()=>90+sv.lv*6+(sv.forge.charm?10:0);
 
/* ===== HISTÓRIA (edite aqui) ===== */
const CTRL='WASD mover · Shift: correr (gasta energia) · Espaço: pular · V: rolar (esquiva) · Setas ou arrastar o mouse: câmera · Roda do mouse: zoom\nQ: travar/soltar alvo · Tab: trocar de alvo\nJ ou clique: ataque (aperte de novo no fim do golpe para combo) · K ou botão direito: golpe pesado (SEGURE para carregar)\nF: Aparar (aperte no momento do golpe inimigo!)\nR: Frasco Carmesim (cura) · T: Frasco Cerúleo (energia) · L: Lâmina Sombria (onda de sombras) · G: Passo das Sombras (teleporte + golpe pelas costas)\nE: despertar Bradamante (em luta de chefe, 60 de energia) / avançar diálogo\nPostura: golpes (principalmente os pesados) quebram a postura do inimigo; atordoado, ele sofre dano dobrado. Chefes enfurecem com metade da vida.\nControle (gamepad): analógico esq. mover · analógico dir. câmera · A pular · B rolar · X ataque · Y pesado (segure) · LB aparar · RB trocar alvo · R3 travar · L3 correr · LT/RT/D-pad: itens e habilidades';
const LOAD=['Memória #001 — Família Runcandel','Memória #002 — Cerimônia de Seleção','Memória #003 — Primeira vida','Memória #004 — Morte','Memória #005 — Regressão','Memória #006 — Solderet'];
const LN=['QUARTO DE JIN','QUARTO DE JIN','QUARTO DE FLAGBEARER','BASE EM TIKAN'];
const CH=[
{t:'O Primeiro Combate',xp:80,mem:'Memória #007 — Kajin subestima quem não conhece.',
 intro:[['Narrador','Treinamento dos Runcandel. Todos acham que Jin é só o caçula que teve sorte.'],['Jin','Eu já vivi isso. Sei como cada um deles luta.']],
 w:[['soldier','soldier','soldier']],boss:'kajin',
 bi:[['Kajin','Um caçula contra um cavaleiro? Vou ser rápido.'],['Jin','Não precisa. Eu já sei como você termina.']],
 out:[['Kajin','Como... você previu cada movimento?'],['Jin','Experiência. Não sorte.'],['Bellop','Jin... você me ensina a lutar assim?'],['Narrador','Jin ganha seu primeiro aliado de verdade.']],
 nx:'Uma garota chamada Mesa foi sequestrada por Kinzelo.'},
{t:'A Missão de Mesa',xp:120,mem:'Memória #012 — A congestão espiritual quase me matou.',
 intro:[['Narrador','Mesa foi sequestrada por membros de Kinzelo. Jin segue sozinho até o esconderijo.'],['Murakan','Se despertar Bradamante cedo demais, você morre. Escute o dragão.'],['Jin','...Vou tentar não escutar.']],
 w:[['bandit','bandit','bandit'],['wolf','wolf','wolf','wolf']],boss:'quazito',
 bi:[['Narrador','Mesa está livre. Mas alguém espera por eles na saída.'],['Quazito','Então você é o garoto Runcandel?'],['Jin','Não. Sou o garoto que vai matar você.'],['Narrador','Dica: com a vida do lobo abaixo de 65%, aperte E para despertar Bradamante.']],
 out:[['Narrador','O golpe atravessa o corpo de Quazito. Jin venceu.'],['Narrador','Mas as sombras não param de entrar. Seu corpo parece se destruir por dentro.'],['Murakan','Idiota! Eu avisei! Respire e controle a energia!'],['Narrador','Jin sobrevive. Em silêncio, Cyron Runcandel o observa como quem avalia uma arma.']],
 nx:'Flagbearer, Tikan, Kashimir... e dois rapazes de famílias rivais.'},
{t:'Tikan',xp:160,mem:'Memória #019 — Beradin Zipfel é perigoso: gosta de mim.',
 intro:[['Narrador','Jin agora é Flagbearer Runcandel. Em Tikan, ele procura Kashimir, o Ghostblade, e informação.'],['Jin','Dante Hairan. Forte, orgulhoso... e ainda não é o bastante.']],
 w:[['soldier','bandit','bandit','bandit']],boss:'dante',
 bi:[['Dante','Um Runcandel em Tikan? Saque a espada.'],['Jin','Se você insiste.']],
 out:[['Narrador','Dante cai, gravemente ferido.'],['Beradin','Calma! Deixa comigo, eu salvo ele. Você luta bem demais!'],['Jin','Esse idiota é um Zipfel... e mesmo assim não parece um inimigo.'],['Narrador','Uma dívida entre as famílias nasce hoje.']],
 nx:'Kinzelo, a bússola e Bouvard Gaston, o homem de mil rostos. (Fim desta versão!)'}];
const ED={
soldier:{k:'soldier',n:'Soldado',hp:45,sp:3.2,r:2.3,c:0x8a4a4a,s:1,at:[{k:'cone',w:.65,rc:.7,dm:11,r:2.7,p:1}]},
bandit:{k:'bandit',n:'Kinzelo',hp:55,sp:3.6,r:2.3,c:0x6d5a9a,s:1,at:[{k:'cone',w:.6,rc:.7,dm:13,r:2.7,p:1}]},
kajin:{k:'kajin',n:'Kajin, Cavaleiro de Elite',hp:230,sp:4.2,r:3.2,c:0xc9a44a,s:1.3,boss:1,x:'plume',at:[{k:'cone',w:.55,rc:.8,dm:18,r:3.8,p:1},{k:'cone',w:.45,rc:.6,dm:14,r:3.8,p:1},{k:'dash',w:.75,rc:.9,dm:22,p:1}],at2:[{k:'spin',w:.8,rc:1,dm:20,rad:4.4,p:0}]},
quazito:{k:'quazito',n:'Quazito, Lobo Branco',hp:540,sp:3.1,r:5.2,c:0xdcdbe8,s:2.2,boss:1,x:'ears',wp:'hammer',at:[{k:'cone',w:.85,rc:1,dm:26,r:6.2,p:1},{k:'aoe',w:1.2,rc:1.3,dm:36,rad:6.5,p:0},{k:'cone',w:.85,rc:1,dm:26,r:6.2,p:1}],at2:[{k:'proj',w:.9,rc:1,dm:22,sp:15,p:0},{k:'aoe',w:1,rc:1.1,dm:40,rad:7.5,p:0}]},
wolf:{k:'wolf',n:'Lobo Selvagem',hp:50,sp:5.6,r:2.1,c:0xe2e0ea,s:1,at:[{k:'cone',w:.45,rc:.6,dm:12,r:2.4,p:1}]},
dante:{k:'dante',n:'Dante Hairan',hp:400,sp:4.8,r:3.4,c:0xd0503a,s:1.45,boss:1,at:[{k:'cone',w:.4,rc:.5,dm:18,r:4,p:1},{k:'cone',w:.5,rc:.6,dm:20,r:4,p:1},{k:'dash',w:.65,rc:.8,dm:24,p:1}],at2:[{k:'spin',w:.7,rc:.9,dm:20,rad:4.6,p:0},{k:'proj',w:.7,rc:.8,dm:18,sp:17,p:0}]}};
const INFO={eq:()=>'Barisada, a espada do patriarca.\nBradamante: '+(sv.ch>=2?'desperta, reconhece Jin.':'selada.')+'\nNível '+sv.lv+' · Vida '+mhpF()+' · Dano '+dmgF(),
mu:()=>'Território Runcandel'+(sv.ch>=3?'\nTikan — cidade livre das informações':'\n🔒 Tikan')+'\n🔒 Território Zipfel · 🔒 Reino de Vermont · 🔒 Masmorras',
hi:()=>['Jin, o 13º filho, voltou ao passado lembrando de tudo.','Jin vence Kajin e conquista Bellop como aliado.','Bradamante despertou, Quazito caiu e Cyron agora observa Jin.','Jin é Flagbearer, tem Tikan como base e um Zipfel como amigo improvável.'][sv.ch],
mur:()=>'Jin: Você vai continuar dormindo?\nMurakan: Sim.\nJin: Temos uma missão.\nMurakan: Boa sorte.',
me:()=>sv.mem.length?sv.mem.join('\n'):'Nenhuma memória ainda.',sv:()=>'Memória salva.'};
const LBL={eq:'Equipamento',mu:'Mundo',hi:'História',mur:'Murakan',me:'Memórias',sv:'Sistema'};
 
/* ===== CENA 3D ===== */
const cv=$('#c'),R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.08;R.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(60,16/9,.1,400);
sc.background=new THREE.Color(0x7d8272);sc.fog=new THREE.Fog(0x7d8272,26,150);
const setSky=h=>{sc.background.setHex(h);sc.fog.color.setHex(h)};
const skyU={top:{value:new THREE.Color(0x1d2230)},hor:{value:sc.fog.color}};
const skyM=new THREE.Mesh(new THREE.SphereGeometry(300,24,12),new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 top;uniform vec3 hor;varying float h;void main(){float t=smoothstep(-.05,.7,h);gl_FragColor=vec4(mix(hor,top,t),1.);}'}));
skyM.renderOrder=-1;skyM.frustumCulled=false;sc.add(skyM);
const ASH_N=280,ashG=new THREE.BufferGeometry(),ashA=new Float32Array(ASH_N*3);
for(let i=0;i<ASH_N;i++){ashA[i*3]=(Math.random()-.5)*60;ashA[i*3+1]=Math.random()*18;ashA[i*3+2]=(Math.random()-.5)*60}
ashG.setAttribute('position',new THREE.BufferAttribute(ashA,3));
const ashM=new THREE.Points(ashG,new THREE.PointsMaterial({color:0xd8c9a0,size:.17,transparent:true,opacity:.55,depthWrite:false}));ashM.frustumCulled=false;sc.add(ashM);
function ashUp(dt){const a=ashG.attributes.position.array,t=performance.now()/1000;
 for(let i=0;i<ASH_N;i++){const j=i*3;a[j]+=Math.sin(t*.7+i)*.45*dt;a[j+1]-=(.55+(i%5)*.12)*dt;a[j+2]+=Math.cos(t*.5+i*1.3)*.35*dt;
  if(a[j+1]<0)a[j+1]=18;if(a[j]-P.x>30)a[j]-=60;else if(a[j]-P.x<-30)a[j]+=60;if(a[j+2]-P.z>30)a[j+2]-=60;else if(a[j+2]-P.z<-30)a[j+2]+=60}
 ashG.attributes.position.needsUpdate=true;ashM.material.color.setHex(P.aw?0xb99cff:0xd8c9a0)}
function flames(){const n=performance.now();FLM.forEach((f,i)=>{f.scale.set(1+Math.sin(n/70+i)*.1,1+Math.sin(n/90+i*2.1)*.22,1+Math.cos(n/80+i)*.1)})}
 
const hemi=new THREE.HemisphereLight(0xcdd3c6,0x252d22,.78);sc.add(hemi);
const sun=new THREE.DirectionalLight(0xffdfae,1.05);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);const sh=sun.shadow.camera;sh.left=sh.bottom=-45;sh.right=sh.top=45;sh.far=200;sc.add(sun,sun.target);
function rs(){const w=$('#w').clientWidth,h=$('#w').clientHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
new ResizeObserver(rs).observe($('#w'));
const hg=(x,z)=>{const f=cl((Math.hypot(x,z)-22)/30,0,1);return f*(Math.sin(x*.05)*Math.cos(z*.04)*5+Math.sin(x*.13+z*.09)*1.3)};
let terrainMaterial=null,grassTufts=null;
{const tg=new THREE.PlaneGeometry(400,400,110,110);tg.rotateX(-Math.PI/2);const pa=tg.attributes.position,co=[];
for(let i=0;i<pa.count;i++){const x=pa.getX(i),z=pa.getZ(i);pa.setY(i,hg(x,z));const n=Math.sin(x*.3)*Math.cos(z*.27)*.5+.5,mm=Math.sin(x*.07+1.3)*Math.sin(z*.06)*.5+.5,ar=Math.max(0,1-Math.hypot(x,z)/26);let cr=.19+n*.09+mm*.05+ar*.1,cg=.25+n*.08-mm*.03+ar*.05,cb=.12+n*.04+ar*.02;if(mm>.72){cr*=.8;cg*=.86;cb*=.9}co.push(cr,cg,cb)}
tg.setAttribute('color',new THREE.Float32BufferAttribute(co,3));tg.computeVertexNormals();
terrainMaterial=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0});const tm=new THREE.Mesh(tg,terrainMaterial);tm.receiveShadow=true;sc.add(tm);
const gm=new THREE.InstancedMesh(new THREE.ConeGeometry(.07,.8,3),new THREE.MeshLambertMaterial({color:0x86933f}),5000),o=new THREE.Object3D();
for(let i=0;i<5000;i++){const a=Math.random()*6.28,r=Math.sqrt(Math.random())*95,x=Math.cos(a)*r,z=Math.sin(a)*r;o.position.set(x,hg(x,z)+.35,z);o.rotation.set((Math.random()-.5)*.4,0,(Math.random()-.5)*.4);o.scale.setScalar(.7+Math.random()*1.1);o.updateMatrix();gm.setMatrixAt(i,o.matrix)}
grassTufts=gm;sc.add(gm);
const L=(c)=>new THREE.MeshStandardMaterial({color:c,roughness:.95,metalness:0});
for(let i=0;i<34;i++){const a=Math.random()*6.28,r=34+Math.random()*100,x=Math.cos(a)*r,z=Math.sin(a)*r,y=hg(x,z),g=new THREE.Group();
 if(i%3){const t=new THREE.Mesh(new THREE.CylinderGeometry(.25,.4,4,6),L(0x4a3a28));t.position.y=2;const l=new THREE.Mesh(new THREE.IcosahedronGeometry(2.6,0),L(i%2?0x8a6a26:0x6a5522));l.position.y=5.2;l.scale.y=.8;g.add(t,l)}
 else{const k=new THREE.Mesh(new THREE.DodecahedronGeometry(2+Math.random()*3,0),L(0x6e6c68));k.position.y=1;g.add(k)}
 g.position.set(x,y,z);g.traverse(m=>{if(m.isMesh)m.castShadow=true});sc.add(g)}}
 
function buildProps(){
 let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const S2=(c)=>new THREE.MeshStandardMaterial({color:c,roughness:.95,metalness:.05});
 const stone=S2(0x6a6a66),dark=S2(0x45423c),moss=S2(0x4c5a3a),wood=S2(0x3a2c20);
 const add=(m,x,y,z,ry)=>{m.position.set(x,y,z);if(ry)m.rotation.y=ry;m.castShadow=true;m.receiveShadow=true;sc.add(m);return m};
 for(let i=0;i<14;i++){const a=i/14*6.283,r=27+(i%2)*1.5,x=Math.cos(a)*r,z=Math.sin(a)*r,h=3.5+rnd()*2.5;
  const m=add(new THREE.Mesh(new THREE.BoxGeometry(1.2,h,.9),i%3?stone:moss),x,hg(x,z)+h/2-.3,z,-a);m.rotation.z=(rnd()-.5)*.14}
 for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2,x=Math.cos(a)*23,z=Math.sin(a)*23,y=hg(x,z);
  add(new THREE.Mesh(new THREE.CylinderGeometry(.5,.7,1.6,8),dark),x,y+.8,z);
  add(new THREE.Mesh(new THREE.CylinderGeometry(.75,.45,.35,8),dark),x,y+1.75,z);
  const f=new THREE.Mesh(new THREE.ConeGeometry(.42,1.4,7),new THREE.MeshBasicMaterial({color:0xff8a2a,transparent:true,opacity:.9}));f.position.set(x,y+2.5,z);sc.add(f);FLM.push(f);
  const f2=new THREE.Mesh(new THREE.ConeGeometry(.22,.8,6),new THREE.MeshBasicMaterial({color:0xffe08a}));f2.position.set(x,y+2.25,z);sc.add(f2);FLM.push(f2)}
 for(let i=0;i<30;i++){const a=rnd()*6.283,r=34+rnd()*80,x=Math.cos(a)*r,z=Math.sin(a)*r,y=hg(x,z),g=new THREE.Group(),h=4+rnd()*4;
  const t=new THREE.Mesh(new THREE.CylinderGeometry(.14,.42,h,6),wood);t.position.y=h/2;g.add(t);
  for(let k=0;k<3;k++){const bl=1.6+rnd()*1.6,b=new THREE.Mesh(new THREE.CylinderGeometry(.05,.14,bl,5),wood),an=k*2.1+rnd();
   b.position.set(Math.cos(an)*bl*.35,h*(.55+k*.13),Math.sin(an)*bl*.35);b.rotation.z=Math.cos(an)*.9;b.rotation.x=-Math.sin(an)*.9;g.add(b)}
  g.position.set(x,y,z);g.rotation.y=rnd()*6;g.traverse(m=>{if(m.isMesh){m.castShadow=true}});sc.add(g)}
 for(let i=0;i<14;i++){const a=rnd()*6.283,r=38+rnd()*60,x=Math.cos(a)*r,z=Math.sin(a)*r,y=hg(x,z),h=2+rnd()*4;
  add(new THREE.Mesh(new THREE.CylinderGeometry(.8,.95,h,9),i%4?stone:moss),x,y+h/2-.2,z);
  if(i%3==0){const fp=add(new THREE.Mesh(new THREE.CylinderGeometry(.75,.8,3.4,9),stone),x+2.4,y+.7,z+1.2);fp.rotation.z=Math.PI/2;fp.rotation.y=rnd()*3}}
 for(let i=0;i<18;i++){const x=-45+(rnd()-.5)*16,z=-34+(rnd()-.5)*14,y=hg(x,z),h=.9+rnd()*.7;
  const m=add(new THREE.Mesh(new THREE.BoxGeometry(.8,h,.25),stone),x,y+h/2-.1,z,rnd()*.6-.3);m.rotation.z=(rnd()-.5)*.25;m.rotation.x=(rnd()-.5)*.15}
 {const ax=-52,az=-30;[-2.4,2.4].forEach(o=>add(new THREE.Mesh(new THREE.BoxGeometry(1.3,6.5,1.3),stone),ax+o,hg(ax,az)+3.1,az));
  add(new THREE.Mesh(new THREE.BoxGeometry(6.6,1.1,1.4),stone),ax,hg(ax,az)+6.5,az).rotation.z=.04}
 for(let i=0;i<22;i++){const a=rnd()*6.283,r=30+rnd()*90,x=Math.cos(a)*r,z=Math.sin(a)*r,s=.8+rnd()*2.2;
  const m=add(new THREE.Mesh(new THREE.DodecahedronGeometry(s,0),i%3?stone:moss),x,hg(x,z)+s*.4,z,rnd()*6);m.scale.y=.7}
}
buildProps();
const forestGroup=new THREE.Group();sc.add(forestGroup);
const windGroup=new THREE.Group();sc.add(windGroup);
let forestNight=false;
let windActive=false;
function restoreStageSky(){setSky(forestNight?0x182338:windActive?0x77766f:0x7d8272)}
function forestTheme(active){
 const ground=active?0x17221e:0x7d8272;
 forestNight=active;
 windActive=false;if(terrainMaterial)terrainMaterial.color.setHex(0xffffff);if(grassTufts)grassTufts.visible=true;
 setSky(active?0x182338:ground);
 hemi.color.setHex(active?0x8fa9dc:0xcdd3c6);hemi.groundColor.setHex(active?0x17251d:0x252d22);hemi.intensity=active?.62:.78;
 sun.color.setHex(active?0x9bb7e8:0xffdfae);sun.intensity=active?.48:1.05;
 forestGroup.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose()}});
 forestGroup.clear();
 if(!active)return;
 const bark=new THREE.MeshStandardMaterial({color:0x302b2a,roughness:1});
 const leaves=[0x183a31,0x244b38,0x304c3b].map(color=>new THREE.MeshStandardMaterial({color,roughness:1}));
 const glow=new THREE.MeshStandardMaterial({color:0x91c9a7,emissive:0x327c64,emissiveIntensity:1.7,roughness:.5});
 const stone=new THREE.MeshStandardMaterial({color:0x4a5550,roughness:.95});
 for(let i=0;i<30;i++){
  const a=i/30*Math.PI*2+(i%3)*.07,r=31+(i*17%29),x=Math.cos(a)*r,z=Math.sin(a)*r,hgY=hg(x,z),tree=new THREE.Group(),h=7+(i*13%9);
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.35,.68,h,7),bark);trunk.position.y=h/2;tree.add(trunk);
  for(let j=0;j<3;j++){const crown=new THREE.Mesh(new THREE.ConeGeometry(2.2+j*.25,4.2,7),leaves[(i+j)%leaves.length]);crown.position.set((j%2?1:-1)*.65,h*.55+j*1.35,0);tree.add(crown)}
  tree.position.set(x,hgY,z);tree.rotation.y=(i*2.39)%Math.PI;tree.traverse(o=>{if(o.isMesh)o.castShadow=true});forestGroup.add(tree);
 }
 for(let i=0;i<12;i++){
  const a=i/12*Math.PI*2,r=25+(i%3)*1.5,x=Math.cos(a)*r,z=Math.sin(a)*r,y=hg(x,z);
  const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(1.2+(i%4)*.35,0),stone);rock.position.set(x,y+.45,z);rock.scale.y=.7;rock.castShadow=true;forestGroup.add(rock);
  if(i%2===0){const mushroom=new THREE.Group(),stem=new THREE.Mesh(new THREE.CylinderGeometry(.12,.16,.55,6),stone),cap=new THREE.Mesh(new THREE.SphereGeometry(.38,8,6),glow);stem.position.y=.28;cap.position.y=.62;mushroom.add(stem,cap);mushroom.position.set(x+1,y,z+.7);forestGroup.add(mushroom)}
 }
}
function windTheme(active){
 windActive=active;forestNight=false;
 if(terrainMaterial)terrainMaterial.color.setHex(active?0xc2b39b:0xffffff);
 if(grassTufts)grassTufts.visible=!active;
 setSky(active?0x77766f:0x7d8272);
 hemi.color.setHex(active?0xd4cbb8:0xcdd3c6);hemi.groundColor.setHex(active?0x51483c:0x252d22);hemi.intensity=active?.82:.78;
 sun.color.setHex(active?0xf0d4a0:0xffdfae);sun.intensity=active?.8:1.05;
 windGroup.clear();
 if(!active)return;
 const rockMat=new THREE.MeshStandardMaterial({color:0x6a6257,roughness:1}),bannerMat=new THREE.MeshStandardMaterial({color:0x743c32,roughness:1,side:THREE.DoubleSide});
 for(let i=0;i<26;i++){const a=i/26*Math.PI*2,r=29+(i*19%45),x=Math.cos(a)*r,z=Math.sin(a)*r,s=1+(i%5)*.45,rock=new THREE.Mesh(new THREE.DodecahedronGeometry(s,0),rockMat);rock.position.set(x,hg(x,z)+s*.35,z);rock.scale.y=.65;rock.rotation.set(i*.3,i*.7,i*.2);rock.castShadow=true;windGroup.add(rock)}
 for(const [x,z] of [[-18,-29],[19,-24],[-14,31],[29,14]]){
  const y=hg(x,z),pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.13,7,6),new THREE.MeshStandardMaterial({color:0x46392c}));pole.position.set(x,y+3.5,z);windGroup.add(pole);
  const flag=new THREE.Mesh(new THREE.PlaneGeometry(2.4,1.35),bannerMat);flag.position.set(x+1.15,y+5.7,z);flag.rotation.y=-.12;windGroup.add(flag);
 }
}
 
function mk(o){
 const M=(c,e)=>new THREE.MeshStandardMaterial({color:c,emissive:e||0,roughness:.74,metalness:.14}),B=(w,h,d,c,e)=>new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c,e)),Cy=(a,b,h,c,n)=>new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,n||8),M(c)),Sp=(r,c,e)=>new THREE.Mesh(new THREE.SphereGeometry(r,10,8),M(c,e)),Co=(r,h,c,n)=>new THREE.Mesh(new THREE.ConeGeometry(r,h,n||5),M(c));
 const g=new THREE.Group(),rig=new THREE.Group(),legs=[],arm=new THREE.Group(),k=o.k||'soldier',mon=k==='quazito',elf=k==='elf',heroine=k==='heroine'||elf,skin=heroine?0xc99a7e:0xd9b48f;let larm=null,cape=null,hair=null,bl=null,weapon=null,cloth=[],lp=[0,Math.PI];
 g.add(rig);
 const add=(m,x,y,z)=>{m.position.set(x,y,z);rig.add(m);return m},Ey=(x,y,z)=>{const m=add(B(.08,.06,.05,0xff3030,0xff2020),x,y,z);m.material.userData.keep=1};
 if(k==='wolf'){
  lp=[0,Math.PI,Math.PI,0];
  add(B(.7,.65,1.5,o.c),0,.9,0);add(B(.5,.45,.5,o.c),0,1.1,.95);add(B(.28,.22,.5,o.c),0,1,1.4);add(B(.26,.07,.45,0x1a1a1a),0,.88,1.38);
  [-.17,.17].forEach(x=>{add(Co(.1,.28,o.c,4),x,1.45,.85);Ey(x,1.18,1.2)});
  add(Co(.12,.8,o.c,5),0,1,-1).rotation.x=-1.3;
  [[-.28,.55],[.28,.55],[-.28,-.55],[.28,-.55]].forEach(([x,z])=>{const l=new THREE.Group();l.position.set(x,.6,z);const m=Cy(.09,.07,.6,o.c,6);m.position.y=-.3;l.add(m);rig.add(l);legs.push(l)});
 }else{
  [-.17,.17].forEach(x=>{const l=new THREE.Group();l.position.set(x*(mon?1.6:1),.9,0);const m=Cy(mon?.2:heroine?.125:.12,mon?.16:heroine?.105:.09,.9,mon?o.c:elf?0x282a2c:heroine?0x34445d:(o.p||0x2a2a34),12);m.position.y=-.45;let bt;if(k==='jin'){bt=Cy(.135,.12,.55,0x0e0c11,8);bt.position.set(0,-.62,0);const lc=B(.04,.4,.03,0x8a1418);lc.position.set(0,-.62,.12);l.add(lc)}else{bt=B(.2,.14,.32,elf?0x201a18:heroine?0xd5dce5:0x1b1410);bt.position.set(0,-.88,.06)}l.add(m,bt);if(heroine){const boot=B(.19,.32,.35,elf?0x191b1e:0xbfcbd7);boot.position.set(0,-.72,.08);l.add(boot);const cuff=Cy(.14,.13,.09,elf?0x916d43:0xd2ad63,12);cuff.position.set(0,-.52,0);l.add(cuff);if(elf){const knee=Sp(.145,0x353a3a);knee.scale.set(.85,.75,.36);knee.position.set(0,-.24,.11);l.add(knee);const seam=B(.035,.37,.025,0x95764e);seam.position.set(.07,-.48,.12);l.add(seam)}}rig.add(l);legs.push(l)});
  const torsoProfile=[new THREE.Vector2(.28,-.48),new THREE.Vector2(.34,-.38),new THREE.Vector2(.32,-.12),new THREE.Vector2(.29,.12),new THREE.Vector2(.35,.34),new THREE.Vector2(.39,.46),new THREE.Vector2(.3,.5)];
  const torso=k==='jin'||heroine?new THREE.Mesh(new THREE.LatheGeometry(torsoProfile,elf?32:24),M(elf?0x24272a:heroine?0x52647d:o.c)):Cy(mon?.55:.34,mon?.62:.4,mon?1.3:.9,o.c);
  const tor=add(torso,0,mon?1.5:1.3,0);if(mon)tor.rotation.x=.25;
  add(Cy(.42,.42,.12,k==='jin'?0x8a1418:heroine?0xd2ad63:0x2a2018),0,.92,0);
  [-1,1].forEach(q=>add(Sp(mon?.32:k==='kajin'?.3:heroine?.22:.2,heroine?0xbfcbd7:o.c),q*(mon?.7:heroine?.43:.4),mon?2.1:1.65,0));
  if(elf){
   const leather=M(0x242321),darkLeather=M(0x17191b),iron=new THREE.MeshStandardMaterial({color:0x58605c,roughness:.34,metalness:.72}),bronze=new THREE.MeshStandardMaterial({color:0x916a3d,roughness:.42,metalness:.64});
   const breast=add(Sp(.34,0x303638),0,1.4,.16);breast.scale.set(.92,.72,.56);
   const chest=add(Sp(.255,0x454b47),0,1.44,.275);chest.scale.set(.78,.76,.32);
   const chestRidge=add(B(.028,.49,.025,0x9a7950),0,1.42,.378);
   const strap1=add(B(.065,.62,.04,0x241b15),-.22,1.35,.285);strap1.rotation.z=-.42;
   const strap2=add(B(.065,.62,.04,0x241b15),.22,1.35,.285);strap2.rotation.z=.42;
   [-1,1].forEach(side=>{
    const pa=add(Sp(.22,0x353b39),side*.43,1.68,.005);pa.scale.set(1.08,.74,.8);
    const paTrim=add(Sp(.17,0x75756b),side*.44,1.72,.065);paTrim.scale.set(1,.16,.55);
    const forearm=add(Cy(.12,.105,.48,0x292c2d,12),side*.55,1.15,.01);forearm.rotation.z=side*.18;
    const bracer=add(B(.18,.29,.12,0x48504b),side*.55,1.1,.115);bracer.rotation.z=side*.18;
    const bracerEdge=add(B(.2,.035,.13,0x9a7950),side*.55,.96,.12);
    const skirt=add(B(.22,.42,.13,side===-1?0x30312d:0x242a2a),side*.25,.68,-.01);skirt.rotation.z=side*.16;
    const hem=add(B(.22,.035,.14,0x92734b),side*.25,.46,.035);hem.rotation.z=side*.16;
    const strap=add(B(.075,.36,.035,0x171614),side*.39,.65,.105);strap.rotation.z=side*.2;
   });
   const belt=add(Cy(.37,.37,.13,0x211b17,24),0,.94,0);
   const buckle=add(new THREE.Mesh(new THREE.BoxGeometry(.13,.12,.035),bronze),0,.94,.24);
   const buckleInlay=add(new THREE.Mesh(new THREE.OctahedronGeometry(.04,0),M(0x436f61,0x14281f)),0,.94,.265);
   const pouch=add(B(.18,.18,.14,0x3b2c20),-.35,.82,.08);pouch.rotation.z=-.12;
   const daggerSheath=add(B(.075,.48,.07,0x29201a),.39,.61,-.05);daggerSheath.rotation.z=-.28;
   [-.29,.29].forEach(x=>{const rivet=add(new THREE.Mesh(new THREE.SphereGeometry(.025,12,8),bronze),x,1.38,.323)});
  }else if(heroine){
   const breast=add(Sp(.31,0xe3e9ed),0,1.4,.19);breast.scale.set(.94,.67,.52);
   const bib=add(B(.12,.38,.055,0xbfcbd7),0,1.39,.31);
   bib.rotation.z=.08;
   const crest=add(new THREE.Mesh(new THREE.OctahedronGeometry(.075),M(0x53c2e8,0x197aab)),0,1.4,.355);
   crest.rotation.z=Math.PI/4;
   [-1,1].forEach(side=>{
    const pa=add(Sp(.2,0xd5dce5),side*.43,1.68,.015);pa.scale.set(1,.72,.9);
    const trim=add(Sp(.12,0xd2ad63),side*.43,1.68,.145);trim.scale.set(1,.18,.32);
    const skirt=add(B(.2,.43,.12,0xd5dce5),side*.24,.7,.05);skirt.rotation.z=side*.2;
    const hem=add(B(.2,.045,.135,0xd2ad63),side*.24,.47,.05);hem.rotation.z=side*.2;
   });
   const belt=add(B(.43,.095,.43,0xd2ad63),0,.94,.015);
   const buckle=add(new THREE.Mesh(new THREE.OctahedronGeometry(.075),M(0x62c8ed)),0,.94,.245);
   buckle.rotation.z=Math.PI/4;
  }
  if(k==='soldier'||k==='kajin')add(B(.66,.6,.42,k==='kajin'?0xd4b35a:0x7c818e),0,1.35,.02);
  if(k==='jin'){const rd=0x8a1418,bk=0x17151c;
   const coatProfile=[new THREE.Vector2(.34,-.46),new THREE.Vector2(.43,-.36),new THREE.Vector2(.4,-.08),new THREE.Vector2(.36,.2),new THREE.Vector2(.32,.45)];
   add(new THREE.Mesh(new THREE.LatheGeometry(coatProfile,24),M(0x111116)),0,.5,0);
   const trimShape=new THREE.Shape();trimShape.moveTo(-.12,.43);trimShape.lineTo(.12,.43);trimShape.lineTo(.16,-.15);trimShape.lineTo(.02,-.44);trimShape.lineTo(-.14,-.12);trimShape.closePath();
   add(new THREE.Mesh(new THREE.ShapeGeometry(trimShape),M(rd)),0,.5,.42);
   const collarShape=new THREE.Shape();collarShape.moveTo(-.34,.18);collarShape.quadraticCurveTo(-.4,.5,-.13,.48);collarShape.lineTo(-.02,.12);collarShape.lineTo(.08,.46);collarShape.quadraticCurveTo(.38,.5,.34,.17);collarShape.lineTo(.18,.02);collarShape.lineTo(-.18,.02);collarShape.closePath();
   const collar=add(new THREE.Mesh(new THREE.ShapeGeometry(collarShape),M(0x090a0f)),0,1.52,.3);collar.material.side=THREE.DoubleSide;
   const mantle=new THREE.Mesh(new THREE.SphereGeometry(.62,24,16),M(0x111116));mantle.scale.set(1,.28,.58);add(mantle,0,1.76,-.06);
   for(let i=0;i<18;i++){const side=i%2?1:-1,x=side*(.22+(i%9)*.035),y=1.82-(i%3)*.035,z=-.08+(i%4)*.035;
    const start=new THREE.Vector3(x,y,z),end=new THREE.Vector3(x+side*(.12+(i%3)*.025),y-.2-(i%4)*.025,z-.08),direction=end.clone().sub(start),length=direction.length();
    const tuft=new THREE.Mesh(new THREE.ConeGeometry(.035,length,6),M(0x111116));tuft.position.copy(start.add(end).multiplyScalar(.5));tuft.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());rig.add(tuft)}
  const pa=new THREE.Mesh(new THREE.SphereGeometry(.34,24,18),M(bk));pa.scale.set(1,.8,1);add(pa,.46,1.7,0);
  [-.12,.12].forEach(x=>add(new THREE.Mesh(new THREE.SphereGeometry(.022,12,8),M(0x241b1c)),.46+x,1.74,.33));
   [[.2,1.95],[.46,2.05],[.72,1.95]].forEach(([x,y])=>{const sp=add(Co(.07,.25,bk,4),x,y,0);sp.rotation.z=(x-.46)*-1.5});
   const sw=new THREE.Group();sw.position.set(-.42,.95,0);sw.rotation.x=-.35;const sc2=B(.07,.07,1.1,0x1b1520);sc2.position.z=-.2;const sh2=B(.08,.08,.35,rd);sh2.position.z=.55;sw.add(sc2,sh2);rig.add(sw);
   add(B(.04,.5,.03,rd),-.3,.62,.3)}
  const hy=mon?2.3:1.98;
  if(mon){
   add(Sp(.45,0xf0eef8),0,2,.1);add(Sp(.36,o.c),0,hy,.45);add(B(.3,.26,.55,o.c),0,hy-.08,.85);add(B(.26,.07,.5,0x111),0,hy-.24,.82);
   [-.1,.1].forEach(x=>{const f=add(Co(.04,.12,0xffffff,4),x,hy-.22,1.08);f.rotation.x=Math.PI});
   [-.2,.2].forEach(x=>{add(Co(.11,.36,o.c,4),x,hy+.38,.35);Ey(x,hy+.08,.78)});
   add(Co(.2,1,o.c,5),0,1.2,-.7).rotation.x=-1.1;
  }else if(heroine){
   const face=new THREE.Mesh(new THREE.SphereGeometry(.24,elf?32:24,elf?24:18),M(skin));face.scale.set(.9,1.12,.92);add(face,0,hy,0);
   if(elf){
    const lips=add(new THREE.Mesh(new THREE.SphereGeometry(.035,16,12),M(0x794b46)),0,hy-.105,.211);lips.scale.set(1,.32,.42);
    const nose=add(new THREE.Mesh(new THREE.SphereGeometry(.035,16,12),M(skin)),0,hy-.025,.215);nose.scale.set(.58,1,.75);
    [-1,1].forEach(side=>{
     const eye=add(new THREE.Mesh(new THREE.SphereGeometry(.045,20,14),M(0xeee7d9)),side*.092,hy+.035,.195);eye.scale.set(1,.63,.45);
     const iris=add(new THREE.Mesh(new THREE.SphereGeometry(.022,16,12),M(0x6d8d60,0x172619)),side*.092,hy+.035,.216);
     const pupil=add(new THREE.Mesh(new THREE.SphereGeometry(.009,12,8),M(0x111313)),side*.092,hy+.035,.226);
     const brow=add(B(.105,.022,.025,0x29201e),side*.092,hy+.092,.191);brow.rotation.z=side*-.08;
     const ear=add(new THREE.Mesh(new THREE.ConeGeometry(.085,.38,10),M(skin)),side*.255,hy+.015,-.025);ear.rotation.z=side*Math.PI/2;ear.scale.set(.78,1,.56);
     const earInner=add(new THREE.Mesh(new THREE.ConeGeometry(.025,.22,8),M(0xa76258)),side*.285,hy+.005,.016);earInner.rotation.z=side*Math.PI/2;earInner.scale.set(.7,1,.5);
     const cheek=add(new THREE.Mesh(new THREE.SphereGeometry(.065,16,12),M(0xb97667)),side*.145,hy-.055,.166);cheek.scale.set(1,.48,.2);
    });
    const hood=new THREE.Mesh(new THREE.SphereGeometry(.31,24,16,0,Math.PI*2,0,Math.PI*.64),M(0x202727));hood.position.set(0,hy+.07,-.035);rig.add(hood);
    hair=new THREE.Group();hair.position.y=hy;rig.add(hair);
    const cap=new THREE.Mesh(new THREE.SphereGeometry(.257,28,18),M(0x202224));cap.scale.set(1,.76,1);cap.position.set(0,.075,.005);hair.add(cap);
    const back=new THREE.Mesh(new THREE.SphereGeometry(.235,24,18),M(0x272629));back.scale.set(1.08,1.65,.8);back.position.set(0,-.36,-.1);hair.add(back);
    [-.19,-.13,-.07,0,.07,.13,.19].forEach((x,i)=>{
     const lock=new THREE.Mesh(new THREE.ConeGeometry(.045+(i%2)*.012,.55+(i%3)*.09,9),M(i%3?0x29282a:0x363031));
     lock.position.set(x,-.33-Math.abs(x)*.15,-.115);lock.rotation.z=x*.72;lock.rotation.x=-.1;hair.add(lock);
    });
    [-1,1].forEach(side=>{const bang=new THREE.Mesh(new THREE.ConeGeometry(.062,.34,9),M(0x272629));bang.position.set(side*.15,.015,.15);bang.rotation.z=side*-.3;bang.rotation.x=.2;hair.add(bang)});
    const hoodRim=new THREE.Mesh(new THREE.TorusGeometry(.238,.025,8,28,Math.PI),new THREE.MeshStandardMaterial({color:0x947348,roughness:.56,metalness:.38}));hoodRim.position.set(0,hy+.08,.04);hoodRim.rotation.x=Math.PI;rig.add(hoodRim);
   }else{
    [-.09,.09].forEach(x=>add(B(.045,.026,.025,0x427ca5),x,hy+.025,.218));
    const mouth=add(B(.055,.018,.02,0x9f5964),0,hy-.09,.215);
   }
   const crown=new THREE.Group();crown.position.set(0,hy+.12,.015);rig.add(crown);
   if(elf){
    const hoodPin=new THREE.Mesh(new THREE.OctahedronGeometry(.055),new THREE.MeshStandardMaterial({color:0x78927a,roughness:.32,metalness:.58}));hoodPin.position.set(0,.08,.225);crown.add(hoodPin);
   }else{
   const circlet=new THREE.Mesh(new THREE.TorusGeometry(.215,.025,6,24),M(0xd2ad63));crown.add(circlet);
   const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.065),M(0x61c8eb,0x14628b));gem.position.set(0,.22,.19);crown.add(gem);
   hair=new THREE.Group();hair.position.y=hy;rig.add(hair);
   const cap=new THREE.Mesh(new THREE.SphereGeometry(.265,16,12),M(0xe5e9ed));cap.scale.set(1,.72,1);cap.position.set(0,.08,-.025);hair.add(cap);
   const back=new THREE.Mesh(new THREE.SphereGeometry(.23,14,10),M(0xd5dce5));back.scale.set(1.05,1.75,.74);back.position.set(0,-.38,-.11);hair.add(back);
   [-.2,-.13,-.065,0,.065,.13,.2].forEach((x,i)=>{
    const lock=new THREE.Mesh(new THREE.ConeGeometry(.055+(i%2)*.012,.55+(i%3)*.09,5),M(i%2?0xf3f4f4:0xd5dce5));
    lock.position.set(x*.92,-.34-Math.abs(x)*.18,-.12);lock.rotation.z=x*.75;lock.rotation.x=-.12;hair.add(lock);
   });
   [-1,1].forEach(side=>{
    const bang=new THREE.Mesh(new THREE.ConeGeometry(.085,.39,5),M(0xf0f1f1));
    bang.position.set(side*.19,.015,.105);bang.rotation.z=side*-.24;bang.rotation.x=.22;hair.add(bang);
   });
   }
  }else{
  const face=new THREE.Mesh(new THREE.SphereGeometry(.24,24,18),M(skin));face.scale.set(.9,1.12,.92);add(face,0,hy,0);
  [-.09,.09].forEach(x=>{if(k==='jin')add(new THREE.Mesh(new THREE.SphereGeometry(.022,12,8),M(0x241b1c)),x,hy+.02,.22);else add(B(.05,.05,.03,0x111),x,hy+.02,.22)});
   const hc=k==='jin'?0x14141c:k==='dante'?0xc03a22:k==='kajin'?0x6a4a2a:0x3a2a20;
   if(k==='soldier'||k==='kajin'){const hm=add(Sp(.28,k==='kajin'?0xd4b35a:0x7c818e),0,hy+.06,-.02);hm.scale.y=.85;add(B(.05,.2,.04,0x555),0,hy-.02,.27);if(k==='kajin')add(Co(.1,.55,0xc03030,5),0,hy+.45,-.1)}
   else if(k==='bandit'){const hd=add(Co(.34,.6,o.c,6),0,hy+.1,-.04);hd.scale.z=1.1;add(B(.34,.14,.06,0x111),0,hy-.1,.22)}
  else{const hr=new THREE.Mesh(new THREE.SphereGeometry(.28,24,18),M(hc));hr.scale.set(1,.82,.95);add(hr,0,hy+.06,-.03);add(B(.5,.5,.1,hc),0,hy-.12,-.2);if(k==='jin'){hair=new THREE.Group();hair.position.y=hy;rig.add(hair);[-.14,-.04,.08,.18].forEach((x,i)=>{const sp=Co(.07,.32,hc,4);sp.position.set(x,.26,.06+i*.01);sp.rotation.x=.5;sp.rotation.z=x*-2;hair.add(sp)});const fr=B(.34,.16,.06,hc);fr.position.set(-.06,.08,.22);fr.rotation.z=.25;hair.add(fr);const pt=Co(.09,.4,hc,4);pt.position.set(0,-.15,-.34);pt.rotation.x=-2.5;hair.add(pt);const band=B(.1,.06,.06,0x8a1418);band.position.set(0,-.02,-.3);hair.add(band);const side=B(.03,.05,.03,0x8a1418);side.position.set(-.27,-.08,0);hair.add(side);const tie=B(.03,.2,.03,0x8a1418);tie.position.set(-.27,-.2,0);hair.add(tie)}if(k==='dante')add(B(.5,.7,.1,hc),0,hy-.35,-.22)}
  }
  if(k==='jin'||k==='kajin'||k==='dante'||heroine){
   cape=new THREE.Group();cape.position.set(0,1.7,-.3);rig.add(cape);
   const baseColor=k==='kajin'?0xa02828:k==='dante'?0x7a1f18:elf?0x172729:heroine?0x263750:0x120f16;
   const addCloth=(color,x,z,side,phase)=>{
    const geo=new THREE.PlaneGeometry(.2,1.3,2,12);geo.translate(x,-.65,z);
    const mat=new THREE.MeshStandardMaterial({color,roughness:.94,side});
    const panel=new THREE.Mesh(geo,mat);cape.add(panel);
    cloth.push({geo,base:geo.attributes.position.array.slice(),phase,height:1.3});
   };
   for(let i=0;i<5;i++){
    const x=(i-2)*.18;addCloth(baseColor,x,0,THREE.DoubleSide,i*.7);
    if(k==='jin')addCloth(0x7a0f16,x,-.025,THREE.BackSide,i*.7+.35);
   }
  }
  if(k==='jin'){add(Cy(.3,.27,.22,0x17151c),0,1.74,0);const tr=add(new THREE.Mesh(new THREE.TorusGeometry(.3,.03,6,16),M(0x8a1418)),0,1.84,0);tr.rotation.x=Math.PI/2}
  larm=new THREE.Group();larm.position.set(mon?-.7:-.42,mon?2.05:1.62,.05);const sl=Cy(mon?.18:heroine?.12:.1,mon?.16:heroine?.1:.09,mon?1.1:.7,heroine?0xbfcbd7:o.c);sl.position.y=mon?-.55:-.35;const lh=Sp(mon?.18:heroine?.115:.1,mon?0xeeeaf6:k==='jin'?0x1a1a20:heroine?0xd5dce5:skin);lh.position.y=mon?-1.12:-.72;larm.add(sl,lh);
  if(heroine&&!elf){const cuff=Cy(.135,.12,.1,0xd2ad63,8);cuff.position.y=-.65;larm.add(cuff);const shield=new THREE.Group();shield.position.set(0,-.47,.14);shield.rotation.z=-.08;const face=new THREE.Mesh(new THREE.CircleGeometry(.28,8),M(0xd5dce5));face.scale.set(.8,1.2,1);shield.add(face);const boss=new THREE.Mesh(new THREE.OctahedronGeometry(.11),M(0x54c4e8,0x176d91));boss.position.z=.035;shield.add(boss);const crossV=B(.045,.31,.025,0xd2ad63),crossH=B(.2,.045,.025,0xd2ad63);crossV.position.z=.04;crossH.position.set(0,-.02,.04);shield.add(crossV,crossH);larm.add(shield)}
  if(elf){const bracer=Cy(.105,.14,.36,0x343a38,12);bracer.position.set(0,-.47,.02);bracer.rotation.z=-.1;larm.add(bracer);const edge=Cy(.132,.132,.06,0x947248,12);edge.position.set(0,-.64,.02);larm.add(edge)}
  if(mon)[-.1,0,.1].forEach(x=>{const c=Co(.04,.28,0xffffff,4);c.position.set(x,-1.35,.05);larm.add(c)});
  if(k==='soldier'){const sd=Cy(.4,.4,.06,0x7a4a2a,12);sd.rotation.z=Math.PI/2;sd.position.set(-.1,-.45,.2);larm.add(sd)}
  rig.add(larm);
  arm.position.set(mon?.7:heroine?.42:.42,mon?2.05:1.62,.1);const sl2=Cy(mon?.18:k==='jin'?.13:heroine?.12:.1,mon?.16:k==='jin'?.11:heroine?.1:.09,.6,heroine?0xbfcbd7:k==='jin'?0x17151c:o.c);sl2.position.y=.3;const hh=Sp(mon?.18:heroine?.115:.1,mon?0xeeeaf6:k==='jin'?0x1a1a20:heroine?0xd5dce5:skin);hh.position.y=.62;arm.add(sl2,hh);
  if(o.wp==='hammer'){const hd=Cy(.07,.07,2.4,0x5a4a3a,6);hd.position.y=1.4;const hm=B(.9,.65,.65,0x6a6a72);hm.position.y=2.6;arm.add(hd,hm)}
  else if(elf){
   const steel=new THREE.MeshStandardMaterial({color:0xd0d4d0,roughness:.3,metalness:.72,side:THREE.DoubleSide}),edge=new THREE.MeshStandardMaterial({color:0x727e7b,roughness:.3,metalness:.82}),leather=new THREE.MeshStandardMaterial({color:0x29211a,roughness:.88,metalness:.05}),gold=new THREE.MeshStandardMaterial({color:0x9b7749,roughness:.38,metalness:.72});
   const sword=new THREE.Group();sword.position.set(0,.62,.12);sword.rotation.x=-.65;arm.add(sword);weapon=sword;
   const bladeGeo=new THREE.BufferGeometry(),bladeVerts=new Float32Array([
    -.09,.2,0,.09,.2,0,-.062,1.34,0,
    .09,.2,0,.062,1.34,0,-.062,1.34,0,
    -.09,.2,0,-.062,1.34,0,0,1.52,.008,
    .09,.2,0,0,1.52,.008,.062,1.34,0,
    -.09,.2,0,.09,.2,0,0,.2,.04
   ]);bladeGeo.setAttribute('position',new THREE.BufferAttribute(bladeVerts,3));bladeGeo.computeVertexNormals();
   bl=new THREE.Mesh(bladeGeo,steel);sword.add(bl);
   const fuller=new THREE.Mesh(new THREE.BoxGeometry(.012,1.02,.008),edge);fuller.position.set(0,.79,.008);sword.add(fuller);
   const guard=new THREE.Group();guard.position.y=.2;guard.rotation.z=-.12;sword.add(guard);
   const cross=B(.48,.075,.105,0x947248);cross.material=gold;cross.rotation.z=-.12;guard.add(cross);
   [-1,1].forEach(side=>{const quillon=Co(.04,.15,0x947248,8);quillon.material=gold;quillon.position.set(side*.22,-.045,0);quillon.rotation.z=side*Math.PI/2;guard.add(quillon)});
   const grip=new THREE.Mesh(new THREE.CylinderGeometry(.048,.055,.37,12),leather);sword.add(grip);
   [-.13,.13].forEach(y=>{const gripBand=new THREE.Mesh(new THREE.TorusGeometry(.052,.012,6,16),gold);gripBand.position.y=y;sword.add(gripBand)});
   const pommel=new THREE.Mesh(new THREE.OctahedronGeometry(.075,1),gold);pommel.position.y=-.25;sword.add(pommel);
   const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.037,1),new THREE.MeshStandardMaterial({color:0x63876c,roughness:.25,metalness:.45,emissive:0x142219}));gem.position.set(0,.2,.07);guard.add(gem);
  }
  else if(heroine){bl=B(.065,1.32,.035,0xe7edf2);bl.position.y=1.64;const tip=Co(.047,.18,0xe7edf2,4);tip.position.y=2.39;arm.add(tip);const gd=B(.42,.07,.1,0xd2ad63);gd.position.y=.94;const grip=B(.09,.35,.085,0x34445d);grip.position.y=.72;const pommel=new THREE.Mesh(new THREE.OctahedronGeometry(.09),M(0x55c6ea));pommel.position.y=.51;arm.add(gd,grip,pommel)}
  else if(k==='jin'){bl=B(.08,1,.025,0xb01822,0xa0101c);bl.position.y=1.3;const b2=new THREE.Mesh(new THREE.BoxGeometry(.08,.6,.025),bl.material);b2.position.set(.045,2.1,0);b2.rotation.z=-.14;const gd=Cy(.12,.12,.05,0x1c1a22,8);gd.position.y=.8;const tl=B(.04,.35,.03,0x8a1418);tl.position.set(0,.5,.08);arm.add(bl,b2,gd,tl)}
  else{const Ln=k==='bandit'?.75:1.4;bl=B(.09,Ln,.03,k==='jin'?0xb8bfd8:0xd5dbe8);bl.position.y=.8+Ln/2;const gd=B(.4,.07,.07,0x333);gd.position.y=.8;arm.add(bl,gd)}
  rig.add(arm)}
 arm.rotation.x=elf?2.15:.9;g.scale.setScalar(o.s||1);g.traverse(m=>{if(m.isMesh)m.castShadow=true});
 return{g,rig,arm,bl,weapon,legs,larm,cape,hair,cloth,lp,ph:0}}
const P=Object.assign(mk({k:'elf',c:0x292c2b,p:0x242321}),{x:0,z:0,face:0,s:'idle',t:0,inv:0,hp:100,mhp:100,st:90,mst:90,fp:100,mfp:100,fh:3,ff:2,aw:0,cg:0,lock:null,dm:14,stReg:0,bs:0,gc:0,A:null,dur:1,hd:0,fd:0,fk:'',ra:0,vx:0,vz:0,vy:0,jy:0,air:0,sprint:0,buf:null,bufT:0});
sc.add(P.g);const aura=new THREE.PointLight(0x9a6bff,0,12);aura.position.y=1.5;P.g.add(aura);P.aur=new THREE.Mesh(new THREE.SphereGeometry(1.5,16,12),new THREE.MeshBasicMaterial({color:0x7a3cff,transparent:true,opacity:.18}));P.aur.position.y=1.2;P.aur.visible=false;P.g.add(P.aur);
const RF=[],PJ=[],EP=[],DEAD=[],SP=[];
 
const SPG=new THREE.BoxGeometry(.12,.12,.12);
function sparkFx(x,y,z,col,n){if(SP.length>120)return;for(let i=0;i<n;i++){const m=new THREE.Mesh(SPG,new THREE.MeshBasicMaterial({color:col,transparent:true}));m.position.set(x,y,z);const a=Math.random()*6.28,s=3+Math.random()*5;sc.add(m);SP.push({m,t:.45,vx:Math.cos(a)*s,vy:2+Math.random()*4,vz:Math.sin(a)*s})}}
function slashFx(A){
 const m=new THREE.Mesh(new THREE.TorusGeometry(cl(A.r*.34,.85,1.25),.045,6,28,A.a),new THREE.MeshBasicMaterial({color:P.aw?0xa77bff:0xe5edf4,transparent:true,opacity:.82,side:THREE.DoubleSide,depthWrite:false}));
 m.position.set(P.x+Math.sin(P.face)*.55,hg(P.x,P.z)+1.45+P.jy,P.z+Math.cos(P.face)*.55);m.rotation.y=P.face;sc.add(m);RF.push({m,t:.22})}
function shootE(e,a){const m=new THREE.Mesh(new THREE.SphereGeometry(.45,8,6),new THREE.MeshBasicMaterial({color:0xff4a2a}));
 const dx=P.x-e.x,dz=P.z-e.z,l=Math.hypot(dx,dz)||1;m.position.set(e.x+dx/l*1.5,hg(e.x,e.z)+1.6*e.d.s,e.z+dz/l*1.5);sc.add(m);
 EP.push({m,t:2.6,dx:dx/l,dz:dz/l,sp:a.sp||14,dm:a.dm,e})}
function ringFx(x,z,r,c){const m=new THREE.Mesh(new THREE.RingGeometry(r*.85,r,40),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.8,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(x,hg(x,z)+.15,z);sc.add(m);RF.push({m,t:.5})}
const fl=(e,h)=>e.g.traverse(m=>{if(m.isMesh&&m.material.emissive&&!m.material.userData.keep)m.material.emissive.setHex(h)});
 
/* ===== UI ===== */
const ui=v=>$('#hud').style.display=v?'block':'none';
function msg(t){const m=$('#msg');m.textContent=t;m.style.opacity=1;clearTimeout(msgT);msgT=setTimeout(()=>m.style.opacity=0,1500)}
async function ban(t,c,ms){const b=$('#ban');b.className=c;b.textContent=t;b.style.opacity=1;await wait(ms);b.style.opacity=0;await wait(900)}
function say(l){return new Promise(r=>{DL=l;di=0;dres=r;showL()})}
function showL(){const d=$('#dlg'),x=DL[di];d.style.display='block';d.innerHTML='<b>'+x[0]+'</b><br>'+x[1].replace(/\n/g,'<br>')+'<div style="text-align:right;opacity:.6">▶</div>'}
function nextL(){if(!DL)return;if(++di>=DL.length){DL=null;$('#dlg').style.display='none';dres()}else showL()}
$('#dlg').onclick=nextL;
function ov(h){const o=$('#ov');o.style.display=h?'flex':'none';if(h)o.innerHTML=h}
async function card(l,gap){ov('<div id=cd></div>');for(const s of l){$('#cd').insertAdjacentHTML('beforeend','<p style="font-size:1.8em">'+s+'</p>');await wait(gap||1100)}await wait(600);ov()}
function P0(){Object.assign(P,{x:0,z:0,s:'idle',aw:0,cg:0,lock:null,vx:0,vz:0,vy:0,jy:0,sprint:0,buf:null});P.rig.rotation.set(0,0,0);P.arm.rotation.set(2.15,0,0);if(P.weapon)P.weapon.rotation.set(-.65,0,0);aura.intensity=0;if(P.bl)P.bl.material.emissive.setHex(0x000000);P.g.position.set(0,hg(0,0),0);P.aur.visible=false;forestTheme(false);windTheme(false)}
function title(){S='title';ui(0);P0();ov(`<h1>HOLY KNIGHT LADY</h1><h2>SECOND LIFE</h2><div class=g><button onclick=newLife()>NOVA VIDA</button>${sv.intro?'<button onclick=lobby()>CONTINUAR</button>':''}<button onclick="say([['Controles',CTRL]]).then(title)">CONTROLES</button></div><p style="opacity:.6;font-style:italic">Uma cavaleira sagrada renasce para trilhar seu próprio destino.</p><p class="character-credit">Personagem original inspirada em <a href="https://skfb.ly/pO87q" target="_blank" rel="noopener noreferrer">Holy Knight Lady</a>, por <a href="https://sketchfab.com/gmolnar9" target="_blank" rel="noopener noreferrer">Gina Molnar</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>.</p>`)}
function lobby(){
 S='lobby';ui(0);P0();
 const complete=sv.ch>=CH.length,next=complete?null:CH[sv.ch],location=LN[sv.ch]||LN[LN.length-1];
 ov(`<main class="lobby-screen">
  <header class="lobby-header">
   <div><p class="lobby-eyebrow">REFÚGIO RUNCANDEL</p><h2>🏰 ${location}</h2></div>
   <button class="lobby-save" onclick="save();info('sv')"><span aria-hidden="true">💾</span> Salvar</button>
  </header>
  <section class="lobby-stats" aria-label="Progresso do personagem">
   <div><span>NÍVEL</span><strong>${sv.lv}</strong></div>
   <div><span>CAPÍTULOS</span><strong>${sv.ch}<small> / ${CH.length}</small></strong></div>
   <div><span>RUNAS</span><strong>✦ ${sv.rn}</strong></div>
  </section>
  <div class="lobby-main">
   <section class="lobby-feature">
    <p class="lobby-eyebrow">${complete?'JORNADA':'PRÓXIMA MISSÃO'}</p>
    <h3>${complete?'Jornada concluída':next.t}</h3>
    <p>${complete?'Revise os capítulos já liberados e continue aprimorando suas habilidades.':`Capítulo ${sv.ch+1} de ${CH.length} · Prepare-se para avançar na história.`}</p>
    <button class="lobby-primary" onclick="missoes()">${complete?'REVER MISSÕES':'ABRIR MISSÕES'} <span aria-hidden="true">→</span></button>
   </section>
   <nav class="lobby-nav" aria-label="Navegação do lobby">
    <p class="lobby-eyebrow">CAVALEIRA SAGRADA</p>
    <button class="lobby-link" onclick="equipmentMenu()"><span aria-hidden="true">⚔️</span><span>Equipamento</span><span aria-hidden="true">›</span></button>
    <button class="lobby-link" onclick="forgeMenu()"><span aria-hidden="true">⚒️</span><span>Forja e materiais</span><span aria-hidden="true">›</span></button>
    <button class="lobby-link" onclick="info('mu')"><span aria-hidden="true">🗺️</span><span>Mundo</span><span aria-hidden="true">›</span></button>
    <button class="lobby-link" onclick="info('hi')"><span aria-hidden="true">📖</span><span>História</span><span aria-hidden="true">›</span></button>
    <button class="lobby-link" onclick="info('mur')"><span aria-hidden="true">🐉</span><span>Murakan</span><span aria-hidden="true">›</span></button>
    <button class="lobby-link" onclick="info('me')"><span aria-hidden="true">🧠</span><span>Memórias</span><span aria-hidden="true">›</span></button>
   </nav>
  </div>
 </main>`)
}
function info(k){say([[LBL[k],INFO[k]()]]).then(lobby)}
const ART={
 blade:`<svg viewBox="0 0 120 120" role="img" aria-label="Ilustração de espada prateada"><defs><linearGradient id="bladeSteel" x2="1" y2="1"><stop stop-color="#f8f2d9"/><stop offset=".48" stop-color="#a9c5d3"/><stop offset="1" stop-color="#556b7c"/></linearGradient></defs><path d="M66 12 81 27 47 78 39 70Z" fill="url(#bladeSteel)" stroke="#eff4e8" stroke-width="2"/><path d="m66 12 15 15-10-3-7-8Z" fill="#fff5c8"/><path d="m34 68 20 17-6 7-20-17Z" fill="#bd9250" stroke="#f0d694" stroke-width="2"/><path d="m39 82-13 15-7-6 13-15Z" fill="#573b2b" stroke="#d7b770" stroke-width="3"/><path d="m21 98-5 7 9-4" fill="#d7b770"/></svg>`,
 armor:`<svg viewBox="0 0 120 120" role="img" aria-label="Ilustração de armadura de cavaleira"><path d="m43 22 17-8 17 8 15 12-9 24-7-4-3 49H37l-3-49-7 4-9-24Z" fill="#aebbc3" stroke="#ead7a4" stroke-width="3"/><path d="m43 22 17 8 17-8 6 24-23 13-23-13Z" fill="#596b7d" stroke="#d7b770" stroke-width="2"/><path d="m60 31 8 11-8 12-8-12Z" fill="#80c9dc" stroke="#e6f4ec" stroke-width="2"/><path d="M37 58h46l-4 18H40Z" fill="#414b59"/><path d="m40 77 19 6-2 17H39Zm40 0-19 6 2 17h18Z" fill="#d0d5d5" stroke="#d7b770" stroke-width="2"/><path d="M27 37 15 55l13 7 9-16Zm66 0 12 18-13 7-9-16Z" fill="#8999a2"/></svg>`,
 windblade:`<svg viewBox="0 0 120 120" role="img" aria-label="Ilustração de espada azulada do vendaval"><path d="m67 9 18 18-34 51-12-9Z" fill="#b9e8ed" stroke="#f1ffff" stroke-width="2"/><path d="m67 9 18 18-11-3-8-9Z" fill="#f4ffff"/><path d="m34 65 23 19-7 8-23-18Z" fill="#65aeb8" stroke="#d9f4dc" stroke-width="2"/><path d="m38 81-15 17-8-7 15-17Z" fill="#584435" stroke="#d7b770" stroke-width="3"/><path d="m18 99-6 8 10-4" fill="#d7b770"/></svg>`,
 silverblade:`<svg viewBox="0 0 120 120" role="img" aria-label="Ilustração de espada prateada com gema azul"><path d="m68 9 18 20-41 49-10-10Z" fill="#e1e9ed" stroke="#fff" stroke-width="2"/><path d="m68 9 18 20-11-4-8-10Z" fill="#fff"/><path d="m34 65 24 20-8 9-24-20Z" fill="#c69d57" stroke="#f1dfa0" stroke-width="2"/><path d="m38 82-14 16-8-7 14-17Z" fill="#50392b" stroke="#e4c679" stroke-width="3"/><path d="m20 99-6 8 10-4" fill="#e8cd81"/><path d="m57 78 7 6-7 6-7-6Z" fill="#76c4ec"/></svg>`,
 charm:`<svg viewBox="0 0 120 120" role="img" aria-label="Ilustração de amuleto verde"><path d="M40 23a21 21 0 0 1 40 0" fill="none" stroke="#d7b770" stroke-width="5"/><path d="M60 42 82 64 60 96 38 64Z" fill="#4a8f71" stroke="#c5e1b5" stroke-width="3"/><path d="m60 49 12 15-12 21-12-21Z" fill="#9fe2b5"/><circle cx="60" cy="64" r="5" fill="#f3edc8"/><path d="M40 23h40" stroke="#e4ca82" stroke-width="4"/></svg>`,
 iron:`<svg viewBox="0 0 120 120" role="img" aria-label="Ilustração de minério de ferro"><path d="m25 40 20-22 30 4 22 25-8 35-27 21-35-12-12-25Z" fill="#654b3f" stroke="#d8b27a" stroke-width="3"/><path d="m45 18 18 10-7 28-28-3Z" fill="#bd8a61"/><path d="m63 28 31 19-25 16-13-7Z" fill="#efc997"/><path d="m34 53 28 2 7 26-24 22-18-28Z" fill="#9a6652"/><path d="m69 63 25-16-5 35-27 21Z" fill="#493b3b"/></svg>`,
 moon:`<svg viewBox="0 0 120 120" role="img" aria-label="Ilustração de cristal lunar azul"><path d="m60 11 31 24-8 48-23 27-25-30-6-44Z" fill="#739fd4" stroke="#d4e5ff" stroke-width="3"/><path d="m60 11 2 47-27-22Z" fill="#d4e8ff"/><path d="m62 58 29-23-8 48-21 27Z" fill="#496bb1"/><path d="m35 36 27 22-27 22Z" fill="#98c5ef"/><path d="m62 58 21 24-23 28Z" fill="#b9ddf1"/></svg>`,
 bark:`<svg viewBox="0 0 120 120" role="img" aria-label="Ilustração de casca antiga"><path d="M34 22 80 14l12 23-8 57-31 13-24-25 7-34Z" fill="#654a36" stroke="#c2a16a" stroke-width="3"/><path d="m43 28 16-5-8 29 9 10-13 29 13 10-9 5-18-19 7-35Z" fill="#a77c4f"/><path d="m74 23 10-2 4 17-10 14 5 17-11 21 2-31-7-14Z" fill="#d0aa70"/><path d="m52 55 18-3-5 9-16 4Z" fill="#354839"/></svg>`,
 silver:`<svg viewBox="0 0 120 120" role="img" aria-label="Ilustração de minério de prata"><path d="m25 39 22-20 27 4 23 27-9 34-28 20-34-12-13-24Z" fill="#526273" stroke="#d5e0e8" stroke-width="3"/><path d="m47 19 18 8-8 27-30-4Z" fill="#c1d8e6"/><path d="m65 27 32 23-25 15-15-11Z" fill="#f1fbff"/><path d="m31 50 26 1 9 29-25 22-18-27Z" fill="#718d9e"/><path d="m72 65 25-15-9 34-27 18Z" fill="#a7bac8"/></svg>`,
 wind:`<svg viewBox="0 0 120 120" role="img" aria-label="Ilustração de minério do vendaval"><path d="m60 11 31 25-10 46-21 27-25-30-7-42Z" fill="#55a5aa" stroke="#c7fbef" stroke-width="3"/><path d="m60 11 2 47-27-22Z" fill="#e0fff3"/><path d="m62 58 29-22-10 46-21 27Z" fill="#286d83"/><path d="m35 36 27 22-27 21Z" fill="#a3e6db"/><path d="m62 58 19 24-21 27Z" fill="#d4fff0"/><path d="M16 59h16m56 0h16M26 40l10 5m48 28 10 5" stroke="#d7b770" stroke-width="3"/></svg>`
};
function art(type,extra=''){return `<span class="item-art ${extra}">${ART[type]}</span>`}
function equipmentMenu(){
 const bladeLevel=sv.forge.blade;
 const blades=[
  {name:'Barisada',art:'blade',description:'Espada do patriarca Runcandel.'},
  {name:'Fio da Lua',art:'blade',description:'Uma lâmina lunar forjada na oficina.'},
  {name:'Espada do Vendaval',art:'windblade',description:'Aço leve que vibra com o vento.'},
  {name:'Lâmina de Prata',art:'silverblade',description:'Uma espada refinada com minério raro.'}
 ];
 const blade=blades[Math.min(bladeLevel,blades.length-1)];
 const gear=[
  {id:'blade',name:blade.name,slot:'Arma',art:blade.art,description:blade.description,bonus:bladeLevel?`+${bladeLevel*4} de dano`:'Dano base'},
  {id:'armor',name:sv.forge.armor?'Couraça de Casca Antiga':'Armadura Runcandel',slot:'Armadura',art:'armor',description:sv.forge.armor?'Placas reforçadas com casca ancestral.':'Armadura de treino da família.',bonus:sv.forge.armor?'+20 de vida máxima':'Proteção base'},
  {id:'charm',name:sv.forge.charm?'Amuleto de Seiva':'Marca de Solderet',slot:'Amuleto',art:'charm',description:sv.forge.charm?'Amuleto que guarda energia vital.':'Um símbolo ligado às sombras.',bonus:sv.forge.charm?'+10 de energia máxima':'Energia base'}
 ];
 ov(`<main class="gear-screen">
  <header class="gear-header"><div><p class="lobby-eyebrow">ARSENAL RUNCANDEL</p><h2>Equipamento</h2><p class="gear-subtitle">Atributos atuais e itens em uso</p></div><button onclick="lobby()">Voltar</button></header>
  <section class="gear-stats"><div><span>⚔️ DANO</span><strong>${dmgF()}</strong></div><div><span>♥ VIDA MÁXIMA</span><strong>${mhpF()}</strong></div><div><span>✦ ENERGIA</span><strong>${mstF()}</strong></div></section>
  <section class="item-grid">${gear.map(item=>`<article class="item-card">${art(item.art)}<div class="item-copy"><span class="item-slot">${item.slot} · EQUIPADO</span><h3>${item.name}</h3><p>${item.description}</p><strong>${item.bonus}</strong></div></article>`).join('')}</section>
  <footer class="gear-footer"><span>Minérios: ⛏️ ${sv.materials.iron} · ✨ ${sv.materials.moon} · 🌿 ${sv.materials.bark} · 🥈 ${sv.materials.silver} · 🌪️ ${sv.materials.wind}</span><button class="lobby-primary" onclick="forgeMenu()">ABRIR FORJA <span aria-hidden="true">→</span></button></footer>
 </main>`);
}
const RECIPES={
 blade1:{name:'Fio da Lua',slot:'blade',level:1,art:'blade',cost:{iron:2,moon:1},effect:'+4 de dano'},
 blade2:{name:'Espada do Vendaval',slot:'blade',level:2,art:'windblade',unlock:5,cost:{silver:2,moon:1},effect:'+8 de dano total'},
 blade3:{name:'Lâmina de Prata',slot:'blade',level:3,art:'silverblade',unlock:6,cost:{wind:2,silver:2},effect:'+12 de dano total'},
 armor:{name:'Couraça de Casca Antiga',slot:'armor',level:1,art:'armor',cost:{iron:1,bark:2},effect:'+20 de vida máxima'},
 charm:{name:'Amuleto de Seiva',slot:'charm',level:1,art:'charm',cost:{moon:2,bark:1},effect:'+10 de energia máxima'}
};
const MAT_NAMES={iron:'minério de ferro',moon:'cristal lunar',bark:'casca antiga',silver:'minério de prata',wind:'minério do vendaval'};
function forgeMenu(){
 const mats=sv.materials;
 const materialCards=[['iron','Minério de ferro'],['moon','Cristal lunar'],['bark','Casca antiga'],['silver','Minério de prata'],['wind','Minério do vendaval']];
 ov(`<main class="forge-screen">
  <header class="gear-header"><div><p class="lobby-eyebrow">OFICINA DO REFÚGIO</p><h2>Forja</h2><p class="gear-subtitle">Escolha materiais e fabrique melhorias permanentes</p></div><button onclick="equipmentMenu()">Equipamento</button></header>
  <section class="material-grid" aria-label="Materiais disponíveis">${materialCards.map(([id,name])=>`<article class="material-card">${art(id)}<div><strong>${name}</strong><span>Quantidade: ${mats[id]}</span></div></article>`).join('')}</section>
  <h3 class="forge-section-title">RECEITAS</h3>
  <section class="item-grid forge-grid">${Object.entries(RECIPES).map(([id,r])=>{const level=sv.forge[r.slot]||0,owned=level>=r.level,locked=sv.ch<(r.unlock||0)||level<r.level-1,canCraft=Object.entries(r.cost).every(([mat,n])=>mats[mat]>=n);const status=owned?'FABRICADO':locked?'BLOQUEADO':canCraft?'PRONTO PARA FORJAR':'MELHORIA';const button=owned?'✓ No equipamento':locked?(sv.ch<(r.unlock||0)?`Libera após o capítulo ${r.unlock}`:'Fabrique a melhoria anterior'):canCraft?'Fabricar':'Faltam materiais';return `<article class="item-card recipe-card">${art(r.art)}<div class="item-copy"><span class="item-slot">${status}</span><h3>${r.name}</h3><p>${r.effect}</p><div class="recipe-cost">${Object.entries(r.cost).map(([mat,n])=>`<span>${art(mat,'material-mini')}<b>${mats[mat]}/${n}</b></span>`).join('')}</div><button class="craft-button" onclick="craftItem('${id}')" ${owned||locked||!canCraft?'disabled':''}>${button}</button></div></article>`}).join('')}</section>
  <footer class="gear-footer"><span>As melhorias fabricadas ficam equipadas e são salvas automaticamente.</span><button onclick="lobby()">Voltar ao refúgio</button></footer>
 </main>`);
}
function craftItem(id){
 const recipe=RECIPES[id];
 if(!recipe)return;
 const level=sv.forge[recipe.slot]||0;
 if(level>=recipe.level)return;
 if(sv.ch<(recipe.unlock||0)||level<recipe.level-1){msg('Essa melhoria ainda está bloqueada');return forgeMenu()}
 if(Object.entries(recipe.cost).some(([mat,n])=>sv.materials[mat]<n)){msg('Materiais insuficientes');return forgeMenu()}
 Object.entries(recipe.cost).forEach(([mat,n])=>sv.materials[mat]-=n);
 sv.forge[recipe.slot]=recipe.level;
 save();
 msg(`${recipe.name} fabricado!`);
 equipmentMenu();
}
function missoes(){ov('<h2>MISSÕES</h2><div class=g>'+CH.map((c,i)=>i<=sv.ch?`<button onclick=chapter(${i})>Cap. ${i+1} — ${c.t}</button>`:'<button disabled>🔒 Bloqueado</button>').join('')+'</div><div class=g><button onclick=lobby()>Voltar</button></div>')}
function selecao(){return new Promise(res=>{ov('<h2>CERIMÔNIA DE SELEÇÃO</h2><p>ESCOLHA SEU DESTINO</p><div class=g>'+['📖 Livro','🗡️ Adaga','⚔️ Barisada','🔮 Cajado'].map((s,i)=>`<button data-i=${i}>${s}</button>`).join('')+'</div>');
 document.querySelectorAll('#ov [data-i]').forEach(b=>b.onclick=async()=>{if(b.dataset.i!=='2'){await say([['Jin','(Foi isso que escolhi da última vez... e deu tudo errado.)'],['Jin','Não. Desta vez eu sei o que preciso.']]);return}ov();res()})})}
 
/* ===== FLUXO ===== */
async function newLife(){Object.assign(sv,{lv:1,xp:0,ch:0,intro:0,mem:[],rn:0,materials:{iron:0,moon:0,bark:0,silver:0,wind:0},forge:{blade:0,armor:0,charm:0},loot:[]});
 await card(LOAD,650);
 await say([['Narrador','Primeira vida. Jin Runcandel, adulto, ferido. Sua espada está quebrada e há inimigos por todos os lados.'],['Narrador','Lute o quanto puder.']]);
 await fight({pro:1});
 await say([['Jin','Então esse é o fim...'],['Jin','Passei a vida inteira tentando provar que não era inútil.'],['Jin','Se eu tivesse outra chance...']]);
 await card(['JIN RUNCANDEL — MORREU','REINICIANDO DESTINO...']);
 await say([['Narrador','Luz. Vozes. Uma mulher segura um bebê. É Jin. Você voltou ao passado.']]);
 await card(['IDADE: 0','MEMÓRIAS: PRESERVADAS','DESTINO: ALTERADO']);
 await say([['Narrador','Cerimônia de Seleção dos Runcandel.'],['Familiar','Vamos descobrir o que esse garoto realmente possui.']]);
 await selecao();
 await say([['Narrador','A música para. O salão inteiro fica em silêncio.'],['Cyron','Ele escolheu... Barisada.'],['Irmão','Esse bebê? A espada do patriarca?!'],['Jin','(Escolher a espada não basta. Preciso construir minha própria força.)']]);
 await card(['OS ANOS PASSAM...','Jin treina em segredo e Solderet começa a responder.']);
 await say([['Murakan','Ouça, garoto: despertar Bradamante cedo demais vai te matar.'],['Jin','Entendido. Provavelmente vou desobedecer.']]);
 sv.intro=1;sv.mem=['Memória #003 — Primeira vida: o fracasso dos Runcandel.','Memória #005 — Regressão: eu lembro de tudo.'];save();lobby()}
async function chapter(i){const c=CH[i];ov();await say(c.intro);let r;
 do{r=await fight({i,c});if(r==='dead')await ban('O DESTINO NÃO FOI ALTERADO','dead',2400)}while(r!=='win');
 await say(c.out);sv.xp+=c.xp;let up=0;while(sv.xp>=sv.lv*70){sv.xp-=sv.lv*70;sv.lv++;up++}if(i>=sv.ch)sv.ch=i+1;if(!sv.mem.includes(c.mem))sv.mem.push(c.mem);sv.rn+=c.xp*10;save();
 ov(`<h2 style="color:#e0b84a">CAPÍTULO CONCLUÍDO</h2><p>+${c.xp*10} runas · + Reputação Runcandel${up?' · ⬆ Nível '+sv.lv:''}</p><p>Memória recuperada: ${c.mem}</p><p><i>No próximo capítulo... ${c.nx}</i></p><div class=g><button onclick=lobby()>Voltar ao lobby</button></div>`)}
function fight(cfg){return new Promise(res=>{
 E.forEach(e=>{sc.remove(e.g)});E=[];const pro=cfg.pro;
 F={...cfg,res:v=>{S='cut';ui(0);E.forEach(e=>{sc.remove(e.g);e.tele&&sc.remove(e.tele)});E=[];PJ.forEach(p=>sc.remove(p.m));PJ.length=0;EP.forEach(p=>sc.remove(p.m));EP.length=0;DEAD.forEach(o=>sc.remove(o.e.g));DEAD.length=0;SP.forEach(s=>sc.remove(s.m));SP.length=0;RF.forEach(r=>sc.remove(r.m));RF.length=0;res(v)},wi:0,bs:0,tt:0,busy:0,done:0,sp:0,hint:0};
 Object.assign(P,{x:0,z:-14,face:0,s:'idle',t:0,inv:0,hp:pro?100:mhpF(),mhp:pro?100:mhpF(),st:mstF(),mst:mstF(),fp:100,mfp:100,fh:3,ff:2,aw:0,cg:0,lock:null,dm:pro?9:dmgF(),stReg:0,vx:0,vz:0,vy:0,jy:0,air:0,sprint:0,buf:null,bufT:0});
 P.rig.rotation.set(0,0,0);P.arm.rotation.set(2.15,0,0);if(P.weapon)P.weapon.rotation.set(-.65,0,0);aura.intensity=0;if(P.bl)P.bl.material.emissive.setHex(0x000000);forestTheme(!pro&&cfg.i===4);if(pro)setSky(0x5a4034);
 cy=0;cp=.22;CF.snap=1;CF.k=1;S='play';ui(1);
 if(!pro){CH[cfg.i].w[F.wi++].forEach((t,k,a)=>{const an=k/a.length*6.28;spawn(t,Math.cos(an)*14,Math.sin(an)*14+4)});ban('CAPÍTULO '+(cfg.i+1)+' — '+cfg.c.t,'win',1500)}})}
function spawn(t,x,z){const d=ED[t],m=mk(d);sc.add(m.g);E.push({...m,d,x,z,hp:d.hp,face:Math.atan2(-x,-z),s:'move',t:0,cd:1+Math.random(),stag:0,react:0,recoil:1,stun:0,acc:0,accT:0,a:null,hit:0,tele:null,tc:null,poise:d.poise||(d.boss?70:25),pt:0,p2:0});m.g.position.set(x,hg(x,z),z)}
 
/* ===== COMBATE ===== */
const ATK={KeyJ:{c:14,d:.55,h:.22,m:1,r:3.6,a:2.2},KeyK:{c:30,d:1,h:.52,m:2.3,r:4,a:2.4}};
function axis(){let ix=(K.KeyD?1:0)-(K.KeyA?1:0),iy=(K.KeyW?1:0)-(K.KeyS?1:0);if(JS.on){ix+=JS.x;iy+=JS.y}ix+=GP.x;iy+=GP.y;const l=Math.hypot(ix,iy);if(l>1){ix/=l;iy/=l}return{x:Math.sin(cy)*iy-Math.cos(cy)*ix,z:Math.cos(cy)*iy+Math.sin(cy)*ix}}
function startAtk(A){if(P.st<=0)return;P.st-=A.c;P.stReg=.7;P.s='atk';P.t=0;P.A=A;P.dur=A.d;P.hd=0;P.buf=null}
const lockables=()=>E.filter(e=>e.hp>0&&Math.hypot(e.x-P.x,e.z-P.z)<45);
function toggleLock(){if(P.lock){P.lock=null;return}let b=null,bd=1e9;
 lockables().forEach(e=>{const dd=Math.hypot(e.x-P.x,e.z-P.z)*(e.d.boss?.7:1),sc2=dd+Math.abs(angd(Math.atan2(e.x-P.x,e.z-P.z),cy))*6;if(sc2<bd){bd=sc2;b=e}});
 P.lock=b;if(!b)msg('Nenhum alvo')}
function cycleLock(){const L=lockables();if(!L.length){msg('Nenhum alvo');return}if(!P.lock){toggleLock();return}if(L.length<2)return;
 const rel=e=>angd(Math.atan2(e.x-P.x,e.z-P.z),cy);L.sort((a,b)=>rel(a)-rel(b));P.lock=L[(L.indexOf(P.lock)+1)%L.length];msg('Alvo: '+P.lock.d.n)}
function act(k){
 if(P.s==='dead'||DL||F.busy)return;const s=P.s;
 if(k==='KeyQ'){toggleLock();return}
 if(k==='Tab'){cycleLock();return}
 if(k==='KeyV'){if(P.jy>.1)return;if((s==='idle'||s==='guard'||s==='charge'||(s==='atk'&&P.t>P.dur*.55))&&P.st>=16){const a=axis(),h=a.x||a.z;P.st-=16;P.stReg=.5;P.s='roll';P.t=0;P.ra=h?Math.atan2(a.x,a.z):P.face+(P.lock?Math.PI:0);P.inv=.42;P.buf=null}return}
 if(s==='atk'&&(k==='KeyJ'||k==='KeyK')&&P.t>P.dur*.4){P.buf=k;P.bufT=.45;return}
 if(s!=='idle')return;
 if(k==='KeyJ'){if(P.jy<=.1)startAtk(ATK.KeyJ)}
 else if(k==='KeyK'){if(P.jy<=.1&&P.st>0){P.s='charge';P.t=0}}
 else if(k==='Space'){if(P.jy<=0&&P.st>=10){P.st-=10;P.stReg=.5;P.vy=8.2;P.jy=.01;P.air=0}}
 else if(k==='KeyF'){if(P.jy<=.1){P.s='guard';P.t=0}}
 else if(k==='KeyR'&&P.fh>0&&P.hp<P.mhp){P.s='flask';P.t=0;P.fk='h';P.fh--;P.fd=0}
 else if(k==='KeyT'&&P.ff>0&&P.fp<P.mfp){P.s='flask';P.t=0;P.fk='f';P.ff--;P.fd=0}
 else if(k==='KeyL'){const c=P.aw?15:30;if(P.fp>=c){P.fp-=c;P.s='sh';P.t=0;P.hd=0;P.dur=.9}else if(P.cg<=0){P.cg=5;P.fp=0;P.aw=0;restoreStageSky();msg('CONGESTÃO ESPIRITUAL!')}}
 else if(k==='KeyG')step()
 else if(k==='KeyE')awaken();
}
async function awaken(){const b=E.find(e=>e.d.boss);if(!b||P.aw||F.pro)return;if(P.fp<60){msg('Energia espiritual insuficiente (60)');return}
 F.busy=1;P.aw=1;await say(b.d.n.startsWith('Quazito')?[['Jin','Vou despertar a espada.'],['Narrador','As sombras da floresta e do lobo começam a ser puxadas para Jin.']]:[['Jin','Bradamante... acorde.'],['Narrador','As sombras respondem ao chamado de Solderet. Jin ganha força, mas a energia espiritual se esgota rápido.']]);setSky(0x2c2840);F.busy=0}
function wave(){const m=new THREE.Mesh(new THREE.TorusGeometry(1.7,.22,6,28,Math.PI),new THREE.MeshBasicMaterial({color:0x7a46ff,transparent:true,opacity:.9,side:THREE.DoubleSide}));
 m.rotation.order='YXZ';m.rotation.set(0,P.face,Math.PI);const dx=Math.sin(P.face),dz=Math.cos(P.face);m.position.set(P.x+dx*1.5,hg(P.x,P.z)+1.8,P.z+dz*1.5);sc.add(m);
 PJ.push({m,t:.75,dx,dz,hit:new Set(),d:P.dm*2.2*(P.aw?1.3:1)})}
function step(){if(P.gc>0){msg('Passo das Sombras recarregando...');return}if(P.fp<25){msg('Energia espiritual insuficiente (25)');return}
 let t=P.lock;if(!t){let bd=18;E.forEach(e=>{const d=Math.hypot(e.x-P.x,e.z-P.z);if(d<bd){bd=d;t=e}})}
 ringFx(P.x,P.z,2.5,0x6a3cff);
 if(t){P.x=t.x-Math.sin(t.face)*(2+t.d.s);P.z=t.z-Math.cos(t.face)*(2+t.d.s);P.face=Math.atan2(t.x-P.x,t.z-P.z);P.bs=4}
 else{const a=axis(),h=a.x||a.z,an=h?Math.atan2(a.x,a.z):P.face;P.x+=Math.sin(an)*9;P.z+=Math.cos(an)*9}
 P.fp-=25;P.gc=1.2;P.inv=.6;ringFx(P.x,P.z,2.5,0x6a3cff);msg(t?'PASSO DAS SOMBRAS — golpe pelas costas!':'PASSO DAS SOMBRAS');sk=.15}
function clothUp(m,speed){if(!m.cloth||!m.cloth.length)return;const time=performance.now()*.001,run=cl(speed/5,0,1);
 m.cloth.forEach(part=>{const pos=part.geo.attributes.position.array;
  for(let i=0;i<pos.length;i+=3){const x=part.base[i],y=part.base[i+1],fall=cl(-y/part.height,0,1),wave=Math.sin(time*4+x*4+fall*3+part.phase);
   pos[i]=x+wave*.018*fall;pos[i+2]=part.base[i+2]+(wave*.07+Math.sin(time*1.5+part.phase)*.03+run*.18)*fall*fall}
  part.geo.attributes.position.needsUpdate=true;part.geo.computeVertexNormals()})}
function wk(m,v,dt){m.ph=(m.ph||0)+v*dt*2;const a=v?.8:0;m.legs.forEach((l,i)=>{l.rotation.x+=(a*Math.sin(m.ph+m.lp[i])-l.rotation.x)*.35});
 if(m.larm)m.larm.rotation.x+=(-.2-(v?Math.sin(m.ph)*.5:0)-m.larm.rotation.x)*.3;
 if(m.cape){m.cape.rotation.x+=(.12+(v?.25:0)+Math.sin(T*3)*.03-m.cape.rotation.x)*.2;const sway=Math.sin(performance.now()*.0018+m.ph)*.035;m.cape.rotation.z+=(sway-m.cape.rotation.z)*.12}
 if(m.hair){const time=performance.now()*.001;m.hair.rotation.x+=(Math.sin(time*2.2+m.ph)*.035-m.hair.rotation.x)*.12;m.hair.rotation.z+=(Math.sin(time*1.7+m.ph)*.018-m.hair.rotation.z)*.12}}
function swordPose(m,s,t,dt,A){
 if(!m.weapon)return;
 let x=-.65,z=0;
 if(s==='guard'){x=-.5;z=-.42}
 else if(s==='charge'){x=.62;z=-.58}
 else if(s==='atk'&&A){
  const q=cl(t/A.d,0,1);
  if(q<.28){x=.62;z=-.58}
  else if(q<.72){const p=(q-.28)/.44;x=.62-1.5*p;z=-.58+1.45*p}
  else{const p=(q-.72)/.28;x=-.88+.95*p;z=.87-.87*p}
 }else if(s==='hurt'){x=-.42;z=.58}
 else if(s==='roll'){x=-.45;z=.5}
 else if(s==='sh'){x=-.25;z=.65}
 const k=1-Math.exp(-dt*24);
 m.weapon.rotation.x+=(x-m.weapon.rotation.x)*k;
 m.weapon.rotation.z+=(z-m.weapon.rotation.z)*k
}
function doHit(A){E.slice().forEach(e=>{const dx=e.x-P.x,dz=e.z-P.z;if(Math.hypot(dx,dz)>A.r*(P.aw?1.25:1)+e.d.s*.7)return;if(Math.abs(angd(Math.atan2(dx,dz),P.face))>A.a/2)return;
 let d=P.dm*A.m*(P.aw?1.3:1);if(P.bs>0){d*=1.6;P.bs=0;msg('GOLPE PELAS SOMBRAS!')}hitE(e,d,A.m>1.5)})}
function hitE(e,d,heavy){if(e.stag>0){d*=2.6;e.stag=0;e.s='move';e.cd=.8;msg('CONTRA-ATAQUE!')}
 d=Math.round(d*(.92+Math.random()*.16));e.hp-=d;e.acc+=d;e.accT=2.5;e.react=heavy?.32:.24;e.recoil=Math.sign(Math.sin(P.face-e.face))||1;fl(e,0x886644);setTimeout(()=>fl(e,e.s==='wind'?0x441100:0),70);
 if(!e.d.boss){const k=heavy?1.1:.55;e.x+=Math.sin(P.face)*k;e.z+=Math.cos(P.face)*k;
  if(e.tele){sc.remove(e.tele);e.tele=null}e.s='hit';e.t=0;e.stun=heavy?.38:.25;e.a=e.a||{rc:.5};e.a={...e.a,rc:.5}}
 if(e.hp>0&&!(e.stag>0)){e.poise-=heavy?(P.aw?26:20):8;e.pt=3;if(e.poise<=0){e.poise=e.d.poise||(e.d.boss?70:25);e.stag=1.8;e.s='move';e.cd=.8;e.a=null;if(e.tele){sc.remove(e.tele);e.tele=null}fl(e,0);msg(e.d.boss?'POSTURA QUEBRADA!':'ATORDOADO!');ringFx(e.x,e.z,2.2,0xffe08a)}}
 hs=heavy?.11:.055;sparkFx(e.x,hg(e.x,e.z)+1.3*e.d.s,e.z,0xffe2b0,heavy?16:9);
 sk=heavy?.24:.14;if(e.hp<=0)kill(e)}
const BOSS_LOOT=[
 {iron:2},
 {moon:2},
 {iron:1,bark:1},
 {moon:1,bark:2},
 {iron:2,moon:2,bark:2,silver:2},
 {silver:2,wind:2,moon:1}
];
function dropBossLoot(e){
 const chapter=F&&F.i;
 if(!e.d.boss||!Number.isInteger(chapter)||sv.loot.includes(chapter))return;
 const loot=BOSS_LOOT[chapter];
 if(!loot)return;
 Object.entries(loot).forEach(([mat,count])=>sv.materials[mat]+=count);
 sv.loot.push(chapter);save();
 const colors={iron:0xd19a58,moon:0x9ab8ff,bark:0x82c98e},drop=new THREE.Group();
 let index=0;
 Object.entries(loot).forEach(([mat,count])=>{for(let i=0;i<count;i++){
  const crystal=new THREE.Mesh(new THREE.OctahedronGeometry(.42,0),new THREE.MeshStandardMaterial({color:colors[mat],emissive:colors[mat],emissiveIntensity:.35,metalness:.45,roughness:.35}));
  crystal.position.set((index%3-1)*.8,.7+Math.floor(index/3)*.35,Math.floor(index/3)*.5);crystal.rotation.set(.3,index*.7,.2);drop.add(crystal);index++;
 }});
 drop.position.set(e.x,hg(e.x,e.z),e.z);sc.add(drop);ringFx(e.x,e.z,2.4,0xa7dcff);
 setTimeout(()=>sc.remove(drop),2600);
 msg('Materiais do chefe: '+Object.entries(loot).map(([mat,count])=>`+${count} ${MAT_NAMES[mat]}`).join(' · '));
}
function kill(e){DEAD.push({e,t:0});if(e.tele)sc.remove(e.tele);E=E.filter(x=>x!==e);sv.rn+=e.d.hp;dropBossLoot(e);if(P.lock===e){P.lock=null;let b=null,bd=22;E.forEach(x=>{const d=Math.hypot(x.x-P.x,x.z-P.z);if(d<bd){bd=d;b=x}});P.lock=b}ringFx(e.x,e.z,2,0xffffff)}
function hitP(dm,a,e){
 if(P.inv>0||P.s==='dead')return;
 if(P.s==='guard'&&P.t<.26&&a.p){e.stag=2.4;e.s='move';e.cd=.4;e.dt=0;fl(e,0xffffff);setTimeout(()=>fl(e,0),90);msg('APARADO! Contra-ataque!');ringFx(P.x,P.z,2.5,0xffffff);P.st=Math.min(P.mst,P.st+25);return}
 dm*=F.pro?1.8:1+(F.i||0)*.07;
 if(P.s==='guard'){dm*=.3;P.st-=20;if(P.st<=0){P.st=0;P.s='hurt';P.t=0;dm*=3}}
 else if(P.s!=='roll'){P.s='hurt';P.t=0}
 if(P.s==='hurt'){const dx=P.x-e.x,dz=P.z-e.z,l=Math.hypot(dx,dz)||1;P.vx+=dx/l*2.8;P.vz+=dz/l*2.8}
 P.hp-=dm;P.inv=.4;sk=.68;hs=.09;hfT=performance.now()+180;sparkFx(P.x,hg(P.x,P.z)+1.3,P.z,0xc02020,12);if(P.hp<=0)die()}
function die(){if(P.s==='dead')return;P.s='dead';P.hp=0;P.lock=null;setTimeout(()=>{if(F&&!F.done)F.res('dead')},1800)}
function upP(dt){
 P.t+=dt;P.inv-=dt;P.gc-=dt;P.bs-=dt;P.bufT-=dt;
 if(P.stReg>0)P.stReg-=dt;else P.st=Math.min(P.mst,P.st+34*dt);
 if(P.aw){P.fp=Math.max(0,P.fp-3*dt);P.hp-=.8*dt;if(P.fp<=0){P.aw=0;P.cg=6;restoreStageSky();msg('CONGESTÃO ESPIRITUAL!')}}else if(P.cg>0){P.cg-=dt;P.hp-=3*dt}else P.fp=Math.min(P.mfp,P.fp+1.5*dt);
 if(P.hp<=0){die();return}
 if(P.lock&&(P.lock.hp<=0||Math.hypot(P.lock.x-P.x,P.lock.z-P.z)>55))P.lock=null;
 const a=axis(),has=a.x||a.z,spd=P.aw?6.2:5.2,tgt=P.lock?Math.atan2(P.lock.x-P.x,P.lock.z-P.z):null;let mv=0;
 P.sprint=(K.ShiftLeft||K.ShiftRight||GP.run)&&has&&P.s==='idle'&&P.jy<=.1&&P.st>5?1:0;if(P.sprint){P.st=Math.max(0,P.st-14*dt);P.stReg=.35}
 if(P.s!=='roll')P.rig.rotation.x*=.8;
 switch(P.s){
 case'idle':case'guard':case'charge':{const g=P.s==='guard',c=P.s==='charge',k=g?.4:c?.45:1,sp=P.sprint?spd*1.45:spd;
  const tx=has?a.x*sp*k:0,tz=has?a.z*sp*k:0,ac=Math.min(1,dt*(has?16:11));P.vx+=(tx-P.vx)*ac;P.vz+=(tz-P.vz)*ac;P.x+=P.vx*dt;P.z+=P.vz*dt;mv=Math.hypot(P.vx,P.vz)>.4?1:0;
  const tf=tgt!==null?tgt:(has?Math.atan2(a.x,a.z):P.face);P.face+=angd(tf,P.face)*Math.min(1,dt*(g?4:c?6:12));
  if(g){P.arm.rotation.x+=(1.6-P.arm.rotation.x)*.3;if(P.t>.35&&!K.KeyF)P.s='idle'}
  else if(c){P.arm.rotation.x+=(-1.4-P.arm.rotation.x)*.25;P.rig.rotation.x=-.12*Math.min(1,P.t/.5);
   if(!K.KeyK||P.t>=1){const A=ATK.KeyK,q=Math.min(1,P.t/.9);P.s='idle';P.rig.rotation.x=0;startAtk({...A,m:A.m*(1+q*.9),c:A.c+Math.round(q*10),h:A.h*(1-q*.35)});if(q>.5&&P.s==='atk')msg('GOLPE CARREGADO')}}
  else P.arm.rotation.x+=(2.15-P.arm.rotation.x)*.2;break}
 case'atk':{const A=P.A,w0=A.h*.6;P.arm.rotation.x=P.t<w0?.9-1.9*(P.t/w0):P.t<A.h+.1?-1+3.2*Math.min(1,(P.t-w0)/(A.h+.1-w0)):2.2-1.3*Math.min(1,(P.t-A.h-.1)/(A.d-A.h-.1));
  if(P.t<A.h){P.x+=Math.sin(P.face)*1.5*dt;P.z+=Math.cos(P.face)*1.5*dt}
  if(!P.hd&&P.t>=A.h){P.hd=1;slashFx(A);doHit(A)}if(P.t>=A.d){P.s='idle';if(P.buf&&P.bufT>0){const b=P.buf;P.buf=null;act(b)}}break}
 case'roll':{const k=P.t/.55,v=9*(1-k*.6);P.x+=Math.sin(P.ra)*v*dt;P.z+=Math.cos(P.ra)*v*dt;P.rig.rotation.x=-6.28*k;if(P.t>=.55){P.s='idle';P.rig.rotation.x=0}break}
 case'hurt':P.rig.rotation.x+=(-.42-P.rig.rotation.x)*Math.min(1,dt*18);P.arm.rotation.x+=(1.2-P.arm.rotation.x)*Math.min(1,dt*14);P.x+=P.vx*dt;P.z+=P.vz*dt;if(P.t>.35){P.s='idle';P.rig.rotation.x=0}break;
 case'flask':if(!P.fd&&P.t>.5){P.fd=1;if(P.fk==='h')P.hp=Math.min(P.mhp,P.hp+P.mhp*.55);else P.fp=Math.min(P.mfp,P.fp+55);ringFx(P.x,P.z,2,P.fk==='h'?0xff6a5a:0x6aa8ff)}if(P.t>.9)P.s='idle';break;
 case'sh':if(tgt!==null&&P.t<.4)P.face+=angd(tgt,P.face)*.3;P.arm.rotation.x=P.t<.4?.9-2*(P.t/.4):-1.1+3.3*Math.min(1,(P.t-.4)/.15);
  if(!P.hd&&P.t>=.4){P.hd=1;ringFx(P.x,P.z,3,0x9a6bff);wave();sk=.2}
  if(P.t>=P.dur)P.s='idle';break}
 if(P.s!=='idle'&&P.s!=='guard'&&P.s!=='charge'){const dc=Math.exp(-dt*10);P.vx*=dc;P.vz*=dc}
 if(P.jy>0||P.vy>0){P.vy-=26*dt;P.jy+=P.vy*dt;P.air+=dt;if(P.jy<=0){P.jy=0;P.vy=0;if(P.air>.45)sk=.15;P.air=0}}
 E.forEach(e=>{const dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz),m=e.d.s*.9+.5;if(d<m&&d>.01){P.x=e.x+dx/d*m;P.z=e.z+dz/d*m}});
 const r=Math.hypot(P.x,P.z);if(r>75){P.x*=75/r;P.z*=75/r}
 swordPose(P,P.s,P.t,dt,P.A);wk(P,mv?Math.hypot(P.vx,P.vz):0,dt);if(P.s==='idle'&&mv)P.rig.rotation.z=Math.sin(T*10)*.06;else P.rig.rotation.z*=.8;
 P.g.position.set(P.x,hg(P.x,P.z)+P.jy,P.z);P.g.rotation.y=P.face;
 aura.intensity=P.aw?2.2:0;P.aur.visible=!!P.aw;P.aur.scale.setScalar(1+Math.sin(T*6)*.08);if(P.bl)P.bl.material.emissive.setHex(P.aw?0x21143a:0x000000)}
function pick(e,dist){const A=e.p2&&e.d.at2?e.d.at.concat(e.d.at2):e.d.at,dsh=A.find(x=>x.k==='dash');let a;
 if(dsh&&dist>7)a=dsh;else{const B=A.filter(x=>(x.k!=='dash'||dist>4)&&(x.k!=='proj'||dist>5));a=B[Math.random()*B.length|0]}
 e.a=a;e.s='wind';e.t=0;e.hit=0;fl(e,0x441100);
 if(a.k==='aoe'||a.k==='spin'){e.tc=a.k==='spin'?[e.x,e.z]:[e.x+Math.sin(e.face)*5,e.z+Math.cos(e.face)*5];const m=new THREE.Mesh(new THREE.CircleGeometry(a.rad,32),new THREE.MeshBasicMaterial({color:0xff2020,transparent:true,opacity:.3,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(e.tc[0],hg(e.tc[0],e.tc[1])+.2,e.tc[1]);sc.add(m);e.tele=m}}
function upE(e,dt){
 const d=e.d,dx=P.x-e.x,dz=P.z-e.z,dist=Math.hypot(dx,dz),ang=Math.atan2(dx,dz);
 if(e.acc>0&&(e.accT-=dt)<0)e.acc=0;
 if(e.pt>0)e.pt-=dt;else if(e.poise<(d.poise||(d.boss?70:25)))e.poise+=dt*8;
 if(d.boss&&d.at2&&!e.p2&&e.hp<d.hp*.5&&e.s!=='act'){e.p2=1;e.stag=0;ringFx(e.x,e.z,7,0xff3322);ringFx(e.x,e.z,4,0xffaa44);msg('— '+d.n.split(',')[0]+' SE ENFURECE —');sk=.5;hs=.15;e.cd=.5;e.s='move';if(e.tele){sc.remove(e.tele);e.tele=null}fl(e,0x2a0a04)}
 const spd=d.sp*(e.p2?1.3:1);
 if(e.stag>0){e.stag-=dt;e.rig.rotation.x+=(.6-e.rig.rotation.x)*.2;return}
 if(e.react>0){e.react=Math.max(0,e.react-dt);const k=e.react/.24;e.rig.rotation.x+=(.38*k-e.rig.rotation.x)*Math.min(1,dt*18);e.rig.rotation.z+=(e.recoil*.2*k-e.rig.rotation.z)*Math.min(1,dt*18)}
 else{e.rig.rotation.x*=.85;e.rig.rotation.z*=.85}
 const turn=r=>{e.face+=angd(ang,e.face)*Math.min(1,dt*r)};
 if(e.s==='hit'){e.t+=dt;e.arm.rotation.x+=(1.45-e.arm.rotation.x)*Math.min(1,dt*16);if(e.t>=e.stun){e.s='move';e.t=0;e.cd=.35;e.arm.rotation.x=.9}}
 else if(e.s==='move'){turn(6);e.cd-=dt;if(dist>d.r*.8){e.x+=Math.sin(e.face)*spd*dt;e.z+=Math.cos(e.face)*spd*dt}
  if(e.cd<=0&&(dist<d.r+1.2||(d.at.some(x=>x.k==='dash')&&dist>7&&dist<24)))pick(e,dist);
  e.arm.rotation.x+=(.9-e.arm.rotation.x)*.2}
 else if(e.s==='wind'){turn(e.a.k==='aoe'?.6:1.8);e.t+=dt;e.arm.rotation.x+=(-1.2-e.arm.rotation.x)*.25;
  if(e.t>=e.a.w){e.s='act';e.t=0;fl(e,0);const a=e.a;
   if(a.k==='cone'&&dist<a.r+.6&&Math.abs(angd(ang,e.face))<1.2)hitP(a.dm,a,e);
   if(a.k==='proj')shootE(e,a);
   if(a.k==='aoe'||a.k==='spin'){ringFx(e.tc[0],e.tc[1],a.rad,0xff5533);sc.remove(e.tele);e.tele=null;sk=.4;if(Math.hypot(P.x-e.tc[0],P.z-e.tc[1])<a.rad)hitP(a.dm,a,e)}}}
 else if(e.s==='act'){e.t+=dt;const dash=e.a.k==='dash';
  if(dash&&e.t<.5){e.x+=Math.sin(e.face)*14*dt;e.z+=Math.cos(e.face)*14*dt;if(!e.hit&&dist<1.8+d.s*.5){e.hit=1;hitP(e.a.dm,e.a,e)}}
  e.arm.rotation.x+=(2.2-e.arm.rotation.x)*.4;if(e.t>=(dash?.5:.25)){e.s='rec';e.t=0}}
 else if(e.s==='rec'){e.t+=dt;if(e.t>=e.a.rc){e.s='move';e.cd=d.boss?.4+Math.random()*.9:1.1+Math.random()*1.2}}
 wk(e,(e.s==='move'&&dist>d.r*.8)?spd:0,dt);e.g.position.set(e.x,hg(e.x,e.z),e.z);e.g.rotation.y=e.face}
function spawnR(t){const an=Math.random()*6.28;spawn(t,Math.cos(an)*22,Math.sin(an)*22)}
function update(dt){
 T+=dt;F.tt+=dt;
 if(P.s==='dead'){P.rig.rotation.x+=(-1.5-P.rig.rotation.x)*.1;return}
 cy-=GP.cx*2.6*dt;cp=cl(cp+GP.cy*1.5*dt,-.08,.36);if(K.ArrowLeft)cy+=2*dt;if(K.ArrowRight)cy-=2*dt;if(K.ArrowUp)cp=cl(cp-1.2*dt,-.08,.36);if(K.ArrowDown)cp=cl(cp+1.2*dt,-.08,.36);
 upP(dt);E.slice().forEach(e=>upE(e,dt));
 for(let i=SP.length;i--;){const s=SP[i];s.t-=dt;s.vy-=14*dt;s.m.position.x+=s.vx*dt;s.m.position.y+=s.vy*dt;s.m.position.z+=s.vz*dt;s.m.material.opacity=Math.min(1,s.t*3);if(s.t<=0){sc.remove(s.m);s.m.material.dispose();SP.splice(i,1)}}
 for(let i=DEAD.length;i--;){const o=DEAD[i];o.t+=dt;const k=Math.min(1,o.t/.6);o.e.rig.rotation.x=-1.45*k;o.e.g.position.y=hg(o.e.x,o.e.z)-Math.max(0,o.t-1.2)*.9;if(o.t>2.2){sc.remove(o.e.g);DEAD.splice(i,1)}}
 for(let i=RF.length;i--;){const r=RF[i];r.t-=dt;r.m.material.opacity=Math.max(0,r.t*1.6);r.m.scale.setScalar(1+(.5-r.t)*.6);if(r.t<=0){sc.remove(r.m);if(r.m.geometry.dispose)r.m.geometry.dispose();r.m.material.dispose();RF.splice(i,1)}}
 for(let i=PJ.length;i--;){const p=PJ[i];p.t-=dt;p.m.position.x+=p.dx*22*dt;p.m.position.z+=p.dz*22*dt;p.m.position.y=hg(p.m.position.x,p.m.position.z)+1.8;p.m.scale.setScalar(1+(.75-p.t)*.8);p.m.material.opacity=Math.min(.9,p.t*2);
  E.slice().forEach(e=>{if(!p.hit.has(e)&&Math.hypot(e.x-p.m.position.x,e.z-p.m.position.z)<2.3*p.m.scale.x+e.d.s*.7){p.hit.add(e);hitE(e,p.d,true)}});
  if(p.t<=0){sc.remove(p.m);PJ.splice(i,1)}}
 for(let i=EP.length;i--;){const p=EP[i];p.t-=dt;p.m.position.x+=p.dx*p.sp*dt;p.m.position.z+=p.dz*p.sp*dt;p.m.position.y=hg(p.m.position.x,p.m.position.z)+1.2;const h=Math.hypot(P.x-p.m.position.x,P.z-p.m.position.z)<1.1&&P.jy<1.2;if(h)hitP(p.dm,{p:0},p.e);if(h||p.t<=0){sc.remove(p.m);EP.splice(i,1)}}
 if(F.pro){if(F.tt>F.sp){F.sp=F.tt+3.5;if(E.length<8)spawnR('soldier')}if(F.tt>40)P.hp-=4*dt;if(F.tt>70)die();return}
 const q=E.find(e=>e.d.boss);if(q&&!P.aw&&!F.hint&&q.hp<q.d.hp*.65){F.hint=1;msg('[E] DESPERTAR BRADAMANTE')}
 if(!F.rush&&!F.tower&&!F.busy&&!E.length&&!F.done){const c=F.c;
  if(F.wi<c.w.length){c.w[F.wi++].forEach((t,k,a)=>{const an=k/a.length*6.28;spawn(t,Math.cos(an)*14,Math.sin(an)*14+4)})}
  else if(!F.bs){F.bs=1;F.busy=1;say(c.bi).then(()=>{spawn(c.boss,0,18);F.bs=2;F.busy=0})}
  else if(F.bs===2){F.done=1;F.busy=1;P.hp=Math.max(P.hp,1);ban('INIMIGO ABATIDO','win',3200).then(()=>F.res('win'))}}}
function upCam(dt){
 const L=P.lock&&P.lock.hp>0&&P.s!=='dead'?P.lock:null;
 const bigE=L||(typeof E!=='undefined'&&E.find(e=>e.d.boss&&e.hp>0&&e.d.s>1.8))||null;
 const big=bigE?Math.max(0,bigE.d.s-1.8):0;
 const tfv=(P.sprint?68:60)+Math.min(10,big*5);if(Math.abs(cam.fov-tfv)>.05){cam.fov+=(tfv-cam.fov)*Math.min(1,dt*6);cam.updateProjectionMatrix()}
 if(L){const dd=Math.hypot(L.x-P.x,L.z-P.z);cy+=angd(Math.atan2(L.x-P.x,L.z-P.z),cy)*Math.min(1,dt*5);cp+=(cl(.14+dd*.0015+big*.04,.14,.24+big*.08)-cp)*Math.min(1,dt*2)}
 const dd=L?Math.hypot(L.x-P.x,L.z-P.z):0,focus={x:P.x,y:hg(P.x,P.z)+1.8+P.jy*.6,z:P.z},fw=.28+Math.min(.22,big*.14);
 if(L){focus.x+=(L.x-P.x)*fw;focus.y+=(hg(L.x,L.z)+1.1*L.d.s-focus.y)*fw;focus.z+=(L.z-P.z)*fw}
 const kf=CF.snap?1:1-Math.exp(-dt*14);CF.x+=(focus.x-CF.x)*kf;CF.z+=(focus.z-CF.z)*kf;CF.y+=(focus.y-CF.y)*kf;CF.snap=0;
 const baseD=camDist+big*5.2,d=L?cl(baseD+dd*.08,baseD,baseD+4):baseD,h=Math.sin(cp)*Math.min(d,14+big*4.5)+1.6+big*1.1,hd=Math.cos(cp)*d,rx=Math.cos(cy)*.65,rz=-Math.sin(cy)*.65;
 const fx=CF.x+rx,fy=CF.y+.4,fz=CF.z+rz,tx=CF.x-Math.sin(cy)*hd+rx,ty=CF.y+h,tz=CF.z-Math.cos(cy)*hd+rz;
 let best=1;for(let i=1;i<=12;i++){const t=i/12;if(fy+(ty-fy)*t<hg(fx+(tx-fx)*t,fz+(tz-fz)*t)+.7){best=Math.max(.2,(i-1)/12);break}}
 if(best<CF.k)CF.k=best;else CF.k+=(best-CF.k)*Math.min(1,dt*2.5);
 sk*=.88;const s=sk*(Math.random()-.5);
 cam.position.set(fx+(tx-fx)*CF.k+s,fy+(ty-fy)*CF.k+s,fz+(tz-fz)*CF.k+s);
 const mg=hg(cam.position.x,cam.position.z)+.8;if(cam.position.y<mg)cam.position.y=mg;
 const lx=CF.x+rx*.6+Math.sin(cy)*2,lz=CF.z+rz*.6+Math.cos(cy)*2;
 cam.lookAt(lx,CF.y+.4-Math.sin(cp),lz)}
function hud(){
 const w=(id,v,m)=>$(id).style.width=cl(v/m*100,0,100)+'%';const nw=performance.now(),low=P.hp<P.mhp*.3&&P.s!=='dead';$('#hf').style.opacity=nw<hfT?1:low?.3+.2*Math.sin(nw/200):0;
 $('#bhp').style.width=Math.min(10+P.mhp*.05,24)+'cqw';$('#bfp').style.width=Math.min(8+P.mfp*.05,18)+'cqw';$('#bst').style.width=Math.min(8+P.mst*.05,20)+'cqw';
 w('#hp',P.hp,P.mhp);w('#fp',P.fp,P.mfp);w('#st',P.st,P.mst);$('#fh').textContent=P.fh;$('#ff').textContent=P.ff;$('#rv').textContent=sv.rn;
 const aimButton=$('#tc [data-c="KeyQ"]');if(aimButton){const locked=!!P.lock;aimButton.classList.toggle('active',locked);aimButton.setAttribute('aria-pressed',String(locked))}
 const b=E.find(e=>e.d.boss),bo=$('#boss');
 if(b){bo.style.display='block';$('#bn').textContent=b.d.n;w('#bh',b.hp,b.d.hp);w('#bp',b.poise,b.d.poise||70);$('#ba').textContent=b.acc>0?Math.round(b.acc):''}else bo.style.display='none';
 const lk=$('#lk');if(P.lock){const v=P.lock.g.position.clone();v.y+=1.6*P.lock.d.s;v.project(cam);if(v.z<1){lk.style.display='block';lk.style.left=(v.x*.5+.5)*100+'%';lk.style.top=(-v.y*.5+.5)*100+'%'}else lk.style.display='none'}else lk.style.display='none'}
 
/* ===== LOOP E INPUT ===== */
let last=performance.now();
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;pollGP();
 if(S==='play'){hs-=dt;if(!DL&&!F.busy)update(hs>0?dt*.06:dt);upCam(dt);hud();sun.position.set(P.x+40,34,P.z+22);sun.target.position.set(P.x,0,P.z)}
 else{cy+=dt*.15;P.g.position.set(P.x,hg(P.x,P.z),P.z);P.g.rotation.y=P.face;cam.position.set(P.x-Math.sin(cy)*7,hg(P.x,P.z)+2.6,P.z-Math.cos(cy)*7);cam.lookAt(P.x,hg(P.x,P.z)+1.4,P.z);sun.position.set(P.x+40,34,P.z+22);sun.target.position.set(P.x,0,P.z)}
 clothUp(P,Math.hypot(P.vx,P.vz));E.forEach(e=>clothUp(e,e.s==='move'?e.d.sp:0));DEAD.forEach(o=>clothUp(o.e,0));skyM.position.copy(cam.position);skyU.top.value.copy(sc.fog.color).multiplyScalar(.4);ashUp(dt);flames();R.render(sc,cam)}
let errN=0;
function loop(now){requestAnimationFrame(loop);try{frame(now)}catch(err){last=performance.now();if(errN++<5)console.error(err);let b=document.getElementById('err');if(!b){b=document.createElement('div');b.id='err';b.style.cssText='position:absolute;left:1%;top:1%;z-index:20;background:#000c;color:#f88;padding:.4em .8em;font:12px monospace;max-width:70%;pointer-events:none';document.getElementById('w').appendChild(b)}b.textContent='Erro: '+(err&&err.message||err)}}
const GP={x:0,y:0,cx:0,cy:0,run:0,prev:[]};
const GPM={0:'Space',1:'KeyV',2:'KeyJ',3:'KeyK',4:'KeyF',6:'KeyR',7:'KeyL',12:'KeyT',13:'KeyG',14:'KeyE'};
let gpOK=1;
function pollGP(){if(!gpOK)return;try{pollGP2()}catch(e){gpOK=0;GP.x=GP.y=GP.cx=GP.cy=0;GP.run=0}}
function pollGP2(){const gps=navigator.getGamepads?navigator.getGamepads():[];let g=null;for(const x of gps)if(x&&x.connected){g=x;break}
 if(!g){GP.x=GP.y=GP.cx=GP.cy=0;GP.run=0;return}
 const dz=v=>Math.abs(v)<.18?0:v;GP.x=dz(g.axes[0]||0);GP.y=-dz(g.axes[1]||0);GP.cx=dz(g.axes[2]||0);GP.cy=dz(g.axes[3]||0);
 g.buttons.forEach((b,i)=>{const p=!!b.pressed,was=!!GP.prev[i];GP.prev[i]=p;if(p===was)return;
  if(i===10){GP.run=p?1:0;return}
  if(DL){if(p&&i<4)nextL();return}
  if(i===11){if(p&&S==='play')act('KeyQ');return}
  if(i===5){if(p&&S==='play')act('Tab');return}
  const c=GPM[i];if(!c)return;K[c]=p?1:0;if(p&&S==='play')act(c)})}
const JS={on:0,x:0,y:0,id:null,ox:0,oy:0};let pd=null,cid=null;
function press(c){if(DL){if(c==='Enter'||c==='Space'||c==='KeyE')nextL();return}if(S==='play')act(c)}
addEventListener('keydown',e=>{K[e.code]=1;if(S==='play'&&['Space','Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(!e.repeat)press(e.code)});
addEventListener('keyup',e=>K[e.code]=0);
cv.addEventListener('pointerdown',e=>{if(S!=='play'||DL)return;
 if(e.pointerType==='mouse'){if(e.button===2){K.KeyK=1;cv.setPointerCapture(e.pointerId);act('KeyK');return}pd={x:e.clientX,y:e.clientY,m:0,id:e.pointerId}}
 else{const r=cv.getBoundingClientRect();if(e.clientX-r.left<r.width/2&&JS.id===null){JS.id=e.pointerId;JS.ox=e.clientX;JS.oy=e.clientY;JS.on=1;JS.x=JS.y=0}else if(cid===null){cid=e.pointerId;pd={x:e.clientX,y:e.clientY,m:0,id:e.pointerId}}}
 cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{
 if(JS.id===e.pointerId){const dx=e.clientX-JS.ox,dy=e.clientY-JS.oy,l=Math.hypot(dx,dy)||1,k=Math.min(1,l/50);JS.x=dx/l*k;JS.y=-dy/l*k;return}
 if(pd&&pd.id===e.pointerId){const dx=e.clientX-pd.x,dy=e.clientY-pd.y;pd.m+=Math.abs(dx)+Math.abs(dy);pd.x=e.clientX;pd.y=e.clientY;cy-=dx*.006;cp=cl(cp+dy*.004,-.08,.36)}});
cv.addEventListener('wheel',e=>{e.preventDefault();camDist=cl(camDist+Math.sign(e.deltaY)*.8,7.5,18)},{passive:false});
const pu=e=>{if(e.pointerType==='mouse'&&e.button===2)K.KeyK=0;if(JS.id===e.pointerId){JS.id=null;JS.on=0}if(pd&&pd.id===e.pointerId){if(pd.m<6&&e.pointerType==='mouse')act('KeyJ');pd=null;if(cid===e.pointerId)cid=null}};
cv.addEventListener('pointerup',pu);cv.addEventListener('pointercancel',pu);cv.addEventListener('contextmenu',e=>e.preventDefault());
document.querySelectorAll('#tc button').forEach(b=>{const c=b.dataset.c;b.addEventListener('pointerdown',e=>{e.preventDefault();K[c]=1;press(c)});['pointerup','pointerleave','pointercancel'].forEach(t=>b.addEventListener(t,()=>K[c]=0))});
rs();title();requestAnimationFrame(loop);
 
