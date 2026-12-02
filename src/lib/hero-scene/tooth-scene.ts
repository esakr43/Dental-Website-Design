import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Points,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
  MeshBasicMaterial,
  type Texture,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { createToothGeometry } from "./tooth-geometry";

/*
 * The hero's 3D tooth. Framework-agnostic: the Next.js page and the offline preview both drive it
 * through setProgress(0..1), where 0 is a dull, stained tooth and 1 a bright, polished white one.
 */

export type ToothSceneOptions = {
  /** Lower detail and pixel ratio for small or weak devices. */
  lowPower?: boolean;
};

const STAIN = new Color("#d9bf86");
const STAIN_DEEP = new Color("#b9975a");
const ENAMEL = new Color("#fbfdfe");
const ROOT = new Color("#ead9b6");
const ROOT_DEEP = new Color("#d2b886");

const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);
const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

function createToothMaterial() {
  const uniforms = {
    uWhiten: { value: 0 },
    uStain: { value: STAIN.clone() },
    uStainDeep: { value: STAIN_DEEP.clone() },
    uEnamel: { value: ENAMEL.clone() },
    uRoot: { value: ROOT.clone() },
    uRootDeep: { value: ROOT_DEEP.clone() },
  };
  const material = new MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.4,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    sheen: 0.35,
    sheenRoughness: 0.4,
    sheenColor: new Color("#ffffff"),
    ior: 1.62,
    envMapIntensity: 1.1,
  });

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vToothPos;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvToothPos = position;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
varying vec3 vToothPos;
uniform float uWhiten;
uniform vec3 uStain, uStainDeep, uEnamel, uRoot, uRootDeep;
float toothHash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
float toothNoise(vec3 p) {
  vec3 i = floor(p); vec3 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  float n000 = toothHash(i), n100 = toothHash(i + vec3(1,0,0)), n010 = toothHash(i + vec3(0,1,0)), n110 = toothHash(i + vec3(1,1,0));
  float n001 = toothHash(i + vec3(0,0,1)), n101 = toothHash(i + vec3(1,0,1)), n011 = toothHash(i + vec3(0,1,1)), n111 = toothHash(i + vec3(1,1,1));
  return mix(mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y), mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y), f.z);
}`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
float crown = smoothstep(-0.02, 0.22, vToothPos.y);
float stains = toothNoise(vToothPos * 5.0) * 0.65 + toothNoise(vToothPos * 13.0) * 0.35;
vec3 stained = mix(uStain, uStainDeep, smoothstep(0.35, 0.85, stains));
vec3 enamel = mix(stained, uEnamel, uWhiten);
vec3 root = mix(uRootDeep, uRoot, 0.4 + 0.6 * uWhiten);
diffuseColor.rgb = mix(root, enamel, crown);`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
roughnessFactor = mix(roughnessFactor, 0.12, uWhiten * smoothstep(-0.02, 0.22, vToothPos.y));`,
      );
  };
  return { material, uniforms };
}

/** Twinkling glints scattered over the crown; they appear as the tooth turns white. */
function createSparkles(geometry: BufferGeometry, count: number) {
  const source = geometry.getAttribute("position");
  const normals = geometry.getAttribute("normal");
  const positions: number[] = [];
  const phases: number[] = [];
  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let tries = 0; positions.length / 3 < count && tries < count * 400; tries++) {
    const i = Math.floor(random() * source.count);
    if (source.getY(i) < 0.3) continue;
    const n = new Vector3(normals.getX(i), normals.getY(i), normals.getZ(i)).normalize();
    positions.push(source.getX(i) + n.x * 0.03, source.getY(i) + n.y * 0.03, source.getZ(i) + n.z * 0.03);
    phases.push(random() * Math.PI * 2);
  }
  const sparkleGeometry = new BufferGeometry();
  sparkleGeometry.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  sparkleGeometry.setAttribute("phase", new BufferAttribute(new Float32Array(phases), 1));
  const material = new ShaderMaterial({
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
        float twinkle = pow(max(sin(uTime * 2.2 + phase * 3.0), 0.0), 6.0);
        vAlpha = twinkle * uStrength;
        gl_PointSize = (4.0 + 16.0 * twinkle) * uPixelRatio * (6.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying float vAlpha;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float star = max(0.0, 1.0 - abs(c.x) * 14.0) * max(0.0, 1.0 - abs(c.y) * 2.2)
                   + max(0.0, 1.0 - abs(c.y) * 14.0) * max(0.0, 1.0 - abs(c.x) * 2.2);
        float glow = smoothstep(0.5, 0.0, length(c));
        gl_FragColor = vec4(vec3(1.0), (star + glow * 0.6) * vAlpha);
      }`,
  });
  return new Points(sparkleGeometry, material);
}

