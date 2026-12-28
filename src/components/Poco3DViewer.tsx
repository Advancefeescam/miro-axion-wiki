import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import lockscreenUrl from "../assets/screens/lockscreen.webp";
import homeScreenUrl from "../assets/screens/home.webp";
import drawerScreenUrl from "../assets/screens/drawer.webp";
import quickSettingsUrl from "../assets/screens/quicksettings.webp";
import aboutScreenUrl from "../assets/screens/about.webp";

export type ScreenPreset = "lockscreen" | "home" | "drawer" | "quicksettings" | "about";
export type FinishPreset = "black" | "yellow";

export interface DevicePose {
  screen: ScreenPreset;
  /** Y-axis rotation in radians (0 = front, Math.PI = rear camera island) */
  yaw: number;
  /** Subtle X-axis pitch in radians */
  pitch: number;
  /** Camera Z distance */
  distance: number;
}

interface Poco3DViewerProps {
  poses: DevicePose[];
  activeIndex: number;
  finish: FinishPreset;
  scrollTRef: React.MutableRefObject<number>;
  ariaLabel: string;
}

export const SCREEN_SOURCES: Record<ScreenPreset, { src: string; label: string }> = {
  lockscreen: { src: lockscreenUrl, label: "Lockscreen" },
  home: { src: homeScreenUrl, label: "Home screen" },
  drawer: { src: drawerScreenUrl, label: "App drawer" },
  quicksettings: { src: quickSettingsUrl, label: "Quick Settings" },
  about: { src: aboutScreenUrl, label: "Device specifications" },
};

// Authentic linear RGB values extracted from poco_f7_ultra_ultimate.glb
const FINISH_COLORS: Record<
  string,
  { black: [number, number, number]; yellow: [number, number, number]; yellowRoughness?: number }
> = {
  Back_Panel: {
    black: [0.04, 0.04, 0.04],
    yellow: [0.871, 0.558, 0.093],
    yellowRoughness: 0.4,
  },
  Back_Cam_Border_03: {
    black: [0.356, 0.15, 0.048],
    yellow: [0.761, 0.565, 0.175],
  },
  BP_Logo: {
    black: [0.246, 0.246, 0.246],
    yellow: [0.051, 0.051, 0.051],
  },
  Back_Panel_Detail_01: {
    black: [0.044, 0.044, 0.044],
    yellow: [0.871, 0.539, 0.093],
  },
  Back_Panel_Detail_02: {
    black: [0.019, 0.019, 0.019],
    yellow: [0.791, 0.515, 0.068],
    yellowRoughness: 0.4,
  },
  Back_Panel_Detail_03: {
    black: [0.045, 0.045, 0.045],
    yellow: [0.956, 0.624, 0.114],
    yellowRoughness: 0.38,
  },
  Back_Panel_Detail_04: {
    black: [0.058, 0.058, 0.058],
    yellow: [0.791, 0.558, 0.068],
  },
  Back_Panel_Detail_05: {
    black: [0.019, 0.019, 0.019],
    yellow: [0.791, 0.515, 0.068],
    yellowRoughness: 0.4,
  },
  Back_Panel_Detail_06: {
    black: [0.019, 0.019, 0.019],
    yellow: [0.791, 0.558, 0.068],
  },
};

function smoothstep(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
}

