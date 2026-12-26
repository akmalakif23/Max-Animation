import * as THREE from 'three';

const scene = new THREE.Scene();
scene.background = new THREE.Color('#a9d7f5');
scene.fog = new THREE.Fog('#a9d7f5', 12, 30);

const camera = new THREE.PerspectiveCamera(35, 720/1280, 0.1, 100);
camera.position.set(0, 2.2, 9);
camera.lookAt(0, 1.5, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(720, 1280);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff, 0x667799, 2));
const key = new THREE.DirectionalLight(0xffffff, 2.5);
key.position.set(-3, 7, 5);
key.castShadow = true;
scene.add(key);

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(30, 30),
  new THREE.MeshStandardMaterial({ color: '#e9edf2', roughness: 1 })
);
floor.rotation.x = -Math.PI/2;
floor.position.y = -0.02;
floor.receiveShadow = true;
scene.add(floor);

// Temporary stylized 2.5D stand-in. Replace with the approved Max character model.
const max = new THREE.Group();
scene.add(max);
const orange = new THREE.MeshStandardMaterial({ color: '#f28a27', roughness: 0.8 });
const yellow = new THREE.MeshStandardMaterial({ color: '#ffd34e', roughness: 0.8 });
const blue = new THREE.MeshStandardMaterial({ color: '#172c55', roughness: 0.9 });
const turquoise = new THREE.MeshStandardMaterial({ color: '#32c6bd', roughness: 0.8 });
const skin = new THREE.MeshStandardMaterial({ color: '#ffd1b2', roughness: 0.9 });
const eyeWhite = new THREE.MeshStandardMaterial({ color: '#ffffff' });
const iris = new THREE.MeshStandardMaterial({ color: '#318bd5' });

function sphere(name, scale, material, position) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), material);
  mesh.name = name;
  mesh.scale.set(...scale);
  mesh.position.set(...position);
  mesh.castShadow = true;
  max.add(mesh);
  return mesh;
}
sphere('body', [0.68,0.85,0.42], orange, [0,1.05,0]);
sphere('head', [0.78,0.76,0.68], skin, [0,2.15,0]);
sphere('beanie', [0.78,0.34,0.68], orange, [0,2.77,0]);
sphere('beanieBadge', [0.15,0.12,0.04], yellow, [0,2.76,0.66]);
sphere('eyeL', [0.13,0.18,0.07], eyeWhite, [-0.28,2.24,0.61]);
sphere('eyeR', [0.13,0.18,0.07], eyeWhite, [0.28,2.24,0.61]);
sphere('irisL', [0.065,0.10,0.035], iris, [-0.26,2.22,0.68]);
sphere('irisR', [0.065,0.10,0.035], iris, [0.30,2.22,0.68]);
sphere('cheekL', [0.13,0.08,0.035], new THREE.MeshStandardMaterial({color:'#ed9990'}), [-0.48,1.98,0.59]);
sphere('cheekR', [0.13,0.08,0.035], new THREE.MeshStandardMaterial({color:'#ed9990'}), [0.48,1.98,0.59]);
sphere('legL', [0.22,0.55,0.23], blue, [-0.32,0.15,0]);
sphere('legR', [0.22,0.55,0.23], blue, [0.32,0.15,0]);
sphere('shoeL', [0.29,0.15,0.38], turquoise, [-0.32,-0.25,0.12]);
sphere('shoeR', [0.29,0.15,0.38], turquoise, [0.32,-0.25,0.12]);

window.renderAt = (seconds) => {
  max.position.y = 0.08 + Math.sin(seconds * 3.2) * 0.06;
  max.rotation.y = Math.sin(seconds * 0.8) * 0.12;
  camera.position.x = Math.sin(seconds * 0.35) * 0.18;
  camera.lookAt(0, 1.5, 0);
  renderer.render(scene, camera);
};
window.renderAt(0);
