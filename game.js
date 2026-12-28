import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// HOUSE 13 V3: redesigned floor plan, lighting, props, player and pursuer.
const scene=new THREE.Scene();scene.background=new THREE.Color(0x07090e);scene.fog=new THREE.FogExp2(0x090b10,.027);
const camera=new THREE.PerspectiveCamera( sixty(),innerWidth/innerHeight,.1,100);
function sixty(){return 64;}
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;document.querySelector('#game').prepend(renderer.domElement);
scene.add(new THREE.HemisphereLight(0x9aa8c0,0x17100c,.48));
const moon=new THREE.DirectionalLight(0x8096b8,.85);moon.position.set(-8,13,5);moon.castShadow=true;moon.shadow.mapSize.set(1536,1536);scene.add(moon);
const mat=(c,r=.88,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const plaster=mat(0x37383b),floorMat=mat(0x252326),wood=mat(0x38271f),darkWood=mat(0x171416),rust=mat(0x4a2924),metal=mat(0x514d4a,.55,.65),gold=new THREE.MeshStandardMaterial({color:0xd6a64d,metalness:.8,roughness:.22,emissive:0x50300a});
function cube(parent,x,y,z,w,h,d,m,shadow=true){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;parent.add(o);return o;}
function light(x,y,z,color,intensity,range){const l=new THREE.PointLight(color,intensity,range);l.position.set(x,y,z);scene.add(l);return l;}
// New manor layout: long entrance gallery with offset side chambers and a sealed archive.
cube(scene,0,-.25,0,28,.5,24,floorMat,false);
// perimeter walls
cube(scene,0,3,-12,28,6,.45,plaster);cube(scene,-14,3,0,.45,6,24,plaster);cube(scene,14,3,0,.45,6,24,plaster);cube(scene,0,3,12,28,6,.45,plaster);
// chamber dividers; deliberate openings create a winding route
cube(scene,-7,2.8,-6,.3,5.6,11,plaster);cube(scene,7,2.8,-6,.3,5.6,11,plaster);
cube(scene,-10.5,2.8,2,.3,5.6,8,plaster);cube(scene,10.5,2.8,2,.3,5.6,8,plaster);
cube(scene,-3.2,2.8,5,6.4,5.6,.3,plaster);cube(scene,3.2,2.8,5,6.4,5.6,.3,plaster);
// ceiling ribs and wall trim
for(let z=-10;z<=10;z+=3.5){cube(scene,0,5.85,z,27,.22,.3,wood);}
for(let x=-12;x<=12;x+=4){cube(scene,x,.18,-11.5,.12,.22,.12,metal,false);cube(scene,x,.18,11.5,.12,.22,.12,metal,false);}
// broken floor tiles / debris
for(let i=0;i<52;i++){const x=(Math.random()-.5)*25,z=(Math.random()-.5)*21;const shard=cube(scene,x,.015,z,.18+Math.random()*.5,.035,.18+Math.random()*.55,mat(0x3b3838),false);shard.rotation.y=Math.random()*3;}
// distinct furniture and clutter
function cabinet(x,z){cube(scene,x,1,z,1.45,2,.8,wood);cube(scene,x,2.04,z,1.6,.12,.9,darkWood);for(let y=.55;y<1.7;y+=.55)cube(scene,x,y,z+.42,1.2,.045,.04,metal,false);}
cabinet(-11,-8);cabinet(11,-8);cabinet(-11,8);cabinet(11,8);
// overturned table and fallen painting
const table=cube(scene,-1.8,.45,-7,2.7,.18,1.2,wood);table.rotation.z=.12;const leg=cube(scene,-2.7,.55,-7, .14,1.1,.14,darkWood);leg.rotation.z=.3;
const painting=cube(scene,13,2.3,-2,.12,1.8,2.4,darkWood);painting.rotation.z=.12;cube(scene,12.91,2.3,-2,.06,1.5,2.1,rust,false);
// archive door at far end
const exit=cube(scene,0,1.8,11.68,2.8,3.6,.28,darkWood);cube(scene,0,3.7,11.55,3.3,.2,.45,metal);const knob=new THREE.Mesh(new THREE.SphereGeometry(.1,14,12),gold);knob.position.set(1,1.7,11.48);scene.add(knob);
// lamps flicker and red emergency lamps
const lamps=[];for(const p of [[0,4.8,-9],[-9,4.5,-1],[9,4.5,-1],[0,4.7,8]]){const l=light(...p,0xffb56c,1.8,10);lamps.push(l);const bulb=new THREE.Mesh(new THREE.SphereGeometry(.1,12,10),new THREE.MeshBasicMaterial({color:0xffc77d}));bulb.position.set(...p);scene.add(bulb);}
light(-13,2,-3,0x8b201b,.8,5);light(13,2,5,0x8b201b,.65,5);
// Player: new silhouette with coat, hood and articulated limbs
const player=new THREE.Group();scene.add(player);player.position.set(0,0,8.5);
const coat=mat(0x20252a),hood=mat(0x111519),skin=mat(0x92745e),pants=mat(0x111318),boot=mat(0x08090c);
cube(player,0,1.25,0,.68,1.05,.38,coat);const head=new THREE.Mesh(new THREE.SphereGeometry(.25,18,14),skin);head.position.set(0,2.02,0);head.castShadow=true;player.add(head);const hoodMesh=new THREE.Mesh(new THREE.SphereGeometry(.29,18,14,0,Math.PI*2,0,Math.PI*.65),hood);hoodMesh.position.set(0,2.08,-.045);player.add(hoodMesh);
const limbs=[];function limb(x,y,len,m){const p=new THREE.Group();p.position.set(x,y,0);const mesh=cube(p,0,-len/2,0,.2,len,.22,m);player.add(p);limbs.push(p);return p;}const arm1=limb(-.43,1.65,.78,coat),arm2=limb(.43,1.65,.78,coat),leg1=limb(-.2,.82,.82,pants),leg2=limb(.2,.82,.82,pants);
for(const x of [-.2,.2])cube(player,x,.1,.04,.24,.18,.38,boot);
const flashlight=new THREE.SpotLight(0xffe0b5,4,16,Math.PI/7,.45,1.2);flashlight.position.set(0,1.75,.2);player.add(flashlight,flashlight.target);flashlight.target.position.set(0,1,-5);
// Key props with floating glow; two visible and one secret
const keys=[];function createKey(x,y,z,id){const g=new THREE.Group();const ring=new THREE.Mesh(new THREE.TorusGeometry(.24,.065,10,24),gold);g.add(ring);const stem=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.55,10),gold);stem.position.y=-.36;g.add(stem);const tooth=cube(g,.13,-.57,0,.23,.1,.12,gold,false);g.position.set(x,y,z);g.userData.id=id;scene.add(g);const glow=light(x,y,z,0xffbd52,.65,3);keys.push({mesh:g,glow,id});return g;}
createKey(-11,.8,-9,0);createKey(11,.8,8,1);const secretKey=createKey(0,.8,-10.2,2);secretKey.visible=false;
// secret mechanism: cracked portrait frame in west alcove
const switchBox=cube(scene,-13.1,1.5,1.5,.18,.55,.48,mat(0x282a2d));const switchLamp=light(-12.8,1.6,1.5,0x9b3028,.35,2);
// Pursuer: tall faceless figure, long arms, red eyes
const monster=new THREE.Group();scene.add(monster);monster.position.set(0,0,-10.5);const shadowMat=new THREE.MeshStandardMaterial({color:0x07080b,roughness:1});
const mTorso=new THREE.Mesh(new THREE.CapsuleGeometry(.43,1.15,5,10),shadowMat);mTorso.position.y=1.35;mTorso.castShadow=true;monster.add(mTorso);const mHead=new THREE.Mesh(new THREE.SphereGeometry(.34,16,12),shadowMat);mHead.position.y=2.35;monster.add(mHead);
for(const x of [-.15,.15]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.06,10,8),new THREE.MeshBasicMaterial({color:0xff1717}));eye.position.set(x,2.39,.3);monster.add(eye);}for(const x of [-.48,.48]){const a=new THREE.Mesh(new THREE.CapsuleGeometry(.12,.85,4,8),shadowMat);a.position.set(x,1.35,0);a.rotation.z=x*.5;monster.add(a);}
// Gameplay state and UI
const found=[false,false,false];let secret=false,ended=false,running=false;const move={x:0,z:0},pressed={};const $=id=>document.getElementById(id);const msg=$('message'),objective=$('objective');function say(t){msg.textContent=t;msg.classList.add('show');clearTimeout(say.timer);say.timer=setTimeout(()=>msg.classList.remove('show'),2600);}function distance(a,b){return Math.hypot(a.x-b.x,a.z-b.z);}
function nearest(){let target=null,best=1.9;for(const k of keys){if(k.mesh.visible&&!found[k.id]){const d=distance(player.position,k.mesh.position);if(d<best){best=d;target=k.mesh;}}}if(switchBox.visible&&distance(player.position,switchBox.position)<2)target=switchBox;if(found.every(Boolean)&&distance(player.position,exit.position)<2.8)target=exit;return target;}
function end(win){ended=true;$('endTitle').textContent=win?'نجوت من البيت 13':'أمسك بك الحارس 13';$('endText').textContent=win?'وجدت المفاتيح الثلاثة وخرجت من المنزل.':'الحارس وجدك في الممرات المظلمة. حاول مرة أخرى.';$('overlay').classList.remove('hidden');}
function interact(){if(ended)return;const target=nearest();if(!target){say('اقترب أكثر من الشيء للتفاعل معه');return;}if(target===switchBox){switchBox.visible=false;switchLamp.intensity=0;secret=true;secretKey.visible=true;say('انفتح تجويف داخل الجدار... المفتاح الثالث ظهر!');objective.textContent='اعثر على المفتاح الثالث';return;}if(target===exit){end(true);return;}const item=keys.find(k=>k.mesh===target);if(item){found[item.id]=true;item.mesh.visible=false;item.glow.intensity=0;$('key'+item.id).classList.add('found');$('hand').classList.add('show');setTimeout(()=>$('hand').classList.remove('show'),700);const count=found.filter(Boolean).length;$('status').textContent=`المفاتيح ${count} / 3`;say(`حصلت على المفتاح ${count} من 3`);if(count===1)say('سمعت خطوات ثقيلة في الطابق السفلي...');if(count===2&&!secret)objective.textContent='ابحث عن آلية سرية على الجدار الغربي';if(count===3)objective.textContent='اهرب إلى باب الخروج الكبير';}}
$('pickup').addEventListener('pointerdown',e=>{e.preventDefault();interact();});addEventListener('keydown',e=>{pressed[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==='e'||e.key==='Enter')interact();if(e.key==='Shift')running=true;});addEventListener('keyup',e=>{pressed[e.key.toLowerCase()]=false;if(e.key==='Shift')running=false;});$('run').addEventListener('pointerdown',()=>running=true);['pointerup','pointercancel','pointerleave'].forEach(ev=>$('run').addEventListener(ev,()=>running=false));
const joy=$('joystick'),stick=$('stick');let joyId=null;function setJoy(e){const r=joy.getBoundingClientRect();let dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;const len=Math.hypot(dx,dy),max=34;if(len>max){dx=dx/len*max;dy=dy/len*max;}move.x=dx/max;move.z=dy/max;stick.style.transform=`translate(${dx}px,${dy}px)`;}joy.addEventListener('pointerdown',e=>{joyId=e.pointerId;joy.setPointerCapture(joyId);setJoy(e);});joy.addEventListener('pointermove',e=>{if(e.pointerId===joyId)setJoy(e);});function resetJoy(){joyId=null;move.x=move.z=0;stick.style.transform='translate(0,0)';}joy.addEventListener('pointerup',resetJoy);joy.addEventListener('pointercancel',resetJoy);
const clock=new THREE.Clock();let walk=0;function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04),t=clock.elapsedTime;if(ended){renderer.render(scene,camera);return;}lamps.forEach((l,i)=>l.intensity=1.4+Math.sin(t*4+i*2)*.32+Math.sin(t*17+i)*.12);
let ix=move.x,iz=move.z;if(pressed.w||pressed.arrowup)iz-=1;if(pressed.s||pressed.arrowdown)iz+=1;if(pressed.a||pressed.arrowleft)ix-=1;if(pressed.d||pressed.arrowright)ix+=1;const mag=Math.hypot(ix,iz);if(mag>1){ix/=mag;iz/=mag;}if(mag>.06){player.rotation.y=Math.atan2(ix,iz);const speed=running?4.4:2.6;player.position.x+=ix*speed*dt;player.position.z+=iz*speed*dt;walk+=dt*(running?13:8);arm1.rotation.x=Math.sin(walk)*.65;arm2.rotation.x=-Math.sin(walk)*.65;leg1.rotation.x=-Math.sin(walk)*.72;leg2.rotation.x=Math.sin(walk)*.72;}else{limbs.forEach(p=>p.rotation.x*=.82);}
player.position.x=THREE.MathUtils.clamp(player.position.x,-13,13);player.position.z=THREE.MathUtils.clamp(player.position.z,-11,11);
if(found.some(Boolean)){const dx=player.position.x-monster.position.x,dz=player.position.z-monster.position.z,d=Math.hypot(dx,dz);if(d>.9){const speed=1.05+found.filter(Boolean).length*.25;monster.position.x+=dx/d*speed*dt;monster.position.z+=dz/d*speed*dt;monster.rotation.y=Math.atan2(dx,dz);}if(d<1.25)end(false);}
keys.forEach(k=>{if(k.mesh.visible){k.mesh.rotation.y+=dt*1.3;k.mesh.position.y=.8+Math.sin(t*2+k.id)*.09;}});
const offset=new THREE.Vector3(0,3.35,6.8).applyAxisAngle(new THREE.Vector3(0,1,0),player.rotation.y);camera.position.lerp(player.position.clone().add(offset),.085);camera.lookAt(player.position.x,1.35,player.position.z-.8);flashlight.target.position.set(-Math.sin(player.rotation.y)*4,1,-Math.cos(player.rotation.y)*4);renderer.render(scene,camera);}
camera.position.set(0,4.5,15);camera.lookAt(0,1,0);animate();addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});$('restart').addEventListener('click',()=>location.reload());setTimeout(()=>$('loading').style.display='none',1100);setTimeout(()=>say('ابحث عن المفاتيح... ولا تدع الحارس يقترب منك.'),1250);
