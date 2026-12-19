import * as THREE from 'three';
import type { ProceduralTextureSet } from './textures';
import type { NozzleSimulationState } from '../data/timeline';
import { buildDetailedCarCutaway } from './carModel';

export interface FuelNozzleAssembly {
  root: THREE.Group;
  update: (state: NozzleSimulationState, userXrayOverride: number | null, explodeAmount: number) => void;
  getAnchorWorldPosition: (id: string, out: THREE.Vector3) => THREE.Vector3;
  dispose: () => void;
}

// Reusable scratch math objects (zero GC per frame)
const _mat4 = new THREE.Matrix4();
const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _euler = new THREE.Euler();

function setMaterialOpacity(mat: THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial, opacity: number) {
  const clamped = Math.max(0, Math.min(1, opacity));
  const shouldBeTransparent = clamped < 0.995;
  if (mat.transparent !== shouldBeTransparent) {
    mat.transparent = shouldBeTransparent;
    mat.depthWrite = !shouldBeTransparent;
    mat.needsUpdate = true;
  }
  mat.opacity = clamped;
}

function makeHelixGeometry(
  radius: number,
  height: number,
  turns: number,
  tubeRadius: number,
  tubularSegments = 56,
): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  const count = 64;
  for (let i = 0; i <= count; i++) {
    const u = i / count;
    const angle = u * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(angle) * radius, u * height, Math.sin(angle) * radius));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, tubularSegments, tubeRadius, 8, false);
}

