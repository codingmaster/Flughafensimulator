/**
 * Definition der Flugzeug-Einzelteile und Städte.
 * Jedes Teil beeinflusst sowohl das 3D-Modell als auch die Flugwerte.
 */
export const PARTS = {
  fuselage: [
    {
      id: 'compact',
      name: 'Kompakt-Rumpf',
      cost: 0,
      length: 5.5,
      radius: 0.7,
      seats: 4,
      weight: 100,
      desc: 'Leicht & wendig (4 Sitze)',
    },
    {
      id: 'standard',
      name: 'Passagier-Rumpf',
      cost: 350,
      length: 7.5,
      radius: 0.85,
      seats: 10,
      weight: 170,
      desc: 'Ausgewogen (10 Sitze)',
    },
    {
      id: 'jumbo',
      name: 'Langstrecken-Rumpf',
      cost: 800,
      length: 9.8,
      radius: 1.0,
      seats: 18,
      weight: 260,
      desc: 'Große Kapazität (18 Sitze)',
    },
    {
      id: 'widebody',
      name: 'Großraum-Jet',
      cost: 1600,
      length: 11.4,
      radius: 1.15,
      seats: 28,
      weight: 340,
      desc: 'Viele Passagiere (28 Sitze)',
    },
    {
      id: 'superjumbo',
      name: 'Super-Jumbo',
      cost: 3200,
      length: 13.0,
      radius: 1.28,
      seats: 42,
      weight: 430,
      desc: 'Maximale Kapazität (42 Sitze)',
    },
  ],
  wings: [
    {
      id: 'short',
      name: 'Kurze Sportflügel',
      cost: 0,
      span: 7.5,
      chord: 1.4,
      lift: 1.0,
      speedBonus: 6,
      weight: 45,
      desc: 'Schnell, braucht mehr Tempo',
    },
    {
      id: 'wide',
      name: 'Breite Gleitflügel',
      cost: 250,
      span: 10.5,
      chord: 1.8,
      lift: 1.4,
      speedBonus: 0,
      weight: 65,
      desc: 'Sehr stabil & leichter Start',
    },
    {
      id: 'swept',
      name: 'Pfeilflügel (Jet)',
      cost: 600,
      span: 9.8,
      chord: 1.7,
      lift: 1.25,
      speedBonus: 14,
      weight: 60,
      desc: 'Hohe Geschwindigkeit & Auftrieb',
    },
    {
      id: 'delta',
      name: 'Delta-Rennflügel',
      cost: 1200,
      span: 10.8,
      chord: 2.1,
      lift: 1.35,
      speedBonus: 26,
      weight: 55,
      desc: 'Extrem schnell & stabil',
    },
    {
      id: 'carbon',
      name: 'Carbon-Flügel',
      cost: 2400,
      span: 12.2,
      chord: 2.0,
      lift: 1.6,
      speedBonus: 34,
      weight: 38,
      desc: 'Ultraleicht, top Auftrieb & Tempo',
    },
  ],
  engine: [
    {
      id: 'prop',
      name: '1× Propeller',
      cost: 0,
      count: 1,
      type: 'prop',
      thrust: 52,
      fuelRate: 0.6,
      weight: 30,
      desc: 'Günstig & sparsam',
    },
    {
      id: 'twin_prop',
      name: '2× Propeller',
      cost: 300,
      count: 2,
      type: 'prop',
      thrust: 74,
      fuelRate: 0.9,
      weight: 55,
      desc: 'Guter Schub für größere Rümpfe',
    },
    {
      id: 'twin_jet',
      name: '2× Jet-Triebwerk',
      cost: 750,
      count: 2,
      type: 'jet',
      thrust: 105,
      fuelRate: 1.35,
      weight: 70,
      desc: 'Sehr schnell & stark',
    },
    {
      id: 'quad_jet',
      name: '4× Turbo-Jet',
      cost: 1800,
      count: 2,
      type: 'jet',
      thrust: 155,
      fuelRate: 1.65,
      weight: 95,
      desc: 'Enormer Schub für Großraum-Jets',
    },
    {
      id: 'electric_pro',
      name: 'Elektro-Hybrid-Jet',
      cost: 2800,
      count: 2,
      type: 'jet',
      thrust: 180,
      fuelRate: 0.75,
      weight: 75,
      desc: 'Maximaler Schub & extrem sparsam!',
    },
  ],
  tail: [
    {
      id: 'classic',
      name: 'Standard-Leitwerk',
      cost: 0,
      style: 'classic',
      stability: 1.0,
      weight: 20,
      desc: 'Klassische Steuerung',
    },
    {
      id: 'ttail',
      name: 'T-Leitwerk',
      cost: 200,
      style: 'ttail',
      stability: 1.25,
      weight: 26,
      desc: 'Ruhigerer Flug in großer Höhe',
    },
    {
      id: 'vtail',
      name: 'V-Leitwerk',
      cost: 300,
      style: 'vtail',
      stability: 1.15,
      weight: 18,
      desc: 'Leicht & agil',
    },
    {
      id: 'twin_tail',
      name: 'Doppel-Leitwerk',
      cost: 700,
      style: 'ttail',
      stability: 1.45,
      weight: 22,
      desc: 'Sehr ruhiger Flug & Landung',
    },
    {
      id: 'active_aero',
      name: 'Aktives Aero-Heck',
      cost: 1500,
      style: 'vtail',
      stability: 1.75,
      weight: 14,
      desc: 'Maximale Stabilität, ultraleicht',
    },
  ],
};

