import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  RotateCcw,
  Maximize2,
  X,
  RotateCw,
  AlertTriangle
} from 'lucide-react';
import {
  preload360Frames,
  Preload360Controller,
  Preload360Progress
} from '../../lib/product-configurator/preload360Frames';
import { overlayBackdropVariants, useMotionCapabilities } from '../../lib/motion';

export interface Product360ViewerProps {
  frames: string[];
  productName: string;
  initialFrame?: number;
  autoRotate?: boolean;
  rotationSpeed?: number; // milliseconds per frame step
  showControls?: boolean;
  frameLabels?: Record<number, string>;
  activeVisualLabel?: string;
}

const DEAD_ZONE_PX = 4;

export const Product360Viewer: React.FC<Product360ViewerProps> = ({
  frames,
  productName,
  initialFrame = 0,
  autoRotate = false,
  rotationSpeed = 140,
  showControls = true,
  frameLabels,
  activeVisualLabel
}) => {
  const { reducedMotion } = useMotionCapabilities();
  const totalFrames = frames.length;
  const safeInitialFrame =
    totalFrames > 0 ? ((initialFrame % totalFrames) + totalFrames) % totalFrames : 0;

  const [currentFrame, setCurrentFrame] = useState<number>(safeInitialFrame);
  const [isPlaying, setIsPlaying] = useState<boolean>(() => autoRotate && !reducedMotion);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isDraggingUI, setIsDraggingUI] = useState<boolean>(false);
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);

  useEffect(() => {
    if (reducedMotion && isPlaying) {
      setIsPlaying(false);
    }
  }, [reducedMotion, isPlaying]);
  const [preloadState, setPreloadState] = useState<Preload360Progress>(() => ({
    totalFrames,
    loadedCount: 0,
    failedIndices: new Set<number>(),
    loadedIndices: new Set<number>(),
    initialFrameLoaded: false,
    isComplete: totalFrames === 0
  }));

  const stageRef = useRef<HTMLDivElement | null>(null);
  const fullscreenCloseBtnRef = useRef<HTMLButtonElement | null>(null);
  const preloaderRef = useRef<Preload360Controller | null>(null);
  const currentFrameRef = useRef<number>(safeInitialFrame);

  // High-frequency pointer and momentum state stored in refs to avoid excess re-renders
  const pointerStateRef = useRef<{
    isDragging: boolean;
    pointerId: number | null;
    startX: number;
    lastX: number;
    accumulatedDelta: number;
    passedDeadZone: boolean;
    velocityPxPerMs: number;
    lastMoveTime: number;
    momentumRafId: number | null;
  }>({
    isDragging: false,
    pointerId: null,
    startX: 0,
    lastX: 0,
    accumulatedDelta: 0,
    passedDeadZone: false,
    velocityPxPerMs: 0,
    lastMoveTime: 0,
    momentumRafId: null
  });

  useEffect(() => {
    currentFrameRef.current = currentFrame;
  }, [currentFrame]);

  const stopMomentum = useCallback(() => {
    if (pointerStateRef.current.momentumRafId !== null) {
      window.cancelAnimationFrame(pointerStateRef.current.momentumRafId);
      pointerStateRef.current.momentumRafId = null;
    }
  }, []);

  // Preload frames progressively when `frames` array changes
  useEffect(() => {
    stopMomentum();
    const nextSafeInitial =
      frames.length > 0 ? ((initialFrame % frames.length) + frames.length) % frames.length : 0;

    setCurrentFrame(nextSafeInitial);
    currentFrameRef.current = nextSafeInitial;

    if (frames.length === 0) {
      setPreloadState({
        totalFrames: 0,
        loadedCount: 0,
        failedIndices: new Set(),
        loadedIndices: new Set(),
        initialFrameLoaded: false,
        isComplete: true
      });
      return;
    }

    const controller = preload360Frames(frames, nextSafeInitial, {
      onProgress: progress => {
        setPreloadState(progress);
      },
      onComplete: progress => {
        setPreloadState(progress);
      }
    });

    preloaderRef.current = controller;

    return () => {
      stopMomentum();
      controller.abort();
      preloaderRef.current = null;
    };
  }, [frames, initialFrame, stopMomentum]);

  const stepFrame = useCallback(
    (deltaSteps: number) => {
      if (totalFrames <= 1 || deltaSteps === 0) return;
      setCurrentFrame(prev => {
        const next = ((prev + deltaSteps) % totalFrames + totalFrames) % totalFrames;
        currentFrameRef.current = next;
        preloaderRef.current?.prioritizeAroundFrame(next);
        return next;
      });
    },
    [totalFrames]
  );

  // Auto-rotation interval
  useEffect(() => {
    if (!isPlaying || totalFrames <= 1 || isDraggingUI) return;
    const intervalMs = Math.max(40, rotationSpeed);
    const id = window.setInterval(() => {
      stepFrame(1);
    }, intervalMs);

    return () => window.clearInterval(id);
  }, [isPlaying, totalFrames, rotationSpeed, isDraggingUI, stepFrame]);

  // Escape key handler for Fullscreen modal + focus management
  useEffect(() => {
    if (!isFullscreen) return;
    fullscreenCloseBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setIsFullscreen(false);
        stageRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen]);

  // Calculate dynamic pixels-per-frame based on stage width
  const getPixelsPerFrame = useCallback(() => {
    const width = stageRef.current?.clientWidth || 420;
    // Full horizontal drag across ~75% of container rotates 360 degrees
    return Math.max(8, Math.round((width * 0.75) / Math.max(1, totalFrames)));
  }, [totalFrames]);

  const startMomentum = useCallback(
    (initialVelocityPxPerMs: number) => {
      stopMomentum();
      if (totalFrames <= 1 || Math.abs(initialVelocityPxPerMs) < 0.35) return;

      let velocity = initialVelocityPxPerMs;
      let remainderPx = 0;
      let lastTime = performance.now();
      const pxPerFrame = getPixelsPerFrame();

      const tick = (now: number) => {
        const dt = Math.min(32, now - lastTime);
        lastTime = now;

        remainderPx += velocity * dt;
        velocity *= 0.92; // smooth friction decay

        if (Math.abs(remainderPx) >= pxPerFrame) {
          const frameSteps = Math.trunc(remainderPx / pxPerFrame);
          remainderPx -= frameSteps * pxPerFrame;
          stepFrame(frameSteps);
        }

        if (Math.abs(velocity) >= 0.08) {
          pointerStateRef.current.momentumRafId = window.requestAnimationFrame(tick);
        } else {
          pointerStateRef.current.momentumRafId = null;
        }
      };

      pointerStateRef.current.momentumRafId = window.requestAnimationFrame(tick);
    },
    [getPixelsPerFrame, stepFrame, stopMomentum, totalFrames]
  );

  // Unified Pointer Event Handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (totalFrames <= 1) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    stopMomentum();
    setIsPlaying(false);
    setHasInteracted(true);
    setIsDraggingUI(true);

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unsupported in synthetic test events
    }

    pointerStateRef.current = {
      isDragging: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      lastX: e.clientX,
      accumulatedDelta: 0,
      passedDeadZone: false,
      velocityPxPerMs: 0,
      lastMoveTime: performance.now(),
      momentumRafId: null
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const ps = pointerStateRef.current;
    if (!ps.isDragging || ps.pointerId !== e.pointerId || totalFrames <= 1) return;

    const now = performance.now();
    const dx = e.clientX - ps.lastX;
    const totalFromStart = Math.abs(e.clientX - ps.startX);

    if (!ps.passedDeadZone) {
      if (totalFromStart < DEAD_ZONE_PX) return;
      ps.passedDeadZone = true;
    }

    const dt = Math.max(1, now - ps.lastMoveTime);
    ps.velocityPxPerMs = 0.7 * (dx / dt) + 0.3 * ps.velocityPxPerMs;
    ps.lastX = e.clientX;
    ps.lastMoveTime = now;
    ps.accumulatedDelta += dx;

    const pxPerFrame = getPixelsPerFrame();
    if (Math.abs(ps.accumulatedDelta) >= pxPerFrame) {
      const steps = Math.trunc(ps.accumulatedDelta / pxPerFrame);
      ps.accumulatedDelta -= steps * pxPerFrame;
      stepFrame(steps);
    }
  };

  const finishPointerDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const ps = pointerStateRef.current;
    if (!ps.isDragging || ps.pointerId !== e.pointerId) return;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }

    const releaseVelocity = ps.velocityPxPerMs;
    ps.isDragging = false;
    ps.pointerId = null;
    ps.accumulatedDelta = 0;
    setIsDraggingUI(false);

    if (ps.passedDeadZone && Math.abs(releaseVelocity) >= 0.35) {
      startMomentum(releaseVelocity);
    }
  };

  // Keyboard navigation on viewer stage
  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (totalFrames <= 1) return;

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stopMomentum();
      setIsPlaying(false);
      setHasInteracted(true);
      stepFrame(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stopMomentum();
      setIsPlaying(false);
      setHasInteracted(true);
      stepFrame(-1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      stopMomentum();
      setIsPlaying(false);
      setCurrentFrame(safeInitialFrame);
    } else if (e.key === ' ') {
      e.preventDefault();
      stopMomentum();
      setIsPlaying(prev => !prev);
    }
  };

  // Resolve display frame source with automatic fallback to nearest loaded frame if one failed
  const resolveDisplayFrameIndex = (): number | null => {
    if (totalFrames === 0) return null;
    if (!preloadState.failedIndices.has(currentFrame)) {
      return currentFrame;
    }
    for (let offset = 1; offset < totalFrames; offset++) {
      const forward = (currentFrame + offset) % totalFrames;
      if (!preloadState.failedIndices.has(forward)) return forward;
      const backward = (currentFrame - offset + totalFrames) % totalFrames;
      if (!preloadState.failedIndices.has(backward)) return backward;
    }
    return null;
  };

  const displayFrameIndex = resolveDisplayFrameIndex();
  const displaySrc = displayFrameIndex !== null ? frames[displayFrameIndex] : null;
  const allFramesFailed =
    totalFrames === 0 || preloadState.failedIndices.size >= totalFrames;

  const angleDegrees =
    totalFrames > 0 ? Math.round((currentFrame / totalFrames) * 360) : 0;

  const preloadPercent =
    totalFrames > 0 ? Math.round((preloadState.loadedCount / totalFrames) * 100) : 100;

  const currentFrameCallout = frameLabels?.[currentFrame];

  const renderViewerStage = (inFullscreenModal = false) => (
    <div
      ref={inFullscreenModal ? undefined : stageRef}
      role="region"
      tabIndex={0}
      aria-roledescription="360 degree interactive product viewer"
      aria-label={`${productName} 360 degree viewer. Frame ${currentFrame + 1} of ${totalFrames} (${angleDegrees} degrees). Use Left and Right arrow keys or drag horizontally to rotate.`}
      onKeyDown={handleStageKeyDown}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishPointerDrag}
      onPointerCancel={finishPointerDrag}
      style={{ touchAction: 'pan-y' }}
      className={`relative select-none overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-800/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text-primary)] ${
        inFullscreenModal
          ? 'w-full max-w-4xl aspect-square max-h-[78vh]'
          : 'aspect-square w-full'
      } ${
        totalFrames > 1
          ? isDraggingUI
            ? 'cursor-grabbing'
            : 'cursor-grab'
          : 'cursor-default'
      }`}
    >
      {/* Top Status & Angle Pill */}
      <div className="absolute top-3.5 left-3.5 right-3.5 z-10 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-2 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md px-3 py-1.5 rounded-full border border-neutral-200 dark:border-neutral-700 shadow-sm">
          <RotateCw
            className={`w-3.5 h-3.5 text-[var(--text-primary)] ${
              isPlaying ? 'animate-spin' : ''
            }`}
          />
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-primary)]">
            360° View
          </span>
          <span className="text-[11px] font-mono text-[var(--text-secondary)]">
            {angleDegrees}° · {currentFrame + 1}/{Math.max(1, totalFrames)}
          </span>
        </div>

        {activeVisualLabel && (
          <span className="bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md px-3 py-1 rounded-full border border-neutral-200 dark:border-neutral-700 text-[11px] font-medium text-[var(--text-primary)] shadow-sm">
            {activeVisualLabel}
          </span>
        )}
      </div>

      {/* Main Frame Image or Fallback/Loading State */}
      {allFramesFailed ? (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-[var(--text-secondary)] space-y-2">
          <AlertTriangle className="w-8 h-8 text-amber-500" />
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            360° visual frames unavailable
          </p>
          <p className="text-xs">Unable to load the 360° image sequence for {productName}.</p>
        </div>
      ) : (
        <>
          {displaySrc && (
            <img
              src={displaySrc}
              alt={`${productName} — 360° angle ${angleDegrees}° (frame ${
                currentFrame + 1
              } of ${totalFrames})`}
              draggable={false}
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover pointer-events-none select-none"
            />
          )}

          {/* Initial Frame Loading Overlay */}
          {!preloadState.initialFrameLoaded && (
            <div
              role="status"
              aria-live="polite"
              className="absolute inset-0 bg-neutral-100/80 dark:bg-neutral-900/80 backdrop-blur-sm flex flex-col items-center justify-center gap-2"
            >
              <div className="w-8 h-8 rounded-full border-2 border-[var(--text-primary)] border-t-transparent animate-spin" />
              <span className="text-xs font-medium text-[var(--text-primary)]">
                Loading 360° view ({preloadPercent}%)
              </span>
            </div>
          )}
        </>
      )}

      {/* Optional Frame Callout Caption */}
      {currentFrameCallout && !allFramesFailed && (
        <div className="absolute bottom-14 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
          <span className="bg-black/75 text-white text-xs font-medium px-3.5 py-1.5 rounded-full backdrop-blur-md shadow-md whitespace-nowrap">
            {currentFrameCallout}
          </span>
        </div>
      )}

      {/* Drag Hint Banner */}
      {!hasInteracted && totalFrames > 1 && !allFramesFailed && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
          <div className="bg-black/70 text-white text-xs font-medium px-4 py-1.5 rounded-full backdrop-blur-md flex items-center gap-2 shadow-md whitespace-nowrap">
            <RotateCw className="w-3.5 h-3.5" />
            <span>Drag horizontally or use arrow keys to rotate</span>
          </div>
        </div>
      )}

      {/* Progressive Background Preload Bar */}
      {!preloadState.isComplete && preloadState.initialFrameLoaded && (
        <div
          className="absolute bottom-0 inset-x-0 h-1 bg-neutral-200 dark:bg-neutral-700 overflow-hidden"
          aria-hidden="true"
        >
          <div
            className="h-full bg-[var(--text-primary)] transition-all duration-150"
            style={{ width: `${preloadPercent}%` }}
          />
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-3">
      {renderViewerStage(false)}

      {/* Interactive Controls Bar */}
      {showControls && totalFrames > 0 && (
        <div
          className="flex flex-wrap items-center justify-between gap-2 bg-[var(--surface-color)] p-2.5 rounded-2xl border border-[var(--border-color)]"
          role="toolbar"
          aria-label="360 viewer controls"
        >
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                stopMomentum();
                setIsPlaying(false);
                setHasInteracted(true);
                stepFrame(-1);
              }}
              disabled={totalFrames <= 1}
              aria-label="Previous 360 frame"
              className="p-2 rounded-xl border border-[var(--border-color)] text-[var(--text-primary)] hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                stopMomentum();
                setHasInteracted(true);
                setIsPlaying(prev => !prev);
              }}
              disabled={totalFrames <= 1}
              aria-pressed={isPlaying}
              aria-label={isPlaying ? 'Pause auto-rotation' : 'Start auto-rotation'}
              className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                isPlaying
                  ? 'bg-[var(--text-primary)] text-[var(--bg-color)] border-[var(--text-primary)]'
                  : 'border-[var(--border-color)] text-[var(--text-primary)] hover:bg-neutral-100 dark:hover:bg-neutral-800'
              } disabled:opacity-40`}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Pause' : 'Auto Rotate'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                stopMomentum();
                setIsPlaying(false);
                setHasInteracted(true);
                stepFrame(1);
              }}
              disabled={totalFrames <= 1}
              aria-label="Next 360 frame"
              className="p-2 rounded-xl border border-[var(--border-color)] text-[var(--text-primary)] hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-40 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                stopMomentum();
                setIsPlaying(false);
                setCurrentFrame(safeInitialFrame);
              }}
              disabled={currentFrame === safeInitialFrame && !isPlaying}
              aria-label="Reset to starting angle"
              className="px-3 py-2 rounded-xl border border-[var(--border-color)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-40 flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>

            <button
              type="button"
              onClick={() => setIsFullscreen(true)}
              aria-label="Open 360 viewer in fullscreen"
              className="px-3 py-2 rounded-xl border border-[var(--border-color)] text-xs font-medium text-[var(--text-primary)] hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-1.5 transition-colors"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Fullscreen</span>
            </button>
          </div>
        </div>
      )}

      {/* Accessible Fullscreen Modal */}
      <AnimatePresence>
        {isFullscreen && (
          <motion.div
            key="360-fullscreen"
            variants={overlayBackdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            role="dialog"
            aria-modal="true"
            aria-label={`${productName} 360 degree fullscreen viewer`}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-6"
          >
            <div className="w-full max-w-4xl flex items-center justify-between mb-4 text-white">
              <div>
                <h3 className="text-base font-bold">{productName} — 360° Interactive View</h3>
                <p className="text-xs text-neutral-400">
                  Drag horizontally or use Left/Right arrow keys · Press Escape to exit
                </p>
              </div>
              <button
                ref={fullscreenCloseBtnRef}
                type="button"
                onClick={() => {
                  setIsFullscreen(false);
                  stageRef.current?.focus();
                }}
                aria-label="Close fullscreen 360 viewer"
                className="p-2.5 rounded-full bg-neutral-800 text-white hover:bg-neutral-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {renderViewerStage(true)}

            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  stopMomentum();
                  setIsPlaying(false);
                  stepFrame(-1);
                }}
                aria-label="Previous angle"
                className="p-2.5 rounded-xl bg-neutral-800 text-white hover:bg-neutral-700"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsPlaying(prev => !prev)}
                aria-pressed={isPlaying}
                className="px-4 py-2.5 rounded-xl bg-white text-neutral-900 text-xs font-semibold flex items-center gap-1.5"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? 'Pause' : 'Auto Rotate'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  stopMomentum();
                  setIsPlaying(false);
                  setCurrentFrame(safeInitialFrame);
                }}
                className="px-3.5 py-2.5 rounded-xl bg-neutral-800 text-white text-xs font-medium hover:bg-neutral-700 flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  stopMomentum();
                  setIsPlaying(false);
                  stepFrame(1);
                }}
                aria-label="Next angle"
                className="p-2.5 rounded-xl bg-neutral-800 text-white hover:bg-neutral-700"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Product360Viewer;
