import * as THREE from 'three';

export interface DisposableRegistry {
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
}

function trackGeo<T extends THREE.BufferGeometry>(reg: DisposableRegistry, g: T): T {
  reg.geometries.push(g);
  return g;
}

function trackMat<T extends THREE.Material>(reg: DisposableRegistry, m: T): T {
  reg.materials.push(m);
  return m;
}

function trackTex<T extends THREE.Texture>(reg: DisposableRegistry, t: T): T {
  reg.textures.push(t);
  return t;
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('2D canvas context unavailable');
  }
  return [canvas, ctx];
}

export function createShippingLabelTexture(
  reg: DisposableRegistry,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#FAF8F3';
  ctx.fillRect(0, 0, 512, 512);

  // Outer double border
  ctx.strokeStyle = '#121212';
  ctx.lineWidth = 8;
  ctx.strokeRect(18, 18, 476, 476);

  // Wine-red header strip
  ctx.fillStyle = '#8B0000';
  ctx.fillRect(26, 26, 460, 72);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 34px monospace';
  ctx.fillText('DF16V2 · COLD-CHAIN', 44, 73);

  // Subhead
  ctx.fillStyle = '#121212';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('WAREHOUSE -> DOORSTEP', 44, 146);
  ctx.font = 'bold 22px monospace';
  ctx.fillStyle = '#4A4A4A';
  ctx.fillText('HUB: KWUN TONG / HK', 44, 184);
  ctx.fillText('TEMP: 2°C - 4°C LIVE', 44, 218);

  // Divider
  ctx.fillStyle = '#121212';
  ctx.fillRect(44, 240, 424, 4);

  // Barcode stripes
  let x = 48;
  for (let i = 0; i < 38; i++) {
    const w = (i % 3 === 0 ? 10 : i % 2 === 0 ? 6 : 4);
    if (x + w < 464) {
      ctx.fillRect(x, 268, w, 108);
    }
    x += w + (i % 4 === 0 ? 7 : 4);
  }

  ctx.fillStyle = '#121212';
  ctx.font = 'bold 22px monospace';
  ctx.fillText('MAGASITE.PAGES.DEV/DF16', 44, 422);
  ctx.fillStyle = '#8B0000';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('ZERO SEED OIL · REAL FOOD', 44, 458);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return trackTex(reg, tex);
}

export function createConveyorTexture(
  reg: DisposableRegistry,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = '#26292E';
  ctx.fillRect(0, 0, 512, 256);

  // Subtle ribbed rubber lines and directional chevrons
  ctx.strokeStyle = '#3B4048';
  ctx.lineWidth = 10;
  for (let i = -256; i < 768; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 64, 128);
    ctx.lineTo(i, 256);
    ctx.stroke();
  }

  // Amber safety edge lines
  ctx.fillStyle = '#D97706';
  ctx.fillRect(0, 0, 512, 12);
  ctx.fillRect(0, 244, 512, 12);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return trackTex(reg, tex);
}

export function createRoadTexture(
  reg: DisposableRegistry,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 256);
  ctx.fillStyle = '#34383E';
  ctx.fillRect(0, 0, 1024, 256);

  // Subtle asphalt grain
  for (let i = 0; i < 3200; i++) {
    const px = (i * 73) % 1024;
    const py = (i * 137) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(px, py, 2, 2);
  }

  // Curb edge stripes
  ctx.fillStyle = '#E5E0D5';
  ctx.fillRect(0, 14, 1024, 8);
  ctx.fillRect(0, 234, 1024, 8);

  // Center dashed lane
  ctx.fillStyle = '#F59E0B';
  for (let x = 0; x < 1024; x += 96) {
    ctx.fillRect(x + 12, 124, 52, 8);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(6, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return trackTex(reg, tex);
}

export function createBottleLabelTexture(
  reg: DisposableRegistry,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = '#FAF8F3';
  ctx.fillRect(0, 0, 512, 256);

  ctx.fillStyle = '#8B0000';
  ctx.fillRect(0, 0, 512, 48);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('DAILY FLOW · DAY 16', 24, 34);

  ctx.fillStyle = '#121212';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('PURE FERMENT', 24, 104);
  ctx.font = 'bold 22px monospace';
  ctx.fillStyle = '#047857';
  ctx.fillText('UNSWEETENED · LIVE CULTURE', 24, 146);
  ctx.fillStyle = '#4A4A4A';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('DOORSTEP -> MIND-SET CLARITY', 24, 198);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return trackTex(reg, tex);
}

export function createWelcomeMatTexture(
  reg: DisposableRegistry,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = '#9E7B56';
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = '#3B2818';
  ctx.lineWidth = 14;
  ctx.strokeRect(18, 18, 476, 220);

  ctx.fillStyle = '#2B1D12';
  ctx.font = 'bold 46px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MIND-SET ON DOOR', 256, 138);
  ctx.font = 'bold 20px monospace';
  ctx.fillStyle = '#8B0000';
  ctx.fillText('DAILY FLOW · DF16V2', 256, 184);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return trackTex(reg, tex);
}

export function createContactShadowTexture(reg: DisposableRegistry): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 124);
  grad.addColorStop(0, 'rgba(18, 18, 18, 0.48)');
  grad.addColorStop(0.55, 'rgba(18, 18, 18, 0.16)');
  grad.addColorStop(1, 'rgba(18, 18, 18, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return trackTex(reg, tex);
}

export interface WarehouseRig {
  group: THREE.Group;
  conveyorTex: THREE.CanvasTexture;
  scannerBeam: THREE.Mesh;
  gantryCarriage: THREE.Group;
  gantryLiftArm: THREE.Group;
}

