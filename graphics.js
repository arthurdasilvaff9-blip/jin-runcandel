/* ===== graphics.js — carregue DEPOIS do extras.js =====
   Pipeline gráfico: pós-processamento HDR (bloom, AO em espaço de tela, DOF, god rays,
   AA, nitidez, color grading cinematográfico), reflexos por IBL, texturas procedurais,
   grama animada pelo vento, detalhes de terreno, montanhas, chuva/vento, luzes dinâmicas,
   sol com glow e qualidade adaptativa (F2 alterna Baixa/Média/Alta). */
(function(){
 if(typeof R==='undefined'||typeof THREE==='undefined'||typeof sc==='undefined')return;
 const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
 const dpr=devicePixelRatio||1;
 const QS={
  low:{n:'Baixa',pr:1,post:0,shadow:1024,rain:0,details:0,dof:0,ao:0},
  med:{n:'Média',pr:Math.min(dpr,1.25),post:1,shadow:2048,rain:.5,details:1,dof:0,ao:0},
  high:{n:'Alta',pr:Math.min(dpr,1.6),post:1,shadow:2048,rain:1,details:1,dof:1,ao:1}
 };
 let Q=ls.get('jq');if(!QS[Q])Q='high';
 const origRender=R.render.bind(R);
 const gl=R.getContext();
 const isGL2=!!R.capabilities.isWebGL2;
 const hasHalf=isGL2&&(R.extensions.has('EXT_color_buffer_float')||R.extensions.has('EXT_color_buffer_half_float'));
 const maxAniso=R.capabilities.getMaxAnisotropy?R.capabilities.getMaxAnisotropy():1;

 /* ---------- TEXTURAS PROCEDURAIS ---------- */
 function makeFbmCanvas(size,seedBase,tintFn){
  const cv=document.createElement('canvas');cv.width=cv.height=size;
  const ctx=cv.getContext('2d'),img=ctx.createImageData(size,size);
  let s=seedBase;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  const oct=[],freqs=[4,8,16,32,64];
  freqs.forEach(f=>{const g=new Float32Array(f*f);for(let i=0;i<g.length;i++)g[i]=rnd();oct.push({f,g})});
  const sm=t=>t*t*(3-2*t);
  const sample=(o,x,y)=>{const fx=x*o.f,fy=y*o.f,ix=Math.floor(fx),iy=Math.floor(fy),tx=sm(fx-ix),ty=sm(fy-iy),f=o.f,g=o.g;
   const a=g[(iy%f)*f+(ix%f)],b=g[(iy%f)*f+((ix+1)%f)],c=g[((iy+1)%f)*f+(ix%f)],d=g[((iy+1)%f)*f+((ix+1)%f)];
   return a+(b-a)*tx+(c-a)*ty+(a-b-c+d)*tx*ty};
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const u=x/size,v=y/size;let n=0,amp=.5,tot=0;
   oct.forEach(o=>{n+=sample(o,u,v)*amp;tot+=amp;amp*=.55});n/=tot;
   if(rnd()<.015)n*=.72;
   const t=tintFn(n),i=(y*size+x)*4;img.data[i]=t[0];img.data[i+1]=t[1];img.data[i+2]=t[2];img.data[i+3]=255;
  }
  ctx.putImageData(img,0,0);return cv;
 }
 function prepTex(cv,rep){
  const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=maxAniso;return t;
 }
 try{
  if(typeof terrainMaterial!=='undefined'&&terrainMaterial){
   const cv=makeFbmCanvas(512,1234,n=>{const t=.55+n*.5;return[t*255,t*250,t*236]});
   terrainMaterial.map=prepTex(cv,90);
   terrainMaterial.bumpMap=prepTex(cv,90);terrainMaterial.bumpScale=1.6;
   terrainMaterial.needsUpdate=true;
  }
 }catch(e){console.warn('terrain tex',e)}

 /* ---------- AMBIENTE (IBL) PARA REFLEXOS ---------- */
 try{
  const envScene=new THREE.Scene(),geo=new THREE.SphereGeometry(50,32,16),pos=geo.attributes.position,col=[];
  const top=new THREE.Color(0x6f9bd6),hor=new THREE.Color(0xd8cfb8),bot=new THREE.Color(0x3a382f),c=new THREE.Color();
  for(let i=0;i<pos.count;i++){const y=pos.getY(i)/50;if(y>0)c.copy(hor).lerp(top,Math.pow(y,.6));else c.copy(hor).lerp(bot,Math.min(1,-y*1.8));col.push(c.r,c.g,c.b)}
  geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  envScene.add(new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
  const sunM=new THREE.Mesh(new THREE.SphereGeometry(4,12,8),new THREE.MeshBasicMaterial());sunM.material.color.setRGB(6,5.2,4);sunM.position.set(28,24,15);envScene.add(sunM);
  const pm=new THREE.PMREMGenerator(R);sc.environment=pm.fromScene(envScene,.03).texture;pm.dispose();
 }catch(e){console.warn('env',e)}

 /* ---------- MATERIAIS, SOMBRAS E REFLEXOS EM TUDO QUE ENTRA NA CENA ---------- */
 function tune(o){
  o.traverse(m=>{
   if(!m.isMesh||!m.material)return;
   const mats=Array.isArray(m.material)?m.material:[m.material];let std=false;
   mats.forEach(mt=>{if(mt.isMeshStandardMaterial){std=true;mt.envMapIntensity=mt.metalness>.25?1.1:.3;mt.needsUpdate=true}});
   if(std&&m.geometry){
    if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere();
    if(m.geometry.boundingSphere&&m.geometry.boundingSphere.radius<15)m.castShadow=true;
    m.receiveShadow=true;
   }
  });
 }
 const _add=THREE.Object3D.prototype.add.bind(sc);
 sc.add=function(o){if(arguments.length>1){for(let i=0;i<arguments.length;i++)sc.add(arguments[i]);return sc}if(o)tune(o);return _add(o)};
 tune(sc);

 /* ---------- SOMBRAS ---------- */
 sun.shadow.bias=-.0005;sun.shadow.normalBias=.04;
 function setShadowRes(n){sun.shadow.mapSize.set(n,n);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}

 /* ---------- PARTÍCULAS REDONDAS E SUAVES (cinza/brasas/esporos) ---------- */
 function softSprite(inner){
  const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(inner||.35,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');
  x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);
 }
 try{if(ashM&&ashM.material){ashM.material.map=softSprite(.3);ashM.material.alphaTest=.01;ashM.material.needsUpdate=true}}catch(e){}

 /* ---------- GRAMA COM VENTO E VARIAÇÃO DE COR ---------- */
 const windU={uTime:{value:0}};
 try{
  if(typeof grassTufts!=='undefined'&&grassTufts){
   const cnt=grassTufts.count,cc=new THREE.Color();
   for(let i=0;i<cnt;i++){cc.setHSL(.2+Math.random()*.07,.38+Math.random()*.25,.55+Math.random()*.4);grassTufts.setColorAt(i,cc)}
   if(grassTufts.instanceColor)grassTufts.instanceColor.needsUpdate=true;
   grassTufts.material.onBeforeCompile=sh=>{
    sh.uniforms.uTime=windU.uTime;
    sh.vertexShader='uniform float uTime;\n'+sh.vertexShader.replace('#include <begin_vertex>',
     'vec3 transformed=vec3(position);float hh=max(0.,position.y+.4);vec4 ip=instanceMatrix[3];'+
     'transformed.x+=sin(uTime*1.7+ip.x*.45+ip.z*.3)*.2*hh;transformed.z+=cos(uTime*1.35+ip.z*.4+ip.x*.2)*.14*hh;');
   };
   grassTufts.material.needsUpdate=true;
  }
 }catch(e){console.warn('grass',e)}

 /* ---------- DETALHES DO MUNDO: PEDRAS, FLORES, MONTANHAS ---------- */
 let flowers=null,pebbles=null,mountains=null;
 function buildDetails(){
  if(flowers||!QS[Q].details)return;
  const o=new THREE.Object3D(),cc=new THREE.Color();
  pebbles=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.2,0),new THREE.MeshStandardMaterial({color:0x8a867c,roughness:.95}),700);
  for(let i=0;i<700;i++){const a=Math.random()*6.28,r=Math.sqrt(Math.random())*75,x=Math.cos(a)*r,z=Math.sin(a)*r,s=.5+Math.random()*1.3;
   o.position.set(x,hg(x,z)+.05,z);o.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3);o.scale.set(s,s*.6,s);o.updateMatrix();pebbles.setMatrixAt(i,o.matrix);
   cc.setHSL(.09,.08,.3+Math.random()*.3);pebbles.setColorAt(i,cc)}
  pebbles.frustumCulled=false;sc.add(pebbles);
  const pal=[0xf2e6a0,0xe8e8f4,0xd68ab8,0xe6a040,0xb7a0ff];
  flowers=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.075,0),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.7}),900);
  for(let i=0;i<900;i++){const a=Math.random()*6.28,r=Math.sqrt(Math.random())*70,x=Math.cos(a)*r,z=Math.sin(a)*r;
   o.position.set(x,hg(x,z)+.42+Math.random()*.1,z);o.rotation.set(0,0,0);o.scale.setScalar(.8+Math.random()*.8);o.updateMatrix();flowers.setMatrixAt(i,o.matrix);
   cc.setHex(pal[Math.random()*pal.length|0]);flowers.setColorAt(i,cc)}
  flowers.frustumCulled=false;sc.add(flowers);
  mountains=new THREE.Group();
  const mm=new THREE.MeshStandardMaterial({color:0x4d5560,roughness:1,flatShading:true});
  for(let i=0;i<26;i++){const a=i/26*6.283+Math.random()*.2,r=125+Math.random()*40,h=40+Math.random()*60,w=22+Math.random()*26;
   const m=new THREE.Mesh(new THREE.ConeGeometry(w,h,6+(i%3)),mm);m.position.set(Math.cos(a)*r,h/2-6,Math.sin(a)*r);m.rotation.y=Math.random()*3;m.castShadow=false;m.receiveShadow=false;mountains.add(m)}
  _add(mountains);
 }
 if(QS[Q].details)buildDetails();

 /* ---------- LUZES DINÂMICAS: BRASEIROS E FLASH DE COMBATE ---------- */
 const braziers=[];
 try{
  if(Q!=='low'&&typeof FLM!=='undefined'){
   FLM.forEach((f,i)=>{if(i%2===0&&braziers.length<4){const l=new THREE.PointLight(0xff8a3a,1.1,14,2);l.position.set(f.position.x,f.position.y+.8,f.position.z);sc.add(l);braziers.push(l)}});
  }
 }catch(e){}
 const flash=new THREE.PointLight(0xffffff,0,18,2);sc.add(flash);let flashT=0;
 /* ---------- TRATAMENTO VISUAL DOS CHEFES ---------- */
 const bossLight=new THREE.PointLight(0xffffff,0,26,2);sc.add(bossLight);
 const BOSSFX={
  dragao:{col:0xff6a1a,met:.15,rough:.5,aura:.45,h:3.2},
  imperador:{col:0x9a4cff,met:.55,rough:.35,aura:.4,h:2.2},
  rootwarden:{col:0x8affc0,met:.1,rough:.6,aura:.35,h:2.4},
  noctrix:{col:0xff7a30,met:.5,rough:.4,aura:.25,h:3.5},
  kajin:{col:0xffe08a,met:.6,rough:.35,aura:.18,h:1.8},
  dante:{col:0xff5a20,met:.5,rough:.4,aura:.3,h:1.8},
  quazito:{col:0xbfd8ff,met:.1,rough:.7,aura:.3,h:2.4},
  bouvard:{col:0x44e0ff,met:.6,rough:.35,aura:.35,h:2.2},
  rainhaenxame:{col:0x55ff77,met:.2,rough:.5,aura:.35,h:2.0},
  sombra:{col:0x9a3cff,met:.5,rough:.35,aura:.35,h:1.9}
 };
 let auraTex=null,bossBump=null;
 function upgradeBoss(e){
  const f=BOSSFX[e.d.k]||BOSSFX[e.d.k==='cavalo'?'noctrix':''];if(!f)return;
  if(!bossBump){try{bossBump=prepTex(makeFbmCanvas(256,777,n=>{const v=Math.round((.45+n*.55)*255);return[v,v,v]}),4)}catch(err){}}
  e.g.traverse(m=>{
   if(m.isMesh&&m.material&&m.material.isMeshStandardMaterial&&!m.material.userData.keep){
    m.material.metalness=Math.max(m.material.metalness,f.met);m.material.roughness=Math.min(m.material.roughness,f.rough+.15);m.material.envMapIntensity=1.25;
    if(bossBump&&!m.material.bumpMap){m.material.bumpMap=bossBump;m.material.bumpScale=.045}
    m.material.needsUpdate=true;
   }
  });
  if(!auraTex)auraTex=softSprite(.2);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:auraTex,color:f.col,transparent:true,opacity:f.aura,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));
  sp.position.set(0,f.h*.55,0);sp.scale.setScalar(f.h*2.4);e.g.add(sp);e.auraSp=sp;
 }
 const _spawnG=spawn;
 spawn=function(t,x,z){_spawnG(t,x,z);const e=E[E.length-1];if(e&&e.d.boss&&!e.auraSp)try{upgradeBoss(e)}catch(err){console.warn(err)}};
 const _spark=sparkFx;
 sparkFx=function(x,y,z,c,n){_spark(x,y,z,c,n);if(Q==='low')return;flash.color.setHex(c);flash.position.set(x,y+.3,z);flash.intensity=Math.min(2.6,.8+n*.12);flashT=.14};

 /* ---------- SOL COM GLOW + GOD RAYS (fonte) ---------- */
 const sunDir=new THREE.Vector3(40,34,22).normalize();
 const sunSprite=new THREE.Sprite(new THREE.SpriteMaterial({map:softSprite(.12),color:0xffe9b0,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,opacity:.8}));
 sunSprite.scale.setScalar(80);sunSprite.renderOrder=-.5;sunSprite.frustumCulled=false;_add(sunSprite);

 /* ---------- CHUVA E VENTO ---------- */
 const RAIN={forest:{n:900,sp:26,sk:-4,col:0xaec4d8,op:.34,len:.05},abyss:{n:1400,sp:34,sk:-9,col:0xb59cff,op:.4,len:.05},wind:{n:500,sp:3,sk:-26,col:0xd8c9a0,op:.28,len:.08}};
 const RMAX=1500,rg=new THREE.BufferGeometry(),rp=new Float32Array(RMAX*6),rs0=new Float32Array(RMAX*3);
 for(let i=0;i<RMAX;i++){rs0[i*3]=(Math.random()-.5)*44;rs0[i*3+1]=Math.random()*22;rs0[i*3+2]=(Math.random()-.5)*44}
 rg.setAttribute('position',new THREE.BufferAttribute(rp,3));
 const rain=new THREE.LineSegments(rg,new THREE.LineBasicMaterial({color:0xaec4d8,transparent:true,opacity:.34,depthWrite:false}));
 rain.frustumCulled=false;rain.visible=false;_add(rain);

 /* ---------- PÓS-PROCESSAMENTO ---------- */
 const post={on:!!QS[Q].post,rt:null,bright:null,A:null,B:null,w:0,h:0,verified:false,half:hasHalf};
 const qCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qScene=new THREE.Scene();
 const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial());quad.frustumCulled=false;qScene.add(quad);
 const mk=(fs,u)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:fs,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false});
 const matBright=mk('uniform sampler2D tSrc;uniform float uThr;varying vec2 vUv;void main(){vec3 c=texture2D(tSrc,vUv).rgb;float l=max(max(c.r,c.g),c.b);float k=smoothstep(uThr,uThr+.35,l);gl_FragColor=vec4(c*k,1.);}',{tSrc:{value:null},uThr:{value:.8}});
 const matBlur=mk('uniform sampler2D tSrc;uniform vec2 uDir;varying vec2 vUv;void main(){vec3 c=texture2D(tSrc,vUv).rgb*.227027;c+=(texture2D(tSrc,vUv+uDir*1.3846).rgb+texture2D(tSrc,vUv-uDir*1.3846).rgb)*.3162162;c+=(texture2D(tSrc,vUv+uDir*3.2308).rgb+texture2D(tSrc,vUv-uDir*3.2308).rgb)*.0702703;gl_FragColor=vec4(c,1.);}',{tSrc:{value:null},uDir:{value:new THREE.Vector2()}});
 const FS_COMP=[
  'uniform sampler2D tScene,tBloom,tRays,tDepth;uniform vec2 uRes,uSunUV;',
  'uniform float uTime,uBloom,uDof,uAO,uRays,uNear,uFar,uFocus,uExposure,uGrain,uVig,uSunVis;uniform vec3 uTint,uRayCol;varying vec2 vUv;',
  'float lin(float d){float z=d*2.-1.;return (2.*uNear*uFar)/(uFar+uNear-z*(uFar-uNear));}',
  'float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}',
  'vec3 aces(vec3 x){const float a=2.51,b=.03,c=2.43,d=.59,e=.14;return clamp((x*(a*x+b))/(x*(c*x+d)+e),0.,1.);}',
  'void main(){vec2 px=1./uRes;float d0=texture2D(tDepth,vUv).x;float z0=lin(d0);',
  ' vec3 col=texture2D(tScene,vUv).rgb;',
  ' if(uDof>0.){float coc=clamp((abs(z0-uFocus)-18.)/60.,0.,1.)*uDof;if(coc>.02){vec3 acc=col;float w=1.;for(int i=0;i<8;i++){float a=float(i)*.785398;acc+=texture2D(tScene,vUv+vec2(cos(a),sin(a))*px*coc*5.).rgb;w+=1.;}col=acc/w;}}',
  ' if(uAO>0.&&d0<.9999){float occ=0.;float r=clamp(46./z0,1.5,9.);for(int i=0;i<8;i++){float a=float(i)*.785398;vec2 o=vec2(cos(a),sin(a))*px*r*(mod(float(i),2.)>.5?1.:.55);float dz=z0-lin(texture2D(tDepth,vUv+o).x);occ+=step(.12,dz)*smoothstep(2.5,.4,dz);}col*=1.-occ/8.*uAO;}',
  ' vec3 n=texture2D(tScene,vUv+vec2(0.,px.y)).rgb,s=texture2D(tScene,vUv-vec2(0.,px.y)).rgb,e=texture2D(tScene,vUv+vec2(px.x,0.)).rgb,w=texture2D(tScene,vUv-vec2(px.x,0.)).rgb;',
  ' float ln=luma(n),ls=luma(s),le=luma(e),lw=luma(w);float edge=max(max(ln,ls),max(le,lw))-min(min(ln,ls),min(le,lw));vec3 avg=(n+s+e+w)*.25;float em=smoothstep(.04,.25,edge);',
  ' col=mix(col,avg,em*.5);col+=(col-avg)*.3*(1.-em);',
  ' col+=texture2D(tBloom,vUv).rgb*uBloom;',
  ' if(uRays>0.&&uSunVis>0.){vec2 dl=(uSunUV-vUv)/16.*.9;vec2 uv=vUv;float dec=1.;vec3 acc=vec3(0.);for(int i=0;i<16;i++){uv+=dl;acc+=texture2D(tRays,uv).rgb*dec;dec*=.93;}col+=acc/16.*uRays*uSunVis*uRayCol;}',
  ' col*=uExposure;col=aces(col);',
  ' float lum=luma(col);col*=mix(vec3(.95,1.,1.05),vec3(1.06,1.,.93),smoothstep(.15,.85,lum));col*=uTint;',
  ' col=mix(vec3(lum),col,1.1);col=(col-.5)*1.05+.5;',
  ' vec2 q=vUv-.5;col*=clamp(1.-dot(q,q)*uVig,0.,1.);',
  ' float g=fract(sin(dot(vUv*uRes+uTime,vec2(12.9898,78.233)))*43758.5453);col+=(g-.5)*uGrain;',
  ' gl_FragColor=vec4(max(col,0.),1.);}'
 ].join('\n');
 const matComp=mk(FS_COMP,{tScene:{value:null},tBloom:{value:null},tRays:{value:null},tDepth:{value:null},uRes:{value:new THREE.Vector2(1,1)},uSunUV:{value:new THREE.Vector2(.5,.5)},
  uTime:{value:0},uBloom:{value:.55},uDof:{value:0},uAO:{value:0},uRays:{value:.45},uNear:{value:.25},uFar:{value:400},uFocus:{value:13},uExposure:{value:.98},uGrain:{value:.02},uVig:{value:.55},uSunVis:{value:0},
  uTint:{value:new THREE.Vector3(1,1,1)},uRayCol:{value:new THREE.Vector3(1,.92,.75)}});

 function makeRT(w,h,type,depth){
  const rt=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,type,depthBuffer:!!depth,stencilBuffer:false});
  if(depth){const dt=new THREE.DepthTexture(w,h);dt.type=isGL2?THREE.UnsignedIntType:THREE.UnsignedShortType;rt.depthTexture=dt}
  return rt;
 }
 function disposeRTs(){['rt','bright','A','B'].forEach(k=>{if(post[k]){if(post[k].depthTexture)post[k].depthTexture.dispose();post[k].dispose();post[k]=null}})}
 function ensureRTs(w,h){
  if(post.rt&&post.w===w&&post.h===h)return;
  disposeRTs();post.w=w;post.h=h;
  const type=post.half?THREE.HalfFloatType:THREE.UnsignedByteType,hw=Math.max(2,w>>1),hh=Math.max(2,h>>1),qw=Math.max(2,w>>2),qh=Math.max(2,h>>2);
  post.rt=makeRT(w,h,type,true);post.bright=makeRT(hw,hh,type,false);post.A=makeRT(qw,qh,type,false);post.B=makeRT(qw,qh,type,false);
  post.verified=false;
 }
 function pass(mat,target){quad.material=mat;R.setRenderTarget(target);origRender(qScene,qCam)}
 const _v=new THREE.Vector2(),_p=new THREE.Vector3(),_c=new THREE.Vector3();
 const TINT={wind:[1.04,1,.94],forest:[.94,1.04,.98],volcano:[1.1,.95,.88],abyss:[.92,.9,1.12]},
       RAYC={volcano:[1,.5,.25],abyss:[0,0,0],forest:[.7,.9,1]};

 function frameFx(dt){
  const t=performance.now()/1000,clim=(window.getClimate&&window.getClimate())||'default',q=QS[Q];
  windU.uTime.value=t;
  if(flowers)flowers.visible=(typeof grassTufts!=='undefined'&&grassTufts)?grassTufts.visible:true;
  if(pebbles)pebbles.visible=true;
  if(mountains)mountains.visible=true;
  braziers.forEach((l,i)=>{l.intensity=1+Math.sin(t*13+i*2.1)*.16+(Math.random()-.5)*.14});
  if(flashT>0){flashT-=dt;flash.intensity*=.78;if(flashT<=0)flash.intensity=0}
  // luz e aura pulsante do chefe
  const bb=(typeof E!=='undefined')&&E.find(x=>x.d.boss&&x.hp>0),bf=bb&&(BOSSFX[bb.d.k]||BOSSFX.noctrix);
  if(bb&&bf&&Q!=='low'){
   bossLight.color.setHex(bf.col);bossLight.position.set(bb.x,hg(bb.x,bb.z)+bf.h*bb.d.s*.5+1,bb.z);
   const act=bb.s==='wind'||bb.s==='act';bossLight.intensity=(act?2.6:1.3)+Math.sin(t*6)*.25;
   if(bb.auraSp)bb.auraSp.material.opacity=bf.aura*(act?1.8:1)*(.85+Math.sin(t*4)*.15);
  }else bossLight.intensity=0;
  // sol
  sunSprite.position.copy(cam.position).addScaledVector(sunDir,280);
  sunSprite.material.opacity=clim==='abyss'?0:clim==='forest'?.3:clim==='volcano'?.7:.85;
  sunSprite.material.color.setHex(clim==='volcano'?0xff7a30:0xffe9b0);
  // chuva / vento
  const rc=RAIN[clim],cnt=rc?Math.floor(rc.n*q.rain):0;
  if(rc&&cnt>0&&S==='play'||(rc&&cnt>0&&S!=='play')){
   rain.visible=true;rain.material.color.setHex(rc.col);rain.material.opacity=rc.op;
   const cx=P.x,cz=P.z;
   for(let i=0;i<cnt;i++){
    let ox=rs0[i*3]+rc.sk*dt,oy=rs0[i*3+1]-rc.sp*dt,oz=rs0[i*3+2];
    if(oy<0){oy+=22;ox=(Math.random()-.5)*44;oz=(Math.random()-.5)*44}
    if(ox<-22)ox+=44;else if(ox>22)ox-=44;
    rs0[i*3]=ox;rs0[i*3+1]=oy;rs0[i*3+2]=oz;
    const x=cx+ox,z=cz+oz,y=oy+hg(cx,cz)*.5,j=i*6;
    rp[j]=x;rp[j+1]=y;rp[j+2]=z;rp[j+3]=x-rc.sk*rc.len;rp[j+4]=y+rc.sp*rc.len;rp[j+5]=z;
   }
   rg.setDrawRange(0,cnt*2);rg.attributes.position.needsUpdate=true;
  }else rain.visible=false;
  return {t,clim};
 }

 let fpsAcc=0,fpsN=0,lastT=performance.now(),graceFrames=0;
 function autoQuality(dt){
  if(S!=='play')return;
  if(graceFrames++<120)return;
  fpsAcc+=dt;fpsN++;
  if(fpsN>=120){
   const fps=fpsN/fpsAcc;fpsAcc=0;fpsN=0;
   if(fps<36&&Q!=='low'){setQ(Q==='high'?'med':'low',true)}
  }
 }

 function postRender(s,c){
  R.getDrawingBufferSize(_v);const w=Math.max(2,_v.x|0),h=Math.max(2,_v.y|0);
  ensureRTs(w,h);
  const info=window.__gfx||{};
  const now=performance.now(),dt=Math.min(.1,(now-lastT)/1000);lastT=now;
  const fx=frameFx(dt);autoQuality(dt);
  const q=QS[Q];
  R.setRenderTarget(post.rt);origRender(s,c);
  if(!post.verified){
   const st=gl.checkFramebufferStatus(0x8D40);
   if(st!==0x8CD5){R.setRenderTarget(null);throw new Error('Framebuffer incompleto ('+st+')')}
   post.verified=true;
  }
  matBright.uniforms.tSrc.value=post.rt.texture;pass(matBright,post.bright);
  const dx=1/post.A.width,dy=1/post.A.height;
  matBlur.uniforms.tSrc.value=post.bright.texture;matBlur.uniforms.uDir.value.set(dx,0);pass(matBlur,post.A);
  matBlur.uniforms.tSrc.value=post.A.texture;matBlur.uniforms.uDir.value.set(0,dy);pass(matBlur,post.B);
  matBlur.uniforms.tSrc.value=post.B.texture;matBlur.uniforms.uDir.value.set(dx*2,0);pass(matBlur,post.A);
  matBlur.uniforms.tSrc.value=post.A.texture;matBlur.uniforms.uDir.value.set(0,dy*2);pass(matBlur,post.B);
  const u=matComp.uniforms;
  u.tScene.value=post.rt.texture;u.tDepth.value=post.rt.depthTexture;u.tBloom.value=post.B.texture;u.tRays.value=post.bright.texture;
  u.uRes.value.set(w,h);u.uTime.value=fx.t%100;u.uNear.value=c.near;u.uFar.value=c.far;
  u.uDof.value=q.dof?.8:0;u.uAO.value=q.ao?.55:0;
  _c.set(P.x,0,P.z);const foc=c.position.distanceTo(P.g?P.g.position:_c);u.uFocus.value=foc+(P.lock?8:0);
  const clim=fx.clim,tn=TINT[clim]||[1,1,1],rc2=RAYC[clim]||[1,.92,.75];
  u.uTint.value.set(tn[0],tn[1],tn[2]);u.uRayCol.value.set(rc2[0],rc2[1],rc2[2]);
  u.uRays.value=(clim==='abyss')?0:(q.dof?.5:.3);
  _p.copy(c.position).addScaledVector(sunDir,100).project(c);
  u.uSunUV.value.set(_p.x*.5+.5,_p.y*.5+.5);
  const dc=Math.hypot(_p.x,_p.y);u.uSunVis.value=_p.z<1?Math.max(0,1-Math.max(0,dc-.6)/1.2):0;
  pass(matComp,null);
 }

 R.render=function(s,c){
  if(s!==sc)return origRender(s,c);
  if(!post.on){
   try{frameFx(Math.min(.1,(performance.now()-lastT)/1000))}catch(e){}
   lastT=performance.now();return origRender(s,c);
  }
  try{postRender(s,c)}
  catch(err){
   console.warn('Pós-processamento desativado:',err);
   if(post.half){post.half=false;post.rt=null;disposeRTs();post.w=0;R.setRenderTarget(null);return origRender(s,c)}
   post.on=false;R.setRenderTarget(null);R.toneMapping=THREE.ACESFilmicToneMapping;origRender(s,c);
  }
 };

 function setQ(q,auto){
  if(!QS[q])return;Q=q;ls.set('jq',q);const o=QS[q];
  R.setPixelRatio(o.pr);try{rs()}catch(e){}
  setShadowRes(o.shadow);
  post.on=!!o.post;
  R.toneMapping=post.on?THREE.NoToneMapping:THREE.ACESFilmicToneMapping;
  if(o.details)buildDetails();
  braziers.forEach(l=>l.visible=q!=='low');
  graceFrames=0;fpsAcc=0;fpsN=0;
  try{msg('Gráficos: '+o.n+(auto?' (ajuste automático p/ manter FPS)':''))}catch(e){}
 }
 // estado inicial
 R.setPixelRatio(QS[Q].pr);R.toneMapping=post.on?THREE.NoToneMapping:THREE.ACESFilmicToneMapping;setShadowRes(QS[Q].shadow);
 cam.near=.25;cam.updateProjectionMatrix();
 try{rs()}catch(e){}
 addEventListener('keydown',e=>{
  if(e.code==='F2'){e.preventDefault();const o=['low','med','high'];setQ(o[(o.indexOf(Q)+1)%3])}
 });
 window.setGraphics=setQ;
})();
