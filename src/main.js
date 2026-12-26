import * as THREE from 'three';

const W=720,H=1280;
const scene=new THREE.Scene();
scene.background=new THREE.Color('#d9d2c9');
scene.fog=new THREE.Fog('#d9d2c9',17,38);
const camera=new THREE.PerspectiveCamera(39,W/H,0.1,100);
camera.position.set(0,3.5,13.8);
camera.lookAt(0,2.5,-1.5);
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(1);renderer.setSize(W,H);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xfff7ed,0x646b83,2.1));
const key=new THREE.DirectionalLight(0xffe2c1,2.6);key.position.set(-4,9,8);key.castShadow=true;scene.add(key);
const fill=new THREE.DirectionalLight(0x9bc9ff,1.1);fill.position.set(5,4,-6);scene.add(fill);
const mat=(c,r=.85)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const M={
 wall:mat('#eee4d8'),wallDark:mat('#c9bcae'),floor:mat('#776f6a'),carpet:mat('#9d8e85'),
 seat:mat('#345d8c'),seatLight:mat('#4c79a7'),seatDark:mat('#203f68'),
 orange:mat('#f28b2d'),yellow:mat('#ffd34d'),blue:mat('#24385e'),teal:mat('#38c6bd'),
 skin:mat('#fff1df'),outline:mat('#292039'),white:mat('#fffdf8'),purple:mat('#5633a2'),
 iris:mat('#3b91d4'),blush:mat('#ed9a9a'),black:mat('#211c2a'),
 window:mat('#8ed0ef',.32),metal:mat('#b8b3ad')
};
function box(parent,w,h,d,material,x,y,z,bevel=.04){
 const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
 mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
function rounded(parent,w,h,d,r,material,x,y,z){
 const shape=new THREE.Shape();shape.moveTo(-w/2+r,-h/2);shape.lineTo(w/2-r,-h/2);shape.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);shape.lineTo(w/2,h/2-r);shape.quadraticCurveTo(w/2,h/2,w/2-r,h/2);shape.lineTo(-w/2+r,h/2);shape.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);shape.lineTo(-w/2,-h/2+r);shape.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
 const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.025,bevelThickness:.025});g.translate(0,0,-d/2);
 const mesh=new THREE.Mesh(g,material);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
function sphere(parent,rx,ry,rz,material,x,y,z,segments=24){
 const m=new THREE.Mesh(new THREE.SphereGeometry(1,segments,18),material);m.scale.set(rx,ry,rz);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;
}

// Airplane cabin shell, aisle and overhead bins.
box(scene,13,.28,27,M.floor,0,-.16,-7);
box(scene,13,.12,27,M.carpet,0,.02,-7);
box(scene,13,.28,27,M.wall,0,6.4,-7);
box(scene,.25,6.5,27,M.wall,-6.25,3.1,-7);
box(scene,.25,6.5,27,M.wall,6.25,3.1,-7);
box(scene,12,.22,27,M.wallDark,0,6.05,-7);
for(let side of [-1,1]){
 box(scene,1.05,.42,25,M.wallDark,side*5.55,5.5,-7);
 for(let row=0;row<6;row++){
  const z=2-row*3.3;
  const frame=box(scene,.12,1.3,1.65,M.wallDark,side*6.08,3.75,z);
  const win=box(scene,.08,1.08,1.4,M.window,side*6.0,3.75,z);
 }
}
// Ceiling lights.
for(let z=3;z>-18;z-=3.2){
 box(scene,.16,.07,1.1,mat('#fff3ce'),-2.9,6.18,z);
 box(scene,.16,.07,1.1,mat('#fff3ce'),2.9,6.18,z);
}
// Seat rows receding into cabin, leaving a center aisle.
function makeSeat(x,z,color){
 const group=new THREE.Group();scene.add(group);
 rounded(group,1.42,1.85,.48,.22,mat(color),0,1.5,0);
 rounded(group,1.34,.22,.95,.12,M.seatDark,0,.62,.23);
 rounded(group,1.18,.28,.58,.1,M.seatLight,0,.92,.32);
 box(group,.12,.8,.85,M.metal,-.73,1.05,.1);
 box(group,.12,.8,.85,M.metal,.73,1.05,.1);
 group.position.set(x,0,z);return group;
}
for(let row=0;row<5;row++){
 const z=1-row*3.15;
 for(const x of [-4.15,-2.55,2.55,4.15]) makeSeat(x,z,row%2?'#385e88':'#31547d');
}

