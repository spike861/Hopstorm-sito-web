import React, { useEffect, useRef, useState } from 'react';
import { useIntro } from '../introContext';
import { trackEvent } from '../utils/analytics';
import { cloudinarySrcSet, cloudinaryUrl } from '../utils/cloudinary';

const HERO_FIRST_MOBILE = 'hf_0073_abvcim.jpg';
const HERO_FIRST_DESKTOP = 'hf_0073_sxijow.jpg';

const FRAME_IDS_DESKTOP = [
  "vwo695","bjgoht","tioru0","t87brs","kafm2d","shdyql","ivecs6","fgy7sb",
  "krouiq","odzlxv","korz1d","esgidb","vekphl","g7pvgo","qdxjiv","ljsh3q",
  "mdbgji","oxyphu","npskvt","l6smc9","jsghn9","qokrip","z2ukzf","m14snw",
  "y6bifz","w0939a","hdkr0n","nmtgla","vn4dk7","yrvibw","wtmbcc","c7o6q7",
  "upleba","lj1wmb","brjt6u","zvvboi","txb7ft","tlodla","s0vsca","dohzwj",
  "mtfvih","jvobjp","rmpxju","yjcrl6","l5r3p6","slamwe","nugx6a","aongcy",
  "p9zi1o","uiyalr","x30o6t","vqncnk","fbbe0n","pw4lpw","dbwwyx","r9zcgq",
  "bqwucw","psqool","genljt","q9dq0e","vvjfjt","k5fyyn","fwbbp5","rm3vrl",
  "jkpqv8","nngybo","x8bqq3","akt2nh","s4qm1i","aelmbq","qmcnhc","cu3dzw",
  "sxijow","clj7xy","gbvaoc","rt5wrb","wdicpv","kuky3w","di1sa2","wtzoif",
  "i5y26i","isazpi","qalj5p","fh5iuz","tybllj","gjrd5f","jyo3uy","gfg2di",
  "ssvx2t","cwe6v1","xlnnvj","tjpnuw","yufbvx","iaoyo7","riijsl","mobvl0",
  "tz7uen","l5txdk","wlvjsn","riv2cy","shvmnz","cqp4nq","qf1tni","ozhjxr",
  "gdbzmf","hkebvy","ue8zyf","zxdgao","di4fgx","c6zpvu","wannrf","ak9b7h",
  "xqdszv","aauvjb","aomib9","ve6sq5","cns7lk","yi8sr0","h8jmjs","b5i1q2",
  "rvvgnz","pfqou8","dugkkj","lmxqdi","curolz","memqtp","cxardh","vcg3kq",
  "en9wzh","fldcwp","dpe38e","w7qhpz","vwg5uy","wqzh42","k6nwca","lbsze5",
  "xvuq7y","b38gpt","zhliky","ly1zpw","ojhe9t","d9wzeb","eb6rby","eogrkl",
  "t1qv4z"
];

const FRAME_IDS_MOBILE = [
  "ryu8ra","f4x9c8","rd71cf","ghg6y9","zlx2td","wavlcl","aiyfgg","br7vgb",
  "nh8vqb","p5lbuc","garf8r","qzjgbn","d2ymcm","ljs0kj","cnhnnf","mn6z5y",
  "bqfluh","t58cbf","uoleb1","rq2e2a","rbvtn3","bctwmp","skuakp","srneyy",
  "ya9ipn","jauvfl","jmrcj9","b0q7mg","oryb8c","sghxqj","oehimx","rtbm41",
  "j6xyxn","f0icwe","v1ewxz","fajtrr","o51k8l","kqpkhu","wdnteg","aihmre",
  "t3ix5m","jhkpsv","gkrtyr","h7vphn","oryy45","rmtwlz","olxhpv","axpsfx",
  "r6ffsq","tjlxg9","petotu","terzka","rupxmn","uto5jn","nedpqr","rdm0i1",
  "nb4kdq","g1od4h","uflpl7","dv0yf3","sjlmpy","ipcvos","x2c0mn","buafgu",
  "cxykz5","mxczpi","up3aly","kklpx8","nri19g","plcagt","k8zt6b","wfxzib",
  "abvcim","wv89gb","rkpx8r","fukocb","kz5ujf","rxdc6y","yqcpju","jjawnr",
  "blokmg","cl3xrs","topdtl","owxenj","xfpxcq","madqxa","e4rim6","rbeujg",
  "ej7tph","nmc8l6","qzhhyj","qacqhw","thuunm","m4dkmg","a1bxwx","togx7n",
  "ivipdf","z0zr28","xqiwp0","aqhuht","h7u8u7","eab4xu","nshp5c","asqhuz",
  "awju5a","sqa8cf","wk0qd5","kgj02y","v9ub69","rotja2","mtxyut","gyftll",
  "imdabc","lyacou","bghcjj","w1dyy7","wlbgrs","ralayb","nckgkp","e3hq1z",
  "wh7rub","fuq3q0","e6rrmm","ssianz","zbxacb","h8vmop","iy691f","zulfec",
  "cvccve","yid2re","wloqn0","gm0lnp","yhw3yk","wzetpw","aptc30","bphowz",
  "uyolzx","nmxev6","r1vgjm","am9gny","ioyqc3","lteeur","q3otrz","x1bduk",
  "nfuj5j"
];

