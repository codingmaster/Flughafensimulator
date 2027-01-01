import { CITIES } from './parts.js';
import { getFallbackColor, loadOptionalTexture } from './assets.js';

/**
 * Erstellt ein großes, immer zur Kamera gerichtetes Stadt-Schild in der Luft.
 */
function createCityLabelSprite(THREE, text, color) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.beginPath();
  ctx.roundRect(16, 16, 480, 96, 28);
  ctx.fill();

  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 46px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 66);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(95, 24, 1);
  return sprite;
}

/**
 * Erstellt erkennbare Low-Poly-Sehenswürdigkeiten je nach Stadt.
 */
function addLandmarkLabel(THREE, cityGroup, text, x, y, z) {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 72;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.beginPath();
  ctx.roundRect(8, 8, 368, 56, 16);
  ctx.fill();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#e0f2fe';
  ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 192, 37);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false }));
  sprite.scale.set(42, 8, 1);
  sprite.position.set(x, y, z);
  cityGroup.add(sprite);
}

function addCityLandmark(THREE, cityGroup, cityId, addCollider, cityX, cityZ) {
  const reg = (lx, lz, w, h, d) => {
    if (addCollider) addCollider(cityX, cityZ, lx, lz, w, h, d);
  };
  const label = (text, lx, ly, lz) => addLandmarkLabel(THREE, cityGroup, text, lx, ly, lz);
  if (cityId === 'berlin') {
    // Fernsehturm
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(1.6, 3.2, 78, 12),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 })
    );
    shaft.position.set(-55, 39, -35);
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(7.2, 16, 12),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.7, roughness: 0.25 })
    );
    sphere.position.set(-55, 62, -35);
    const antenna = new THREE.Mesh(
      new THREE.CylinderGeometry(0.4, 0.9, 28, 8),
      new THREE.MeshStandardMaterial({ color: 0xef4444 })
    );
    antenna.position.set(-55, 92, -35);
    cityGroup.add(shaft, sphere, antenna);
    reg(-55, -35, 14, 106, 14);
    label('Fernsehturm', -55, 114, -35);
    // Brandenburger Tor
    const gateMat = new THREE.MeshStandardMaterial({ color: 0xe7d3b0, roughness: 0.8 });
    const topBeam = new THREE.Mesh(new THREE.BoxGeometry(28, 4.5, 8), gateMat);
    topBeam.position.set(105, 16, -28);
    cityGroup.add(topBeam);
    for (let p = -10; p <= 10; p += 5) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 14, 8), gateMat);
      col.position.set(105 + p, 7, -28);
      cityGroup.add(col);
    }
    const quadriga = new THREE.Mesh(
      new THREE.BoxGeometry(6, 4.5, 4),
      new THREE.MeshStandardMaterial({ color: 0x15803d, metalness: 0.4, roughness: 0.4 })
    );
    quadriga.position.set(105, 20.5, -28);
    cityGroup.add(quadriga);
  } else if (cityId === 'muenchen') {
    // Frauenkirche (Doppeltürme mit grünen Zwiebelkuppeln)
    const brickMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.85 });
    const domeMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.5 });
    const nave = new THREE.Mesh(new THREE.BoxGeometry(16, 16, 26), brickMat);
    nave.position.set(-54, 8, -22);
    cityGroup.add(nave);
    [-4.8, 4.8].forEach((dx) => {
      const t = new THREE.Mesh(new THREE.BoxGeometry(5.5, 36, 5.5), brickMat);
      t.position.set(-54 + dx, 18, -32);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(3.4, 12, 10), domeMat);
      dome.position.set(-54 + dx, 37.5, -32);
      cityGroup.add(t, dome);
    });
  } else if (cityId === 'koeln') {
    // Kölner Dom (Zwei spitze gotische Türme)
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
    const nave = new THREE.Mesh(new THREE.BoxGeometry(16, 18, 30), stoneMat);
    nave.position.set(-56, 9, -20);
    cityGroup.add(nave);
    [-5.2, 5.2].forEach((dx) => {
      const t = new THREE.Mesh(new THREE.BoxGeometry(5.5, 38, 5.5), stoneMat);
      t.position.set(-56 + dx, 19, -32);
      const spire = new THREE.Mesh(new THREE.ConeGeometry(3.4, 24, 6), stoneMat);
      spire.position.set(-56 + dx, 50, -32);
      cityGroup.add(t, spire);
    });
  } else if (cityId === 'frankfurt') {
    // Messeturm (hoher gestufter Wolkenkratzer mit Spitze)
    const towerMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.4, roughness: 0.35 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(16, 56, 16), towerMat);
    base.position.set(-60, 28, -30);
    const mid = new THREE.Mesh(new THREE.BoxGeometry(11, 18, 11), towerMat);
    mid.position.set(-60, 65, -30);
    const pyramid = new THREE.Mesh(
      new THREE.ConeGeometry(7.2, 16, 4),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.3 })
    );
    pyramid.rotation.y = Math.PI / 4;
    pyramid.position.set(-60, 82, -30);
    cityGroup.add(base, mid, pyramid);
  } else if (cityId === 'hamburg') {
    // Elbphilharmonie (Backsteinsockel + gläserne Wellenkrone)
    const brick = new THREE.Mesh(
      new THREE.BoxGeometry(28, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.9 })
    );
    brick.position.set(-58, 8, -35);
    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(28, 18, 16),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.75, roughness: 0.15 })
    );
    glass.position.set(-58, 25, -35);
    const crown = new THREE.Mesh(
      new THREE.CylinderGeometry(8, 10, 28, 8),
      new THREE.MeshStandardMaterial({ color: 0x7dd3fc, metalness: 0.8, roughness: 0.1 })
    );
    crown.rotation.z = Math.PI / 2;
    crown.scale.set(0.45, 1, 0.9);
    crown.position.set(-58, 34, -35);
    cityGroup.add(brick, glass, crown);
  } else if (cityId === 'paris') {
    // Eiffelturm
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x78716c, metalness: 0.5, roughness: 0.5 });
    const base = new THREE.Mesh(new THREE.ConeGeometry(16, 46, 4), ironMat);
    base.rotation.y = Math.PI / 4;
    base.position.set(-60, 23, -30);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(5, 48, 4), ironMat);
    spire.rotation.y = Math.PI / 4;
    spire.position.set(-60, 62, -30);
    cityGroup.add(base, spire);
    // Arc de Triomphe
    const archMat = new THREE.MeshStandardMaterial({ color: 0xf1e5cf, roughness: 0.85 });
    const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(6, 22, 10), archMat);
    leftLeg.position.set(102, 11, -30);
    const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(6, 22, 10), archMat);
    rightLeg.position.set(116, 11, -30);
    const archTop = new THREE.Mesh(new THREE.BoxGeometry(22, 8, 11), archMat);
    archTop.position.set(109, 24, -30);
    cityGroup.add(leftLeg, rightLeg, archTop);
  } else if (cityId === 'london') {
    // Big Ben (Elizabeth Tower)
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.7 });
    const tower = new THREE.Mesh(new THREE.BoxGeometry(10, 58, 10), stoneMat);
    tower.position.set(-58, 29, -30);
    const clock = new THREE.Mesh(
      new THREE.CylinderGeometry(3.8, 3.8, 11, 16),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.4 })
    );
    clock.rotation.x = Math.PI / 2;
    clock.position.set(-58, 46, -30);
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(7.2, 18, 4),
      new THREE.MeshStandardMaterial({ color: 0x334155 })
    );
    roof.rotation.y = Math.PI / 4;
    roof.position.set(-58, 67, -30);
    cityGroup.add(tower, clock, roof);
    // Buckingham Palace (Schloss)
    const palaceMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f4, roughness: 0.65 });
    const palace = new THREE.Mesh(new THREE.BoxGeometry(44, 16, 18), palaceMat);
    palace.position.set(112, 8, -32);
    const palaceRoof = new THREE.Mesh(
      new THREE.BoxGeometry(46, 2.5, 20),
      new THREE.MeshStandardMaterial({ color: 0x334155 })
    );
    palaceRoof.position.set(112, 17, -32);
    const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 12, 6), palaceMat);
    flagPole.position.set(112, 24, -32);
    const flag = new THREE.Mesh(
      new THREE.BoxGeometry(6, 3.5, 0.3),
      new THREE.MeshStandardMaterial({ color: 0xdc2626 })
    );
    flag.position.set(115, 27.5, -32);
    cityGroup.add(palace, palaceRoof, flagPole, flag);
  } else if (cityId === 'wien') {
    // Riesenrad
    const wheel = new THREE.Mesh(
      new THREE.TorusGeometry(20, 2.2, 8, 20),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 })
    );
    wheel.position.set(-56, 28, -28);
    const stand = new THREE.Mesh(
      new THREE.ConeGeometry(12, 26, 4),
      new THREE.MeshStandardMaterial({ color: 0x475569 })
    );
    stand.position.set(-56, 13, -28);
    cityGroup.add(wheel, stand);
  } else if (cityId === 'rom') {
    // Kolosseum
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(24, 26, 18, 20, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xe7d3b0, roughness: 0.9, side: THREE.DoubleSide })
    );
    col.position.set(-58, 9, -28);
    cityGroup.add(col);
  } else if (cityId === 'newyork') {
    // Freiheitsstatue (Sockel + türkise Statue + goldene Fackel)
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(14, 18, 14),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 })
    );
    base.position.set(-62, 9, -30);
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(2.8, 4.6, 26, 8),
      new THREE.MeshStandardMaterial({ color: 0x2dd4bf, roughness: 0.5 })
    );
    body.position.set(-62, 31, -30);
    const torch = new THREE.Mesh(
      new THREE.SphereGeometry(2.4, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.85 })
    );
    torch.position.set(-58, 49, -30);
    cityGroup.add(base, body, torch);
    // Empire State Building
    const esbMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.35, roughness: 0.4 });
    const esbBase = new THREE.Mesh(new THREE.BoxGeometry(18, 52, 18), esbMat);
    esbBase.position.set(112, 26, -34);
    const esbMid = new THREE.Mesh(new THREE.BoxGeometry(12, 26, 12), esbMat);
    esbMid.position.set(112, 65, -34);
    const esbSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 2.2, 24, 8), esbMat);
    esbSpire.position.set(112, 90, -34);
    cityGroup.add(esbBase, esbMid, esbSpire);
    reg(112, -34, 18, 102, 18);
  } else if (cityId === 'amsterdam') {
    // Windmühle
    const mill = new THREE.Mesh(new THREE.CylinderGeometry(4, 7, 26, 8), new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.85 }));
    mill.position.set(-60, 13, -30);
    const sail1 = new THREE.Mesh(new THREE.BoxGeometry(22, 1.4, 0.6), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    sail1.position.set(-60, 22, -25);
    sail1.rotation.z = 0.4;
    const sail2 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 22, 0.6), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    sail2.position.set(-60, 22, -25);
    sail2.rotation.z = 0.4;
    cityGroup.add(mill, sail1, sail2);
    reg(-60, -30, 14, 26, 14);
    label('Windmühle', -60, 38, -30);
  } else if (cityId === 'zuerich') {
    // Grossmünster (Zwei weiße Türme)
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.7 });
    const nave = new THREE.Mesh(new THREE.BoxGeometry(18, 16, 26), whiteMat);
    nave.position.set(-60, 8, -26);
    cityGroup.add(nave);
    [-5.5, 5.5].forEach((dx) => {
      const t = new THREE.Mesh(new THREE.BoxGeometry(6, 36, 6), whiteMat);
      t.position.set(-60 + dx, 18, -34);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(3.6, 10, 8), new THREE.MeshStandardMaterial({ color: 0x334155 }));
      cap.position.set(-60 + dx, 41, -34);
      cityGroup.add(t, cap);
    });
    reg(-60, -30, 18, 46, 26);
    label('Grossmünster', -60, 56, -34);
  } else if (cityId === 'madrid') {
    // Puerta de Alcalá
    const mat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.8 });
    const gate = new THREE.Mesh(new THREE.BoxGeometry(34, 22, 8), mat);
    gate.position.set(-62, 11, -30);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(36, 3, 10), new THREE.MeshStandardMaterial({ color: 0x78716c }));
    roof.position.set(-62, 23.5, -30);
    cityGroup.add(gate, roof);
    reg(-62, -30, 36, 25, 10);
    label('Puerta de Alcalá', -62, 34, -30);
  } else if (cityId === 'stockholm') {
    // Stadshuset (Rotes Rathaus mit goldenem Turm)
    const brick = new THREE.Mesh(new THREE.BoxGeometry(28, 18, 18), new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.85 }));
    brick.position.set(-62, 9, -28);
    const tower = new THREE.Mesh(new THREE.BoxGeometry(7, 46, 7), new THREE.MeshStandardMaterial({ color: 0x7f1d1d }));
    tower.position.set(-50, 23, -28);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(3.2, 12, 8), new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.7 }));
    spire.position.set(-50, 52, -28);
    cityGroup.add(brick, tower, spire);
    reg(-56, -28, 30, 58, 18);
    label('Stadshuset', -50, 68, -28);
  } else if (cityId === 'athen') {
    // Parthenon (Akropolis)
    const marble = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.75 });
    const hill = new THREE.Mesh(new THREE.BoxGeometry(44, 14, 28), new THREE.MeshStandardMaterial({ color: 0xa8a29e }));
    hill.position.set(-64, 7, -30);
    const temple = new THREE.Mesh(new THREE.BoxGeometry(28, 10, 14), marble);
    temple.position.set(-64, 19, -30);
    const ped = new THREE.Mesh(new THREE.ConeGeometry(16, 6, 4), marble);
    ped.rotation.y = Math.PI / 4;
    ped.scale.set(1.2, 1, 0.7);
    ped.position.set(-64, 27, -30);
    cityGroup.add(hill, temple, ped);
    reg(-64, -30, 44, 30, 28);
    label('Akropolis', -64, 40, -30);
  } else if (cityId === 'istanbul') {
    // Hagia Sophia (Kuppel + 4 Minarette)
    const sand = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.8 });
    const domeMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.5 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(28, 16, 28), sand);
    base.position.set(-62, 8, -30);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(12, 14, 10), domeMat);
    dome.position.set(-62, 18, -30);
    cityGroup.add(base, dome);
    [[-16, -16], [16, -16], [-16, 16], [16, 16]].forEach(([dx, dz]) => {
      const min = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.5, 44, 8), sand);
      min.position.set(-62 + dx, 22, -30 + dz);
      cityGroup.add(min);
    });
    reg(-62, -30, 34, 44, 34);
    label('Hagia Sophia', -62, 54, -30);
  } else if (cityId === 'kairo') {
    // Pyramiden von Gizeh
    const pyMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.9 });
    const p1 = new THREE.Mesh(new THREE.ConeGeometry(28, 36, 4), pyMat);
    p1.rotation.y = Math.PI / 4;
    p1.position.set(-70, 18, -34);
    const p2 = new THREE.Mesh(new THREE.ConeGeometry(20, 26, 4), pyMat);
    p2.rotation.y = Math.PI / 4;
    p2.position.set(-108, 13, -10);
    const p3 = new THREE.Mesh(new THREE.ConeGeometry(13, 18, 4), pyMat);
    p3.rotation.y = Math.PI / 4;
    p3.position.set(-48, 9, 6);
    cityGroup.add(p1, p2, p3);
    reg(-70, -34, 40, 36, 40);
    label('Pyramiden von Gizeh', -70, 48, -34);
  } else if (cityId === 'dubai') {
    // Burj Khalifa
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, metalness: 0.8, roughness: 0.15 });
    const t1 = new THREE.Mesh(new THREE.BoxGeometry(16, 48, 16), glassMat);
    t1.position.set(-64, 24, -32);
    const t2 = new THREE.Mesh(new THREE.BoxGeometry(11, 38, 11), glassMat);
    t2.position.set(-64, 67, -32);
    const t3 = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 4.2, 40, 8), glassMat);
    t3.position.set(-64, 106, -32);
    cityGroup.add(t1, t2, t3);
    reg(-64, -32, 16, 126, 16);
    label('Burj Khalifa', -64, 138, -32);
  } else if (cityId === 'tokio') {
    // Tokyo Tower
    const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
    const b1 = new THREE.Mesh(new THREE.ConeGeometry(14, 44, 4), redMat);
    b1.rotation.y = Math.PI / 4;
    b1.position.set(-62, 22, -32);
    const b2 = new THREE.Mesh(new THREE.ConeGeometry(6, 42, 4), whiteMat);
    b2.rotation.y = Math.PI / 4;
    b2.position.set(-62, 58, -32);
    cityGroup.add(b1, b2);
    reg(-62, -32, 18, 79, 18);
    label('Tokyo Tower', -62, 90, -32);
  } else if (cityId === 'rio') {
    // Zuckerhut & Christusstatue
    const hill = new THREE.Mesh(new THREE.ConeGeometry(28, 48, 8), new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.9 }));
    hill.position.set(-68, 24, -32);
    const statueMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.2, 14, 3.2), statueMat);
    body.position.set(-68, 55, -32);
    const arms = new THREE.Mesh(new THREE.BoxGeometry(14, 2.4, 2.4), statueMat);
    arms.position.set(-68, 59, -32);
    cityGroup.add(hill, body, arms);
    reg(-68, -32, 34, 62, 34);
    label('Christusstatue', -68, 72, -32);
  } else if (cityId === 'telaviv') {
    // Azrieli-Türme (rund, dreieckig, eckig)
    const gMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.75, roughness: 0.2 });
    const roundT = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 52, 16), gMat);
    roundT.position.set(-60, 26, -32);
    const triT = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 46, 3), gMat);
    triT.position.set(-80, 23, -24);
    const sqT = new THREE.Mesh(new THREE.BoxGeometry(13, 40, 13), gMat);
    sqT.position.set(-44, 20, -24);
    cityGroup.add(roundT, triT, sqT);
    reg(-60, -30, 44, 52, 24);
    label('Azrieli-Türme', -60, 62, -32);
  } else if (cityId === 'peking') {
    // Himmelstempel (Pagode mit blauem Dach)
    const base = new THREE.Mesh(new THREE.CylinderGeometry(18, 22, 10, 16), new THREE.MeshStandardMaterial({ color: 0xf1f5f9 }));
    base.position.set(-62, 5, -30);
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(13, 13, 16, 16), new THREE.MeshStandardMaterial({ color: 0xdc2626 }));
    wall.position.set(-62, 18, -30);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(18, 16, 16), new THREE.MeshStandardMaterial({ color: 0x1d4ed8 }));
    roof.position.set(-62, 34, -30);
    cityGroup.add(base, wall, roof);
    reg(-62, -30, 36, 42, 36);
    label('Himmelstempel', -62, 50, -30);
  } else if (cityId === 'sydney') {
    // Sydney Opera House (weiße Segelschalen)
    const sailMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(44, 6, 22), new THREE.MeshStandardMaterial({ color: 0x94a3b8 }));
    base.position.set(-66, 3, -30);
    cityGroup.add(base);
    [-12, 0, 12].forEach((dx, idx) => {
      const sail = new THREE.Mesh(new THREE.ConeGeometry(9 + idx * 1.5, 22 + idx * 4, 4), sailMat);
      sail.position.set(-66 + dx, 14, -30);
      sail.rotation.z = -0.25;
      cityGroup.add(sail);
    });
    reg(-66, -30, 44, 30, 22);
    label('Opernhaus', -66, 38, -30);
  } else if (cityId === 'kapstadt') {
    // Tafelberg (flaches Plateau)
    const table = new THREE.Mesh(
      new THREE.BoxGeometry(72, 34, 36),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 })
    );
    table.position.set(-76, 17, -40);
    cityGroup.add(table);
    reg(-76, -40, 72, 34, 36);
    label('Tafelberg', -76, 44, -40);
  } else if (cityId === 'antarktika') {
    // Polar-Forschungsstation & Eisberg
    const st = new THREE.Mesh(
      new THREE.BoxGeometry(28, 12, 16),
      new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 })
    );
    st.position.set(-60, 6, -28);
    const ice = new THREE.Mesh(
      new THREE.ConeGeometry(24, 38, 6),
      new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.3 })
    );
    ice.position.set(-96, 19, -36);
    cityGroup.add(st, ice);
    reg(-78, -32, 56, 38, 36);
    label('McMurdo-Station', -68, 44, -30);
  } else if (cityId === 'mumbai') {
    // Gateway of India
    const archMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.8 });
    const g1 = new THREE.Mesh(new THREE.BoxGeometry(28, 22, 12), archMat);
    g1.position.set(-62, 11, -30);
    cityGroup.add(g1);
    reg(-62, -30, 28, 22, 12);
    label('Gateway of India', -62, 32, -30);
  } else if (cityId === 'bangkok') {
    // Wat Arun (goldener Stufentempel)
    const gold = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.65, roughness: 0.35 });
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(22, 12, 22), gold);
    b1.position.set(-62, 6, -30);
    const sp = new THREE.Mesh(new THREE.ConeGeometry(10, 38, 8), gold);
    sp.position.set(-62, 31, -30);
    cityGroup.add(b1, sp);
    reg(-62, -30, 22, 50, 22);
    label('Wat Arun', -62, 58, -30);
  } else if (cityId === 'toronto') {
    // CN Tower
    const cMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 3.8, 86, 12), cMat);
    shaft.position.set(-62, 43, -32);
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 6.2, 6, 16), cMat);
    pod.position.set(-62, 68, -32);
    cityGroup.add(shaft, pod);
    reg(-62, -32, 14, 86, 14);
    label('CN Tower', -62, 96, -32);
  } else if (cityId === 'mexiko') {
    // Sonnenpyramide (Stufenpyramide)
    const stMat = new THREE.MeshStandardMaterial({ color: 0xa8a29e, roughness: 0.9 });
    const l1 = new THREE.Mesh(new THREE.BoxGeometry(38, 12, 38), stMat);
    l1.position.set(-68, 6, -34);
    const l2 = new THREE.Mesh(new THREE.BoxGeometry(26, 12, 26), stMat);
    l2.position.set(-68, 18, -34);
    const l3 = new THREE.Mesh(new THREE.BoxGeometry(14, 10, 14), stMat);
    l3.position.set(-68, 29, -34);
    cityGroup.add(l1, l2, l3);
    reg(-68, -34, 38, 34, 38);
    label('Sonnenpyramide', -68, 44, -34);
  } else if (cityId === 'buenosaires') {
    // Obelisk
    const ob = new THREE.Mesh(
      new THREE.CylinderGeometry(1.2, 4.2, 68, 4),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 })
    );
    ob.rotation.y = Math.PI / 4;
    ob.position.set(-60, 34, -30);
    cityGroup.add(ob);
    reg(-60, -30, 10, 68, 10);
    label('Obelisk', -60, 78, -30);
  }
}

