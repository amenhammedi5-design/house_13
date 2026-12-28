import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x080d17);
scene.fog = new THREE.FogExp2(0x080d17, 0.027);

const camera = new THREE.PerspectiveCamera(65, innerWidth/innerHeight, 0.1, 150);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0x9aaac8, 0x17120e, 1.15));
const moon = new THREE.DirectionalLight(0x9bb8e8, 1.5);
moon.position.set(-8,14,7); moon.castShadow = true; scene.add(moon);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(100,100), new THREE.MeshStandardMaterial({color:0x20251f,roughness:1}));
ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);

function box(w,h,d,x,y,z,color,rough=0.9){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,roughness:rough}));
 m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; scene.add(m); return m;
}
// House shell
box(13,7,0.7,0,3.5,-12,0x292a30);
box(0.7,7,12,-6.3,3.5,-6,0x24252b);
box(0.7,7,12,6.3,3.5,-6,0x24252b);
box(13,0.7,12,0,7,-6,0x17191f);
box(13,0.6,12,0,0.3,-6,0x25262a);
// roof
const roof=box(14,0.5,13,0,7.4,-6,0x11131a); roof.rotation.z=0.04;
// front entrance and steps
box(2.2,3.6,0.35,0,1.8,-11.55,0x090b10);
const door=box(1.65,3.1,0.18,0,1.55,-11.28,0x3c2119);
const knob=new THREE.Mesh(new THREE.SphereGeometry(.09,12,12),new THREE.MeshStandardMaterial({color:0xd5b45b,metalness:.7}));
knob.position.set(.58,1.45,-11.14);scene.add(knob);
box(3.2,.35,1.2,0,.2,-10.7,0x55504b);
box(2.4,.3,1,0,.48,-10.9,0x625b53);
// windows
for(const x of [-4.2,4.2]){
 const win=box(1.7,1.8,.12,x,4.3,-11.56,0x7b653e,.3);
 const glow=new THREE.PointLight(0xffb65c,1.8,5);glow.position.set(x,4.2,-10.8);scene.add(glow);
 box(.08,1.9,.08,x,4.3,-11.43,0x17191e);
 box(1.8,.08,.08,x,4.3,-11.43,0x17191e);
}
// path stones and dead trees
for(let i=0;i<7;i++){box(1.5,.12,1.0,(i%2?1:-1)*.45,.07,-2-i*1.15,0x55514b)}
function tree(x,z){
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.28,3,7),new THREE.MeshStandardMaterial({color:0x30251d}));
 trunk.position.set(x,1.5,z);trunk.castShadow=true;scene.add(trunk);
 for(let i=0;i<3;i++){const b=box(.12,2.3,.12,x+(i-1)*.65,2.4,z,0x211e1b);b.rotation.z=(i-1)*.55;}
}
tree(-10,-5);tree(10,-7);tree(-9,7);tree(9,8);

// Player
const player=new THREE.Group();scene.add(player);
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.85,4,8),new THREE.MeshStandardMaterial({color:0x222a34}));
body.position.y=.9;body.castShadow=true;player.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.28,16,12),new THREE.MeshStandardMaterial({color:0xb58e72}));
head.position.y=1.75;head.castShadow=true;player.add(head);
const hood=new THREE.Mesh(new THREE.SphereGeometry(.31,16,12,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:0x10141c}));
hood.position.y=1.85;player.add(hood);
player.position.set(0,0,3);

// Flashlight attached near player, aimed forward
const lamp=new THREE.SpotLight(0xffe6b5,5,16,Math.PI/5,.45,1.2);
lamp.position.set(0,1.65,.2);lamp.target.position.set(0,1,-5);player.add(lamp);player.add(lamp.target);
const fill=new THREE.PointLight(0xffdca0,.5,3);fill.position.set(0,1.7,0);player.add(fill);

// collectible keys
const keys=[];
function makeKey(x,z){
 const g=new THREE.Group();
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.23,.055,8,18),new THREE.MeshStandardMaterial({color:0xffd34f,metalness:.8,roughness:.25,emissive:0x6d4300}));
 ring.rotation.y=Math.PI/2;g.add(ring);
 const stem=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.55,8),new THREE.MeshStandardMaterial({color:0xffd34f,metalness:.8}));
 stem.rotation.z=Math.PI/2;stem.position.x=.34;g.add(stem);
 g.position.set(x,.8,z);scene.add(g);keys.push(g);
}
makeKey(-4,1);makeKey(4,-3);makeKey(7,5);
let collected=0, doorOpen=false;
const msg=document.querySelector('#message'), keyText=document.querySelector('#keys'), objective=document.querySelector('#objective');
function say(t){msg.textContent=t;msg.style.display='block';clearTimeout(say.timer);say.timer=setTimeout(()=>msg.style.display='none',3300);}
say('اقترب من البيت... هناك شيء يراقبك.');

const pressed={forward:false,back:false,left:false,right:false};
const keyMap={KeyW:'forward',ArrowUp:'forward',KeyS:'back',ArrowDown:'back',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};
addEventListener('keydown',e=>{if(keyMap[e.code])pressed[keyMap[e.code]]=true;if(e.code==='KeyE'||e.code==='Space')interact();});
addEventListener('keyup',e=>{if(keyMap[e.code])pressed[keyMap[e.code]]=false;});
document.querySelectorAll('[data-key]').forEach(b=>{
 const k=b.dataset.key;
 b.addEventListener('pointerdown',e=>{e.preventDefault();pressed[k]=true;});
 ['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>pressed[k]=false));
});
document.querySelector('#action').addEventListener('pointerdown',e=>{e.preventDefault();interact();});

function interact(){
 const d=player.position.distanceTo(new THREE.Vector3(0,0,-10.8));
 if(d<3.5){
   if(collected>=3){doorOpen=true;door.rotation.y=Math.PI/2;say('انفتح الباب... لكن هل تريد حقاً الدخول؟');objective.textContent='الباب مفتوح! اقترب واكتشف ما في الداخل.';}
   else say('الباب مغلق. تحتاج إلى 3 مفاتيح قديمة.');
 } else say('لا يوجد شيء هنا يمكنك استخدامه الآن.');
}

const clock=new THREE.Clock();
const camOffset=new THREE.Vector3(0,4.2,7.5);
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04);
 const dir=new THREE.Vector3((pressed.right?1:0)-(pressed.left?1:0),0,(pressed.back?1:0)-(pressed.forward?1:0));
 if(dir.lengthSq()>0){
  dir.normalize(); player.position.addScaledVector(dir,dt*4.2);
  player.rotation.y=Math.atan2(dir.x,dir.z);
 }
 player.position.x=THREE.MathUtils.clamp(player.position.x,-18,18);
 player.position.z=THREE.MathUtils.clamp(player.position.z,-18,18);
 keys.forEach((k,i)=>{
  if(!k.userData.got){k.rotation.y+=dt*1.4;k.position.y=.8+Math.sin(clock.elapsedTime*2+i)*.12;
   if(player.position.distanceTo(k.position)<1.25){k.userData.got=true;scene.remove(k);collected++;keyText.textContent=`المفاتيح: ${collected} / 3`;say('وجدت مفتاحاً قديماً!');if(collected===3)say('جمعت المفاتيح الثلاثة. عد إلى باب البيت!');}
  }
 });
 const desired=player.position.clone().add(camOffset.clone().applyAxisAngle(new THREE.Vector3(0,1,0),player.rotation.y));
 camera.position.lerp(desired,.09);camera.lookAt(player.position.x,1.2,player.position.z-1.2);
 renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
