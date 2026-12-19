import * as THREE from 'three';

export interface CarCutawayHandle {
  group: THREE.Group;
  setFuelLevel: (level: number) => void;
  dispose: () => void;
}

export interface CarMaterialRefs {
  brushedSteelMat: THREE.MeshStandardMaterial;
  chromeMat: THREE.MeshStandardMaterial;
  rubberMat: THREE.MeshStandardMaterial;
  darkSteelMat: THREE.MeshStandardMaterial;
  cutawayCapMat: THREE.MeshStandardMaterial;
  glassTankMat: THREE.MeshPhysicalMaterial;
  fuelLiquidMat: THREE.MeshPhysicalMaterial;
}

/**
 * Realistic modern coupe/sedan rear cross-section cutaway parked beside the pump.
 * Orientation: car length runs along -Z (rear bumper behind the cutaway plane),
 * left rear quarter panel sits at world x = 3.30 facing the fuel nozzle (-X).
 * Proportions match a real modern sedan/coupe (~1.38 width:height ratio):
 *   width = 3.28 (world x: 3.30..6.58), height = 2.38, wheel diameter = 1.12.
 * The fuel tank is properly mounted LOW and FLAT underneath the rear seat floorpan
 * between the two rear wheels, connected to the recessed quarter-panel filler door
 * by an angled steel/rubber filler neck + parallel EVAP vapor vent tube.
 */
