import * as THREE from 'three';
import { CITIES, PAINT_COLORS, PARTS, ROUTES, computePlaneStats } from './parts.js?v=20270101';
import { buildPlaneMesh } from './planeBuilder.js?v=20270101';
import { buildRouteRings, buildWorld } from './world.js?v=20270101';
import { ASSET_MANIFEST, loadOptionalTexture } from './assets.js?v=20270101';

// Spielzustand
const state = {
  mode: 'hangar', // 'hangar' | 'flight'
  cameraMode: 'chase', // 'chase' (Taste 1) | 'cockpit' (Taste 2)
  money: 500,
  xp: 0,
  currentCityId: 'muenchen',
  visitedCities: ['muenchen'],
  gameOver: false,
  levelComplete: false,
  ownedParts: {
    fuselage: ['compact'],
    wings: ['short'],
    engine: ['prop'],
    tail: ['classic'],
  },
  fleet: [
    {
      id: 1,
      name: 'Flugzeug 1',
      role: 'Passagier',
      config: {
        fuselage: 'compact',
        wings: 'short',
        engine: 'prop',
        tail: 'classic',
        color: '#38bdf8',
      },
    },
  ],
  activePlaneId: 1,
  config: {
    fuselage: 'compact',
    wings: 'short',
    engine: 'prop',
    tail: 'classic',
    color: '#38bdf8',
  },
  flight: {
    speed: 0,
    throttle: 0,
    fuel: 100,
    altitude: 0,
    heading: 0, // Radiant, 0 = -Z
    pitch: 0,
    roll: 0,
    airborne: false,
    landedOnRunway: false,
    destinationId: 'frankfurt',
    flightRewardClaimed: false,
  },
};

// Eingabe
const keys = {};
window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (e.code === 'Digit1' && state.mode === 'flight') {
    state.cameraMode = 'chase';
    if (elCockpit) elCockpit.style.display = 'none';
    if (planeMesh) planeMesh.visible = true;
    showToast('Außenansicht (1)');
  }
  if (e.code === 'Digit2' && state.mode === 'flight') {
    state.cameraMode = 'cockpit';
    if (elCockpit) elCockpit.style.display = 'flex';
    if (planeMesh) planeMesh.visible = false;
    showToast('Cockpit-Ansicht (2)');
  }
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
    e.preventDefault();
  }
});
window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

// Three.js Setup
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0xbae6fd, 220, 750);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.5, 1600);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

// Beleuchtung
scene.add(new THREE.HemisphereLight(0xffffff, 0x3b82f6, 0.95));
const sun = new THREE.DirectionalLight(0xfffbeb, 1.1);
sun.position.set(80, 160, 60);
scene.add(sun);

// Optionales Himmelsbild laden
loadOptionalTexture(THREE, 'skyTexture').then((tex) => {
  if (tex) {
    tex.mapping = THREE.EquirectangularReflectionMapping;
    scene.background = tex;
  }
});

// Hangar-Podest
const hangarGroup = new THREE.Group();
const pedestal = new THREE.Mesh(
  new THREE.CylinderGeometry(8.5, 9.2, 0.6, 32),
  new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.3 })
);
pedestal.position.y = -2.0;
hangarGroup.add(pedestal);
scene.add(hangarGroup);

let planeMesh = null;
let worldGroup = null;
let runwayZones = [];
let colliders = [];
let routeRingsGroup = null;
let routeRings = [];
let airFuelPickups = [];

const SAVE_KEY = 'flughafensimulator_save_v1';

function getSaveData() {
  return {
    money: state.money,
    xp: state.xp,
    currentCityId: state.currentCityId,
    visitedCities: state.visitedCities,
    ownedParts: state.ownedParts,
    fleet: state.fleet,
    activePlaneId: state.activePlaneId,
    config: state.config,
  };
}

function applySaveData(data) {
  if (!data || typeof data !== 'object') return false;
  if (typeof data.money === 'number') state.money = data.money;
  if (typeof data.xp === 'number') state.xp = data.xp;
  if (typeof data.currentCityId === 'string') {
    const migration = { alpenstadt: 'muenchen', seestadt: 'frankfurt', metropole: 'berlin' };
    state.currentCityId = migration[data.currentCityId] || data.currentCityId;
  }
  if (Array.isArray(data.visitedCities) && data.visitedCities.length > 0) {
    state.visitedCities = Array.from(new Set([...data.visitedCities, state.currentCityId]));
  } else {
    state.visitedCities = [state.currentCityId];
  }
  if (data.ownedParts && typeof data.ownedParts === 'object') {
    state.ownedParts = {
      fuselage: Array.isArray(data.ownedParts.fuselage) ? data.ownedParts.fuselage : ['compact'],
      wings: Array.isArray(data.ownedParts.wings) ? data.ownedParts.wings : ['short'],
      engine: Array.isArray(data.ownedParts.engine) ? data.ownedParts.engine : ['prop'],
      tail: Array.isArray(data.ownedParts.tail) ? data.ownedParts.tail : ['classic'],
    };
  }
  if (data.config && typeof data.config === 'object') {
    state.config = { ...state.config, ...data.config };
  }
  if (Array.isArray(data.fleet) && data.fleet.length > 0) {
    state.fleet = data.fleet;
    state.activePlaneId = data.activePlaneId || state.fleet[0].id;
    const active = state.fleet.find((p) => p.id === state.activePlaneId) || state.fleet[0];
    state.config = { ...active.config };
  } else {
    state.fleet = [{ id: 1, name: 'Flugzeug 1', role: 'Passagier', config: { ...state.config } }];
    state.activePlaneId = 1;
  }
  return true;
}

function saveProgress() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(getSaveData()));
  } catch (e) {
    // localStorage ggf. blockiert
  }
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) applySaveData(JSON.parse(raw));
  } catch (e) {
    // ungültiger Speicherstand -> ignorieren
  }
}

loadProgress();

// UI-Elemente
const elMoney = document.getElementById('money-display');
const elXp = document.getElementById('xp-display');
const elCity = document.getElementById('city-display');
const elGameOver = document.getElementById('gameover-overlay');
const elGameOverReason = document.getElementById('gameover-reason');
const elCrashFlash = document.getElementById('crash-flash');
let crashParticles = [];
let cameraShakeTimer = 0;

function triggerCrashEffect(reason) {
  state.flight.speed = 0;
  state.flight.throttle = 0;
  state.gameOver = true;
  cameraShakeTimer = 0.45;
  if (elCrashFlash) {
    elCrashFlash.classList.add('active');
    setTimeout(() => elCrashFlash.classList.remove('active'), 320);
  }
  // Einfache 3D-Explosionspartikel + Explosions-Sprite am Flugzeug
  if (planeMesh) {
    const pos = planeMesh.position.clone();
    if (explosionTex) {
      const boom = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: explosionTex, transparent: true, depthWrite: false })
      );
      boom.position.copy(pos);
      boom.scale.set(22, 22, 1);
      scene.add(boom);
      crashParticles.push({ mesh: boom, vx: 0, vy: 4, vz: 0, life: 0.75 });
    }
    for (let i = 0; i < 18; i++) {
      const p = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 1.4, 1.4),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xf97316 : 0xfacc15 })
      );
      p.position.copy(pos);
      scene.add(p);
      crashParticles.push({
        mesh: p,
        vx: (Math.random() - 0.5) * 42,
        vy: Math.random() * 28 + 6,
        vz: (Math.random() - 0.5) * 42,
        life: 0.9,
      });
    }
  }
  elGameOverReason.textContent = reason;
  elGameOver.style.display = 'flex';
}
const elBtnRetry = document.getElementById('btn-retry');
const elBtnGameOverHangar = document.getElementById('btn-gameover-hangar');
const elLevelComplete = document.getElementById('levelcomplete-overlay');
const elLevelCompleteText = document.getElementById('levelcomplete-text');
const elBtnNextLevel = document.getElementById('btn-next-level');
const elBtnCompleteHangar = document.getElementById('btn-complete-hangar');
const elCockpit = document.getElementById('cockpit-overlay');
const elCockpitFrameImg = document.getElementById('cockpit-frame-img');
const elCpSpeed = document.getElementById('cp-speed');
const elCpAlt = document.getElementById('cp-alt');
const elCpThrottle = document.getElementById('cp-throttle');
const elCpThrottleFill = document.getElementById('cp-throttle-fill');
const elCpHorizon = document.getElementById('cp-horizon');
const elCpYoke = document.getElementById('cp-yoke');

