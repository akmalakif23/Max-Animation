import * as THREE from 'three';

const W = 720, H = 1280;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#8cc9f2');
scene.fog = new THREE.Fog('#8cc9f2', 18, 42);

const camera = new THREE.PerspectiveCamera(34, W / H, 0.1, 100);
camera.position.set(0, 3.3, 11.8);
camera.lookAt(0, 2.15, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xeaf7ff, 0x53627e, 2.0));
const sun = new THREE.DirectionalLight(0xffedcf, 3.1);
sun.position.set(-5, 9, 7);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);
const rim = new THREE.DirectionalLight(0x75baff, 1.1);
rim.position.set(5, 4, -5);
scene.add(rim);

const mat = (color, roughness = 0.82) => new THREE.MeshStandardMaterial({ color, roughness });
const M = {
  orange: mat('#f28b2d'), orangeDark: mat('#cf6420'), yellow: mat('#ffd34d'),
  blue: mat('#20365f'), turquoise: mat('#36c9c0'), skin: mat('#ffd2b5'),
  white: mat('#fffdf7'), iris: mat('#258bd5', 0.35), black: mat('#20202b'),
  blush: mat('#ee9995'), ground: mat('#d8e5ed'), road: mat('#596b7e'),
  window: mat('#b8e5f7', 0.4), buildingA: mat('#e8a96d'), buildingB: mat('#8cafd0'),
  leaf: mat('#4d9c70'), trunk: mat('#79533c')
};

function roundedBlock(width, height, depth, radius, material) {
  const s = new THREE.Shape();
  const x = -width / 2, y = -height / 2, r = Math.min(radius, width / 2, height / 2);
  s.moveTo(x + r, y);
  s.lineTo(x + width - r, y); s.quadraticCurveTo(x + width, y, x + width, y + r);
  s.lineTo(x + width, y + height - r); s.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  s.lineTo(x + r, y + height); s.quadraticCurveTo(x, y + height, x, y + height - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.05, depth - 0.08), bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: 0.04, bevelThickness: 0.04, curveSegments: 6 });
  g.translate(0, 0, -depth / 2 + 0.04);
  const mesh = new THREE.Mesh(g, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
function add(mesh, parent, x, y, z) { mesh.position.set(x, y, z); parent.add(mesh); return mesh; }
function sphere(parent, scale, material, x, y, z) {
  const o = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), material);
  o.scale.set(...scale); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o;
}

// Environment: a colorful, simplified 3D town street with depth.
const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), M.ground);
ground.rotation.x = -Math.PI / 2; ground.position.y = -0.05; ground.receiveShadow = true; scene.add(ground);
const road = new THREE.Mesh(new THREE.PlaneGeometry(60, 5), M.road);
road.rotation.x = -Math.PI / 2; road.position.set(0, -0.025, -7); scene.add(road);
for (let i = -2; i <= 2; i++) {
  const dash = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.025, 0.12), M.yellow);
  dash.position.set(i * 3.2, 0.01, -7); scene.add(dash);
}
function building(x, z, w, h, material) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 1.5), material);
  b.position.set(x, h / 2 - 0.02, z); b.castShadow = true; b.receiveShadow = true; scene.add(b);
  for (let yy = 1.1; yy < h - 0.4; yy += 1.05) {
    for (let xx = -w / 2 + 0.45; xx < w / 2 - 0.2; xx += 0.85) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.035), M.window);
      win.position.set(x + xx, yy, z + 0.77); scene.add(win);
    }
  }
}
building(-5.2, -9, 3.0, 7.5, M.buildingA);
building(-1.8, -10, 2.7, 5.5, M.buildingB);
building(5.1, -9.5, 3.1, 8.2, M.buildingB);
building(1.8, -11, 2.4, 5.0, M.buildingA);
function tree(x, z) {
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.5, 8), M.trunk);
  trunk.position.set(x, 0.75, z); trunk.castShadow = true; scene.add(trunk);
  sphere(scene, [0.72, 0.8, 0.65], M.leaf, x, 1.85, z);
  sphere(scene, [0.52, 0.55, 0.5], mat('#66b77d'), x - 0.38, 2.1, z + 0.08);
}
tree(-3.8, -4.8); tree(4.1, -5.4);

// Max: stylized blocky-cartoon 2.5D hero. Facial features and limbs are separate for animation.
const max = new THREE.Group();
scene.add(max);
const torso = new THREE.Group(); max.add(torso);
const body = add(roundedBlock(1.05, 1.18, 0.62, 0.19, M.orange), torso, 0, 1.48, 0);
const zig = new THREE.Group(); torso.add(zig);
for (let row = 0; row < 3; row++) {
  const points = [];
  for (let j = 0; j <= 8; j++) points.push(new THREE.Vector3(-0.43 + j * 0.108, 1.82 - row * 0.28 + (j % 2 ? -0.065 : 0.065), 0.326));
  const curve = new THREE.CatmullRomCurve3(points);
  const line = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.027, 6, false), M.yellow);
  zig.add(line);
}

