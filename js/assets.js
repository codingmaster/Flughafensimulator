/**
 * Zentrale Konfiguration für alle Bilder/Texturen.
 * Sobald ein Bild unter dem angegebenen Pfad in assets/images/ liegt,
 * wird es automatisch geladen. Fehlt es, wird ein einfacher Farb-Fallback genutzt.
 */
export const ASSET_MANIFEST = {
  // UI-Icons / Bilder (optional)
  logo: { path: 'assets/images/logo.png', fallbackColor: '#38bdf8' },
  // 3D-Texturen (optional, werden als Material-Map genutzt)
  fuselageTexture: { path: 'assets/images/fuselage_tex.png', fallbackColor: '#e2e8f0' },
  wingTexture: { path: 'assets/images/wing_tex.png', fallbackColor: '#cbd5e1' },
  runwayTexture: { path: 'assets/images/runway_tex.png', fallbackColor: '#334155' },
  grassTexture: { path: 'assets/images/grass_tex.png', fallbackColor: '#4ade80' },
  waterTexture: { path: 'assets/images/water_tex.png', fallbackColor: '#0284c7' },
  buildingTexture: { path: 'assets/images/building_tex.png', fallbackColor: '#94a3b8' },
  skyTexture: { path: 'assets/images/sky_bg.png', fallbackColor: '#87ceeb' },
};

const textureCache = new Map();

/**
 * Lädt eine Three.js-Textur, falls das Bild vorhanden ist.
 * Bei Fehler (Bild existiert noch nicht) wird null zurückgegeben,
 * damit sauber auf die Standardfarbe zurückgefallen wird.
 */
export function loadOptionalTexture(THREE, key, { repeatX = 1, repeatY = 1 } = {}) {
  const entry = ASSET_MANIFEST[key];
  if (!entry) return Promise.resolve(null);
  if (textureCache.has(key)) return Promise.resolve(textureCache.get(key));

  return new Promise((resolve) => {
    const loader = new THREE.TextureLoader();
    loader.load(
      entry.path,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        if (repeatX !== 1 || repeatY !== 1) {
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.RepeatWrapping;
          tex.repeat.set(repeatX, repeatY);
        }
        textureCache.set(key, tex);
        resolve(tex);
      },
      undefined,
      () => {
        // Datei noch nicht vorhanden -> Fallback nutzen
        textureCache.set(key, null);
        resolve(null);
      }
    );
  });
}

export function getFallbackColor(key) {
  return ASSET_MANIFEST[key]?.fallbackColor ?? '#cccccc';
}