// Optionales Cockpit-Bild laden, falls vorhanden
const cpImgTest = new Image();
cpImgTest.onload = () => {
  elCockpitFrameImg.src = 'assets/images/cockpit_frame.png';
  elCockpitFrameImg.style.display = 'block';
};
cpImgTest.src = 'assets/images/cockpit_frame.png';
const elHangarPanel = document.getElementById('hangar-panel');
const elHud = document.getElementById('flight-hud');
const elToast = document.getElementById('toast');
const elPartsContainer = document.getElementById('parts-container');
const elColorsContainer = document.getElementById('colors-container');
const elStats = document.getElementById('plane-stats');
const elBtnFly = document.getElementById('btn-fly');
const elBtnHangar = document.getElementById('btn-hangar');
const elBtnRefuel = document.getElementById('btn-refuel');
const elCompass = document.getElementById('compass-widget');
const elCompassArrow = document.getElementById('compass-arrow');
const elCompassLabel = document.getElementById('compass-label');
const elMinimap = document.getElementById('minimap');
const elWorldmapOverlay = document.getElementById('worldmap-overlay');
const elWorldmapCanvas = document.getElementById('worldmap-canvas');
const elBtnCloseWorldmap = document.getElementById('btn-close-worldmap');
const worldmapCtx = elWorldmapCanvas ? elWorldmapCanvas.getContext('2d') : null;

const worldmapBgImg = new Image();
worldmapBgImg.src = 'assets/images/worldmap_bg.png';
let explosionTex = null;
loadOptionalTexture(THREE, 'explosionSprite').then((tex) => { explosionTex = tex; });

