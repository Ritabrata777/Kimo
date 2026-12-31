import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { usePrefersReducedMotion } from '../lib/motion';

gsap.registerPlugin(ScrollTrigger);

interface CalloutSpec {
  id: string;
  anchorKey: string;
  title: string;
  detail: string;
  slotY: number;
}

interface TeardownState {
  id: string;
  title: string;
  body: string;
  w: number;
  az: number;
  el: number;
  dist: number;
  shiftX: number;
  panelLift: number;
  spacerLift: number;
  mainLift: number;
  panelFade: number;
  spacerFade: number;
  mainFade: number;
  partLift: {
    brain: number;
    audio: number;
    power: number;
    panelParts: number;
  };
  callouts: CalloutSpec[];
}

const STATES: TeardownState[] = [
  {
    id: 'assembled',
    title: 'Assembled stack',
    body: '60 × 96 mm across both boards, 17.2 mm bare stack height. An upper notch clears the ESP32-S3 antenna; a right notch clears the side volume wheel.',
    w: 1.0,
    az: -0.46,
    el: 0.92,
    dist: 23.0,
    shiftX: -1.1,
    panelLift: 0.78,
    spacerLift: 0,
    mainLift: -0.78,
    panelFade: 1,
    spacerFade: 1,
    mainFade: 1,
    partLift: { brain: 0, audio: 0, power: 0, panelParts: 0 },
    callouts: [],
  },
  {
    id: 'panel',
    title: 'The front panel',
    body: 'A two-layer 1.6 mm FR4 board holding only human controls. Separating it on socketed headers keeps the display and switches serviceable.',
    w: 1.3,
    az: -0.62,
    el: 0.96,
    dist: 25.0,
    shiftX: -1.25,
    panelLift: 2.35,
    spacerLift: 0,
    mainLift: -1.35,
    panelFade: 1,
    spacerFade: 0.45,
    mainFade: 0.42,
    partLift: { brain: 0, audio: 0, power: 0, panelParts: 0 },
    callouts: [
      {
        id: 'panel-pcb',
        anchorKey: 'panelEdge',
        title: '2-layer FR4 panel',
        detail: 'Antenna + wheel cutouts routed from Edge.Cuts',
        slotY: 26,
      },
    ],
  },
  {
    id: 'oled-keys',
    title: 'OLED and switches',
    body: 'Panel J8 carries a 0.96″ 128 × 64 SSD1306 I²C OLED. Four Panasonic EVQ-PE105K switches map to PREV, PLAY, NEXT, and HOME.',
    w: 1.5,
    az: 0.34,
    el: 0.78,
    dist: 23.5,
    shiftX: -1.15,
    panelLift: 2.2,
    spacerLift: 0,
    mainLift: -1.5,
    panelFade: 1,
    spacerFade: 0.35,
    mainFade: 0.35,
    partLift: { brain: 0, audio: 0, power: 0, panelParts: 1.35 },
    callouts: [
      {
        id: 'oled',
        anchorKey: 'oled',
        title: '0.96″ SSD1306 OLED',
        detail: '128 × 64 I²C @ 400 kHz via J8',
        slotY: 25,
      },
      {
        id: 'keys',
        anchorKey: 'swPlay',
        title: '4 × EVQ-PE105K',
        detail: 'Active-low switches, 20 ms debounce',
        slotY: 66,
      },
    ],
  },
  {
    id: 'spacers',
    title: '14 mm spacer bridge',
    body: 'Four insulating M2 standoffs set the 14 mm gap. Samtec TSW posts on Main mate into ESQ sockets on the Panel rear for 10 signals.',
    w: 1.5,
    az: -1.12,
    el: 1.12,
    dist: 24.5,
    shiftX: -1.05,
    panelLift: 2.4,
    spacerLift: 0,
    mainLift: -1.6,
    panelFade: 0.68,
    spacerFade: 1,
    mainFade: 0.72,
    partLift: { brain: 0, audio: 0, power: 0, panelParts: 0 },
    callouts: [
      {
        id: 'm2',
        anchorKey: 'spacerTR',
        title: '4 × M2 spacers',
        detail: '14 mm facing gap · 3.8 mm above 1000 µF cans',
        slotY: 24,
      },
      {
        id: 'samtec',
        anchorKey: 'j4',
        title: 'J4, J6, J7 Samtec',
        detail: 'GND, 3V3, SCL, SDA, PREV, PLAY, NEXT, HOME',
        slotY: 64,
      },
    ],
  },
  {
    id: 'main-bare',
    title: 'The main board',
    body: 'Four-layer 1.6 mm ENIG FR4 (JLC04161H-3313) with filled, copper-capped VIPPO vias under exposed QFN thermal pads.',
    w: 1.3,
    az: 0.16,
    el: 0.72,
    dist: 22.5,
    shiftX: -1.2,
    panelLift: 4.5,
    spacerLift: 2.2,
    mainLift: 0,
    panelFade: 0,
    spacerFade: 0,
    mainFade: 1,
    partLift: { brain: 0, audio: 0, power: 0, panelParts: 0 },
    callouts: [
      {
        id: 'stackup',
        anchorKey: 'mainCenter',
        title: '4-layer VIPPO PCB',
        detail: 'F.Cu / GND / 3V3 / B.Cu · 90 Ω USB diff pair',
        slotY: 50,
      },
    ],
  },
  {
    id: 'brain-storage',
    title: 'Brain and storage',
    body: 'The ESP32-S3-MINI-1-N4R2 reads FLAC and WAV tracks from a Hirose microSD card over 20 MHz SPI into dual 256 KiB PSRAM rings.',
    w: 1.8,
    az: -0.35,
    el: 0.8,
    dist: 23.0,
    shiftX: -1.2,
    panelLift: 4.5,
    spacerLift: 2.2,
    mainLift: -0.3,
    panelFade: 0,
    spacerFade: 0,
    mainFade: 1,
    partLift: { brain: 1.65, audio: 0, power: 0, panelParts: 0 },
    callouts: [
      {
        id: 'esp',
        anchorKey: 'esp',
        title: 'ESP32-S3-MINI-1',
        detail: '4 MB flash · 2 MB PSRAM · radio off',
        slotY: 22,
      },
      {
        id: 'sd',
        anchorKey: 'sd',
        title: 'Hirose DM3AT microSD',
        detail: 'SDSPI GPIO10–13 + GPIO14 card detect',
        slotY: 74,
      },
    ],
  },
  {
    id: 'audio-stage',
    title: 'DAC and headphone stage',
    body: 'TI TAD5212 converts 64-BCLK I²S without external MCLK. Two 1000 µF Panasonic capacitors AC-couple OUT1P/OUT2P to the grounded 3.5 mm TRS jack.',
    w: 1.8,
    az: -0.52,
    el: 0.82,
    dist: 22.8,
    shiftX: -1.25,
    panelLift: 4.5,
    spacerLift: 2.2,
    mainLift: -0.2,
    panelFade: 0,
    spacerFade: 0,
    mainFade: 1,
    partLift: { brain: 0, audio: 1.45, power: 0, panelParts: 0 },
    callouts: [
      {
        id: 'caps',
        anchorKey: 'cap1Top',
        title: '2 × 1000 µF coupling',
        detail: 'fc = 9.95 Hz @ 16 Ω · grounded TRS sleeve',
        slotY: 24,
      },
      {
        id: 'trs',
        anchorKey: 'trsBarrel',
        title: 'CUI SJ1-3513N TRS',
        detail: 'ESD protected · 10 kΩ bleed resistors',
        slotY: 48,
      },
      {
        id: 'dac',
        anchorKey: 'dac',
        title: 'TI TAD5212 (0x50)',
        detail: '110 dB SNR · 62.5 mW @ 16 Ω · 0.5 dB steps',
        slotY: 72,
      },
    ],
  },
  {
    id: 'power-wheel',
    title: 'Power path and wheel',
    body: 'USB-C feeds a BQ24074 1S charger and TPS63001 3.3 V buck-boost, with FB1 isolating AVDD. A Bourns PEC09 encoder rides the right edge.',
    w: 1.8,
    az: -0.58,
    el: 0.88,
    dist: 23.5,
    shiftX: -1.25,
    panelLift: 4.5,
    spacerLift: 2.2,
    mainLift: -0.3,
    panelFade: 0,
    spacerFade: 0,
    mainFade: 1,
    partLift: { brain: 0, audio: 0, power: 1.55, panelParts: 0 },
    callouts: [
      {
        id: 'wheel',
        anchorKey: 'wheel',
        title: 'Bourns PEC09 wheel',
        detail: 'Gray quadrature on GPIO18 / GPIO21',
        slotY: 26,
      },
      {
        id: 'pwr',
        anchorKey: 'bq',
        title: 'BQ24074 + TPS63001',
        detail: '357 mA 1S charger + 3.3 V forced-PWM',
        slotY: 54,
      },
      {
        id: 'usbc',
        anchorKey: 'usb',
        title: 'USB Type-C sink',
        detail: '5.1 kΩ CC pull-downs · 90 Ω D+/D−',
        slotY: 78,
      },
    ],
  },
  {
    id: 'together',
    title: 'Together again',
    body: 'Every signal, mounting hole, and clearance stays verifiable across both KiCad projects before a single board is ordered.',
    w: 1.1,
    az: -0.4,
    el: 0.88,
    dist: 23.0,
    shiftX: -1.1,
    panelLift: 0.78,
    spacerLift: 0,
    mainLift: -0.78,
    panelFade: 1,
    spacerFade: 1,
    mainFade: 1,
    partLift: { brain: 0, audio: 0, power: 0, panelParts: 0 },
    callouts: [],
  },
];

