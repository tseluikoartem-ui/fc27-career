import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
(()=>{
const $=id=>document.getElementById(id),canvas=$('field');if(!canvas)return;
let renderer,scene,camera,clock,raf,timer,secs=0,hs=0,as=0,over=false;
let players=[],opponents=[],player,ball,ballVel=new THREE.Vector3(),keys={},clubName='';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
try{
renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(720,470,false);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;
scene=new THREE.Scene();scene.background=new THREE.Color(0x91b5cc);scene.fog=new THREE.Fog(0x91b5cc,100,190);
camera=new THREE.PerspectiveCamera(48,720/470,.1,300);camera.position.set(5,42,57);camera.lookAt(0,0,0);
scene.add(new THREE.HemisphereLight(0xe8f4ff,0x34522f,2.1));const sun=new THREE.DirectionalLight(0xfff1d5,2.7);sun.position.set(-28,55,20);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-65;sun.shadow.camera.right=65;sun.shadow.camera.top=50;sun.shadow.camera.bottom=-50;scene.add(sun);
const mat=(color,roughness=.85)=>new THREE.MeshStandardMaterial({color,roughness});
const grass=mat(0x16733b),white=mat(0xffffff),red=mat(0xd93645),skin=mat(0xd6a17d),black=mat(0x17212b),ballmat=mat(0xf4f4ec,.55);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(118,82),mat(0x153b2c));ground.rotation.x=-Math.PI/2;ground.position.y=-.12;ground.receiveShadow=true;scene.add(ground);
for(let i=0;i<10;i++){const stripe=new THREE.Mesh(new THREE.PlaneGeometry(10,68),mat(i%2?0x1b8142:0x197b3d));stripe.rotation.x=-Math.PI/2;stripe.position.set(-45+i*10,0,0);stripe.receiveShadow=true;scene.add(stripe)}
function line(points){const geo=new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(p[0],.045,p[1])));scene.add(new THREE.Line(geo,new THREE.LineBasicMaterial({color:0xffffff})))}
function rect(x,z,w,d){line([[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2],[x-w/2,z-d/2]])}
line([[-50,0],[50,0]]);rect(0,0,100,64);rect(-42,0,16,40);rect(42,0,16,40);rect(-46,0,8,20);rect(46,0,8,20);
const circle=new THREE.Mesh(new THREE.RingGeometry(9.05,9.18,64),white);circle.rotation.x=-Math.PI/2;circle.position.y=.05;scene.add(circle);
const spot=new THREE.Mesh(new THREE.CircleGeometry(.28,16),white);spot.rotation.x=-Math.PI/2;spot.position.set(0,.06,0);scene.add(spot);
function goal(x){const group=new THREE.Group();[-4,4].forEach(z=>{let p=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,3.2,8),white);p.position.set(x,1.6,z);p.castShadow=true;group.add(p)});let bar=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,8,8),white);bar.rotation.z=Math.PI/2;bar.position.set(x,3.2,0);group.add(bar);let net=new THREE.Mesh(new THREE.BoxGeometry(.15,3.1,8),new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.35}));net.position.set(x+(x<0?-1:1),1.55,0);group.add(net);scene.add(group)}goal(-50);goal(50);
function stadium(){for(let side of [-1,1]){for(let tier=0;tier<4;tier++){let m=new THREE.Mesh(new THREE.BoxGeometry(112,2.2,5),mat([0x263b50,0x314b61,0x263b50,0x3a5368][tier]));m.position.set(0,3+tier*2.2,side*(39+tier*2));m.castShadow=true;scene.add(m)}}
for(let i=0;i<280;i++){let x=(Math.random()-.5)*108,z=(Math.random()>.5?1:-1)*(38+Math.random()*7),y=4+Math.random()*7;let dot=new THREE.Mesh(new THREE.SphereGeometry(.22,5,4),mat([0xf1e8d5,0xc84e52,0xe2e8ed,0x79b6a5][i%4]));dot.position.set(x,y,z);scene.add(dot)}}
stadium();
function createPlayer(x,z,color,number,isUser=false){const group=new THREE.Group();const shirt=mat(color),shorts=mat(isUser?0x1d2a37:0x24242a);const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.72,4,8),shirt);torso.position.y=1.45;torso.castShadow=true;group.add(torso);const head=new THREE.Mesh(new THREE.SphereGeometry(.29,12,10),skin);head.position.y=2.32;head.castShadow=true;group.add(head);
const legs=[];for(let s of [-1,1]){const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.15,.58,3,7),shorts);leg.position.set(s*.22,.63,0);leg.castShadow=true;group.add(leg);legs.push(leg);const shoe=new THREE.Mesh(new THREE.BoxGeometry(.22,.13,.4),black);shoe.position.set(s*.22,.12,-.12);group.add(shoe);const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.12,.56,3,6),shirt);arm.position.set(s*.56,1.47,0);arm.rotation.z=s*.15;group.add(arm)}
const label=new THREE.Mesh(new THREE.CircleGeometry(.01),white);group.position.set(x,0,z);group.userData={legs,home:new THREE.Vector3(x,0,z),number};scene.add(group);return group}
const formations=[[-34,0],[-27,-19],[-27,19],[-14,-25],[-14,-9],[-14,9],[-14,25],[2,-23],[2,23],[17,-11],[17,11]];
function setup(){players=[];opponents=[];formations.forEach((p,i)=>players.push(createPlayer(p[0],p[1],0xf0f2f2,i+1,i===0)));formations.forEach((p,i)=>opponents.push(createPlayer(-p[0],-p[1],0xd93645,i+1)));player=players[0];player.userData.user=true;ball=new THREE.Mesh(new THREE.SphereGeometry(.43,20,16),ballmat);ball.position.set(0,.45,0);ball.castShadow=true;scene.add(ball);const seams=new THREE.Mesh(new THREE.IcosahedronGeometry(.25,0),mat(0x20252b));seams.scale.set(1,.35,1);ball.add(seams)}
function moveToward(obj,target,speed,dt){const d=target.clone().sub(obj.position);d.y=0;if(d.length()>.1){d.normalize();obj.position.addScaledVector(d,speed*dt);obj.rotation.y=Math.atan2(d.x,d.z)}obj.position.x=clamp(obj.position.x,-48,48);obj.position.z=clamp(obj.position.z,-30,30)}
function resetBall(){ball.position.set(0,.45,0);ballVel.set(0,0,0)}
function draw(){renderer.render(scene,camera)}
function finish(){if(over)return;over=true;clearInterval(timer);cancelAnimationFrame(raf);if(typeof window.finish==='function'){}$('final').textContent=hs+' : '+as;$('resulttext').textContent=hs>as?'ПОБЕДА!':hs===as?'НИЧЬЯ':'ПОРАЖЕНИЕ';$('match').classList.add('hidden');$('result').classList.remove('hidden')}
function tick(){if(over)return;let dt=Math.min(clock.getDelta(),.04);if(keys.left)player.position.x-=12*dt;if(keys.right)player.position.x+=12*dt;if(keys.up)player.position.z-=12*dt;if(keys.down)player.position.z+=12*dt;player.position.x=clamp(player.position.x,-48,48);player.position.z=clamp(player.position.z,-30,30);
const towardBall=new THREE.Vector3(ball.position.x,0,ball.position.z);let nearest=opponents.reduce((a,b)=>a.position.distanceTo(towardBall)<b.position.distanceTo(towardBall)?a:b);
players.forEach((p,i)=>{if(p!==player){let target=p.userData.home.clone().add(new THREE.Vector3(clamp(ball.position.x*.16,-5,5),0,clamp(ball.position.z*.2,-5,5)));moveToward(p,target,4.3,dt)}});
opponents.forEach((p,i)=>{let target=p===nearest?towardBall:p.userData.home.clone().add(new THREE.Vector3(clamp(ball.position.x*.12,-4,4),0,0));moveToward(p,target,p===nearest?5.2:2.8,dt)});
let d=player.position.distanceTo(ball.position);if(d<2.1){let dir=new THREE.Vector3(ball.position.x-player.position.x,0,ball.position.z-player.position.z);if(dir.length()<.1)dir.set(1,0,0);dir.normalize();ballVel.addScaledVector(dir,2.8*dt);ballVel.y=Math.max(ballVel.y,1.1)}
ballVel.y-=9.8*dt;ball.position.addScaledVector(ballVel,dt);if(ball.position.y<.43){ball.position.y=.43;ballVel.y=Math.abs(ballVel.y)*.34}
ballVel.multiplyScalar(Math.pow(.985,dt*60));if(Math.abs(ball.position.z)>31){ball.position.z=clamp(ball.position.z,-31,31);ballVel.z*=-.55}
if(ball.position.x<-51||ball.position.x>51){if(Math.abs(ball.position.z)<4.2){if(ball.position.x<0)as++;else hs++;$('score').textContent=hs+' : '+as;$('info').textContent='ГОЛ!'}else $('info').textContent='Мяч за боковой линией';resetBall()}
players.concat(opponents).forEach(p=>{p.userData.legs.forEach((leg,i)=>{leg.rotation.x=Math.sin(performance.now()*.012+i*Math.PI)*.45})});
let camTarget=new THREE.Vector3(player.position.x*.18,0,player.position.z*.12);camera.position.lerp(new THREE.Vector3(camTarget.x+4,39,camTarget.z+54),dt*1.5);camera.lookAt(camTarget);draw();raf=requestAnimationFrame(tick)}
function begin(){hs=as=secs=0;over=false;$('score').textContent='0 : 0';$('clock').textContent='00:00';$('info').textContent='Управляй футболистом. ПАС и УДАР — справа.';$('match').classList.remove('hidden');$('career').classList.add('hidden');$('result').classList.add('hidden');clock=new THREE.Clock();setup();draw();raf=requestAnimationFrame(tick);timer=setInterval(()=>{secs+=3;$('clock').textContent=String(Math.floor(secs/60)).padStart(2,'0')+':'+String(secs%60).padStart(2,'0');if(secs>=90)finish()},1000)}
$('play').onclick=begin;
document.querySelectorAll('[data-move]').forEach(b=>{let k=b.dataset.move==='left'?'left':b.dataset.move==='right'?'right':b.dataset.move==='up'?'up':'down';b.onpointerdown=e=>{e.preventDefault();keys[k]=true};['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>keys[k]=false))});
window.addEventListener('keydown',e=>{let k={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'}[e.key];if(k)keys[k]=true});window.addEventListener('keyup',e=>{let k={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'}[e.key];if(k)keys[k]=false});
$('pass').onclick=()=>{let mate=players.filter(p=>p!==player).sort((a,b)=>a.position.distanceTo(player.position)-b.position.distanceTo(player.position))[0];let dir=mate.position.clone().sub(ball.position);dir.y=.15;dir.normalize();ballVel.copy(dir.multiplyScalar(24));$('info').textContent='Пас партнёру!'};
$('shoot').onclick=()=>{let dir=new THREE.Vector3(50-ball.position.x,1.3,-ball.position.z).normalize();ballVel.copy(dir.multiplyScalar(34));$('info').textContent='УДАР ПО ВОРОТАМ!'};
$('end').onclick=finish;$('return').onclick=()=>{$('result').classList.add('hidden');$('career').classList.remove('hidden');if(typeof window.render==='function')window.render()};
window.addEventListener('resize',()=>{renderer.setSize(720,470,false);draw()});
})().catch(e=>{console.error(e);$('info').textContent='Не удалось загрузить 3D. Проверь интернет-соединение.'});
})();