function renderMapToCanvas(ctx, w, h, big = false) {
  if (!ctx || !planeMesh) return;
  ctx.clearRect(0, 0, w, h);

  // Neutraler Karten-Hintergrund mit feinem Raster (exakte Positionen!)
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, w, h);
  if (big) {
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    for (let gx = 0; gx < w; gx += 48) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
    }
    for (let gy = 0; gy < h; gy += 48) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
    }
  }

  // Welt-Grenzen für alle 30 Flughäfen (inkl. Kanada, Argentinien, Südafrika, Antarktika, China, Australien)
  const minX = -3250;
  const maxX = 4150;
  const minZ = -2450;
  const maxZ = 3950;
  const pad = big ? 28 : 12;
  const toMap = (x, z) => ({
    mx: pad + ((x - minX) / (maxX - minX)) * (w - pad * 2),
    my: pad + ((z - minZ) / (maxZ - minZ)) * (h - pad * 2),
  });

  // Ozeane zeichnen
  ctx.fillStyle = 'rgba(2, 132, 199, 0.35)';
  [
    { x: -1650, z: 200, w: 920, d: 4600 },
    { x: 300, z: -2650, w: 5400, d: 1100 },
    { x: 350, z: 1620, w: 3200, d: 760 },
    { x: 2650, z: 2350, w: 2800, d: 1600 },
    { x: 4250, z: -300, w: 1600, d: 5200 },
  ].forEach((o) => {
    const p1 = toMap(o.x - o.w / 2, o.z - o.d / 2);
    const p2 = toMap(o.x + o.w / 2, o.z + o.d / 2);
    ctx.fillRect(p1.mx, p1.my, p2.mx - p1.mx, p2.my - p1.my);
  });

  // Aktive Route
  const start = getCity(state.currentCityId);
  const dest = getCity(state.flight.destinationId);
  ctx.save();
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
  ctx.lineWidth = big ? 2.5 : 1.5;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  const sPt = toMap(start.x, start.z);
  ctx.moveTo(sPt.mx, sPt.my);
  routeRings.forEach((r) => {
    const p = toMap(r.x, r.z);
    ctx.lineTo(p.mx, p.my);
  });
  const dPt = toMap(dest.x, dest.z);
  ctx.lineTo(dPt.mx, dPt.my);
  ctx.stroke();
  ctx.restore();

  // Städte
  CITIES.forEach((c) => {
    const p = toMap(c.x, c.z);
    const isStart = c.id === state.currentCityId;
    const isDest = c.id === state.flight.destinationId;
    const isVisited = state.visitedCities.includes(c.id);
    if (isDest || isStart) {
      ctx.strokeStyle = isDest ? '#facc15' : '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.mx, p.my, big ? 9 : 6.5, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = isDest ? '#facc15' : (isStart ? '#38bdf8' : (isVisited ? '#4ade80' : '#e2e8f0'));
    ctx.beginPath();
    ctx.arc(p.mx, p.my, big ? 5 : 3.2, 0, Math.PI * 2);
    ctx.fill();

    if (big || isDest || isStart) {
      ctx.fillStyle = isDest ? '#fef08a' : (isStart ? '#7dd3fc' : '#e2e8f0');
      ctx.font = big ? (isDest ? 'bold 12px system-ui' : '11px system-ui') : 'bold 10px system-ui';
      ctx.fillText(c.name.split(' ')[0], p.mx + (big ? 8 : 6), p.my + 3);
    }
  });

  // Flugzeug-Position (roter Pfeil)
  const pl = toMap(planeMesh.position.x, planeMesh.position.z);
  ctx.save();
  ctx.translate(pl.mx, pl.my);
  ctx.rotate(-state.flight.heading);
  ctx.fillStyle = '#ef4444';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, big ? -10 : -7);
  ctx.lineTo(big ? 7 : 5, big ? 8 : 5.5);
  ctx.lineTo(0, big ? 3.5 : 2.5);
  ctx.lineTo(big ? -7 : -5, big ? 8 : 5.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

elMinimap?.addEventListener('click', () => {
  if (elWorldmapOverlay) {
    elWorldmapOverlay.style.display = 'flex';
    renderMapToCanvas(worldmapCtx, elWorldmapCanvas.width, elWorldmapCanvas.height, true);
  }
});
elBtnCloseWorldmap?.addEventListener('click', () => {
  if (elWorldmapOverlay) elWorldmapOverlay.style.display = 'none';
});
const elMobileControls = document.getElementById('mobile-controls');
const elBtnMobileCam = document.getElementById('btn-mobile-cam');
const isTouchDevice = () => window.matchMedia('(hover: none) and (pointer: coarse)').matches || window.innerWidth <= 900;

document.querySelectorAll('.touch-btn[data-key]').forEach((btn) => {
  const code = btn.getAttribute('data-key');
  const press = (e) => { e.preventDefault(); keys[code] = true; };
  const release = (e) => { e.preventDefault(); keys[code] = false; };
  btn.addEventListener('pointerdown', press);
  btn.addEventListener('pointerup', release);
  btn.addEventListener('pointercancel', release);
  btn.addEventListener('pointerleave', release);
});

elBtnMobileCam?.addEventListener('click', () => {
  if (state.mode !== 'flight') return;
  if (state.cameraMode === 'chase') {
    state.cameraMode = 'cockpit';
    if (elCockpit) elCockpit.style.display = 'flex';
    if (planeMesh) planeMesh.visible = false;
  } else {
    state.cameraMode = 'chase';
    if (elCockpit) elCockpit.style.display = 'none';
    if (planeMesh) planeMesh.visible = true;
  }
});
const minimapCtx = elMinimap ? elMinimap.getContext('2d') : null;

function drawMinimap() {
  if (!minimapCtx || !planeMesh) return;
  const w = elMinimap.width;
  const h = elMinimap.height;
  minimapCtx.clearRect(0, 0, w, h);

  // Welt-Grenzen für erweiterte Weltkarte (20 Städte inkl. New York, Rio, Dubai, Tokio)
  const minX = -2550;
  const maxX = 3650;
  const minZ = -2400;
  const maxZ = 2400;
  const toMap = (x, z) => ({
    mx: 12 + ((x - minX) / (maxX - minX)) * (w - 24),
    my: 12 + ((z - minZ) / (maxZ - minZ)) * (h - 24),
  });

  // Nordsee oben andeuten
  minimapCtx.fillStyle = 'rgba(2, 132, 199, 0.38)';
  minimapCtx.fillRect(0, 0, w, 22);

  // Ländergrenzen auf der Minimap
  minimapCtx.save();
  minimapCtx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  minimapCtx.lineWidth = 1;
  minimapCtx.setLineDash([2, 2]);
  const mapBorders = [
    [[-640, -900], [-660, -450], [-560, 0], [-420, 360]],
    [[-420, 360], [0, 420], [420, 440], [520, 160]],
    [[240, 620], [640, 720], [1080, 640]],
    [[-1500, -960], [-820, -960]],
  ];
  mapBorders.forEach((pts) => {
    minimapCtx.beginPath();
    pts.forEach(([x, z], i) => {
      const p = toMap(x, z);
      if (i === 0) minimapCtx.moveTo(p.mx, p.my);
      else minimapCtx.lineTo(p.mx, p.my);
    });
    minimapCtx.stroke();
  });
  minimapCtx.restore();

  // Route (gestrichelte Linie über Ringe zum Ziel)
  const start = getCity(state.currentCityId);
  const dest = getCity(state.flight.destinationId);
  minimapCtx.save();
  minimapCtx.strokeStyle = 'rgba(250, 204, 21, 0.75)';
  minimapCtx.lineWidth = 2;
  minimapCtx.setLineDash([4, 4]);
  minimapCtx.beginPath();
  const sPt = toMap(start.x, start.z);
  minimapCtx.moveTo(sPt.mx, sPt.my);
  routeRings.forEach((r) => {
    const p = toMap(r.x, r.z);
    minimapCtx.lineTo(p.mx, p.my);
  });
  const dPt = toMap(dest.x, dest.z);
  minimapCtx.lineTo(dPt.mx, dPt.my);
  minimapCtx.stroke();
  minimapCtx.restore();

  // Checkpoint-Ringe
  routeRings.forEach((r) => {
    const p = toMap(r.x, r.z);
    minimapCtx.fillStyle = r.passed ? '#22c55e' : '#38bdf8';
    minimapCtx.beginPath();
    minimapCtx.arc(p.mx, p.my, 3, 0, Math.PI * 2);
    minimapCtx.fill();
  });

  // Städte zeichnen
  CITIES.forEach((c) => {
    const p = toMap(c.x, c.z);
    const isDest = c.id === state.flight.destinationId;
    if (isDest) {
      minimapCtx.strokeStyle = '#facc15';
      minimapCtx.lineWidth = 2;
      minimapCtx.beginPath();
      minimapCtx.arc(p.mx, p.my, 7.5, 0, Math.PI * 2);
      minimapCtx.stroke();
    }
    minimapCtx.fillStyle = isDest ? '#facc15' : '#e2e8f0';
    minimapCtx.beginPath();
    minimapCtx.arc(p.mx, p.my, isDest ? 4.5 : 3.2, 0, Math.PI * 2);
    minimapCtx.fill();

    minimapCtx.fillStyle = isDest ? '#fef08a' : '#cbd5e1';
    minimapCtx.font = isDest ? 'bold 10px system-ui' : '9px system-ui';
    minimapCtx.fillText(c.name.split(' ')[0], p.mx + 7, p.my + 3);
  });

  // Spieler-Flugzeug (Pfeil)
  const pl = toMap(planeMesh.position.x, planeMesh.position.z);
  minimapCtx.save();
  minimapCtx.translate(pl.mx, pl.my);
  minimapCtx.rotate(-state.flight.heading);
  minimapCtx.fillStyle = '#4ade80';
  minimapCtx.beginPath();
  minimapCtx.moveTo(0, -6);
  minimapCtx.lineTo(4.5, 5);
  minimapCtx.lineTo(0, 2.5);
  minimapCtx.lineTo(-4.5, 5);
  minimapCtx.closePath();
  minimapCtx.fill();
  minimapCtx.restore();
}
const elPurchaseBar = document.getElementById('purchase-bar');
const elPurchaseText = document.getElementById('purchase-text');
const elBtnConfirmBuy = document.getElementById('btn-confirm-buy');
const elBtnCancelBuy = document.getElementById('btn-cancel-buy');
const elFleetList = document.getElementById('fleet-list');
const elBtnBuyPlane = document.getElementById('btn-buy-plane');
const elBtnBuyHeli = document.getElementById('btn-buy-heli');
const elBoardingWidget = document.getElementById('boarding-widget');
const elBoardingLabel = document.getElementById('boarding-label');
const elBoardingFill = document.getElementById('boarding-fill');
const elPlaneRoleSelect = document.getElementById('plane-role-select');
let pendingPurchase = null; // { cat, part }

function getActivePlane() {
  return state.fleet.find((p) => p.id === state.activePlaneId) || state.fleet[0];
}

function getRoleMultiplier() {
  const role = getActivePlane()?.role || 'Passagier';
  if (role === 'VIP') return 1.5;
  if (role === 'Fracht') return 1.25;
  return 1.0;
}

function syncActivePlaneConfig() {
  const active = getActivePlane();
  if (active) active.config = { ...state.config };
}

function renderFleetUI() {
  if (!elFleetList) return;
  elFleetList.innerHTML = '';
  state.fleet.forEach((plane) => {
    const btn = document.createElement('button');
    const isActive = plane.id === state.activePlaneId;
    btn.className = isActive ? 'btn-primary' : 'btn-secondary';
    btn.style.padding = '4px 8px';
    btn.style.fontSize = '11px';
    btn.textContent = `${plane.name} (${plane.role})`;
    btn.onclick = async () => {
      syncActivePlaneConfig();
      state.activePlaneId = plane.id;
      state.config = { ...plane.config };
      pendingPurchase = null;
      elPurchaseBar.style.display = 'none';
      elBtnFly.disabled = false;
      elBtnFly.style.opacity = '1';
      saveProgress();
      renderFleetUI();
      renderHangarUI();
      await rebuildPlane();
    };
    elFleetList.appendChild(btn);
  });
  if (elPlaneRoleSelect) {
    elPlaneRoleSelect.value = getActivePlane()?.role || 'Passagier';
  }
}

elBtnBuyPlane?.addEventListener('click', async () => {
  const cost = 12500;
  if (state.money < cost) {
    showToast(`Nicht genug Geld für ein neues Flugzeug (${cost} € benötigt).`);
    return;
  }
  syncActivePlaneConfig();
  state.money -= cost;
  const newId = Date.now();
  const num = state.fleet.length + 1;
  const newPlane = {
    id: newId,
    name: `Flugzeug ${num}`,
    role: 'Passagier',
    config: {
      fuselage: 'compact',
      wings: 'short',
      engine: 'prop',
      tail: 'classic',
      color: '#f59e0b',
    },
  };
  state.fleet.push(newPlane);
  state.activePlaneId = newId;
  state.config = { ...newPlane.config };
  saveProgress();
  updateTopBar();
  renderFleetUI();
  renderHangarUI();
  await rebuildPlane();
  showToast(`${newPlane.name} gekauft & zur Flotte hinzugefügt!`);
});

elBtnBuyHeli?.addEventListener('click', async () => {
  const cost = 15000;
  if (state.money < cost) {
    showToast(`Nicht genug Geld für einen Hubschrauber (${cost} € benötigt).`);
    return;
  }
  syncActivePlaneConfig();
  state.money -= cost;
  const newId = Date.now();
  const num = state.fleet.length + 1;
  const newHeli = {
    id: newId,
    name: `Heli ${num}`,
    role: 'VIP',
    config: {
      vehicleType: 'helicopter',
      fuselage: 'compact',
      wings: 'short',
      engine: 'prop',
      tail: 'classic',
      color: '#ef4444',
    },
  };
  state.fleet.push(newHeli);
  state.activePlaneId = newId;
  state.config = { ...newHeli.config };
  saveProgress();
  updateTopBar();
  renderFleetUI();
  renderHangarUI();
  await rebuildPlane();
  showToast(`${newHeli.name} gekauft! Kann in der Luft schweben & auf Helipads landen!`);
});

elPlaneRoleSelect?.addEventListener('change', () => {
  const active = getActivePlane();
  if (!active) return;
  active.role = elPlaneRoleSelect.value;
  saveProgress();
  renderFleetUI();
  renderStats();
});
const elBtnExportSave = document.getElementById('btn-export-save');
const elBtnImportSave = document.getElementById('btn-import-save');
const elInputImportSave = document.getElementById('input-import-save');
const elDestSelect = document.getElementById('dest-select');
const elBtnRandomDest = document.getElementById('btn-random-dest');
const elCitiesChecklist = document.getElementById('cities-checklist');
const elVisitedCount = document.getElementById('visited-count');
const elTotalCities = document.getElementById('total-cities');
const elLevelCompleteTitle = document.getElementById('levelcomplete-title');
const elLogo = document.getElementById('game-logo');

// Spielstand als lokale JSON-Datei speichern
elBtnExportSave.addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(getSaveData(), null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'flughafensimulator_save.json';
  a.click();
  URL.revokeObjectURL(url);
  showToast('Spielstand als Datei gespeichert!');
});