export function buildDetailedCarCutaway(mats: CarMaterialRefs): CarCutawayHandle {
  const group = new THREE.Group();
  // Local x = 0.0 is the left outer fender face right at the filler pocket (world x = 3.30)
  group.position.set(3.3, 0, 0);

  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(d: T): T => {
    disposables.push(d);
    return d;
  };

  // --- Car-Specific PBR Materials ---
  const carPaintMat = track(
    new THREE.MeshPhysicalMaterial({
      color: '#185bbd', // metallic cobalt blue clearcoat
      metalness: 0.72,
      roughness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    }),
  );

  const bodyInteriorMat = track(
    new THREE.MeshStandardMaterial({
      color: '#232832',
      roughness: 0.78,
      metalness: 0.12,
    }),
  );

  const seatLeatherMat = track(
    new THREE.MeshStandardMaterial({
      color: '#343b46',
      roughness: 0.68,
      metalness: 0.04,
    }),
  );

  const hdpeTankMat = track(
    new THREE.MeshStandardMaterial({
      color: '#39414d',
      roughness: 0.52,
      metalness: 0.08,
    }),
  );

  const galvanizedMat = track(
    new THREE.MeshStandardMaterial({
      color: '#9ca3af',
      metalness: 0.72,
      roughness: 0.34,
    }),
  );

  const darkGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: '#101826',
      metalness: 0.25,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    }),
  );

  const trimBlackMat = track(
    new THREE.MeshStandardMaterial({
      color: '#1b2028',
      roughness: 0.48,
      metalness: 0.14,
    }),
  );

  const taillightMat = track(
    new THREE.MeshStandardMaterial({
      color: '#dc2626',
      emissive: '#ef4444',
      emissiveIntensity: 0.85,
      roughness: 0.18,
      metalness: 0.1,
    }),
  );

  const caliperRedMat = track(
    new THREE.MeshStandardMaterial({
      color: '#c92a2a',
      roughness: 0.3,
      metalness: 0.35,
    }),
  );

  const springMat = track(
    new THREE.MeshStandardMaterial({
      color: '#d9480f',
      metalness: 0.55,
      roughness: 0.35,
    }),
  );

  const plateWhiteMat = track(
    new THREE.MeshStandardMaterial({
      color: '#e2e8f0',
      roughness: 0.45,
      metalness: 0.08,
    }),
  );

  const centerX = 1.64; // centerline of car (world x = 4.94)

  // =========================================================================
  // 1. SCULPTED SEDAN/COUPE REAR CROSS-SECTION SHELL (extends from z = -0.18 to -2.05)
  //    Proper automotive proportions: flared fenders, tumblehome cabin, sloped roof!
  // =========================================================================
  const shellShape = new THREE.Shape();
  shellShape.moveTo(0.06, 0.38); // left lower rocker edge
  shellShape.quadraticCurveTo(-0.04, 0.72, 0.0, 1.12); // left lower fender swell
  shellShape.quadraticCurveTo(0.04, 1.48, 0.22, 1.64); // left shoulder beltline
  shellShape.quadraticCurveTo(0.46, 2.08, 0.68, 2.30); // left C-pillar tumblehome
  shellShape.quadraticCurveTo(centerX, 2.44, 2.60, 2.30); // gently arched roof
  shellShape.quadraticCurveTo(2.82, 2.08, 3.06, 1.64); // right C-pillar
  shellShape.quadraticCurveTo(3.24, 1.48, 3.28, 1.12); // right shoulder beltline
  shellShape.quadraticCurveTo(3.32, 0.72, 3.22, 0.38); // right lower fender swell
  shellShape.lineTo(2.68, 0.38); // right wheelhouse inner wall
  shellShape.lineTo(2.66, 0.84); // right inner floorpan corner
  shellShape.lineTo(0.62, 0.84); // flat rear floorpan sitting ABOVE the underbody fuel tank!
  shellShape.lineTo(0.60, 0.38); // left wheelhouse inner wall
  shellShape.closePath();

  // Inner cabin hollow cutout hole so the shell reads like a real sliced sheet-metal car body!
  const cabinHole = new THREE.Path();
  cabinHole.moveTo(0.28, 0.90);
  cabinHole.lineTo(3.00, 0.90);
  cabinHole.lineTo(3.06, 1.46);
  cabinHole.quadraticCurveTo(2.74, 2.00, 2.52, 2.18);
  cabinHole.quadraticCurveTo(centerX, 2.30, 0.76, 2.18);
  cabinHole.quadraticCurveTo(0.54, 2.00, 0.22, 1.46);
  cabinHole.closePath();
  shellShape.holes.push(cabinHole);

  const bodyShellGeo = track(
    new THREE.ExtrudeGeometry(shellShape, {
      depth: 1.82,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.05,
      bevelSegments: 3,
    }),
  );
  const bodyShell = new THREE.Mesh(bodyShellGeo, carPaintMat);
  bodyShell.position.set(0, 0, -2.14);
  bodyShell.castShadow = true;
  bodyShell.receiveShadow = true;
  group.add(bodyShell);

  // Contrasting orange cutaway trim face tracing the sliced cross-section rim (z = -0.25)
  const rimEdgesGeo = track(new THREE.EdgesGeometry(bodyShellGeo, 35));
  const rimLine = new THREE.LineSegments(
    rimEdgesGeo,
    track(
      new THREE.LineBasicMaterial({
        color: '#f28b30',
        transparent: true,
        opacity: 0.72,
      }),
    ),
  );
  rimLine.position.set(0, 0, -2.135);
  group.add(rimLine);

  // Solid dark cabin rear bulkhead & trunk floor back wall behind z = -2.02
  const backPanelGeo = track(new THREE.BoxGeometry(2.92, 1.42, 0.14));
  const backPanel = new THREE.Mesh(backPanelGeo, bodyInteriorMat);
  backPanel.position.set(centerX, 1.54, -2.08);
  group.add(backPanel);

  // Curved dark-tinted rear windshield glass & sleek roof shark-fin antenna
  const rearGlassGeo = track(new THREE.BoxGeometry(1.94, 0.54, 0.08));
  const rearGlass = new THREE.Mesh(rearGlassGeo, darkGlassMat);
  rearGlass.position.set(centerX, 1.88, -1.96);
  rearGlass.rotation.x = 0.28;
  group.add(rearGlass);

  const finShape = new THREE.Shape();
  finShape.moveTo(-0.04, 0);
  finShape.lineTo(0.04, 0);
  finShape.lineTo(0.01, 0.18);
  finShape.closePath();
  const finGeo = track(new THREE.ExtrudeGeometry(finShape, { depth: 0.24, bevelEnabled: false }));
  const sharkFin = new THREE.Mesh(finGeo, carPaintMat);
  sharkFin.position.set(centerX, 2.38, -1.35);
  group.add(sharkFin);

  // Steel rear floorpan deck directly above the flat underbody fuel tank
  const floorpanGeo = track(new THREE.BoxGeometry(2.98, 0.075, 1.85));
  const floorpan = new THREE.Mesh(floorpanGeo, bodyInteriorMat);
  floorpan.position.set(centerX, 0.85, -1.2);
  floorpan.receiveShadow = true;
  group.add(floorpan);

  // Contoured Rear Bench Seat Cushion & Backrest inside cabin (above floorpan!)
  const seatCushionGeo = track(new THREE.BoxGeometry(2.38, 0.22, 0.88));
  const seatCushion = new THREE.Mesh(seatCushionGeo, seatLeatherMat);
  seatCushion.position.set(centerX, 0.99, -0.78);
  group.add(seatCushion);

  const seatBackGeo = track(new THREE.BoxGeometry(2.32, 0.68, 0.24));
  const seatBack = new THREE.Mesh(seatBackGeo, seatLeatherMat);
  seatBack.position.set(centerX, 1.38, -1.28);
  seatBack.rotation.x = -0.18;
  group.add(seatBack);

  // Left & right rear seat headrests
  const headrestGeo = track(new THREE.BoxGeometry(0.46, 0.22, 0.16));
  for (const hx of [centerX - 0.68, centerX + 0.68]) {
    const hr = new THREE.Mesh(headrestGeo, seatLeatherMat);
    hr.position.set(hx, 1.80, -1.38);
    group.add(hr);
  }

  // Painted rear bumper valance, lower diffuser, dual chrome exhaust tips & glowing LED taillights
  const bumperGeo = track(new THREE.BoxGeometry(3.26, 0.42, 0.34));
  const rearBumper = new THREE.Mesh(bumperGeo, trimBlackMat);
  rearBumper.position.set(centerX, 0.56, -2.28);
  group.add(rearBumper);

  const tailGeo = track(new THREE.BoxGeometry(0.84, 0.16, 0.12));
  const leftTail = new THREE.Mesh(tailGeo, taillightMat);
  leftTail.position.set(0.48, 1.48, -2.18);
  const rightTail = new THREE.Mesh(tailGeo, taillightMat);
  rightTail.position.set(2.8, 1.48, -2.18);
  const lightBar = new THREE.Mesh(track(new THREE.BoxGeometry(1.6, 0.045, 0.1)), taillightMat);
  lightBar.position.set(centerX, 1.48, -2.18);
  group.add(leftTail, rightTail, lightBar);

  const plate = new THREE.Mesh(track(new THREE.BoxGeometry(0.66, 0.32, 0.04)), plateWhiteMat);
  plate.position.set(centerX, 1.18, -2.22);
  group.add(plate);

  // Subtle exhaust pipe & twin chrome tips running cleanly behind/beside underbody tank
  const exhaustTipGeo = track(new THREE.CylinderGeometry(0.08, 0.09, 0.26, 18, 1, true));
  for (const ex of [0.58, 2.70]) {
    const tip = new THREE.Mesh(exhaustTipGeo, mats.chromeMat);
    tip.rotation.x = Math.PI / 2;
    tip.position.set(ex, 0.42, -2.42);
    group.add(tip);
  }

  // Thin metallic heat shield sitting along right side edge of fuel tank
  const heatShieldGeo = track(new THREE.BoxGeometry(0.04, 0.36, 1.18));
  const heatShield = new THREE.Mesh(heatShieldGeo, galvanizedMat);
  heatShield.position.set(2.58, 0.52, -0.78);
  group.add(heatShield);

  // =========================================================================
  // 2. BOTH REAR WHEELS, BRAKE ROTORS, CALIPERS & COIL-OVER SUSPENSION
  //    (Tire outer radius = 0.42 + 0.14 = 0.56 -> y = 0.56 sits FLUSH on asphalt!)
  // =========================================================================
  const tireGeo = track(new THREE.CylinderGeometry(0.56, 0.56, 0.38, 32));
  const rimBarrelGeo = track(new THREE.CylinderGeometry(0.38, 0.38, 0.40, 24));
  const rotorGeo = track(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 20));
  const spokeGeo = track(new THREE.BoxGeometry(0.06, 0.66, 0.06));
  const controlArmGeo = track(new THREE.BoxGeometry(0.54, 0.07, 0.12));
  const shockTubeGeo = track(new THREE.CylinderGeometry(0.045, 0.045, 0.48, 12));
  const coilGeo = track(new THREE.TorusGeometry(0.085, 0.018, 8, 16));

  for (const side of [-1, 1] as const) {
    const wx = side === -1 ? 0.32 : 2.96;
    const wg = new THREE.Group();
    wg.position.set(wx, 0.56, -0.92);
    group.add(wg);

    const tire = new THREE.Mesh(tireGeo, mats.rubberMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    tire.receiveShadow = true;
    wg.add(tire);

    const barrel = new THREE.Mesh(rimBarrelGeo, trimBlackMat);
    barrel.rotation.z = Math.PI / 2;
    wg.add(barrel);

    const rotor = new THREE.Mesh(rotorGeo, mats.brushedSteelMat);
    rotor.rotation.z = Math.PI / 2;
    rotor.position.x = side * 0.08;
    wg.add(rotor);

    const caliper = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.22, 0.14)), caliperRedMat);
    caliper.position.set(side * 0.1, 0.1, 0.2);
    wg.add(caliper);

    for (let i = 0; i < 5; i++) {
      const sp = new THREE.Mesh(spokeGeo, mats.chromeMat);
      sp.position.x = side * 0.19;
      sp.rotation.x = (i / 5) * Math.PI * 2;
      sp.rotation.y = Math.PI / 2;
      wg.add(sp);
    }

    // Lower suspension control arm connecting hub to rear subframe beside tank
    const arm = new THREE.Mesh(controlArmGeo, mats.darkSteelMat);
    arm.position.set(wx - side * 0.34, 0.42, -0.92);
    group.add(arm);

    // Compact orange coil-over spring strut inside wheel well
    const strut = new THREE.Mesh(shockTubeGeo, mats.chromeMat);
    strut.position.set(wx - side * 0.16, 0.72, -0.92);
    strut.rotation.z = side * 0.14;
    group.add(strut);
    for (let r = 0; r < 4; r++) {
      const coil = new THREE.Mesh(coilGeo, springMat);
      coil.rotation.x = Math.PI / 2;
      coil.position.set(wx - side * 0.16, 0.60 + r * 0.085, -0.92);
      group.add(coil);
    }
  }

  // Dark inner axle subframe beam spanning cleanly above tank rear edge
  const subframeGeo = track(new THREE.BoxGeometry(2.38, 0.1, 0.22));
  const subframe = new THREE.Mesh(subframeGeo, mats.darkSteelMat);
  subframe.position.set(centerX, 0.38, -1.52);
  group.add(subframe);

  // =========================================================================
  // 3. REALISTIC FLAT UNDERBODY FUEL TANK (Low, wide, tucked UNDER floorpan!)
  //    Spans local x = 0.78..2.50 (world 4.08..5.80), y = 0.28..0.78, z = -1.26..-0.02
  // =========================================================================
  const tankW = 1.72;
  const tankH = 0.48;
  const tankD = 1.24;
  const tankCenterX = centerX; // 1.64 (world 4.94)
  const tankBottomY = 0.28;
  const tankCenterY = tankBottomY + tankH / 2; // 0.52
  const tankCenterZ = -0.64; // front cutaway face sits right at z = -0.02!

  // Rear & side/top/bottom HDPE molded fuel tank shell (front face open as inspection window!)
  const tankBack = new THREE.Mesh(track(new THREE.BoxGeometry(tankW, tankH, 0.06)), hdpeTankMat);
  tankBack.position.set(tankCenterX, tankCenterY, tankCenterZ - tankD / 2 + 0.03);
  const tankTop = new THREE.Mesh(track(new THREE.BoxGeometry(tankW, 0.055, tankD)), hdpeTankMat);
  tankTop.position.set(tankCenterX, tankBottomY + tankH - 0.027, tankCenterZ);
  const tankBot = new THREE.Mesh(track(new THREE.BoxGeometry(tankW, 0.055, tankD)), hdpeTankMat);
  tankBot.position.set(tankCenterX, tankBottomY + 0.027, tankCenterZ);
  const tankRight = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, tankH, tankD)), hdpeTankMat);
  tankRight.position.set(tankCenterX + tankW / 2 - 0.027, tankCenterY, tankCenterZ);
  const tankLeftLower = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, 0.2, tankD)), hdpeTankMat);
  tankLeftLower.position.set(tankCenterX - tankW / 2 + 0.027, tankBottomY + 0.1, tankCenterZ);
  tankTop.castShadow = true;
  tankBot.castShadow = true;
  group.add(tankBack, tankTop, tankBot, tankRight, tankLeftLower);

  // Subtle internal anti-slosh vertical baffle wall inside tank
  const baffle = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.04, 0.34, 1.05)),
    hdpeTankMat,
  );
  baffle.position.set(tankCenterX, tankCenterY - 0.04, tankCenterZ - 0.06);
  group.add(baffle);

  // Flush front acrylic cutaway inspection window + crisp orange cutaway trim frame
  const windowFrontGeo = track(new THREE.PlaneGeometry(tankW - 0.08, tankH - 0.08));
  const windowFront = new THREE.Mesh(windowFrontGeo, mats.glassTankMat);
  windowFront.position.set(tankCenterX, tankCenterY, -0.02);
  windowFront.renderOrder = 6;
  group.add(windowFront);

  const frameBarH = track(new THREE.BoxGeometry(tankW + 0.04, 0.042, 0.042));
  const frameBarV = track(new THREE.BoxGeometry(0.042, tankH + 0.04, 0.042));
  const topTrim = new THREE.Mesh(frameBarH, mats.cutawayCapMat);
  topTrim.position.set(tankCenterX, tankBottomY + tankH, -0.015);
  const botTrim = new THREE.Mesh(frameBarH, mats.cutawayCapMat);
  botTrim.position.set(tankCenterX, tankBottomY, -0.015);
  const rightTrim = new THREE.Mesh(frameBarV, mats.cutawayCapMat);
  rightTrim.position.set(tankCenterX + tankW / 2, tankCenterY, -0.015);
  const leftTrim = new THREE.Mesh(frameBarV, mats.cutawayCapMat);
  leftTrim.position.set(tankCenterX - tankW / 2, tankCenterY, -0.015);
  group.add(topTrim, botTrim, rightTrim, leftTrim);

  // Two galvanized steel underbody tank mounting straps + bolts
  const strapHGeo = track(new THREE.BoxGeometry(0.08, 0.035, tankD + 0.08));
  const strapVGeo = track(new THREE.BoxGeometry(0.08, tankH + 0.06, 0.035));
  for (const sx of [tankCenterX - 0.52, tankCenterX + 0.52]) {
    const sBot = new THREE.Mesh(strapHGeo, galvanizedMat);
    sBot.position.set(sx, tankBottomY - 0.015, tankCenterZ);
    const sFront = new THREE.Mesh(strapVGeo, galvanizedMat);
    sFront.position.set(sx, tankCenterY, -0.01);
    group.add(sBot, sFront);
  }

  // Top-mounted circular Fuel Pump & Level Sender Module (under rear seat access hatch!)
  const pumpFlangeGeo = track(new THREE.CylinderGeometry(0.22, 0.24, 0.09, 24));
  const pumpFlange = new THREE.Mesh(pumpFlangeGeo, galvanizedMat);
  pumpFlange.position.set(tankCenterX + 0.25, tankBottomY + tankH + 0.04, -0.45);
  const senderBody = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.11, 0.13, 0.34, 16)),
    mats.brushedSteelMat,
  );
  senderBody.position.set(tankCenterX + 0.25, tankCenterY + 0.05, -0.45);
  group.add(pumpFlange, senderBody);

  // =========================================================================
  // 4. RECESSED FUEL FILLER DOOR, TETHERED CAP & ANGLED FILLER NECK PIPE
  //    Connects world (3.30, 1.12, 0) diagonally down into tank side (4.10, 0.58, -0.08)!
  // =========================================================================
  // Recessed dark molded fuel pocket mounted right on left rear quarter panel (local x = 0.0)
  const pocketRingGeo = track(new THREE.CylinderGeometry(0.32, 0.28, 0.24, 24, 1, true));
  const pocketRing = new THREE.Mesh(pocketRingGeo, trimBlackMat);
  pocketRing.rotation.z = Math.PI / 2;
  pocketRing.position.set(0.08, 1.06, -0.08);
  group.add(pocketRing);

  const pocketLipGeo = track(new THREE.TorusGeometry(0.31, 0.032, 10, 28));
  const pocketLip = new THREE.Mesh(pocketLipGeo, mats.cutawayCapMat);
  pocketLip.rotation.y = Math.PI / 2;
  pocketLip.position.set(-0.02, 1.06, -0.08);
  group.add(pocketLip);

  // Hinged painted fuel door swung cleanly UPWARD above the nozzle spout
  const hingeArm = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.12, 0.14, 0.06)),
    mats.darkSteelMat,
  );
  hingeArm.position.set(0.04, 1.38, -0.06);
  const fuelDoor = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.31, 0.31, 0.048, 28)),
    carPaintMat,
  );
  fuelDoor.rotation.z = 0.28; // tilted up-open cleanly clear of spout
  fuelDoor.position.set(0.16, 1.54, -0.04);
  fuelDoor.castShadow = true;
  group.add(hingeArm, fuelDoor);

  // Tethered black plastic gas cap dangling below the filler pocket
  const tetherCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.02, 0.88, 0.02),
    new THREE.Vector3(-0.08, 0.72, 0.06),
    new THREE.Vector3(-0.04, 0.56, 0.08),
  ]);
  const tether = new THREE.Mesh(
    track(new THREE.TubeGeometry(tetherCurve, 12, 0.014, 6, false)),
    mats.rubberMat,
  );
  const gasCap = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.12, 0.105, 0.095, 18)),
    mats.rubberMat,
  );
  gasCap.rotation.z = 0.32;
  gasCap.position.set(-0.03, 0.52, 0.08);
  group.add(tether, gasCap);

  // Curved steel/glass cutaway FILLER NECK PIPE running down into the underbody tank!
  const fillerCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.08, 1.00, 0.0),
    new THREE.Vector3(0.42, 0.84, -0.02),
    new THREE.Vector3(0.76, 0.64, -0.06),
    new THREE.Vector3(0.92, 0.58, -0.10),
  ]);
  const fillerNeckOuter = new THREE.Mesh(
    track(new THREE.TubeGeometry(fillerCurve, 24, 0.175, 18, false)),
    mats.glassTankMat,
  );
  fillerNeckOuter.renderOrder = 6;
  group.add(fillerNeckOuter);

  // Solid metal lower half-sleeve backing under the filler neck glass so it feels solid
  const fillerClampGeo = track(new THREE.TorusGeometry(0.185, 0.024, 8, 22));
  for (const [cx, cy, rot] of [
    [0.24, 0.92, -0.45],
    [0.64, 0.70, -0.52],
  ]) {
    const clamp = new THREE.Mesh(fillerClampGeo, mats.chromeMat);
    clamp.position.set(cx, cy, -0.04);
    clamp.rotation.y = Math.PI / 2;
    clamp.rotation.x = rot;
    group.add(clamp);
  }

  // Parallel smaller EVAP vapor breather tube alongside filler neck
  const evapCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.14, 1.12, -0.14),
    new THREE.Vector3(0.48, 0.98, -0.16),
    new THREE.Vector3(0.84, 0.76, -0.18),
    new THREE.Vector3(0.96, 0.74, -0.22),
  ]);
  const evapTube = new THREE.Mesh(
    track(new THREE.TubeGeometry(evapCurve, 20, 0.036, 10, false)),
    galvanizedMat,
  );
  group.add(evapTube);

  // =========================================================================
  // 5. DYNAMIC RISING AMBER GASOLINE (Inside flat underbody tank + backs up neck!)
  // =========================================================================
  const innerLiquidH = tankH - 0.1; // 0.38
  const liquidGeo = track(new THREE.BoxGeometry(tankW - 0.12, innerLiquidH, tankD - 0.14));
  const liquidMesh = new THREE.Mesh(liquidGeo, mats.fuelLiquidMat);
  liquidMesh.position.set(tankCenterX, tankBottomY + 0.055 + innerLiquidH * 0.25, tankCenterZ);
  liquidMesh.renderOrder = 3;
  group.add(liquidMesh);

  // Fuel backup slug inside the angled filler neck (rises cleanly to tip pinhole when tank hits full!)
  const neckFuelGeo = track(new THREE.TubeGeometry(fillerCurve, 20, 0.12, 12, false));
  const neckFuelMesh = new THREE.Mesh(neckFuelGeo, mats.fuelLiquidMat);
  neckFuelMesh.renderOrder = 3;
  neckFuelMesh.visible = false;
  group.add(neckFuelMesh);

  // Rising meniscus glow cap inside filler pocket when near overflow
  const backupBubble = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.13, 14, 12)),
    mats.fuelLiquidMat,
  );
  backupBubble.position.set(0.16, 0.96, 0.0);
  backupBubble.renderOrder = 4;
  backupBubble.visible = false;
  group.add(backupBubble);

  function setFuelLevel(level: number) {
    // 0.08..0.88 fills flat underbody tank; 0.88..1.18 backs up angled filler neck to pinhole!
    const tankFill = Math.max(0.08, Math.min(1.0, level / 0.88));
    liquidMesh.scale.y = tankFill;
    liquidMesh.position.y = tankBottomY + 0.055 + (innerLiquidH * tankFill) / 2;

    const neckFill = Math.max(0, Math.min(1, (level - 0.78) / 0.26));
    neckFuelMesh.visible = neckFill > 0.02;
    neckFuelMesh.scale.set(1, 0.4 + neckFill * 0.6, 1);
    backupBubble.visible = level > 0.9;
    backupBubble.scale.setScalar(0.6 + Math.min(0.6, (level - 0.9) * 2.2));
  }

  return {
    group,
    setFuelLevel,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