export function buildWarehouseBay(
  reg: DisposableRegistry,
  maxAnisotropy: number
): WarehouseRig {
  const group = new THREE.Group();
  group.position.set(-12.5, 0, 0);

  const concreteMat = trackMat(
    reg,
    new THREE.MeshStandardMaterial({ color: 0xd6d1c7, roughness: 0.9, metalness: 0.05 })
  );
  const steelDarkMat = trackMat(
    reg,
    new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.42, metalness: 0.82 })
  );
  const rackOrangeMat = trackMat(
    reg,
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.48, metalness: 0.35 })
  );
  const crateMat = trackMat(
    reg,
    new THREE.MeshStandardMaterial({ color: 0xc29b6c, roughness: 0.86, metalness: 0.0 })
  );
  const palletMat = trackMat(
    reg,
    new THREE.MeshStandardMaterial({ color: 0x8f6b47, roughness: 0.9, metalness: 0.0 })
  );

  // 1. Concrete Warehouse Pad (flush on terrain at +0.025 Y to avoid Z-fighting)
  const pad = new THREE.Mesh(trackGeo(reg, new THREE.BoxGeometry(9.6, 0.05, 6.4)), concreteMat);
  pad.position.set(0.5, 0.025, 0);
  pad.receiveShadow = true;
  group.add(pad);

  // 2. Industrial Shelving Rack Frame (rear background anchor, Z = -2.2)
  const rackGroup = new THREE.Group();
  rackGroup.position.set(-1.4, 0.05, -2.1);
  const postGeo = trackGeo(reg, new THREE.BoxGeometry(0.14, 3.6, 0.14));
  const beamGeo = trackGeo(reg, new THREE.BoxGeometry(4.4, 0.1, 0.1));
  [-2.1, 0, 2.1].forEach((px) => {
    [-0.55, 0.55].forEach((pz) => {
      const post = new THREE.Mesh(postGeo, steelDarkMat);
      post.position.set(px, 1.8, pz);
      post.castShadow = true;
      rackGroup.add(post);
    });
  });

  [1.05, 2.25, 3.35].forEach((by, shelfIdx) => {
    [-0.55, 0.55].forEach((pz) => {
      const beam = new THREE.Mesh(beamGeo, rackOrangeMat);
      beam.position.set(0, by, pz);
      rackGroup.add(beam);
    });
    // Stocked crates & pallets on shelves
    for (let c = -1; c <= 1; c++) {
      const pallet = new THREE.Mesh(
        trackGeo(reg, new THREE.BoxGeometry(1.15, 0.09, 1.05)),
        palletMat
      );
      pallet.position.set(c * 1.35, by + 0.09, 0);
      rackGroup.add(pallet);

      const h = 0.65 + ((shelfIdx + c + 2) % 2) * 0.22;
      const crate = new THREE.Mesh(
        trackGeo(reg, new THREE.BoxGeometry(0.95, h, 0.88)),
        crateMat
      );
      crate.position.set(c * 1.35, by + 0.14 + h / 2, 0);
      crate.castShadow = true;
      rackGroup.add(crate);
    }
  });
  group.add(rackGroup);

  // 3. Motorized Conveyor Belt Track (X local: -2.6 to +4.2)
  const conveyorTex = createConveyorTexture(reg, maxAnisotropy);
  const beltMat = trackMat(
    reg,
    new THREE.MeshStandardMaterial({ map: conveyorTex, roughness: 0.78, metalness: 0.08 })
  );
  const beltFrame = new THREE.Mesh(
    trackGeo(reg, new THREE.BoxGeometry(7.2, 0.18, 1.16)),
    steelDarkMat
  );
  beltFrame.position.set(0.9, 0.56, 0);
  beltFrame.castShadow = true;
  beltFrame.receiveShadow = true;
  group.add(beltFrame);

  const beltSurface = new THREE.Mesh(
    trackGeo(reg, new THREE.BoxGeometry(7.1, 0.04, 0.96)),
    beltMat
  );
  beltSurface.position.set(0.9, 0.67, 0);
  beltSurface.receiveShadow = true;
  group.add(beltSurface);

  // Support legs
  const legGeo = trackGeo(reg, new THREE.CylinderGeometry(0.06, 0.06, 0.52, 10));
  [-2.2, 0.0, 2.2, 4.1].forEach((lx) => {
    [-0.46, 0.46].forEach((lz) => {
      const leg = new THREE.Mesh(legGeo, steelDarkMat);
      leg.position.set(lx, 0.28, lz);
      group.add(leg);
    });
  });

  // 4. Optical Cold-Chain Scanner Arch (at local X = -0.6)
  const archGroup = new THREE.Group();
  archGroup.position.set(-0.6, 0.05, 0);
  const archPillarGeo = trackGeo(reg, new THREE.BoxGeometry(0.18, 2.05, 0.22));
  [-0.78, 0.78].forEach((az) => {
    const pillar = new THREE.Mesh(archPillarGeo, steelDarkMat);
    pillar.position.set(0, 1.025, az);
    pillar.castShadow = true;
    archGroup.add(pillar);
  });
  const archHeader = new THREE.Mesh(
    trackGeo(reg, new THREE.BoxGeometry(0.28, 0.22, 1.78)),
    steelDarkMat
  );
  archHeader.position.set(0, 2.08, 0);
  archGroup.add(archHeader);

  const scannerIndicator = new THREE.Mesh(
    trackGeo(reg, new THREE.BoxGeometry(0.3, 0.08, 0.92)),
    trackMat(
      reg,
      new THREE.MeshStandardMaterial({
        color: 0x8b0000,
        emissive: 0x8b0000,
        emissiveIntensity: 0.7,
        roughness: 0.25,
      })
    )
  );
  scannerIndicator.position.set(0, 2.22, 0);
  archGroup.add(scannerIndicator);

  const scannerBeam = new THREE.Mesh(
    trackGeo(reg, new THREE.PlaneGeometry(1.18, 1.25)),
    trackMat(
      reg,
      new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    )
  );
  scannerBeam.rotation.y = Math.PI / 2;
  scannerBeam.position.set(0, 1.32, 0);
  archGroup.add(scannerBeam);
  group.add(archGroup);

  // 5. Overhead Robotic Gantry Rail + Articulated Carriage
  const gantryBeam = new THREE.Mesh(
    trackGeo(reg, new THREE.BoxGeometry(5.6, 0.14, 0.24)),
    steelDarkMat
  );
  gantryBeam.position.set(1.2, 3.15, 0);
  group.add(gantryBeam);

  [-1.5, 3.9].forEach((gx) => {
    const gPost = new THREE.Mesh(
      trackGeo(reg, new THREE.CylinderGeometry(0.08, 0.1, 3.15, 12)),
      steelDarkMat
    );
    gPost.position.set(gx, 1.575, -0.95);
    group.add(gPost);
    const armCross = new THREE.Mesh(
      trackGeo(reg, new THREE.BoxGeometry(0.12, 0.12, 1.05)),
      steelDarkMat
    );
    armCross.position.set(gx, 3.15, -0.45);
    group.add(armCross);
  });

  const gantryCarriage = new THREE.Group();
  gantryCarriage.position.set(-1.6, 3.06, 0);
  const carriageBox = new THREE.Mesh(
    trackGeo(reg, new THREE.BoxGeometry(0.42, 0.2, 0.36)),
    rackOrangeMat
  );
  gantryCarriage.add(carriageBox);

  const gantryLiftArm = new THREE.Group();
  const piston = new THREE.Mesh(
    trackGeo(reg, new THREE.CylinderGeometry(0.045, 0.045, 1.4, 10)),
    trackMat(reg, new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 }))
  );
  piston.position.y = -0.7;
  gantryLiftArm.add(piston);
  const suctionBar = new THREE.Mesh(
    trackGeo(reg, new THREE.BoxGeometry(0.48, 0.06, 0.42)),
    steelDarkMat
  );
  suctionBar.position.y = -1.42;
  gantryLiftArm.add(suctionBar);
  gantryCarriage.add(gantryLiftArm);
  group.add(gantryCarriage);

  return {
    group,
    conveyorTex,
    scannerBeam,
    gantryCarriage,
    gantryLiftArm,
  };
}