// Spielstand aus lokaler JSON-Datei laden
elBtnImportSave.addEventListener('click', () => elInputImportSave.click());
elInputImportSave.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (applySaveData(parsed)) {
        saveProgress();
        updateTopBar();
        renderHangarUI();
        await rebuildPlane();
        showToast('Spielstand erfolgreich geladen!');
      }
    } catch {
      showToast('Ungültige Speicherdatei.');
    }
  };
  reader.readAsText(file);
  elInputImportSave.value = '';
});

// Optionales Logo anzeigen, falls vorhanden
const imgTest = new Image();
imgTest.onload = () => {
  elLogo.src = ASSET_MANIFEST.logo.path;
  elLogo.style.display = 'block';
};
imgTest.src = ASSET_MANIFEST.logo.path;

let toastTimer = null;
function showToast(msg) {
  elToast.textContent = msg;
  elToast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => elToast.classList.remove('visible'), 3200);
}

function getCity(id) {
  return CITIES.find((c) => c.id === id) || CITIES[0];
}

function updateTopBar() {
  elMoney.textContent = `${state.money} €`;
  elXp.textContent = `${state.xp} XP`;
  elCity.textContent = getCity(state.currentCityId).name;
}

function getPreviewConfig() {
  if (!pendingPurchase) return state.config;
  return { ...state.config, [pendingPurchase.cat]: pendingPurchase.part.id };
}

function renderStats() {
  const s = computePlaneStats(getPreviewConfig());
  const destId = state.flight.destinationId || CITIES.find((c) => c.id !== state.currentCityId).id;
  const dest = getCity(destId);
  const potential = s.seats * dest.ticketPrice;
  elStats.innerHTML = `
    <div><span>Max. Tempo</span><strong>${s.maxSpeed} km/h</strong></div>
    <div><span>Sitze</span><strong>${s.seats}</strong></div>
    <div><span>Auftrieb</span><strong>${s.liftFactor}</strong></div>
    <div><span>Flug-Erlös</span><strong>~${potential} €</strong></div>
  `;
}

async function rebuildPlane() {
  if (planeMesh) {
    scene.remove(planeMesh);
    hangarGroup.remove(planeMesh);
  }
  planeMesh = await buildPlaneMesh(THREE, state.mode === 'hangar' ? getPreviewConfig() : state.config);
  if (state.mode === 'hangar') {
    planeMesh.position.set(0, 0, 0);
    planeMesh.rotation.set(0, 0, 0);
    hangarGroup.add(planeMesh);
  } else {
    scene.add(planeMesh);
  }
}

function renderHangarUI() {
  const labels = {
    fuselage: 'Rumpf',
    wings: 'Tragflächen',
    engine: 'Triebwerk',
    tail: 'Leitwerk',
  };

  elPartsContainer.innerHTML = '';
  if (state.config.vehicleType === 'helicopter') {
    const info = document.createElement('div');
    info.style.padding = '12px';
    info.style.borderRadius = '10px';
    info.style.background = 'rgba(239, 68, 68, 0.15)';
    info.style.border = '1px solid rgba(239, 68, 68, 0.4)';
    info.style.fontSize = '13px';
    info.innerHTML = '<strong>🚁 Hubschrauber</strong><br/>Dieses Fahrzeug ist fest konfiguriert und kann nicht mit Flugzeugteilen upgegradet werden. Nur die Lackierung ist änderbar.';
    elPartsContainer.appendChild(info);
  } else {
  Object.keys(PARTS).forEach((cat) => {
    const section = document.createElement('div');
    section.className = 'part-section';
    const title = document.createElement('h3');
    title.textContent = labels[cat];
    section.appendChild(title);

    PARTS[cat].forEach((part) => {
      const owned = state.ownedParts[cat].includes(part.id);
      const active = state.config[cat] === part.id;
      const previewing = pendingPurchase && pendingPurchase.cat === cat && pendingPurchase.part.id === part.id;
      const btn = document.createElement('button');
      btn.className = `part-btn${active || previewing ? ' active' : ''}`;
      btn.innerHTML = `
        <div class="part-title">
          <span>${part.name}</span>
          <span class="part-price">${owned ? (active ? '✓ aktiv' : 'Besitzt') : (previewing ? 'Vorschau' : `${part.cost} €`)}</span>
        </div>
        <small>${part.desc}</small>
      `;
      btn.onclick = async () => {
        if (!owned) {
          // Erst live auf dem Flugzeug anzeigen, dann Kauf bestätigen lassen
          pendingPurchase = { cat, part };
          elPurchaseText.textContent = `Vorschau: ${part.name} (${part.cost} €)`;
          elPurchaseBar.style.display = 'block';
          elBtnFly.disabled = true;
          elBtnFly.style.opacity = '0.5';
          renderStats();
          renderHangarUI();
          await rebuildPlane();
          return;
        }
        pendingPurchase = null;
        elPurchaseBar.style.display = 'none';
        elBtnFly.disabled = false;
        elBtnFly.style.opacity = '1';
        state.config[cat] = part.id;
        syncActivePlaneConfig();
        saveProgress();
        updateTopBar();
        renderStats();
        renderHangarUI();
        await rebuildPlane();
      };
      section.appendChild(btn);
    });
    elPartsContainer.appendChild(section);
  });
  }

  elColorsContainer.innerHTML = '';
  PAINT_COLORS.forEach((c) => {
    const swatch = document.createElement('button');
    swatch.className = `color-swatch${state.config.color === c.hex ? ' active' : ''}`;
    swatch.style.backgroundColor = c.hex;
    swatch.title = c.name;
    swatch.onclick = async () => {
      state.config.color = c.hex;
      syncActivePlaneConfig();
      saveProgress();
      renderHangarUI();
      await rebuildPlane();
    };
    elColorsContainer.appendChild(swatch);
  });

  renderStats();
  renderCitiesChecklist();
  renderFleetUI();
  elDestSelect.innerHTML = '';
  const otherCities = CITIES.filter((c) => c.id !== state.currentCityId);
  otherCities.forEach((c) => {
    const routeKey = `${state.currentCityId}->${c.id}`;
    const route = ROUTES[routeKey];
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = `${c.name}${route ? ` (Level ${route.level})` : ''}`;
    elDestSelect.appendChild(opt);
  });
  if (!otherCities.some((c) => c.id === state.flight.destinationId)) {
    state.flight.destinationId = otherCities[0].id;
  }
  elDestSelect.value = state.flight.destinationId;
  const dest = getCity(state.flight.destinationId);
  elBtnFly.textContent = `Starten → ${dest.name}`;
}

