import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  DirectionalLight,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Points,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
  type Material,
  type Texture,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {
  createGumGeometry,
  createToothGeometry,
  labialSurfaceZ,
  type ArchPoint,
  type ToothType,
} from "./dental-geometry";

/*
 * The hero's orthodontic story in 3D: both jaws start crooked, brackets are bonded tooth by tooth,
 * a wire threads through them, the teeth move into line, the braces come off and the bite closes.
 * Driven by setProgress(0..1). Everything is generated in code: no model files.
 */

export type HeroSceneOptions = { lowPower?: boolean };

export interface HeroScene {
  setProgress(value: number): void;
  play(): void;
  pause(): void;
  renderStill(progress: number, time?: number): void;
  dispose(): void;
}

type Misalignment = { dx?: number; dy?: number; dz?: number; yaw?: number; pitch?: number; roll?: number };

type ToothSlot = {
  pivot: Group;
  bracket: Mesh | null;
  offset: Misalignment;
  /** 0 at the front of the arch, 1 at the back: brackets go on and teeth settle in this order. */
  order: number;
};

type Arch = {
  group: Group;
  slots: ToothSlot[];
  wire: Mesh;
  wireMaterial: MeshPhysicalMaterial;
  bracketPoints: Vector3[];
};

const TEETH: ToothType[] = ["central", "lateral", "canine", "premolar", "premolar", "molar"];
const UPPER_WIDTHS = [0.86, 0.68, 0.78, 0.7, 0.68, 1.0];
const LOWER_WIDTHS = [0.55, 0.6, 0.7, 0.7, 0.7, 1.04];

// Crooked starting positions, per side, from the front tooth backwards. Upper uses "up" = into the gum.
const UPPER_RIGHT: Misalignment[] = [
  { yaw: 0.38, dz: 0.12 },
  { yaw: -0.28, dz: -0.24, dx: -0.06 },
  { dy: -0.18, dz: 0.2, roll: 0.16 },
  { yaw: 0.22, dz: 0.04 },
  { yaw: -0.16, dz: -0.08 },
  { roll: 0.05 },
];
const UPPER_LEFT: Misalignment[] = [
  { yaw: -0.16, dz: -0.06, dx: 0.05 },
  { yaw: 0.32, dz: 0.14 },
  { dy: -0.14, dz: 0.16, roll: -0.12 },
  { yaw: -0.26, dz: 0.06 },
  { pitch: 0.06 },
  {},
];
const LOWER_RIGHT: Misalignment[] = [
  { yaw: 0.32, dz: 0.13 },
  { yaw: -0.32, dz: -0.16 },
  { roll: 0.2, dz: 0.08 },
  { yaw: 0.16 },
  {},
  {},
];
const LOWER_LEFT: Misalignment[] = [
  { yaw: -0.3, dz: -0.12 },
  { yaw: 0.27, dz: 0.15, dx: -0.04 },
  { roll: -0.15 },
  { yaw: -0.2, dz: 0.05 },
  {},
  {},
];

const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const backOut = (t: number) => {
  const c = 1.9;
  const x = t - 1;
  return t <= 0 ? 0 : t >= 1 ? 1 : 1 + (c + 1) * x * x * x + c * x * x;
};
const yieldToMain = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

/** U-shaped arch: front at +z, sides running back. Returned curve is arc-length parametrised. */
function archCurve(scale: number) {
  const right: [number, number][] = [
    [0, 2.35],
    [0.95, 2.12],
    [1.62, 1.55],
    [2.0, 0.78],
    [2.2, -0.05],
    [2.33, -0.95],
    [2.42, -1.85],
  ];
  const points = [
    ...right
      .slice(1)
      .reverse()
      .map(([x, z]) => [-x, z] as const),
    ...right,
  ].map(([x, z]) => new Vector3(x * scale, 0, z * scale));
  return new CatmullRomCurve3(points, false, "centripetal");
}