export interface ParcelRig {
  group: THREE.Group;
  flapFront: THREE.Group;
  flapBack: THREE.Group;
  flapLeft: THREE.Group;
  flapRight: THREE.Group;
  coreBottle: THREE.Group;
  sealBand: THREE.Mesh;
}

export function buildHeroParcel(
  reg: DisposableRegistry,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): ParcelRig {
  const group = new THREE.Group();

  const kraftMat = trackMat(
    reg,
    new THREE.MeshStandardMaterial({ color: 0xc9a273, roughness: 0.85, metalness: 0.0 })
  );
  const kraftInnerMat = trackMat(
    reg,
    new THREE.MeshStandardMaterial({ color: 0xb0895c, roughness: 0.9, metalness: 0.0 })
  );
  const cornerGuardMat = trackMat(
    reg,
    new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.45, metalness: 0.25 })
  );
  const tapeMat = trackMat(
    reg,
    new THREE.MeshStandardMaterial({ color: 0x8b0000, roughness: 0.35, metalness: 0.1 })
  );

  // Hollow box shell (bottom + 4 walls, bottom-center pivot at y = 0)
  const w = 0.72;
  const h = 0.56;
  const d = 0.62;
  const t = 0.032;

  const bottom = new THREE.Mesh(trackGeo(reg, new THREE.BoxGeometry(w, t, d)), kraftInnerMat);
  bottom.position.y = t / 2;
  bottom.castShadow = true;
  bottom.receiveShadow = true;
  group.add(bottom);

  const wallFBGeo = trackGeo(reg, new THREE.BoxGeometry(w, h, t));
  const frontWall = new THREE.Mesh(wallFBGeo, kraftMat);
  frontWall.position.set(0, h / 2, d / 2 - t / 2);
  frontWall.castShadow = true;
  group.add(frontWall);

  const backWall = new THREE.Mesh(wallFBGeo, kraftMat);
  backWall.position.set(0, h / 2, -d / 2 + t / 2);
  backWall.castShadow = true;
  group.add(backWall);

  const wallLRGeo = trackGeo(reg, new THREE.BoxGeometry(t, h, d - t * 2));
  const leftWall = new THREE.Mesh(wallLRGeo, kraftMat);
  leftWall.position.set(-w / 2 + t / 2, h / 2, 0);
  leftWall.castShadow = true;
  group.add(leftWall);

  const rightWall = new THREE.Mesh(wallLRGeo, kraftMat);
  rightWall.position.set(w / 2 - t / 2, h / 2, 0);
  rightWall.castShadow = true;
  group.add(rightWall);

  // Corner protectors (bottom-aligned)
  const bumperGeo = trackGeo(reg, new THREE.BoxGeometry(0.08, 0.14, 0.08));
  [-1, 1].forEach((sx) => {
    [-1, 1].forEach((sz) => {
      const bumper = new THREE.Mesh(bumperGeo, cornerGuardMat);
      bumper.position.set(sx * (w / 2 - 0.025), 0.07, sz * (d / 2 - 0.025));
      group.add(bumper);
    });
  });

  // Shipping label decal on front face (+Z)
  const labelTex = createShippingLabelTexture(reg, maxAnisotropy);
  const labelMat = trackMat(
    reg,
    new THREE.MeshStandardMaterial({
      map: labelTex,
      roughness: 0.45,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const labelPlane = new THREE.Mesh(trackGeo(reg, new THREE.PlaneGeometry(0.42, 0.36)), labelMat);
  labelPlane.position.set(0, h * 0.52, d / 2 + 0.004);
  group.add(labelPlane);

  // Hinged top flaps (4 pivots along top edges)
  const flapFront = new THREE.Group();
  flapFront.position.set(0, h, d / 2 - t / 2);
  const flapFBGeo = trackGeo(reg, new THREE.BoxGeometry(w - 0.02, 0.024, d / 2 - 0.01));
  const flapFrontMesh = new THREE.Mesh(flapFBGeo, kraftMat);
  flapFrontMesh.position.set(0, 0.012, -d / 4 + 0.01);
  flapFront.add(flapFrontMesh);
  group.add(flapFront);

  const flapBack = new THREE.Group();
  flapBack.position.set(0, h, -d / 2 + t / 2);
  const flapBackMesh = new THREE.Mesh(flapFBGeo, kraftMat);
  flapBackMesh.position.set(0, 0.012, d / 4 - 0.01);
  flapBack.add(flapBackMesh);
  group.add(flapBack);

  const flapLeft = new THREE.Group();
  flapLeft.position.set(-w / 2 + t / 2, h, 0);
  const flapLRGeo = trackGeo(reg, new THREE.BoxGeometry(w / 2 - 0.02, 0.022, d - 0.05));
  const flapLeftMesh = new THREE.Mesh(flapLRGeo, kraftInnerMat);
  flapLeftMesh.position.set(w / 4 - 0.01, 0.004, 0);
  flapLeft.add(flapLeftMesh);
  group.add(flapLeft);

  const flapRight = new THREE.Group();
  flapRight.position.set(w / 2 - t / 2, h, 0);
  const flapRightMesh = new THREE.Mesh(flapLRGeo, kraftInnerMat);
  flapRightMesh.position.set(-w / 4 + 0.01, 0.004, 0);
  flapRight.add(flapRightMesh);
  group.add(flapRight);

  // Wine-red cold-chain seal band across top flaps
  const sealBand = new THREE.Mesh(
    trackGeo(reg, new THREE.BoxGeometry(w + 0.02, 0.028, 0.09)),
    tapeMat
  );
  sealBand.position.set(0, h + 0.026, 0);
  group.add(sealBand);

  // Inner Real-Food Glass Bottle Core (LatheGeometry silhouette + label + brushed cap)
  const coreBottle = new THREE.Group();
  coreBottle.position.set(0, 0.05, 0);

  const lathePts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.11, 0.0),
    new THREE.Vector2(0.115, 0.04),
    new THREE.Vector2(0.115, 0.25),
    new THREE.Vector2(0.055, 0.34),
    new THREE.Vector2(0.048, 0.42),
    new THREE.Vector2(0.0, 0.42),
  ];
  const bottleGeo = trackGeo(reg, new THREE.LatheGeometry(lathePts, 28));
  const glassMat = trackMat(
    reg,
    new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.08,
      metalness: 0.0,
      transmission: isSoftwareGl ? 0 : 0.88,
      transparent: true,
      opacity: isSoftwareGl ? 0.42 : 1.0,
      ior: 1.52,
      thickness: 0.35,
      clearcoat: 1.0,
      depthWrite: false,
    })
  );
  const bottleShell = new THREE.Mesh(bottleGeo, glassMat);
  bottleShell.renderOrder = 3;
  coreBottle.add(bottleShell);

  // Fermented real-food core liquid inside glass
  const liquidMat = trackMat(
    reg,
    new THREE.MeshStandardMaterial({
      color: 0x3b1d5e,
      emissive: 0x24103a,
      emissiveIntensity: 0.35,
      roughness: 0.22,
      metalness: 0.05,
    })
  );
  const liquidCore = new THREE.Mesh(
    trackGeo(reg, new THREE.CylinderGeometry(0.096, 0.096, 0.23, 24)),
    liquidMat
  );
  liquidCore.position.y = 0.14;
  coreBottle.add(liquidCore);

  // Wrap-around bottle label
  const bottleLabelTex = createBottleLabelTexture(reg, maxAnisotropy);
  const bottleLabel = new THREE.Mesh(
    trackGeo(reg, new THREE.CylinderGeometry(0.118, 0.118, 0.15, 24, 1, true)),
    trackMat(
      reg,
      new THREE.MeshStandardMaterial({
        map: bottleLabelTex,
        roughness: 0.5,
        metalness: 0.0,
      })
    )
  );
  bottleLabel.position.y = 0.15;
  coreBottle.add(bottleLabel);

  // Brushed aluminum cap
  const cap = new THREE.Mesh(
    trackGeo(reg, new THREE.CylinderGeometry(0.055, 0.055, 0.05, 20)),
    trackMat(
      reg,
      new THREE.MeshPhysicalMaterial({
        color: 0xd97706,
        metalness: 0.92,
        roughness: 0.18,
        anisotropy: 0.8,
      })
    )
  );
  cap.position.y = 0.43;
  coreBottle.add(cap);

  group.add(coreBottle);

  return {
    group,
    flapFront,
    flapBack,
    flapLeft,
    flapRight,
    coreBottle,
    sealBand,
  };
}