function getNextUnvisitedCityId() {
  const from = getCity(state.currentCityId);
  const unvisited = CITIES.filter(
    (c) => !state.visitedCities.includes(c.id) && c.id !== state.currentCityId
  );
  if (unvisited.length === 0) return null;
  // Nächstes unbesuchtes Ziel nach Abstand sortiert wählen
  unvisited.sort(
    (a, b) => Math.hypot(a.x - from.x, a.z - from.z) - Math.hypot(b.x - from.x, b.z - from.z)
  );
  return unvisited[0].id;
}

function renderCitiesChecklist() {
  if (!elCitiesChecklist) return;
  elVisitedCount.textContent = `${state.visitedCities.length}`;
  elTotalCities.textContent = `${CITIES.length}`;
  elCitiesChecklist.innerHTML = '';
  CITIES.forEach((c) => {
    const visited = state.visitedCities.includes(c.id);
    const label = document.createElement('label');
    label.style.display = 'flex';
    label.style.alignItems = 'center';
    label.style.gap = '4px';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = visited;
    cb.disabled = true;
    const span = document.createElement('span');
    span.textContent = c.name.split(' ')[0];
    span.style.color = visited ? '#4ade80' : '#cbd5e1';
    label.append(cb, span);
    elCitiesChecklist.appendChild(label);
  });
}

elBtnRandomDest?.addEventListener('click', () => {
  const pool = CITIES.filter((c) => !state.visitedCities.includes(c.id) && c.id !== state.currentCityId);
  const fallback = CITIES.filter((c) => c.id !== state.currentCityId);
  const list = pool.length ? pool : fallback;
  const pick = list[Math.floor(Math.random() * list.length)];
  state.flight.destinationId = pick.id;
  elDestSelect.value = pick.id;
  elBtnFly.textContent = `Starten → ${pick.name}`;
  renderStats();
  showToast(`Zufälliges Ziel: ${pick.name}`);
});

elDestSelect.addEventListener('change', () => {
  state.flight.destinationId = elDestSelect.value;
  const dest = getCity(state.flight.destinationId);
  elBtnFly.textContent = `Starten → ${dest.name}`;
  renderStats();
});

async function enterFlightMode() {
  state.mode = 'flight';
  state.gameOver = false;
  state.levelComplete = false;
  elGameOver.style.display = 'none';
  elLevelComplete.style.display = 'none';
  hangarGroup.visible = false;
  if (worldGroup) worldGroup.visible = true;
  elHangarPanel.style.display = 'none';
  elHud.style.display = 'flex';
  elCompass.style.display = 'flex';
  if (elMinimap) elMinimap.style.display = 'block';
  if (elMobileControls && isTouchDevice()) elMobileControls.style.display = 'flex';
  elBtnHangar.style.display = 'inline-flex';

  const startCity = getCity(state.currentCityId);
  const destCity = getCity(elDestSelect.value || (state.currentCityId === 'alpenstadt' ? 'seestadt' : 'alpenstadt'));
  state.flight.destinationId = destCity.id;
  state.flight.flightRewardClaimed = false;

  // Checkpoint-Ringe für Kurvenflüge aufbauen
  if (routeRingsGroup) {
    scene.remove(routeRingsGroup);
    routeRingsGroup = null;
    routeRings = [];
  }
  airFuelPickups.forEach((p) => scene.remove(p.mesh));
  airFuelPickups = [];

  const routeKey = `${startCity.id}->${destCity.id}`;
  const route = ROUTES[routeKey];
  if (route && route.waypoints.length > 0) {
    const builtRings = buildRouteRings(THREE, route.waypoints);
    routeRingsGroup = builtRings.group;
    routeRings = builtRings.rings;
    scene.add(routeRingsGroup);
  }

  // Bei großen Abständen (> 500 m): Lufttank-Ring auf halber Strecke spawnen!
  const routeDist = Math.hypot(destCity.x - startCity.x, destCity.z - startCity.z);
  if (routeDist > 500) {
    const midX = (startCity.x + destCity.x) / 2;
    const midZ = (startCity.z + destCity.z) / 2;
    const fuelMesh = new THREE.Mesh(
      new THREE.TorusGeometry(15, 1.3, 10, 24),
      new THREE.MeshStandardMaterial({
        color: 0x22c55e,
        emissive: 0x16a34a,
        emissiveIntensity: 0.75,
      })
    );
    fuelMesh.position.set(midX, 58, midZ);
    scene.add(fuelMesh);
    airFuelPickups.push({ mesh: fuelMesh, x: midX, y: 58, z: midZ, used: false });
  }

  // Fokus von Buttons/Dropdown lösen, damit W/A/S/D & Pfeiltasten sofort greifen
  if (document.activeElement) document.activeElement.blur();

  // Richtung zur Zielstadt
  const dirZ = destCity.z < startCity.z ? 0 : Math.PI;
  state.flight.heading = dirZ;
  state.flight.pitch = 0;
  state.flight.roll = 0;
  state.flight.speed = 0;
  state.flight.throttle = 0;
  state.flight.fuel = 100;
  state.flight.altitude = 1.6;
  state.flight.airborne = false;
  state.flight.landedOnRunway = false;
  // Boarding-Timer (5–10 Sekunden je nach Flugzeuggröße)
  const s = computePlaneStats(state.config);
  state.flight.boardingDuration = Math.min(10, Math.max(5, Math.round(5 + s.seats / 8)));
  state.flight.boardingRemaining = state.flight.boardingDuration;
  state.flight.boardingPenaltyApplied = false;
  if (elBoardingWidget) elBoardingWidget.style.display = 'flex';

  // Nur den aktiven Zielflughafen mit Lichtstrahl markieren
  runwayZones.forEach((z) => {
    if (z.beam) z.beam.visible = z.city.id === destCity.id;
  });

  await rebuildPlane();
  planeMesh.position.set(startCity.x, 1.6, startCity.z + (dirZ === 0 ? 40 : -40));
  const levelNum = route?.level ? `Level ${route.level}: ` : '';
  const ringHint = routeRings.length ? ` Folge den ${routeRings.length} blauen Ringen!` : '';
  showToast(`${levelNum}Fliege von ${startCity.name} nach ${destCity.name}!${ringHint}`);
}

