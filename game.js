import * as THREE from 'three';

const wrap = document.querySelector('#canvas-wrap');
const overlay = document.querySelector('#overlay');
const title = document.querySelector('#overlay-title');
const eyebrow = document.querySelector('#eyebrow-text');
const copy = document.querySelector('#overlay-copy');
const startButton = document.querySelector('#start-button');
const buttonLabel = document.querySelector('#button-label');
const scoreText = document.querySelector('#score');
const bestText = document.querySelector('#best');
const bestFooter = document.querySelector('#best-footer');
const toast = document.querySelector('#toast');
const soundButton = document.querySelector('#sound-button');

const scene = new THREE.Scene();
scene.background = new THREE.Color('#070b16');
scene.fog = new THREE.Fog('#070b16', 30, 118);
const camera = new THREE.PerspectiveCamera(54, 1, 0.1, 180);
camera.position.set(0, 5.2, 10.5);
camera.lookAt(0, 1, -12);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
wrap.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight('#a9dfff', '#111325', 2.1));
const keyLight = new THREE.DirectionalLight('#ffffff', 2.4);
keyLight.position.set(-5, 12, 8);
keyLight.castShadow = true;
scene.add(keyLight);
const cyanLight = new THREE.PointLight('#38eaff', 27, 38, 2);
cyanLight.position.set(-5, 3, -15);
scene.add(cyanLight);
const pinkLight = new THREE.PointLight('#ff3d8e', 23, 36, 2);
pinkLight.position.set(6, 3, -25);
scene.add(pinkLight);

const materials = {
  road: new THREE.MeshStandardMaterial({ color: '#111a2c', roughness: 0.8, metalness: 0.15 }),
  ground: new THREE.MeshStandardMaterial({ color: '#080d19', roughness: 1 }),
  cyan: new THREE.MeshStandardMaterial({ color: '#64f6ff', emissive: '#1ab8d1', emissiveIntensity: 1.3, metalness: 0.35, roughness: 0.25 }),
  pink: new THREE.MeshStandardMaterial({ color: '#ff4c9a', emissive: '#b51559', emissiveIntensity: 1.15, metalness: 0.28, roughness: 0.3 }),
  yellow: new THREE.MeshStandardMaterial({ color: '#ffe66d', emissive: '#c88700', emissiveIntensity: 0.9, metalness: 0.2, roughness: 0.35 }),
  dark: new THREE.MeshStandardMaterial({ color: '#202a40', metalness: 0.4, roughness: 0.45 }),
  white: new THREE.MeshStandardMaterial({ color: '#e9f7ff', emissive: '#8bbfff', emissiveIntensity: 0.4, metalness: 0.2, roughness: 0.25 })
};
const boxGeometry = new THREE.BoxGeometry(1, 1, 1);
const laneX = [-2.4, 0, 2.4];
const floor = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), materials.ground);
floor.rotation.x = -Math.PI / 2;
floor.position.set(0, -0.46, -50);
floor.receiveShadow = true;
scene.add(floor);
const road = new THREE.Mesh(new THREE.PlaneGeometry(12, 180), materials.road);
road.rotation.x = -Math.PI / 2;
road.position.set(0, -0.4, -68);
road.receiveShadow = true;
scene.add(road);