/** Soft round shadow under the floating tooth, drawn once into a canvas. */
function createShadowTexture(): Texture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "rgba(13, 67, 74, 0.55)");
  gradient.addColorStop(1, "rgba(13, 67, 74, 0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  return new CanvasTexture(canvas);
}

/** Glassy bubbles orbiting the tooth: cheap fresnel shading, no transmission pass. */
function createBubbles() {
  const group = new Group();
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uTint: { value: new Color("#34b7c3") } },
    vertexShader: `
      varying vec3 vNormal; varying vec3 vView;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal); vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uTint; varying vec3 vNormal; varying vec3 vView;
      void main() {
        float rim = pow(1.0 - max(dot(vNormal, vView), 0.0), 2.4);
        float spec = pow(max(dot(reflect(-vView, vNormal), normalize(vec3(-0.4, 0.8, 0.6))), 0.0), 40.0);
        gl_FragColor = vec4(mix(uTint, vec3(1.0), 0.55) , rim * 0.7 + spec * 0.9);
      }`,
  });
  const sphere = new SphereGeometry(1, 32, 32);
  const layout: [number, number, number, number][] = [
    [-1.45, 0.75, -0.4, 0.16],
    [1.35, 1.05, -0.6, 0.11],
    [1.55, -0.55, 0.1, 0.2],
    [-1.25, -0.85, 0.3, 0.09],
    [0.55, 1.45, -0.9, 0.07],
    [-0.35, -1.35, -0.5, 0.12],
  ];
  for (const [x, y, z, r] of layout) {
    const bubble = new Mesh(sphere, material);
    bubble.position.set(x, y, z);
    bubble.scale.setScalar(r);
    bubble.userData.base = bubble.position.clone();
    group.add(bubble);
  }
  return { group, dispose: () => (sphere.dispose(), material.dispose()) };
}

export class ToothScene {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(28, 1, 0.1, 50);
  private tooth: Mesh;
  private pivot = new Group();
  private sparkles: Points;
  private shadow: Mesh;
  private bubbles: ReturnType<typeof createBubbles>;
  private uniforms: ReturnType<typeof createToothMaterial>["uniforms"];
  private keyLight: DirectionalLight;
  private progress = 0;
  private pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  private frame = 0;
  private running = false;
  private visible = true;
  private start = performance.now();
  private disposers: (() => void)[] = [];

