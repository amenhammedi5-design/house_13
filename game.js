import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x080a0e);
scene.fog = new THREE.FogExp2(0x080a0e, 0.035);
const camera = new THREE.PerspectiveCamera(66, innerWidth/innerHeight, 0.1, 100);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7)); renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.12;
document.querySelector('#game').prepend(renderer.domElement);
scene.add(new THREE.HemisphereLight(0x9aa2b4,0x17100c,0.42));
const moon=new THREE.DirectionalLight(0x9ba9c5,0.65); moon.position.set(-7,12,6); moon.castShadow=true; moon.shadow.mapSize.set(1024,1024); scene.add(moon);
const warm=new THREE.PointLight(0xff9b48,2.0,13); warm.position.set(0,2.4,0); scene.add(warm);
const mat=(color,rough=0.9,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
const wallMat=mat(0x34343a), floorMat=mat(0x29282a), darkMat=mat(0x101116), woodMat=mat(0x493326), trimMat=mat(0x171719), goldMat=new THREE.MeshStandardMaterial({color:0xd7a43d,metalness:.78,roughness:.25,emissive:0x4a2605});
function box(x,y,z,sx,sy,sz,material,cast=true){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),material);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;scene.add(m);return m;}
// Main manor footprint, hall and side rooms
box(0,-.18,0,22,.35,18,floorMat,false);
box(0,3.2,-9,22,6.4,.35,wallMat); box(-11,3.2,0,.35,6.4,18,wallMat); box(11,3.2,0,.35,6.4,18,wallMat);
box(-4,3.2,9,.35,6.4,0.4,wallMat); box(4,3.2,9,.35,6.4,.4,wallMat);
// internal partitions leaving doorways
box(-5.5,2.8,-3.1,.22,5.6,6,wallMat); box(5.5,2.8,-3.1,.22,5.6,6,wallMat);
box(-7.9,2.8,2.7,6.2,5.6,.22,wallMat); box(7.9,2.8,2.7,6.2,5.6,.22,wallMat);
// ceiling beams
for(let z=-7;z<=7;z+=4) box(0,6.15,z,21.7,.18,.22,woodMat);
// room props: cabinets, tables, rubble, picture frames
for(const p of [[-8.8,.9,-6.7],[8.7,.9,-6.8],[-8.8,.8,6.7],[8.8,.8,6.7]]){box(p[0],p[1],p[2],1.5,1.8,1.1,woodMat);box(p[0],p[1]+.95,p[2],1.62,.12,1.2,trimMat);}
box(0,.55,-5.7,2.8,1.1,1.1,woodMat); box(0,1.13,-5.7,3,.12,1.2,trimMat);
for(let i=0;i<12;i++){const x=(Math.random()-.5)*18,z=(Math.random()-.5)*15;const debris=box(x,.08,z,.15+Math.random()*.35,.12,.15+Math.random()*.3,mat(0x454044));debris.rotation.y=Math.random()*3;}
// doors
const exitDoor=box(0,1.7,8.78,2.2,3.4,.18,woodMat); box(0,3.48,8.68,2.5,.18,.35,trimMat); const knob=new THREE.Mesh(new THREE.SphereGeometry(.09,12,12),goldMat);knob.position.set(.78,1.6,8.62);scene.add(knob);
// flickering lamps
const lamps=[]; for(const p of [[0,4.9,-5],[0,4.9,4],[-8,4.5,0],[8,4.5,0]]){const l=new THREE.PointLight(0xffb66c,1.4,8);l.position.set(...p);scene.add(l);lamps.push(l);const bulb=new THREE.Mesh(new THREE.SphereGeometry(.11,10,10),new THREE.MeshBasicMaterial({color:0xffc27b}));bulb.position.copy(l.position);scene.add(bulb);}
// player articulated silhouette
const player=new THREE.Group(); scene.add(player); player.position.set(0,0,5.5);
const bodyMat=mat(0x20252b,.8), skinMat=mat(0x806b5b), pantsMat=mat(0x11151b);
const torso=new THREE.Mesh(new THREE.BoxGeometry(.62,1.0,.34),bodyMat);torso.position.y=1.22;torso.castShadow=true;player.add(torso);
const head=new THREE.Mesh(new THREE.SphereGeometry(.23,16,12),skinMat);head.position.y=1.92;head.castShadow=true;player.add(head);
const limbs=[]; function limb(x,y,len,material){const pivot=new THREE.Group();pivot.position.set(x,y,0);const mesh=new THREE.Mesh(new THREE.BoxGeometry(.19,len,.2),material);mesh.position.y=-len/2;mesh.castShadow=true;pivot.add(mesh);player.add(pivot);limbs.push(pivot);return pivot;}
const armL=limb(-.42,1.62,.72,bodyMat),armR=limb(.42,1.62,.72,bodyMat),legL=limb(-.19,.78,.78,pantsMat),legR=limb(.19,.78,.78,pantsMat);
// flashlight cone attached to player
const flash=new THREE.SpotLight(0xffdfad,3.5,13,Math.PI/7,.55,1.2);flash.position.set(.1,1.75,.2);flash.target.position.set(0,1,-4);player.add(flash,flash.target);
// keys, with third key hidden behind secret trigger
const keyObjects=[]; const keyPositions=[[-8.4,.5,-7.6],[8.6,.5,6.9],[0,.5,-8.0]];
function makeKey(pos,index){const g=new THREE.Group();const ring=new THREE.Mesh(new THREE.TorusGeometry(.22,.055,8,20),goldMat);g.add(ring);const stem=boxLocal(.0,-.33,0,.11,.48,.11,goldMat);const tooth=boxLocal(.12,-.48,0,.2,.09,.11,goldMat);g.position.set(...pos);g.userData.index=index;scene.add(g);return g;}
function boxLocal(x,y,z,sx,sy,sz,m,g){const o=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),m);o.position.set(x,y,z);g.add(o);return o;}
keyObjects.push(makeKey(keyPositions[0],0),makeKey(keyPositions[1],1));const thirdKey=makeKey(keyPositions[2],2);thirdKey.visible=false;keyObjects.push(thirdKey);
// hidden wall switch, only interaction reveals key 3
const secretSwitch=box(-9.1,1.45,-.2,.14,.42,.28,mat(0x25272b));const switchGlow=new THREE.PointLight(0x8b3528,.3,2);switchGlow.position.set(-8.8,1.6,-.2);scene.add(switchGlow);
// monster with red eyes
const monster=new THREE.Group();scene.add(monster);monster.position.set(0,0,-7.2);
const monsterMat=new THREE.MeshStandardMaterial({color:0x09090c,roughness:.96});
const mBody=new THREE.Mesh(new CapsuleGeometryFallback(.48,1.2),monsterMat);mBody.position.y=1.1;mBody.castShadow=true;monster.add(mBody);
const mHead=new THREE.Mesh(new THREE.SphereGeometry(.42,16,12),monsterMat);mHead.position.y=2.05;monster.add(mHead);
for(const x of [-.16,.16]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.065,10,10),new THREE.MeshBasicMaterial({color:0xff1717}));eye.position.set(x,2.12,.36);monster.add(eye);}
for(const x of [-.32,.32]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.18,.85,.2),monsterMat);leg.position.set(x,.42,0);monster.add(leg);}
function CapsuleGeometryFallback(r,h){const geo=new THREE.CylinderGeometry(r,r,h,12);return geo;}
let found=[false,false,false], secretOpen=false, gameEnded=false, running=false, move={x:0,z:0};
const msg=document.querySelector('#message'), status=document.querySelector('#status'), objective=document.querySelector('#objective');
function say(t){msg.textContent=t;msg.classList.add('show');clearTimeout(say.timer);say.timer=setTimeout(()=>msg.classList.remove('show'),2600);}
function dist(a,b){return Math.hypot(a.x-b.x,a.z-b.z)}
function nearestAction(){let best=null,bd=2.0;for(const k of keyObjects){if(k.visible&&!found[k.userData.index]){const d=dist(player.position,k.position);if(d<bd){bd=d;best=k;}}}if(secretSwitch.visible){const d=dist(player.position,secretSwitch.position);if(d<1.8){bd=d;best=secretSwitch;}}if(dist(player.position,exitDoor.position)<2.2&&found.every(Boolean))return exitDoor;return best;}
function interact(){if(gameEnded)return;const target=nearestAction();if(!target){say('اقترب أكثر من الشيء الذي تريد أخذه');return;}if(target===secretSwitch){secretOpen=true;secretSwitch.visible=false;switchGlow.intensity=0;thirdKey.visible=true;say('سمعت صوتاً داخل الجدار... ظهر المفتاح الثالث!');objective.textContent='ابحث عن المفتاح الثالث';return;}if(target===exitDoor){finish(true);return;}const i=target.userData.index;found[i]=true;target.visible=false;document.querySelector('#key'+i).classList.add('found');document.querySelector('#hand').classList.add('show');setTimeout(()=>document.querySelector('#hand').classList.remove('show'),650);say('حصلت على مفتاح '+(i+1)+' / 3');const n=found.filter(Boolean).length;status.textContent=`المفاتيح: ${n} / 3`;if(n===2&&!secretOpen){objective.textContent='ابحث عن المفتاح السري في الجدار';say('هناك مفتاح مخفي... فتّش الجدران');}if(n===3){objective.textContent='اهرب! افتح باب الخروج';say('كل المفاتيح معك! اذهب إلى الباب الكبير');}}
function finish(win){gameEnded=true;document.querySelector('#endTitle').textContent=win?'نجوت!':'أمسك بك الحارس';document.querySelector('#endText').textContent=win?'خرجت من البيت رقم 13.':'الحارس 13 وجدك... حاول مرة أخرى.';document.querySelector('#overlay').classList.remove('hidden');}
document.querySelector('#pickup').addEventListener('pointerdown',e=>{e.preventDefault();interact();});addEventListener('keydown',e=>{if(e.key.toLowerCase()==='e'||e.key==='Enter')interact();if(['Shift'].includes(e.key))running=true;});addEventListener('keyup',e=>{if(e.key==='Shift')running=false;});
const keys={};addEventListener('keydown',e=>keys[e.key.toLowerCase()]=true);addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
document.querySelector('#run').addEventListener('pointerdown',()=>running=true);document.querySelector('#run').addEventListener('pointerup',()=>running=false);document.querySelector('#run').addEventListener('pointerleave',()=>running=false);
// virtual joystick
const joy=document.querySelector('#joystick'),stick=document.querySelector('#stick');let joyId=null;joy.addEventListener('pointerdown',e=>{joyId=e.pointerId;joy.setPointerCapture(joyId);setJoy(e);});joy.addEventListener('pointermove',e=>{if(e.pointerId===joyId)setJoy(e);});function setJoy(e){const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const len=Math.hypot(dx,dy),max=34;if(len>max){dx=dx/len*max;dy=dy/len*max;}move.x=dx/max;move.z=dy/max;stick.style.transform=`translate(${dx}px,${dy}px)`;}function resetJoy(){joyId=null;move.x=move.z=0;stick.style.transform='translate(0,0)';}joy.addEventListener('pointerup',resetJoy);joy.addEventListener('pointercancel',resetJoy);
// keyboard movement and collision bounds
const clock=new THREE.Clock();let walk=0;
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04),t=clock.elapsedTime;if(gameEnded){renderer.render(scene,camera);return;}
lamps.forEach((l,i)=>{l.intensity=1.15+Math.sin(t*5+i*2)*.22+(Math.sin(t*17+i)*.1);});
let ix=move.x,iz=move.z;if(keys.w||keys.arrowup)iz-=1;if(keys.s||keys.arrowdown)iz+=1;if(keys.a||keys.arrowleft)ix-=1;if(keys.d||keys.arrowright)ix+=1;const mag=Math.hypot(ix,iz);if(mag>1){ix/=mag;iz/=mag;}const speed=running?4.3:2.55;
if(mag>.05){const angle=Math.atan2(ix,iz);player.rotation.y=angle;player.position.x+=ix*speed*dt;player.position.z+=iz*speed*dt;walk+=dt*(running?13:8);armL.rotation.x=Math.sin(walk)*.65;armR.rotation.x=-Math.sin(walk)*.65;legL.rotation.x=-Math.sin(walk)*.7;legR.rotation.x=Math.sin(walk)*.7;torso.position.y=1.22+Math.abs(Math.sin(walk))*.035;}else{armL.rotation.x*=.85;armR.rotation.x*=.85;legL.rotation.x*=.85;legR.rotation.x*=.85;}
player.position.x=THREE.MathUtils.clamp(player.position.x,-9.7,9.7);player.position.z=THREE.MathUtils.clamp(player.position.z,-8.1,8.0);
// monster wakes and hunts after first key; speed rises over time
if(found.some(Boolean)){const dx=player.position.x-monster.position.x,dz=player.position.z-monster.position.z,d=Math.hypot(dx,dz);if(d>.8){const sp=1.0+found.filter(Boolean).length*.23;monster.position.x+=dx/d*sp*dt;monster.position.z+=dz/d*sp*dt;monster.rotation.y=Math.atan2(dx,dz);}if(d<1.15)finish(false);}
// follow camera over shoulder
const behind=new THREE.Vector3(0,3.1,6.4).applyAxisAngle(new THREE.Vector3(0,1,0),player.rotation.y);const desired=player.position.clone().add(behind);camera.position.lerp(desired,.09);camera.lookAt(player.position.x,1.35,player.position.z-0.7);
// flickering flashlight target points forward
flash.target.position.set(Math.sin(player.rotation.y)*-3,1,-Math.cos(player.rotation.y)*3);
renderer.render(scene,camera);
}
// camera initial
camera.position.set(0,4,12);camera.lookAt(0,1,0);animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
document.querySelector('#restart').addEventListener('click',()=>location.reload());
setTimeout(()=>{document.querySelector('#loading').style.display='none';say('تحرك بحذر... الحارس 13 يستيقظ عندما تأخذ أول مفتاح');},900);