function box(w, h, d, material, x, y, z, parent = scene) {
  const mesh = new THREE.Mesh(boxGeometry, material);
  mesh.scale.set(w, h, d);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

const roadMarkers = [];
for (const x of [-1.2, 1.2]) {
  for (let i = 0; i < 30; i++) roadMarkers.push(box(0.035, 0.018, 2.4, materials.white, x, -0.385, -140 + i * 5.2));
}
for (const x of [-5.8, 5.8]) box(0.09, 0.07, 180, x < 0 ? materials.cyan : materials.pink, x, -0.34, -68);

const city = [];
const buildingMats = [new THREE.MeshStandardMaterial({ color: '#111a2e', emissive: '#14335c', emissiveIntensity: 0.45, metalness: 0.35, roughness: 0.65 }), new THREE.MeshStandardMaterial({ color: '#15152b', emissive: '#401b48', emissiveIntensity: 0.35, metalness: 0.3, roughness: 0.65 })];
for (let side of [-1, 1]) {
  for (let i = 0; i < 12; i++) {
    const group = new THREE.Group();
    const h = 4 + Math.random() * 12;
    const w = 3 + Math.random() * 4;
    const d = 4 + Math.random() * 8;
    const b = new THREE.Mesh(boxGeometry, buildingMats[(i + (side > 0 ? 1 : 0)) % 2]);
    b.scale.set(w, h, d); b.position.y = h / 2 - 0.45; b.castShadow = true; group.add(b);
    const trimMat = side < 0 ? materials.cyan : materials.pink;
    const trim = new THREE.Mesh(boxGeometry, trimMat);
    trim.scale.set(w + 0.05, 0.045, 0.08); trim.position.set(0, h * 0.7, d / 2 + 0.035); group.add(trim);
    group.position.set(side * (9 + Math.random() * 7), -0.4, -130 + i * 13 + Math.random() * 5);
    group.userData.depth = d;
    scene.add(group); city.push(group);
  }
}

const player = new THREE.Group();
const runner = new THREE.Group();
player.add(runner);
const torso = box(0.72, 0.86, 0.46, materials.dark, 0, 1.12, 0, runner);
torso.material = new THREE.MeshStandardMaterial({ color: '#15263c', metalness: 0.55, roughness: 0.32 });
box(0.56, 0.16, 0.5, materials.cyan, 0, 1.25, 0.25, runner);
const head = new THREE.Mesh(new THREE.SphereGeometry(0.31, 16, 12), materials.white);
head.position.set(0, 1.83, 0); head.castShadow = true; runner.add(head);
const visor = box(0.43, 0.12, 0.08, materials.cyan, 0, 1.86, 0.27, runner);
const legs = [];
for (const x of [-0.2, 0.2]) {
  const leg = box(0.22, 0.62, 0.25, materials.dark, x, 0.39, 0, runner);
  legs.push(leg);
  box(0.27, 0.14, 0.4, x < 0 ? materials.cyan : materials.pink, x, 0.1, 0.06, runner);
}
for (const x of [-0.48, 0.48]) {
  const arm = box(0.18, 0.64, 0.2, materials.dark, x, 1.14, 0, runner);
  arm.rotation.z = x < 0 ? -0.12 : 0.12;
}
player.position.set(0, 0, 1.2);
scene.add(player);

const obstacles = [];
const coins = [];
const clock = new THREE.Clock();
const state = { mode: 'ready', lane: 1, laneTarget: 1, speed: 22, elapsed: 0, distance: 0, spawnTimer: 1.1, coinTimer: 2.2, jump: 0, slide: 0, best: Number(localStorage.getItem('neonDashBest') || 0), toastTimer: 0, sound: false };

function makeObstacle(lane, type, z) {
  const group = new THREE.Group();
  group.position.set(laneX[lane], 0, z);
  if (type === 'block') {
    box(1.35, 1.65, 1.05, materials.dark, 0, 0.83, 0, group);
    box(1.38, 0.09, 1.08, materials.pink, 0, 1.65, 0, group);
    box(0.12, 0.36, 0.09, materials.yellow, -0.31, 0.84, 0.54, group);
    box(0.12, 0.36, 0.09, materials.yellow, 0.31, 0.84, 0.54, group);
  } else if (type === 'hurdle') {
    box(1.55, 0.58, 0.42, materials.dark, 0, 0.33, 0, group);
    box(1.58, 0.09, 0.46, materials.yellow, 0, 0.64, 0, group);
    for (const x of [-0.55, 0.55]) box(0.09, 0.58, 0.46, materials.dark, x, 0.33, 0, group);
  } else {
    box(1.7, 0.3, 0.55, materials.dark, 0, 1.88, 0, group);
    box(1.75, 0.1, 0.6, materials.pink, 0, 1.73, 0, group);
    for (const x of [-0.72, 0.72]) box(0.12, 1.85, 0.5, materials.dark, x, 0.93, 0, group);
  }
  scene.add(group);
  obstacles.push({ group, lane, type, scored: false });
}

function makeCoinLine(lane, z, count = 4) {
  for (let i = 0; i < count; i++) {
    const group = new THREE.Group();
    const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), materials.yellow);
    orb.castShadow = true;
    group.add(orb);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.025, 6, 20), materials.cyan);
    halo.rotation.y = Math.PI / 2; group.add(halo);
    group.position.set(laneX[lane], 1.15, z - i * 2.4);
    scene.add(group); coins.push(group);
  }
}