export interface VanRig {
  group: THREE.Group;
  wheels: THREE.Group[];
  rearDoorLeft: THREE.Group;
  rearDoorRight: THREE.Group;
  gpsBeacon: THREE.Mesh;
}

export function buildDeliveryVan(reg: DisposableRegistry): VanRig {
  const group = new THREE.Group();

  const bodyWhiteMat = trackMat(
    reg,
    new THREE.MeshPhysicalMaterial({
      color: 0xf7f5f0,
      roughness: 0.26,
      metalness: 0.12,
      clearcoat: 0.7,
      clearcoatRoughness: 0.18,
    })
  );
  const trimDarkMat = trackMat(
    reg,
    new THREE.MeshStandardMaterial({ color: 0x181a1f, roughness: 0.72, metalness: 0.15 })
  );
  const wineAccentMat = trackMat(
    reg,
    new THREE.MeshStandardMaterial({ color: 0x8b0000, roughness: 0.35, metalness: 0.2 })
  );
  const windshieldMat = trackMat(
    reg,
    new THREE.MeshPhysicalMaterial({
      color: 0x1e293b,
      roughness: 0.08,
      metalness: 0.15,
      clearcoat: 1.0,
    })
  );
  const rimMat = trackMat(
    reg,
    new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.22, metalness: 0.88 })
  );

  // 1. Extruded Aerodynamic Cab Silhouette (+X forward)
  const cabShape = new THREE.Shape();
  cabShape.moveTo(0.25, 0.32);
  cabShape.lineTo(1.65, 0.32);
  cabShape.lineTo(1.74, 0.65);
  cabShape.lineTo(1.52, 1.15);
  cabShape.lineTo(0.95, 1.72);
  cabShape.lineTo(0.25, 1.78);
  cabShape.closePath();

  const cabGeo = trackGeo(
    reg,
    new THREE.ExtrudeGeometry(cabShape, {
      depth: 1.46,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 3,
    })
  );
  cabGeo.translate(0, 0, -0.73);
  const cabMesh = new THREE.Mesh(cabGeo, bodyWhiteMat);
  cabMesh.castShadow = true;
  cabMesh.receiveShadow = true;
  group.add(cabMesh);

  // 2. Insulated Cargo Box (rear X: -1.75 to +0.25, open rear doorway)
  const cargoWallLRGeo = trackGeo(reg, new THREE.BoxGeometry(2.05, 1.62, 0.08));
  [-0.78, 0.78].forEach((cz) => {
    const side = new THREE.Mesh(cargoWallLRGeo, bodyWhiteMat);
    side.position.set(-0.76, 1.16, cz);
    side.castShadow = true;
    side.receiveShadow = true;
    group.add(side);

    // Wine-red racing/brand stripe along cargo flanks
    const stripe = new THREE.Mesh(
      trackGeo(reg, new THREE.BoxGeometry(1.9, 0.16, 0.02)),
      wineAccentMat
    );
    stripe.position.set(-0.76, 1.12, cz + (cz > 0 ? 0.045 : -0.045));
    group.add(stripe);
  });

  const cargoFloor = new THREE.Mesh(
    trackGeo(reg, new THREE.BoxGeometry(2.05, 0.1, 1.62)),
    trimDarkMat
  );
  cargoFloor.position.set(-0.76, 0.36, 0);
  cargoFloor.receiveShadow = true;
  group.add(cargoFloor);

  const cargoRoof = new THREE.Mesh(
    trackGeo(reg, new THREE.BoxGeometry(2.08, 0.09, 1.64)),
    bodyWhiteMat
  );
  cargoRoof.position.set(-0.76, 1.98, 0);
  cargoRoof.castShadow = true;
  group.add(cargoRoof);

  const cargoFrontWall = new THREE.Mesh(
    trackGeo(reg, new THREE.BoxGeometry(0.08, 1.62, 1.56)),
    trimDarkMat
  );
  cargoFrontWall.position.set(0.22, 1.16, 0);
  group.add(cargoFrontWall);

  // 3. Hinged Rear Cargo Doors (at X = -1.78)
  const rearDoorLeft = new THREE.Group();
  rearDoorLeft.position.set(-1.78, 1.16, -0.76);
  const doorGeo = trackGeo(reg, new THREE.BoxGeometry(0.06, 1.52, 0.74));
  const doorLMesh = new THREE.Mesh(doorGeo, bodyWhiteMat);
  doorLMesh.position.set(0, 0, 0.38);
  rearDoorLeft.add(doorLMesh);
  group.add(rearDoorLeft);

  const rearDoorRight = new THREE.Group();
  rearDoorRight.position.set(-1.78, 1.16, 0.76);
  const doorRMesh = new THREE.Mesh(doorGeo, bodyWhiteMat);
  doorRMesh.position.set(0, 0, -0.38);
  rearDoorRight.add(doorRMesh);
  group.add(rearDoorRight);

  // 4. Windshield, Bumper, Headlights, GPS Beacon
  const windshield = new THREE.Mesh(
    trackGeo(reg, new THREE.BoxGeometry(0.12, 0.62, 1.32)),
    windshieldMat
  );
  windshield.position.set(1.24, 1.42, 0);
  windshield.rotation.z = 0.68;
  group.add(windshield);

  const bumper = new THREE.Mesh(
    trackGeo(reg, new THREE.BoxGeometry(0.24, 0.22, 1.56)),
    trimDarkMat
  );
  bumper.position.set(1.74, 0.38, 0);
  group.add(bumper);

  const headlightMat = trackMat(
    reg,
    new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.2,
      roughness: 0.2,
    })
  );
  [-0.54, 0.54].forEach((hz) => {
    const hl = new THREE.Mesh(trackGeo(reg, new THREE.BoxGeometry(0.08, 0.14, 0.22)), headlightMat);
    hl.position.set(1.75, 0.64, hz);
    group.add(hl);
  });

  const gpsBeacon = new THREE.Mesh(
    trackGeo(reg, new THREE.CylinderGeometry(0.14, 0.18, 0.12, 16)),
    trackMat(
      reg,
      new THREE.MeshStandardMaterial({
        color: 0xd97706,
        emissive: 0xd97706,
        emissiveIntensity: 0.6,
        roughness: 0.25,
      })
    )
  );
  gpsBeacon.position.set(-0.2, 2.08, 0);
  group.add(gpsBeacon);

  // 5. Four Multi-Part Wheels (Tire + Alloy Rim) grounded at Y = 0
  const wheels: THREE.Group[] = [];
  const tireGeo = trackGeo(reg, new THREE.CylinderGeometry(0.34, 0.34, 0.24, 24));
  tireGeo.rotateX(Math.PI / 2);
  const rimGeo = trackGeo(reg, new THREE.CylinderGeometry(0.2, 0.2, 0.25, 16));
  rimGeo.rotateX(Math.PI / 2);

  const wheelPositions: Array<[number, number]> = [
    [-1.12, -0.78],
    [-1.12, 0.78],
    [1.18, -0.78],
    [1.18, 0.78],
  ];
  wheelPositions.forEach(([wx, wz]) => {
    const wGroup = new THREE.Group();
    wGroup.position.set(wx, 0.34, wz);
    const tire = new THREE.Mesh(tireGeo, trimDarkMat);
    tire.castShadow = true;
    const rim = new THREE.Mesh(rimGeo, rimMat);
    wGroup.add(tire, rim);
    group.add(wGroup);
    wheels.push(wGroup);
  });

  return { group, wheels, rearDoorLeft, rearDoorRight, gpsBeacon };
}