export function buildFuelNozzleAssembly(textures: ProceduralTextureSet): FuelNozzleAssembly {
  const root = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // --- Shared 50/100 Semi-Realistic PBR Materials ---
  const brushedSteelMat = track(
    new THREE.MeshStandardMaterial({
      color: '#cdd4dc',
      map: textures.brushedMetalMap,
      bumpMap: textures.brushedMetalBump,
      bumpScale: 0.008,
      metalness: 0.86,
      roughness: 0.27,
    }),
  );

  const chromeMat = track(
    new THREE.MeshStandardMaterial({
      color: '#eef2f6',
      metalness: 0.95,
      roughness: 0.14,
    }),
  );

  const castAluminumMat = track(
    new THREE.MeshStandardMaterial({
      color: '#a8b1bc',
      map: textures.powderCoatMap,
      roughnessMap: textures.powderCoatRoughness,
      metalness: 0.78,
      roughness: 0.36,
    }),
  );

  const housingRedFrontMat = track(
    new THREE.MeshStandardMaterial({
      color: '#c9342b',
      map: textures.powderCoatMap,
      roughnessMap: textures.powderCoatRoughness,
      metalness: 0.12,
      roughness: 0.44,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    }),
  );

  const housingRedBackMat = track(
    new THREE.MeshStandardMaterial({
      color: '#c9342b',
      map: textures.powderCoatMap,
      roughnessMap: textures.powderCoatRoughness,
      metalness: 0.12,
      roughness: 0.46,
    }),
  );

  const cutawayCapMat = track(
    new THREE.MeshStandardMaterial({
      color: '#f28b30',
      metalness: 0.06,
      roughness: 0.52,
    }),
  );

  const brassMat = track(
    new THREE.MeshStandardMaterial({
      color: '#d4a64a',
      map: textures.brushedMetalMap,
      bumpMap: textures.brushedMetalBump,
      bumpScale: 0.006,
      metalness: 0.88,
      roughness: 0.28,
    }),
  );

  const copperWireMat = track(
    new THREE.MeshStandardMaterial({
      color: '#d98a4c',
      map: textures.braidedWireMap,
      metalness: 0.82,
      roughness: 0.34,
    }),
  );

  const rubberMat = track(
    new THREE.MeshStandardMaterial({
      color: '#232830',
      bumpMap: textures.rubberBump,
      bumpScale: 0.014,
      metalness: 0.0,
      roughness: 0.86,
    }),
  );

  const darkSteelMat = track(
    new THREE.MeshStandardMaterial({
      color: '#3c4450',
      metalness: 0.8,
      roughness: 0.38,
    }),
  );

  const anodizedBlueMat = track(
    new THREE.MeshStandardMaterial({
      color: '#1f64b5',
      metalness: 0.72,
      roughness: 0.32,
    }),
  );

  const glassTankMat = track(
    new THREE.MeshPhysicalMaterial({
      color: '#e8f1f8',
      metalness: 0.0,
      roughness: 0.12,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );

  const fuelLiquidMat = track(
    new THREE.MeshPhysicalMaterial({
      color: '#f2a11f',
      emissive: '#945005',
      emissiveIntensity: 0.22,
      metalness: 0.0,
      roughness: 0.16,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
    }),
  );

  const interlockStatusMat = track(
    new THREE.MeshStandardMaterial({
      color: '#475569',
      emissive: '#10b981',
      emissiveIntensity: 0.0,
      metalness: 0.35,
      roughness: 0.38,
    }),
  );

  const frontSpoutCoverMat = track(
    new THREE.MeshStandardMaterial({
      color: '#cfd6de',
      map: textures.brushedMetalMap,
      metalness: 0.86,
      roughness: 0.26,
      side: THREE.DoubleSide,
    }),
  );

  // =========================================================================
  // 1. RETRO-MODERN GAS PUMP DISPENSER ON CONCRETE ISLAND (Left: x = -4.35, y = 0.18)
  // =========================================================================
  const creamEnamelMat = track(
    new THREE.MeshStandardMaterial({
      color: '#f4efe6',
      map: textures.powderCoatMap,
      roughnessMap: textures.powderCoatRoughness,
      metalness: 0.08,
      roughness: 0.34,
    }),
  );

  const dispenserDisplayMat = track(
    new THREE.MeshBasicMaterial({
      map: textures.pumpDisplayMap,
    }),
  );

  const octanePanelMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.octanePanelMap,
      roughness: 0.32,
      metalness: 0.1,
    }),
  );

  const pedestalGroup = new THREE.Group();
  pedestalGroup.position.set(-4.35, 0.18, 0);
  root.add(pedestalGroup);

  // Heavy painted steel lower skirt bolted to concrete island
  const basePlateGeo = track(new THREE.BoxGeometry(1.18, 0.22, 1.05));
  const basePlate = new THREE.Mesh(basePlateGeo, darkSteelMat);
  basePlate.position.y = 0.11;
  basePlate.castShadow = true;
  basePlate.receiveShadow = true;
  pedestalGroup.add(basePlate);

  // Crimson lower cabinet housing
  const lowerCabGeo = track(new THREE.BoxGeometry(1.06, 1.38, 0.88));
  const lowerCab = new THREE.Mesh(lowerCabGeo, housingRedBackMat);
  lowerCab.position.y = 0.91;
  lowerCab.castShadow = true;
  lowerCab.receiveShadow = true;
  pedestalGroup.add(lowerCab);

  // Brushed chrome belt trim divider
  const beltTrimGeo = track(new THREE.BoxGeometry(1.12, 0.08, 0.94));
  const beltTrim = new THREE.Mesh(beltTrimGeo, chromeMat);
  beltTrim.position.y = 1.62;
  beltTrim.castShadow = true;
  pedestalGroup.add(beltTrim);

  // Cream upper meter & LED screen head unit
  const upperCabGeo = track(new THREE.BoxGeometry(1.04, 1.24, 0.84));
  const upperCab = new THREE.Mesh(upperCabGeo, creamEnamelMat);
  upperCab.position.y = 2.28;
  upperCab.castShadow = true;
  upperCab.receiveShadow = true;
  pedestalGroup.add(upperCab);

  // Glowing digital price/gallon LED display on front face (+Z)
  const screenGeo = track(new THREE.PlaneGeometry(0.84, 0.44));
  const screenMesh = new THREE.Mesh(screenGeo, dispenserDisplayMat);
  screenMesh.position.set(0, 2.48, 0.425);
  pedestalGroup.add(screenMesh);

  // Recessed credit-card reader & PIN keypad right below screen
  const keypadGeo = track(new THREE.BoxGeometry(0.32, 0.24, 0.04));
  const keypad = new THREE.Mesh(keypadGeo, darkSteelMat);
  keypad.position.set(-0.22, 1.82, 0.43);
  const slotGeo = track(new THREE.BoxGeometry(0.18, 0.08, 0.05));
  const cardSlot = new THREE.Mesh(slotGeo, anodizedBlueMat);
  cardSlot.position.set(0.22, 1.82, 0.43);
  pedestalGroup.add(keypad, cardSlot);

  // Octane grade selector panel (87 / 89 / 93)
  const octaneGeo = track(new THREE.PlaneGeometry(0.84, 0.26));
  const octaneMesh = new THREE.Mesh(octaneGeo, octanePanelMat);
  octaneMesh.position.set(0, 2.12, 0.425);
  pedestalGroup.add(octaneMesh);

  // Iconic bold cobalt-blue rounded dispenser topper valance
  const topperGeo = track(new THREE.BoxGeometry(1.14, 0.34, 0.92));
  const topper = new THREE.Mesh(topperGeo, anodizedBlueMat);
  topper.position.y = 3.06;
  topper.castShadow = true;
  pedestalGroup.add(topper);

  // Glowing green LED accent strip along top valance
  const ledStripGeo = track(new THREE.BoxGeometry(1.16, 0.045, 0.94));
  const ledStrip = new THREE.Mesh(
    ledStripGeo,
    track(new THREE.MeshBasicMaterial({ color: '#34d399' })),
  );
  ledStrip.position.y = 2.91;
  pedestalGroup.add(ledStrip);

  // Windshield squeegee bucket & station trash bin standing flush on island beside pump
  const binGroup = new THREE.Group();
  binGroup.position.set(-0.98, 0.0, -0.35);
  pedestalGroup.add(binGroup);
  const binBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.56, 0.98, 0.56)), darkSteelMat);
  binBody.position.y = 0.49;
  binBody.castShadow = true;
  binGroup.add(binBody);
  const binRim = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 0.14, 0.6)), anodizedBlueMat);
  binRim.position.y = 1.02;
  binGroup.add(binRim);
  const squeegeeStick = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.018, 0.018, 0.68, 8)),
    brushedSteelMat,
  );
  squeegeeStick.position.set(0.14, 1.24, 0.1);
  squeegeeStick.rotation.z = -0.18;
  binGroup.add(squeegeeStick);

  // Brass hose outlet manifold facing +X toward the breakaway coupling
  const manifoldGeo = track(new THREE.CylinderGeometry(0.24, 0.24, 0.28, 24));
  const manifold = new THREE.Mesh(manifoldGeo, brassMat);
  manifold.rotation.z = Math.PI / 2;
  manifold.position.set(0.62, 1.38, 0);
  manifold.castShadow = true;
  pedestalGroup.add(manifold);

  // Brass static ground terminal lug at base
  const lugGeo = track(new THREE.CylinderGeometry(0.08, 0.08, 0.18, 16));
  const groundLug = new THREE.Mesh(lugGeo, brassMat);
  groundLug.rotation.x = Math.PI / 2;
  groundLug.position.set(0.36, 0.22, 0.46);
  pedestalGroup.add(groundLug);

  // Left half of hose stub connecting pump manifold to breakaway coupling
  const hoseLeftCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.68, 1.56, 0),
    new THREE.Vector3(-3.32, 1.56, 0),
  ]);
  const hoseLeftGeo = track(new THREE.TubeGeometry(hoseLeftCurve, 12, 0.145, 18, false));
  const hoseLeft = new THREE.Mesh(hoseLeftGeo, rubberMat);
  hoseLeft.castShadow = true;
  root.add(hoseLeft);

  // =========================================================================
  // 2. DETAILED SPORT COUPE REAR CUTAWAY & FUEL TANK (Right: x = 3.65, y = 0)
  // =========================================================================
  const car = buildDetailedCarCutaway({
    brushedSteelMat,
    chromeMat,
    rubberMat,
    darkSteelMat,
    cutawayCapMat,
    glassTankMat,
    fuelLiquidMat,
  });
  root.add(car.group);

  // =========================================================================
  // 3. DRY BREAKAWAY COUPLING (Inline at x = -2.95, y = 1.56)
  // =========================================================================
  const breakawayLeftGroup = new THREE.Group();
  breakawayLeftGroup.position.set(-3.26, 1.56, 0);
  root.add(breakawayLeftGroup);

  const bkHalfGeo = track(new THREE.CylinderGeometry(0.24, 0.22, 0.34, 24));
  const bkLeftMesh = new THREE.Mesh(bkHalfGeo, anodizedBlueMat);
  bkLeftMesh.rotation.z = Math.PI / 2;
  bkLeftMesh.position.x = 0.17;
  bkLeftMesh.castShadow = true;
  breakawayLeftGroup.add(bkLeftMesh);

  const bkLeftSealGeo = track(new THREE.CylinderGeometry(0.11, 0.11, 0.14, 16));
  const bkLeftPoppet = new THREE.Mesh(bkLeftSealGeo, brassMat);
  bkLeftPoppet.rotation.z = Math.PI / 2;
  bkLeftPoppet.position.x = 0.31;
  breakawayLeftGroup.add(bkLeftPoppet);

  const breakawayRightGroup = new THREE.Group();
  breakawayRightGroup.position.set(-2.92, 1.56, 0);
  root.add(breakawayRightGroup);

  const bkRightMesh = new THREE.Mesh(bkHalfGeo, anodizedBlueMat);
  bkRightMesh.rotation.z = Math.PI / 2;
  bkRightMesh.position.x = 0.17;
  bkRightMesh.castShadow = true;
  breakawayRightGroup.add(bkRightMesh);

  const bkShearBandGeo = track(new THREE.TorusGeometry(0.245, 0.025, 10, 28));
  const bkShearBand = new THREE.Mesh(bkShearBandGeo, chromeMat);
  bkShearBand.rotation.y = Math.PI / 2;
  bkShearBand.position.x = 0.0;
  breakawayRightGroup.add(bkShearBand);

  // 6 machined shear-pin rivets around the breakaway seam
  const pinRivetGeo = track(new THREE.CylinderGeometry(0.022, 0.022, 0.05, 8));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const rivet = new THREE.Mesh(pinRivetGeo, brassMat);
    rivet.position.set(0.0, Math.cos(a) * 0.25, Math.sin(a) * 0.25);
    rivet.rotation.x = a;
    breakawayRightGroup.add(rivet);
  }

  const bkRightPoppet = new THREE.Mesh(bkLeftSealGeo, brassMat);
  bkRightPoppet.rotation.z = Math.PI / 2;
  bkRightPoppet.position.x = 0.03;
  breakawayRightGroup.add(bkRightPoppet);

  // Coaxial Hose-inside-a-Hose between breakaway right and nozzle inlet
  const hoseGroup = new THREE.Group();
  root.add(hoseGroup);

  const hoseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.62, 1.56, 0),
    new THREE.Vector3(-2.15, 1.58, 0),
    new THREE.Vector3(-1.75, 1.78, 0),
    new THREE.Vector3(-1.35, 1.88, 0),
  ]);
  const innerFuelHoseGeo = track(new THREE.TubeGeometry(hoseCurve, 28, 0.095, 16, false));
  const innerFuelHose = new THREE.Mesh(innerFuelHoseGeo, brassMat);
  innerFuelHose.castShadow = true;
  hoseGroup.add(innerFuelHose);

  // Outer vapor return coaxial hose (partially translucent when vapor boot installs)
  const outerVaporHoseMat = track(
    new THREE.MeshStandardMaterial({
      color: '#282f38',
      bumpMap: textures.rubberBump,
      bumpScale: 0.014,
      roughness: 0.85,
      metalness: 0.0,
    }),
  );
  const outerVaporHoseGeo = track(new THREE.TubeGeometry(hoseCurve, 28, 0.165, 18, false));
  const outerVaporHose = new THREE.Mesh(outerVaporHoseGeo, outerVaporHoseMat);
  outerVaporHose.castShadow = true;
  outerVaporHose.renderOrder = 4;
  hoseGroup.add(outerVaporHose);

  // =========================================================================
  // 4. NOZZLE PIVOT GROUP (Rotates nose-up for Attitude Shutoff & pulls back!)
  // =========================================================================
  const nozzlePivot = new THREE.Group();
  nozzlePivot.position.set(-0.2, 1.88, 0);
  root.add(nozzlePivot);

  // Local origin inside nozzlePivot = (-0.2, 1.88, 0) in world space
  // So Valve Body sits around local (0, 0, 0), Main Poppet at local (0.12, 0.08, 0),
  // Spout exits local (1.15, 0.0, 0) down-right to local (3.72, -1.04, 0)

  // --- 4A. Cast Aluminum Valve Body & Red Powder-Coated Scuff Guard ---
  const bodyBackGroup = new THREE.Group();
  nozzlePivot.add(bodyBackGroup);

  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-1.12, -0.34);
  bodyShape.lineTo(-0.35, -0.44);
  bodyShape.lineTo(0.88, -0.42);
  bodyShape.quadraticCurveTo(1.22, -0.42, 1.24, -0.05);
  bodyShape.lineTo(1.24, 0.28);
  bodyShape.quadraticCurveTo(1.18, 0.56, 0.82, 0.58);
  bodyShape.lineTo(0.28, 0.62);
  bodyShape.quadraticCurveTo(-0.3, 0.62, -0.78, 0.48);
  bodyShape.lineTo(-1.18, 0.34);
  bodyShape.closePath();

  // Back half (solid opaque aluminum + red shroud shell behind Z=0)
  const bodyBackGeo = track(
    new THREE.ExtrudeGeometry(bodyShape, {
      depth: 0.36,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.04,
      bevelSegments: 3,
    }),
  );
  const bodyBackMesh = new THREE.Mesh(bodyBackGeo, housingRedBackMat);
  bodyBackMesh.position.z = -0.38;
  bodyBackMesh.castShadow = true;
  bodyBackMesh.receiveShadow = true;
  bodyBackGroup.add(bodyBackMesh);

  // Inner dark machined valve gallery wall cavity (for crisp cutaway depth!)
  const cavityShape = new THREE.Shape();
  cavityShape.moveTo(-0.96, -0.22);
  cavityShape.lineTo(0.98, -0.22);
  cavityShape.lineTo(0.98, 0.36);
  cavityShape.lineTo(-0.96, 0.36);
  cavityShape.closePath();
  const cavityGeo = track(new THREE.ExtrudeGeometry(cavityShape, { depth: 0.06, bevelEnabled: false }));
  const cavityMesh = new THREE.Mesh(cavityGeo, darkSteelMat);
  cavityMesh.position.z = -0.09;
  bodyBackGroup.add(cavityMesh);

  // Solid contrasting orange cutaway seam rim around the cross-section
  const seamEdgesGeo = track(new THREE.EdgesGeometry(bodyBackGeo, 28));
  const seamLines = new THREE.LineSegments(
    seamEdgesGeo,
    track(
      new THREE.LineBasicMaterial({
        color: '#f28b30',
        transparent: true,
        opacity: 0.65,
      }),
    ),
  );
  seamLines.position.z = -0.375;
  seamLines.renderOrder = 8;
  bodyBackGroup.add(seamLines);

  // Front half (smooth X-ray outer shell in front of Z=0)
  const bodyFrontGeo = track(
    new THREE.ExtrudeGeometry(bodyShape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.035,
      bevelSegments: 3,
    }),
  );
  const bodyFrontMesh = new THREE.Mesh(bodyFrontGeo, housingRedFrontMat);
  bodyFrontMesh.position.z = 0.04;
  bodyFrontMesh.scale.set(1.004, 1.004, 1.0);
  bodyFrontMesh.renderOrder = 5;
  bodyFrontMesh.castShadow = true;
  nozzlePivot.add(bodyFrontMesh);

  // Riveted aluminum serial nameplate tucked on lower-rear handle guard (fades cleanly in X-ray!)
  const nameplateMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.nozzlePlateMap,
      roughness: 0.42,
      metalness: 0.25,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  const nameplateGeo = track(new THREE.PlaneGeometry(0.46, 0.21));
  const nameplateMesh = new THREE.Mesh(nameplateGeo, nameplateMat);
  // Placed low-rear away from the Main Poppet & Diaphragm cavity window
  nameplateMesh.position.set(-0.56, -0.18, 0.392);
  nameplateMesh.renderOrder = 6;
  bodyFrontMesh.add(nameplateMesh);

  // 6 recessed stainless hex bolts around the cast valve body perimeter
  const hexBoltGeo = track(new THREE.CylinderGeometry(0.042, 0.042, 0.055, 6));
  const bodyBolts: Array<[number, number]> = [
    [-0.92, 0.24],
    [-0.36, 0.46],
    [0.52, 0.48],
    [1.04, 0.24],
    [0.98, -0.26],
    [-0.78, -0.26],
  ];
  for (const [bx, by] of bodyBolts) {
    const bolt = new THREE.Mesh(hexBoltGeo, chromeMat);
    bolt.rotation.x = Math.PI / 2;
    bolt.position.set(bx, by, -0.02);
    bodyBackGroup.add(bolt);
  }

  // Ergonomic ribbed dark charcoal rubber grip sleeve around handle neck
  const gripGeo = track(new THREE.CylinderGeometry(0.285, 0.295, 0.42, 20));
  const gripMesh = new THREE.Mesh(gripGeo, rubberMat);
  gripMesh.rotation.z = Math.PI / 2;
  gripMesh.position.set(-1.02, 0.0, 0);
  nozzlePivot.add(gripMesh);

  // Rear inlet threaded swivel nut & knurled brass lock ring
  const inletNutGeo = track(new THREE.CylinderGeometry(0.27, 0.27, 0.32, 8));
  const inletNut = new THREE.Mesh(inletNutGeo, brushedSteelMat);
  inletNut.rotation.z = Math.PI / 2;
  inletNut.position.set(-1.26, 0.0, 0);
  inletNut.castShadow = true;
  nozzlePivot.add(inletNut);

  const swivelRingGeo = track(new THREE.TorusGeometry(0.25, 0.036, 10, 24));
  const swivelRing = new THREE.Mesh(swivelRingGeo, brassMat);
  swivelRing.rotation.y = Math.PI / 2;
  swivelRing.position.set(-1.42, 0.0, 0);
  nozzlePivot.add(swivelRing);

  // Front spout threaded mounting collar
  const spoutCollarGeo = track(new THREE.CylinderGeometry(0.29, 0.32, 0.26, 24));
  const spoutCollar = new THREE.Mesh(spoutCollarGeo, castAluminumMat);
  spoutCollar.rotation.z = Math.PI / 2;
  spoutCollar.position.set(1.22, -0.02, 0);
  spoutCollar.castShadow = true;
  nozzlePivot.add(spoutCollar);

  // --- 4B. Sculpted Finger Guard & Trigger Lever ---
  const guardGroup = new THREE.Group();
  nozzlePivot.add(guardGroup);

  const guardCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.05, -0.28, 0),
    new THREE.Vector3(-1.12, -0.84, 0),
    new THREE.Vector3(-0.32, -1.04, 0),
    new THREE.Vector3(0.58, -0.96, 0),
    new THREE.Vector3(0.84, -0.36, 0),
  ]);
  const guardGeo = track(new THREE.TubeGeometry(guardCurve, 32, 0.075, 10, false));
  const guardMesh = new THREE.Mesh(guardGeo, castAluminumMat);
  guardMesh.castShadow = true;
  guardMesh.receiveShadow = true;
  guardGroup.add(guardMesh);

  // Trigger Lever (pivots at front-upper fulcrum (0.68, -0.34, 0))
  const triggerPivot = new THREE.Group();
  triggerPivot.position.set(0.68, -0.34, 0);
  nozzlePivot.add(triggerPivot);

  const triggerShape = new THREE.Shape();
  triggerShape.moveTo(0.06, 0.05);
  triggerShape.lineTo(-1.42, -0.24);
  triggerShape.quadraticCurveTo(-1.55, -0.28, -1.5, -0.39);
  triggerShape.lineTo(-1.38, -0.42);
  triggerShape.lineTo(0.06, -0.14);
  triggerShape.closePath();
  const triggerGeo = track(
    new THREE.ExtrudeGeometry(triggerShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
    }),
  );
  const triggerMesh = new THREE.Mesh(triggerGeo, darkSteelMat);
  triggerMesh.position.z = -0.08;
  triggerMesh.castShadow = true;
  triggerPivot.add(triggerMesh);

  // Trigger tang that catches on Hold-Open Latch notches
  const tangGeo = track(new THREE.BoxGeometry(0.12, 0.18, 0.12));
  const triggerTang = new THREE.Mesh(tangGeo, chromeMat);
  triggerTang.position.set(-0.56, -0.3, 0);
  triggerPivot.add(triggerTang);

  // --- 4C. MAIN POPPET & SECONDARY (PILOT) POPPET ---
  const mainPoppetGroup = new THREE.Group();
  mainPoppetGroup.position.set(0.12, 0.0, 0);
  nozzlePivot.add(mainPoppetGroup);

  // Dark rubber O-ring valve seat (stationary inside body)
  const seatRingGeo = track(new THREE.TorusGeometry(0.28, 0.055, 14, 28));
  const seatRing = new THREE.Mesh(seatRingGeo, rubberMat);
  seatRing.rotation.x = Math.PI / 2;
  seatRing.position.y = -0.02;
  mainPoppetGroup.add(seatRing);

  // Orange cutaway highlight backing ring behind valve seat
  const seatHousingGeo = track(new THREE.CylinderGeometry(0.35, 0.35, 0.08, 28, 1, true));
  const seatHousing = new THREE.Mesh(seatHousingGeo, cutawayCapMat);
  seatHousing.position.y = -0.05;
  mainPoppetGroup.add(seatHousing);

  // Moving Main Poppet Disc
  const mainDiscGroup = new THREE.Group();
  mainPoppetGroup.add(mainDiscGroup);

  const mainDiscGeo = track(new THREE.CylinderGeometry(0.3, 0.27, 0.11, 28));
  const mainDisc = new THREE.Mesh(mainDiscGeo, brassMat);
  mainDisc.position.y = 0.06;
  mainDisc.castShadow = true;
  mainDiscGroup.add(mainDisc);

  const mainStemGeo = track(new THREE.CylinderGeometry(0.055, 0.055, 0.62, 16));
  const mainStem = new THREE.Mesh(mainStemGeo, chromeMat);
  mainStem.position.y = -0.18;
  mainDiscGroup.add(mainStem);

  // Main helical coil spring above disc
  const mainSpringGeo = track(makeHelixGeometry(0.16, 0.38, 4.5, 0.026));
  const mainSpring = new THREE.Mesh(mainSpringGeo, chromeMat);
  mainSpring.position.y = 0.12;
  mainPoppetGroup.add(mainSpring);

  // Nested Secondary (Pilot) Poppet inside main disc
  const secondaryGroup = new THREE.Group();
  mainDiscGroup.add(secondaryGroup);

  const pilotDiscGeo = track(new THREE.CylinderGeometry(0.135, 0.115, 0.09, 20));
  const pilotDisc = new THREE.Mesh(pilotDiscGeo, anodizedBlueMat);
  pilotDisc.position.y = 0.13;
  secondaryGroup.add(pilotDisc);

  const pilotStemGeo = track(new THREE.CylinderGeometry(0.028, 0.028, 0.34, 12));
  const pilotStem = new THREE.Mesh(pilotStemGeo, chromeMat);
  pilotStem.position.y = 0.0;
  secondaryGroup.add(pilotStem);

  const pilotSpringGeo = track(makeHelixGeometry(0.065, 0.18, 3.5, 0.014));
  const pilotSpring = new THREE.Mesh(pilotSpringGeo, brassMat);
  pilotSpring.position.y = 0.18;
  secondaryGroup.add(pilotSpring);

  // Floating Glass Jar Lid Analogy Prop (for secondary poppet narration!)
  const jarAnalogyGroup = new THREE.Group();
  jarAnalogyGroup.position.set(0.68, 0.86, 0.18);
  nozzlePivot.add(jarAnalogyGroup);

  const jarBodyGeo = track(new THREE.CylinderGeometry(0.24, 0.24, 0.42, 24));
  const jarBody = new THREE.Mesh(jarBodyGeo, glassTankMat);
  jarAnalogyGroup.add(jarBody);

  const jarLidGeo = track(new THREE.CylinderGeometry(0.26, 0.26, 0.08, 24));
  const jarLid = new THREE.Mesh(jarLidGeo, housingRedBackMat);
  jarLid.position.y = 0.25;
  jarAnalogyGroup.add(jarLid);

  const jarRingGeo = track(new THREE.TorusGeometry(0.28, 0.02, 10, 28));
  const jarRing = new THREE.Mesh(
    jarRingGeo,
    track(
      new THREE.MeshBasicMaterial({
        color: '#22d3ee',
        transparent: true,
        opacity: 0.75,
      }),
    ),
  );
  jarRing.rotation.x = Math.PI / 2;
  jarRing.position.y = 0.25;
  jarAnalogyGroup.add(jarRing);

  // --- 4D. HOLD-OPEN LATCH (3-notch rack inside trigger guard) ---
  const latchGroup = new THREE.Group();
  latchGroup.position.set(0.16, -0.84, 0);
  nozzlePivot.add(latchGroup);

  const rackShape = new THREE.Shape();
  rackShape.moveTo(-0.22, -0.1);
  rackShape.lineTo(0.26, -0.1);
  rackShape.lineTo(0.26, 0.16);
  // 3 machined latch notches
  rackShape.lineTo(0.15, 0.16);
  rackShape.lineTo(0.12, 0.06);
  rackShape.lineTo(0.03, 0.06);
  rackShape.lineTo(0.0, 0.16);
  rackShape.lineTo(-0.08, 0.16);
  rackShape.lineTo(-0.11, 0.06);
  rackShape.lineTo(-0.22, 0.06);
  rackShape.closePath();

  const rackGeo = track(
    new THREE.ExtrudeGeometry(rackShape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2,
    }),
  );
  const rackMesh = new THREE.Mesh(rackGeo, chromeMat);
  rackMesh.position.z = -0.05;
  latchGroup.add(rackMesh);

  const latchRivetGeo = track(new THREE.CylinderGeometry(0.035, 0.035, 0.16, 12));
  const latchRivet = new THREE.Mesh(latchRivetGeo, brassMat);
  latchRivet.rotation.x = Math.PI / 2;
  latchRivet.position.set(0.16, -0.04, 0);
  latchGroup.add(latchRivet);

  // --- 4E. SHUTOFF DIAPHRAGM & 3 CHROME DETENT BALLS ---
  const diaphragmGroup = new THREE.Group();
  diaphragmGroup.position.set(0.68, 0.42, 0);
  nozzlePivot.add(diaphragmGroup);

  // Flanged brass dome housing with 6 stainless perimeter screws
  const domeGeo = track(new THREE.CylinderGeometry(0.26, 0.34, 0.24, 24));
  const domeMesh = new THREE.Mesh(domeGeo, brassMat);
  domeMesh.position.y = 0.2;
  domeMesh.castShadow = true;
  diaphragmGroup.add(domeMesh);

  const domeScrewGeo = track(new THREE.CylinderGeometry(0.024, 0.024, 0.05, 6));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const screw = new THREE.Mesh(domeScrewGeo, chromeMat);
    screw.position.set(Math.cos(a) * 0.29, 0.14, Math.sin(a) * 0.29);
    diaphragmGroup.add(screw);
  }

  // Rubber diaphragm sheet (deforms upward when vacuum yanks it!)
  const sheetGeo = track(new THREE.CylinderGeometry(0.27, 0.27, 0.045, 24));
  const sheetMesh = new THREE.Mesh(sheetGeo, rubberMat);
  sheetMesh.position.y = 0.12;
  diaphragmGroup.add(sheetMesh);

  // Retracting center pin dropping straight to the 3 steel balls at trigger pivot
  const pinGeo = track(new THREE.CylinderGeometry(0.042, 0.042, 0.88, 16));
  const pinMesh = new THREE.Mesh(pinGeo, chromeMat);
  pinMesh.position.y = -0.3;
  diaphragmGroup.add(pinMesh);

  // Detent ball cage around trigger fulcrum (0.68, -0.34, 0)
  const cageGeo = track(new THREE.TorusGeometry(0.16, 0.025, 10, 20));
  const cageMesh = new THREE.Mesh(cageGeo, cutawayCapMat);
  cageMesh.rotation.x = Math.PI / 2;
  cageMesh.position.y = -0.74;
  diaphragmGroup.add(cageMesh);

  // 3 gleaming chrome steel balls locking the trigger pivot
  const ballGeo = track(new THREE.SphereGeometry(0.068, 20, 16));
  const detentBalls: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const ball = new THREE.Mesh(ballGeo, chromeMat);
    ball.position.y = -0.74;
    diaphragmGroup.add(ball);
    detentBalls.push(ball);
  }

  // --- 4F. NO-PRESSURE INTERLOCK (Rear inlet diaphragm + mini gauge) ---
  const interlockGroup = new THREE.Group();
  interlockGroup.position.set(-0.74, 0.02, 0);
  nozzlePivot.add(interlockGroup);

  const ilChamberGeo = track(new THREE.CylinderGeometry(0.22, 0.22, 0.44, 22));
  const ilChamber = new THREE.Mesh(ilChamberGeo, brassMat);
  ilChamber.position.y = 0.1;
  interlockGroup.add(ilChamber);

  const ilStatusRingGeo = track(new THREE.TorusGeometry(0.23, 0.028, 10, 28));
  const ilStatusRing = new THREE.Mesh(ilStatusRingGeo, interlockStatusMat);
  ilStatusRing.rotation.x = Math.PI / 2;
  ilStatusRing.position.y = 0.22;
  interlockGroup.add(ilStatusRing);

  const ilPistonGeo = track(new THREE.CylinderGeometry(0.08, 0.08, 0.42, 16));
  const ilPiston = new THREE.Mesh(ilPistonGeo, chromeMat);
  ilPiston.position.y = -0.04;
  interlockGroup.add(ilPiston);

  // Mini analog 40 PSI pressure gauge on top of inlet neck
  const gaugeGroup = new THREE.Group();
  gaugeGroup.position.set(-0.74, 0.56, 0.1);
  nozzlePivot.add(gaugeGroup);

  const gaugeBodyGeo = track(new THREE.CylinderGeometry(0.18, 0.18, 0.1, 24));
  const gaugeBody = new THREE.Mesh(gaugeBodyGeo, brushedSteelMat);
  gaugeBody.rotation.x = Math.PI / 2;
  gaugeGroup.add(gaugeBody);

  const gaugeFaceGeo = track(new THREE.CircleGeometry(0.165, 28));
  const gaugeFace = new THREE.Mesh(
    gaugeFaceGeo,
    track(
      new THREE.MeshBasicMaterial({
        map: textures.gaugeDialMap,
      }),
    ),
  );
  gaugeFace.position.z = 0.055;
  gaugeGroup.add(gaugeFace);

  const gaugeBezelGeo = track(new THREE.TorusGeometry(0.175, 0.018, 10, 28));
  const gaugeBezel = new THREE.Mesh(gaugeBezelGeo, chromeMat);
  gaugeBezel.position.z = 0.052;
  gaugeGroup.add(gaugeBezel);

  const needlePivot = new THREE.Group();
  needlePivot.position.z = 0.062;
  gaugeGroup.add(needlePivot);
  const needleGeo = track(new THREE.BoxGeometry(0.018, 0.12, 0.01));
  const needle = new THREE.Mesh(needleGeo, housingRedBackMat);
  needle.position.y = 0.05;
  needlePivot.add(needle);

  // --- 4G. CURVED BRUSHED-STEEL SPOUT, VENTURI & ATTITUDE SHUTOFF ---
  const spoutCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.22, -0.02, 0),
    new THREE.Vector3(1.78, -0.08, 0),
    new THREE.Vector3(2.48, -0.34, 0),
    new THREE.Vector3(3.2, -0.7, 0),
    new THREE.Vector3(3.68, -0.96, 0),
  ]);

  const spoutGroup = new THREE.Group();
  nozzlePivot.add(spoutGroup);

  // Main curved steel spout tube
  const spoutOuterGeo = track(new THREE.TubeGeometry(spoutCurve, 36, 0.135, 18, false));
  const spoutMesh = new THREE.Mesh(spoutOuterGeo, frontSpoutCoverMat);
  spoutMesh.castShadow = true;
  spoutMesh.receiveShadow = true;
  spoutMesh.renderOrder = 4;
  spoutGroup.add(spoutMesh);

  // Pinched Venturi constriction collar right after spout base
  const venturiGroup = new THREE.Group();
  venturiGroup.position.set(1.66, -0.08, 0);
  venturiGroup.rotation.z = -0.18;
  spoutGroup.add(venturiGroup);

  const venturiCollarGeo = track(new THREE.CylinderGeometry(0.165, 0.165, 0.34, 24));
  const venturiCollar = new THREE.Mesh(venturiCollarGeo, brassMat);
  venturiCollar.rotation.z = Math.PI / 2;
  venturiGroup.add(venturiCollar);

  const venturiPinchGeo = track(new THREE.TorusGeometry(0.115, 0.032, 12, 24));
  const venturiPinch = new THREE.Mesh(venturiPinchGeo, cutawayCapMat);
  venturiPinch.rotation.y = Math.PI / 2;
  venturiGroup.add(venturiPinch);

  // Straw-thin brass air sensing tube running along underside to tip pinhole
  const airTubeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.68, 0.3, 0.02),
    new THREE.Vector3(1.18, 0.14, 0.02),
    new THREE.Vector3(1.78, -0.02, 0.02),
    new THREE.Vector3(2.44, -0.28, 0.02),
    new THREE.Vector3(3.16, -0.64, 0.02),
    new THREE.Vector3(3.52, -0.84, 0.02),
  ]);
  const airTubeGeo = track(new THREE.TubeGeometry(airTubeCurve, 32, 0.032, 10, false));
  const airTubeMesh = new THREE.Mesh(airTubeGeo, brassMat);
  airTubeMesh.renderOrder = 2;
  spoutGroup.add(airTubeMesh);

  // Sensing Pinhole glowing ring near spout tip
  const pinholeGeo = track(new THREE.TorusGeometry(0.048, 0.015, 10, 18));
  const pinholeMesh = new THREE.Mesh(
    pinholeGeo,
    track(
      new THREE.MeshBasicMaterial({
        color: '#06b6d4',
      }),
    ),
  );
  pinholeMesh.position.set(3.52, -0.86, 0.11);
  spoutGroup.add(pinholeMesh);

  // Attitude Shutoff machined brass track pocket + loose chrome marble
  const attitudeGroup = new THREE.Group();
  attitudeGroup.position.set(2.08, -0.18, 0.06);
  attitudeGroup.rotation.z = -0.34;
  spoutGroup.add(attitudeGroup);

  const trackShellGeo = track(new THREE.CylinderGeometry(0.088, 0.088, 0.56, 16, 1, true));
  const trackShell = new THREE.Mesh(trackShellGeo, glassTankMat);
  trackShell.rotation.z = Math.PI / 2;
  trackShell.renderOrder = 6;
  attitudeGroup.add(trackShell);

  const trackSeatGeo = track(new THREE.TorusGeometry(0.072, 0.02, 10, 20));
  const trackSeat = new THREE.Mesh(trackSeatGeo, rubberMat);
  trackSeat.rotation.y = Math.PI / 2;
  trackSeat.position.x = -0.24;
  attitudeGroup.add(trackSeat);

  const marbleGeo = track(new THREE.SphereGeometry(0.064, 20, 16));
  const attitudeMarble = new THREE.Mesh(marbleGeo, chromeMat);
  attitudeMarble.position.set(0.18, 0, 0);
  attitudeGroup.add(attitudeMarble);

  // --- 4H. VAPOR RECOVERY CORRUGATED RUBBER BOOT (LatheGeometry profile) ---
  const bellowsGroup = new THREE.Group();
  bellowsGroup.position.set(1.36, -0.02, 0);
  bellowsGroup.rotation.z = Math.PI / 2 - 0.24;
  nozzlePivot.add(bellowsGroup);

  const bellowsPts: THREE.Vector2[] = [];
  const ribs = 8;
  for (let i = 0; i <= ribs * 2; i++) {
    const y = (i / (ribs * 2)) * 1.15;
    const r = i % 2 === 0 ? 0.34 : 0.24;
    bellowsPts.push(new THREE.Vector2(r, y));
  }
  const bellowsGeo = track(new THREE.LatheGeometry(bellowsPts, 28));
  const bellowsMesh = new THREE.Mesh(bellowsGeo, rubberMat);
  bellowsMesh.rotation.x = Math.PI;
  bellowsMesh.castShadow = true;
  bellowsGroup.add(bellowsMesh);

  // --- 4I. STATIC BONDING BRAIDED COPPER WIRE ---
  const bondGroup = new THREE.Group();
  root.add(bondGroup);

  const bondCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.02, 1.72, 0.3),
    new THREE.Vector3(-0.2, 1.48, 0.34),
    new THREE.Vector3(-1.42, 1.56, 0.3),
    new THREE.Vector3(-2.6, 1.32, 0.32),
    new THREE.Vector3(-3.98, 0.35, 0.36),
  ]);
  const bondWireGeo = track(new THREE.TubeGeometry(bondCurve, 44, 0.032, 8, false));
  const bondWireMesh = new THREE.Mesh(bondWireGeo, copperWireMat);
  bondWireMesh.castShadow = true;
  bondGroup.add(bondWireMesh);

  // Static Spark Lightning Bolt Arc (flashes right at filler pocket rim during static failure!)
  const sparkGroup = new THREE.Group();
  sparkGroup.position.set(3.28, 1.08, 0.14);
  root.add(sparkGroup);
  const sparkPts = [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.08, 0.14, 0.04),
    new THREE.Vector3(-0.04, 0.22, -0.02),
    new THREE.Vector3(0.11, 0.36, 0.05),
  ];
  const sparkGeo = track(new THREE.BufferGeometry().setFromPoints(sparkPts));
  const sparkLine = new THREE.Line(
    sparkGeo,
    track(new THREE.LineBasicMaterial({ color: '#fde047', linewidth: 2 })),
  );
  const sparkGlowGeo = track(new THREE.SphereGeometry(0.16, 12, 12));
  const sparkGlowMat = track(
    new THREE.MeshBasicMaterial({
      color: '#fbbf24',
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    }),
  );
  const sparkGlow = new THREE.Mesh(sparkGlowGeo, sparkGlowMat);
  sparkGlow.position.set(0.05, 0.2, 0.02);
  sparkGroup.add(sparkLine, sparkGlow);

  // --- 4J. 40 PSI BACK-PRESSURE ARROWS (above main poppet) ---
  const pressureGroup = new THREE.Group();
  pressureGroup.position.set(0.12, 0.56, 0.14);
  nozzlePivot.add(pressureGroup);
  const arrowMat = track(
    new THREE.MeshBasicMaterial({
      color: '#ef4444',
      transparent: true,
      opacity: 0.88,
    }),
  );
  const arrowConeGeo = track(new THREE.ConeGeometry(0.085, 0.16, 12));
  for (const ax of [-0.18, 0, 0.18]) {
    const cone = new THREE.Mesh(arrowConeGeo, arrowMat);
    cone.rotation.z = Math.PI;
    cone.position.set(ax, 0, 0);
    pressureGroup.add(cone);
  }

  // =========================================================================
  // 5. INSTANCED FORCE & FLOW PARTICLES (Zero GC updates!)
  // =========================================================================
  // A) Amber Gasoline Fuel Flow & Spray Droplets (72 instances)
  const FUEL_COUNT = 72;
  const fuelDropGeo = track(new THREE.SphereGeometry(0.052, 8, 8));
  const fuelDropMat = track(
    new THREE.MeshBasicMaterial({
      color: '#f59e0b',
      transparent: true,
      opacity: 0.88,
    }),
  );
  const fuelInstanced = new THREE.InstancedMesh(fuelDropGeo, fuelDropMat, FUEL_COUNT);
  fuelInstanced.frustumCulled = false;
  fuelInstanced.renderOrder = 3;
  root.add(fuelInstanced);

  const flowPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.4, 1.62, 0),
    new THREE.Vector3(-1.2, 1.88, 0),
    new THREE.Vector3(-0.08, 1.9, 0),
    new THREE.Vector3(1.15, 1.85, 0),
    new THREE.Vector3(2.3, 1.54, 0),
    new THREE.Vector3(3.45, 0.94, 0),
    new THREE.Vector3(3.78, 0.78, -0.02),
    new THREE.Vector3(4.2, 0.6, -0.1),
    new THREE.Vector3(4.82, 0.48, -0.26),
  ]);

  // B) Cyan Venturi Vacuum Bubbles (28 instances)
  const VAC_COUNT = 28;
  const vacGeo = track(new THREE.SphereGeometry(0.032, 8, 8));
  const vacMat = track(
    new THREE.MeshBasicMaterial({
      color: '#06b6d4',
      transparent: true,
      opacity: 0.92,
    }),
  );
  const vacInstanced = new THREE.InstancedMesh(vacGeo, vacMat, VAC_COUNT);
  vacInstanced.frustumCulled = false;
  vacInstanced.renderOrder = 7;
  nozzlePivot.add(vacInstanced);

  // C) Vapor Fume Plumes / Return Flow (36 instances)
  const VAPOR_COUNT = 36;
  const vaporGeo = track(new THREE.SphereGeometry(0.095, 10, 8));
  const vaporMat = track(
    new THREE.MeshBasicMaterial({
      color: '#7dd3fc',
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    }),
  );
  const vaporInstanced = new THREE.InstancedMesh(vaporGeo, vaporMat, VAPOR_COUNT);
  vaporInstanced.frustumCulled = false;
  vaporInstanced.renderOrder = 7;
  root.add(vaporInstanced);

  // D) Static Charge Drain Pulses along braided wire (16 instances)
  const CHARGE_COUNT = 16;
  const chargeGeo = track(new THREE.SphereGeometry(0.048, 8, 8));
  const chargeMat = track(
    new THREE.MeshBasicMaterial({
      color: '#facc15',
      transparent: true,
      opacity: 0.95,
    }),
  );
  const chargeInstanced = new THREE.InstancedMesh(chargeGeo, chargeMat, CHARGE_COUNT);
  chargeInstanced.frustumCulled = false;
  chargeInstanced.renderOrder = 7;
  root.add(chargeInstanced);

  // Anchor lookup map (stationary groups to prevent jitter!)
  const anchorRefs: Record<string, THREE.Vector3> = {
    bare_pipe: new THREE.Vector3(2.25, 1.55, 0),
    main_poppet: new THREE.Vector3(-0.08, 1.98, 0),
    secondary_poppet: new THREE.Vector3(-0.08, 2.08, 0),
    hold_open_latch: new THREE.Vector3(-0.04, 1.04, 0),
    venturi_port: new THREE.Vector3(1.48, 1.82, 0),
    shutoff_diaphragm: new THREE.Vector3(0.48, 2.52, 0),
    attitude_shutoff: new THREE.Vector3(1.88, 1.72, 0),
    vapor_recovery: new THREE.Vector3(-2.05, 1.78, 0),
    static_bonding: new THREE.Vector3(-1.1, 1.48, 0.34),
    breakaway_coupling: new THREE.Vector3(-3.08, 1.56, 0),
    no_pressure_interlock: new THREE.Vector3(-0.94, 1.92, 0),
    pro_tip_outro: new THREE.Vector3(3.32, 0.98, 0),
  };

  function update(
    state: NozzleSimulationState,
    userXrayOverride: number | null,
    explodeAmount: number,
  ) {
    const t = state.timeSec;
    const effectiveOpacity = userXrayOverride !== null ? userXrayOverride : state.housingOpacity;
    const isXray = effectiveOpacity < 0.7;

    // 1. Housing X-ray transparency toggle (zero Z-fighting!)
    setMaterialOpacity(housingRedFrontMat, effectiveOpacity);
    setMaterialOpacity(frontSpoutCoverMat, Math.max(0.28, effectiveOpacity));
    setMaterialOpacity(outerVaporHoseMat, state.vaporBootInstall > 0.1 ? 0.38 : 1.0);
    // Fade and hide exterior nameplate completely during X-ray so internal parts are never blocked
    const plateOpacity = Math.max(0, Math.min(1, (effectiveOpacity - 0.55) / 0.45));
    setMaterialOpacity(nameplateMat, plateOpacity);
    nameplateMesh.visible = plateOpacity > 0.04;

    // Optional exploded view separation along Z & Y
    bodyFrontMesh.position.z = 0.04 + explodeAmount * 1.15;
    bodyBackMesh.position.z = -0.38 - explodeAmount * 0.65;
    diaphragmGroup.position.y = 0.42 + explodeAmount * 0.55;
    guardGroup.position.y = -explodeAmount * 0.38;
    bellowsGroup.position.z = explodeAmount * 0.45;
    gaugeGroup.position.y = 0.56 + explodeAmount * 0.48;

    // 2. Nozzle tilt (Attitude Shutoff) & ½" pullback (Pro Tip Outro)
    const shake = state.crampShake * Math.sin(t * 42) * 0.018;
    nozzlePivot.rotation.z = state.nozzleTiltRad + shake;
    nozzlePivot.position.x = -0.2 - state.spoutPullback * 0.38;
    nozzlePivot.position.y = 1.88 + state.spoutPullback * 0.16;

    // 3. Trigger squeeze kinematics
    triggerPivot.rotation.z = -state.triggerPull * 0.34;

    // 4. Main & Secondary Poppet lift & spring compression
    mainPoppetGroup.visible = state.poppetInstall > 0.02;
    const popScale = Math.min(1.08, Math.max(0.01, state.poppetInstall));
    mainPoppetGroup.scale.setScalar(popScale);
    mainDiscGroup.position.y = state.mainPoppetLift * 0.18;
    mainSpring.scale.y = Math.max(0.45, 1 - state.mainPoppetLift * 0.34);

    secondaryGroup.visible = state.secondaryInstall > 0.02;
    secondaryGroup.scale.setScalar(Math.min(1.08, Math.max(0.01, state.secondaryInstall)));
    secondaryGroup.position.y = (state.secondaryPoppetLift - state.mainPoppetLift * 0.5) * 0.1;

    // Floating glass jar lid analogy prop
    jarAnalogyGroup.visible = state.jarAnalogyVisible > 0.02;
    if (jarAnalogyGroup.visible) {
      const s = state.jarAnalogyVisible;
      jarAnalogyGroup.scale.setScalar(s);
      jarLid.position.y = 0.25 + 0.08 * Math.sin(t * 4.5) * 0.5 + 0.04;
      jarLid.rotation.y = t * 1.4;
      jarRing.scale.setScalar(1 + 0.25 * (Math.sin(t * 6) * 0.5 + 0.5));
    }

    // 5. Hold-Open Latch
    latchGroup.visible = state.latchInstall > 0.02;
    latchGroup.scale.setScalar(Math.min(1.08, Math.max(0.01, state.latchInstall)));

    // 6. Venturi collar & brass air tube
    venturiCollar.visible = state.venturiInstall > 0.02;
    venturiPinch.visible = state.venturiInstall > 0.02;
    airTubeMesh.visible = state.venturiInstall > 0.02;
    pinholeMesh.visible = state.venturiInstall > 0.02;

    // 7. Shutoff Diaphragm & 3 Chrome Detent Balls
    diaphragmGroup.visible = state.diaphragmInstall > 0.02;
    diaphragmGroup.scale.setScalar(Math.min(1.08, Math.max(0.01, state.diaphragmInstall)));
    sheetMesh.position.y = 0.12 + state.diaphragmPull * 0.11;
    pinMesh.position.y = -0.3 + state.diaphragmPull * 0.18;
    const ballRadius = 0.145 * (1 - state.detentBallsCollapse * 0.58);
    for (let i = 0; i < 3; i++) {
      const angle = (i / 3) * Math.PI * 2 + 0.5;
      detentBalls[i].position.x = Math.cos(angle) * ballRadius;
      detentBalls[i].position.z = Math.sin(angle) * ballRadius;
      detentBalls[i].position.y = -0.74 - state.detentBallsCollapse * 0.05;
    }

    // 8. Attitude Shutoff track & chrome marble
    attitudeGroup.visible = state.attitudeInstall > 0.02;
    attitudeMarble.position.x = 0.18 - state.attitudeBallPos * 0.36;

    // 9. Vapor Recovery corrugated rubber boot
    bellowsGroup.visible = state.vaporBootInstall > 0.02;
    bellowsGroup.scale.setScalar(Math.min(1.05, Math.max(0.01, state.vaporBootInstall)));

    // 10. Static Bonding wire
    bondGroup.visible = state.staticBondInstall > 0.02;
    sparkGroup.visible = state.staticSpark > 0.05;
    if (sparkGroup.visible) {
      const flicker = Math.sin(t * 58) > 0.0 ? 1 : 0.45;
      sparkGlowMat.opacity = state.staticSpark * 0.72 * flicker;
      sparkGroup.scale.setScalar(0.85 + 0.3 * flicker);
    }

    // 11. Dry Breakaway Coupling separation & drive-off shake
    const tensionX = state.hoseTensionShake * Math.sin(t * 36) * 0.04;
    breakawayLeftGroup.position.x = -3.26 - state.breakawaySeparation * 0.52 + tensionX;
    breakawayRightGroup.position.x = -2.92 + state.breakawaySeparation * 0.18 + tensionX;
    bkLeftPoppet.position.x = 0.31 - state.breakawaySeparation * 0.09;
    bkRightPoppet.position.x = 0.03 + state.breakawaySeparation * 0.09;
    bkShearBand.visible = state.breakawaySeparation < 0.08;
    hoseGroup.position.x = tensionX * 0.6;

    // 12. No-Pressure Interlock chamber & mini gauge needle
    interlockGroup.visible = state.interlockInstall > 0.02 || isXray;
    ilPiston.position.y = -0.14 + state.interlockPressure * 0.22;
    if (state.interlockPressure > 0.3) {
      interlockStatusMat.color.set('#10b981');
      interlockStatusMat.emissiveIntensity = 0.65 * state.interlockPressure;
    } else {
      interlockStatusMat.color.set('#64748b');
      interlockStatusMat.emissiveIntensity = 0.0;
    }
    // Gauge needle sweeps from -120° (0 PSI) to +110° (40 PSI)
    needlePivot.rotation.z = 1.9 - state.interlockPressure * 3.8;

    // 13. Back-pressure arrows
    pressureGroup.visible = state.backPressureArrows > 0.04;
    if (pressureGroup.visible) {
      pressureGroup.position.y = 0.52 - 0.08 * (Math.sin(t * 8.5) * 0.5 + 0.5);
      arrowMat.opacity = state.backPressureArrows * 0.9;
    }

    // 14. Tank liquid level inside detailed coupe cutaway
    car.setFuelLevel(state.tankLevel);

    // 15. Instanced Fuel Flow & Overflow Spray
    for (let i = 0; i < FUEL_COUNT; i++) {
      if (state.fuelFlow < 0.04 && state.overflowSpray < 0.04) {
        _scale.setScalar(0);
        _mat4.compose(_pos.set(0, -10, 0), _quat, _scale);
        fuelInstanced.setMatrixAt(i, _mat4);
        continue;
      }
      if (i >= 46 && state.overflowSpray > 0.04) {
        // Overflow splash droplets spraying outward from the recessed fuel filler pocket
        const phase = ((t * 1.9 + i * 0.17) % 1);
        const angle = (i * 2.39996) % (Math.PI * 2);
        const sx = 3.28 + Math.cos(angle) * (0.22 + phase * 1.05);
        const sy = 1.08 + (phase * 0.58 - phase * phase * 1.85);
        const sz = 0.06 + Math.abs(Math.sin(angle)) * (0.14 + phase * 0.65);
        _pos.set(sx, Math.max(0.08, sy), sz);
        _scale.setScalar((1 - phase * 0.55) * (0.7 + state.overflowSpray * 0.6));
      } else {
        const u = (t * 0.95 * Math.max(0.35, state.fuelFlow) + i / 46) % 1;
        flowPath.getPointAt(u, _pos);
        _pos.y += Math.sin(i * 3.1 + t * 5) * 0.03;
        _pos.z += Math.cos(i * 2.7 + t * 4) * 0.03;
        _scale.setScalar(state.fuelFlow > 0.04 ? 0.65 + state.fuelFlow * 0.5 : 0);
      }
      _mat4.compose(_pos, _quat.identity(), _scale);
      fuelInstanced.setMatrixAt(i, _mat4);
    }
    fuelInstanced.instanceMatrix.needsUpdate = true;

    // 16. Instanced Cyan Venturi Vacuum Bubbles
    for (let i = 0; i < VAC_COUNT; i++) {
      if (state.vacuumSuction < 0.04 || state.venturiInstall < 0.1) {
        _scale.setScalar(0);
        _mat4.compose(_pos.set(0, -10, 0), _quat, _scale);
        vacInstanced.setMatrixAt(i, _mat4);
        continue;
      }
      // Flows BACKWARD from pinhole (u=1) up into shutoff diaphragm (u=0)
      const u = 1 - ((t * 0.85 + i / VAC_COUNT) % 1);
      airTubeCurve.getPointAt(u, _pos);
      _pos.z += 0.03;
      _scale.setScalar(state.vacuumSuction * 0.95);
      _mat4.compose(_pos, _quat.identity(), _scale);
      vacInstanced.setMatrixAt(i, _mat4);
    }
    vacInstanced.instanceMatrix.needsUpdate = true;

    // 17. Instanced Vapor Fumes (billowing vs coaxial return)
    const isReturn = state.vaporReturnFlow > 0.2 && state.vaporPlumes < 0.4;
    (vaporInstanced.material as THREE.MeshBasicMaterial).color.set(isReturn ? '#818cf8' : '#84cc16');
    for (let i = 0; i < VAPOR_COUNT; i++) {
      if (!isReturn && state.vaporPlumes > 0.04) {
        const p = (t * 0.55 + i / VAPOR_COUNT) % 1;
        const spread = (i % 5 - 2) * 0.18;
        _pos.set(3.26 + spread * p + Math.sin(t * 2 + i) * 0.12, 1.18 + p * 1.35, 0.1 + Math.abs(Math.cos(i * 1.7)) * 0.24 * p);
        _scale.setScalar(state.vaporPlumes * (0.5 + p * 0.9));
      } else if (isReturn && state.vaporReturnFlow > 0.04) {
        const u = 1 - ((t * 0.72 + i / VAPOR_COUNT) % 1);
        hoseCurve.getPointAt(u, _pos);
        _pos.y += Math.sin(i * 1.9 + t * 5) * 0.11;
        _pos.z += Math.cos(i * 1.9 + t * 5) * 0.11;
        _scale.setScalar(state.vaporReturnFlow * 0.45);
      } else {
        _scale.setScalar(0);
        _pos.set(0, -10, 0);
      }
      _mat4.compose(_pos, _quat.identity(), _scale);
      vaporInstanced.setMatrixAt(i, _mat4);
    }
    vaporInstanced.instanceMatrix.needsUpdate = true;

    // 18. Instanced Static Charge Drain Pulses
    for (let i = 0; i < CHARGE_COUNT; i++) {
      if (state.groundDrainPulse < 0.04 || state.staticBondInstall < 0.1) {
        _scale.setScalar(0);
        _mat4.compose(_pos.set(0, -10, 0), _quat, _scale);
        chargeInstanced.setMatrixAt(i, _mat4);
        continue;
      }
      const u = (t * 0.8 + i / CHARGE_COUNT) % 1;
      bondCurve.getPointAt(u, _pos);
      _scale.setScalar(state.groundDrainPulse * 0.9);
      _mat4.compose(_pos, _quat.setFromEuler(_euler.set(0, 0, 0)), _scale);
      chargeInstanced.setMatrixAt(i, _mat4);
    }
    chargeInstanced.instanceMatrix.needsUpdate = true;

    root.updateMatrixWorld(true);
  }

  function getAnchorWorldPosition(id: string, out: THREE.Vector3): THREE.Vector3 {
    const v = anchorRefs[id] || anchorRefs.main_poppet;
    return out.copy(v);
  }

  return {
    root,
    update,
    getAnchorWorldPosition,
    dispose: () => {
      car.dispose();
      disposables.forEach((d) => d.dispose());
    },
  };
}
