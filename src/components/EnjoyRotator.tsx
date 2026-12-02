import React, { useEffect, useRef, useState } from 'react';
import { cloudinarySrcSet, cloudinaryUrl } from '../utils/cloudinary';
import { useIntro } from '../introContext';

const ROT_IDS = [
  "sry3zw","b7j7zw","hkzy1n","qyoehw","kgwtjg","vr2qra","rx7uqx","ywo4n3",
  "lw3xlt","od6xr0","ocuchp","pne35o","yjpx7k","vn6peu","yaegv5","bdvff9",
  "jg2hxa","ryiyuh","wr6ncl","x6rdgd","dcvaw4","nbkvfo","q8qlyw","zzqk2s",
  "tnxc2i","rxrnsc","dnwlga","dwj3me","ilsg6l","op8nmd","w819pv","nygx5r",
  "t7dsbk","uh4mzt","qhrknd","huwwsf"
];
const ROT_N = ROT_IDS.length;

const CONFIG = {
  TURNS: 1,
  OFFSET: 0
};

export default function EnjoyRotator({ className, style, fallbackSrc, alt }: { className?: string, style?: React.CSSProperties, fallbackSrc: string, alt: string }) {
  const { reduced } = useIntro();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [useFallback, setUseFallback] = useState(false);

  useEffect(() => {
    const isMobile = window.matchMedia("(max-width: 767px)").matches || (/iP(hone|ad|od)/.test(navigator.platform) || (navigator.userAgent.includes("Mac") && "ontouchend" in document));
    const indices = Array.from({ length: ROT_N }, (_, i) => i);
    const N = indices.length;

    const w = window.innerWidth;
    const loadWidth = isMobile ? 540 : (w <= 960 ? 800 : w <= 1280 ? 960 : 1200);

    const rotUrl = (i: number, width: number) => {
      const originalIndex = indices[i];
      return cloudinaryUrl(`rot_${String(originalIndex).padStart(3, "0")}_${ROT_IDS[originalIndex]}.png`, {
        width,
        crop: 'scale',
      });
    };

    const container = canvasRef.current?.parentElement;
    if (!container) return;

    let canvas: HTMLCanvasElement | null = canvasRef.current;
    if (!canvas) return;
    canvas.addEventListener("contextlost", (e) => {
      e.preventDefault();
      setupFallback();
    });

    let ctx: CanvasRenderingContext2D | null = null;
    const frames: (HTMLImageElement | null)[] = new Array(N).fill(null);
    let isFallback = false;
    let rAF = 0;
    let io: IntersectionObserver | null = null;
    let ro: ResizeObserver | null = null;
    let initialized = false;
    let inView = false;
    let unmounted = false;
    let fallbackTimer: ReturnType<typeof setTimeout> | null = null;

    function setupFallback() {
      if (isFallback) return;
      isFallback = true;
      setUseFallback(true);
      unmountCanvas();
    }

    function initCanvas() {
      if (!canvasRef.current) return false;
      canvas = canvasRef.current;
      try {
        ctx = canvas.getContext('2d');
        if (!ctx) throw new Error("No ctx");
      } catch {
        setupFallback();
        return false;
      }
      return true;
    }

    function pauseRotator() {
      inView = false;
      progressiveRunning = false;
      if (fallbackTimer) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      cancelAnimationFrame(rAF);
    }

    function unmountCanvas() {
      unmounted = true;
      pauseRotator();
      if (canvas) {
        canvas.width = 0;
        canvas.height = 0;
      }
      frames.forEach((img) => {
        if (img) img.src = "";
      });
      frames.fill(null);
    }

    function loadFrameAsync(i: number, highPriority = false, onDone?: () => void) {
      if (unmounted || i < 0 || i >= N || frames[i] || isFallback) {
        onDone?.();
        return;
      }
      const img = new Image();
      img.decoding = "async";
      img.crossOrigin = "anonymous";
      if (highPriority) {
        (img as HTMLImageElement & { fetchPriority?: string }).fetchPriority = "high";
      }
      img.onload = () => {
        if (!isFallback && !unmounted) {
          frames[i] = img;
          if (canvas && (!canvas.style.aspectRatio || canvas.width === 0)) resize();
        }
        onDone?.();
      };
      img.onerror = () => {
        if (frames[i] === img) frames[i] = null;
        onDone?.();
      };
      img.src = rotUrl(i, loadWidth);
      frames[i] = img;
    }

    let progressiveRunning = false;
    function startProgressiveRotationFrames() {
      if (progressiveRunning || unmounted || !inView || isFallback) return;
      const queue: number[] = [];
      for (let i = 1; i < N; i++) {
        if (!frames[i]) queue.push(i);
      }
      if (queue.length === 0) return;

      progressiveRunning = true;
      const pump = (batchSize: number) => {
        if (unmounted || !inView || isFallback || queue.length === 0) {
          progressiveRunning = false;
          return;
        }
        const batch = queue.splice(0, batchSize);
        let done = 0;
        for (const idx of batch) {
          loadFrameAsync(idx, false, () => {
            done += 1;
            if (done === batch.length && !unmounted && inView && !isFallback) {
              requestAnimationFrame(() => pump(isMobile ? 2 : 4));
            }
          });
        }
      };

      pump(isMobile ? 2 : 4);
    }

    let smooth = CONFIG.OFFSET;
    let lastTime = performance.now();
    let lastDrawn = -1;

    function resize() {
      if (isFallback || !canvas || !ctx) return;
      const img = nearestLoaded(Math.max(0, Math.min(N - 1, Math.round(smooth))));
      let nWidth = 1755;
      let nHeight = 3120;
      if (img && img.complete && img.naturalWidth > 0) {
        nWidth = img.naturalWidth;
        nHeight = img.naturalHeight;
      }

      canvas.style.aspectRatio = `${nWidth} / ${nHeight}`;
      const dpr = isMobile ? Math.min(2, window.devicePixelRatio || 1) : Math.min(2, window.devicePixelRatio || 1);
      const cw = canvas.clientWidth || (canvas.clientHeight ? canvas.clientHeight * (nWidth / nHeight) : 300);
      const ch = canvas.clientHeight || (cw ? cw * (nHeight / nWidth) : 600);

      if (cw > 0 && ch > 0) {
        canvas.width = Math.round(cw * dpr);
        canvas.height = Math.round(ch * dpr);
        ctx.imageSmoothingQuality = "high";
        lastDrawn = -1;
      }
    }

    function nearestLoaded(i: number) {
      const clamped = Math.max(0, Math.min(N - 1, i));
      if (frames[clamped] && frames[clamped]!.complete && frames[clamped]!.naturalWidth > 0) return frames[clamped];
      for (let d = 1; d < N; d++) {
        if (clamped - d >= 0 && frames[clamped - d] && frames[clamped - d]!.complete && frames[clamped - d]!.naturalWidth > 0) return frames[clamped - d];
        if (clamped + d < N && frames[clamped + d] && frames[clamped + d]!.complete && frames[clamped + d]!.naturalWidth > 0) return frames[clamped + d];
      }
      return null;
    }

    function tick(now: number) {
      if (isFallback || unmounted || !inView || !canvas || !ctx) return;
      const dt = Math.min(64, now - lastTime);
      lastTime = now;

      const sceneEl = canvas.closest('.beer-scene') as HTMLElement | null;
      let p = 0;
      if (sceneEl) {
        const r = sceneEl.getBoundingClientRect();
        const wh = window.innerHeight || 1;
        const scrollable = r.height - wh;
        if (scrollable > 20) {
          p = Math.max(0, Math.min(1, -r.top / scrollable));
        } else {
          p = Math.max(0, Math.min(1, 1 - (r.top + r.height) / (wh + r.height)));
        }
      }

      // Phase 1 (p <= 0.16): hold initial bottle frame while "BIRRA ARTIGIANALE" reveals on first scroll
      // Phase 2 (0.16 < p < 0.94): advance sequentially from frame 0 through N - 1
      // Phase 3 (p >= 0.94): hold final frame cleanly until sticky container releases
      const ROT_START = 0.16;
      const ROT_END = 0.94;
      const rotP = Math.max(0, Math.min(1, (p - ROT_START) / (ROT_END - ROT_START)));

      const target = Math.max(0, Math.min(N - 1, rotP * (N - 1) * CONFIG.TURNS + CONFIG.OFFSET));
      const lerp = reduced ? 0.35 : (1 - Math.pow(1 - 0.14, dt * 60 / 1000));
      smooth += (target - smooth) * lerp;

      const drawIdx = Math.max(0, Math.min(N - 1, Math.round(smooth)));

      if (!frames[drawIdx]) {
        loadFrameAsync(drawIdx);
      }

      if (drawIdx !== lastDrawn || canvas.width === 0 || canvas.height === 0) {
        const img = nearestLoaded(drawIdx);
        if (img) {
          if (!canvas.style.aspectRatio || canvas.width === 0 || canvas.height === 0) {
            resize();
          }
          if (canvas.width > 0 && canvas.height > 0) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const cw = canvas.width;
            const ch = canvas.height;
            const iw = img.naturalWidth;
            const ih = img.naturalHeight;
            const scale = Math.min(cw / iw, ch / ih);
            const dw = iw * scale;
            const dh = ih * scale;
            ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
            lastDrawn = drawIdx;
          }
        }
      }
      rAF = requestAnimationFrame(tick);
    }

    io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && entries[0].intersectionRatio > 0) {
        if (isFallback || unmounted) return;
        inView = true;
        if (!initialized) {
          if (!initCanvas()) return;
          initialized = true;
          fallbackTimer = setTimeout(() => {
            if (lastDrawn === -1 && initialized && !unmounted && inView) {
              setupFallback();
            }
          }, 4000);
        }
        lastDrawn = -1;
        resize();
        lastTime = performance.now();
        cancelAnimationFrame(rAF);
        rAF = requestAnimationFrame(tick);
        // Load first frame immediately with high priority, then stream remaining frames cleanly
        loadFrameAsync(0, true, () => {
          if (!unmounted && inView && !isFallback) {
            requestAnimationFrame(() => startProgressiveRotationFrames());
          }
        });
      } else {
        pauseRotator();
      }
    }, { rootMargin: "35% 0px", threshold: 0 });

    io.observe(container);
    ro = new ResizeObserver(resize);
    ro.observe(container);
    ro.observe(canvas);

    return () => {
      if (io) io.disconnect();
      if (ro) ro.disconnect();
      unmountCanvas();
    };
  }, [useFallback, reduced]);

  if (useFallback) {
    return (
      <img
        loading="lazy"
        decoding="async"
        width={1755}
        height={3120}
        src={cloudinaryUrl(fallbackSrc, { width: 800, crop: 'limit' })}
        srcSet={cloudinarySrcSet(fallbackSrc, [480, 800, 1200], { crop: 'limit' })}
        sizes="(max-width: 768px) 70vw, 420px"
        alt={alt}
        className={className}
        style={{ aspectRatio: '1755 / 3120', ...style, background: 'none' }}
      />
    );
  }

  return <canvas ref={canvasRef} role="img" aria-label={alt} className={className} style={{ aspectRatio: '1755 / 3120', ...style, background: 'none' }} />;
}