export function Poco3DViewer({
  poses,
  activeIndex,
  finish,
  scrollTRef,
  ariaLabel,
}: Poco3DViewerProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "fallback">("loading");

  const screenMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const finishMeshesRef = useRef<Map<string, THREE.MeshStandardMaterial>>(new Map());
  const texturesRef = useRef<Partial<Record<ScreenPreset, THREE.Texture>>>({});
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const currentScreenRef = useRef<ScreenPreset>(poses[activeIndex]?.screen ?? "lockscreen");

  const posesRef = useRef(poses);
  posesRef.current = poses;
  const activeIndexRef = useRef(activeIndex);
  activeIndexRef.current = activeIndex;
  const finishRef = useRef<FinishPreset>(finish);
  finishRef.current = finish;

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setStatus("fallback");
      return;
    }

    rendererRef.current = renderer;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const width = container.clientWidth || 440;
    const height = container.clientHeight || 620;
    renderer.setSize(width, height, false);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.05).texture;
    scene.environment = envTex;

    const initialPose = posesRef.current[0];
    const camera = new THREE.PerspectiveCamera(26, width / height, 0.05, 50);
    camera.position.set(0, 0.004, initialPose.distance);
    camera.lookAt(0, 0, 0);

    // Calm studio 3-point lighting highlighting the brushed rails & circular camera island
    const keyLight = new THREE.DirectionalLight(0xfff5ec, 0.9);
    keyLight.position.set(2.3, 2.2, 1.4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe8c4a8, 0.8);
    rimLight.position.set(-2.4, 1.4, -1.6);
    scene.add(rimLight);

    const backFill = new THREE.DirectionalLight(0xdce8f8, 0.56);
    backFill.position.set(1.5, -0.9, -2.3);
    scene.add(backFill);

    const pivotGroup = new THREE.Group();
    scene.add(pivotGroup);

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let curYaw = initialPose.yaw;
    let curPitch = initialPose.pitch;
    let curDist = initialPose.distance;
    let entrance = prefersReduced ? 1 : 0;

    let disposed = false;
    let isVisible = true;
    let rafId = 0;
    let lastTime = performance.now();

    const applyScreen = (preset: ScreenPreset) => {
      if (currentScreenRef.current === preset && screenMatRef.current?.map) return;
      currentScreenRef.current = preset;
      const mat = screenMatRef.current;
      const tex = texturesRef.current[preset];
      if (mat && tex) {
        mat.map = tex;
        mat.needsUpdate = true;
      }
    };

    const animate = (now: number) => {
      if (disposed) return;
      rafId = window.requestAnimationFrame(animate);
      if (document.hidden || !isVisible) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (entrance < 1) {
        entrance = Math.min(1, entrance + dt * 1.25);
      }
      const easeOut = 1 - Math.pow(1 - entrance, 3);

      const list = posesRef.current;
      const maxIdx = Math.max(0, list.length - 1);

      let targetYaw: number;
      let targetPitch: number;
      let targetDist: number;
      let targetScreen: ScreenPreset;

      if (prefersReduced) {
        const p = list[Math.min(maxIdx, Math.max(0, activeIndexRef.current))];
        targetYaw = p.yaw;
        targetPitch = p.pitch;
        targetDist = p.distance;
        targetScreen = p.screen;
        curYaw = targetYaw;
        curPitch = targetPitch;
        curDist = targetDist;
      } else {
        // Continuous pixel-by-pixel scroll interpolation across all chapter keyframes
        const t = Math.max(0, Math.min(maxIdx, scrollTRef.current));
        const i = Math.floor(t);
        const j = Math.min(maxIdx, i + 1);
        const u = smoothstep(t - i);

        const a = list[i];
        const b = list[j];
        targetYaw = a.yaw + (b.yaw - a.yaw) * u;
        targetPitch = a.pitch + (b.pitch - a.pitch) * u;
        targetDist = a.distance + (b.distance - a.distance) * u;
        targetScreen = list[Math.round(t)].screen;

        const damp = 1 - Math.exp(-9.5 * dt);
        curYaw += (targetYaw - curYaw) * damp;
        curPitch += (targetPitch - curPitch) * damp;
        curDist += (targetDist - curDist) * damp;
      }

      applyScreen(targetScreen);

      pivotGroup.rotation.y = curYaw;
      pivotGroup.rotation.x = curPitch;
      pivotGroup.position.y = -(1 - easeOut) * 0.018;

      camera.position.z = curDist;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };
    rafId = window.requestAnimationFrame(animate);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: "180px 0px" },
    );
    intersectionObserver.observe(container);

    const texLoader = new THREE.TextureLoader();
    const loadScreenTex = (preset: ScreenPreset, onReady?: (t: THREE.Texture) => void) => {
      const cached = texturesRef.current[preset];
      if (cached) {
        onReady?.(cached);
        return;
      }
      texLoader.load(
        SCREEN_SOURCES[preset].src,
        (tex) => {
          if (disposed) {
            tex.dispose();
            return;
          }
          tex.flipY = false;
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
          renderer.initTexture(tex);
          texturesRef.current[preset] = tex;
          onReady?.(tex);
        },
        undefined,
        () => {
          // Ignore individual texture load errors
        },
      );
    };

    const gltfLoader = new GLTFLoader();
    gltfLoader.load(
      "./assets/poco_f7_ultra_ultimate.glb",
      (gltf) => {
        if (disposed) return;
        const root = gltf.scene;
        const box = new THREE.Box3().setFromObject(root);
        const center = box.getCenter(new THREE.Vector3());
        root.position.sub(center);

        root.traverse((obj) => {
          if (!(obj instanceof THREE.Mesh)) return;
          const mat = obj.material;
          if (!(mat instanceof THREE.MeshStandardMaterial)) return;

          // Glare-free unlit OLED display shader
          if (mat.name === "BASE_Screen" || obj.name === "Front_Screen") {
            const unlitScreen = new THREE.MeshBasicMaterial({
              color: 0xffffff,
              toneMapped: false,
            });
            obj.material = unlitScreen;
            screenMatRef.current = unlitScreen;
            return;
          }

          if (
            mat.name === "BASE_Front_Panel" ||
            obj.name === "Front_Screen_Display" ||
            obj.name === "Front_Screen_Border"
          ) {
            const bezelMat = mat.clone();
            bezelMat.roughness = 0.26;
            bezelMat.envMapIntensity = 0.22;
            obj.material = bezelMat;
            return;
          }

          if (mat.name === "BASE_Glass" && obj.name === "Front_Cam_Glass") {
            const camGlass = mat.clone();
            camGlass.roughness = 0.24;
            camGlass.envMapIntensity = 0.24;
            obj.material = camGlass;
            return;
          }

          if (FINISH_COLORS[obj.name]) {
            const cloned = mat.clone();
            obj.material = cloned;
            finishMeshesRef.current.set(obj.name, cloned);
          }
        });

        pivotGroup.add(root);

        if (finishRef.current === "yellow") {
          finishMeshesRef.current.forEach((mat, meshName) => {
            const spec = FINISH_COLORS[meshName];
            if (!spec) return;
            mat.color.setRGB(
              spec.yellow[0],
              spec.yellow[1],
              spec.yellow[2],
              THREE.LinearSRGBColorSpace,
            );
            if (spec.yellowRoughness !== undefined) mat.roughness = spec.yellowRoughness;
            mat.needsUpdate = true;
          });
        }

        (["lockscreen", "home", "drawer", "quicksettings", "about"] as ScreenPreset[]).forEach(
          (preset) => {
            loadScreenTex(preset, (tex) => {
              if (screenMatRef.current && currentScreenRef.current === preset) {
                screenMatRef.current.map = tex;
                screenMatRef.current.needsUpdate = true;
              }
            });
          },
        );

        setStatus("ready");
      },
      undefined,
      () => {
        if (!disposed) {
          setStatus("fallback");
        }
      },
    );

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(200, Math.floor(entry.contentRect.width));
      const h = Math.max(240, Math.floor(entry.contentRect.height));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      Object.values(texturesRef.current).forEach((t) => t?.dispose());
      texturesRef.current = {};
      finishMeshesRef.current.clear();
      screenMatRef.current?.dispose();
      screenMatRef.current = null;
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      rendererRef.current = null;
    };
  }, [scrollTRef]);

  // Swap Black vs POCO Yellow hardware finish
  useEffect(() => {
    finishMeshesRef.current.forEach((mat, meshName) => {
      const spec = FINISH_COLORS[meshName];
      if (!spec) return;
      const rgb = finish === "yellow" ? spec.yellow : spec.black;
      mat.color.setRGB(rgb[0], rgb[1], rgb[2], THREE.LinearSRGBColorSpace);
      if (spec.yellowRoughness !== undefined) {
        mat.roughness = finish === "yellow" ? spec.yellowRoughness : 0.3;
      }
      mat.needsUpdate = true;
    });
  }, [finish]);

  const fallbackScreen = poses[activeIndex]?.screen ?? "lockscreen";

  if (status === "fallback") {
    return (
      <div className="poco2d-fallback">
        <div className="poco2d-bezel">
          <div className="poco2d-cutout" aria-hidden="true" />
          <img
            src={SCREEN_SOURCES[fallbackScreen].src}
            alt={ariaLabel}
            width={720}
            height={1600}
            className="poco2d-screen"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="poco3d-composite">
      {status !== "ready" && (
        <div className="poco2d-fallback poco2d-fallback--poster" aria-hidden="true">
          <div className="poco2d-bezel">
            <div className="poco2d-cutout" />
            <img
              src={SCREEN_SOURCES[fallbackScreen].src}
              alt=""
              width={720}
              height={1600}
              className="poco2d-screen"
            />
          </div>
        </div>
      )}
      <div
        ref={hostRef}
        id="poco-3d-canvas"
        className={`poco3d-stage ${status === "ready" ? "poco3d-stage--ready" : ""}`}
        role="img"
        aria-label={ariaLabel}
      />
    </div>
  );
}