// Flat graphic passenger characters: simple outlined discs layered in 3D space.
function makePassenger(x,z,shirt,scale=1,kind='calm'){
 const g=new THREE.Group();scene.add(g);g.position.set(x,0.55,z);g.scale.setScalar(scale);
 rounded(g,.9,1.0,.18,.24,M.outline,0,1.25,0);
 rounded(g,.82,.94,.2,.22,mat(shirt),0,1.27,.035);
 sphere(g,.64,.63,.16,M.outline,0,2.42,.02);
 sphere(g,.59,.58,.16,M.skin,0,2.42,.07);
 // simple expressive eyes and brows
 for(const ex of [-.2,.2]){
  rounded(g,.13,.075,.045,.03,M.outline,ex,2.49,.22);
  rounded(g,.19,.045,.04,.02,M.outline,ex,2.72,.22);
 }
 if(kind==='worried'){
  sphere(g,.09,.11,.04,M.blush,-.39,2.25,.19);sphere(g,.09,.11,.04,M.blush,.39,2.25,.19);
  rounded(g,.18,.045,.04,.02,M.outline,0,2.19,.23);
 }else{
  rounded(g,.19,.035,.04,.015,M.outline,0,2.2,.23);
 }
 // hair cap / accessory
 sphere(g,.58,.17,.17,M.outline,0,2.91,.0);
 return g;
}
const passengers=[];
passengers.push(makePassenger(-3.35,-3.7,'#e2a35b',.83));
passengers.push(makePassenger(3.35,-3.8,'#477fa8',.82,'worried'));
passengers.push(makePassenger(-1.65,-7.0,'#b77b9b',.72));
passengers.push(makePassenger(1.65,-7.0,'#d7a34e',.72,'worried'));
passengers.push(makePassenger(-3.3,-10.2,'#4c987b',.65));
passengers.push(makePassenger(3.3,-10.2,'#9c75b7',.65));

// Max hero in foreground, with thick dark outlines and flat facial layers.
const max=new THREE.Group();scene.add(max);max.position.set(0,0.12,3.0);
rounded(max,1.55,1.75,.34,.34,M.outline,0,1.55,0);
rounded(max,1.43,1.62,.36,.31,M.orange,0,1.56,.04);
// zig-zag sweater stripes on front
for(let k=0;k<3;k++){
 const pts=[];for(let j=0;j<=8;j++)pts.push(new THREE.Vector3(-.56+j*.14,1.95-k*.37+(j%2?-.09:.09),.245));
 const curve=new THREE.CatmullRomCurve3(pts);const line=new THREE.Mesh(new THREE.TubeGeometry(curve,24,.035,6,false),M.yellow);max.add(line);
}
// legs and turquoise shoes
for(const x of [-.43,.43]){
 rounded(max,.5,.98,.38,.13,M.outline,x,.55,0);
 rounded(max,.43,.9,.4,.12,M.blue,x,.55,.04);
 rounded(max,.68,.28,.7,.12,M.outline,x,.12,.22);
 rounded(max,.61,.22,.66,.1,M.teal,x,.13,.25);
}
// arms
const arms=[];
for(const x of [-.98,.98]){
 const pivot=new THREE.Group();pivot.position.set(x,2.05,0);max.add(pivot);
 rounded(pivot,.48,1.18,.35,.2,M.outline,0,-.52,0);
 rounded(pivot,.4,1.1,.36,.18,M.orange,0,-.52,.035);
 sphere(pivot,.22,.2,.2,M.skin,0,-1.13,.05);
 arms.push(pivot);
}
// Big round head and beanie.
sphere(max,.91,.88,.29,M.outline,0,3.05,.0);
sphere(max,.84,.81,.3,M.skin,0,3.05,.045);
rounded(max,1.62,.28,.64,.12,M.outline,0,3.77,0);
rounded(max,1.52,.23,.65,.1,M.orange,0,3.79,.04);
sphere(max,.77,.35,.31,M.orange,0,3.94,-.01);
sphere(max,.16,.13,.06,M.yellow,0,3.82,.36);
// eyes, brows, cheeks
const pupils=[];
for(const x of [-.29,.29]){
 sphere(max,.17,.22,.07,M.outline,x,3.13,.32);
 sphere(max,.135,.18,.075,M.white,x,3.13,.37);
 const p=sphere(max,.07,.11,.045,M.iris,x+.025,3.12,.43);pupils.push(p);
 sphere(max,.027,.04,.02,M.white,x+.045,3.17,.47);
 rounded(max,.3,.075,.07,.03,M.outline,x,3.48,.32);
 sphere(max,.14,.075,.035,M.blush,x*1.8,2.84,.32);
}
const mouth=rounded(max,.27,.11,.07,.045,M.outline,0,2.77,.36);
// subtle foreground table / tray for aircraft context
rounded(scene,3.2,.16,1.0,.08,M.wallDark,0,2.0,4.5);

window.renderAt=(seconds)=>{
 const t=seconds;
 max.position.y=.12+Math.sin(t*2.4)*.035;
 max.rotation.y=Math.sin(t*.7)*.045;
 arms[0].rotation.z=Math.sin(t*2.1)*.08-.08;
 arms[1].rotation.z=-Math.sin(t*2.1)*.08+.08;
 passengers.forEach((p,i)=>{p.rotation.z=Math.sin(t*1.3+i)*.018;});
 // Camera gently pushes in, then shifts to a reaction framing.
 const push=Math.min(1,t/5);
 camera.position.set(Math.sin(t*.22)*.12,3.5,13.8-push*.55);
 camera.lookAt(0,2.45,-1.45);
 renderer.render(scene,camera);
};
window.renderAt(0);
