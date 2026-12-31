import * as THREE from 'three';
import './style.css';

const stage = document.querySelector('#stage');
const overlay = document.querySelector('#overlay');
const startButton = document.querySelector('#start');
const scoreEl = document.querySelector('#score');
const bestEl = document.querySelector('#best');
const headline = document.querySelector('#headline');
const message = document.querySelector('#message');
const tip = document.querySelector('#tip');
const splash = document.querySelector('#splash');
const leftButton = document.querySelector('#left');
const rightButton = document.querySelector('#right');

const scene = new THREE.Scene();
scene.background = new THREE.Color('#9bdce5');
scene.fog = new THREE.Fog('#9bdce5', 13, 34);
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
camera.position.set(0, 5.3, 10.5);
camera.lookAt(0, 1.1, 0);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
stage.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight('#eaffff', '#356477', 2.0));
const sun = new THREE.DirectionalLight('#fff4d7', 3.1);
sun.position.set(-4, 9, 6);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -9; sun.shadow.camera.right = 9;
sun.shadow.camera.top = 9; sun.shadow.camera.bottom = -9;
scene.add(sun);

const waterGeo = new THREE.PlaneGeometry(100, 100, 64, 64);
waterGeo.rotateX(-Math.PI / 2);
const waterBase = waterGeo.attributes.position.array.slice();
const water = new THREE.Mesh(waterGeo, new THREE.MeshStandardMaterial({
  color: '#1685a0', roughness: 0.24, metalness: 0.08, transparent: true, opacity: 0.94
}));
water.position.y = -0.7;
water.receiveShadow = true;
scene.add(water);

const ringMat = new THREE.MeshStandardMaterial({ color: '#e2b16f', roughness: 0.82 });
const logMat = new THREE.MeshStandardMaterial({ color: '#986038', roughness: 0.88 });
const darkWood = new THREE.MeshStandardMaterial({ color: '#603b27', roughness: 0.9 });
const log = new THREE.Group();
scene.add(log);
const cylinder = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 5.8, 32, 1, false), logMat);
cylinder.rotation.z = Math.PI / 2;
cylinder.castShadow = true;
cylinder.receiveShadow = true;
log.add(cylinder);
for (const x of [-2.91, 2.91]) {
  const end = new THREE.Mesh(new THREE.CircleGeometry(0.565, 32), darkWood);
  end.rotation.y = x < 0 ? -Math.PI / 2 : Math.PI / 2;
  end.position.x = x;
  log.add(end);
  const grain = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.018, 5, 40), ringMat);
  grain.rotation.y = x < 0 ? -Math.PI / 2 : Math.PI / 2;
  grain.position.x = x + (x < 0 ? -0.012 : 0.012);
  log.add(grain);
}
for (let i = -2; i <= 2; i++) {
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.581, 0.025, 6, 40), ringMat);
  band.rotation.y = Math.PI / 2;
  band.position.x = i * 0.95;
  log.add(band);
}
log.position.y = -0.05;

const player = new THREE.Group();
const skin = new THREE.MeshStandardMaterial({ color: '#bd7850', roughness: 0.82 });
const shirt = new THREE.MeshStandardMaterial({ color: '#f1a33f', roughness: 0.8 });
const pants = new THREE.MeshStandardMaterial({ color: '#214d69', roughness: 0.85 });
const shoes = new THREE.MeshStandardMaterial({ color: '#f3e9d4', roughness: 0.8 });
const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.48, 5, 10), shirt);
body.position.y = 0.68; body.castShadow = true; player.add(body);
const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 16), skin);
head.position.y = 1.13; head.castShadow = true; player.add(head);
const hair = new THREE.Mesh(new THREE.SphereGeometry(0.205, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.48), darkWood);
hair.position.y = 1.18; player.add(hair);
for (const side of [-1, 1]) {
  const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.34, 4, 8), pants);
  leg.position.set(side * 0.12, 0.27, 0); leg.castShadow = true; player.add(leg);
  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.24), shoes);
  foot.position.set(side * 0.12, 0.07, 0.06); player.add(foot);
  const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.38, 4, 8), skin);
  arm.position.set(side * 0.29, 0.7, 0); arm.rotation.z = side * -0.55; player.add(arm);
}
log.add(player);
player.position.set(0, 0.55, 0);

const rippleMat = new THREE.MeshBasicMaterial({ color: '#b8f5f2', transparent: true, opacity: 0.48 });
const ripples = [];
for (let i = 0; i < 7; i++) {
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.5 + i * 0.22, 0.018, 4, 80), rippleMat.clone());
  r.rotation.x = Math.PI / 2;
  r.position.set((i % 2 ? 1 : -1) * (0.6 + i * 0.18), -0.64 + i * 0.001, (i - 3) * 0.3);
  r.scale.set(1.4, 0.75, 1);
  scene.add(r); ripples.push(r);
}