export const PAINT_COLORS = [
  { id: 'white', name: 'Polarweiß', hex: '#f1f5f9' },
  { id: 'sky', name: 'Himmelblau', hex: '#38bdf8' },
  { id: 'red', name: 'Feuerrot', hex: '#ef4444' },
  { id: 'amber', name: 'Sonnengelb', hex: '#f59e0b' },
  { id: 'emerald', name: 'Smaragd', hex: '#10b981' },
];

/**
 * Deutsche & europäische Flughäfen mit größeren Abständen und grober Geografie:
 * Norden = -Z (Hamburg, London), Süden = +Z (München, Rom),
 * Westen = -X (Paris, London, Köln, Frankfurt), Osten = +X (Berlin, Wien).
 */
export const CITIES = [
  {
    id: 'muenchen',
    name: 'München (MUC)',
    x: 180,
    z: 260,
    runwayHeading: 0,
    ticketPrice: 55,
    color: '#22c55e',
    accent: '#ef4444',
    size: 'medium',
  },
  {
    id: 'frankfurt',
    name: 'Frankfurt (FRA)',
    x: -220,
    z: -260,
    runwayHeading: 0,
    ticketPrice: 70,
    color: '#0ea5e9',
    accent: '#f59e0b',
    size: 'large',
  },
  {
    id: 'koeln',
    name: 'Köln/Bonn (CGN)',
    x: -460,
    z: -740,
    runwayHeading: 0,
    ticketPrice: 80,
    color: '#8b5cf6',
    accent: '#38bdf8',
    size: 'medium',
  },
  {
    id: 'berlin',
    name: 'Berlin (BER)',
    x: 420,
    z: -1180,
    runwayHeading: 0,
    ticketPrice: 95,
    color: '#6366f1',
    accent: '#f43f5e',
    size: 'large',
  },
  {
    id: 'hamburg',
    name: 'Hamburg (HAM)',
    x: -60,
    z: -1680,
    runwayHeading: 0,
    ticketPrice: 105,
    color: '#0284c7',
    accent: '#fbbf24',
    size: 'large',
  },
  // Europäische Flughäfen
  {
    id: 'wien',
    name: 'Wien (VIE)',
    x: 820,
    z: 420,
    runwayHeading: 0,
    ticketPrice: 120,
    color: '#dc2626',
    accent: '#f8fafc',
    size: 'large',
  },
  {
    id: 'paris',
    name: 'Paris (CDG)',
    x: -1020,
    z: -120,
    runwayHeading: 0,
    ticketPrice: 135,
    color: '#2563eb',
    accent: '#f43f5e',
    size: 'large',
  },
  {
    id: 'london',
    name: 'London (LHR)',
    x: -1180,
    z: -1460,
    runwayHeading: 0,
    ticketPrice: 150,
    color: '#1d4ed8',
    accent: '#ef4444',
    size: 'large',
  },
  {
    id: 'rom',
    name: 'Rom (FCO)',
    x: 340,
    z: 1180,
    runwayHeading: 0,
    ticketPrice: 165,
    color: '#16a34a',
    accent: '#f59e0b',
    size: 'large',
  },
  // Transatlantik-Flughafen
  {
    id: 'newyork',
    name: 'New York (JFK)',
    x: -2250,
    z: -980,
    runwayHeading: 0,
    ticketPrice: 280,
    color: '#0ea5e9',
    accent: '#facc15',
    size: 'large',
  },
  // 10 weitere Welt-Großstädte
  {
    id: 'amsterdam',
    name: 'Amsterdam (AMS)',
    x: -560,
    z: -1160,
    runwayHeading: 0,
    ticketPrice: 85,
    color: '#f97316',
    accent: '#38bdf8',
    size: 'medium',
  },
  {
    id: 'zuerich',
    name: 'Zürich (ZRH)',
    x: -140,
    z: 360,
    runwayHeading: 0,
    ticketPrice: 90,
    color: '#dc2626',
    accent: '#f8fafc',
    size: 'medium',
  },
  {
    id: 'madrid',
    name: 'Madrid (MAD)',
    x: -1380,
    z: 680,
    runwayHeading: 0,
    ticketPrice: 145,
    color: '#eab308',
    accent: '#dc2626',
    size: 'large',
  },
  {
    id: 'stockholm',
    name: 'Stockholm (ARN)',
    x: 680,
    z: -2150,
    runwayHeading: 0,
    ticketPrice: 140,
    color: '#0284c7',
    accent: '#facc15',
    size: 'medium',
  },
  {
    id: 'athen',
    name: 'Athen (ATH)',
    x: 1180,
    z: 1380,
    runwayHeading: 0,
    ticketPrice: 175,
    color: '#2563eb',
    accent: '#f8fafc',
    size: 'large',
  },
  {
    id: 'istanbul',
    name: 'Istanbul (IST)',
    x: 1620,
    z: 880,
    runwayHeading: 0,
    ticketPrice: 185,
    color: '#ef4444',
    accent: '#f8fafc',
    size: 'large',
  },
  {
    id: 'kairo',
    name: 'Kairo (CAI)',
    x: 1540,
    z: 1960,
    runwayHeading: 0,
    ticketPrice: 220,
    color: '#d97706',
    accent: '#fef08a',
    size: 'large',
  },
  {
    id: 'dubai',
    name: 'Dubai (DXB)',
    x: 2450,
    z: 1480,
    runwayHeading: 0,
    ticketPrice: 260,
    color: '#0ea5e9',
    accent: '#f59e0b',
    size: 'large',
  },
  {
    id: 'tokio',
    name: 'Tokio (HND)',
    x: 3400,
    z: -420,
    runwayHeading: 0,
    ticketPrice: 340,
    color: '#ec4899',
    accent: '#f8fafc',
    size: 'large',
  },
  {
    id: 'rio',
    name: 'Rio de Janeiro (GIG)',
    x: -2050,
    z: 2150,
    runwayHeading: 0,
    ticketPrice: 320,
    color: '#16a34a',
    accent: '#facc15',
    size: 'large',
  },
];