function createShadowTexture(): Texture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "rgba(84, 62, 38, 0.32)");
  gradient.addColorStop(1, "rgba(84, 62, 38, 0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  return new CanvasTexture(canvas);
}

function createSparkleMaterial() {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uStrength: { value: 0 }, uPixelRatio: { value: 1 } },
    vertexShader: `
      attribute float phase;
      uniform float uTime, uStrength, uPixelRatio;
      varying float vAlpha;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float twinkle = pow(max(sin(uTime * 2.0 + phase * 3.0), 0.0), 6.0);
        vAlpha = twinkle * uStrength;
        gl_PointSize = (5.0 + 20.0 * twinkle) * uPixelRatio * (10.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying float vAlpha;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float star = max(0.0, 1.0 - abs(c.x) * 14.0) * max(0.0, 1.0 - abs(c.y) * 2.2)
                   + max(0.0, 1.0 - abs(c.y) * 14.0) * max(0.0, 1.0 - abs(c.x) * 2.2);
        float glow = smoothstep(0.5, 0.0, length(c));
        gl_FragColor = vec4(vec3(1.0, 0.97, 0.9), (star + glow * 0.5) * vAlpha);
      }`,
  });
}

export class OrthoScene implements HeroScene {
  private scene = new Scene();
  private camera = new PerspectiveCamera(26, 1, 0.1, 80);
  private model = new Group();
  private upper!: Arch;
  private lower!: Arch;
  private teethMaterial!: MeshPhysicalMaterial;
  private sparkles: Points[] = [];
  private sparkleMaterial = createSparkleMaterial();
  private shadow!: Mesh;
  private progress = 0;
  private lastLayout = -1;
  private pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  private frame = 0;
  private running = false;
  private visible = true;
  private start = performance.now();
  private disposers: (() => void)[] = [];
  private tmp = new Vector3();

  private constructor(
    private canvas: HTMLCanvasElement,
    private renderer: WebGLRenderer,
  ) {}