export default function HopStormHero() {
  const containerRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [canvasReady, setCanvasReady] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isMobile, setIsMobile] = React.useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const isIOS = /iP(hone|ad|od)/.test(navigator.platform) || (navigator.userAgent.includes('Mac') && 'ontouchend' in document);
    return window.matchMedia('(max-width: 767px)').matches || isIOS;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mql = window.matchMedia('(max-width: 767px)');
    const handler = () => {
      const isIOS = /iP(hone|ad|od)/.test(navigator.platform) || (navigator.userAgent.includes('Mac') && 'ontouchend' in document);
      setIsMobile(mql.matches || isIOS);
    };
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);

  const { reduced } = useIntro();

  useEffect(() => {
    if (reduced) {
      setScrollProgress(1);
      return;
    }

    const updateProgress = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const travel = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, -rect.top / travel));
      setScrollProgress(p);
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, [reduced]);

  useEffect(() => {
    if (reduced) {
      setCanvasReady(false);
      return;
    }

    const CONFIG = {
      anchors: { left: 144, center: 72, right: 0 },
      smoothing: 0.14,
      easing: 0.85,
      fit: isMobile ? 0.45 : 0.25,
      focal: isMobile ? { x: 0.5, y: 0.22 } : { x: 0.5, y: 0.24 },
      maxUpscale: 1.0
    };

    const IDS = isMobile ? FRAME_IDS_MOBILE.filter((_, i) => i % 6 === 0) : FRAME_IDS_DESKTOP;
    const N = IDS.length;
    if (isMobile) {
      CONFIG.anchors.left = Math.floor(CONFIG.anchors.left / 6);
      CONFIG.anchors.center = Math.floor(CONFIG.anchors.center / 6);
      CONFIG.anchors.right = Math.floor(CONFIG.anchors.right / 6);
    }

    const stage = stageRef.current;
    if (!stage) return;

    const dpr = isMobile ? 1 : Math.min(2, window.devicePixelRatio || 1);
    const initialCw = Math.round(stage.clientWidth * dpr);
    const LADDER = [960, 1280, 1600, 1920];
    const needed = Math.ceil(initialCw);
    // Use w_800 on screens under 768px; desktop picks closest responsive width from rendered size
    const loadWidth = isMobile ? 800 : Math.min(1920, LADDER.find((w) => w >= needed) ?? 1920);

    const frameUrl = (i: number, w: number) => {
      const publicId = `hf_${String(isMobile ? (i * 6) + 1 : i + 1).padStart(4, "0")}_${IDS[i]}.jpg`;
      return cloudinaryUrl(publicId, { width: w, crop: 'scale' });
    };

    let canvas: HTMLCanvasElement | null = null;
    let ctx: CanvasRenderingContext2D | null = null;
    let ro: ResizeObserver | null = null;
    let io: IntersectionObserver | null = null;
    let rAF = 0;
    let progressiveTimer: ReturnType<typeof setTimeout> | null = null;
    let progressiveStarted = false;
    let destroyed = false;

    let currentFrame = CONFIG.anchors.center;
    let lastDrawn = -1;
    let lastTime = performance.now();
    const frames: (HTMLImageElement | null)[] = new Array(N).fill(null);
    let targetX = 0.5;
    let moved = false;
    let isFallback = false;

    function setupFallback() {
      if (isFallback) return;
      isFallback = true;
      setCanvasReady(false);
      if (canvas) {
        canvas.width = 0;
        canvas.height = 0;
        canvas.remove();
        canvas = null;
      }
      cancelAnimationFrame(rAF);
    }

    function initCanvas() {
      if (getComputedStyle(stage!).position === "static") stage!.style.position = "relative";
      const existingCanvas = stage!.querySelector('canvas');
      if (existingCanvas) existingCanvas.remove();

      canvas = document.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      canvas.className = "hero-canvas";
      canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1;display:block;background:none;";
      stage!.prepend(canvas);

      canvas.addEventListener("contextlost", (e) => {
        e.preventDefault();
        setupFallback();
      });

      try {
        ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("No context");
      } catch {
        setupFallback();
        return false;
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      return true;
    }

    function destroyCanvas() {
      destroyed = true;
      if (progressiveTimer) {
        clearTimeout(progressiveTimer);
        progressiveTimer = null;
      }
      cancelAnimationFrame(rAF);
      if (canvas) {
        canvas.width = 0;
        canvas.height = 0;
        canvas.remove();
        canvas = null;
      }
      frames.forEach((img) => {
        if (img) img.src = "";
      });
      frames.fill(null);
      setCanvasReady(false);
    }

    function onMove(e: PointerEvent | MouseEvent) {
      targetX = Math.min(1, Math.max(0, e.clientX / innerWidth));
      moved = true;
    }

    let startX = 0, startXValue = 0, axis: "x" | "y" | null = null;
    let lastTouchX = 0, lastTouchY = 0;
    function onTouchStart(e: TouchEvent) {
      if (!isMobile) return;
      moved = true;
      startX = e.touches[0].clientX;
      lastTouchX = e.touches[0].clientX;
      lastTouchY = e.touches[0].clientY;
      startXValue = targetX;
      axis = null;
      startProgressiveLoading();
    }
    function onTouchMove(e: TouchEvent) {
      if (!isMobile) return;
      const touch = e.touches[0];
      const dx = touch.clientX - lastTouchX;
      const dy = touch.clientY - lastTouchY;
      if (!axis) {
        if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
          axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
        }
      }
      if (axis === "x") {
        const newTarget = startXValue + ((touch.clientX - startX) / innerWidth) * 1.6;
        targetX = Math.min(1, Math.max(0, newTarget));
      }
    }
    function onTouchEnd() {
      if (!isMobile) return;
      axis = null;
    }

    function targetFrame() {
      const isTouchOnly = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
      if (isTouchOnly && !moved && progressiveStarted) {
        const now = performance.now();
        targetX = 0.5 + 0.32 * Math.sin(now / 4200 * Math.PI * 2);
      }
      const s = (targetX - 0.5) * 2;
      const e = Math.sign(s) * Math.pow(Math.abs(s), CONFIG.easing);
      const a = CONFIG.anchors;
      return e < 0
        ? a.center + (a.left - a.center) * -e
        : a.center + (a.right - a.center) * e;
    }

    function loadFrameAsync(i: number, highPriority = false, onDone?: () => void) {
      if (destroyed || i < 0 || i >= N || frames[i] || isFallback) {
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
        if (!isFallback && !destroyed) {
          frames[i] = img;
          if (i === CONFIG.anchors.center && lastDrawn === -1) {
            draw(i);
            lastDrawn = i;
          }
        }
        onDone?.();
      };
      img.onerror = () => {
        onDone?.();
      };
      img.src = frameUrl(i, loadWidth);
      frames[i] = img;
    }

    // Build outward frame loading order starting near center anchor
    const progressiveQueue: number[] = [];
    for (let d = 1; d < N; d++) {
      if (CONFIG.anchors.center - d >= 0) progressiveQueue.push(CONFIG.anchors.center - d);
      if (CONFIG.anchors.center + d < N) progressiveQueue.push(CONFIG.anchors.center + d);
    }

    function pumpProgressiveQueue(batchSize: number) {
      if (destroyed || isFallback || progressiveQueue.length === 0) return;
      let completed = 0;
      const batch = progressiveQueue.splice(0, batchSize);
      for (const idx of batch) {
        loadFrameAsync(idx, false, () => {
          completed += 1;
          if (completed === batch.length && !destroyed && !isFallback) {
            if (isMobile) {
              setTimeout(() => pumpProgressiveQueue(2), 60);
            } else {
              requestAnimationFrame(() => pumpProgressiveQueue(4));
            }
          }
        });
      }
    }

    function startProgressiveLoading() {
      if (progressiveStarted || destroyed || isFallback) return;
      progressiveStarted = true;
      pumpProgressiveQueue(isMobile ? 2 : 4);
    }

    function tick(now: number) {
      if (isFallback || destroyed) return;
      const dt = Math.min(64, now - lastTime);
      lastTime = now;
      const k = 1 - Math.pow(1 - CONFIG.smoothing, (dt * 60) / 1000);
      currentFrame += (targetFrame() - currentFrame) * k;

      const idx = Math.max(0, Math.min(N - 1, Math.round(currentFrame)));

      if (progressiveStarted) {
        if (!frames[idx]) {
          loadFrameAsync(idx);
        }
      }

      if (idx !== lastDrawn) {
        draw(idx);
        lastDrawn = idx;
      }
      rAF = requestAnimationFrame(tick);
    }

    function nearestLoaded(i: number) {
      if (frames[i] && frames[i]!.complete && frames[i]!.naturalWidth > 0) return frames[i];
      for (let d = 1; d < N; d++) {
        if (i - d >= 0 && frames[i - d] && frames[i - d]!.complete && frames[i - d]!.naturalWidth > 0) return frames[i - d];
        if (i + d < N && frames[i + d] && frames[i + d]!.complete && frames[i + d]!.naturalWidth > 0) return frames[i + d];
      }
      return null;
    }

    function draw(i: number) {
      if (isFallback || !canvas || !ctx) return;
      const img = nearestLoaded(i);
      if (!img) return;

      const cw = canvas.width, ch = canvas.height;
      if (cw === 0 || ch === 0) return;

      const coverScale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const containScale = Math.min(cw / img.naturalWidth, ch / img.naturalHeight);
      let scale = containScale + (coverScale - containScale) * CONFIG.fit;
      scale = Math.min(scale, CONFIG.maxUpscale);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;

      try {
        ctx.clearRect(0, 0, cw, ch);
        ctx.drawImage(img, (cw - dw) * CONFIG.focal.x, (ch - dh) * CONFIG.focal.y, dw, dh);
        setCanvasReady(true);
      } catch {
        setupFallback();
      }
    }

    function resize() {
      if (isFallback || !canvas || !ctx) return;
      const curDpr = isMobile ? 1 : Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(stage!.clientWidth * curDpr);
      canvas.height = Math.round(stage!.clientHeight * curDpr);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      lastDrawn = -1;
      draw(Math.round(currentFrame));
    }

    io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        destroyed = false;
        if (!canvas && !isFallback) {
          if (initCanvas()) {
            resize();
            lastTime = performance.now();
            rAF = requestAnimationFrame(tick);
            // Preload ONLY the first (center) frame immediately with high priority; defer the rest until after first paint
            loadFrameAsync(CONFIG.anchors.center, true, () => {
              if (destroyed || isFallback) return;
              requestAnimationFrame(() => {
                if (destroyed || isFallback) return;
                progressiveTimer = setTimeout(
                  () => startProgressiveLoading(),
                  isMobile ? 1200 : 450
                );
              });
            });
          }
        }
      } else {
        destroyCanvas();
      }
    }, { rootMargin: '30%' });

    io.observe(stage);
    ro = new ResizeObserver(resize);
    ro.observe(stage);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("mousemove", onMove, { passive: true });
    stage.addEventListener("touchstart", onTouchStart, { passive: true });
    stage.addEventListener("touchmove", onTouchMove, { passive: true });
    stage.addEventListener("touchend", onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("mousemove", onMove);
      stage.removeEventListener("touchstart", onTouchStart);
      stage.removeEventListener("touchmove", onTouchMove);
      stage.removeEventListener("touchend", onTouchEnd);
      if (ro) ro.disconnect();
      if (io) io.disconnect();
      destroyCanvas();
    };
  }, [isMobile, reduced]);

  const firstFrameMobileUrl = cloudinaryUrl(HERO_FIRST_MOBILE, { width: 800, crop: 'scale' });
  const firstFrameDesktopUrl = cloudinaryUrl(HERO_FIRST_DESKTOP, { width: 1280, crop: 'scale' });
  const firstFrameDesktopSrcSet = cloudinarySrcSet(HERO_FIRST_DESKTOP, [960, 1280, 1600, 1920], { crop: 'scale' });
  const scaleTransform = reduced ? 'none' : `scale(${(1 + scrollProgress * 0.04).toFixed(4)})`;

  return (
    <section
      ref={containerRef}
      id="hero-root"
      aria-label="Introduzione Hop Storm"
      className={`relative w-full bg-black mx-auto ${reduced ? 'h-[100dvh] min-h-[600px]' : 'h-[150dvh]'}`}
    >
      <div
        ref={stageRef}
        className={`w-full h-[100dvh] min-h-[580px] overflow-hidden touch-pan-y ${reduced ? 'relative' : 'sticky top-0'}`}
      >
        {/* Declarative First-Frame LCP Poster (preloaded with fetchpriority="high") */}
        <picture
          aria-hidden="true"
          className={`absolute inset-0 z-0 pointer-events-none block transition-opacity duration-200 ${canvasReady ? 'opacity-0' : 'opacity-100'}`}
          style={{ transform: scaleTransform, transformOrigin: '50% 30%' }}
        >
          <source media="(max-width: 767px)" srcSet={firstFrameMobileUrl} />
          <source media="(min-width: 768px)" srcSet={firstFrameDesktopSrcSet} sizes="100vw" />
          <img
            src={isMobile ? firstFrameMobileUrl : firstFrameDesktopUrl}
            alt=""
            crossOrigin="anonymous"
            fetchPriority="high"
            loading="eager"
            decoding="sync"
            className="w-full h-full object-cover object-[50%_20%] md:object-[50%_24%] block"
          />
        </picture>

        <style>{`
          @keyframes float-scroll {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(8px); }
          }
          @media (prefers-reduced-motion: reduce) {
            .hero-scroll-line { animation: none !important; }
          }
        `}</style>

        {/* Radial Vignette */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.45)_100%)] z-10 pointer-events-none"
          style={{ opacity: reduced ? 1 : Math.min(1, 0.55 + scrollProgress * 0.45) }}
        />

        {/* Bottom Scrim for contrast while keeping the gorilla's face clear in the upper-middle frame */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-[62%] md:h-[55%] bg-gradient-to-t from-black via-black/80 to-transparent z-10 pointer-events-none"
        />

        {/* Content Overlays anchored at bottom so headline/card/CTAs do not cover the gorilla's face */}
        <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-end text-center px-4 sm:px-6 pb-2 sm:pb-6 md:pb-8 pt-20 z-20">
          <div className="flex flex-col items-center justify-end max-w-4xl w-full">
            <h1
              className="flex flex-col md:block items-center text-center text-[clamp(1.85rem,7.5vw,2.85rem)] md:text-5xl lg:text-6xl xl:text-7xl leading-[0.95] tracking-tight font-bold text-white mb-2 sm:mb-3 drop-shadow-2xl"
              style={{ textShadow: "0 2px 24px rgba(0,0,0,0.9)" }}
            >
              <span className="sr-only">Hop Storm — Birrificio Artigianale a Roma. </span>
              <span aria-hidden="true">NON È PER TUTTI.</span>
            </h1>

            <p className="text-xs sm:text-sm md:text-base text-white/95 max-w-2xl mb-2.5 sm:mb-4 leading-relaxed font-normal bg-black/70 backdrop-blur-md border border-white/15 rounded-2xl px-4 py-2 md:px-6 md:py-3 shadow-2xl mx-auto">
              Hop Storm è un birrificio artigianale indipendente a Roma: produciamo <strong className="font-semibold text-[#FFC857]">Fresh Wave</strong>, <strong className="font-semibold text-[#FF6B5E]">Red Moon</strong> ed <strong className="font-semibold text-[#FFA726]">Enjoy</strong>, birre di carattere servite senza compromessi a privati e locali.
            </p>

            <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 justify-center items-center pointer-events-auto w-full max-w-md sm:max-w-none sm:w-auto">
              <a
                href="/shop"
                onClick={() => trackEvent('click_order', { posizione: 'hero' })}
                className="min-h-[44px] inline-flex items-center justify-center bg-[#D4A24E] text-black hover:bg-white transition-colors px-7 py-2.5 rounded-full font-bold text-xs md:text-sm uppercase tracking-wider shadow-lg w-full sm:w-auto text-center"
              >
                Ordina Online
              </a>
              <a
                href="#per-i-locali"
                className="min-h-[44px] inline-flex items-center justify-center bg-black/75 border border-white/25 text-white hover:bg-white/15 transition-colors px-7 py-2.5 rounded-full font-bold text-xs md:text-sm uppercase tracking-wider backdrop-blur-md w-full sm:w-auto text-center"
              >
                Diventa Partner
              </a>
            </div>

            <div className="mt-1.5 sm:mt-3 flex items-center justify-center gap-4 pointer-events-auto">
              {!reduced && (
                <a
                  href="#le-nostre-birre"
                  className="min-h-[44px] inline-flex items-center justify-center text-xs font-medium uppercase tracking-widest text-white/80 hover:text-[#D4A24E] underline underline-offset-4 px-3 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D4A24E]"
                >
                  Salta animazione
                </a>
              )}
              {!reduced && (
                <div
                  aria-hidden="true"
                  className="hidden sm:flex items-center gap-2 pointer-events-none transition-opacity duration-300"
                  style={{ opacity: scrollProgress < 0.2 ? 0.7 : 0 }}
                >
                  <span className="text-white/75 text-[11px] tracking-[0.25em] font-medium uppercase">SCORRI</span>
                  <div className="hero-scroll-line w-6 h-[1px] bg-white/60" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
