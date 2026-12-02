import EnjoyRotator from './EnjoyRotator';
import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { beers, formatAbv } from '../data/beers';
import AllergenBadge from './AllergenBadge';
import { trackEvent } from '../utils/analytics';
import { cloudinarySrcSet, cloudinaryUrl } from '../utils/cloudinary';
import { useIntro } from '../introContext';

const BlurEdgeText = ({ text, color, delayOffset = 0, charDelay = 90, className = "" }: { text: string, color?: string, delayOffset?: number, charDelay?: number, className?: string }) => {
  let charCount = 0;
  return (
    <span className={`blur-edge-wrapper ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(' ').map((word, wIdx, arr) => (
          <span key={wIdx} className="inline-block whitespace-nowrap" style={{ color }}>
            {word.split('').map((char, cIdx) => (
              <span 
                key={cIdx} 
                className="blur-edge-char inline-block"
                style={{ '--char-idx': charCount++, '--delay-offset': `${delayOffset}ms`, '--char-delay': `${charDelay}ms` } as React.CSSProperties}
              >
                {char}
              </span>
            ))}
            {wIdx < arr.length - 1 && (() => { charCount++; return <span className="inline-block">&nbsp;</span>; })()}
          </span>
        ))}
      </span>
    </span>
  );
};

const BEERS = beers;

const CornerBrackets = () => (
  <div aria-hidden="true">
    <div className="absolute top-6 left-6 w-8 h-8 border-t border-l border-white/20 is-anim anim-bracket origin-top-left" />
    <div className="absolute top-6 right-6 w-8 h-8 border-t border-r border-white/20 is-anim anim-bracket origin-top-right" />
    <div className="absolute bottom-6 left-6 w-8 h-8 border-b border-l border-white/20 is-anim anim-bracket origin-bottom-left" />
    <div className="absolute bottom-6 right-6 w-8 h-8 border-b border-r border-white/20 is-anim anim-bracket origin-bottom-right" />
  </div>
);

const MicroLabels = ({ counter, color = "currentColor", invert = false, isScene1 = false }: { counter: string; color?: string; invert?: boolean; isScene1?: boolean }) => (
  <div aria-hidden="true">
    <div className={`absolute top-8 left-12 text-xs font-mono tracking-[0.2em] uppercase rotate-90 origin-left hidden lg:block is-anim anim-microlabel ${invert ? 'text-current' : 'text-white'}`}>HOP STORM</div>
    
    {isScene1 ? (
      <div className="absolute top-8 right-8 text-xs font-mono tracking-[0.2em] hidden lg:block">
        <span className="absolute right-0 s1-c1 is-anim" style={{color: BEERS[0].textColor || BEERS[0].color}}>01</span>
        <span className="absolute right-0 s1-c2 is-anim" style={{color: BEERS[1].textColor || BEERS[1].color}}>02</span>
        <span className="absolute right-0 s1-c3 is-anim" style={{color: BEERS[2].textColor || BEERS[2].color}}>03</span>
      </div>
    ) : (
      <div className={`absolute top-8 right-8 text-xs font-mono tracking-[0.2em] hidden lg:block is-anim anim-microlabel ${invert ? 'text-current' : 'text-white'}`} style={{ color }}>{counter}</div>
    )}

    <div className={`absolute bottom-8 left-12 text-xs font-mono tracking-[0.2em] uppercase -rotate-90 origin-left hidden lg:block is-anim anim-microlabel ${invert ? 'text-current' : 'text-white'}`}>BIRRIFICIO ARTIGIANALE</div>
  </div>
);

export default function OurBeers() {
  const containerRef = useRef<HTMLElement>(null);
  const [activeScene, setActiveScene] = useState(0);
  const { reduced } = useIntro();

  const scrollToScene = (sceneIndex: number) => {
    if (!containerRef.current) return;
    if (sceneIndex >= 2 && sceneIndex <= 4) {
      lastTrackedSceneRef.current = sceneIndex;
      const beer = BEERS[sceneIndex - 2];
      if (beer) {
        trackEvent('view_beer', { birra: beer.name, slug: beer.slug, stile: beer.style });
      }
    }
    const targetScene = containerRef.current.querySelector(`[data-scene="${sceneIndex}"]`);
    if (targetScene) {
      targetScene.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    }
  };

  const lastTrackedSceneRef = useRef<number>(0);
  useEffect(() => {
    if (activeScene >= 2 && activeScene <= 4 && lastTrackedSceneRef.current !== activeScene) {
      lastTrackedSceneRef.current = activeScene;
      const beer = BEERS[activeScene - 2];
      if (beer) {
        trackEvent('view_beer', { birra: beer.name, slug: beer.slug, stile: beer.style });
      }
    }
  }, [activeScene]);

  useEffect(() => {
    if (!containerRef.current) return;
    const section = containerRef.current;

    if (reduced) {
      const scenes = section.querySelectorAll('.beer-scene') as NodeListOf<HTMLElement>;
      scenes.forEach((s) => {
        s.setAttribute('data-in', 'true');
        if (!s.classList.contains('rot-wrap')) {
          s.style.setProperty('--p', '0.5');
        }
      });
    }
    
    // ENGINE A - ENTRANCE
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-in', 'true');
            const idx = parseInt(entry.target.getAttribute('data-scene') || '0', 10);
            setActiveScene(idx);
          } else if (!reduced) {
            entry.target.removeAttribute('data-in');
          }
        });
      },
      { threshold: 0, rootMargin: "-25% 0px -25% 0px" }
    );
    
    const scenes = section.querySelectorAll('.beer-scene');
    scenes.forEach(s => observer.observe(s));
    
    // ENGINE B - SCROLL-LINKED
    let rafId: number;
    let isSectionInView = false;
    
    const sectionObs = new IntersectionObserver(([entry]) => {
      isSectionInView = entry.isIntersecting;
      if (isSectionInView) tick();
      else cancelAnimationFrame(rafId);
    }, { threshold: 0 });
    sectionObs.observe(section);
    

    
    const tick = () => {
      if (!isSectionInView) return;
      const scenesList = section.querySelectorAll('.beer-scene') as NodeListOf<HTMLElement>;
      if (scenesList.length > 0) {
        const wh = window.innerHeight || 1;
        for (let i = 0; i < scenesList.length; i++) {
          const el = scenesList[i];
          const isScene0 = el.classList.contains('rot-wrap') || el.getAttribute('data-scene') === '0';
          if (reduced && !isScene0) continue;

          const r = el.getBoundingClientRect();
          let targetP = 0;
          if (isScene0) {
            const scrollableDistance = r.height - wh;
            targetP = scrollableDistance > 0 ? Math.max(0, Math.min(1, -r.top / scrollableDistance)) : 0;
          } else {
            targetP = 1 - (r.top + r.height) / (wh + r.height);
            targetP = Math.max(0, Math.min(1, targetP));
          }
          
          if (reduced) {
            el.style.setProperty('--p', targetP.toFixed(4));
          } else {
            let smooth = parseFloat(el.getAttribute('data-smooth-p') ?? targetP.toString());
            smooth += (targetP - smooth) * 0.12;
            el.setAttribute('data-smooth-p', smooth.toString());
            el.style.setProperty('--p', smooth.toFixed(4));
          }
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    
    return () => {
      observer.disconnect();
      sectionObs.disconnect();
      cancelAnimationFrame(rafId);
    };
  }, [reduced]);

  let bgColor = '#0A0A0A'; // Scene 0
  if (activeScene === 1) bgColor = '#0E0E0E'; // Scene 1
  else if (activeScene >= 2 && activeScene <= 4) bgColor = `color-mix(in srgb, ${BEERS[activeScene - 2].color} 15%, #0A0A0A)`;
  else if (activeScene === 5) bgColor = '#000000'; // Scene 5
  else if (activeScene === 6) bgColor = '#F2F2F0'; // Scene 6

  const styles = `
    :root {
      --anim-speed: 1.5;
      --header-h: 84px;
      --ease-out: cubic-bezier(.22, 1, .36, 1);
      --parallax-mult: 1;
      --translate-mult: 1;
    }
    
    .s-card-pad { padding: clamp(12px, 1.4vh, 18px); }
    .s-card-gap { gap: clamp(8px, 1.2vh, 14px); }
    .s-vert-style { font-size: clamp(24px, 5vh, 56px); }
    .s-card-text { font-size: clamp(13px, 1.45vh, 15px); }
    .s-card-text-sm { font-size: clamp(11px, 1.2vh, 13px); }
    
    @media (max-width: 1023px) {
      :root {
        --parallax-mult: 0;
        --translate-mult: 0.5;
      }
      .s-card-text { font-size: 14px !important; }
      .s-card-text-sm { font-size: 12px !important; }
    }

    /* BLUR EDGE REVEAL */
    .blur-edge-char {
      opacity: 0.35;
      filter: blur(9px);
      transition: opacity calc(90ms * var(--anim-speed)) linear, filter calc(90ms * var(--anim-speed)) linear;
      transition-delay: calc((var(--delay-offset, 0ms) + var(--char-idx) * var(--char-delay, 90ms)) * var(--anim-speed));
    }
    [data-in="true"] .blur-edge-char,
    .beer-scene[data-in="true"] .blur-edge-char {
      opacity: 1;
      filter: blur(0);
    }

    /* Common Micro elements */
    .anim-microlabel { opacity: 0; transform: translateY(calc(8px * var(--translate-mult))); transition: opacity calc(500ms * var(--anim-speed)) cubic-bezier(.16,1,.3,1), transform calc(500ms * var(--anim-speed)) cubic-bezier(.16,1,.3,1); }
    [data-in="true"] .anim-microlabel { opacity: 0.5; transform: translateY(0); }
    
    .anim-bracket { transform: scaleX(0) scaleY(0); transition: transform calc(400ms * var(--anim-speed)) cubic-bezier(.16,1,.3,1); }
    [data-in="true"] .anim-bracket { transform: scaleX(1) scaleY(1); }

    /* Scene 0 - Apertura */
    .rot-wrap {
      position: relative;
      height: 550vh;
      --p: 0;
    }
    @media (max-width: 1023px) {
      .rot-wrap {
        height: 450vh;
      }
    }
    .rot-stage {
      position: sticky;
      top: 0;
      height: 100dvh;
      overflow: hidden;
    }

    .s0-wave-char {
      --start: calc(0.01 + var(--line-delay, 0) + var(--i) * 0.006);
      --local: clamp(0, (var(--p, 0) - var(--start)) / 0.045, 1);
      --inv-local: calc(1 - var(--local));
      --ripple: calc(sin(calc(var(--p, 0) * 1080deg + var(--i) * 45deg)) * 3px);

      transform: translateY(calc(var(--inv-local) * -36px + var(--local) * var(--ripple)));
      opacity: var(--local);
      filter: blur(calc(var(--inv-local) * 8px));
      will-change: transform, opacity, filter;
    }

    .s0-accent {
      -webkit-text-fill-color: #D4A24E;
      color: #D4A24E;
      text-shadow: 0 0 26px #D4A24E;
    }

    /* Scene 1 - Lineup */
    [data-scene="1"] .s1-title { opacity: 1; filter: none; clip-path: none; transition: opacity calc(400ms * var(--anim-speed)); }
    [data-scene="1"] .s1-title-delay { transition-delay: calc(140ms * var(--anim-speed)); }

    [data-scene="1"] .s1-bottle { opacity: 1; filter: blur(0); transform: scale(1); transition: transform calc(300ms * var(--anim-speed)) cubic-bezier(.16,1,.3,1); }
    [data-scene="1"][data-in="true"] .s1-bottle { opacity: 1; filter: blur(0); transform: scale(1); }
    
    [data-scene="1"] .s1-glow { opacity: 0; transform: scale(0.6); }
    @keyframes s1-bloom {
      0% { opacity: 0; transform: scale(0.7); }
      55% { opacity: 0.55; transform: scale(1.1); }
      100% { opacity: 0.35; transform: scale(1); }
    }
    [data-scene="1"][data-in="true"] .s1-glow { animation: s1-bloom calc(450ms * var(--anim-speed)) cubic-bezier(.16,1,.3,1) forwards; }
    
    [data-scene="1"] .s1-c1, [data-scene="1"] .s1-c2, [data-scene="1"] .s1-c3 { opacity: 0; filter: blur(8px); transition: opacity calc(130ms * var(--anim-speed)), filter calc(130ms * var(--anim-speed)); }
    @keyframes cSwap1 { 0%, 17% { opacity: 1; filter: blur(0); } 25%, 100% { opacity: 0; filter: blur(8px); } }
    @keyframes cSwap2 { 0%, 8% { opacity: 0; filter: blur(8px); } 17%, 34% { opacity: 1; filter: blur(0); } 42%, 100% { opacity: 0; filter: blur(8px); } }
    @keyframes cSwap3 { 0%, 25% { opacity: 0; filter: blur(8px); } 34%, 100% { opacity: 1; filter: blur(0); } }
    [data-scene="1"][data-in="true"] .s1-c1 { animation: cSwap1 calc(1.6s * var(--anim-speed)) forwards; }
    [data-scene="1"][data-in="true"] .s1-c2 { animation: cSwap2 calc(1.6s * var(--anim-speed)) forwards; }
    [data-scene="1"][data-in="true"] .s1-c3 { animation: cSwap3 calc(1.6s * var(--anim-speed)) forwards; }

    [data-scene="1"] .s1-pill { transform: scaleX(0); transform-origin: left; transition: transform calc(380ms * var(--anim-speed)) cubic-bezier(.16,1,.3,1); }
    [data-scene="1"][data-in="true"] .s1-pill { transform: scaleX(1); }

    [data-scene="1"] .delay-0 { transition-delay: 0ms; animation-delay: 0ms; }
    [data-scene="1"] .delay-1 { transition-delay: calc(280ms * var(--anim-speed)); animation-delay: calc(280ms * var(--anim-speed)); }
    [data-scene="1"] .delay-2 { transition-delay: calc(560ms * var(--anim-speed)); animation-delay: calc(560ms * var(--anim-speed)); }

    /* Scenes 2, 3, 4 - Scheda Singola */
    [data-scene="2"], [data-scene="3"], [data-scene="4"] {
      --p-haze: clamp(0, var(--p) / 0.08, 1);
      --p-mat: clamp(0, (var(--p) - 0.08) / 0.30, 1);
      --p-name-in: clamp(0, (var(--p) - 0.38) / 0.06, 1);
      --p-style-in: clamp(0, (var(--p) - 0.40) / 0.06, 1);
      --p-spec-in: clamp(0, (var(--p) - 0.42) / 0.06, 1);
      --p-name-dis: clamp(0, (var(--p) - 0.72) / 0.10, 1);
      --p-dis: clamp(0, (var(--p) - 0.82) / 0.12, 1);
    }
    
    @media (max-width: 1023px) {
      .scene-wrap {
        min-height: 0 !important;
        height: auto !important;
      }
      .scene-stage {
        position: relative !important;
        top: auto !important;
        height: auto !important;
        max-height: none !important;
        overflow: visible !important;
      }
      .scene-inner {
        padding-top: 96px !important;
        padding-bottom: 84px !important;
        min-height: 0 !important;
        justify-content: flex-start !important;
      }
      [data-scene="2"], [data-scene="3"], [data-scene="4"] {
        --p-haze: 1 !important;
        --p-mat: 1 !important;
        --p-name-in: 1 !important;
        --p-style-in: 1 !important;
        --p-spec-in: 1 !important;
        --p-name-dis: 0 !important;
        --p-dis: 0 !important;
      }
      .beer-scene[data-scene="2"],
      .beer-scene[data-scene="3"],
      .beer-scene[data-scene="4"] {
        --b-opacity: 1 !important;
        --b-y: 0px !important;
        --b-z-val: 0px !important;
        --b-ry-val: 0deg !important;
        --b-rz: 0deg !important;
        --b-s: 1 !important;
        --b-blur-val: 0px !important;
      }
    }
    

    .beer-scene {
      --p-entry: clamp(0, var(--p) / 0.38, 1);
      --p-entry-eased: calc(var(--p-entry) * (2 - var(--p-entry)));
      
      --p-settled: clamp(0, (var(--p) - 0.38) / 0.34, 1);
      --p-exit: clamp(0, (var(--p) - 0.72) / 0.28, 1);
      
      --p-glow-in: clamp(0, (var(--p) - 0.10) / 0.28, 1);
      --p-glow-out: clamp(0, (var(--p) - 0.86) / 0.14, 1);
      --glow: calc(var(--p-glow-in) - var(--p-glow-out));
      
      --p-op-out: clamp(0, (var(--p) - 0.86) / 0.14, 1);
      --b-opacity: calc(var(--p-entry-eased) - var(--p-op-out));
      
      --b-s: calc(0.42 + 0.58 * var(--p-entry-eased) + 0.04 * var(--p-settled) + 0.86 * var(--p-exit));
      
      --b-z-val: calc(-900px * (1 - var(--p-entry-eased)) + 520px * var(--p-exit));
      --b-y: calc(140px * (1 - var(--p-entry-eased)) - 90px * var(--p-exit));
      
      --b-ry-val: calc(-48deg * (1 - var(--p-entry-eased)) - 7deg + 14deg * var(--p-settled));
      --b-rz: calc(-14deg * (1 - var(--p-entry-eased)) + 9deg * var(--p-exit));
      
      --b-blur-val: calc(70px * (1 - var(--p-entry-eased)) + 80px * var(--p-exit));
    }

    @media (max-width: 1023px) {
      .beer-scene {
        --b-z-val: 0px;
        --b-ry-val: 0deg;
        --b-blur-val: 0px;
      }
      .bottle-sheen { display: none !important; }
      
      /* Part A - Lineup */
      .s1-title-block { margin-bottom: clamp(12px, 2.5vh, 28px) !important; }
      .s1-lineup-row {
        height: clamp(290px, 44vh, 440px) !important;
        align-items: flex-end !important;
        gap: clamp(4px, 1.5vw, 14px) !important;
      }
      .s1-bottle-wrap { height: 100% !important; }
      .s1-bottle-wrap img {
        height: 100% !important;
        width: auto !important;
        object-fit: contain !important;
      }
      .s1-bottle-wrap:nth-child(2) img { transform: scale(1.08) translateY(10px); }
      .s1-bottle-wrap:nth-child(1) img, .s1-bottle-wrap:nth-child(3) img { transform: translateY(-6px); }
      .s1-glow { filter: blur(40px) !important; }

      /* Part B - Single Beer Band */
      .s-center-col {
        position: relative !important;
        inset: auto !important;
        z-index: 2 !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        padding-top: 0 !important;
        pointer-events: auto !important;
        height: clamp(250px, 38vh, 380px) !important;
        width: 100% !important;
        margin: clamp(4px, 1vh, 12px) 0 !important;
        flex: none !important;
        overflow: hidden !important;
        background: none !important;
      }
      .s-center-col .s-bottle-outer,
      .s-center-col .s-bottle-inner {
        position: relative !important;
        height: 100% !important;
        width: 100% !important;
        inset: auto !important;
      }
      .s-center-col img.s-single-bottle {
        height: 100% !important;
        width: auto !important;
        max-height: none !important;
        object-fit: contain !important;
      }
      .s-center-col .s-contact-shadow {
        display: none !important;
      }
      .s-center-col .s-single-glow {
        display: block !important;
        opacity: 0.45 !important;
        filter: blur(60px) !important;
      }
      .s-single-bottle {
        filter: none !important;
        transform-style: flat !important;
        will-change: auto !important;
        opacity: 1 !important;
      }
      .s-bottle-outer,
      .s-bottle-inner {
        transform-style: flat !important;
      }
      .s-bottle-outer {
        opacity: var(--b-opacity);
      }
      .s-center-col {
        perspective: none !important;
      }
      
      /* Card backgrounds on mobile/tablet */
      .s-single-spec-enter {
        background: rgba(10, 10, 10, 0.72) !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        border: 1px solid rgba(255, 255, 255, 0.07) !important;
      }
    }

    .s-bottle-outer {
      transform-style: preserve-3d;
      transform: translateY(var(--b-y)) translateZ(var(--b-z-val)) rotateY(var(--b-ry-val)) rotateZ(var(--b-rz)) scale(var(--b-s));
      opacity: var(--b-opacity);
      will-change: transform, filter, opacity;
    }

    .s-bottle-inner {
      transform-style: preserve-3d;
      transform-origin: 50% 60%;
      animation: float-bottle 4s ease-in-out infinite alternate;
    }

    .beer-scene:not([data-in="true"]) .s-bottle-inner {
      animation-play-state: paused !important;
    }

    @keyframes float-bottle {
      0% { transform: translateY(-10px); }
      100% { transform: translateY(10px); }
    }

    .s-single-bottle {
      transform-style: preserve-3d;
      transform-origin: 50% 60%;
      filter: blur(var(--b-blur-val)) 
              drop-shadow(0 0 calc(30px * var(--glow)) var(--bottle-color)) 
              drop-shadow(0 0 calc(90px * var(--glow)) var(--bottle-color));
      will-change: filter;
    }

    .s-contact-shadow {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, calc((100dvh - var(--header-h, 84px) - 140px) / 2));
      width: calc(300px / max(0.42, var(--b-s, 1)));
      height: 20px;
      background: radial-gradient(ellipse at center, rgba(0,0,0,0.8) 0%, transparent 70%);
      opacity: calc(0.6 * (1 - var(--p-exit, 0)));
      pointer-events: none;
    }
    
    .s-single-name {
      opacity: calc(var(--p-name-in) - var(--p-name-dis));
    }
    
    .s-single-style-enter { opacity: calc(var(--p-style-in) - var(--p-name-dis)); }
    
    .s-single-spec-enter { 
      opacity: calc(var(--p-spec-in) - var(--p-name-dis)); 
      transform: translateX(calc((1 - var(--p-spec-in)) * -14px * var(--translate-mult))); 
    }
    
    .s-single-hairline-enter { transform: scaleX(var(--p-spec-in)); transform-origin: left; }

    .s-single-glow {
      filter: blur(90px);
      opacity: calc((var(--p-haze) * 0.35 - var(--p-mat) * 0.1) * (1 - var(--p-dis)));
    }
    [data-scene][data-in="true"] .s-single-glow {
      animation: breathe-glow 7s ease-in-out infinite alternate;
    }
    @keyframes breathe-glow {
      0% { transform: translate(-50%, -50%) scale(1); filter: blur(90px) brightness(1); }
      100% { transform: translate(-50%, -50%) scale(1.06); filter: blur(90px) brightness(1.6); }
    }

    /* Scene 5 - Scegli */
    [data-scene="5"] .s5-headline { clip-path: inset(0 0 100% 0); filter: blur(8px); opacity: 0; transition: clip-path calc(800ms * var(--anim-speed)) cubic-bezier(.16,1,.3,1), filter calc(800ms * var(--anim-speed)) cubic-bezier(.16,1,.3,1), opacity calc(800ms * var(--anim-speed)); }
    [data-scene="5"][data-in="true"] .s5-headline { clip-path: inset(0); filter: blur(0); opacity: 1; }

    [data-scene="5"] .s5-watermark { opacity: 0; transform: translateY(calc((var(--p) - 0.5) * -80px * var(--parallax-mult))); transition: opacity calc(800ms * var(--anim-speed)) cubic-bezier(.16,1,.3,1); }
    [data-scene="5"][data-in="true"] .s5-watermark { opacity: 0.06; }

    [data-scene="5"] .s5-col { transform: scaleY(0); transform-origin: bottom; transition: transform calc(600ms * var(--anim-speed)) cubic-bezier(.16,1,.3,1); opacity: 1; }
    [data-scene="5"][data-in="true"] .s5-col { transform: scaleY(1); }

    [data-scene="5"] .s5-bottle { filter: blur(30px); opacity: 0; transform: scale(1.08); transition: filter calc(300ms * var(--anim-speed)) cubic-bezier(.16,1,.3,1), opacity calc(300ms * var(--anim-speed)) cubic-bezier(.16,1,.3,1), transform calc(300ms * var(--anim-speed)) cubic-bezier(.16,1,.3,1); }
    [data-scene="5"][data-in="true"] .s5-bottle { filter: blur(0); opacity: 1; transform: scale(1); }
    
    [data-scene="5"] .s5-glow { opacity: 0; transition: opacity calc(600ms * var(--anim-speed)) cubic-bezier(.16,1,.3,1); }
    [data-scene="5"][data-in="true"] .s5-glow { opacity: 0.35; }

    @media (hover: hover) {
      [data-scene="5"][data-in="true"] .group:hover .s5-bottle-wrap { transform: translateY(-10px); }
      [data-scene="5"][data-in="true"] .group:hover .s5-glow { opacity: 0.6 !important; }
      [data-scene="5"][data-in="true"] .group:hover .s5-col { filter: brightness(1.5); }
    }

    /* Scene 6 - Chiusura */
    .s6-grid { opacity: 0; transition: opacity calc(600ms * var(--anim-speed)) linear; }
    [data-scene="6"][data-in="true"] .s6-grid { opacity: 0.18; }
    
    .s6-wash {
      position: absolute; inset: 0; background: #F2F2F0; z-index: -1;
      opacity: 0; transition: opacity calc(800ms * var(--anim-speed)) linear;
    }
    [data-scene="6"][data-in="true"] .s6-wash { opacity: 1; }
    
    .s6-light-bar { opacity: 0; }
    [data-scene="6"][data-in="true"] .s6-light-bar { animation: bar-appear calc(10ms * var(--anim-speed)) linear forwards, pulse-bar calc(3s * var(--anim-speed)) alternate infinite; }
    @keyframes bar-appear { to { opacity: 0.5; } }
    @keyframes pulse-bar { 0% { opacity: 0.5; box-shadow: 0 0 10px #D4A24E; } 100% { opacity: 1; box-shadow: 0 0 30px #D4A24E; } }
    
    .s6-bloom-flash { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%) scale(0.6); width: 200px; height: 200px; background: radial-gradient(circle, #D4A24E 0%, transparent 70%); filter: blur(60px); opacity: 0; pointer-events: none; }
    [data-scene="6"][data-in="true"] .s6-bloom-flash { animation: bloom-flash calc(500ms * var(--anim-speed)) cubic-bezier(.16,1,.3,1) calc(1005ms * var(--anim-speed)) forwards; }
    @keyframes bloom-flash { 0% { opacity: 0; transform: translate(-50%, -50%) scale(0.6); } 20% { opacity: 0.85; transform: translate(-50%, -50%) scale(1.0); } 100% { opacity: 0; transform: translate(-50%, -50%) scale(1.4); } }
    
    .s6-rings { opacity: 0; }
    [data-scene="6"][data-in="true"] .s6-rings { animation: rings-appear calc(10ms * var(--anim-speed)) linear calc(1005ms * var(--anim-speed)) forwards; }
    @keyframes rings-appear { to { opacity: 1; } }
    
    .s6-ring-radar { transform: scale(0.3); opacity: 0; border: 2px solid #D4A24E; border-radius: 50%; position: absolute; inset: 0; }
    [data-scene="6"][data-in="true"] .s6-ring-radar { animation: radar-ring calc(700ms * var(--anim-speed)) cubic-bezier(.16,1,.3,1) calc(1005ms * var(--anim-speed)) forwards; }
    @keyframes radar-ring { 0% { transform: scale(0.3); opacity: 0.9; } 100% { transform: scale(2.2); opacity: 0; } }
    
    .s6-ring-sweep { animation: spin calc(6s * var(--anim-speed)) linear infinite; border-top-color: transparent !important; border-right-color: transparent !important; border-bottom-color: transparent !important; }
    @keyframes spin { 100% { transform: rotate(360deg); } }
    
    .s6-claim-line { transform: scaleX(0); transform-origin: left; box-shadow: 0 0 12px currentColor; transition: transform calc(400ms * var(--anim-speed)) cubic-bezier(.16,1,.3,1) calc(1005ms * var(--anim-speed)); }
    [data-scene="6"][data-in="true"] .s6-claim-line { transform: scaleX(1); }
    
    .s6-dot { display: inline-block; transform: scale(0); color: #D4A24E; transition: transform calc(200ms * var(--anim-speed)) cubic-bezier(.16,1,.3,1) calc(1005ms * var(--anim-speed)); }
    [data-scene="6"][data-in="true"] .s6-dot { transform: scale(1); }
    
    .s6-cta { opacity: 0; filter: blur(12px); transform: scale(0.96); transition: opacity calc(400ms * var(--anim-speed)), filter calc(400ms * var(--anim-speed)), transform calc(400ms * var(--anim-speed)); transition-delay: calc(1400ms * var(--anim-speed)); }
    [data-scene="6"][data-in="true"] .s6-cta { opacity: 1; filter: blur(0); transform: scale(1); }

    /* Will-Change Optimizations */
    [data-in="true"] .s0-bottle, [data-in="true"] .s0-line1, [data-in="true"] .s1-bottle,
    [data-in="true"] .s-single-bottle, [data-in="true"] .s-single-name,
    [data-in="true"] .s5-bottle, [data-in="true"] .s5-headline,
    [data-in="true"] .s6-claim, [data-in="true"] .s6-wordmark {
       will-change: filter, transform, opacity, clip-path;
    }

    /* Pause infinite loops offscreen */
    .beer-scene:not([data-in="true"]) * {
      animation-play-state: paused !important;
    }

    /* Fit cleanly inside 640px desktop viewports or allow internal scroll */
    @media (min-width: 1024px) and (max-height: 760px) {
      .s1-inner {
        padding-top: 84px !important;
        padding-bottom: 16px !important;
      }
      .scene-inner {
        padding-top: 72px !important;
        padding-bottom: 16px !important;
      }
      .s-card-pad {
        padding: 8px 12px !important;
      }
      .s-card-gap {
        gap: 6px !important;
      }
      .s-card-text {
        font-size: 12.5px !important;
        line-height: 1.32 !important;
      }
      .s-card-text-sm {
        font-size: 11px !important;
        padding: 2px 8px !important;
      }
      .s-single-bottle {
        max-height: calc(100dvh - 108px) !important;
      }
    }

    /* Full reduced-motion support (preserve Scene 0 sticky bottle sequence with zero jarring motion) */
    @media (prefers-reduced-motion: reduce) {
      .scene-wrap {
        min-height: 100dvh !important;
      }
      .scene-stage {
        position: relative !important;
        height: auto !important;
        max-height: none !important;
      }
      .beer-scene:not(.rot-wrap) {
        --p: 0.5 !important;
        --p-haze: 1 !important;
        --p-mat: 1 !important;
        --p-name-in: 1 !important;
        --p-style-in: 1 !important;
        --p-spec-in: 1 !important;
        --p-name-dis: 0 !important;
        --p-dis: 0 !important;
        --b-opacity: 1 !important;
      }
      .s0-wave-char {
        transform: none !important;
        filter: none !important;
        opacity: var(--local) !important;
        transition: opacity 150ms linear;
      }
      .beer-scene *,
      .blur-edge-char,
      .anim-microlabel,
      .anim-bracket,
      .s-bottle-outer,
      .s-bottle-inner,
      .s-single-bottle,
      .s-single-name,
      .s-single-style-enter,
      .s-single-spec-enter,
      .s-single-hairline-enter,
      .s-single-glow,
      .s5-headline,
      .s5-watermark,
      .s5-col,
      .s5-bottle,
      .s5-glow,
      .s6-grid,
      .s6-wash,
      .s6-light-bar,
      .s6-bloom-flash,
      .s6-rings,
      .s6-ring-radar,
      .s6-ring-sweep,
      .s6-claim-line,
      .s6-dot,
      .s6-cta {
        animation: none !important;
        transition: none !important;
        filter: none !important;
        clip-path: none !important;
      }
      .blur-edge-char,
      .s-single-name,
      .s-single-style-enter,
      .s-single-spec-enter,
      .s5-headline,
      .s5-col,
      .s5-bottle,
      .s6-wash,
      .s6-cta {
        opacity: 1 !important;
        transform: none !important;
      }
      .s-bottle-outer {
        opacity: 1 !important;
        transform: none !important;
      }
      .s-single-hairline-enter,
      .s6-claim-line,
      .s6-dot,
      [data-scene="1"] .s1-pill {
        transform: scale(1) !important;
      }
    }
  `;

  return (
    <section 
      ref={containerRef} 
      id="le-nostre-birre"
      className="relative w-full snap-y snap-proximity"
    >
      <style>{styles}</style>

      {/* Background layer */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div 
          className="sticky top-0 w-full h-[100dvh] transition-colors ease-out"
          style={{ backgroundColor: bgColor, transitionDuration: 'calc(800ms * var(--anim-speed))' }}
        />
      </div>

      {/* SCENE 0: APERTURA */}
      <section className="rot-wrap beer-scene relative w-full snap-start" data-scene="0">
        <div className="rot-stage sticky top-0 h-[100dvh] w-full overflow-hidden flex flex-col md:flex-row items-center justify-center">
          <CornerBrackets />
          <MicroLabels counter="01/07" />
          <div 
            className="relative w-full max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-center h-full px-6"
            style={{ paddingTop: 'calc(var(--header-h, 72px) + 16px)', paddingBottom: '24px' }}
          >
            {/* Bottle (Order 1 on mobile, Order 1 on desktop) */}
            <div className="flex-1 flex justify-center md:justify-end order-1 md:order-1 mb-4 md:mb-0 md:pr-12 lg:pr-20">
              <div className="relative h-[54vh] md:h-[74vh] max-h-[700px]">
                <EnjoyRotator fallbackSrc={BEERS[2].image} alt={`Bottiglia da 330 ml di birra artigianale ${BEERS[2].name}, stile ${BEERS[2].style} del birrificio Hop Storm di Roma`} className="relative h-full w-auto object-contain s0-bottle" />
              </div>
            </div>

            {/* Text (Order 2 on mobile, Order 2 on desktop) */}
            <div className="flex-1 flex justify-center md:justify-start order-2 md:order-2 text-center md:text-left">
              <h2 className="text-[clamp(2.4rem,7vw,7.5rem)] font-bold tracking-tighter leading-[0.85] text-white">
                <span className="sr-only">Birra Artigianale</span>
                <span aria-hidden="true">
                  <span className="block s0-line1 whitespace-nowrap">
                    {"BIRRA".split('').map((char, i) => (
                      <span
                        key={i}
                        className="s0-wave-char inline-block"
                        style={{ '--i': i, '--line-delay': '0' } as React.CSSProperties}
                      >
                        {char}
                      </span>
                    ))}
                  </span>
                  <span className="block s0-line2 font-light italic s0-accent whitespace-nowrap">
                    {"ARTIGIANALE".split('').map((char, i) => (
                      <span
                        key={i}
                        className="s0-wave-char inline-block"
                        style={{ '--i': i, '--line-delay': '0.03' } as React.CSSProperties}
                      >
                        {char}
                      </span>
                    ))}
                  </span>
                </span>
              </h2>
            </div>
          </div>
        </div>
      </section>

      {/* SCENE 1: LINEUP */}
      <section className="beer-scene relative min-h-[100dvh] w-full snap-start flex flex-col items-center justify-between overflow-x-hidden text-white" data-scene="1">
        <MicroLabels counter="03" color="#D4A24E" isScene1 />
        <div 
          className="s1-inner relative w-full max-w-7xl mx-auto flex flex-col items-center justify-between min-h-[100dvh] px-4 sm:px-6 pt-28 md:pt-36 pb-20 md:pb-10"
        >
          {/* TITLE BLOCK ABOVE */}
          <div className="text-center flex flex-col items-center s1-title-block shrink-0 z-30 mb-4">
            <div className="text-xs md:text-sm font-mono tracking-[0.3em] uppercase mb-2 text-amber-400 font-semibold drop-shadow-md">
              Tre anime, un solo spirito
            </div>
            <h2 className="text-3xl md:text-5xl lg:text-6xl font-extrabold tracking-tighter text-white drop-shadow-lg uppercase">
              ESPLORA LA GAMMA
            </h2>
            <div aria-hidden="true" className="flex gap-2 justify-center mt-3 h-[3px] w-32">
               {BEERS.map((b,i) => <div key={i} className={`flex-1 is-anim s1-pill delay-${i}`} style={{backgroundColor: b.color}}/>)}
            </div>
          </div>

          {/* BOTTLES LOWERED TO THE BOTTOM LIMIT */}
          <div className="flex flex-row justify-center gap-3 md:gap-14 lg:gap-20 w-full max-w-4xl md:max-w-6xl relative flex-1 min-h-0 items-end pb-2 s1-lineup-row z-10">
            {BEERS.map((b, i) => (
              <button 
                key={b.name} 
                type="button"
                onClick={() => scrollToScene(i + 2)}
                className="flex-1 flex flex-col items-center h-full max-h-[48vh] md:max-h-[52vh] relative s1-bottle-wrap justify-end focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D4A24E] rounded-2xl cursor-pointer transition-transform hover:-translate-y-2 text-left" 
                style={{ background: 'none' }}
              >
                <span className="sr-only">Visualizza dettagli di {b.name} — </span>
                <div className="relative flex-1 flex items-end justify-center mb-2 md:mb-3 w-full min-h-0" style={{ background: 'none' }}>
                  <div aria-hidden="true" className={`absolute inset-0 rounded-full is-anim s1-glow delay-${i}`} style={{ background: `radial-gradient(circle, ${b.color} 0%, transparent 70%)`, filter: 'blur(35px)', opacity: 0.35 }} />
                  <img
                    src={cloudinaryUrl(b.image, { width: 480, crop: 'limit' })}
                    srcSet={cloudinarySrcSet(b.image, [320, 480, 640], { crop: 'limit' })}
                    sizes="(max-width: 768px) 30vw, 280px"
                    width={480}
                    height={853}
                    alt={`Bottiglia da 330 ml di ${b.name}, birra artigianale ${b.style} del birrificio Hop Storm di Roma`}
                    loading="lazy"
                    decoding="async"
                    className={`relative h-full max-h-[38vh] md:max-h-[44vh] w-auto object-contain is-anim s1-bottle delay-${i}`}
                    style={{ background: 'none' }}
                  />
                </div>
                <div className="text-xs font-mono uppercase tracking-[0.2em] font-semibold text-center shrink-0" style={{ color: b.textColor || b.color }}>{b.style}</div>
                <div className="mt-1 shrink-0 w-full text-center">
                  <AllergenBadge beer={b} variant="compact" className="text-center text-xs" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SCENES 2, 3, 4: SINGOLE BIRRE (Force Sync) */}
      {BEERS.map((b, i) => {
        const sceneIdx = i + 2;
        const accentColor = b.textColor || b.color;
        return (
          <section key={b.name} className="beer-scene scene-wrap relative min-h-[200vh] h-auto lg:min-h-[200vh] w-full snap-start z-10" data-scene={sceneIdx.toString()}>
            <div className="scene-stage sticky top-0 min-h-[100dvh] h-auto lg:h-[100dvh] lg:max-h-[100dvh] lg:overflow-y-auto overflow-x-hidden w-full text-white" style={{ perspective: "1400px" }}>
            
            {/* AMBIENT GLOW MOBILE ONLY - Colore diffuso sotto le scritte */}
            <div aria-hidden="true" className="absolute inset-0 z-0 pointer-events-none block lg:hidden" style={{ background: `radial-gradient(130% 70% at 50% 38%, color-mix(in srgb, ${b.color} 26%, transparent) 0%, color-mix(in srgb, ${b.color} 11%, transparent) 40%, transparent 74%)` }} />

            <MicroLabels counter={`0${i+1}/03`} />
            
            <div className="scene-inner relative w-full max-w-7xl mx-auto min-h-[100dvh] flex flex-col justify-center px-4 lg:px-6"
                 style={{ paddingTop: 'clamp(76px, 9.5vh, 108px)', paddingBottom: '20px', zIndex: 0 }}>
              
              <div className="flex flex-col lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-8 xl:gap-14 lg:items-center lg:justify-center w-full gap-[clamp(10px,1.6vh,16px)] pb-8 lg:pb-0 relative z-0">
                
                {/* Left Column */}
                <div className="contents lg:flex lg:flex-col lg:justify-center s-card-gap z-10 min-h-0 w-full lg:w-auto">
                  <div className="s-single-name shrink-0 order-1 lg:order-none relative z-20">
                    <h3 className="text-4xl lg:text-5xl xl:text-6xl font-bold tracking-tighter leading-[0.9] mb-1 lg:mb-1.5">
                      {b.name}
                    </h3>
                    <div className="text-lg lg:text-xl xl:text-2xl font-bold tracking-widest uppercase mb-1 lg:mb-2 s-single-style-enter" style={{ color: accentColor }}>{b.style}</div>
                  </div>
                  
                  {b && (
                    <div className="flex flex-col s-card-gap shrink-0 min-h-0 order-3 lg:order-none w-full relative z-20">
                      <div className="bg-white/5 s-card-pad rounded-2xl border border-white/10 backdrop-blur-md s-single-spec-enter">
                        <div className="text-xs font-bold uppercase tracking-widest mb-1.5" style={{ color: accentColor }}>Stile</div>
                        <p className="font-medium leading-relaxed text-white/90 s-card-text">{b.styleDescription}</p>
                      </div>
                      
                      <div className="bg-white/5 s-card-pad rounded-2xl border border-white/10 backdrop-blur-md s-single-spec-enter" style={{ transitionDelay: 'calc(90ms * var(--anim-speed))' }}>
                        <div className="text-xs font-bold uppercase tracking-widest mb-1.5" style={{ color: accentColor }}>Luppoli</div>
                        <div className="flex flex-col gap-2">
                          {b.hops.map(l => (
                            <div key={l.name}>
                              <div className="font-bold mb-0.5 s-card-text text-white">{l.name}</div>
                              <div className="text-white/85 leading-relaxed s-card-text">{l.desc}</div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="bg-white/5 text-white s-card-pad rounded-2xl border border-white/10 backdrop-blur-md s-single-spec-enter shrink-0" style={{ transitionDelay: 'calc(140ms * var(--anim-speed))' }}>
                        <div className="text-xs font-bold uppercase tracking-widest mb-1.5" style={{ color: accentColor }}>Abbinamenti</div>
                        <div className="flex flex-wrap gap-1.5">
                          {b.foodPairings.map(a => (
                            <span key={a} className="px-2.5 py-1 bg-white/10 rounded-full font-bold uppercase tracking-wider s-card-text-sm">
                              {a}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Center Column - Bottle */}
                <div className="s-center-col order-2 lg:order-none flex flex-1 justify-center relative z-20 w-full min-h-0 h-full items-center overflow-visible" style={{ '--bottle-color': b.color, background: 'none' } as React.CSSProperties}>
                  
                  {/* Keep the background haze */}
                  <div aria-hidden="true" className="s-single-glow absolute inset-0 rounded-full blur-[50px] lg:blur-[80px] w-[60%] left-[20%] top-[20%] aspect-square opacity-30" style={{ background: `radial-gradient(circle, ${b.color} 0%, transparent 70%)` }} />

                  {/* Contact Shadow */}
                  <div aria-hidden="true" className="s-contact-shadow" />

                  {/* OUTER scroll-driven wrapper */}
                  <div className="s-bottle-outer flex justify-center items-center relative w-full h-full" style={{ background: 'none' }}>
                    
                    {/* INNER keyframe wrapper */}
                    <div className="s-bottle-inner flex justify-center items-center relative w-full h-full" style={{ background: 'none' }}>
                      <img
                        src={cloudinaryUrl(b.image || b.img || '', { width: 800, crop: 'limit' })}
                        srcSet={cloudinarySrcSet(b.image || b.img || '', [480, 800, 1080], { crop: 'limit' })}
                        sizes="(max-width: 768px) 75vw, 480px"
                        width={800}
                        height={1422}
                        alt={`${b.name}, birra artigianale ${b.style} del birrificio Hop Storm di Roma, bottiglia 330 ml`}
                        loading="lazy"
                        decoding="async"
                        className="s-single-bottle relative z-10"
                        style={{ maxHeight: 'calc(100dvh - var(--header-h, 84px) - 140px)', width: 'auto', objectFit: 'contain', pointerEvents: 'auto', background: 'none' }}
                      />
                    </div>

                  </div>
                  
                  <div aria-hidden="true" className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-8 -rotate-90 origin-center opacity-20 pointer-events-none hidden lg:block select-none">
                    <svg width="260" height="64" viewBox="0 0 260 64" aria-hidden="true" className="overflow-visible">
                      <text
                        x="130"
                        y="46"
                        textAnchor="middle"
                        fill={b.color}
                        fontFamily="Inter, system-ui, -apple-system, sans-serif"
                        fontSize="48"
                        fontWeight="900"
                        letterSpacing="-2"
                      >
                        {b.style}
                      </text>
                    </svg>
                  </div>

                </div>

                {/* Right Column */}
                <div className="contents lg:flex lg:flex-col lg:justify-center z-10 w-full lg:w-auto s-card-gap min-h-0">
                  {b && (
                    <div className="flex flex-col s-card-gap shrink-0 min-h-0 order-4 lg:order-none w-full relative z-20">
                      <div className="bg-white/5 s-card-pad rounded-2xl border border-white/10 backdrop-blur-md s-single-spec-enter shrink-0">
                        <div className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: accentColor }}>Profilo Tecnico</div>
                        <div className="flex flex-col gap-2">
                          <div className="grid grid-cols-[1fr_2.5fr] gap-2 items-start">
                             <span className="text-xs font-bold uppercase text-white/80 tracking-wider mt-0.5">Aspetto</span>
                             <span className="font-medium leading-relaxed text-white/95 s-card-text">{b.appearance}</span>
                          </div>
                          <div className="grid grid-cols-[1fr_2.5fr] gap-2 items-start">
                             <span className="text-xs font-bold uppercase text-white/80 tracking-wider mt-0.5">Aroma</span>
                             <span className="font-medium leading-relaxed text-white/95 s-card-text">{b.aroma}</span>
                          </div>
                          <div className="grid grid-cols-[1fr_2.5fr] gap-2 items-start">
                             <span className="text-xs font-bold uppercase text-white/80 tracking-wider mt-0.5">Gusto</span>
                             <span className="font-medium leading-relaxed text-white/95 s-card-text">{b.taste}</span>
                          </div>
                          <div className="flex flex-wrap gap-5 lg:gap-6 mt-1 pt-2.5 relative items-start">
                             <div aria-hidden="true" className="absolute top-0 left-0 w-full h-px bg-white/10 s-single-hairline-enter" />
                             <div><span className="text-xs font-bold uppercase text-white/80 block tracking-widest mb-0.5">ABV</span><span className="font-bold s-card-text text-white">{formatAbv(b.abv)}</span></div>
                             <div><span className="text-xs font-bold uppercase text-white/80 block tracking-widest mb-0.5">IBU</span><span className="font-bold s-card-text text-white">{b.ibu}</span></div>
                             <div><span className="text-xs font-bold uppercase text-white/80 block tracking-widest mb-0.5">Temp</span><span className="font-bold s-card-text text-white">{b.servingTemp}</span></div>
                             <div className="basis-full w-full pt-2 border-t border-white/10">
                               <AllergenBadge beer={b} variant="full" />
                             </div>
                          </div>
                        </div>
                      </div>

                      <div className="bg-white/5 s-card-pad rounded-2xl border border-white/10 backdrop-blur-md s-single-spec-enter shrink-0" style={{ transitionDelay: 'calc(90ms * var(--anim-speed))' }}>
                        <div className="text-xs font-bold uppercase tracking-widest mb-1.5" style={{ color: accentColor }}>Profilo Sensoriale</div>
                        <div className="flex flex-wrap gap-1.5">
                          {b.sensoryNotes.map(s => (
                            <span key={s} className="px-2.5 py-1 bg-white/10 rounded-full font-medium s-card-text-sm border border-white/5">
                              {s}
                            </span>
                          ))}
                        </div>

                        {b.ingredients && (
                          <div className="mt-2.5 pt-2.5 border-t border-white/10">
                            <span className="text-xs font-bold uppercase tracking-widest block mb-1" style={{ color: accentColor }}>Ingredienti</span>
                            <p className="text-white/90 leading-relaxed s-card-text font-sans">
                              {b.ingredients}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Navigation between beers in the gallery */}
                      <nav aria-label={`Navigazione galleria ${b.name}`} className="flex items-center justify-between gap-1.5 sm:gap-2 pt-2 z-20">
                        <button
                          type="button"
                          onClick={() => scrollToScene(i === 0 ? 4 : sceneIdx - 1)}
                          aria-label={`Vai alla birra precedente: ${BEERS[i === 0 ? 2 : i - 1].name}`}
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center gap-1 px-2.5 sm:px-4 py-2 rounded-full border border-white/20 text-white/90 hover:text-white hover:border-[#D4A24E] hover:bg-white/5 transition-all text-[11px] sm:text-xs font-mono uppercase tracking-wider whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D4A24E]"
                        >
                          <ChevronLeft size={15} aria-hidden="true" className="shrink-0" />
                          <span>{BEERS[i === 0 ? 2 : i - 1].name}</span>
                        </button>
                        
                        <div className="flex items-center shrink-0">
                          {BEERS.map((beerItem, bIdx) => (
                            <button
                              key={beerItem.name}
                              type="button"
                              onClick={() => scrollToScene(bIdx + 2)}
                              aria-label={`Visualizza scheda della birra ${beerItem.name}`}
                              aria-current={bIdx === i ? 'true' : undefined}
                              className="min-w-[44px] min-h-[44px] p-2.5 flex items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D4A24E] group"
                            >
                              <span
                                className={`w-3 h-3 rounded-full transition-all block ${
                                  bIdx === i ? 'scale-125 ring-2 ring-white/60' : 'opacity-40 group-hover:opacity-80'
                                }`}
                                style={{ backgroundColor: beerItem.color }}
                              />
                            </button>
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={() => scrollToScene(i === 2 ? 2 : sceneIdx + 1)}
                          aria-label={`Vai alla birra successiva: ${BEERS[i === 2 ? 0 : i + 1].name}`}
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center gap-1 px-2.5 sm:px-4 py-2 rounded-full border border-white/20 text-white/90 hover:text-white hover:border-[#D4A24E] hover:bg-white/5 transition-all text-[11px] sm:text-xs font-mono uppercase tracking-wider whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D4A24E]"
                        >
                          <span>{BEERS[i === 2 ? 0 : i + 1].name}</span>
                          <ChevronRight size={15} aria-hidden="true" className="shrink-0" />
                        </button>
                      </nav>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
          </section>
        );
      })}

      {/* SCENE 5: SCEGLI */}
      <section className="beer-scene relative min-h-[100dvh] w-full snap-start overflow-hidden text-white" data-scene="5">
        <CornerBrackets />
        <MicroLabels counter="06/07" />
        <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center font-bold text-[clamp(15rem,40vw,30rem)] text-white pointer-events-none is-anim s5-watermark">
          03
        </div>
        
        <div className="relative w-full h-full flex flex-col items-center justify-center px-4 pt-20 pb-20 md:pt-24 md:pb-12">
          <h2 className="text-[clamp(2.5rem,6vw,5rem)] md:text-7xl font-bold tracking-tighter mb-8 md:mb-16 z-20 is-anim s5-headline">
            SCEGLI LA TUA
          </h2>
          <div className="flex flex-row justify-center items-end gap-2 md:gap-16 h-[50vh] md:h-[60vh] w-full max-w-5xl z-20">
            {BEERS.map((b, i) => (
              <button 
                key={b.name} 
                type="button"
                onClick={() => scrollToScene(i + 2)}
                className="group flex-1 flex flex-col items-center h-full relative cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D4A24E] rounded-2xl text-left"
              >
                <span className="sr-only">Visualizza scheda dettagliata di </span>
                <div aria-hidden="true" className={`absolute bottom-[20%] w-[30%] h-full bg-gradient-to-t from-current to-transparent is-anim s5-col`} style={{ color: b.color, transitionDelay: `calc(${i * 160}ms * var(--anim-speed))` }} />
                
                <div className="relative flex-1 flex items-end justify-center mb-4 md:mb-6 w-full min-h-0 transition-transform md:group-hover:-translate-y-2" style={{ transitionDuration: 'calc(300ms * var(--anim-speed))', background: 'none' }}>
                  <div aria-hidden="true" className={`absolute inset-0 rounded-full transition-all is-anim s5-glow s5-bottle`} style={{ background: `radial-gradient(circle, ${b.color} 0%, transparent 70%)`, filter: 'blur(35px)', transitionDelay: `calc(${800 + i * 160}ms * var(--anim-speed))`, transitionDuration: 'calc(300ms * var(--anim-speed))' }} />
                  <img
                    src={cloudinaryUrl(b.image, { width: 480, crop: 'limit' })}
                    srcSet={cloudinarySrcSet(b.image, [320, 480, 640], { crop: 'limit' })}
                    sizes="(max-width: 768px) 30vw, 320px"
                    width={480}
                    height={853}
                    alt={`Bottiglia da 330 ml di ${b.name}, birra artigianale ${b.style} del birrificio Hop Storm di Roma`}
                    loading="lazy"
                    decoding="async"
                    className={`relative h-full w-auto object-contain is-anim s5-bottle`}
                    style={{ transitionDelay: `calc(${800 + i * 160}ms * var(--anim-speed))`, background: 'none' }}
                  />
                </div>
                
                <div className={`text-center is-anim s5-headline`} style={{ transitionDelay: `calc(${800 + i * 160}ms * var(--anim-speed))` }}>
                  <div className="text-sm md:text-xl font-bold tracking-tight">{b.name}</div>
                  <div className="mt-1">
                    <AllergenBadge beer={b} variant="compact" className="text-center text-xs" />
                  </div>
                  <div className="text-xs font-mono uppercase tracking-[0.2em] mt-1 md:mt-2 font-semibold" style={{ color: b.textColor || b.color }}>{b.style}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SCENE 6: CHIUSURA */}
      <section className="beer-scene relative min-h-[100dvh] w-full snap-start overflow-hidden flex flex-col items-center justify-center text-[#0E0E0E] z-10" data-scene="6">
        <div aria-hidden="true" className="s6-wash" />
        {/* Diagonal grid backdrop */}
        <div aria-hidden="true" className="absolute inset-0 s6-grid pointer-events-none" style={{ backgroundImage: 'linear-gradient(45deg, rgba(0,0,0,0.05) 25%, transparent 25%, transparent 75%, rgba(0,0,0,0.05) 75%, rgba(0,0,0,0.05)), linear-gradient(45deg, rgba(0,0,0,0.05) 25%, transparent 25%, transparent 75%, rgba(0,0,0,0.05) 75%, rgba(0,0,0,0.05))', backgroundSize: '20px 20px', backgroundPosition: '0 0, 10px 10px' }} />

        <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center pointer-events-none -z-10 s6-rings">
           <div className="absolute w-[80vmin] h-[80vmin] border border-[#D4A24E]/30 rounded-full s6-ring-out" />
           <div className="absolute w-[60vmin] h-[60vmin] border border-[#D4A24E]/30 rounded-full s6-ring-in" />
           <div className="absolute w-[60vmin] h-[60vmin] border border-[#D4A24E]/30 rounded-full s6-ring-sweep" />
           <div className="s6-ring-radar" />
        </div>
        <div aria-hidden="true" className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#D4A24E] s6-light-bar shadow-[0_0_15px_#D4A24E] hidden lg:block" />

        <div className="text-center relative z-10 flex flex-col items-center">
          <div className="text-sm md:text-lg font-mono uppercase tracking-[0.3em] mb-4 text-[#7A5618] font-semibold">
            <BlurEdgeText text="ASSAGGIALE" delayOffset={0} />
          </div>
          
          <div className="relative inline-block">
            <div aria-hidden="true" className="s6-bloom-flash" />
            <h2 className="text-[clamp(4rem,10vw,9rem)] font-bold tracking-tighter leading-none mb-2 text-black relative z-10 flex items-baseline justify-center">
              <BlurEdgeText text="TUTTE" delayOffset={670} color="#000000" />
              <span className="s6-dot leading-none" aria-hidden="true">.</span>
            </h2>
            <div aria-hidden="true" className="h-[2px] bg-[#D4A24E] w-full mb-8 s6-claim-line" />
          </div>
          
          <div className="s6-cta">
            <a 
              href="/shop" 
              onClick={() => trackEvent('click_order', { posizione: 'beers_closing' })}
              className="inline-flex bg-[#D4A24E] text-black hover:bg-[#C2903C] transition-colors px-8 py-4 rounded-full font-bold text-sm uppercase tracking-wider"
            >
              Ordina Online
            </a>
          </div>
        </div>
      </section>
    </section>
  );
}