  constructor(
    private canvas: HTMLCanvasElement,
    options: ToothSceneOptions = {},
  ) {
    const lowPower = options.lowPower ?? false;
    this.renderer = new WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, lowPower ? 1.5 : 2));
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    const pmrem = new PMREMGenerator(this.renderer);
    const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = environment;
    pmrem.dispose();

    this.camera.position.set(0, 0.1, 6.2);

    const geometry = createToothGeometry(lowPower ? 64 : 88);
    const { material, uniforms } = createToothMaterial();
    this.uniforms = uniforms;
    this.tooth = new Mesh(geometry, material);
    this.tooth.scale.setScalar(1.45);
    this.pivot.add(this.tooth);

    this.sparkles = createSparkles(geometry, lowPower ? 24 : 40);
    this.sparkles.scale.copy(this.tooth.scale);
    this.pivot.add(this.sparkles);
    this.scene.add(this.pivot);

    const shadowTexture = createShadowTexture();
    const shadowMaterial = new MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false });
    this.shadow = new Mesh(new PlaneGeometry(3, 3), shadowMaterial);
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.position.y = -1.42;
    this.scene.add(this.shadow);

    this.bubbles = createBubbles();
    this.scene.add(this.bubbles.group);

    this.keyLight = new DirectionalLight(0xffffff, 1.6);
    this.keyLight.position.set(-2.5, 3.5, 4);
    const rim = new DirectionalLight(new Color("#72d2da"), 1.4);
    rim.position.set(3, 1.5, -3);
    const warm = new DirectionalLight(new Color("#ecdcbc"), 0.6);
    warm.position.set(2, -2, 3);
    this.scene.add(this.keyLight, rim, warm);

    this.disposers.push(
      () => geometry.dispose(),
      () => material.dispose(),
      () => this.sparkles.geometry.dispose(),
      () => (this.sparkles.material as ShaderMaterial).dispose(),
      () => shadowTexture.dispose(),
      () => shadowMaterial.dispose(),
      () => this.shadow.geometry.dispose(),
      () => this.bubbles.dispose(),
      () => environment.dispose(),
    );

    const resizeObserver = new ResizeObserver(() => this.resize());
    resizeObserver.observe(canvas);
    this.disposers.push(() => resizeObserver.disconnect());

    const visibility = new IntersectionObserver(([entry]) => {
      this.visible = entry?.isIntersecting ?? true;
      if (this.visible) this.play();
    });
    visibility.observe(canvas);
    this.disposers.push(() => visibility.disconnect());

    const onPointer = (event: PointerEvent) => {
      this.pointer.tx = (event.clientX / window.innerWidth) * 2 - 1;
      this.pointer.ty = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    this.disposers.push(() => window.removeEventListener("pointermove", onPointer));

    const onVisibility = () => (document.hidden ? this.pause() : this.play());
    document.addEventListener("visibilitychange", onVisibility);
    this.disposers.push(() => document.removeEventListener("visibilitychange", onVisibility));

    this.resize();
  }

  /** 0 = stained, 1 = white and sparkling. */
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

  /** Renders one frame at a fixed time; used for still images and reduced motion. */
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
    // Keep the whole tooth in frame on tall, narrow screens.
    this.camera.position.z = this.camera.aspect < 0.8 ? 7.4 : 6.2;
    this.camera.updateProjectionMatrix();
    (this.sparkles.material as ShaderMaterial).uniforms.uPixelRatio.value = this.renderer.getPixelRatio();
    if (!this.running) this.render();
  }

  private render(fixedTime?: number) {
    const t = fixedTime ?? (performance.now() - this.start) / 1000;
    const p = this.progress;
    const whiten = smoothstep(0.12, 0.78, p);

    // Ease the pointer so the tooth leans gently towards the cursor.
    this.pointer.x += (this.pointer.tx - this.pointer.x) * 0.05;
    this.pointer.y += (this.pointer.ty - this.pointer.y) * 0.05;

    const float = Math.sin(t * 0.9) * 0.07;
    this.pivot.position.y = 0.12 + float;
    this.pivot.rotation.y = -0.55 + t * 0.12 + p * Math.PI * 1.15 + this.pointer.x * 0.25;
    this.pivot.rotation.x = 0.32 - p * 0.18 + this.pointer.y * 0.12;
    this.pivot.rotation.z = -0.08 + p * 0.1;

    this.uniforms.uWhiten.value = whiten;
    const sparkle = this.sparkles.material as ShaderMaterial;
    sparkle.uniforms.uTime.value = t;
    sparkle.uniforms.uStrength.value = smoothstep(0.55, 0.95, p);
    this.keyLight.intensity = 1.4 + whiten * 0.8;
    this.renderer.toneMappingExposure = 1.0 + whiten * 0.12;

    const shadowMaterial = this.shadow.material as MeshBasicMaterial;
    shadowMaterial.opacity = 0.75 - float * 1.5;
    this.shadow.scale.setScalar(1 - float * 0.6);

    for (const [i, bubble] of this.bubbles.group.children.entries()) {
      const base = bubble.userData.base as Vector3;
      bubble.position.set(
        base.x + Math.sin(t * 0.5 + i) * 0.08,
        base.y + Math.cos(t * 0.6 + i * 1.7) * 0.1 + p * 0.2,
        base.z,
      );
    }

    this.renderer.render(this.scene, this.camera);
  }
}