/**
 * Erstellt die 3D-Welt mit 2 Städten (Alpenstadt & Seestadt), Startbahnen,
 * einfachen Gebäuden, Bergen/Wasser und Wolken.
 */
export async function buildWorld(THREE) {
  const world = new THREE.Group();

  const grassTex = await loadOptionalTexture(THREE, 'grassTexture', { repeatX: 25, repeatY: 25 });
  const runwayTex = await loadOptionalTexture(THREE, 'runwayTexture', { repeatX: 1, repeatY: 12 });
  const waterTex = await loadOptionalTexture(THREE, 'waterTexture', { repeatX: 16, repeatY: 16 });
  const buildingTex = await loadOptionalTexture(THREE, 'buildingTexture');
  const desertTex = await loadOptionalTexture(THREE, 'desertTexture', { repeatX: 12, repeatY: 12 });
  const mountainTex = await loadOptionalTexture(THREE, 'mountainTexture', { repeatX: 2, repeatY: 2 });
  const helipadTex = await loadOptionalTexture(THREE, 'helipadTexture');
  const terminalTex = await loadOptionalTexture(THREE, 'terminalTexture');
  const cloudTex = await loadOptionalTexture(THREE, 'cloudSprite');

  // Boden (große Weltkarte für Europa, New York, Asien & Südamerika)
  const groundMat = new THREE.MeshStandardMaterial({
    color: grassTex ? 0xffffff : getFallbackColor('grassTexture'),
    map: grassTex || null,
    roughness: 0.95,
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(11000, 9000), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(400, -0.05, 0);
  world.add(ground);

  // Ozeane (Atlantik, Nordsee, Mittelmeer, Indischer Ozean, Pazifik)
  const oceanMat = new THREE.MeshStandardMaterial({
    color: waterTex ? 0xffffff : getFallbackColor('waterTexture'),
    map: waterTex || null,
    roughness: 0.22,
    metalness: 0.25,
  });
  const oceans = [
    { x: -1650, z: 200, w: 920, d: 4600 },    // Atlantik (zwischen Europa & Amerika)
    { x: 300, z: -2650, w: 5400, d: 1100 },   // Nordsee / Nordpolarmeer
    { x: 350, z: 1620, w: 3200, d: 760 },     // Mittelmeer
    { x: 2650, z: 2350, w: 2800, d: 1600 },   // Indischer Ozean
    { x: 4250, z: -300, w: 1600, d: 5200 },   // Pazifik (östlich von Tokio)
  ];
  oceans.forEach((o) => {
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(o.w, o.d), oceanMat);
    plane.rotation.x = -Math.PI / 2;
    plane.position.set(o.x, 0.02, o.z);
    world.add(plane);
  });

  // Ländergrenzen in 3D auf dem Boden einzeichnen (gelb-weiße Linien)
  const borderMat = new THREE.LineBasicMaterial({ color: 0xfef08a, linewidth: 2 });
  const borderLines = [
    // Westgrenze Deutschland / Frankreich
    [[-640, 0.25, -900], [-660, 0.25, -450], [-560, 0.25, 0], [-420, 0.25, 360]],
    // Südgrenze Deutschland / Österreich / Italien (Alpenkamm)
    [[-420, 0.25, 360], [0, 0.25, 420], [420, 0.25, 440], [520, 0.25, 160]],
    // Grenze Österreich / Italien
    [[240, 0.25, 620], [640, 0.25, 720], [1080, 0.25, 640]],
    // Ärmelkanal-Linie (Frankreich / Großbritannien)
    [[-1500, 0.25, -960], [-820, 0.25, -960]],
  ];
  borderLines.forEach((pts) => {
    const vectors = pts.map(([x, y, z]) => new THREE.Vector3(x, y, z));
    const lineGeo = new THREE.BufferGeometry().setFromPoints(vectors);
    world.add(new THREE.Line(lineGeo, borderMat));
  });

  // Nordsee / Ostsee im Norden (bei Hamburg)
  const waterMat = new THREE.MeshStandardMaterial({
    color: waterTex ? 0xffffff : getFallbackColor('waterTexture'),
    map: waterTex || null,
    roughness: 0.25,
    metalness: 0.2,
  });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(3200, 620), waterMat);
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(0, 0.02, -1620);
  world.add(sea);

  // Rhein-Fluss (grob von Südwest nach Nordwest durch Frankfurt & Köln)
  const riverSegments = [
    { x: -180, z: -120, w: 32, len: 240, rot: 0.35 },
    { x: -240, z: -360, w: 36, len: 280, rot: 0.25 },
    { x: -330, z: -640, w: 40, len: 300, rot: 0.3 },
    { x: -360, z: -960, w: 44, len: 360, rot: -0.15 },
  ];
  riverSegments.forEach((seg) => {
    const r = new THREE.Mesh(new THREE.PlaneGeometry(seg.w, seg.len), waterMat);
    r.rotation.x = -Math.PI / 2;
    r.rotation.z = seg.rot;
    r.position.set(seg.x, 0.03, seg.z);
    world.add(r);
  });

  // Kollisionsliste früh anlegen (wird auch für Berge & Sehenswürdigkeiten genutzt)
  const runwayZones = [];
  const colliders = [];
  const addCollider = (cityX, cityZ, localX, localZ, w, h, d) => {
    colliders.push({
      minX: cityX + localX - w / 2,
      maxX: cityX + localX + w / 2,
      minZ: cityZ + localZ - d / 2,
      maxZ: cityZ + localZ + d / 2,
      maxY: h,
    });
  };

  // Wüstenregion um Kairo & Dubai
  if (desertTex) {
    const desert = new THREE.Mesh(
      new THREE.PlaneGeometry(2400, 1500),
      new THREE.MeshStandardMaterial({ map: desertTex, roughness: 0.98 })
    );
    desert.rotation.x = -Math.PI / 2;
    desert.position.set(2000, 0.01, 1750);
    world.add(desert);
  }

  // Alpen im Süden (weiter entfernt hinter München für freien Anflug)
  const rockMat = new THREE.MeshStandardMaterial({
    color: mountainTex ? 0xffffff : 0x64748b,
    map: mountainTex || null,
    roughness: 0.9,
  });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
  for (let i = 0; i < 16; i++) {
    const x = -520 + i * 85;
    const z = 540 + (i % 3) * 65;
    const h = 75 + ((i * 29) % 75);
    const r = 42 + (i % 4) * 14;
    const peak = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), rockMat);
    peak.position.set(x, h / 2 - 2, z);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.42, h * 0.36, 7), snowMat);
    cap.position.set(x, h * 0.82 - 2, z);
    world.add(peak, cap);
    // Berg als echtes Hindernis registrieren (nicht durchfliegbar!)
    addCollider(0, 0, x, z, r * 1.15, h * 0.9, r * 1.15);
  }

  // Alle Städte mit Startbahn und Gebäuden
  CITIES.forEach((city) => {
    const cityGroup = new THREE.Group();
    cityGroup.position.set(city.x, 0, city.z);

    // Startbahn (18m breit, 120m lang)
    const runwayMat = new THREE.MeshStandardMaterial({
      color: runwayTex ? 0xffffff : getFallbackColor('runwayTexture'),
      map: runwayTex || null,
      roughness: 0.85,
    });
    const runway = new THREE.Mesh(new THREE.BoxGeometry(18, 0.2, 120), runwayMat);
    runway.position.y = 0.05;
    cityGroup.add(runway);

    // Mittellinie-Markierungen (nur wenn keine eigene Textur)
    if (!runwayTex) {
      const stripeMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
      for (let z = -50; z <= 50; z += 12) {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.22, 5.5), stripeMat);
        stripe.position.set(0, 0.06, z);
        cityGroup.add(stripe);
      }
    }

    // Markante Ziellinie in der Mitte der Landebahn
    const targetLine = new THREE.Mesh(
      new THREE.BoxGeometry(17.8, 0.28, 3.2),
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.55,
      })
    );
    targetLine.position.set(0, 0.09, 0);
    cityGroup.add(targetLine);

    // Leuchtfeuer / Ziel-Tore am Anfang & Ende der Landebahn
    const beaconMat = new THREE.MeshStandardMaterial({
      color: city.accent,
      emissive: city.accent,
      emissiveIntensity: 0.35,
    });
    [-58, 58].forEach((zPos) => {
      [-10.5, 10.5].forEach((xPos) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(1.1, 4.5, 1.1), beaconMat);
        post.position.set(xPos, 2.25, zPos);
        cityGroup.add(post);
      });
    });

    // Terminal-Gebäude
    const terminalMat = new THREE.MeshStandardMaterial({
      color: terminalTex ? 0xffffff : (buildingTex ? 0xffffff : city.color),
      map: terminalTex || buildingTex || null,
      roughness: 0.55,
    });
    const terminal = new THREE.Mesh(new THREE.BoxGeometry(26, 7, 14), terminalMat);
    terminal.position.set(56, 3.5, 0);
    cityGroup.add(terminal);
    addCollider(city.x, city.z, 56, 0, 26, 7, 14);

    // Tower
    const towerShaft = new THREE.Mesh(new THREE.BoxGeometry(4, 18, 4), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }));
    towerShaft.position.set(52, 9, -24);
    const towerTop = new THREE.Mesh(new THREE.BoxGeometry(7, 4, 7), new THREE.MeshStandardMaterial({ color: 0x38bdf8 }));
    towerTop.position.set(52, 19, -24);
    cityGroup.add(towerShaft, towerTop);
    addCollider(city.x, city.z, 52, -24, 7, 21, 7);

    // Einfache Skyline-Gebäude rundherum (Metropole deutlich größer!)
    const isLarge = city.size === 'large';
    const bCount = isLarge ? 42 : 14;
    const bMat = new THREE.MeshStandardMaterial({
      color: buildingTex ? 0xffffff : 0x64748b,
      map: buildingTex || null,
      roughness: 0.7,
    });
    const glassTowerMat = new THREE.MeshStandardMaterial({
      color: buildingTex ? 0xffffff : 0x3b82f6,
      map: buildingTex || null,
      roughness: 0.3,
      metalness: 0.35,
    });
    for (let i = 0; i < bCount; i++) {
      const h = isLarge ? 18 + ((i * 19) % 62) : 8 + ((i * 11) % 24);
      const w = isLarge ? 10 + (i % 7) * 2 : 7 + (i % 5);
      const side = i % 2 === 0 ? -1 : 1;
      const spreadX = isLarge ? 86 + (i % 6) * 26 : 74 + (i % 4) * 20;
      const spreadZ = isLarge ? -130 + (i % 10) * 28 : -48 + (i % 7) * 16;
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, w),
        isLarge && i % 3 === 0 ? glassTowerMat : bMat
      );
      b.position.set(side * spreadX, h / 2, spreadZ);
      cityGroup.add(b);
      addCollider(city.x, city.z, side * spreadX, spreadZ, w, h, w);
    }

    // Großes extra Terminal & zweiter Tower für die Metropole + Helipad auf Hochhausdach
    if (isLarge) {
      const terminal2 = new THREE.Mesh(new THREE.BoxGeometry(34, 9, 20), terminalMat);
      terminal2.position.set(-62, 4.5, 0);
      cityGroup.add(terminal2);
      addCollider(city.x, city.z, -62, 0, 34, 9, 20);

      // Helipad-Hochhaus
      const heliTowerH = 38;
      const heliTower = new THREE.Mesh(new THREE.BoxGeometry(20, heliTowerH, 20), bMat);
      heliTower.position.set(92, heliTowerH / 2, 46);
      cityGroup.add(heliTower);
      addCollider(city.x, city.z, 92, 46, 20, heliTowerH, 20);

      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(8.2, 8.2, 0.4, 20),
        new THREE.MeshStandardMaterial({
          color: helipadTex ? 0xffffff : 0x334155,
          map: helipadTex || null,
        })
      );
      pad.position.set(92, heliTowerH + 0.25, 46);
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(6.2, 0.45, 8, 24),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.45 })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(92, heliTowerH + 0.55, 46);
      cityGroup.add(pad, ring);
    }

    // Sehenswürdigkeit der Stadt hinzufügen (mit Kollision!)
    addCityLandmark(THREE, cityGroup, city.id, addCollider, city.x, city.z);
    addCityLandmark(THREE, cityGroup, city.id);

    // Großes schwebendes Stadtnamen-Schild in der Luft
    const labelSprite = createCityLabelSprite(THREE, city.name, city.accent);
    labelSprite.position.set(0, 96, 0);
    cityGroup.add(labelSprite);

    // Hoher Richtungsmarker über der Stadt, damit man sie aus der Luft sofort sieht
    const markerGeo = new THREE.ConeGeometry(4, 10, 6);
    markerGeo.rotateX(Math.PI);
    const marker = new THREE.Mesh(
      markerGeo,
      new THREE.MeshBasicMaterial({ color: city.accent, transparent: true, opacity: 0.85 })
    );
    marker.position.set(0, 68, 0);
    cityGroup.add(marker);

    // Ziel-Lichtstrahl (wird nur für den aktiven Zielflughafen eingeblendet)
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 6.5, 220, 12, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    beam.position.set(0, 110, 0);
    beam.visible = false;
    cityGroup.add(beam);

    world.add(cityGroup);

    runwayZones.push({
      city,
      beam,
      minX: city.x - 22,
      maxX: city.x + 22,
      minZ: city.z - 85,
      maxZ: city.z + 85,
    });
  });

  // Wolken (Sprite-Textur falls vorhanden, sonst Low-Poly-Kugeln)
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
  for (let i = 0; i < 22; i++) {
    const cx = ((i * 213) % 2400) - 900;
    const cy = 95 + (i % 5) * 18;
    const cz = -900 + ((i * 157) % 2000);
    if (cloudTex) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0.92, depthWrite: false })
      );
      sp.scale.set(58 + (i % 3) * 16, 28 + (i % 3) * 8, 1);
      sp.position.set(cx, cy, cz);
      world.add(sp);
    } else {
      const cloud = new THREE.Group();
      const puffs = 3 + (i % 3);
      for (let p = 0; p < puffs; p++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(6 + (p % 2) * 3, 10, 8), cloudMat);
        puff.position.set(p * 6 - 6, (p % 2) * 2, (p % 3) * 2);
        puff.scale.y = 0.55;
        cloud.add(puff);
      }
      cloud.position.set(cx, cy, cz);
      world.add(cloud);
    }
  }

  return { world, runwayZones, colliders };
}

/**
 * Erstellt leuchtende Checkpoint-Ringe entlang einer Kurven-Flugroute.
 */
export function buildRouteRings(THREE, waypoints) {
  const group = new THREE.Group();
  const rings = [];
  waypoints.forEach((wp) => {
    const mat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.6,
    });
    const mesh = new THREE.Mesh(new THREE.TorusGeometry(13, 0.9, 10, 28), mat);
    mesh.position.set(wp.x, wp.y, wp.z);
    group.add(mesh);
    rings.push({ mesh, x: wp.x, y: wp.y, z: wp.z, passed: false });
  });
  return { group, rings };
}