function formatScore(value) { return String(Math.floor(value)).padStart(4, '0'); }
function setBest(value) {
  state.best = value;
  localStorage.setItem('neonDashBest', String(value));
  bestText.textContent = formatScore(value);
  bestFooter.textContent = formatScore(value);
}
setBest(state.best);

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  state.toastTimer = 1.1;
}

function startGame() {
  for (const item of obstacles) scene.remove(item.group);
  for (const item of coins) scene.remove(item);
  obstacles.length = 0; coins.length = 0;
  state.mode = 'playing'; state.lane = 1; state.laneTarget = 1; state.speed = 22;
  state.elapsed = 0; state.distance = 0; state.spawnTimer = 0.9; state.coinTimer = 1.7;
  state.jump = 0; state.slide = 0; player.position.set(0, 0, 1.2); runner.scale.set(1, 1, 1);
  scoreText.textContent = '0000';
  overlay.classList.add('hidden');
  renderer.domElement.focus?.();
}

function endGame() {
  if (state.mode !== 'playing') return;
  state.mode = 'over';
  const score = Math.floor(state.distance);
  const record = score > state.best;
  if (record) setBest(score);
  eyebrow.textContent = record ? 'NEW PERSONAL BEST' : 'RUN COMPLETE';
  title.innerHTML = `Run<br /><span>${formatScore(score)}</span>`;
  copy.textContent = record ? 'A new record. The city remembers your name.' : 'The streets are still out there. One more run?';
  buttonLabel.textContent = 'RUN IT BACK';
  overlay.classList.remove('hidden');
}

function moveLane(direction) {
  if (state.mode !== 'playing') return;
  state.laneTarget = THREE.MathUtils.clamp(state.laneTarget + direction, 0, 2);
}
function jump() {
  if (state.mode === 'playing' && state.jump <= 0.02 && state.slide <= 0) state.jump = 0.82;
}
function slide() {
  if (state.mode === 'playing' && state.slide <= 0 && state.jump <= 0.15) state.slide = 0.7;
}
function action(actionName) {
  if (actionName === 'left') moveLane(-1);
  else if (actionName === 'right') moveLane(1);
  else if (actionName === 'jump') jump();
  else if (actionName === 'slide') slide();
}

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' '].includes(key)) event.preventDefault();
  if (key === 'arrowleft' || key === 'a') action('left');
  else if (key === 'arrowright' || key === 'd') action('right');
  else if (key === 'arrowup' || key === 'w' || key === ' ') action('jump');
  else if (key === 'arrowdown' || key === 's') action('slide');
  else if (key === 'enter' && state.mode !== 'playing') startGame();
});
startButton.addEventListener('click', startGame);
document.querySelectorAll('.mobile-controls [data-action]').forEach((button) => {
  button.addEventListener('pointerdown', (event) => { event.preventDefault(); action(button.dataset.action); });
});
soundButton.addEventListener('click', () => {
  state.sound = !state.sound;
  soundButton.querySelector('.sound-state').textContent = state.sound ? 'ON' : 'OFF';
  soundButton.title = state.sound ? 'Sound is on' : 'Sound is off';
  showToast(state.sound ? 'SOUND ENABLED' : 'SOUND OFF');
});

let lastSpawnLane = -1;
function spawnHazard() {
  const lane = Math.floor(Math.random() * 3);
  const choices = ['block', 'hurdle', 'gate'];
  let type = choices[Math.floor(Math.random() * choices.length)];
  if (lane === lastSpawnLane && Math.random() < 0.68) type = Math.random() < 0.5 ? 'hurdle' : 'gate';
  makeObstacle(lane, type, -88);
  lastSpawnLane = lane;
  if (Math.random() < 0.55) {
    const otherLanes = [0, 1, 2].filter((candidate) => candidate !== lane);
    makeCoinLine(otherLanes[Math.floor(Math.random() * otherLanes.length)], -58, 3 + Math.floor(Math.random() * 3));
  }
}