async function enterHangarMode() {
  state.mode = 'hangar';
  state.gameOver = false;
  state.levelComplete = false;
  elGameOver.style.display = 'none';
  elLevelComplete.style.display = 'none';
  elCockpit.style.display = 'none';
  if (planeMesh) planeMesh.visible = true;
  hangarGroup.visible = true;
  if (worldGroup) worldGroup.visible = false;
  elHangarPanel.style.display = 'flex';
  elHud.style.display = 'none';
  elCompass.style.display = 'none';
  if (elBoardingWidget) elBoardingWidget.style.display = 'none';
  if (elMinimap) elMinimap.style.display = 'none';
  if (elMobileControls) elMobileControls.style.display = 'none';
  elBtnHangar.style.display = 'none';
  await rebuildPlane();
  renderHangarUI();
}

elBtnConfirmBuy.addEventListener('click', async () => {
  if (!pendingPurchase) return;
  const { cat, part } = pendingPurchase;
  if (state.money < part.cost) {
    showToast(`Nicht genug Geld (${part.cost} € benötigt).`);
    return;
  }
  state.money -= part.cost;
  state.ownedParts[cat].push(part.id);
  state.config[cat] = part.id;
  syncActivePlaneConfig();
  pendingPurchase = null;
  elPurchaseBar.style.display = 'none';
  elBtnFly.disabled = false;
  elBtnFly.style.opacity = '1';
  saveProgress();
  updateTopBar();
  renderStats();
  renderHangarUI();
  await rebuildPlane();
  showToast(`${part.name} gekauft & eingebaut!`);
});

elBtnCancelBuy.addEventListener('click', async () => {
  pendingPurchase = null;
  elPurchaseBar.style.display = 'none';
  elBtnFly.disabled = false;
  elBtnFly.style.opacity = '1';
  renderStats();
  renderHangarUI();
  await rebuildPlane();
});

elBtnFly.addEventListener('click', enterFlightMode);
elBtnHangar.addEventListener('click', enterHangarMode);
elBtnRefuel.addEventListener('click', () => {
  const missing = Math.ceil(100 - state.flight.fuel);
  if (missing <= 0) {
    showToast('Tank ist bereits voll!');
    return;
  }
  const cost = Math.max(5, Math.round(missing * 0.8));
  if (state.money < cost) {
    showToast(`Nicht genug Geld zum Tanken (${cost} € benötigt).`);
    return;
  }
  state.money -= cost;
  state.flight.fuel = 100;
  saveProgress();
  updateTopBar();
  showToast(`Vollgetankt! (-${cost} €)`);
});
elBtnRetry.addEventListener('click', enterFlightMode);
elBtnGameOverHangar.addEventListener('click', enterHangarMode);
elBtnCompleteHangar.addEventListener('click', enterHangarMode);
elBtnNextLevel.addEventListener('click', () => {
  const nextId = getNextUnvisitedCityId();
  if (!nextId) {
    // Alle Flughäfen besucht -> neues Spiel starten
    state.visitedCities = [state.currentCityId];
    saveProgress();
    enterHangarMode();
    return;
  }
  elDestSelect.value = nextId;
  state.flight.destinationId = nextId;
  enterFlightMode();
});

// Welt initialisieren
(async function init() {
  const built = await buildWorld(THREE);
  worldGroup = built.world;
  runwayZones = built.runwayZones;
  colliders = built.colliders || [];
  worldGroup.visible = false;
  scene.add(worldGroup);

  updateTopBar();
  renderHangarUI();
  await rebuildPlane();
  animate();
})();

// Resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();