export interface PorchRig {
  group: THREE.Group;
  doorPivot: THREE.Group;
  porchLight: THREE.PointLight;
  lanternGlow: THREE.MeshStandardMaterial;
}

export function buildDoorstepPorch(
  reg: DisposableRegistry,
  maxAnisotropy: number
): PorchRig {
  const group = new THREE.Group();
  group.position.set(13.2, 0, 0);

  const stoneMat = trackMat(
    reg,
    new THREE.MeshStandardMaterial({ color: 0xc8c2b8, roughness: 0.88, metalness: 0.04 })
  );
  const facadeMat = trackMat(
    reg,
    new THREE.MeshStandardMaterial({ color: 0xf4f0e8, roughness: 0.82, metalness: 0.0 })
  );
  const woodTrimMat = trackMat(
    reg,
    new THREE.MeshStandardMaterial({ color: 0x2c241d, roughness: 0.58, metalness: 0.08 })
  );
  const doorWoodMat = trackMat(
    reg,
    new THREE.MeshStandardMaterial({ color: 0x6e3b24, roughness: 0.48, metalness: 0.05 })
  );
  const brassMat = trackMat(
    reg,
    new THREE.MeshPhysicalMaterial({
      color: 0xd99b26,
      metalness: 0.92,
      roughness: 0.2,
      anisotropy: 0.6,
    })
  );

  // 1. Stone Porch Stoop & Step (bottom flush at Y = 0)
  const lowerStep = new THREE.Mesh(trackGeo(reg, new THREE.BoxGeometry(1.1, 0.16, 2.8)), stoneMat);
  lowerStep.position.set(-1.35, 0.08, 0);
  lowerStep.receiveShadow = true;
  lowerStep.castShadow = true;
  group.add(lowerStep);

  const porchDeck = new THREE.Mesh(trackGeo(reg, new THREE.BoxGeometry(2.4, 0.32, 3.6)), stoneMat);
  porchDeck.position.set(0.25, 0.16, 0);
  porchDeck.receiveShadow = true;
  porchDeck.castShadow = true;
  group.add(porchDeck);

  // 2. Welcome Mat on top of porch deck (Y = 0.335 to prevent Z-fighting)
  const matTex = createWelcomeMatTexture(reg, maxAnisotropy);
  const welcomeMat = new THREE.Mesh(
    trackGeo(reg, new THREE.BoxGeometry(0.95, 0.03, 1.3)),
    trackMat(
      reg,
      new THREE.MeshStandardMaterial({ map: matTex, roughness: 0.92, metalness: 0.0 })
    )
  );
  welcomeMat.position.set(-0.35, 0.335, 0);
  welcomeMat.receiveShadow = true;
  group.add(welcomeMat);

  // 3. Architectural Facade Walls framing an openable doorway (X = +0.85)
  const leftWall = new THREE.Mesh(trackGeo(reg, new THREE.BoxGeometry(0.45, 3.4, 1.2)), facadeMat);
  leftWall.position.set(0.95, 1.7, -1.25);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  group.add(leftWall);

  const rightWall = new THREE.Mesh(trackGeo(reg, new THREE.BoxGeometry(0.45, 3.4, 1.2)), facadeMat);
  rightWall.position.set(0.95, 1.7, 1.25);
  rightWall.castShadow = true;
  rightWall.receiveShadow = true;
  group.add(rightWall);

  const headerWall = new THREE.Mesh(trackGeo(reg, new THREE.BoxGeometry(0.45, 0.9, 1.4)), facadeMat);
  headerWall.position.set(0.95, 2.95, 0);
  headerWall.castShadow = true;
  group.add(headerWall);

  // Interior warm foyer backdrop behind door (+X = 2.0)
  const foyerFloor = new THREE.Mesh(
    trackGeo(reg, new THREE.BoxGeometry(1.8, 0.32, 2.8)),
    trackMat(reg, new THREE.MeshStandardMaterial({ color: 0xa67c52, roughness: 0.55 }))
  );
  foyerFloor.position.set(1.9, 0.16, 0);
  foyerFloor.receiveShadow = true;
  group.add(foyerFloor);

  const foyerBack = new THREE.Mesh(
    trackGeo(reg, new THREE.BoxGeometry(0.2, 3.4, 3.4)),
    trackMat(
      reg,
      new THREE.MeshStandardMaterial({
        color: 0xfbf5e6,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.12,
        roughness: 0.8,
      })
    )
  );
  foyerBack.position.set(2.7, 1.7, 0);
  group.add(foyerBack);

  // 4. Door Frame & Canopy Overhang
  const canopy = new THREE.Mesh(trackGeo(reg, new THREE.BoxGeometry(1.4, 0.14, 2.4)), woodTrimMat);
  canopy.position.set(0.15, 2.75, 0);
  canopy.rotation.z = 0.08;
  canopy.castShadow = true;
  group.add(canopy);

  // 5. Pivoted Front Door (hinged at Z = -0.62)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(0.85, 0.32, -0.62);

  const doorSlab = new THREE.Mesh(
    trackGeo(reg, new THREE.BoxGeometry(0.09, 2.15, 1.24)),
    doorWoodMat
  );
  doorSlab.position.set(0, 1.075, 0.62);
  doorSlab.castShadow = true;
  doorSlab.receiveShadow = true;
  doorPivot.add(doorSlab);

  // Recessed door trim & brass handle
  const doorFrameInset = new THREE.Mesh(
    trackGeo(reg, new THREE.BoxGeometry(0.11, 0.85, 0.78)),
    woodTrimMat
  );
  doorFrameInset.position.set(0, 1.42, 0.62);
  doorPivot.add(doorFrameInset);

  const handle = new THREE.Mesh(
    trackGeo(reg, new THREE.SphereGeometry(0.055, 16, 16)),
    brassMat
  );
  handle.position.set(-0.08, 1.02, 1.08);
  doorPivot.add(handle);
  group.add(doorPivot);

  // 6. Warm Porch Lantern & PointLight
  const lanternBody = new THREE.Mesh(
    trackGeo(reg, new THREE.BoxGeometry(0.18, 0.28, 0.18)),
    woodTrimMat
  );
  lanternBody.position.set(0.68, 2.05, 0.92);
  group.add(lanternBody);

  const lanternGlow = trackMat(
    reg,
    new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.4,
      roughness: 0.2,
    })
  );
  const lanternBulb = new THREE.Mesh(
    trackGeo(reg, new THREE.BoxGeometry(0.14, 0.18, 0.14)),
    lanternGlow
  );
  lanternBulb.position.set(0.68, 2.04, 0.92);
  group.add(lanternBulb);

  const porchLight = new THREE.PointLight(0xffb74d, 0.4, 8, 2);
  porchLight.position.set(0.4, 2.1, 0.85);
  group.add(porchLight);

  return { group, doorPivot, porchLight, lanternGlow };
}

