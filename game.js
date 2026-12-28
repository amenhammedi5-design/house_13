import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const mount=document.querySelector('#game');
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x090c12); scene.fog=new THREE.FogExp2(0x090c12,.035);
const camera=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,.1,100);
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7)); renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.05; mount.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0x9ba9bf,0x17110d,1.1));
const moon=new THREE.DirectionalLight(0x9db7e8,1.35); moon.position.set(-8,15,7); moon.castShadow=true; moon.shadow.mapSize.set(1024,1024); scene.add(moon);
const warm=new THREE.PointLight(0xff9a50,1.7,13); warm.position.set(0,3,-2); scene.add(warm);
const mats={
 wall:new THREE.MeshStandardMaterial({color:0x35383b,roughness:.96}),
 floor:new THREE.MeshStandardMaterial({color:0x292725,roughness:1}),
 wood:new THREE.MeshStandardMaterial({color:0x38251d,roughness:.9}),
 metal:new THREE.MeshStandardMaterial({color:0x70777b,metalness:.7,roughness:.35}),
 red:new THREE.MeshStandardMaterial({color:0x9c171d,emissive:0x3a0000}),
 skin:new THREE.MeshStandardMaterial({color:0xc39a7c}),
 coat:new THREE.MeshStandardMaterial({color:0x18232c,roughness:.8}),
 monster:new THREE.MeshStandardMaterial({color:0x16191b,roughness:.75}),
 eye:new THREE.MeshStandardMaterial({color:0xff1717,emissive:0xff0000,emissiveIntensity:2})
};
const box=(w,h,d,mat,x,y,z)=>{let m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m};
box(34,.5,34,mats.floor,0,-.28,0);
function wall(x,z,w,d,h=3.4){box(w,h,d,mats.wall,x,h/2-.05,z)}
// House footprint and partitioned rooms; door gaps make a navigable maze.
wall(0,-17,34,.6); wall(0,17,34,.6); wall(-17,0,.6,34); wall(17,0,.6,34);
wall(-7,-9,.45,16); wall(6,-9,.45,16);
wall(-11,0,12,.45); wall(11,0,12,.45);
wall(-7,8,.45,10); wall(7,8,.45,10);
wall(0,5,9,.45); wall(0,-4,8,.45);
// lintels and beams for a more enclosed house
for(let x=-14;x<=14;x+=7) box(.22,.25,33,mats.wood,x,3.15,0);
for(let z=-14;z<=14;z+=7) box(33,.22,.22,mats.wood,0,3.18,z);
// broken furniture / crates / shelves
for(const p of [[-12,-12],[12,-12],[-12,12],[12,12],[0,-12],[0,12]]){box(2,1.2,1.1,mats.wood,p[0],.6,p[1]);box(2.1,.12,1.2,mats.metal,p[0],1.25,p[1]);}
for(let i=0;i<18;i++){let x=(Math.random()-.5)*29,z=(Math.random()-.5)*29;let g=new THREE.Mesh(new THREE.BoxGeometry(.08,.08,.08),new THREE.MeshStandardMaterial({color:0x77736b}));g.position.set(x,.05,z);scene.add(g)}
// ceiling ribs and windows
for(const z of [-13,-5,4,13]){box(2,.1,.18,mats.wood,-16,2.3,z);box(2,.1,.18,mats.wood,16,2.3,z)}
// exit door
const exit=box(2.3,3,.25,mats.red,0,1.5,16.55);
box(2.5,.16,.35,mats.metal,0,3.08,16.5);
// Character built from articulated simple 3D parts
const player=new THREE.Group(); scene.add(player); player.position.set(0,0,12);
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.38,.75,4,8),mats.coat);torso.position.y=1.25;torso.castShadow=true;player.add(torso);
const head=new THREE.Mesh(new THREE.SphereGeometry(.27,16,12),mats.skin);head.position.y=2.05;head.castShadow=true;player.add(head);
const limbs=[];
for(const side of [-1,1]){
 let arm=new THREE.Mesh(new THREE.CapsuleGeometry(.12,.55,3,7),mats.coat);arm.position.set(side*.48,1.35,0);arm.rotation.z=side*-.18;player.add(arm);
 let leg=new THREE.Mesh(new THREE.CapsuleGeometry(.16,.62,3,7),mats.wood);leg.position.set(side*.2,.48,0);player.add(leg);limbs.push({arm,leg,side});
}
const flashlight=new THREE.SpotLight(0xffe5b8,5,18,Math.PI/7,.5,1.4); flashlight.position.set(0,1.7,.25); flashlight.target.position.set(0,1,-5);player.add(flashlight,flashlight.target);
// keys
const keys=[];
function makeKey(x,z,index){const group=new THREE.Group();group.position.set(x,.75,z);const ring=new THREE.Mesh(new THREE.TorusGeometry(.22,.055,8,18),new THREE.MeshStandardMaterial({color:[0xe7c65b,0x79c8df,0xdca5ff][index],metalness:.8,roughness:.25,emissive:0x3a2b00}));ring.rotation.x=Math.PI/2;group.add(ring);const stem=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.48,8),mats.metal);stem.rotation.z=Math.PI/2;stem.position.x=.3;group.add(stem);scene.add(group);keys.push({group,taken:false});}
makeKey(-13,-13,0);makeKey(12,4,1);makeKey(-11,12,2);
// secret switch that reveals third key after player finds two keys
const switchBox=box(.35,.55,.12,mats.metal,14,1.2,-12);
let secretActive=false;
// monster
const monster=new THREE.Group();scene.add(monster);monster.position.set(-13,0,-12);
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.52,1.1,5,9),mats.monster);body.position.y=1.25;monster.add(body);
const mh=new THREE.Mesh(new THREE.SphereGeometry(.38,16,12),mats.monster);mh.position.y=2.35;monster.add(mh);
for(const s of [-1,1]){let e=new THREE.Mesh(new THREE.SphereGeometry(.075,10,8),mats.eye);e.position.set(s*.15,2.4,-.32);monster.add(e)}
for(const s of [-1,1]){let arm=new THREE.Mesh(new THREE.CapsuleGeometry(.16,.9,3,7),mats.monster);arm.position.set(s*.62,1.35,0);arm.rotation.z=s*.2;monster.add(arm)}
// lights
for(const p of [[-12,2,-12],[12,2,-12],[-12,2,12],[12,2,12],[0,2,0]]){let l=new THREE.PointLight(0xff6b32,.55,8);l.position.set(...p);scene.add(l)}
let count=0,gameStarted=false,gameOver=false,won=false,near=null,run=false;
const keyLabel=document.querySelector('#keys'),message=document.querySelector('#message'),hint=document.querySelector('#hint');
function say(t){message.textContent=t;setTimeout(()=>{if(message.textContent===t)message.textContent=''},2600)}
// input
const input={x:0,y:0};let joy=false,joyId=null;
const stick=document.querySelector('#stick'),knob=document.querySelector('#knob');
stick.addEventListener('pointerdown',e=>{joy=true;joyId=e.pointerId;stick.setPointerCapture(joyId);moveJoy(e)});
stick.addEventListener('pointermove',e=>{if(joy&&e.pointerId===joyId)moveJoy(e)});
function moveJoy(e){let r=stick.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy),max=42;if(len>max){dx=dx/len*max;dy=dy/len*max}knob.style.transform=`translate(${dx}px,${dy}px)`;input.x=dx/max;input.y=dy/max}
function endJoy(){joy=false;input.x=input.y=0;knob.style.transform='translate(0,0)'}
stick.addEventListener('pointerup',endJoy);stick.addEventListener('pointercancel',endJoy);
document.querySelector('#run').addEventListener('pointerdown',()=>run=true);document.querySelector('#run').addEventListener('pointerup',()=>run=false);document.querySelector('#run').addEventListener('pointercancel',()=>run=false);
const pressed={};addEventListener('keydown',e=>{pressed[e.code]=true;if(e.code==='ShiftLeft')run=true;if(e.code==='KeyE')interact()});addEventListener('keyup',e=>{pressed[e.code]=false;if(e.code==='ShiftLeft')run=false});
function interact(){if(!gameStarted||gameOver||won)return;if(near?.type==='key'){near.item.taken=true;scene.remove(near.item.group);count++;keyLabel.textContent=`المفاتيح: ${count} / 3`;say('حصلت على مفتاح!');near=null;if(count===2&&!secretActive)say('هناك مفتاح سري قرب اللوحة المعدنية!');}
else if(near?.type==='switch'){secretActive=true;keys[2].group.visible=true;say('انفتح مخبأ المفتاح الثالث!');near=null}
else if(near?.type==='exit'){if(count===3){won=true;say('هربت من البيت! انتصرت!')}else say(`تحتاج ${3-count} مفاتيح أخرى`)}}
document.querySelector('#action').addEventListener('click',interact);
document.querySelector('#play').addEventListener('click',()=>{gameStarted=true;document.querySelector('#start').style.display='none';say('ابحث عن المفاتيح. لا تدع الحارس يمسك بك!')});
const clock=new THREE.Clock();
function update(dt,t){
 if(!gameStarted||gameOver||won)return;
 let f=(pressed.KeyW||pressed.ArrowUp?1:0)-(pressed.KeyS||pressed.ArrowDown?1:0)-input.y;
 let s=(pressed.KeyD||pressed.ArrowRight?1:0)-(pressed.KeyA||pressed.ArrowLeft?1:0)+input.x;
 let v=new THREE.Vector3(s,0,-f);if(v.length()>1)v.normalize();
 const speed=run?6.1:3.6;
 if(v.lengthSq()>0){let desired=Math.atan2(v.x,v.z);player.rotation.y=THREE.MathUtils.lerp(player.rotation.y,desired,.16);player.position.add(v.multiplyScalar(speed*dt));}
 // house bounds
 player.position.x=THREE.MathUtils.clamp(player.position.x,-15.7,15.7);player.position.z=THREE.MathUtils.clamp(player.position.z,-15.7,15.7);
 limbs.forEach((l,i)=>{let swing=Math.sin(t*(run?12:7)+i*Math.PI)*.55; l.leg.rotation.x=swing;l.arm.rotation.x=-swing*.7});
 // reveal switch proximity; third key starts hidden
 keys[2].group.visible=secretActive;
 near=null;let pd=player.position;
 for(let k of keys)if(!k.taken&&k.group.visible&&k.group.position.distanceTo(pd)<1.7)near={type:'key',item:k};
 if(count>=2&&!secretActive&&new THREE.Vector3(14,1.2,-12).distanceTo(pd)<2)near={type:'switch'};
 if(new THREE.Vector3(0,0,16).distanceTo(pd)<2.2)near={type:'exit'};
 if(near){document.querySelector('#action').style.opacity='1';document.querySelector('#action').textContent=near.type==='key'?'أخذ':near.type==='switch'?'افتح':'افتح';}else{document.querySelector('#action').style.opacity='.65';document.querySelector('#action').textContent='أخذ'}
 // monster hunts player
 let dir=new THREE.Vector3().subVectors(pd,monster.position);dir.y=0;let dist=dir.length();dir.normalize();monster.position.add(dir.multiplyScalar((dist<9?2.45:1.25)*dt));monster.rotation.y=Math.atan2(dir.x,dir.z);
 if(dist<1.15){gameOver=true;say('أمسك بك الحارس 13! أعد المحاولة.');document.querySelector('#start').style.display='grid';document.querySelector('.panel h1').textContent='أمسك بك الحارس!';document.querySelector('.panel p').textContent='حاول مرة أخرى واجمع المفاتيح بسرعة.';document.querySelector('#play').textContent='إعادة اللعب';}
 // third person camera
 const offset=new THREE.Vector3(0,4.2,7.4).applyAxisAngle(new THREE.Vector3(0,1,0),player.rotation.y);
 let target=player.position.clone().add(new THREE.Vector3(0,1.2,0)).add(offset);
 camera.position.lerp(target,.09);camera.lookAt(player.position.x,1.35,player.position.z);
 warm.intensity=1.4+Math.sin(t*4)*.35;
}
function animate(){requestAnimationFrame(animate);let dt=Math.min(clock.getDelta(),.04),t=clock.elapsedTime;update(dt,t);if(!gameStarted){camera.position.set(0,5,22);camera.lookAt(0,1,0)}renderer.render(scene,camera)}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