export const ROUTES = {
  // Level 1: München → Frankfurt (erst geradeaus steigen, dann sanfte Kurve)
  'muenchen->frankfurt': {
    level: 1,
    waypoints: [
      { x: 180, y: 52, z: 20 },
      { x: 10, y: 58, z: -120 },
      { x: -160, y: 46, z: -150 },
    ],
  },
  // Level 2: Frankfurt → Köln/Bonn
  'frankfurt->koeln': {
    level: 2,
    waypoints: [
      { x: -290, y: 46, z: -420 },
      { x: -390, y: 50, z: -580 },
    ],
  },
  // Level 3: Köln/Bonn → Berlin
  'koeln->berlin': {
    level: 3,
    waypoints: [
      { x: -220, y: 60, z: -860 },
      { x: 60, y: 68, z: -980 },
      { x: 280, y: 60, z: -1060 },
    ],
  },
  // Level 4: Berlin → Hamburg
  'berlin->hamburg': {
    level: 4,
    waypoints: [
      { x: 300, y: 55, z: -1360 },
      { x: 100, y: 62, z: -1500 },
    ],
  },
  // Level 5: München → Wien (Österreich)
  'muenchen->wien': {
    level: 5,
    waypoints: [
      { x: 420, y: 58, z: 280 },
      { x: 640, y: 62, z: 360 },
    ],
  },
  // Level 6: Frankfurt → Paris (Frankreich)
  'frankfurt->paris': {
    level: 6,
    waypoints: [
      { x: -500, y: 60, z: -200 },
      { x: -780, y: 64, z: -160 },
    ],
  },
  // Level 7: Paris → London (über den Ärmelkanal)
  'paris->london': {
    level: 7,
    waypoints: [
      { x: -1080, y: 64, z: -560 },
      { x: -1140, y: 70, z: -1020 },
    ],
  },
  // Level 8: München → Rom (über die Alpen)
  'muenchen->rom': {
    level: 8,
    waypoints: [
      { x: 220, y: 110, z: 580 },
      { x: 300, y: 92, z: 880 },
    ],
  },
  // Level 9: London → New York (Transatlantik)
  'london->newyork': {
    level: 9,
    waypoints: [
      { x: -1520, y: 80, z: -1320 },
      { x: -1860, y: 85, z: -1160 },
      { x: -2120, y: 65, z: -1020 },
    ],
  },
  'paris->newyork': {
    level: 9,
    waypoints: [
      { x: -1400, y: 80, z: -420 },
      { x: -1800, y: 85, z: -720 },
      { x: -2100, y: 65, z: -900 },
    ],
  },
};

export function getPartById(category, id) {
  return PARTS[category].find((p) => p.id === id) || PARTS[category][0];
}

export function computePlaneStats(config) {
  const f = getPartById('fuselage', config.fuselage);
  const w = getPartById('wings', config.wings);
  const e = getPartById('engine', config.engine);
  const t = getPartById('tail', config.tail);

  const weight = f.weight + w.weight + e.weight + t.weight;
  const maxSpeed = Math.round(Math.max(90, (e.thrust / weight) * 280 + w.speedBonus * 1.8));
  const liftFactor = Number(((w.lift * 160) / weight).toFixed(2));
  const seats = f.seats;
  const stability = t.stability;

  return {
    weight,
    maxSpeed,
    liftFactor,
    seats,
    stability,
    fuelRate: e.fuelRate,
  };
}