function updateFlight(dt) {
  if (!planeMesh || state.gameOver || state.levelComplete) return;
  const stats = computePlaneStats(state.config);
  const f = state.flight;

  // Geschwindigkeit / Schub (W = schneller, S = langsamer/Bremsen, A = starke Bremse)
  if (keys.KeyW) f.throttle = Math.min(1, f.throttle + dt * 1.2);
  if (keys.KeyS) f.throttle = Math.max(0, f.throttle - dt * 1.0);
  if (keys.KeyA) {
    f.throttle = Math.max(0, f.throttle - dt * 1.8);
    f.speed = Math.max(0, f.speed - dt * 55);
  }

  const targetSpeed = f.throttle * stats.maxSpeed;
  f.speed += (targetSpeed - f.speed) * Math.min(1, dt * (keys.KeyW ? 2.6 : keys.KeyS ? 3.0 : 1.6));

  // Boarding-Countdown (Passagiere steigen ein)
  if (f.boardingRemaining > 0 && !f.airborne) {
    f.boardingRemaining = Math.max(0, f.boardingRemaining - dt);
    const pct = Math.round((1 - f.boardingRemaining / f.boardingDuration) * 100);
    elBoardingFill.style.width = `${pct}%`;
    elBoardingLabel.textContent = `🧍 Passagiere steigen ein… (${Math.ceil(f.boardingRemaining)}s)`;
    if (f.boardingRemaining <= 0) {
      elBoardingLabel.textContent = '✅ Boarding fertig – Start frei!';
      setTimeout(() => {
        if (f.boardingRemaining <= 0 && elBoardingWidget) elBoardingWidget.style.display = 'none';
      }, 1500);
    }
  } else if (f.boardingRemaining > 0 && f.airborne && !f.boardingPenaltyApplied) {
    // Zu früh abgehoben! Strafe abziehen
    f.boardingPenaltyApplied = true;
    f.boardingRemaining = 0;
    if (elBoardingWidget) elBoardingWidget.style.display = 'none';
    state.xp = Math.max(0, state.xp - 50);
    state.money = Math.max(0, state.money - 150);
    saveProgress();
    updateTopBar();
    showToast('⚠ Zu früh abgehoben! Strafe: -50 XP & -150 €');
  }

  // Realistische Flugphysik: Flugzeuge dürfen nicht schweben (Hubschrauber schon!)
  const isHeli = state.config.vehicleType === 'helicopter';
  const MIN_AIRSPEED = isHeli ? 0 : 26;
  if (f.airborne && f.speed < MIN_AIRSPEED) {
    f.speed = MIN_AIRSPEED;
    // Zu wenig Schub -> sanfter Sinkflug (kein Hubschrauber-Schweben!)
    planeMesh.position.y -= dt * 7.5;
  }

  // D = Fluglage stabilisieren (flacht Kurvenlage & Neigung ab)
  if (keys.KeyD) {
    f.roll *= Math.max(0, 1 - dt * 6);
    f.pitch *= Math.max(0, 1 - dt * 6);
  }

  // Richtung mit Pfeiltasten (Links/Rechts = Lenken, Unten = Steigen, Oben = Sinken)
  let turnInput = 0;
  if (keys.ArrowLeft) turnInput += 1;
  if (keys.ArrowRight) turnInput -= 1;

  let pitchInput = 0;
  if (keys.ArrowDown) pitchInput += 1; // Nase hoch (Steigen)
  if (keys.ArrowUp) pitchInput -= 1;   // Nase runter (Sinken)

  f.heading += turnInput * dt * (f.airborne ? 1.2 : 0.75) * Math.min(1, f.speed / 12 + 0.15);
  if (!keys.KeyD) {
    f.roll += (turnInput * 0.55 - f.roll) * dt * 4.5;
  }

  const canTakeOff = f.speed > 26 / Math.max(0.7, stats.liftFactor);
  if (!f.airborne && canTakeOff && pitchInput > 0) {
    f.airborne = true;
  }

  if (f.airborne && !keys.KeyD) {
    const desiredPitch = Math.max(-0.42, Math.min(0.42, pitchInput * 0.42));
    f.pitch += (desiredPitch - f.pitch) * dt * 3.5 * stats.stability;
  } else if (!f.airborne) {
    f.pitch = Math.max(0, Math.min(0.18, pitchInput * 0.12));
  }

  // Bewegung
  const moveDist = f.speed * dt;
  const forwardX = -Math.sin(f.heading);
  const forwardZ = -Math.cos(f.heading);
  planeMesh.position.x += forwardX * moveDist;
  planeMesh.position.z += forwardZ * moveDist;

  if (f.airborne) {
    planeMesh.position.y += Math.sin(f.pitch) * moveDist * 1.15;
    // Leichter Schwerkraft-Effekt bei zu wenig Geschwindigkeit
    if (f.speed < 20) planeMesh.position.y -= dt * (20 - f.speed) * 0.55;
  }

  // Spritverbrauch (je mehr Schub, desto mehr Verbrauch)
  f.fuel = Math.max(0, f.fuel - dt * (0.35 + f.throttle * 2.1) * stats.fuelRate);
  if (f.fuel <= 0 && !f.flightRewardClaimed) {
    f.speed = 0;
    f.throttle = 0;
    state.gameOver = true;
    elGameOverReason.textContent = 'Kein Sprit mehr übrig!';
    elGameOver.style.display = 'flex';
    return;
  }

  // Luftbetankung prüfen (grüner Tank-Ring auf langen Strecken > 500 m)
  airFuelPickups.forEach((fp) => {
    if (fp.used) return;
    fp.mesh.rotation.y += dt * 1.2;
    const d = Math.hypot(
      planeMesh.position.x - fp.x,
      planeMesh.position.y - fp.y,
      planeMesh.position.z - fp.z
    );
    if (d < 20) {
      fp.used = true;
      fp.mesh.visible = false;
      f.fuel = 100;
      showToast('⛽ In der Luft aufgetankt! (100 % Sprit)');
    }
  });

  // Checkpoint-Ringe prüfen (Bonus-XP für Kurvenflug)
  routeRings.forEach((ring) => {
    if (ring.passed) return;
    const d = Math.hypot(
      planeMesh.position.x - ring.x,
      planeMesh.position.y - ring.y,
      planeMesh.position.z - ring.z
    );
    if (d < 17) {
      ring.passed = true;
      ring.mesh.material.color.setHex(0x22c55e);
      ring.mesh.material.emissive.setHex(0x16a34a);
      state.xp += 25;
      updateTopBar();
      showToast('Checkpoint passiert! +25 XP');
    }
  });

  // Gebäude-, Berg- & Sehenswürdigkeits-Kollision prüfen (undurchdringbar!)
  const hitBuilding =
    f.speed > 2 &&
    colliders.some(
      (c) =>
        planeMesh.position.x > c.minX &&
        planeMesh.position.x < c.maxX &&
        planeMesh.position.z > c.minZ &&
        planeMesh.position.z < c.maxZ &&
        planeMesh.position.y < c.maxY
    );
  if (hitBuilding && !f.flightRewardClaimed) {
    triggerCrashEffect('💥 Zusammenstoß mit einem Gebäude, Berg oder einer Sehenswürdigkeit!');
    return;
  }

  // Bodenkontakt / Landung prüfen
  const destZone = runwayZones.find((z) => z.city.id === f.destinationId);
  const inDest =
    destZone &&
    planeMesh.position.x >= destZone.minX &&
    planeMesh.position.x <= destZone.maxX &&
    planeMesh.position.z >= destZone.minZ &&
    planeMesh.position.z <= destZone.maxZ;

  // Auch Start-Landebahn prüfen, damit kurzes Aufsetzen beim Start kein Game Over auslöst
  const onAnyRunway = runwayZones.some(
    (z) =>
      planeMesh.position.x >= z.minX &&
      planeMesh.position.x <= z.maxX &&
      planeMesh.position.z >= z.minZ &&
      planeMesh.position.z <= z.maxZ
  );

  if (planeMesh.position.y <= 1.6) {
    planeMesh.position.y = 1.6;
    f.pitch = 0;
    f.roll = 0;

    if (f.airborne) {
      f.airborne = false;
      if (inDest && !f.flightRewardClaimed) {
        f.landedOnRunway = true;
        // Auf der Landebahn angekommen: jetzt bis zur Ziellinie rollen & abbremsen
        f.throttle = Math.min(f.throttle, 0.35);
        showToast('Aufgesetzt! Rolle bis zur Ziellinie und stoppe mit [A]/[S].');
      } else if (!onAnyRunway) {
        f.throttle = 0;
        f.speed = 0;
        state.gameOver = true;
        elGameOverReason.textContent = `Du bist neben der Landebahn von ${getCity(f.destinationId).name} gelandet.`;
        elGameOver.style.display = 'flex';
      }
    }

    // Natürliches Ausrollen auf der Landebahn
    if (f.landedOnRunway && !f.flightRewardClaimed && !keys.KeyW) {
      f.throttle = Math.max(0, f.throttle - dt * 0.65);
      f.speed = Math.max(0, f.speed - dt * 14);
    }

    // Tanken-Button nur anzeigen, wenn man langsam auf einer Landebahn steht
    elBtnRefuel.style.display = onAnyRunway && f.speed <= 6 && f.fuel < 99 ? 'inline-flex' : 'none';

    // Falls man beim Rollen von der Landebahn abkommt -> Game Over
    if (f.landedOnRunway && !f.flightRewardClaimed && !inDest) {
      f.throttle = 0;
      f.speed = 0;
      f.landedOnRunway = false;
      state.gameOver = true;
      elGameOverReason.textContent = `Du bist beim Ausrollen von der Landebahn abgekommen.`;
      elGameOver.style.display = 'flex';
    } else if (
      inDest &&
      !f.flightRewardClaimed &&
      !f.airborne &&
      f.speed <= 2.5 &&
      !keys.KeyW
    ) {
      // Komplett gestoppt auf der Ziel-Landebahn -> Level zuverlässig beenden!
      f.speed = 0;
      f.throttle = 0;
      f.landedOnRunway = false;
      f.flightRewardClaimed = true;
      const reward = Math.round(stats.seats * destZone.city.ticketPrice * getRoleMultiplier());
      const distToLine = Math.abs(planeMesh.position.z - destZone.city.z);
      let gainedXp = 10;
      let rating = 'Sicher gelandet';
      if (distToLine <= 5) {
        gainedXp = 100;
        rating = 'PERFEKTE Landung!';
      } else if (distToLine <= 15) {
        gainedXp = 60;
        rating = 'Sehr präzise!';
      } else if (distToLine <= 30) {
        gainedXp = 30;
        rating = 'Gute Landung!';
      }
      state.money += reward;
      state.xp += gainedXp;
      state.currentCityId = destZone.city.id;
      if (!state.visitedCities.includes(destZone.city.id)) {
        state.visitedCities.push(destZone.city.id);
      }
      state.levelComplete = true;
      saveProgress();
      updateTopBar();
      const nextId = getNextUnvisitedCityId();
      if (!nextId) {
        elLevelCompleteTitle.textContent = '🏆 Gewonnen!';
        elLevelCompleteText.textContent = `Du hast alle ${CITIES.length} Flughäfen besucht! Gesamt: ${state.xp} XP · ${state.money} €`;
        elBtnNextLevel.textContent = 'Neues Spiel';
      } else {
        elLevelCompleteTitle.textContent = 'Gelandet!';
        elLevelCompleteText.textContent = `${rating} (${Math.round(distToLine)} m zur Ziellinie) · +${gainedXp} XP · +${reward} €`;
        elBtnNextLevel.textContent = `Weiter → ${getCity(nextId).name}`;
      }
      elLevelComplete.style.display = 'flex';
    }
  } else {
    elBtnRefuel.style.display = 'none';
  }

  f.altitude = Math.max(0, Math.round(planeMesh.position.y - 1.6));

  // Mesh ausrichten
  planeMesh.rotation.order = 'YXZ';
  planeMesh.rotation.y = f.heading;
  planeMesh.rotation.x = f.pitch;
  planeMesh.rotation.z = f.roll;

  // Propeller / Hubschrauber-Rotoren drehen
  const props = planeMesh.userData.propellers || [];
  props.forEach((p) => {
    p.rotation.z += dt * (8 + f.speed * 0.8);
  });
  const rotors = planeMesh.userData.rotors || [];
  rotors.forEach((r) => {
    r.rotation.y += dt * 16;
  });
  const tailRotors = planeMesh.userData.tailRotors || [];
  tailRotors.forEach((r) => {
    r.rotation.x += dt * 20;
  });

  // Kamera: Außenansicht (1) oder Cockpit-Ansicht (2)
  if (state.cameraMode === 'cockpit') {
    const eyeOffset = new THREE.Vector3(0, 1.3, -1.5);
    eyeOffset.applyEuler(new THREE.Euler(f.pitch, f.heading, f.roll, 'YXZ'));
    camera.position.copy(planeMesh.position).add(eyeOffset);

    const lookOffset = new THREE.Vector3(0, 0.9, -45);
    lookOffset.applyEuler(new THREE.Euler(f.pitch, f.heading, f.roll, 'YXZ'));
    camera.lookAt(planeMesh.position.clone().add(lookOffset));

    // Cockpit-Instrumente aktualisieren
    elCpSpeed.textContent = `${Math.round(f.speed)}`;
    elCpAlt.textContent = `${f.altitude}`;
    elCpThrottle.textContent = `${Math.round(f.throttle * 100)}%`;
    elCpThrottleFill.style.height = `${Math.round(f.throttle * 100)}%`;
    elCpHorizon.style.transform = `rotate(${(-f.roll * 57.3).toFixed(1)}deg) translateY(${(f.pitch * 45).toFixed(1)}px)`;
    elCpYoke.style.transform = `rotate(${(-f.roll * 50).toFixed(1)}deg) translateY(${(f.pitch * 18).toFixed(1)}px)`;
  } else {
    const camOffset = new THREE.Vector3(0, 6.5, 19);
    camOffset.applyAxisAngle(new THREE.Vector3(0, 1, 0), f.heading);
    const targetCam = planeMesh.position.clone().add(camOffset);
    camera.position.lerp(targetCam, Math.min(1, dt * 6));
    camera.lookAt(planeMesh.position.clone().add(new THREE.Vector3(0, 1.5, 0)));
  }

  // Kompass-Richtungspfeil zum nächsten Ring oder Zielflughafen
  const dest = getCity(f.destinationId);
  const nextRing = routeRings.find((r) => !r.passed);
  const navTarget = nextRing || dest;
  const dx = navTarget.x - planeMesh.position.x;
  const dz = navTarget.z - planeMesh.position.z;
  // Zielwinkel passend zu unserer Vorwärtsrichtung (-sin(heading), -cos(heading))
  const targetAngle = Math.atan2(-dx, -dz);
  let relAngle = targetAngle - f.heading;
  while (relAngle > Math.PI) relAngle -= Math.PI * 2;
  while (relAngle < -Math.PI) relAngle += Math.PI * 2;

  // CSS rotiert im Uhrzeigersinn: wenn Ziel links ist (relAngle > 0), Pfeil nach links drehen
  const deg = (-relAngle * 180) / Math.PI;
  elCompassArrow.style.transform = `rotate(${deg.toFixed(1)}deg)`;
  const offCourse = Math.abs(relAngle) > Math.PI / 4;
  elCompassArrow.classList.toggle('off-course', offCourse);
  const targetName = nextRing ? 'Nächster Ring' : dest.name;
  const navDist = Math.round(Math.hypot(dx, dz));
  elCompassLabel.textContent = offCourse
    ? `Falsche Richtung! → ${targetName} (${navDist} m)`
    : `${targetName} (${navDist} m)`;

  // HUD aktualisieren
  const dist = Math.round(
    Math.hypot(planeMesh.position.x - dest.x, planeMesh.position.z - dest.z)
  );
  document.getElementById('hud-speed').textContent = `${Math.round(f.speed)} km/h`;
  document.getElementById('hud-throttle').textContent = `${Math.round(f.throttle * 100)}%`;
  document.getElementById('hud-alt').textContent = `${f.altitude} m`;
  document.getElementById('hud-fuel').textContent = `${Math.round(f.fuel)}%`;
  document.getElementById('hud-dest').textContent = `${dest.name} (${dist} m)`;
  if (minimapCtx) renderMapToCanvas(minimapCtx, elMinimap.width, elMinimap.height, false);
  if (elWorldmapOverlay && elWorldmapOverlay.style.display === 'flex' && worldmapCtx) {
    renderMapToCanvas(worldmapCtx, elWorldmapCanvas.width, elWorldmapCanvas.height, true);
  }
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  if (state.mode === 'hangar') {
    hangarGroup.rotation.y += dt * 0.35;
    camera.position.set(0, 5.5, 16);
    camera.lookAt(0, 0, 0);
    if (planeMesh && planeMesh.userData.propellers) {
      planeMesh.userData.propellers.forEach((p) => {
        p.rotation.z += dt * 5;
      });
    }
    if (planeMesh && planeMesh.userData.rotors) {
      planeMesh.userData.rotors.forEach((r) => {
        r.rotation.y += dt * 10;
      });
    }
    if (planeMesh && planeMesh.userData.tailRotors) {
      planeMesh.userData.tailRotors.forEach((r) => {
        r.rotation.x += dt * 14;
      });
    }
  } else {
    updateFlight(dt);
  }

  // Crash-Partikel & Kamera-Wackeln aktualisieren
  if (cameraShakeTimer > 0) {
    cameraShakeTimer = Math.max(0, cameraShakeTimer - dt);
    camera.position.x += (Math.random() - 0.5) * 2.2;
    camera.position.y += (Math.random() - 0.5) * 2.2;
  }
  for (let i = crashParticles.length - 1; i >= 0; i--) {
    const pt = crashParticles[i];
    pt.life -= dt;
    pt.mesh.position.x += pt.vx * dt;
    pt.mesh.position.y += pt.vy * dt;
    pt.mesh.position.z += pt.vz * dt;
    pt.vy -= 26 * dt;
    pt.mesh.scale.setScalar(Math.max(0.01, pt.life));
    if (pt.life <= 0) {
      scene.remove(pt.mesh);
      crashParticles.splice(i, 1);
    }
  }

  renderer.render(scene, camera);
}
