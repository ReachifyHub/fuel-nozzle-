import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { ProceduralTextureSet } from './textures';

export interface StudioEnvironmentHandle {
  group: THREE.Group;
  keyLight: THREE.DirectionalLight;
  dispose: () => void;
}

export function buildStudioEnvironment(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): StudioEnvironmentHandle {
  // Golden-hour bright blue horizon atmosphere (fades asphalt smoothly into warm sky)
  const fogColor = new THREE.Color('#b6d3ec');
  scene.background = fogColor;
  scene.fog = new THREE.Fog('#b6d3ec', 22, 68);

  // RoomEnvironment PMREM for crisp chrome, brushed steel, brass, and clearcoat car paint reflections
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envTarget.texture;
  pmrem.dispose();

  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(d: T): T => {
    disposables.push(d);
    return d;
  };

  // --- Vibrant Sky Dome Sphere (gradient blue zenith → warm golden sunset horizon) ---
  const skyGeo = track(new THREE.SphereGeometry(62, 32, 20));
  const skyMat = track(
    new THREE.MeshBasicMaterial({
      map: textures.skyDomeMap,
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
    }),
  );
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  skyMesh.renderOrder = -10;
  group.add(skyMesh);

  // --- Warm Golden-Hour Daylight Rig ---
  const keyLight = new THREE.DirectionalLight('#fff0d2', 2.8);
  keyLight.position.set(7.5, 11.0, 8.5);
  keyLight.target.position.set(0.2, 1.4, 0);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 1.0;
    keyLight.shadow.camera.far = 28.0;
    keyLight.shadow.camera.left = -9.5;
    keyLight.shadow.camera.right = 9.5;
    keyLight.shadow.camera.top = 7.0;
    keyLight.shadow.camera.bottom = -5.0;
    keyLight.shadow.bias = -0.00045;
    keyLight.shadow.normalBias = 0.025;
    keyLight.shadow.radius = 3;
  }
  group.add(keyLight);
  group.add(keyLight.target);

  // Vivid sky-blue above / warm sunlit asphalt bounce below
  const hemiLight = new THREE.HemisphereLight('#8ec5fc', '#8d8072', 1.08);
  group.add(hemiLight);

  // Crisp cool rim backlight separating brushed steel & brass from background canopy
  const rimLight = new THREE.DirectionalLight('#cdeafe', 1.35);
  rimLight.position.set(-6.0, 6.2, -7.5);
  group.add(rimLight);

  // Gentle front fill so cutaway internals stay brightly legible
  const fillLight = new THREE.DirectionalLight('#fff5e6', 0.55);
  fillLight.position.set(-4.5, 2.2, 7.0);
  group.add(fillLight);

  // --- Expansive Gas Station Asphalt Forecourt (fades seamlessly into horizon fog) ---
  const floorGeo = track(new THREE.PlaneGeometry(110, 110));
  const floorMat = track(
    new THREE.MeshStandardMaterial({
      color: '#4c535f',
      map: textures.asphaltMap,
      bumpMap: textures.asphaltBump,
      bumpScale: 0.02,
      roughness: 0.86,
      metalness: 0.04,
    }),
  );
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = 0;
  floorMesh.receiveShadow = true;
  group.add(floorMesh);

  // Soft radial contact shadow planes under hero nozzle & car quarter panel
  const shadowGeo = track(new THREE.PlaneGeometry(11.4, 4.0));
  const shadowMat = track(
    new THREE.MeshBasicMaterial({
      map: textures.contactShadowMap,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  const nozzleShadow = new THREE.Mesh(shadowGeo, shadowMat);
  nozzleShadow.rotation.x = -Math.PI / 2;
  nozzleShadow.position.set(0.2, 0.015, 0.0);
  group.add(nozzleShadow);

  const tankShadowGeo = track(new THREE.PlaneGeometry(4.4, 3.6));
  const tankShadow = new THREE.Mesh(tankShadowGeo, shadowMat);
  tankShadow.rotation.x = -Math.PI / 2;
  tankShadow.position.set(4.94, 0.018, -0.95);
  group.add(tankShadow);

  // Crisp white painted parking bay stripes on asphalt
  const stripeMat = track(
    new THREE.MeshStandardMaterial({
      color: '#f1f5f9',
      roughness: 0.72,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
  );
  const yellowPaintMat = track(
    new THREE.MeshStandardMaterial({
      color: '#eab308',
      roughness: 0.56,
      metalness: 0.04,
    }),
  );
  const stripeGeo = track(new THREE.PlaneGeometry(11.0, 0.16));
  const frontLane = new THREE.Mesh(stripeGeo, stripeMat);
  frontLane.rotation.x = -Math.PI / 2;
  frontLane.position.set(0.4, 0.012, 2.35);
  frontLane.receiveShadow = true;
  const backLane = new THREE.Mesh(stripeGeo, stripeMat);
  backLane.rotation.x = -Math.PI / 2;
  backLane.position.set(0.4, 0.012, -2.55);
  backLane.receiveShadow = true;
  group.add(frontLane, backLane);

  // --- Raised Concrete Pump Island Curb beneath the Gas Pump (left side) ---
  const islandMat = track(
    new THREE.MeshStandardMaterial({
      color: '#d4cfc7',
      map: textures.concreteMap,
      bumpMap: textures.concreteBump,
      bumpScale: 0.014,
      roughness: 0.85,
      metalness: 0.02,
    }),
  );
  const islandGeo = track(new THREE.BoxGeometry(2.6, 0.18, 3.2));
  const islandMesh = new THREE.Mesh(islandGeo, islandMat);
  islandMesh.position.set(-4.35, 0.09, 0.0);
  islandMesh.receiveShadow = true;
  islandMesh.castShadow = true;
  group.add(islandMesh);

  // Bold safety-yellow curb bumper rails flanking the concrete island
  const curbRailGeo = track(new THREE.BoxGeometry(2.66, 0.09, 0.12));
  const railFront = new THREE.Mesh(curbRailGeo, yellowPaintMat);
  railFront.position.set(-4.35, 0.055, 1.56);
  const railBack = new THREE.Mesh(curbRailGeo, yellowPaintMat);
  railBack.position.set(-4.35, 0.055, -1.56);
  group.add(railFront, railBack);

  // Safety yellow tubular steel crash bollard behind the pump
  const bollardGeo = track(new THREE.CylinderGeometry(0.11, 0.11, 1.15, 16));
  const bollardCapGeo = track(new THREE.SphereGeometry(0.11, 16, 12));
  for (const bx of [-5.25, -3.45]) {
    const bollard = new THREE.Mesh(bollardGeo, yellowPaintMat);
    bollard.position.set(bx, 0.72, -1.22);
    bollard.castShadow = true;
    const cap = new THREE.Mesh(bollardCapGeo, yellowPaintMat);
    cap.position.set(bx, 1.295, -1.22);
    group.add(bollard, cap);
  }

  // --- Colorful Gas Station Overhead Canopy & Columns (background depth!) ---
  const canopyGroup = new THREE.Group();
  canopyGroup.position.set(-0.5, 0, -6.2);
  group.add(canopyGroup);

  const canopyColumnMat = track(
    new THREE.MeshStandardMaterial({
      color: '#f1f5f9',
      roughness: 0.42,
      metalness: 0.25,
    }),
  );
  const canopyRoofMat = track(
    new THREE.MeshStandardMaterial({
      color: '#0f4c9c', // rich cobalt blue fascia
      roughness: 0.38,
      metalness: 0.18,
    }),
  );
  const canopyStripeRedMat = track(
    new THREE.MeshStandardMaterial({
      color: '#dc2626',
      roughness: 0.36,
      metalness: 0.12,
    }),
  );
  const canopyTrimYellowMat = track(
    new THREE.MeshStandardMaterial({
      color: '#f59e0b',
      roughness: 0.35,
      metalness: 0.1,
    }),
  );
  const canopyGlowMat = track(
    new THREE.MeshBasicMaterial({
      color: '#fff9e6',
    }),
  );

  // Two steel support columns grounded cleanly beneath the canopy deck
  const colGeo = track(new THREE.CylinderGeometry(0.28, 0.3, 5.6, 20));
  const colBaseGeo = track(new THREE.CylinderGeometry(0.36, 0.38, 0.9, 20));
  for (const cx of [-6.0, 5.8]) {
    const col = new THREE.Mesh(colGeo, canopyColumnMat);
    col.position.set(cx, 2.8, 1.4);
    col.castShadow = true;
    canopyGroup.add(col);
    const colBase = new THREE.Mesh(colBaseGeo, yellowPaintMat);
    colBase.position.set(cx, 0.45, 1.4);
    canopyGroup.add(colBase);
  }

  // Wide canopy deck overhead
  const deckGeo = track(new THREE.BoxGeometry(17.5, 0.55, 5.2));
  const deck = new THREE.Mesh(deckGeo, canopyRoofMat);
  deck.position.set(0, 5.65, 1.4);
  deck.receiveShadow = true;
  canopyGroup.add(deck);

  // Bold red & amber fascia accent bands facing camera
  const fasciaRed = new THREE.Mesh(track(new THREE.BoxGeometry(17.6, 0.24, 5.26)), canopyStripeRedMat);
  fasciaRed.position.set(0, 5.42, 1.4);
  const fasciaGold = new THREE.Mesh(track(new THREE.BoxGeometry(17.6, 0.09, 5.28)), canopyTrimYellowMat);
  fasciaGold.position.set(0, 5.26, 1.4);
  canopyGroup.add(fasciaRed, fasciaGold);

  // Recessed warm canopy ceiling light panels
  const lightPanelGeo = track(new THREE.PlaneGeometry(1.1, 0.55));
  for (let lx = -5.5; lx <= 5.5; lx += 2.75) {
    const panel = new THREE.Mesh(lightPanelGeo, canopyGlowMat);
    panel.rotation.x = Math.PI / 2;
    panel.position.set(lx, 5.36, 1.4);
    canopyGroup.add(panel);
  }

  // --- Background Convenience Store Facade & Warm Landscaped Curb ---
  const storeGroup = new THREE.Group();
  storeGroup.position.set(-1.0, 0, -14.8);
  group.add(storeGroup);

  const wallMat = track(
    new THREE.MeshStandardMaterial({
      color: '#e8e0d5',
      roughness: 0.82,
      metalness: 0.02,
    }),
  );
  const storeBody = new THREE.Mesh(track(new THREE.BoxGeometry(18.0, 4.4, 5.0)), wallMat);
  storeBody.position.y = 2.2;
  storeGroup.add(storeBody);

  const awning = new THREE.Mesh(track(new THREE.BoxGeometry(18.2, 0.42, 1.2)), canopyStripeRedMat);
  awning.position.set(0, 3.6, 2.8);
  storeGroup.add(awning);

  const windowMat = track(
    new THREE.MeshStandardMaterial({
      color: '#2c5d87',
      roughness: 0.14,
      metalness: 0.72,
    }),
  );
  for (const wx of [-5.2, -1.7, 1.8, 5.3]) {
    const win = new THREE.Mesh(track(new THREE.PlaneGeometry(2.6, 2.0)), windowMat);
    win.position.set(wx, 1.6, 2.52);
    storeGroup.add(win);
  }

  // Warm suburban grassy berm & stylized sunlit green trees behind station
  const grassMat = track(
    new THREE.MeshStandardMaterial({
      color: '#4e8a47',
      roughness: 0.9,
      metalness: 0.0,
    }),
  );
  const bermGeo = track(new THREE.BoxGeometry(58, 0.36, 8));
  const bermLeft = new THREE.Mesh(bermGeo, grassMat);
  bermLeft.position.set(-18, 0.18, -16.5);
  const bermRight = new THREE.Mesh(bermGeo, grassMat);
  bermRight.position.set(20, 0.18, -16.5);
  group.add(bermLeft, bermRight);

  const trunkMat = track(
    new THREE.MeshStandardMaterial({
      color: '#6b4c35',
      roughness: 0.9,
    }),
  );
  const leafPalette = ['#3f7d3a', '#4d9444', '#63a84a', '#356b32'];
  const trunkGeo = track(new THREE.CylinderGeometry(0.18, 0.28, 2.2, 8));
  const crownGeo = track(new THREE.DodecahedronGeometry(1.55, 1));
  const treeCoords: Array<[number, number, number]> = [
    [-14.5, -13.5, 1.15],
    [-11.8, -11.5, 0.95],
    [10.8, -12.0, 1.1],
    [14.2, -14.2, 1.25],
    [16.8, -10.8, 0.92],
  ];
  treeCoords.forEach(([tx, tz, sc], idx) => {
    const tGroup = new THREE.Group();
    tGroup.position.set(tx, 0, tz);
    tGroup.scale.setScalar(sc);
    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = 1.1;
    const leafMat = track(
      new THREE.MeshStandardMaterial({
        color: leafPalette[idx % leafPalette.length],
        roughness: 0.85,
      }),
    );
    const crown = new THREE.Mesh(crownGeo, leafMat);
    crown.position.y = 2.9;
    crown.scale.set(1.05, 0.95, 1.0);
    tGroup.add(trunk, crown);
    group.add(tGroup);
  });

  // Distant colorful roadside gas price totem sign on the far right horizon
  const signPostMat = track(
    new THREE.MeshStandardMaterial({ color: '#1e3a5f', roughness: 0.45, metalness: 0.4 }),
  );
  const signPole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.26, 7.6, 14)), signPostMat);
  signPole.position.set(9.6, 3.8, -10.5);
  const signBoard = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 3.2, 0.45)), canopyRoofMat);
  signBoard.position.set(9.6, 6.2, -10.5);
  const signAccent = new THREE.Mesh(track(new THREE.BoxGeometry(2.66, 0.65, 0.48)), canopyStripeRedMat);
  signAccent.position.set(9.6, 7.45, -10.5);
  group.add(signPole, signBoard, signAccent);

  scene.add(group);

  return {
    group,
    keyLight,
    dispose: () => {
      scene.remove(group);
      envTarget.dispose();
      disposables.forEach((d) => d.dispose());
    },
  };
}