const state = { mode: 'ready', time: 0, angle: 0, velocity: 0, input: 0, last: performance.now(), best: Number(localStorage.getItem('kayu-oleng-best') || 0), fall: 0 };
bestEl.innerHTML = `${state.best.toFixed(1)}<span> dtk</span>`;
let audioContext;
function beep(freq = 280, duration = 0.08, type = 'sine') {
  try {
    audioContext ||= new AudioContext();
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = type; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.055, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
    osc.connect(gain); gain.connect(audioContext.destination);
    osc.start(); osc.stop(audioContext.currentTime + duration);
  } catch {}
}
function updateScore() {
  scoreEl.innerHTML = `${state.time.toFixed(1)}<span> dtk</span>`;
}
function begin() {
  state.mode = 'playing'; state.time = 0; state.angle = (Math.random() - 0.5) * 0.06;
  state.velocity = 0; state.input = 0; state.fall = 0;
  log.rotation.x = state.angle; log.position.y = -0.05;
  player.position.set(0, 0.55, 0);
  updateScore(); tip.textContent = 'TAHAN KIRI / KANAN UNTUK MENJAGA IMBANG';
  overlay.classList.add('hidden'); splash.classList.remove('show');
  beep(440, 0.1); setTimeout(() => beep(660, 0.12), 100);
}
function endGame() {
  state.mode = 'over'; state.input = 0;
  const record = state.time > state.best;
  if (record) {
    state.best = state.time;
    localStorage.setItem('kayu-oleng-best', String(state.best));
    bestEl.innerHTML = `${state.best.toFixed(1)}<span> dtk</span>`;
  }
  headline.innerHTML = record ? 'REKOR<br /><em>BARU!</em>' : 'BYURR!<br /><em>NYEMPLUNG!</em>';
  message.textContent = record
    ? `Mantap! Kamu bertahan ${state.time.toFixed(1)} detik dan mencetak rekor baru.`
    : `Kamu bertahan ${state.time.toFixed(1)} detik. Kayunya makin liar. Coba lagi!`;
  startButton.textContent = 'COBA LAGI  ↗';
  tip.textContent = 'KAYU OLENG!';
  splash.classList.remove('show'); void splash.offsetWidth; splash.classList.add('show');
  beep(130, 0.35, 'sawtooth');
  setTimeout(() => overlay.classList.remove('hidden'), 650);
}
function setInput(value) {
  if (state.mode !== 'playing') return;
  state.input = value;
}
function bindHold(button, value) {
  button.addEventListener('pointerdown', e => { e.preventDefault(); button.classList.add('pressed'); setInput(value); });
  for (const event of ['pointerup', 'pointercancel', 'pointerleave']) button.addEventListener(event, () => {
    button.classList.remove('pressed'); if (state.input === value) setInput(0);
  });
}
bindHold(leftButton, -1); bindHold(rightButton, 1);
const keys = new Set();
window.addEventListener('keydown', e => {
  if (['ArrowLeft','ArrowRight','a','d','A','D'].includes(e.key)) e.preventDefault();
  keys.add(e.key.toLowerCase());
  if (state.mode === 'playing') state.input = keys.has('arrowleft') || keys.has('a') ? -1 : keys.has('arrowright') || keys.has('d') ? 1 : 0;
});
window.addEventListener('keyup', e => {
  keys.delete(e.key.toLowerCase());
  if (state.mode === 'playing') state.input = keys.has('arrowleft') || keys.has('a') ? -1 : keys.has('arrowright') || keys.has('d') ? 1 : 0;
});
window.addEventListener('blur', () => { keys.clear(); state.input = 0; });
startButton.addEventListener('click', begin);

function resize() {
  const w = stage.clientWidth || innerWidth, h = stage.clientHeight || innerHeight;
  camera.aspect = w / h; camera.position.z = w < 560 ? 12.5 : 10.5;
  camera.position.y = w < 560 ? 5.8 : 5.3;
  camera.lookAt(0, 1.05, 0); camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}
new ResizeObserver(resize).observe(stage); resize();

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min((now - state.last) / 1000, 0.04);
  state.last = now;
  const t = now / 1000;
  const pos = waterGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = waterBase[i * 3], z = waterBase[i * 3 + 2];
    pos.array[i * 3 + 1] = Math.sin(x * 0.42 + t * 1.1) * 0.045 + Math.cos(z * 0.5 - t * 0.8) * 0.035;
  }
  pos.needsUpdate = true; waterGeo.computeVertexNormals();
  ripples.forEach((r, i) => { r.material.opacity = 0.2 + Math.sin(t * 1.8 + i) * 0.12; r.scale.setScalar(1 + ((t * 0.12 + i * 0.13) % 0.22)); });
  if (state.mode === 'playing') {
    state.time += dt;
    const difficulty = 1 + Math.min(state.time / 42, 1.8);
    const wobble = Math.sin(t * (1.3 + difficulty * 0.3)) * 0.22 + Math.sin(t * 2.4) * 0.1;
    const gravity = Math.sin(state.angle) * (1.05 + difficulty * 0.22);
    state.velocity += (state.input * 2.5 * difficulty + wobble - gravity) * dt;
    state.velocity *= Math.pow(0.965, dt * 60);
    state.angle += state.velocity * dt;
    state.angle = THREE.MathUtils.clamp(state.angle, -1.75, 1.75);
    log.rotation.x = state.angle;
    player.rotation.z = -state.input * 0.18 + Math.sin(t * 3.1) * 0.025;
    player.rotation.x = -state.angle * 0.12;
    updateScore();
    if (Math.abs(state.angle) > 1.18 || Math.abs(state.velocity) > 2.55) endGame();
  } else if (state.mode === 'ready') {
    log.rotation.x = Math.sin(t * 0.8) * 0.035;
    player.rotation.z = Math.sin(t * 1.4) * 0.025;
  } else if (state.mode === 'over') {
    state.fall += dt;
    log.rotation.x += Math.sign(log.rotation.x || 1) * dt * 0.55;
    log.position.y = -0.05 - Math.min(state.fall * 0.65, 0.5);
    player.rotation.z += dt * 0.5;
  }
  camera.position.x = Math.sin(t * 0.12) * 0.16;
  renderer.render(scene, camera);
}
requestAnimationFrame(animate);