// Head and signature orange beanie.
const head = new THREE.Group(); max.add(head);
add(roundedBlock(1.22, 1.08, 0.78, 0.28, M.skin), head, 0, 2.55, 0);
const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.61, 0.64, 0.48, 32, 1), M.orange);
hat.position.set(0, 3.18, 0); hat.castShadow = true; head.add(hat);
const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.67, 0.67, 0.13, 32), M.orangeDark);
brim.position.set(0, 2.98, 0); head.add(brim);
const badge = new THREE.Mesh(new THREE.CircleGeometry(0.13, 24), M.yellow);
badge.position.set(0, 3.18, 0.646); head.add(badge);
const badgeDot = sphere(head, [0.045, 0.045, 0.025], M.orangeDark, 0, 3.18, 0.67);

// Eyes, brows, cheeks and a toothless smile.
const eyes = [];
for (const x of [-0.25, 0.25]) {
  sphere(head, [0.19, 0.235, 0.075], M.white, x, 2.61, 0.402);
  const pupil = sphere(head, [0.09, 0.125, 0.045], M.iris, x + 0.025, 2.59, 0.468);
  sphere(head, [0.032, 0.045, 0.02], M.white, x + 0.045, 2.64, 0.505);
  eyes.push(pupil);
  const brow = add(roundedBlock(0.28, 0.065, 0.06, 0.03, M.orangeDark), head, x, 2.91, 0.42);
  brow.rotation.z = x < 0 ? 0.08 : -0.08;
}
sphere(head, [0.15, 0.075, 0.035], M.blush, -0.48, 2.32, 0.37);
sphere(head, [0.15, 0.075, 0.035], M.blush, 0.48, 2.32, 0.37);
const mouth = add(roundedBlock(0.22, 0.055, 0.045, 0.025, M.black), head, 0, 2.29, 0.405);

// Pivoted arms with orange sleeves and turquoise cuffs.
function limb(parent, x, y, length, material, width = 0.28) {
  const pivot = new THREE.Group(); pivot.position.set(x, y, 0); parent.add(pivot);
  add(roundedBlock(width, length, 0.34, 0.12, material), pivot, 0, -length / 2, 0);
  return pivot;
}
const armL = limb(max, -0.69, 1.98, 0.82, M.orange, 0.31);
const armR = limb(max, 0.69, 1.98, 0.82, M.orange, 0.31);
for (const arm of [armL, armR]) {
  sphere(arm, [0.18, 0.17, 0.17], M.skin, 0, -0.87, 0.02);
  const cuff = add(roundedBlock(0.33, 0.15, 0.36, 0.06, M.yellow), arm, 0, -0.72, 0);
}
const legL = limb(max, -0.29, 0.94, 0.82, M.blue, 0.34);
const legR = limb(max, 0.29, 0.94, 0.82, M.blue, 0.34);
for (const [leg, x] of [[legL,-0.29],[legR,0.29]]) {
  const shoe = add(roundedBlock(0.46, 0.25, 0.62, 0.09, M.turquoise), leg, 0, -0.86, 0.13);
  shoe.rotation.x = -0.05;
}

// Soft contact shadow under the character.
const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.95, 40), new THREE.MeshBasicMaterial({ color: 0x52657a, transparent: true, opacity: 0.18 }));
shadow.rotation.x = -Math.PI / 2; shadow.position.set(0, 0.012, 0); scene.add(shadow);

window.renderAt = (seconds) => {
  const t = seconds;
  const walk = Math.sin(t * Math.PI * 2 * 1.25);
  max.position.y = Math.abs(Math.sin(t * Math.PI * 2 * 1.25)) * 0.08;
  max.position.x = Math.sin(t * 1.1) * 0.12;
  torso.rotation.z = Math.sin(t * 2.5) * 0.025;
  head.rotation.z = Math.sin(t * 1.7) * 0.035;
  armL.rotation.z = walk * 0.32 - 0.08;
  armR.rotation.z = -walk * 0.32 + 0.08;
  legL.rotation.z = -walk * 0.22;
  legR.rotation.z = walk * 0.22;
  camera.position.x = Math.sin(t * 0.45) * 0.22;
  camera.lookAt(0, 2.05, -0.2);
  renderer.render(scene, camera);
};
window.renderAt(0);