function resize() {
  const width = wrap.clientWidth;
  const height = wrap.clientHeight;
  if (!width || !height) return;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.fov = width < 600 ? 59 : 54;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
new ResizeObserver(resize).observe(wrap);
resize();

function update(dt) {
  const time = clock.elapsedTime;
  if (state.mode === 'playing') {
    state.elapsed += dt;
    state.speed = Math.min(42, 22 + state.elapsed * 0.48);
    state.distance += dt * state.speed * 0.55;
    scoreText.textContent = formatScore(state.distance);
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnHazard();
      state.spawnTimer = Math.max(0.72, 1.35 - state.elapsed * 0.008) * (0.8 + Math.random() * 0.42);
    }
    state.coinTimer -= dt;
    if (state.coinTimer <= 0) {
      const lane = Math.floor(Math.random() * 3);
      makeCoinLine(lane, -70, 5);
      state.coinTimer = 3.2 + Math.random() * 2.4;
    }
    const moveSpeed = Math.min(1, dt * 12);
    player.position.x = THREE.MathUtils.lerp(player.position.x, laneX[state.laneTarget], moveSpeed);
    state.lane = state.laneTarget;
    if (state.jump > 0) {
      state.jump = Math.max(0, state.jump - dt);
      const progress = 1 - state.jump / 0.82;
      player.position.y = Math.sin(progress * Math.PI) * 1.8;
    } else player.position.y = 0;
    if (state.slide > 0) state.slide = Math.max(0, state.slide - dt);
    const squish = state.slide > 0 ? 0.56 : 1;
    runner.scale.y = THREE.MathUtils.lerp(runner.scale.y, squish, dt * 14);
    runner.position.y = state.slide > 0 ? 0.35 : 0;
    runner.rotation.z = THREE.MathUtils.lerp(runner.rotation.z, (laneX[state.laneTarget] - player.position.x) * -0.07, dt * 8);
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const item = obstacles[i];
      item.group.position.z += state.speed * dt;
      if (Math.abs(item.group.position.z - player.position.z) < 0.95 && Math.abs(item.group.position.x - player.position.x) < 0.9) {
        const escaped = item.type === 'hurdle' ? state.jump > 0.2 : item.type === 'gate' ? state.slide > 0.1 : false;
        if (!escaped) { endGame(); break; }
        if (!item.scored) { item.scored = true; state.distance += 8; showToast('CLEAN DODGE +8'); }
      }
      if (item.group.position.z > 12) { scene.remove(item.group); obstacles.splice(i, 1); }
    }
    for (let i = coins.length - 1; i >= 0; i--) {
      const coin = coins[i];
      coin.position.z += state.speed * dt;
      coin.rotation.y += dt * 2.8;
      coin.children[0].rotation.y += dt * 1.7;
      if (Math.abs(coin.position.z - player.position.z) < 1.05 && Math.abs(coin.position.x - player.position.x) < 0.9 && Math.abs(coin.position.y - (player.position.y + 1.15)) < 1.3) {
        scene.remove(coin); coins.splice(i, 1); state.distance += 25; showToast('ENERGY +25'); continue;
      }
      if (coin.position.z > 12) { scene.remove(coin); coins.splice(i, 1); }
    }
    if (state.toastTimer > 0) { state.toastTimer -= dt; if (state.toastTimer <= 0) toast.classList.remove('show'); }
    player.position.y += Math.sin(time * 10) * 0.014;
  } else {
    player.position.y = Math.sin(time * 1.5) * 0.06;
    runner.rotation.y = Math.sin(time * 0.55) * 0.06;
    for (const item of coins) item.rotation.y += dt * 1.4;
  }
  for (const marker of roadMarkers) {
    if (state.mode === 'playing') marker.position.z += state.speed * dt;
    if (marker.position.z > 12) marker.position.z -= 156;
  }
  for (const building of city) {
    if (state.mode === 'playing') building.position.z += state.speed * dt * 0.75;
    if (building.position.z > 18) building.position.z -= 156;
  }
  const cameraTargetX = state.mode === 'playing' ? player.position.x * 0.22 : 0;
  camera.position.x = THREE.MathUtils.lerp(camera.position.x, cameraTargetX, dt * 2);
  camera.lookAt(cameraTargetX * 0.45, 1.05, -12);
  cyanLight.position.z = -15 + Math.sin(time * 0.6) * 5;
  pinkLight.position.z = -25 + Math.cos(time * 0.5) * 6;
}

function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.05);
  update(dt);
  renderer.render(scene, camera);
}
frame();
