import * as THREE from 'three';

export interface ProceduralTextureSet {
  brushedMetalMap: THREE.CanvasTexture;
  brushedMetalBump: THREE.CanvasTexture;
  powderCoatMap: THREE.CanvasTexture;
  powderCoatRoughness: THREE.CanvasTexture;
  asphaltMap: THREE.CanvasTexture;
  asphaltBump: THREE.CanvasTexture;
  concreteMap: THREE.CanvasTexture;
  concreteBump: THREE.CanvasTexture;
  rubberBump: THREE.CanvasTexture;
  braidedWireMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  skyDomeMap: THREE.CanvasTexture;
  pumpDisplayMap: THREE.CanvasTexture;
  octanePanelMap: THREE.CanvasTexture;
  gaugeDialMap: THREE.CanvasTexture;
  nozzlePlateMap: THREE.CanvasTexture;
  dispose: () => void;
}

// Deterministic pseudo-random helper (no Math.random())
function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX: number,
  repeatY: number,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(maxAnisotropy = 4): ProceduralTextureSet {
  // 1. Brushed Steel / Machined Aluminum (512x512)
  const [bmCanvas, bmCtx] = makeCanvas(512, 512);
  const [bbCanvas, bbCtx] = makeCanvas(512, 512);
  bmCtx.fillStyle = '#c8cdd3';
  bmCtx.fillRect(0, 0, 512, 512);
  bbCtx.fillStyle = '#808080';
  bbCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y++) {
    const streak = hash2(y, 1.3);
    const bright = Math.round(190 + (streak - 0.5) * 34);
    bmCtx.fillStyle = `rgb(${bright},${bright + 2},${bright + 5})`;
    bmCtx.fillRect(0, y, 512, 1);
    const bumpVal = Math.round(128 + (streak - 0.5) * 80);
    bbCtx.fillStyle = `rgb(${bumpVal},${bumpVal},${bumpVal})`;
    bbCtx.fillRect(0, y, 512, 1);
  }
  const brushedMetalMap = configureTexture(bmCanvas, true, 2, 2, maxAnisotropy);
  const brushedMetalBump = configureTexture(bbCanvas, false, 2, 2, maxAnisotropy);

  // 2. Powder-Coated Housing Grain (512x512)
  const [pcCanvas, pcCtx] = makeCanvas(512, 512);
  const [prCanvas, prCtx] = makeCanvas(512, 512);
  pcCtx.fillStyle = '#ffffff';
  pcCtx.fillRect(0, 0, 512, 512);
  prCtx.fillStyle = '#747474';
  prCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 14000; i++) {
    const x = Math.floor(hash2(i, 3.1) * 512);
    const y = Math.floor(hash2(i, 7.9) * 512);
    const v = 236 + Math.floor(hash2(i, 11.4) * 19);
    pcCtx.fillStyle = `rgb(${v},${v},${v})`;
    pcCtx.fillRect(x, y, 2, 2);
    const rv = 102 + Math.floor(hash2(i, 17.2) * 44);
    prCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    prCtx.fillRect(x, y, 2, 2);
  }
  const powderCoatMap = configureTexture(pcCanvas, true, 2, 2, maxAnisotropy);
  const powderCoatRoughness = configureTexture(prCanvas, false, 2, 2, maxAnisotropy);

  // 3. Textured Gas Station Asphalt (512x512)
  const [aCanvas, aCtx] = makeCanvas(512, 512);
  const [abCanvas, abCtx] = makeCanvas(512, 512);
  aCtx.fillStyle = '#383e47';
  aCtx.fillRect(0, 0, 512, 512);
  abCtx.fillStyle = '#808080';
  abCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 180; i++) {
    const x = hash2(i, 4.3) * 512;
    const y = hash2(i, 8.7) * 512;
    const r = 18 + hash2(i, 5.1) * 48;
    const g = aCtx.createRadialGradient(x, y, 0, x, y, r);
    const dark = hash2(i, 2.9) > 0.45;
    g.addColorStop(0, dark ? 'rgba(38,42,49,0.28)' : 'rgba(82,90,102,0.18)');
    g.addColorStop(1, 'rgba(56,62,71,0)');
    aCtx.fillStyle = g;
    aCtx.beginPath();
    aCtx.arc(x, y, r, 0, Math.PI * 2);
    aCtx.fill();
  }
  for (let i = 0; i < 16000; i++) {
    const x = Math.floor(hash2(i, 13.7) * 512);
    const y = Math.floor(hash2(i, 19.1) * 512);
    const d = (hash2(i, 23.3) - 0.5) * 46;
    const v = Math.max(30, Math.min(115, Math.round(62 + d)));
    aCtx.fillStyle = `rgb(${v},${v + 3},${v + 7})`;
    aCtx.fillRect(x, y, 2, 2);
    const bv = Math.max(60, Math.min(200, Math.round(128 + d * 1.9)));
    abCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    abCtx.fillRect(x, y, 2, 2);
  }
  const asphaltMap = configureTexture(aCanvas, true, 12, 12, maxAnisotropy);
  const asphaltBump = configureTexture(abCanvas, false, 12, 12, maxAnisotropy);

  // 4. Warm Concrete Pump Island Curb (512x512)
  const [cCanvas, cCtx] = makeCanvas(512, 512);
  const [cbCanvas, cbCtx] = makeCanvas(512, 512);
  cCtx.fillStyle = '#c8c4bc';
  cCtx.fillRect(0, 0, 512, 512);
  cbCtx.fillStyle = '#808080';
  cbCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) {
    const x = Math.floor(hash2(i, 12.1) * 512);
    const y = Math.floor(hash2(i, 15.7) * 512);
    const delta = (hash2(i, 19.3) - 0.5) * 28;
    const v = Math.max(150, Math.min(225, Math.round(196 + delta)));
    cCtx.fillStyle = `rgb(${v + 2},${v},${v - 5})`;
    cCtx.fillRect(x, y, 2, 2);
    const bv = Math.round(128 + delta * 1.3);
    cbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    cbCtx.fillRect(x, y, 2, 2);
  }
  const concreteMap = configureTexture(cCanvas, true, 3, 2, maxAnisotropy);
  const concreteBump = configureTexture(cbCanvas, false, 3, 2, maxAnisotropy);

  // 5. Molded Matte Rubber Bump (256x256)
  const [rCanvas, rCtx] = makeCanvas(256, 256);
  rCtx.fillStyle = '#808080';
  rCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 6000; i++) {
    const x = Math.floor(hash2(i, 21.4) * 256);
    const y = Math.floor(hash2(i, 23.8) * 256);
    const v = Math.round(108 + hash2(i, 27.1) * 40);
    rCtx.fillStyle = `rgb(${v},${v},${v})`;
    rCtx.fillRect(x, y, 2, 2);
  }
  const rubberBump = configureTexture(rCanvas, false, 4, 4, maxAnisotropy);

  // 6. Braided Copper Grounding Wire (256x256)
  const [wCanvas, wCtx] = makeCanvas(256, 256);
  wCtx.fillStyle = '#8b4e24';
  wCtx.fillRect(0, 0, 256, 256);
  wCtx.strokeStyle = '#e59a58';
  wCtx.lineWidth = 8;
  for (let i = -256; i < 512; i += 28) {
    wCtx.beginPath();
    wCtx.moveTo(i, 0);
    wCtx.lineTo(i + 256, 256);
    wCtx.stroke();
    wCtx.beginPath();
    wCtx.moveTo(i + 256, 0);
    wCtx.lineTo(i, 256);
    wCtx.stroke();
  }
  const braidedWireMap = configureTexture(wCanvas, true, 12, 1, maxAnisotropy);

  // 7. Soft Radial Contact Shadow Alpha Map (256x256)
  const [sCanvas, sCtx] = makeCanvas(256, 256);
  const sg = sCtx.createRadialGradient(128, 128, 12, 128, 128, 124);
  sg.addColorStop(0.0, 'rgba(12, 16, 24, 0.68)');
  sg.addColorStop(0.42, 'rgba(12, 16, 24, 0.36)');
  sg.addColorStop(0.76, 'rgba(12, 16, 24, 0.1)');
  sg.addColorStop(1.0, 'rgba(12, 16, 24, 0.0)');
  sCtx.fillStyle = sg;
  sCtx.fillRect(0, 0, 256, 256);
  const contactShadowMap = new THREE.CanvasTexture(sCanvas);
  contactShadowMap.colorSpace = THREE.SRGBColorSpace;
  contactShadowMap.needsUpdate = true;

  // 8. Golden-Hour Vibrant Blue Sky Dome Gradient (512x512)
  const [skyCanvas, skyCtx] = makeCanvas(512, 512);
  const skyGrad = skyCtx.createLinearGradient(0, 0, 0, 512);
  skyGrad.addColorStop(0.0, '#1e5fb3'); // crisp rich zenith blue
  skyGrad.addColorStop(0.28, '#3f8ee0'); // bright afternoon sky
  skyGrad.addColorStop(0.46, '#8ac6f2'); // soft horizon blue
  skyGrad.addColorStop(0.52, '#fbd8b2'); // golden-hour warm glow band
  skyGrad.addColorStop(0.62, '#a39d92'); // below horizon bounce tint
  skyGrad.addColorStop(1.0, '#4a4e56');
  skyCtx.fillStyle = skyGrad;
  skyCtx.fillRect(0, 0, 512, 512);

  // Soft painterly wispy clouds in upper hemisphere
  for (let i = 0; i < 24; i++) {
    const cx = hash2(i, 41.2) * 512;
    const cy = 95 + hash2(i, 18.7) * 115;
    const rw = 36 + hash2(i, 9.5) * 68;
    const rh = 10 + hash2(i, 31.1) * 18;
    const cg = skyCtx.createRadialGradient(cx, cy, 2, cx, cy, rw);
    cg.addColorStop(0, 'rgba(255, 249, 238, 0.42)');
    cg.addColorStop(0.55, 'rgba(255, 244, 224, 0.16)');
    cg.addColorStop(1, 'rgba(255, 244, 224, 0)');
    skyCtx.save();
    skyCtx.translate(cx, cy);
    skyCtx.scale(1, rh / rw);
    skyCtx.fillStyle = cg;
    skyCtx.beginPath();
    skyCtx.arc(0, 0, rw, 0, Math.PI * 2);
    skyCtx.fill();
    skyCtx.restore();
  }
  const skyDomeMap = new THREE.CanvasTexture(skyCanvas);
  skyDomeMap.colorSpace = THREE.SRGBColorSpace;
  skyDomeMap.needsUpdate = true;

  // 9. Retro-Modern Gas Pump Digital Price/Gallon LED Screen (512x256)
  const [pdCanvas, pdCtx] = makeCanvas(512, 256);
  pdCtx.fillStyle = '#0e1726';
  pdCtx.fillRect(0, 0, 512, 256);
  pdCtx.strokeStyle = '#334155';
  pdCtx.lineWidth = 8;
  pdCtx.strokeRect(8, 8, 496, 240);

  pdCtx.fillStyle = '#94a3b8';
  pdCtx.font = 'bold 24px sans-serif';
  pdCtx.fillText('THIS SALE', 36, 48);
  pdCtx.fillStyle = '#fbbf24';
  pdCtx.font = 'bold 68px monospace';
  pdCtx.fillText('$38.90', 36, 118);

  pdCtx.fillStyle = '#94a3b8';
  pdCtx.font = 'bold 24px sans-serif';
  pdCtx.fillText('GALLONS', 36, 168);
  pdCtx.fillStyle = '#34d399';
  pdCtx.font = 'bold 58px monospace';
  pdCtx.fillText('10.00', 36, 226);

  pdCtx.fillStyle = '#f87171';
  pdCtx.font = 'bold 20px sans-serif';
  pdCtx.fillText('UNLEADED', 330, 52);
  pdCtx.fillStyle = '#f8fafc';
  pdCtx.font = 'bold 42px monospace';
  pdCtx.fillText('3.89', 330, 102);

  const pumpDisplayMap = new THREE.CanvasTexture(pdCanvas);
  pumpDisplayMap.colorSpace = THREE.SRGBColorSpace;
  pumpDisplayMap.anisotropy = Math.min(8, maxAnisotropy);
  pumpDisplayMap.needsUpdate = true;

  // 10. Octane Grade Selector Buttons Decal (512x160)
  const [opCanvas, opCtx] = makeCanvas(512, 160);
  opCtx.fillStyle = '#1e293b';
  opCtx.fillRect(0, 0, 512, 160);
  const grades = [
    { label: '87', name: 'REGULAR', bg: '#eab308', fg: '#0f172a' },
    { label: '89', name: 'PLUS', bg: '#f97316', fg: '#ffffff' },
    { label: '93', name: 'SUPREME', bg: '#dc2626', fg: '#ffffff' },
  ];
  grades.forEach((g, idx) => {
    const x = 18 + idx * 164;
    opCtx.fillStyle = g.bg;
    opCtx.fillRect(x, 18, 148, 124);
    opCtx.fillStyle = g.fg;
    opCtx.font = 'bold 54px sans-serif';
    opCtx.textAlign = 'center';
    opCtx.fillText(g.label, x + 74, 86);
    opCtx.font = 'bold 20px sans-serif';
    opCtx.fillText(g.name, x + 74, 122);
  });
  const octanePanelMap = new THREE.CanvasTexture(opCanvas);
  octanePanelMap.colorSpace = THREE.SRGBColorSpace;
  octanePanelMap.anisotropy = Math.min(8, maxAnisotropy);
  octanePanelMap.needsUpdate = true;

  // 11. Analog 0–60 PSI Pressure Gauge Dial (256x256)
  const [gdCanvas, gdCtx] = makeCanvas(256, 256);
  gdCtx.fillStyle = '#f8fafc';
  gdCtx.fillRect(0, 0, 256, 256);
  gdCtx.translate(128, 128);
  // Subtle colored operating arc
  gdCtx.lineWidth = 14;
  gdCtx.strokeStyle = '#94a3b8';
  gdCtx.beginPath();
  gdCtx.arc(0, 0, 92, Math.PI * 0.75, Math.PI * 2.25);
  gdCtx.stroke();
  gdCtx.strokeStyle = '#10b981';
  gdCtx.beginPath();
  gdCtx.arc(0, 0, 92, Math.PI * 1.45, Math.PI * 1.98);
  gdCtx.stroke();
  gdCtx.strokeStyle = '#ef4444';
  gdCtx.beginPath();
  gdCtx.arc(0, 0, 92, Math.PI * 1.98, Math.PI * 2.25);
  gdCtx.stroke();
  // Crisp tick marks
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI * 0.75 + (i / 12) * Math.PI * 1.5;
    const major = i % 2 === 0;
    gdCtx.strokeStyle = '#0f172a';
    gdCtx.lineWidth = major ? 5 : 2.5;
    gdCtx.beginPath();
    gdCtx.moveTo(Math.cos(a) * (major ? 70 : 80), Math.sin(a) * (major ? 70 : 80));
    gdCtx.lineTo(Math.cos(a) * 98, Math.sin(a) * 98);
    gdCtx.stroke();
  }
  gdCtx.fillStyle = '#0f172a';
  gdCtx.font = 'bold 26px sans-serif';
  gdCtx.textAlign = 'center';
  gdCtx.fillText('0', -58, 56);
  gdCtx.fillText('30', 0, -40);
  gdCtx.fillText('60', 58, 56);
  gdCtx.font = 'bold 22px monospace';
  gdCtx.fillStyle = '#334155';
  gdCtx.fillText('PSI', 0, 58);
  const gaugeDialMap = new THREE.CanvasTexture(gdCanvas);
  gaugeDialMap.colorSpace = THREE.SRGBColorSpace;
  gaugeDialMap.anisotropy = Math.min(8, maxAnisotropy);
  gaugeDialMap.needsUpdate = true;

  // 12. Brushed Metal Riveted Nozzle Serial Nameplate (256x128)
  const [npCanvas, npCtx] = makeCanvas(256, 128);
  npCtx.fillStyle = '#1e293b';
  npCtx.fillRect(0, 0, 256, 128);
  npCtx.strokeStyle = '#e2e8f0';
  npCtx.lineWidth = 6;
  npCtx.strokeRect(8, 8, 240, 112);
  npCtx.fillStyle = '#f59e0b';
  npCtx.font = 'bold 26px sans-serif';
  npCtx.textAlign = 'center';
  npCtx.fillText('AUTO-SHUTOFF', 128, 48);
  npCtx.fillStyle = '#f8fafc';
  npCtx.font = 'bold 22px monospace';
  npCtx.fillText('40 PSI · 10 GPM', 128, 84);
  npCtx.fillStyle = '#94a3b8';
  npCtx.font = 'bold 14px monospace';
  npCtx.fillText('UL LISTED · NOZZLE', 128, 108);
  const nozzlePlateMap = new THREE.CanvasTexture(npCanvas);
  nozzlePlateMap.colorSpace = THREE.SRGBColorSpace;
  nozzlePlateMap.anisotropy = Math.min(8, maxAnisotropy);
  nozzlePlateMap.needsUpdate = true;

  return {
    brushedMetalMap,
    brushedMetalBump,
    powderCoatMap,
    powderCoatRoughness,
    asphaltMap,
    asphaltBump,
    concreteMap,
    concreteBump,
    rubberBump,
    braidedWireMap,
    contactShadowMap,
    skyDomeMap,
    pumpDisplayMap,
    octanePanelMap,
    gaugeDialMap,
    nozzlePlateMap,
    dispose: () => {
      brushedMetalMap.dispose();
      brushedMetalBump.dispose();
      powderCoatMap.dispose();
      powderCoatRoughness.dispose();
      asphaltMap.dispose();
      asphaltBump.dispose();
      concreteMap.dispose();
      concreteBump.dispose();
      rubberBump.dispose();
      braidedWireMap.dispose();
      contactShadowMap.dispose();
      skyDomeMap.dispose();
      pumpDisplayMap.dispose();
      octanePanelMap.dispose();
      gaugeDialMap.dispose();
      nozzlePlateMap.dispose();
    },
  };
}