export interface MindSetHaloRig {
  group: THREE.Group;
  ringOuter: THREE.Mesh;
  ringInner: THREE.Mesh;
  nodes: THREE.Mesh[];
}

export function buildMindSetHalo(reg: DisposableRegistry): MindSetHaloRig {
  const group = new THREE.Group();
  group.position.set(12.85, 1.55, 0);

  const goldMat = trackMat(
    reg,
    new THREE.MeshStandardMaterial({
      color: 0xd97706,
      emissive: 0xb45309,
      emissiveIntensity: 0.45,
      metalness: 0.85,
      roughness: 0.22,
      transparent: true,
      opacity: 0,
    })
  );
  const wineMat = trackMat(
    reg,
    new THREE.MeshStandardMaterial({
      color: 0x8b0000,
      emissive: 0x8b0000,
      emissiveIntensity: 0.5,
      metalness: 0.4,
      roughness: 0.3,
      transparent: true,
      opacity: 0,
    })
  );

  const ringOuter = new THREE.Mesh(
    trackGeo(reg, new THREE.TorusGeometry(0.74, 0.018, 12, 64)),
    goldMat
  );
  ringOuter.rotation.x = Math.PI / 2.4;
  group.add(ringOuter);

  const ringInner = new THREE.Mesh(
    trackGeo(reg, new THREE.TorusGeometry(0.52, 0.014, 12, 56)),
    wineMat
  );
  ringInner.rotation.y = Math.PI / 4;
  group.add(ringInner);

  const nodes: THREE.Mesh[] = [];
  const nodeGeo = trackGeo(reg, new THREE.OctahedronGeometry(0.055, 0));
  for (let i = 0; i < 6; i++) {
    const node = new THREE.Mesh(nodeGeo, i % 2 === 0 ? goldMat : wineMat);
    const angle = (i / 6) * Math.PI * 2;
    node.position.set(Math.cos(angle) * 0.74, Math.sin(angle) * 0.22, Math.sin(angle) * 0.74);
    group.add(node);
    nodes.push(node);
  }

  return { group, ringOuter, ringInner, nodes };
}

