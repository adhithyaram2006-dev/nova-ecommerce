import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Play, Pause, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { Product3DAssetConfig } from '../../types/productCustomization';
import { MOTION_3D, useMotionCapabilities } from '../../lib/motion';

export interface Product3DViewerProps {
  modelConfig: Product3DAssetConfig;
  productName: string;
  fallbackImage: string;
  activeVisualLabel?: string;
  scrollProgress?: number;
}

const _targetCameraPos = new THREE.Vector3();
const _targetOrbit = new THREE.Vector3(0, 0, 0);

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/**
 * Real GLB/GLTF 3D Product Viewer (lazy-loaded only when a product provides `model3d.src`).
 *
 * Features:
 * - Physical studio lighting (`RoomEnvironment` + 3-point warm/cool rig)
 * - Software-WebGL guard & adaptive pixel ratio
 * - Smooth exponentially-damped OrbitControls + camera reset transitions
 * - Subtle lighting shift coupled to camera azimuth
 * - Configuration-ready material override support
 * - Graceful fallback to product image on WebGL or asset error
 */
export const Product3DViewer: React.FC<Product3DViewerProps> = ({
  modelConfig,
  productName,
  fallbackImage,
  activeVisualLabel,
  scrollProgress = 0
}) => {
  const { reducedMotion, isCompactViewport } = useMotionCapabilities();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [loadPercent, setLoadPercent] = useState(0);
  const [autoRotate, setAutoRotate] = useState(
    Boolean(modelConfig.autoRotate && !reducedMotion)
  );

  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const defaultCameraPosRef = useRef<THREE.Vector3>(
    new THREE.Vector3(...(modelConfig.initialCameraPosition ?? [0, 0.35, 3.1]))
  );
  const transitionActiveRef = useRef(false);
  const modelRootRef = useRef<THREE.Object3D | null>(null);
  const requestRenderRef = useRef<() => void>(() => {});
  const autoRotateRef = useRef(autoRotate);
  const scrollProgressRef = useRef(scrollProgress);

  useEffect(() => {
    autoRotateRef.current = autoRotate && !reducedMotion;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotateRef.current;
      requestRenderRef.current();
    }
  }, [autoRotate, reducedMotion]);

  useEffect(() => {
    scrollProgressRef.current = scrollProgress;
    requestRenderRef.current();
  }, [scrollProgress]);

  // Apply configuration-driven material overrides smoothly when configuration changes
  useEffect(() => {
    const root = modelRootRef.current;
    if (!root || !modelConfig.materialOverrides) return;

    root.traverse(obj => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh || !mesh.material) return;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach(mat => {
        const override =
          modelConfig.materialOverrides?.[mat.name] ||
          modelConfig.materialOverrides?.['*'];
        if (!override) return;
        const stdMat = mat as THREE.MeshStandardMaterial;
        if (override.color && stdMat.color) {
          stdMat.color.set(override.color);
        }
        if (typeof override.metalness === 'number' && 'metalness' in stdMat) {
          stdMat.metalness = override.metalness;
        }
        if (typeof override.roughness === 'number' && 'roughness' in stdMat) {
          stdMat.roughness = override.roughness;
        }
        stdMat.needsUpdate = true;
      });
    });

    requestRenderRef.current();
  }, [modelConfig.materialOverrides]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let frameId = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    let pmremGenerator: THREE.PMREMGenerator | null = null;
    let envTarget: THREE.WebGLRenderTarget | null = null;
    let controls: OrbitControls | null = null;

    const isSoftwareGl = detectSoftwareWebGL();

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl && !isCompactViewport,
        alpha: true,
        powerPreference: 'high-performance'
      });
    } catch {
      setStatus('error');
      return;
    }

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isCompactViewport ? 1.5 : 2)
    );
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    pmremGenerator = new THREE.PMREMGenerator(renderer);
    envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();
    pmremGenerator = null;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    const initPos = modelConfig.initialCameraPosition ?? [0, 0.35, 3.1];
    defaultCameraPosRef.current.set(initPos[0], initPos[1], initPos[2]);
    camera.position.copy(defaultCameraPosRef.current);
    cameraRef.current = camera;

    // 3-point warm/cool studio rig
    const keyLight = new THREE.DirectionalLight(0xfff6ea, 1.45);
    keyLight.position.set(3.2, 4.5, 3.4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const hemiFill = new THREE.HemisphereLight(0xdbeafe, 0x262626, 0.75);
    scene.add(hemiFill);

    const rimLight = new THREE.DirectionalLight(0xc7d2fe, 0.85);
    rimLight.position.set(-3.5, 2.2, -3.0);
    scene.add(rimLight);

    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl && !reducedMotion;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 1.6;
    controls.maxDistance = 6.0;
    controls.minPolarAngle = Math.PI * 0.15;
    controls.maxPolarAngle = Math.PI * 0.82;
    controls.autoRotate = autoRotateRef.current && !isSoftwareGl;
    controls.autoRotateSpeed = modelConfig.autoRotateSpeed ?? 1.1;
    controlsRef.current = controls;

    // Cancel scripted camera reset if user takes manual control
    const handleControlStart = () => {
      transitionActiveRef.current = false;
    };
    controls.addEventListener('start', handleControlStart);

    // Subtle render loop (on-demand when idle, continuous while damping/autoRotate/transitioning)
    let renderBusy = false;
    let renderDirty = false;
    let lastTickTime = performance.now();

    const afterDraw = (cb: () => void) => {
      if (!renderer || disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const syncState = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (syncState === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame(now => {
        if (disposed || !renderer || !controls) return;
        renderDirty = false;

        const dt = Math.min(0.05, Math.max(0.001, (now - lastTickTime) / 1000));
        lastTickTime = now;

        // Smooth camera reset damping
        if (transitionActiveRef.current) {
          camera.position.x = THREE.MathUtils.damp(
            camera.position.x,
            _targetCameraPos.x,
            MOTION_3D.cameraDamping,
            dt
          );
          camera.position.y = THREE.MathUtils.damp(
            camera.position.y,
            _targetCameraPos.y,
            MOTION_3D.cameraDamping,
            dt
          );
          camera.position.z = THREE.MathUtils.damp(
            camera.position.z,
            _targetCameraPos.z,
            MOTION_3D.cameraDamping,
            dt
          );
          controls.target.lerp(_targetOrbit, 1 - Math.exp(-MOTION_3D.cameraDamping * dt));
          if (camera.position.distanceTo(_targetCameraPos) < 0.015) {
            camera.position.copy(_targetCameraPos);
            controls.target.copy(_targetOrbit);
            transitionActiveRef.current = false;
          } else {
            renderDirty = true;
          }
        }

        // Restrained lighting shift coupled to camera azimuth & scroll
        const azimuth = controls.getAzimuthalAngle();
        const scrollOffset = scrollProgressRef.current * 0.4;
        keyLight.position.x = Math.cos(azimuth * 0.35 + scrollOffset) * 3.8;
        keyLight.position.z = Math.sin(azimuth * 0.35 + scrollOffset) * 3.8 + 1.2;

        const controlsUpdated = controls.update();
        if (controlsUpdated || (controls.autoRotate && !isSoftwareGl)) {
          renderDirty = true;
        }

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    };

    requestRenderRef.current = requestRender;
    controls.addEventListener('change', requestRender);

    // Load real GLB/GLTF geometry
    const loader = new GLTFLoader();
    setStatus('loading');
    setLoadPercent(0);

    loader.load(
      modelConfig.src,
      gltf => {
        if (disposed) return;
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scale = 1.85 / maxDim;

        model.scale.setScalar(scale);
        model.position.sub(center.multiplyScalar(scale));

        model.traverse(child => {
          const mesh = child as THREE.Mesh;
          if (mesh.isMesh) {
            mesh.castShadow = !isSoftwareGl;
            mesh.receiveShadow = !isSoftwareGl;
          }
        });

        modelRootRef.current = model;
        scene.add(model);
        if (!isSoftwareGl && renderer) {
          renderer.compile(scene, camera);
        }
        setStatus('ready');
        requestRender();
      },
      progress => {
        if (disposed) return;
        if (progress.total > 0) {
          setLoadPercent(Math.min(99, Math.round((progress.loaded / progress.total) * 100)));
        }
      },
      () => {
        if (!disposed) {
          setStatus('error');
        }
      }
    );

    const resizeObserver = new ResizeObserver(entries => {
      if (disposed || !renderer) return;
      const entry = entries[0];
      if (!entry) return;
      const nextW = Math.max(1, entry.contentRect.width);
      const nextH = Math.max(1, entry.contentRect.height);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
      requestRender();
    });
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      controls?.removeEventListener('start', handleControlStart);
      controls?.removeEventListener('change', requestRender);
      controls?.dispose();
      envTarget?.dispose();
      if (modelRootRef.current) {
        modelRootRef.current.traverse(obj => {
          const mesh = obj as THREE.Mesh;
          if (mesh.isMesh) {
            mesh.geometry?.dispose();
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            mats.forEach(m => m?.dispose());
          }
        });
      }
      renderer?.dispose();
      container.innerHTML = '';
    };
  }, [modelConfig.src, modelConfig.autoRotateSpeed, isCompactViewport, reducedMotion]);

  const handleResetCamera = () => {
    _targetCameraPos.copy(defaultCameraPosRef.current);
    transitionActiveRef.current = true;
    requestRenderRef.current();
  };

  const handleZoom = (factor: number) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    _targetCameraPos
      .copy(cam.position)
      .sub(ctrl.target)
      .multiplyScalar(factor)
      .clampLength(ctrl.minDistance, ctrl.maxDistance)
      .add(ctrl.target);
    transitionActiveRef.current = true;
    requestRenderRef.current();
  };

  if (status === 'error') {
    return (
      <div className="relative aspect-square rounded-2xl overflow-hidden border border-[var(--border-color)] bg-neutral-100 dark:bg-neutral-800">
        <img
          src={fallbackImage}
          alt={productName}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div className="absolute bottom-3 left-3 bg-black/80 text-white text-xs px-3 py-1.5 rounded-lg">
          3D model unavailable · showing product studio view
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative aspect-square w-full rounded-2xl overflow-hidden border border-[var(--border-color)] bg-neutral-100 dark:bg-neutral-900">
        {/* Isolated WebGL mount container */}
        <div
          ref={mountRef}
          aria-label={`${productName} interactive 3D model viewer`}
          className="w-full h-full cursor-grab active:cursor-grabbing"
          style={{ touchAction: 'none' }}
        />

        {/* Minimal top label (solid/rgba surface — no backdrop-blur over WebGL) */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between pointer-events-none">
          <span className="bg-neutral-900/85 text-white px-3 py-1 rounded-lg text-[11px] font-medium tracking-wide">
            Interactive 3D Model
          </span>
          {activeVisualLabel && (
            <span className="bg-neutral-900/85 text-neutral-100 px-3 py-1 rounded-lg text-[11px] font-medium">
              {activeVisualLabel}
            </span>
          )}
        </div>

        {/* Loading indicator */}
        {status === 'loading' && (
          <div
            role="status"
            aria-live="polite"
            className="absolute inset-0 bg-neutral-100/90 dark:bg-neutral-900/90 flex flex-col items-center justify-center gap-3"
          >
            <div className="w-8 h-8 rounded-full border-2 border-[var(--text-primary)] border-t-transparent animate-spin" />
            <span className="text-xs font-medium text-[var(--text-primary)] tabular-nums">
              Loading 3D geometry {loadPercent > 0 ? `${loadPercent}%` : ''}
            </span>
          </div>
        )}
      </div>

      {/* Tactile 3D Viewport Controls */}
      <div
        className="flex items-center justify-between bg-[var(--surface-color)] p-2 rounded-2xl border border-[var(--border-color)]"
        role="toolbar"
        aria-label="3D model controls"
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAutoRotate(prev => !prev)}
            disabled={reducedMotion}
            aria-pressed={autoRotate}
            className={`px-3 py-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors ${
              autoRotate && !reducedMotion
                ? 'bg-[var(--text-primary)] text-[var(--bg-color)] border-[var(--text-primary)]'
                : 'border-[var(--border-color)] text-[var(--text-primary)] hover:bg-neutral-100 dark:hover:bg-neutral-800'
            } disabled:opacity-40`}
          >
            {autoRotate && !reducedMotion ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
            <span>{autoRotate && !reducedMotion ? 'Pause' : 'Auto Rotate'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleZoom(0.82)}
            aria-label="Zoom in 3D model"
            className="p-2 rounded-xl border border-[var(--border-color)] text-[var(--text-primary)] hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => handleZoom(1.22)}
            aria-label="Zoom out 3D model"
            className="p-2 rounded-xl border border-[var(--border-color)] text-[var(--text-primary)] hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleResetCamera}
          className="px-3 py-2 rounded-xl border border-[var(--border-color)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-1.5 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Camera</span>
        </button>
      </div>
    </div>
  );
};

export default Product3DViewer;
