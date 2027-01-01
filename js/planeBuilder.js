import { getPartById } from './parts.js';
import { getFallbackColor, loadOptionalTexture } from './assets.js';

/**
 * Baut aus der gewählten Konfiguration ein modulares 3D-Flugzeug.
 * Vorwärtsrichtung ist -Z (Standard in Three.js).
 */
export async function buildPlaneMesh(THREE, config) {
  const group = new THREE.Group();

  // Wenn es ein Hubschrauber ist -> eigenes 3D-Modell bauen
  if (config.vehicleType === 'helicopter') {
    const bodyMat = new THREE.MeshStandardMaterial({
      color: config.color || '#ef4444',
      roughness: 0.35,
      metalness: 0.2,
    });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.1, metalness: 0.8 });

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.0, 4.4), bodyMat);
    cabin.position.set(0, 0.4, -0.4);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(1.3, 12, 10), glassMat);
    nose.scale.set(1.0, 0.78, 1.0);
    nose.position.set(0, 0.5, -2.5);
    const boom = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 5.2), bodyMat);
    boom.position.set(0, 0.6, 3.8);
    const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.8, 1.1), bodyMat);
    tailFin.position.set(0, 1.2, 6.2);

    // Kufen
    [-1.1, 1.1].forEach((x) => {
      const skid = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 4.8), darkMat);
      skid.position.set(x, -1.2, -0.4);
      group.add(skid);
    });

    // Hauptrotor (dreht sich über userData.rotors)
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 1.0, 8), darkMat);
    mast.position.set(0, 1.9, -0.3);
    const rotorHub = new THREE.Group();
    rotorHub.position.set(0, 2.45, -0.3);
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.14, 0.5), darkMat);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 11.0), darkMat);
    rotorHub.add(b1, b2);

    // Heckrotor (seitlich am Heckausleger)
    const tailRotorHub = new THREE.Group();
    tailRotorHub.position.set(0.45, 1.1, 6.2);
    const tb1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.4, 0.25), darkMat);
    const tb2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.25, 2.4), darkMat);
    tailRotorHub.add(tb1, tb2);

    // Kufen-Streben
    [-1.1, 1.1].forEach((x) => {
      const s1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.8, 0.14), darkMat);
      s1.position.set(x, -0.8, -1.4);
      const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.8, 0.14), darkMat);
      s2.position.set(x, -0.8, 0.8);
      group.add(s1, s2);
    });

    group.add(cabin, nose, boom, tailFin, mast, rotorHub, tailRotorHub);

    group.userData.propellers = [];
    group.userData.rotors = [rotorHub];
    group.userData.tailRotors = [tailRotorHub];
    return group;
  }

  const f = getPartById('fuselage', config.fuselage);
  const w = getPartById('wings', config.wings);
  const e = getPartById('engine', config.engine);
  const t = getPartById('tail', config.tail);

  const fuselageTex = await loadOptionalTexture(THREE, 'fuselageTexture');
  const wingTex = await loadOptionalTexture(THREE, 'wingTexture');
  const tailFinTex = await loadOptionalTexture(THREE, 'tailFinTexture');
  const engineTex = await loadOptionalTexture(THREE, 'engineMetalTexture');

  const bodyMat = new THREE.MeshStandardMaterial({
    color: fuselageTex ? 0xffffff : (config.color || getFallbackColor('fuselageTexture')),
    map: fuselageTex || null,
    roughness: 0.28,
    metalness: 0.3,
  });

  const wingMat = new THREE.MeshStandardMaterial({
    color: wingTex ? 0xffffff : getFallbackColor('wingTexture'),
    map: wingTex || null,
    roughness: 0.35,
    metalness: 0.25,
  });

  const darkMat = new THREE.MeshStandardMaterial({
    color: engineTex ? 0xffffff : 0x1e293b,
    map: engineTex || null,
    roughness: 0.32,
    metalness: 0.55,
  });

  const tailFinMat = new THREE.MeshStandardMaterial({
    color: tailFinTex ? 0xffffff : (config.color || '#0284c7'),
    map: tailFinTex || null,
    roughness: 0.3,
    metalness: 0.25,
  });

  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.1,
    metalness: 0.8,
  });

  const accentMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    roughness: 0.4,
  });

  // 1. Rumpf (entlang Z-Achse, Nase bei -Z)
  const bodyGeo = new THREE.CylinderGeometry(f.radius, f.radius * 0.85, f.length, 16);
  bodyGeo.rotateX(Math.PI / 2);
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  bodyMesh.castShadow = true;
  group.add(bodyMesh);

  // Nase (Kegel)
  const noseGeo = new THREE.ConeGeometry(f.radius, f.radius * 1.9, 16);
  noseGeo.rotateX(-Math.PI / 2);
  const nose = new THREE.Mesh(noseGeo, bodyMat);
  nose.position.z = -f.length / 2 - f.radius * 0.9;
  nose.castShadow = true;
  group.add(nose);

  // Cockpit-Scheibe
  const cockpitGeo = new THREE.SphereGeometry(f.radius * 0.65, 12, 10);
  const cockpit = new THREE.Mesh(cockpitGeo, glassMat);
  cockpit.scale.set(1.1, 0.7, 1.3);
  cockpit.position.set(0, f.radius * 0.55, -f.length * 0.34);
  group.add(cockpit);

  // 2. Tragflächen
  const wingGeo = new THREE.BoxGeometry(w.span, 0.18, w.chord);
  const wings = new THREE.Mesh(wingGeo, wingMat);
  wings.position.set(0, -f.radius * 0.1, -f.length * 0.04);
  wings.castShadow = true;
  group.add(wings);

  // Navigationslichter an den Flügelspitzen (links rot, rechts grün)
  const navGeo = new THREE.SphereGeometry(0.18, 8, 8);
  const leftNav = new THREE.Mesh(navGeo, new THREE.MeshBasicMaterial({ color: 0xef4444 }));
  leftNav.position.set(-w.span / 2, -f.radius * 0.1 + 0.1, -f.length * 0.04);
  const rightNav = new THREE.Mesh(navGeo, new THREE.MeshBasicMaterial({ color: 0x22c55e }));
  rightNav.position.set(w.span / 2, -f.radius * 0.1 + 0.1, -f.length * 0.04);
  group.add(leftNav, rightNav);

  if (w.id === 'swept') {
    const tipGeo = new THREE.BoxGeometry(w.span * 0.25, 0.16, w.chord * 0.8);
    const leftTip = new THREE.Mesh(tipGeo, accentMat);
    leftTip.position.set(-w.span * 0.45, 0.05, 0.55);
    leftTip.rotation.y = 0.35;
    const rightTip = new THREE.Mesh(tipGeo, accentMat);
    rightTip.position.set(w.span * 0.45, 0.05, 0.55);
    rightTip.rotation.y = -0.35;
    group.add(leftTip, rightTip);
  }

  // 3. Leitwerk / Heck
  const tailZ = f.length / 2 - 0.55;
  if (t.style === 'classic') {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.8, 1.3), tailFinMat);
    fin.position.set(0, 0.9 + f.radius * 0.4, tailZ);
    const hStab = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 0.9), wingMat);
    hStab.position.set(0, 0.2, tailZ + 0.1);
    group.add(fin, hStab);
  } else if (t.style === 'ttail') {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.2, 1.3), tailFinMat);
    fin.position.set(0, 1.1 + f.radius * 0.4, tailZ);
    const hStab = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, 0.9), accentMat);
    hStab.position.set(0, 2.15 + f.radius * 0.4, tailZ + 0.1);
    group.add(fin, hStab);
  } else {
    // V-Leitwerk
    const vGeo = new THREE.BoxGeometry(2.1, 0.14, 1.0);
    const leftV = new THREE.Mesh(vGeo, accentMat);
    leftV.position.set(-0.8, 0.85 + f.radius * 0.3, tailZ);
    leftV.rotation.z = -0.65;
    const rightV = new THREE.Mesh(vGeo, accentMat);
    rightV.position.set(0.8, 0.85 + f.radius * 0.3, tailZ);
    rightV.rotation.z = 0.65;
    group.add(leftV, rightV);
  }

  // 4. Triebwerke (Propeller drehen sich über userData.propellers)
  const propellers = [];
  const createPropeller = (x, y, z) => {
    const hub = new THREE.Group();
    hub.position.set(x, y, z);
    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.14, 0.06), darkMat);
    const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.7, 0.06), darkMat);
    const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.38, 8), accentMat);
    spinner.rotation.x = -Math.PI / 2;
    spinner.position.z = -0.15;
    hub.add(blade1, blade2, spinner);
    group.add(hub);
    propellers.push(hub);
  };

  if (e.type === 'prop' && e.count === 1) {
    createPropeller(0, 0, -f.length / 2 - f.radius * 1.9);
  } else if (e.type === 'prop' && e.count === 2) {
    const xOff = w.span * 0.28;
    [-xOff, xOff].forEach((x) => {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 1.5, 10), darkMat);
      pod.rotation.x = Math.PI / 2;
      pod.position.set(x, -0.25, -f.length * 0.08);
      group.add(pod);
      createPropeller(x, -0.25, -f.length * 0.08 - 0.85);
    });
  } else {
    // Twin Jet
    const xOff = w.span * 0.27;
    [-xOff, xOff].forEach((x) => {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 2.0, 12), darkMat);
      pod.rotation.x = Math.PI / 2;
      pod.position.set(x, -0.45, -f.length * 0.02);
      const glow = new THREE.Mesh(
        new THREE.CircleGeometry(0.3, 12),
        new THREE.MeshBasicMaterial({ color: 0xfb923c })
      );
      glow.position.set(x, -0.45, -f.length * 0.02 + 1.02);
      group.add(pod, glow);
    });
  }

  // 5. Einfaches Fahrwerk
  const wheelGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.16, 10);
  wheelGeo.rotateZ(Math.PI / 2);
  const wheelPositions = [
    [0, -f.radius - 0.25, -f.length * 0.3],
    [-1.1, -f.radius - 0.25, 0.35],
    [1.1, -f.radius - 0.25, 0.35],
  ];
  wheelPositions.forEach(([x, y, z]) => {
    const wheel = new THREE.Mesh(wheelGeo, darkMat);
    wheel.position.set(x, y, z);
    group.add(wheel);
  });

  group.userData.propellers = propellers;
  return group;
}