export interface EnvironmentRig {
  routeProgressLine: THREE.Line;
  routeBeacon: THREE.Mesh;
  routeCurve: THREE.CatmullRomCurve3;
  flowArrows: THREE.Group[];
}

function makeFlowArrow(
  reg: DisposableRegistry,
  material: THREE.Material,
  length = 0.55
): THREE.Group {
  const group = new THREE.Group();
  const headLen = length * 0.36;
  const shaftLen = length - headLen;
  const shaft = new THREE.Mesh(
    trackGeo(reg, new THREE.CylinderGeometry(0.032, 0.032, shaftLen, 12)),
    material
  );
  const head = new THREE.Mesh(
    trackGeo(reg, new THREE.CylinderGeometry(0, 0.11, headLen, 16)),
    material
  );
  shaft.rotation.x = Math.PI / 2;
  head.rotation.x = Math.PI / 2;
  shaft.position.z = -length * 0.5 + shaftLen * 0.5;
  head.position.z = length * 0.5 - headLen * 0.5;
  group.add(shaft, head);
  return group;
}

export function buildCorridorEnvironment(
  scene: THREE.Scene,
  reg: DisposableRegistry,
  maxAnisotropy: number
): EnvironmentRig {
  // 1. Extended Ground Terrain Plane (infinite studio horizon)
  const terrainMat = trackMat(
    reg,
    new THREE.MeshStandardMaterial({ color: 0xe8e2d7, roughness: 0.96, metalness: 0.0 })
  );
  const terrain = new THREE.Mesh(trackGeo(reg, new THREE.PlaneGeometry(160, 110)), terrainMat);
  terrain.rotation.x = -Math.PI / 2;
  terrain.position.y = -0.68;
  terrain.receiveShadow = true;
  scene.add(terrain);

  // 1b. Architectural Travertine Diorama Plinth Slab (top surface at Y = 0)
  const plinthMat = trackMat(
    reg,
    new THREE.MeshStandardMaterial({ color: 0xd9cfb9, roughness: 0.84, metalness: 0.02 })
  );
  const plinthTrimMat = trackMat(
    reg,
    new THREE.MeshStandardMaterial({ color: 0x262421, roughness: 0.65, metalness: 0.12 })
  );
  const plinth = new THREE.Mesh(trackGeo(reg, new THREE.BoxGeometry(36.0, 0.68, 12.6)), plinthMat);
  plinth.position.set(-0.5, -0.34, 0);
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  scene.add(plinth);

  const plinthLip = new THREE.Mesh(
    trackGeo(reg, new THREE.BoxGeometry(36.18, 0.08, 12.78)),
    plinthTrimMat
  );
  plinthLip.position.set(-0.5, -0.64, 0);
  scene.add(plinthLip);

  // 2. Roadway Corridor connecting Warehouse (-8) to House (+11.5)
  const roadTex = createRoadTexture(reg, maxAnisotropy);
  const roadMat = trackMat(
    reg,
    new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.85, metalness: 0.04 })
  );
  const road = new THREE.Mesh(trackGeo(reg, new THREE.BoxGeometry(24, 0.04, 3.6)), roadMat);
  road.position.set(1.8, 0.02, 0);
  road.receiveShadow = true;
  scene.add(road);

  // 3. Elevated 3D Route Trajectory Curve + Animated Progress Beacon + Flow Arrows
  const routeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-8.0, 1.65, -1.6),
    new THREE.Vector3(-2.0, 2.75, -2.1),
    new THREE.Vector3(4.5, 2.65, -1.9),
    new THREE.Vector3(10.5, 1.95, -1.3),
  ]);
  const baseCurvePts = routeCurve.getPoints(64);
  const baseLineGeo = trackGeo(reg, new THREE.BufferGeometry().setFromPoints(baseCurvePts));
  const baseLine = new THREE.Line(
    baseLineGeo,
    trackMat(
      reg,
      new THREE.LineBasicMaterial({ color: 0xc2b9aa, transparent: true, opacity: 0.5 })
    )
  );
  scene.add(baseLine);

  const progressGeo = trackGeo(reg, new THREE.BufferGeometry().setFromPoints(baseCurvePts));
  progressGeo.setDrawRange(0, 2);
  const routeProgressLine = new THREE.Line(
    progressGeo,
    trackMat(reg, new THREE.LineBasicMaterial({ color: 0x8b0000 }))
  );
  scene.add(routeProgressLine);

  const routeBeacon = new THREE.Mesh(
    trackGeo(reg, new THREE.SphereGeometry(0.16, 16, 16)),
    trackMat(
      reg,
      new THREE.MeshStandardMaterial({
        color: 0xd97706,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.0,
        roughness: 0.2,
      })
    )
  );
  scene.add(routeBeacon);

  const arrowMat = trackMat(
    reg,
    new THREE.MeshStandardMaterial({
      color: 0x8b0000,
      emissive: 0x6b0000,
      emissiveIntensity: 0.35,
      roughness: 0.35,
      metalness: 0.15,
    })
  );
  const flowArrows: THREE.Group[] = [];
  for (let i = 0; i < 3; i++) {
    const arrow = makeFlowArrow(reg, arrowMat, 0.58);
    scene.add(arrow);
    flowArrows.push(arrow);
  }

  // 4. Instanced Trees & Roadside Bollards (> 20 instances, ±15% scale, color tinting)
  const treeCount = 24;
  const trunkGeo = trackGeo(reg, new THREE.CylinderGeometry(0.12, 0.18, 1.35, 10));
  trunkGeo.translate(0, 0.675, 0);
  const crownGeo = trackGeo(reg, new THREE.ConeGeometry(0.75, 2.1, 10));
  crownGeo.translate(0, 2.05, 0);

  const trunkInst = new THREE.InstancedMesh(
    trunkGeo,
    trackMat(reg, new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 })),
    treeCount
  );
  const crownInst = new THREE.InstancedMesh(
    crownGeo,
    trackMat(reg, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82 })),
    treeCount
  );
  crownInst.castShadow = true;

  const dummy = new THREE.Object3D();
  const tintColor = new THREE.Color();
  const palette = [0x3f6212, 0x4d7c0f, 0x365314, 0x65a30d];

  for (let i = 0; i < treeCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const x = -15.5 + (i / treeCount) * 30.5 + ((i % 3) - 1) * 0.5;
    const z = side * (3.8 + ((i * 1.13) % 1.8));
    const s = 0.85 + ((i * 0.19) % 0.3); // ±15% scale variation

    dummy.position.set(x, 0, z);
    dummy.rotation.y = (i * 1.1) % (Math.PI * 2);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();

    trunkInst.setMatrixAt(i, dummy.matrix);
    crownInst.setMatrixAt(i, dummy.matrix);

    tintColor.setHex(palette[i % palette.length]);
    crownInst.setColorAt(i, tintColor);
  }

  trunkInst.instanceMatrix.needsUpdate = true;
  crownInst.instanceMatrix.needsUpdate = true;
  if (crownInst.instanceColor) crownInst.instanceColor.needsUpdate = true;
  trunkInst.computeBoundingSphere();
  crownInst.computeBoundingSphere();

  scene.add(trunkInst, crownInst);

  // Soft contact shadow disc helper underneath dynamic route zones
  const shadowDiscTex = createContactShadowTexture(reg);
  const shadowDisc = new THREE.Mesh(
    trackGeo(reg, new THREE.PlaneGeometry(4.4, 2.4)),
    trackMat(
      reg,
      new THREE.MeshBasicMaterial({
        map: shadowDiscTex,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      })
    )
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.set(13.2, 0.03, 0);
  scene.add(shadowDisc);

  return { routeProgressLine, routeBeacon, routeCurve, flowArrows };
}