const TOTAL_WEIGHT = STATES.reduce((acc, s) => acc + s.w, 0);
const HALF_BLEND = 0.26;
const STATE_BOUNDS = (() => {
  let cursor = 0;
  return STATES.map((s) => {
    const start = cursor;
    const end = cursor + s.w;
    cursor = end;
    return { start, end, mid: (start + end) / 2 };
  });
})();

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

const mmX = (x: number) => (x - 30) / 10;
const mmY = (y: number) => (48 - y) / 10;

function applyBoardUVs(geo: THREE.BufferGeometry) {
  const pos = geo.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uvs[i * 2] = (x + 3.0) / 6.0;
    uvs[i * 2 + 1] = (y + 4.8) / 9.6;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}

function createPanelShape(): THREE.Shape {
  const pts: Array<[number, number]> = [
    [0, 0],
    [6.5, 0],
    [6.5, 14],
    [8.5, 16],
    [50, 16],
    [52, 14],
    [52, 0],
    [60, 0],
    [60, 24],
    [50, 24],
    [48, 26],
    [48, 37.5],
    [50, 39.5],
    [60, 39.5],
    [60, 96],
    [0, 96],
  ];
  const shape = new THREE.Shape();
  shape.moveTo(mmX(pts[0][0]), mmY(pts[0][1]));
  for (let i = 1; i < pts.length; i++) {
    shape.lineTo(mmX(pts[i][0]), mmY(pts[i][1]));
  }
  shape.closePath();

  [
    [3.5, 4],
    [56.5, 4],
    [3.5, 92],
    [56.5, 92],
  ].forEach(([hx, hy]) => {
    const hole = new THREE.Path();
    hole.absarc(mmX(hx), mmY(hy), 0.11, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  });

  return shape;
}

function createMainShape(): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(-3.0, -4.8);
  shape.lineTo(3.0, -4.8);
  shape.lineTo(3.0, 4.8);
  shape.lineTo(-3.0, 4.8);
  shape.closePath();

  [
    [3.5, 4],
    [56.5, 4],
    [3.5, 92],
    [56.5, 92],
  ].forEach(([hx, hy]) => {
    const hole = new THREE.Path();
    hole.absarc(mmX(hx), mmY(hy), 0.11, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  });
  return shape;
}

function createOledCanvasTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#040606';
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = '#f4f7f6';
    ctx.beginPath();
    ctx.moveTo(10, 8);
    ctx.lineTo(10, 22);
    ctx.lineTo(22, 15);
    ctx.closePath();
    ctx.fill();
    ctx.font = '600 13px monospace';
    ctx.fillText('PLAY', 30, 19);
    ctx.fillText('VOL 12', 100, 19);
    ctx.fillText('82%', 192, 19);
    ctx.strokeStyle = '#f4f7f6';
    ctx.lineWidth = 2;
    ctx.strokeRect(228, 9, 20, 11);
    ctx.fillRect(230, 11, 13, 7);
    ctx.font = '700 22px sans-serif';
    ctx.fillText('Night train', 10, 48);
    ctx.font = '400 13px sans-serif';
    ctx.fillStyle = '#b4b2aa';
    ctx.fillText('Artist / Album', 10, 68);
    ctx.strokeStyle = '#f4f7f6';
    ctx.beginPath();
    ctx.moveTo(10, 82);
    ctx.lineTo(246, 82);
    ctx.stroke();
    ctx.fillStyle = '#f4f7f6';
    ctx.fillRect(10, 79, 86, 6);
    ctx.font = '400 13px monospace';
    ctx.fillText('01:18', 10, 102);
    ctx.fillText('03:52', 206, 102);
    ctx.fillStyle = '#d4ab5c';
    ctx.fillText('FLAC   44.1 kHz   16 bit', 10, 120);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function StackTeardown3D() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const tagRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const [activeIdx, setActiveIdx] = useState(0);
  const [webglOk] = useState(() => {
    if (typeof document === 'undefined') return true;
    try {
      const c = document.createElement('canvas');
      return Boolean(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch {
      return false;
    }
  });
  const reduced = usePrefersReducedMotion();

  const scrollProgressRef = useRef(0);
  const manualTargetRef = useRef<number | null>(null);
  const dragOffsetRef = useRef({ az: 0, el: 0 });
  const activeStateRef = useRef(0);

  useEffect(() => {
    const host = canvasHostRef.current;
    const stage = stageRef.current;
    if (!host || !stage || !webglOk) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const w0 = host.clientWidth || window.innerWidth;
    const h0 = host.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w0, h0, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(28, w0 / h0, 0.1, 120);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.85);
    keyLight.position.set(7, 10, 12);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdbe8e4, 0.9);
    fillLight.position.set(-10, -5, 8);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xd4ab5c, 1.05);
    rimLight.position.set(4, -7, -10);
    scene.add(rimLight);

    const texLoader = new THREE.TextureLoader();
    const mainTex = texLoader.load('/assets/kimo/main-uv.png');
    mainTex.colorSpace = THREE.SRGBColorSpace;
    mainTex.anisotropy = 8;
    const panelTex = texLoader.load('/assets/kimo/panel-uv.png');
    panelTex.colorSpace = THREE.SRGBColorSpace;
    panelTex.anisotropy = 8;
    const oledTex = createOledCanvasTexture();

    const root = new THREE.Group();
    scene.add(root);

    const panelMats: THREE.MeshStandardMaterial[] = [];
    const spacerMats: THREE.MeshStandardMaterial[] = [];
    const mainMats: THREE.MeshStandardMaterial[] = [];

    const regMat = (arr: THREE.MeshStandardMaterial[], mat: THREE.MeshStandardMaterial) => {
      mat.transparent = true;
      arr.push(mat);
      return mat;
    };

    const pcbThickness = 0.16;
    const extrudeOpts: THREE.ExtrudeGeometryOptions = {
      depth: pcbThickness,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 2,
      curveSegments: 16,
    };

    // 1. MAIN BOARD
    const mainGroup = new THREE.Group();
    root.add(mainGroup);

    const mainGeo = new THREE.ExtrudeGeometry(createMainShape(), extrudeOpts);
    applyBoardUVs(mainGeo);
    mainGeo.translate(0, 0, -pcbThickness / 2);

    const mainFaceMat = regMat(
      mainMats,
      new THREE.MeshStandardMaterial({
        map: mainTex,
        roughness: 0.42,
        metalness: 0.16,
        envMapIntensity: 0.7,
      })
    );
    const pcbSideMat = regMat(
      mainMats,
      new THREE.MeshStandardMaterial({ color: 0x163829, roughness: 0.55, metalness: 0.12 })
    );
    mainGroup.add(new THREE.Mesh(mainGeo, [mainFaceMat, pcbSideMat]));

    const shieldMat = regMat(
      mainMats,
      new THREE.MeshStandardMaterial({ color: 0xbec5c2, roughness: 0.28, metalness: 0.86 })
    );
    const darkIcMat = regMat(
      mainMats,
      new THREE.MeshStandardMaterial({ color: 0x18191b, roughness: 0.52, metalness: 0.15 })
    );
    const goldPinMat = regMat(
      mainMats,
      new THREE.MeshStandardMaterial({ color: 0xd4ab5c, roughness: 0.22, metalness: 0.92 })
    );
    const creamPlasticMat = regMat(
      mainMats,
      new THREE.MeshStandardMaterial({ color: 0xe6e3d8, roughness: 0.55, metalness: 0.05 })
    );

    interface LiftPart {
      group: THREE.Group;
      guide: THREE.Line;
      baseZ: number;
      domain: 'brain' | 'audio' | 'power';
    }
    const liftParts: LiftPart[] = [];
    const guideMat = new THREE.LineBasicMaterial({
      color: 0xd4ab5c,
      transparent: true,
      opacity: 0,
    });

    const addLiftable = (
      xMm: number,
      yMm: number,
      zOffset: number,
      domain: 'brain' | 'audio' | 'power',
      buildFn: (g: THREE.Group) => void
    ) => {
      const g = new THREE.Group();
      const wx = mmX(xMm);
      const wy = mmY(yMm);
      const baseZ = pcbThickness / 2 + zOffset;
      g.position.set(wx, wy, baseZ);
      buildFn(g);
      mainGroup.add(g);

      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(wx, wy, pcbThickness / 2 + 0.02),
        new THREE.Vector3(wx, wy, baseZ + 0.1),
      ]);
      const guide = new THREE.Line(lineGeo, guideMat.clone());
      mainGroup.add(guide);
      liftParts.push({ group: g, guide, baseZ, domain });
      return g;
    };

    const espPart = addLiftable(29.0, 5.7, 0.12, 'brain', (g) => {
      g.add(new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.54, 0.22), shieldMat));
      const ant = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.34, 0.08), darkIcMat);
      ant.position.set(0, 0.88, -0.04);
      g.add(ant);
    });

    const sdPart = addLiftable(14.0, 87.0, 0.1, 'brain', (g) => {
      g.add(new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.48, 0.18), shieldMat));
    });

    const dacPart = addLiftable(34.0, 58.0, 0.06, 'audio', (g) => {
      g.add(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.1), darkIcMat));
      const padRing = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.52, 0.02), goldPinMat);
      padRing.position.z = -0.045;
      g.add(padRing);
    });

    const capGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.96, 28);
    capGeo.rotateX(Math.PI / 2);
    const cap1TopObj = new THREE.Object3D();
    cap1TopObj.position.set(0, 0, 0.48);
    addLiftable(41.0, 45.0, 0.48, 'audio', (g) => {
      g.add(new THREE.Mesh(capGeo, shieldMat));
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.84, 0.08), darkIcMat);
      base.position.z = -0.44;
      g.add(base);
      g.add(cap1TopObj);
    });
    addLiftable(43.0, 71.0, 0.48, 'audio', (g) => {
      g.add(new THREE.Mesh(capGeo, shieldMat));
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.84, 0.08), darkIcMat);
      base.position.z = -0.44;
      g.add(base);
    });

    const trsBarrelObj = new THREE.Object3D();
    trsBarrelObj.position.set(0.58, 0, 0);
    addLiftable(54.8, 59.0, 0.27, 'audio', (g) => {
      g.add(new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.05, 0.54), darkIcMat));
      const barrelGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.28, 24);
      barrelGeo.rotateZ(Math.PI / 2);
      const barrel = new THREE.Mesh(barrelGeo, shieldMat);
      barrel.position.set(0.62, 0, 0);
      g.add(barrel);
      g.add(trsBarrelObj);
    });

    const bqPart = addLiftable(13.0, 67.0, 0.06, 'power', (g) => {
      g.add(new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 0.09), darkIcMat));
      const jst = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.85, 0.38), creamPlasticMat);
      jst.position.set(-0.6, 0.3, 0.14);
      g.add(jst);
    });

    const usbPart = addLiftable(30.0, 91.5, 0.16, 'power', (g) => {
      g.add(new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.74, 0.32), shieldMat));
    });

    const wheelPart = addLiftable(54.0, 36.0, 0.24, 'power', (g) => {
      g.add(new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.06, 0.46), shieldMat));
      const wheelGeo = new THREE.CylinderGeometry(0.54, 0.54, 0.24, 28);
      wheelGeo.rotateZ(Math.PI / 2);
      const knurl = new THREE.Mesh(wheelGeo, darkIcMat);
      knurl.position.set(0.75, 0, 0);
      g.add(knurl);
    });

    const pinGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.62, 10);
    pinGeo.rotateX(Math.PI / 2);
    const j4AnchorObj = new THREE.Object3D();
    j4AnchorObj.position.set(mmX(20.8), mmY(23.0), pcbThickness / 2 + 0.55);
    mainGroup.add(j4AnchorObj);

    [
      [17.0, 23.0],
      [19.54, 23.0],
      [22.08, 23.0],
      [24.62, 23.0],
      [8.7, 25.0],
      [8.7, 27.54],
      [8.7, 30.08],
      [8.7, 32.62],
      [49.3, 43.0],
      [51.84, 43.0],
    ].forEach(([px, py]) => {
      const pin = new THREE.Mesh(pinGeo, goldPinMat);
      pin.position.set(mmX(px), mmY(py), pcbThickness / 2 + 0.32);
      mainGroup.add(pin);
    });

    // 2. SPACERS
    const spacerGroup = new THREE.Group();
    root.add(spacerGroup);
    const spacerBodyMat = regMat(
      spacerMats,
      new THREE.MeshStandardMaterial({ color: 0xc9a35b, roughness: 0.32, metalness: 0.62 })
    );
    const spacerGeo = new THREE.CylinderGeometry(0.16, 0.16, 1.4, 6);
    spacerGeo.rotateX(Math.PI / 2);

    let spacerTRObj = new THREE.Object3D();
    [
      [3.5, 4.0],
      [56.5, 4.0],
      [3.5, 92.0],
      [56.5, 92.0],
    ].forEach(([hx, hy], idx) => {
      const sp = new THREE.Mesh(spacerGeo, spacerBodyMat);
      sp.position.set(mmX(hx), mmY(hy), 0);
      spacerGroup.add(sp);
      if (idx === 1) spacerTRObj = sp;
    });

    // 3. FRONT PANEL
    const panelGroup = new THREE.Group();
    root.add(panelGroup);

    const panelGeo = new THREE.ExtrudeGeometry(createPanelShape(), extrudeOpts);
    applyBoardUVs(panelGeo);
    panelGeo.translate(0, 0, -pcbThickness / 2);

    const panelFaceMat = regMat(
      panelMats,
      new THREE.MeshStandardMaterial({
        map: panelTex,
        roughness: 0.42,
        metalness: 0.14,
        envMapIntensity: 0.7,
      })
    );
    const panelSideMat = regMat(
      panelMats,
      new THREE.MeshStandardMaterial({ color: 0x163829, roughness: 0.55, metalness: 0.12 })
    );
    panelGroup.add(new THREE.Mesh(panelGeo, [panelFaceMat, panelSideMat]));

    const panelDarkMat = regMat(
      panelMats,
      new THREE.MeshStandardMaterial({ color: 0x151719, roughness: 0.55, metalness: 0.12 })
    );
    const switchBlueMat = regMat(
      panelMats,
      new THREE.MeshStandardMaterial({ color: 0x3b76e2, roughness: 0.36, metalness: 0.1 })
    );
    const oledScreenMat = new THREE.MeshBasicMaterial({ map: oledTex, transparent: true });

    const oledGroup = new THREE.Group();
    oledGroup.position.set(mmX(30), mmY(33.5), pcbThickness / 2 + 0.2);
    const oledModule = new THREE.Mesh(new THREE.BoxGeometry(2.68, 2.68, 0.22), panelDarkMat);
    const oledPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.15), oledScreenMat);
    oledPlane.position.set(0, 0.18, 0.12);
    oledGroup.add(oledModule, oledPlane);
    panelGroup.add(oledGroup);

    const swBaseGeo = new THREE.BoxGeometry(0.62, 0.4, 0.18);
    const swCapGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.12, 16);
    swCapGeo.rotateX(Math.PI / 2);

    const swGroups: THREE.Group[] = [];
    [
      [12, 60],
      [30, 60],
      [48, 60],
      [30, 78],
    ].forEach(([sx, sy]) => {
      const sg = new THREE.Group();
      sg.position.set(mmX(sx), mmY(sy), pcbThickness / 2 + 0.09);
      const b = new THREE.Mesh(swBaseGeo, panelDarkMat);
      const c = new THREE.Mesh(swCapGeo, switchBlueMat);
      c.position.z = 0.13;
      sg.add(b, c);
      panelGroup.add(sg);
      swGroups.push(sg);
    });

    const panelEdgeAnchor = new THREE.Object3D();
    panelEdgeAnchor.position.set(mmX(55.5), mmY(17.5), 0.08);
    panelGroup.add(panelEdgeAnchor);

    const mainCenterAnchor = new THREE.Object3D();
    mainCenterAnchor.position.set(0, 0, 0.1);
    mainGroup.add(mainCenterAnchor);

    const anchors: Record<string, THREE.Object3D> = {
      panelEdge: panelEdgeAnchor,
      oled: oledGroup,
      swPlay: swGroups[1],
      spacerTR: spacerTRObj,
      j4: j4AnchorObj,
      mainCenter: mainCenterAnchor,
      esp: espPart,
      sd: sdPart,
      dac: dacPart,
      cap1Top: cap1TopObj,
      trsBarrel: trsBarrelObj,
      bq: bqPart,
      usb: usbPart,
      wheel: wheelPart,
    };

    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      dragOffsetRef.current.az = THREE.MathUtils.clamp(
        dragOffsetRef.current.az - dx * 0.006,
        -1.2,
        1.2
      );
      dragOffsetRef.current.el = THREE.MathUtils.clamp(
        dragOffsetRef.current.el - dy * 0.005,
        -0.45,
        0.45
      );
    };
    const onPointerUp = () => {
      dragging = false;
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!host) return;
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    window.addEventListener('resize', onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(host);

    const evalState = (p: number) => {
      const s = p * TOTAL_WEIGHT;
      const weights = STATES.map((_, idx) => {
        const b = STATE_BOUNDS[idx];
        if (idx === 0) {
          return 1 - smoothstep(b.end - HALF_BLEND, b.end + HALF_BLEND, s);
        }
        if (idx === STATES.length - 1) {
          return smoothstep(b.start - HALF_BLEND, b.start + HALF_BLEND, s);
        }
        const enter = smoothstep(b.start - HALF_BLEND, b.start + HALF_BLEND, s);
        const exit = 1 - smoothstep(b.end - HALF_BLEND, b.end + HALF_BLEND, s);
        return Math.min(enter, exit);
      });

      const sumW = weights.reduce((a, b) => a + b, 0) || 1;
      let az = 0,
        el = 0,
        dist = 0,
        shiftX = 0,
        panelLift = 0,
        spacerLift = 0,
        mainLift = 0,
        panelFade = 0,
        spacerFade = 0,
        mainFade = 0,
        liftBrain = 0,
        liftAudio = 0,
        liftPower = 0,
        liftPanelParts = 0;

      let dominantIdx = 0;
      let maxW = -1;
      weights.forEach((wt, i) => {
        const n = wt / sumW;
        const st = STATES[i];
        az += st.az * n;
        el += st.el * n;
        dist += st.dist * n;
        shiftX += st.shiftX * n;
        panelLift += st.panelLift * n;
        spacerLift += st.spacerLift * n;
        mainLift += st.mainLift * n;
        panelFade += st.panelFade * n;
        spacerFade += st.spacerFade * n;
        mainFade += st.mainFade * n;
        liftBrain += st.partLift.brain * n;
        liftAudio += st.partLift.audio * n;
        liftPower += st.partLift.power * n;
        liftPanelParts += st.partLift.panelParts * n;
        if (wt > maxW) {
          maxW = wt;
          dominantIdx = i;
        }
      });

      return {
        dominantIdx,
        az,
        el,
        dist,
        shiftX,
        panelLift,
        spacerLift,
        mainLift,
        panelFade,
        spacerFade,
        mainFade,
        liftBrain,
        liftAudio,
        liftPower,
        liftPanelParts,
      };
    };

    let curP = 0;
    let curDragAz = 0;
    let curDragEl = 0;
    const projVec = new THREE.Vector3();

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);

      const targetP =
        manualTargetRef.current !== null ? manualTargetRef.current : scrollProgressRef.current;
      curP += (targetP - curP) * 0.12;

      curDragAz += (dragOffsetRef.current.az - curDragAz) * 0.1;
      curDragEl += (dragOffsetRef.current.el - curDragEl) * 0.1;

      const st = evalState(curP);

      if (activeStateRef.current !== st.dominantIdx) {
        activeStateRef.current = st.dominantIdx;
        setActiveIdx(st.dominantIdx);
      }

      panelGroup.position.z = st.panelLift;
      spacerGroup.position.z = st.spacerLift;
      mainGroup.position.z = st.mainLift;

      panelGroup.visible = st.panelFade > 0.03;
      spacerGroup.visible = st.spacerFade > 0.03;
      mainGroup.visible = st.mainFade > 0.03;

      panelMats.forEach((m) => (m.opacity = st.panelFade));
      oledScreenMat.opacity = st.panelFade;
      spacerMats.forEach((m) => (m.opacity = st.spacerFade));
      mainMats.forEach((m) => (m.opacity = st.mainFade));

      oledGroup.position.z = pcbThickness / 2 + 0.2 + st.liftPanelParts;
      swGroups.forEach((sg) => {
        sg.position.z = pcbThickness / 2 + 0.09 + st.liftPanelParts * 0.72;
      });

      liftParts.forEach((lp) => {
        const lift =
          lp.domain === 'brain'
            ? st.liftBrain
            : lp.domain === 'audio'
              ? st.liftAudio
              : st.liftPower;
        lp.group.position.z = lp.baseZ + lift;
        const posAttr = lp.guide.geometry.attributes.position as THREE.BufferAttribute;
        posAttr.setZ(1, lp.baseZ + lift);
        posAttr.needsUpdate = true;
        const gMat = lp.guide.material as THREE.LineBasicMaterial;
        gMat.opacity = Math.min(0.85, lift * 0.75) * st.mainFade;
        lp.guide.visible = gMat.opacity > 0.02;
      });

      const az = st.az + curDragAz;
      const el = THREE.MathUtils.clamp(st.el + curDragEl, 0.22, 1.48);
      const isNarrow = window.innerWidth < 1024;
      let dist = st.dist;
      if (isNarrow) {
        const vTan = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
        const hTan = vTan * Math.max(0.4, camera.aspect);
        const minDistForWidth = 5.4 / hTan;
        const minDistForHeight = 6.2 / vTan;
        dist = Math.max(st.dist + 5.0, minDistForWidth, minDistForHeight);
      }
      const targetX = isNarrow ? 0 : st.shiftX;
      const fadeSum = st.panelFade + st.mainFade || 1;
      const focusZ =
        (st.panelFade * st.panelLift + st.mainFade * st.mainLift) / fadeSum +
        (isNarrow ? 0.0 : 0.15);

      camera.position.set(
        targetX + dist * Math.sin(el) * Math.sin(az),
        -dist * Math.cos(el),
        dist * Math.sin(el) * Math.cos(az)
      );
      camera.up.set(0, 0, 1);
      camera.lookAt(targetX, isNarrow ? 0 : -0.1, focusZ);

      renderer.render(scene, camera);

      const svg = svgRef.current;
      const showLeaders = window.innerWidth >= 1120 && st.dominantIdx === activeStateRef.current;
      if (svg) {
        const width = stage.clientWidth;
        const height = stage.clientHeight;
        svg.setAttribute('viewBox', `0 0 ${width} ${height}`);

        const currentCallouts = STATES[st.dominantIdx].callouts;
        const activeIds = new Set(currentCallouts.map((c) => c.id));

        while (svg.firstChild) svg.removeChild(svg.firstChild);

        Object.entries(tagRefs.current).forEach(([cid, elNode]) => {
          if (!elNode) return;
          if (!showLeaders || !activeIds.has(cid)) {
            elNode.style.opacity = '0';
            elNode.style.pointerEvents = 'none';
            return;
          }
          const spec = currentCallouts.find((c) => c.id === cid);
          const anchor = spec ? anchors[spec.anchorKey] : null;
          if (!spec || !anchor) return;

          anchor.updateWorldMatrix(true, false);
          anchor.getWorldPosition(projVec);
          projVec.project(camera);

          const ax = (projVec.x * 0.5 + 0.5) * width;
          const ay = (-projVec.y * 0.5 + 0.5) * height;

          const cardW = 208;
          const cardX = width - Math.max(24, Math.min(64, width * 0.04)) - cardW;
          const cardY = (spec.slotY / 100) * height;

          elNode.style.transform = `translate3d(${cardX}px, ${cardY}px, 0)`;
          elNode.style.opacity = '1';
          elNode.style.pointerEvents = 'auto';

          const kneeX = cardX - 28;
          const lineY = cardY + 14;

          const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          path.setAttribute(
            'd',
            `M ${ax.toFixed(1)} ${ay.toFixed(1)} L ${kneeX.toFixed(1)} ${lineY.toFixed(1)} L ${cardX.toFixed(1)} ${lineY.toFixed(1)}`
          );
          path.setAttribute('fill', 'none');
          path.setAttribute('stroke', '#d4ab5c');
          path.setAttribute('stroke-width', '1');
          path.setAttribute('stroke-opacity', '0.85');
          svg.appendChild(path);

          const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          dot.setAttribute('cx', ax.toFixed(1));
          dot.setAttribute('cy', ay.toFixed(1));
          dot.setAttribute('r', '3');
          dot.setAttribute('fill', '#d4ab5c');
          svg.appendChild(dot);
        });
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      ro.disconnect();
      mainTex.dispose();
      panelTex.dispose();
      oledTex.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [webglOk]);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage || reduced) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const st = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: () => `+=${STATES.length * 640}`,
        pin: stage,
        pinSpacing: true,
        scrub: true,
        onUpdate: (self) => {
          manualTargetRef.current = null;
          scrollProgressRef.current = self.progress;
        },
      });
      return () => st.kill();
    });

    return () => mm.revert();
  }, [reduced]);

  const jumpToState = (idx: number) => {
    const clamped = Math.max(0, Math.min(STATES.length - 1, idx));
    const b = STATE_BOUNDS[clamped];
    const p = b.mid / TOTAL_WEIGHT;
    manualTargetRef.current = p;
    scrollProgressRef.current = p;
    setActiveIdx(clamped);
  };

  const resetOrbit = () => {
    dragOffsetRef.current.az = 0;
    dragOffsetRef.current.el = 0;
  };

  const current = STATES[activeIdx];
  const allUniqueCallouts = Array.from(
    new Map(STATES.flatMap((s) => s.callouts).map((c) => [c.id, c])).values()
  );

  return (
    <section
      id="apart"
      ref={sectionRef}
      className="relative bg-[#0b0b0c] text-[#ecebe6] border-t border-[#ecebe6]/10"
    >
      <div
        ref={stageRef}
        className="relative flex flex-col justify-between min-h-[100svh] lg:block lg:h-[100svh] w-full overflow-hidden bg-[#0b0b0c]"
      >
        {/* Top Heading on Mobile (hidden on lg where left rail handles it) */}
        <div className="relative z-30 px-4 pt-20 pb-2 sm:px-8 lg:hidden">
          <p className="font-mono text-[13px] text-[#d4ab5c]">kimo@rev-b1:~# ./take-apart</p>
          <h2 className="mt-1.5 font-display text-3xl font-medium tracking-[-0.025em] text-[#ecebe6] sm:text-4xl">
            What is inside
          </h2>
        </div>

        {/* WebGL Canvas: Dedicated middle slot on mobile, full-bleed background on lg+ */}
        {webglOk ? (
          <div
            ref={canvasHostRef}
            data-cursor="DRAG"
            className="relative h-[44svh] min-h-[320px] w-full shrink-0 lg:absolute lg:inset-0 lg:h-full cursor-grab active:cursor-grabbing"
          />
        ) : (
          <div className="flex h-[44svh] lg:h-full items-center justify-center p-8">
            <img
              src="/assets/kimo/stack.png"
              width={1860}
              height={1302}
              alt="KIMO B1 stack assembly"
              className="max-h-full lg:max-h-[80vh] w-auto object-contain"
            />
          </div>
        )}

        <svg
          ref={svgRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 hidden h-full w-full xl:block"
        />

        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 hidden xl:block">
          {allUniqueCallouts.map((c) => (
            <div
              key={c.id}
              ref={(el) => {
                tagRefs.current[c.id] = el;
              }}
              style={{ opacity: 0 }}
              className="absolute top-0 left-0 w-[208px] border-t border-[#d4ab5c] bg-[#0b0b0c]/75 pt-2 pb-1.5 backdrop-blur-[2px] transition-opacity duration-200"
            >
              <div className="font-mono text-[11px] font-medium text-[#ecebe6]">{c.title}</div>
              <div className="mt-0.5 text-[12px] leading-snug text-[#b4b2aa]">{c.detail}</div>
            </div>
          ))}
        </div>

        <div className="pointer-events-none relative z-30 mx-auto flex w-full max-w-[1440px] flex-col justify-between px-4 pb-8 pt-2 sm:px-8 lg:h-full lg:px-16 lg:pt-20">
          <div className="hidden max-w-[300px] lg:block">
            <p className="font-mono text-[13px] text-[#d4ab5c]">kimo@rev-b1:~# ./take-apart</p>
            <h2 className="mt-2 font-display text-3xl font-medium tracking-[-0.025em] text-[#ecebe6] sm:text-4xl lg:text-[42px] lg:leading-[1.06]">
              What is inside
            </h2>
          </div>

          <div className="mt-auto w-full lg:max-w-[320px]">
            <div className="pointer-events-auto border-t border-[#ecebe6]/15 pt-4">
              <div className="flex items-center justify-between font-mono text-[11px] text-[#8d8b84]">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => jumpToState(activeIdx - 1)}
                    disabled={activeIdx === 0}
                    aria-label="Previous teardown stage"
                    className="rounded border border-[#ecebe6]/15 p-1 text-[#b4b2aa] hover:border-[#d4ab5c] hover:text-[#ecebe6] disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronLeft className="h-3 w-3" />
                  </button>
                  <span className="text-[#d4ab5c]">
                    {String(activeIdx + 1).padStart(2, '0')} / {String(STATES.length).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => jumpToState(activeIdx + 1)}
                    disabled={activeIdx === STATES.length - 1}
                    aria-label="Next teardown stage"
                    className="rounded border border-[#ecebe6]/15 p-1 text-[#b4b2aa] hover:border-[#d4ab5c] hover:text-[#ecebe6] disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronRight className="h-3 w-3" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={resetOrbit}
                  className="inline-flex items-center gap-1.5 text-[#8d8b84] hover:text-[#ecebe6] cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset angle</span>
                </button>
              </div>

              <h3 className="mt-2 font-display text-[22px] font-medium tracking-[-0.01em] text-[#ecebe6]">
                {current.title}
              </h3>

              <p className="mt-2 text-[14px] leading-[1.55] text-[#b4b2aa]">{current.body}</p>

              <div className="mt-4 flex items-center gap-1.5" role="tablist" aria-label="Teardown stages">
                {STATES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-label={`Stage ${idx + 1}: ${s.title}`}
                    aria-selected={idx === activeIdx}
                    onClick={() => jumpToState(idx)}
                    className={`h-1 flex-1 rounded-full transition-all cursor-pointer ${
                      idx === activeIdx
                        ? 'bg-[#d4ab5c]'
                        : 'bg-[#ecebe6]/15 hover:bg-[#ecebe6]/35'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
