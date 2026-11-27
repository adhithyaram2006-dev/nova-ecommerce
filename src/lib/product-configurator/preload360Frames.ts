export interface Preload360Progress {
  totalFrames: number;
  loadedCount: number;
  failedIndices: Set<number>;
  loadedIndices: Set<number>;
  initialFrameLoaded: boolean;
  isComplete: boolean;
}

export interface Preload360Callbacks {
  onInitialFrameReady?: (frameIndex: number) => void;
  onProgress?: (progress: Preload360Progress) => void;
  onComplete?: (progress: Preload360Progress) => void;
}

export interface Preload360Controller {
  abort: () => void;
  prioritizeAroundFrame: (centerFrameIndex: number) => void;
}

/**
 * Generates a prioritized load order starting at `startIndex`,
 * alternating outward (+1, -1, +2, -2, ...) so nearby rotation frames load first.
 */
export function buildRadialFrameOrder(totalFrames: number, startIndex: number): number[] {
  if (totalFrames <= 0) return [];
  const safeStart = ((startIndex % totalFrames) + totalFrames) % totalFrames;
  const order: number[] = [safeStart];
  const visited = new Set<number>([safeStart]);

  for (let offset = 1; offset < totalFrames; offset++) {
    const forward = (safeStart + offset) % totalFrames;
    if (!visited.has(forward)) {
      order.push(forward);
      visited.add(forward);
    }

    const backward = (safeStart - offset + totalFrames) % totalFrames;
    if (!visited.has(backward)) {
      order.push(backward);
      visited.add(backward);
    }

    if (visited.size === totalFrames) break;
  }

  return order;
}

/**
 * Progressively preloads a 360° image sequence without blocking initial page render:
 * 1. Immediately loads the initial frame.
 * 2. Preloads nearby radial neighbors first.
 * 3. Uses bounded concurrency (max 3 simultaneous image fetches) for remaining frames.
 * 4. Cleans up all active Image listeners on abort.
 */
export function preload360Frames(
  frames: string[],
  initialFrame = 0,
  callbacks: Preload360Callbacks = {},
  concurrency = 3
): Preload360Controller {
  const totalFrames = frames.length;
  const loadedIndices = new Set<number>();
  const failedIndices = new Set<number>();
  const inFlightIndices = new Set<number>();
  const activeImages = new Map<number, HTMLImageElement>();

  let isAborted = false;
  let initialFrameLoaded = false;
  let queue: number[] = buildRadialFrameOrder(totalFrames, initialFrame);
  let timerId: number | null = null;

  const getProgressSnapshot = (): Preload360Progress => {
    const processed = loadedIndices.size + failedIndices.size;
    return {
      totalFrames,
      loadedCount: loadedIndices.size,
      failedIndices: new Set(failedIndices),
      loadedIndices: new Set(loadedIndices),
      initialFrameLoaded,
      isComplete: processed >= totalFrames
    };
  };

  const notifyProgress = () => {
    if (isAborted) return;
    const snapshot = getProgressSnapshot();
    callbacks.onProgress?.(snapshot);
    if (snapshot.isComplete) {
      callbacks.onComplete?.(snapshot);
    }
  };

  const loadSingleFrame = (index: number): Promise<void> => {
    return new Promise(resolve => {
      if (
        isAborted ||
        index < 0 ||
        index >= totalFrames ||
        loadedIndices.has(index) ||
        failedIndices.has(index) ||
        inFlightIndices.has(index)
      ) {
        resolve();
        return;
      }

      const src = frames[index];
      if (!src) {
        failedIndices.add(index);
        notifyProgress();
        resolve();
        return;
      }

      inFlightIndices.add(index);
      const img = new Image();
      img.decoding = 'async';
      activeImages.set(index, img);

      const cleanup = () => {
        img.onload = null;
        img.onerror = null;
        activeImages.delete(index);
        inFlightIndices.delete(index);
      };

      img.onload = () => {
        cleanup();
        if (isAborted) {
          resolve();
          return;
        }
        loadedIndices.add(index);
        if (index === initialFrame && !initialFrameLoaded) {
          initialFrameLoaded = true;
          callbacks.onInitialFrameReady?.(index);
        }
        notifyProgress();
        resolve();
      };

      img.onerror = () => {
        cleanup();
        if (isAborted) {
          resolve();
          return;
        }
        failedIndices.add(index);
        if (index === initialFrame && !initialFrameLoaded) {
          initialFrameLoaded = true;
          callbacks.onInitialFrameReady?.(index);
        }
        notifyProgress();
        resolve();
      };

      img.src = src;
    });
  };

  const pumpQueue = () => {
    if (isAborted) return;

    while (inFlightIndices.size < concurrency && queue.length > 0) {
      const nextIndex = queue.shift()!;
      if (
        loadedIndices.has(nextIndex) ||
        failedIndices.has(nextIndex) ||
        inFlightIndices.has(nextIndex)
      ) {
        continue;
      }
      loadSingleFrame(nextIndex).then(() => {
        if (!isAborted) {
          pumpQueue();
        }
      });
    }
  };

  if (totalFrames === 0) {
    callbacks.onComplete?.(getProgressSnapshot());
  } else {
    const safeInitial = ((initialFrame % totalFrames) + totalFrames) % totalFrames;
    // Load initial frame immediately, then schedule background radial preload
    loadSingleFrame(safeInitial).then(() => {
      if (isAborted) return;
      timerId = window.setTimeout(() => {
        pumpQueue();
      }, 16);
    });
  }

  return {
    abort: () => {
      isAborted = true;
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
      activeImages.forEach(img => {
        img.onload = null;
        img.onerror = null;
        img.src = '';
      });
      activeImages.clear();
      inFlightIndices.clear();
      queue = [];
    },
    prioritizeAroundFrame: (centerFrameIndex: number) => {
      if (isAborted || totalFrames === 0) return;
      const radial = buildRadialFrameOrder(totalFrames, centerFrameIndex);
      queue = radial.filter(
        idx =>
          !loadedIndices.has(idx) &&
          !failedIndices.has(idx) &&
          !inFlightIndices.has(idx)
      );
      pumpQueue();
    }
  };
}