  /** Builds geometry in small steps so the page stays responsive while it loads. */
  static async create(canvas: HTMLCanvasElement, options: HeroSceneOptions = {}): Promise<OrthoScene> {
    const lowPower = options.lowPower ?? false;
    const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, lowPower ? 1.5 : 2));
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    const scene = new OrthoScene(canvas, renderer);
    await scene.build(lowPower);
    return scene;
  }

  private async build(lowPower: boolean) {
    const pmrem = new PMREMGenerator(this.renderer);
    const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = environment;
    pmrem.dispose();
    this.disposers.push(() => environment.dispose());

    const toothResolution = lowPower ? 34 : 44;
    const geometries = {} as Record<ToothType, BufferGeometry>;
    for (const type of ["central", "lateral", "canine", "premolar", "molar"] as ToothType[]) {
      geometries[type] = createToothGeometry(type, toothResolution);
      this.disposers.push(() => geometries[type].dispose());
      await yieldToMain();
    }

    this.teethMaterial = new MeshPhysicalMaterial({
      color: new Color("#efe2c6"),
      roughness: 0.22,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
      sheen: 0.25,
      sheenColor: new Color("#ffffff"),
      ior: 1.6,
    });
    const gumMaterial = new MeshPhysicalMaterial({
      color: new Color("#d38d86"),
      roughness: 0.5,
      clearcoat: 0.2,
      clearcoatRoughness: 0.45,
      sheen: 0.6,
      sheenColor: new Color("#f6c9c0"),
    });
    const metal = new MeshPhysicalMaterial({
      color: new Color("#e9d4a5"),
      metalness: 1,
      roughness: 0.22,
      clearcoat: 0.6,
    });
    const bracketGeometry = new RoundedBoxGeometry(0.22, 0.18, 0.075, 3, 0.03);
    this.disposers.push(
      () => this.teethMaterial.dispose(),
      () => gumMaterial.dispose(),
      () => metal.dispose(),
      () => bracketGeometry.dispose(),
      () => this.sparkleMaterial.dispose(),
    );

    const parts = { geometries, gumMaterial, metal, bracketGeometry };
    this.upper = this.buildArch("upper", parts, lowPower ? 48 : 60);
    await yieldToMain();
    this.lower = this.buildArch("lower", parts, lowPower ? 48 : 60);
    await yieldToMain();
    this.model.add(this.upper.group, this.lower.group);
    this.scene.add(this.model);

    const shadowTexture = createShadowTexture();
    const shadowMaterial = new MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false });
    this.shadow = new Mesh(new PlaneGeometry(7.5, 6), shadowMaterial);
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.position.y = -2.1;
    this.scene.add(this.shadow);
    this.disposers.push(
      () => shadowTexture.dispose(),
      () => shadowMaterial.dispose(),
      () => this.shadow.geometry.dispose(),
    );

    // Studio lighting: warm key, champagne rim, soft cool fill.
    const key = new DirectionalLight(new Color("#fff3e2"), 2.1);
    key.position.set(-3, 5, 6);
    const rim = new DirectionalLight(new Color("#e8cf9c"), 1.6);
    rim.position.set(4, 2, -5);
    const fill = new DirectionalLight(new Color("#dfe9ec"), 0.6);
    fill.position.set(3, -2, 4);
    this.scene.add(key, rim, fill);

    this.camera.position.set(0, 0.6, 13);
    this.listen();
    this.resize();
  }

  private buildArch(
    jaw: "upper" | "lower",
    parts: {
      geometries: Record<ToothType, BufferGeometry>;
      gumMaterial: Material;
      metal: MeshPhysicalMaterial;
      bracketGeometry: BufferGeometry;
    },
    gumResolution: number,
  ): Arch {
    const isUpper = jaw === "upper";
    const curve = archCurve(isUpper ? 1 : 0.9);
    const length = curve.getLength();
    const widths = isUpper ? UPPER_WIDTHS : LOWER_WIDTHS;
    const toothScale = isUpper ? 1 : 0.86;
    const group = new Group();
    const archContent = new Group();
    // The upper jaw is the lower one turned upside down (crowns pointing down).
    if (isUpper) archContent.rotation.z = Math.PI;
    group.add(archContent);

    const slots: ToothSlot[] = [];
    for (const side of [1, -1] as const) {
      let distance = 0;
      TEETH.forEach((type, i) => {
        const width = widths[i]! * toothScale;
        const centre = distance + width / 2;
        distance += width + 0.02;
        const u = clamp01(0.5 + (side * centre) / length);
        const point = curve.getPointAt(u);
        const tangent = curve.getTangentAt(u);
        const normal = new Vector3(-tangent.z, 0, tangent.x).normalize();
        const holder = new Group();
        holder.position.copy(point);
        holder.rotation.y = Math.atan2(normal.x, normal.z);
        const pivot = new Group();
        const tooth = new Mesh(parts.geometries[type], this.teethMaterial);
        tooth.scale.setScalar(toothScale * (type === "molar" ? 1.05 : 1));
        pivot.add(tooth);

        const bracketHeight = type === "premolar" || type === "molar" ? 0.16 : 0.2;
        const bracket = new Mesh(parts.bracketGeometry, parts.metal);
        bracket.position.set(0, bracketHeight * toothScale, labialSurfaceZ(type, bracketHeight) * toothScale + 0.03);
        bracket.scale.setScalar(0);
        pivot.add(bracket);

        holder.add(pivot);
        archContent.add(holder);
        // Mirror the crooked pattern table for the side; the upper jaw is flipped, so swap tables.
        const table =
          (side === 1) === isUpper ? (isUpper ? UPPER_LEFT : LOWER_RIGHT) : isUpper ? UPPER_RIGHT : LOWER_LEFT;
        slots.push({ pivot, bracket, offset: table[i] ?? {}, order: i / (TEETH.length - 1) });

        if (isUpper && i < 2) this.addSparkles(pivot, parts.geometries[type]);
      });
    }

    const gumPoints: ArchPoint[] = [];
    for (let k = 0; k <= 48; k++) {
      const p = curve.getPointAt(0.04 + (k / 48) * 0.92);
      gumPoints.push({ x: p.x, z: p.z - 0.02, nx: 0, nz: 0 });
    }
    const gumGeometry = createGumGeometry(gumPoints, gumResolution);
    const gum = new Mesh(gumGeometry, parts.gumMaterial);
    gum.position.y = -0.7 * toothScale;
    archContent.add(gum);
    this.disposers.push(() => gumGeometry.dispose());

    const wireMaterial = parts.metal.clone();
    wireMaterial.transparent = true;
    const wire = new Mesh(new BufferGeometry(), wireMaterial);
    archContent.add(wire);
    this.disposers.push(
      () => wire.geometry.dispose(),
      () => wireMaterial.dispose(),
    );

    // Order bracket points from one end of the arch to the other for the wire.
    const ordered = [
      ...slots.filter((_, i) => i >= TEETH.length).reverse(),
      ...slots.filter((_, i) => i < TEETH.length),
    ];
    return { group, slots: ordered, wire, wireMaterial, bracketPoints: ordered.map(() => new Vector3()) };
  }

  private addSparkles(pivot: Group, geometry: BufferGeometry) {
    const source = geometry.getAttribute("position");
    const positions: number[] = [];
    const phases: number[] = [];
    let seed = 11 + this.sparkles.length * 7;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    for (let tries = 0; positions.length < 8 * 3 && tries < 6000; tries++) {
      const i = Math.floor(random() * source.count);
      if (source.getZ(i) < 0.12 || source.getY(i) < 0.05) continue;
      positions.push(source.getX(i), source.getY(i), source.getZ(i) + 0.03);
      phases.push(random() * Math.PI * 2);
    }
    const sparkleGeometry = new BufferGeometry();
    sparkleGeometry.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
    sparkleGeometry.setAttribute("phase", new BufferAttribute(new Float32Array(phases), 1));
    const points = new Points(sparkleGeometry, this.sparkleMaterial);
    pivot.add(points);
    this.sparkles.push(points);
    this.disposers.push(() => sparkleGeometry.dispose());
  }

  private listen() {
    const resizeObserver = new ResizeObserver(() => this.resize());
    resizeObserver.observe(this.canvas);
    const visibility = new IntersectionObserver(([entry]) => {
      this.visible = entry?.isIntersecting ?? true;
      if (this.visible) this.play();
      else this.pause();
    });
    visibility.observe(this.canvas);
    const onPointer = (event: PointerEvent) => {
      this.pointer.tx = (event.clientX / window.innerWidth) * 2 - 1;
      this.pointer.ty = (event.clientY / window.innerHeight) * 2 - 1;
    };
    const onVisibility = () => (document.hidden ? this.pause() : this.play());
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    this.disposers.push(
      () => resizeObserver.disconnect(),
      () => visibility.disconnect(),
      () => window.removeEventListener("pointermove", onPointer),
      () => document.removeEventListener("visibilitychange", onVisibility),
    );
  }

  setProgress(value: number) {
    this.progress = clamp01(value);
    if (!this.running) this.render();
  }

  play() {
    if (this.running || !this.visible || document.hidden) return;
    this.running = true;
    const loop = () => {
      if (!this.running) return;
      this.render();
      this.frame = requestAnimationFrame(loop);
    };
    this.frame = requestAnimationFrame(loop);
  }

  pause() {
    this.running = false;
    cancelAnimationFrame(this.frame);
  }

  renderStill(progress: number, time = 1.2) {
    this.progress = clamp01(progress);
    this.render(time);
  }

  dispose() {
    this.pause();
    for (const dispose of this.disposers) dispose();
    this.renderer.dispose();
  }

  private resize() {
    const { clientWidth, clientHeight } = this.canvas;
    if (!clientWidth || !clientHeight) return;
    this.renderer.setSize(clientWidth, clientHeight, false);
    this.camera.aspect = clientWidth / clientHeight;
    this.camera.position.z = this.camera.aspect < 1 ? 20 : 17.5;
    this.camera.updateProjectionMatrix();
    this.sparkleMaterial.uniforms.uPixelRatio.value = this.renderer.getPixelRatio();
    if (!this.running) this.render();
  }

  /** Places teeth, brackets and wire for one arch at the current progress. */
  private layoutArch(arch: Arch, p: number) {
    const debond = smoothstep(0.8, 0.87, p);
    for (const slot of arch.slots) {
      const settle = smoothstep(0.44 + slot.order * 0.05, 0.72 + slot.order * 0.05, p);
      const k = 1 - settle;
      const o = slot.offset;
      slot.pivot.position.set((o.dx ?? 0) * k, (o.dy ?? 0) * k, (o.dz ?? 0) * k);
      slot.pivot.rotation.set((o.pitch ?? 0) * k, (o.yaw ?? 0) * k, (o.roll ?? 0) * k);
      if (slot.bracket) {
        const appear = backOut(clamp01((p - (0.13 + slot.order * 0.14)) / 0.07));
        slot.bracket.scale.setScalar(appear * (1 - debond));
      }
    }

    const draw = smoothstep(0.3, 0.42, p) * (1 - debond);
    arch.wire.visible = draw > 0.001;
    if (!arch.wire.visible) return;
    arch.group.updateMatrixWorld(true);
    const content = arch.wire.parent!;
    arch.slots.forEach((slot, i) => {
      slot.bracket!.getWorldPosition(this.tmp);
      arch.bracketPoints[i]!.copy(content.worldToLocal(this.tmp));
    });
    arch.wire.geometry.dispose();
    const tube = new TubeGeometry(new CatmullRomCurve3(arch.bracketPoints), 160, 0.022, 6, false);
    const indexCount = tube.index?.count ?? 0;
    tube.setDrawRange(0, Math.floor((indexCount * smoothstep(0.3, 0.42, p)) / 6) * 6);
    arch.wire.geometry = tube;
    arch.wireMaterial.opacity = 1 - debond;
  }

  private render(fixedTime?: number) {
    const t = fixedTime ?? (performance.now() - this.start) / 1000;
    const p = this.progress;

    // Geometry only changes with scroll; skip the relayout while the page sits still.
    if (p !== this.lastLayout) {
      this.layoutArch(this.upper, p);
      this.layoutArch(this.lower, p);
      this.lastLayout = p;
    }

    const bite = smoothstep(0.76, 0.94, p);
    const separation = mix(1.8, 0.86, bite);
    this.upper.group.position.set(0, separation / 2 + 0.05, 0.08);
    this.lower.group.position.set(0, -separation / 2, 0);

    // Teeth brighten slightly as the smile is finished.
    this.teethMaterial.color.set("#efe2c6").lerp(new Color("#fbf8f1"), smoothstep(0.6, 0.95, p));

    this.pointer.x += (this.pointer.tx - this.pointer.x) * 0.05;
    this.pointer.y += (this.pointer.ty - this.pointer.y) * 0.05;
    const sway = Math.sin(t * 0.35) * 0.06;
    this.model.rotation.y = mix(-0.62, 0.18, smoothstep(0, 1, p)) + sway + this.pointer.x * 0.12;
    this.model.rotation.x = mix(0.34, 0.1, smoothstep(0, 1, p)) + this.pointer.y * 0.05;
    this.model.position.y = Math.sin(t * 0.8) * 0.05 + 0.15;
    this.camera.position.z = (this.camera.aspect < 1 ? 20 : 17.5) - smoothstep(0.82, 1, p) * 2;

    this.sparkleMaterial.uniforms.uTime.value = t;
    this.sparkleMaterial.uniforms.uStrength.value = smoothstep(0.88, 1, p);
    (this.shadow.material as MeshBasicMaterial).opacity = 0.9;

    this.renderer.render(this.scene, this.camera);
  }
}
