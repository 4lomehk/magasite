import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EXPLAINER_DURATION_SEC } from '../data/df16v2Data';
import { ProceduralFoley } from './audioFoley';
import {
  buildCorridorEnvironment,
  buildDeliveryVan,
  buildDoorstepPorch,
  buildHeroParcel,
  buildMindSetHalo,
  buildWarehouseBay,
  DisposableRegistry,
  EnvironmentRig,
  MindSetHaloRig,
  ParcelRig,
  PorchRig,
  VanRig,
  WarehouseRig,
} from './proceduralAssets';

export interface ExplainerCallbacks {
  onTimeUpdate: (timeSec: number) => void;
  onAutoCamChange: (autoCam: boolean) => void;
  onContextLost: (lost: boolean) => void;
}

// Pre-allocated math helpers (zero GC inside animation loop)
const _camPosTarget = new THREE.Vector3();
const _lookAtTarget = new THREE.Vector3();
const _arrowPos = new THREE.Vector3();
const _arrowDir = new THREE.Vector3();
const _zAxis = new THREE.Vector3(0, 0, 1);

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function easeInOutCubic(x: number): number {
  const c = THREE.MathUtils.clamp(x, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function easeOutCubic(x: number): number {
  const c = THREE.MathUtils.clamp(x, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

export class ExplainerEngine {
  private container: HTMLElement;
  private callbacks: ExplainerCallbacks;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private envRenderTarget: THREE.WebGLRenderTarget;
  private reg: DisposableRegistry = { geometries: [], materials: [], textures: [] };
  private foley = new ProceduralFoley();

  private warehouse: WarehouseRig;
  private parcel: ParcelRig;
  private van: VanRig;
  private porch: PorchRig;
  private halo: MindSetHaloRig;
  private envRig: EnvironmentRig;

  private camPosCurve: THREE.CatmullRomCurve3;
  private camLookCurve: THREE.CatmullRomCurve3;

  private frameId = 0;
  private disposed = false;
  private lastTimestamp = 0;
  private currentTime = 0;
  private isPlaying = true;
  private speed = 1.0;
  private autoCamera = true;
  private lastReportedTime = -1;

  private resizeObserver: ResizeObserver;
  private handleContextLost: (e: Event) => void;
  private handleContextRestored: () => void;

  constructor(container: HTMLElement, callbacks: ExplainerCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    const bgHex = 0xede8de;
    this.scene.background = new THREE.Color(bgHex);
    this.scene.fog = new THREE.FogExp2(bgHex, 0.017);

    // Mandatory studio environment reflection on every device
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.envRenderTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    pmremGenerator.dispose();

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 140);
    this.camera.position.set(-14.2, 3.6, 5.8);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI * 0.485;
    this.controls.minDistance = 2.2;
    this.controls.maxDistance = 32;
    this.controls.target.set(-12.2, 1.1, 0);

    this.controls.addEventListener('start', () => {
      if (this.autoCamera) {
        this.autoCamera = false;
        this.callbacks.onAutoCamChange(false);
      }
    });

    // 3-point warm/cool studio lighting rig (<= 3 shadow casters)
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0xd6cfc2, 0.72);
    this.scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
    keyLight.position.set(8, 18, 12);
    keyLight.castShadow = !this.isSoftwareGl;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 48;
    keyLight.shadow.camera.left = -22;
    keyLight.shadow.camera.right = 22;
    keyLight.shadow.camera.top = 14;
    keyLight.shadow.camera.bottom = -14;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xc7d2fe, 0.75);
    rimLight.position.set(-14, 10, -12);
    this.scene.add(rimLight);

    // Build all composite procedural models
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.envRig = buildCorridorEnvironment(this.scene, this.reg, maxAniso);

    this.warehouse = buildWarehouseBay(this.reg, maxAniso);
    this.scene.add(this.warehouse.group);

    this.parcel = buildHeroParcel(this.reg, maxAniso, this.isSoftwareGl);
    this.scene.add(this.parcel.group);

    this.van = buildDeliveryVan(this.reg);
    this.scene.add(this.van.group);

    this.porch = buildDoorstepPorch(this.reg, maxAniso);
    this.scene.add(this.porch.group);

    this.halo = buildMindSetHalo(this.reg);
    this.scene.add(this.halo.group);

    // Smooth cinematic camera spline across the 4 acts
    this.camPosCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-14.6, 3.4, 5.8), // 0.0s Warehouse scan
      new THREE.Vector3(-7.6, 3.1, 6.2),  // 3.8s Van loading
      new THREE.Vector3(1.5, 3.8, 8.6),   // 7.5s Highway transit
      new THREE.Vector3(10.0, 2.7, 5.4),  // 11.2s Curb arrival
      new THREE.Vector3(10.2, 2.0, 3.15), // 15.0s Open door mind-set
    ]);

    this.camLookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-12.6, 1.15, 0),
      new THREE.Vector3(-6.4, 1.05, 0),
      new THREE.Vector3(1.8, 1.05, 0),
      new THREE.Vector3(12.2, 1.05, 0),
      new THREE.Vector3(13.2, 1.28, 0),
    ]);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // WebGL context safety
    this.handleContextLost = (e: Event) => {
      e.preventDefault();
      this.callbacks.onContextLost(true);
    };
    this.handleContextRestored = () => {
      this.callbacks.onContextLost(false);
    };
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);

    // Respect prefers-reduced-motion on initial state if set
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      this.isPlaying = false;
      this.currentTime = 13.5;
    }

    this.applySceneAtTime(this.currentTime, 0.016);
    this.lastTimestamp = performance.now();
    this.scheduleNextTick();
  }

  public setPlaying(playing: boolean): void {
    this.isPlaying = playing;
    if (playing && this.currentTime >= EXPLAINER_DURATION_SEC - 0.05) {
      this.currentTime = 0;
      this.foley.resetCycle();
    }
  }

  public setTime(timeSec: number): void {
    this.currentTime = THREE.MathUtils.clamp(timeSec, 0, EXPLAINER_DURATION_SEC);
    if (this.currentTime < 0.2) {
      this.foley.resetCycle();
    }
    this.applySceneAtTime(this.currentTime, 0.016);
    this.callbacks.onTimeUpdate(this.currentTime);
  }

  public setSpeed(speed: number): void {
    this.speed = speed;
  }

  public setAutoCamera(enabled: boolean): void {
    this.autoCamera = enabled;
    this.callbacks.onAutoCamChange(enabled);
  }

  public focusDioramaOverview(): void {
    this.autoCamera = false;
    this.callbacks.onAutoCamChange(false);
    this.camera.position.set(-1.0, 12.5, 22.0);
    this.controls.target.set(-0.5, 0.8, 0);
    this.controls.update();
  }

  public setAudioEnabled(enabled: boolean): void {
    this.foley.setEnabled(enabled);
  }

  private handleResize(): void {
    if (this.disposed) return;
    const width = Math.max(this.container.clientWidth, 320);
    const height = Math.max(this.container.clientHeight, 320);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private scheduleNextTick(): void {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      this.afterDraw(() => this.tick());
    } else {
      this.frameId = requestAnimationFrame(() => this.tick());
    }
  }

  private tick(): void {
    if (this.disposed) return;
    const now = performance.now();
    const rawDelta = Math.min((now - this.lastTimestamp) / 1000, 0.1);
    this.lastTimestamp = now;

    if (this.isPlaying) {
      this.currentTime += rawDelta * this.speed;
      if (this.currentTime >= EXPLAINER_DURATION_SEC) {
        this.currentTime = this.currentTime % EXPLAINER_DURATION_SEC;
        this.foley.resetCycle();
      }
      if (Math.abs(this.currentTime - this.lastReportedTime) > 0.04) {
        this.lastReportedTime = this.currentTime;
        this.callbacks.onTimeUpdate(this.currentTime);
      }
    }

    this.foley.update(this.currentTime, this.isPlaying);
    this.applySceneAtTime(this.currentTime, rawDelta);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);

    this.scheduleNextTick();
  }

  private applySceneAtTime(t: number, dt: number): void {
    // 1. Default resting states
    let vanX = -6.0;
    let vanPitch = 0;
    let vanBounceY = 0;
    let rearDoorAngle = 1.75; // open
    let parcelX = -14.5;
    let parcelY = 0.69;
    let parcelZ = 0;
    let parcelScale = 1.0;
    let flapOpenRad = 0;
    let sealOpacity = 1;
    let bottleRise = 0.05;
    let doorOpenRad = 0;
    let haloStrength = 0;

    // 2. Act I: Warehouse Verification & Conveyor Loading (0.0s - 3.8s)
    if (t < 3.8) {
      const scanWindow = t >= 0.45 && t <= 1.45;
      const beamMat = this.warehouse.scannerBeam.material as THREE.MeshBasicMaterial;
      beamMat.opacity = scanWindow ? 0.32 + Math.sin(t * 28) * 0.16 : 0.05;

      // Gantry carriage lowers and tracks parcel at start
      if (t < 1.1) {
        const p = easeInOutCubic(t / 1.1);
        parcelX = THREE.MathUtils.lerp(-14.6, -13.1, p);
        this.warehouse.gantryCarriage.position.x = THREE.MathUtils.lerp(-2.1, -0.6, p);
        this.warehouse.gantryLiftArm.position.y = Math.sin(p * Math.PI) * -0.45;
      } else if (t < 3.25) {
        const p = easeInOutCubic((t - 1.1) / 2.15);
        parcelX = THREE.MathUtils.lerp(-13.1, -6.65, p);
        // Smooth transition from conveyor (Y=0.69) into van floor (Y=0.41)
        const rampP = THREE.MathUtils.clamp((parcelX - -8.5) / 1.85, 0, 1);
        parcelY = THREE.MathUtils.lerp(0.69, 0.41, easeInOutCubic(rampP));
        this.warehouse.conveyorTex.offset.x -= dt * 0.9;
        this.warehouse.gantryCarriage.position.x = -0.6;
        this.warehouse.gantryLiftArm.position.y = 0;
      } else {
        // Close van rear doors
        const closeP = easeInOutCubic((t - 3.25) / 0.55);
        parcelX = -6.65;
        parcelY = 0.41;
        rearDoorAngle = THREE.MathUtils.lerp(1.75, 0, closeP);
      }
      vanX = -6.0;
    }
    // 3. Act II: Electric Dispatch & Corridor Transit (3.8s - 7.8s)
    else if (t < 7.8) {
      (this.warehouse.scannerBeam.material as THREE.MeshBasicMaterial).opacity = 0.04;
      rearDoorAngle = 0;
      const p = easeInOutCubic((t - 3.8) / 4.0);
      vanX = THREE.MathUtils.lerp(-6.0, 8.6, p);
      vanPitch = Math.sin(p * Math.PI) * -0.018; // subtle acceleration nose-up
      vanBounceY = Math.sin(t * 15) * 0.01;
      parcelX = vanX - 0.65;
      parcelY = 0.41 + vanBounceY;
    }
    // 4. Act III: Last-Mile Arrival at Your Front Door (7.8s - 11.8s)
    else if (t < 11.8) {
      (this.warehouse.scannerBeam.material as THREE.MeshBasicMaterial).opacity = 0.04;
      if (t < 8.55) {
        const brakeP = easeOutCubic((t - 7.8) / 0.75);
        vanX = THREE.MathUtils.lerp(8.6, 9.2, brakeP);
        vanPitch = Math.sin(brakeP * Math.PI) * 0.032; // forward brake dive
        rearDoorAngle = 0;
        parcelX = vanX - 0.65;
        parcelY = 0.41;
      } else if (t < 9.25) {
        vanX = 9.2;
        const openP = easeOutCubic((t - 8.55) / 0.7);
        rearDoorAngle = THREE.MathUtils.lerp(0, 1.75, openP);
        parcelX = vanX - 0.65;
        parcelY = 0.41;
      } else {
        vanX = 9.2;
        rearDoorAngle = 1.75;
        const carryP = easeInOutCubic((t - 9.25) / 2.05);
        parcelX = THREE.MathUtils.lerp(8.55, 12.85, carryP);
        // Parabolic lift over curb & stone stoop landing flush on mat (Y = 0.35)
        const baseGroundY = THREE.MathUtils.lerp(0.41, 0.35, carryP);
        const arcLift = Math.sin(carryP * Math.PI) * 0.68;
        parcelY = baseGroundY + arcLift;
      }
    }
    // 5. Act IV: Open Door to Daily Mind-Set Clarity (11.8s - 15.0s)
    else {
      vanX = 9.2;
      rearDoorAngle = 1.75;
      parcelX = 12.85;
      const pDoor = easeOutCubic((t - 11.8) / 1.25);
      doorOpenRad = THREE.MathUtils.lerp(0, -1.26, pDoor);

      const pUnbox = easeInOutCubic((t - 12.0) / 1.2);
      parcelY = THREE.MathUtils.lerp(0.35, 0.56, pUnbox);
      flapOpenRad = THREE.MathUtils.lerp(0, 1.98, pUnbox);
      sealOpacity = 1 - pUnbox;

      const pRise = easeOutCubic((t - 12.4) / 1.7);
      bottleRise = THREE.MathUtils.lerp(0.05, 0.88, pRise);
      haloStrength = easeOutCubic((t - 12.7) / 1.4);
      parcelScale = 1.0;
    }

    // Apply transforms to van & spinning wheels
    this.van.group.position.set(vanX, vanBounceY, 0);
    this.van.group.rotation.z = vanPitch;
    const wheelAngle = -(vanX + 6.0) / 0.34;
    for (const w of this.van.wheels) {
      w.rotation.z = wheelAngle;
    }
    this.van.rearDoorLeft.rotation.y = rearDoorAngle;
    this.van.rearDoorRight.rotation.y = -rearDoorAngle;

    // Apply transforms to Hero Parcel & Unfolding Flaps
    this.parcel.group.position.set(parcelX, parcelY, parcelZ);
    this.parcel.group.scale.setScalar(parcelScale);
    this.parcel.flapFront.rotation.x = flapOpenRad;
    this.parcel.flapBack.rotation.x = -flapOpenRad;
    this.parcel.flapLeft.rotation.z = flapOpenRad;
    this.parcel.flapRight.rotation.z = -flapOpenRad;
    this.parcel.sealBand.visible = sealOpacity > 0.05;
    this.parcel.sealBand.scale.set(1, sealOpacity, 1);

    // Core bottle gentle float & rotation in Act IV
    this.parcel.coreBottle.position.y = bottleRise + (haloStrength > 0 ? Math.sin(t * 2.4) * 0.03 : 0);
    this.parcel.coreBottle.rotation.y = haloStrength * 1.4;

    // Porch Door & Warm Welcome Lighting
    this.porch.doorPivot.rotation.y = doorOpenRad;
    const warmth = t >= 10.6 ? easeOutCubic((t - 10.6) / 1.4) : 0;
    this.porch.porchLight.intensity = 0.4 + warmth * 2.8;
    this.porch.lanternGlow.emissiveIntensity = 0.4 + warmth * 2.0;

    // Mind-Set Halo Animation
    this.halo.group.visible = haloStrength > 0.01;
    this.halo.group.scale.setScalar(0.45 + haloStrength * 0.55);
    this.halo.ringOuter.rotation.z = t * 0.65;
    this.halo.ringInner.rotation.x = t * 0.85;
    this.halo.ringInner.rotation.y = Math.PI / 4 + t * 0.4;
    (this.halo.ringOuter.material as THREE.MeshStandardMaterial).opacity = haloStrength * 0.92;
    (this.halo.ringInner.material as THREE.MeshStandardMaterial).opacity = haloStrength * 0.85;
    this.halo.nodes.forEach((n, idx) => {
      n.position.y = Math.sin(t * 2.5 + idx) * 0.16;
      n.rotation.y = t * 1.2 + idx;
    });

    // Elevated Route Curve Progress (linked to transit progress)
    const routeProgress = THREE.MathUtils.clamp((vanX - -6.0) / (9.2 - -6.0), 0, 1);
    const drawCount = Math.max(2, Math.floor(routeProgress * 65));
    this.envRig.routeProgressLine.geometry.setDrawRange(0, drawCount);
    const posAttr = this.envRig.routeProgressLine.geometry.attributes.position as THREE.BufferAttribute;
    const tipIdx = Math.min(drawCount - 1, posAttr.count - 1);
    this.envRig.routeBeacon.position.set(
      posAttr.getX(tipIdx),
      posAttr.getY(tipIdx),
      posAttr.getZ(tipIdx)
    );
    this.envRig.routeBeacon.visible = routeProgress > 0.02 && routeProgress < 0.99;

    // Animated Opaque Flow Arrows along the elevated route curve (from @sloemo/diorama pattern)
    const arrowsVisible = t >= 2.2 && t <= 11.4;
    this.envRig.flowArrows.forEach((arrow, idx) => {
      arrow.visible = arrowsVisible;
      if (arrowsVisible) {
        const u = ((t * 0.28 + idx * 0.33) % 1 + 1) % 1;
        this.envRig.routeCurve.getPointAt(u, _arrowPos);
        this.envRig.routeCurve.getTangentAt(u, _arrowDir).normalize();
        arrow.position.copy(_arrowPos);
        arrow.quaternion.setFromUnitVectors(_zAxis, _arrowDir);
      }
    });

    // Guided Camera Choreography with frame-rate-independent damping
    if (this.autoCamera) {
      const u = THREE.MathUtils.clamp(t / EXPLAINER_DURATION_SEC, 0, 1);
      this.camPosCurve.getPointAt(u, _camPosTarget);
      this.camLookCurve.getPointAt(u, _lookAtTarget);

      const lambda = dt > 0 ? 5.5 : 100;
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _camPosTarget.x, lambda, dt);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _camPosTarget.y, lambda, dt);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _camPosTarget.z, lambda, dt);

      this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, _lookAtTarget.x, lambda, dt);
      this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, _lookAtTarget.y, lambda, dt);
      this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, _lookAtTarget.z, lambda, dt);
    }
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.resizeObserver.disconnect();
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.handleContextRestored);

    this.foley.dispose();
    this.controls.dispose();
    this.envRenderTarget.dispose();

    for (const g of this.reg.geometries) g.dispose();
    for (const m of this.reg.materials) m.dispose();
    for (const t of this.reg.textures) t.dispose();

    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
