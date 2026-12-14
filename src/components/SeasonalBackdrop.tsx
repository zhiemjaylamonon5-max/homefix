import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTheme } from '../context/ThemeContext';

interface ParticleSpec {
  id: number;
  left: string;
  durSec: number;
  initialProgress: number;
  swayAmp: number;
  size: number;
  kind: number;
  variant: number;
  opacity: number;
  spinEnd: number;
}

interface TwinkleSpec {
  id: number;
  top: string;
  left: string;
  size: number;
  duration: string;
  delay: string;
}

interface SparkleBurst {
  id: number;
  x: number;
  y: number;
}

export function triggerFestiveBurstAt(x: number, y: number) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('hf:festive-burst', { detail: { x, y } }));
}

const CHRISTMAS_LEFT_POSITIONS = [5, 16, 27, 38, 49, 60, 71, 82, 93];

function buildParticles(
  count: number,
  seedOffset = 0,
  fastBoost = false,
  isChristmas = false
): ParticleSpec[] {
  return Array.from({ length: count }, (_, idx) => {
    const n = idx + 1 + seedOffset;
    const baseLeft = isChristmas
      ? CHRISTMAS_LEFT_POSITIONS[idx % CHRISTMAS_LEFT_POSITIONS.length] +
        (idx >= 9 ? ((idx * 3) % 5) - 2 : 0)
      : ((n * 37) % 88) + 5;
    const clampedLeft = Math.max(4, Math.min(94, baseLeft));
    const minDur = fastBoost ? 9 : 15;
    const durSpread = fastBoost ? 6 : 9;
    const durSec = minDur + ((idx * 3 + seedOffset) % durSpread);
    const initialProgress = ((idx + 0.5) / count + ((n % 3) * 0.07)) % 1;
    const swayAmp = (idx % 2 === 0 ? 1 : -1) * (16 + ((n * 7) % 18));
    const size = 20 + ((idx * 4 + n) % 13);
    const spinDir = idx % 2 === 0 ? 1 : -1;
    const depthOpacity = 0.78 + (idx % 4) * 0.055;
    return {
      id: idx,
      left: `${clampedLeft}%`,
      durSec,
      initialProgress,
      swayAmp,
      size,
      kind: idx % 3,
      variant: Math.floor(idx / 3) % 2,
      opacity: depthOpacity,
      spinEnd: spinDir * (180 + (n % 90)),
    };
  });
}

function buildTwinkles(count: number): TwinkleSpec[] {
  return Array.from({ length: count }, (_, idx) => {
    const n = idx + 1;
    return {
      id: idx,
      top: `${3 + ((n * 5) % 14)}%`,
      left: `${6 + ((n * 19) % 88)}%`,
      size: 10 + ((n * 3) % 6),
      duration: `${2.4 + ((n * 0.6) % 2)}s`,
      delay: `${-((n * 0.7) % 2.8)}s`,
    };
  });
}

interface ReindeerDomRefs {
  body: SVGGElement | null;
  backFar: SVGGElement | null;
  frontFar: SVGGElement | null;
  backNear: SVGGElement | null;
  frontNear: SVGGElement | null;
}

function SantaSleighScene({ passId }: { passId: number }) {
  const sleighWrapRef = useRef<HTMLDivElement | null>(null);
  const santaArmRef = useRef<SVGGElement | null>(null);
  const rudolphNoseRef = useRef<SVGGElement | null>(null);
  const deerRefs = useRef<ReindeerDomRefs[]>([
    { body: null, backFar: null, frontFar: null, backNear: null, frontNear: null },
    { body: null, backFar: null, frontFar: null, backNear: null, frontNear: null },
    { body: null, backFar: null, frontFar: null, backNear: null, frontNear: null },
  ]);

  const expressBoostUntilRef = useRef<number>(0);
  const progressRef = useRef<number>(0.2);

  useEffect(() => {
    if (passId > 1) {
      progressRef.current = 0.04;
      expressBoostUntilRef.current = performance.now() + 8500;
    }
  }, [passId]);

  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const t = now / 1000;

      const isExpress = now < expressBoostUntilRef.current;
      const cycleDuration = isExpress ? 7.8 : 13.0;
      progressRef.current = (progressRef.current + dt / cycleDuration) % 1;
      const p = progressRef.current;

      // 1. Sleigh continuous horizontal glide + gentle vertical bob
      const el = sleighWrapRef.current;
      if (el) {
        const vw = window.innerWidth || 1024;
        const startX = -320;
        const endX = vw + 60;
        const x = startX + p * (endX - startX);
        const arcY = Math.sin(p * Math.PI) * -12;
        const bobY = Math.sin(t * 2.8) * 5;
        const bobRot = Math.sin(t * 2.8) * 2.3;

        let alpha = 1;
        if (p < 0.06) alpha = p / 0.06;
        else if (p > 0.93) alpha = (1 - p) / 0.07;

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${(arcY + bobY).toFixed(1)}px, 0) rotate(${bobRot.toFixed(2)}deg)`;
        el.style.opacity = String(Math.max(0, Math.min(1, alpha)).toFixed(3));
      }

      // 2. Santa Claus cheerful waving arm
      if (santaArmRef.current) {
        const waveAngle = Math.sin(t * 6.5) * 22;
        santaArmRef.current.setAttribute('transform', `rotate(${waveAngle.toFixed(1)}, 115, 40)`);
      }

      // 3. Three reindeer staggered leaping bounce & scissor-striding legs
      for (let idx = 0; idx < 3; idx++) {
        const refs = deerRefs.current[idx];
        const phase = t * 9.2 + idx * 1.15;

        if (refs.body) {
          const leapY = -Math.sin(phase) * 5.5;
          const leapTilt = -Math.cos(phase) * 5.0;
          refs.body.setAttribute(
            'transform',
            `translate(0, ${leapY.toFixed(2)}) rotate(${leapTilt.toFixed(2)}, 18, 13)`
          );
        }

        const swingFront = Math.sin(phase) * 42;
        const swingBack = Math.sin(phase + Math.PI) * 42;

        if (refs.backFar) {
          refs.backFar.setAttribute('transform', `rotate(${swingBack.toFixed(1)}, 10, 16)`);
        }
        if (refs.frontFar) {
          refs.frontFar.setAttribute('transform', `rotate(${swingFront.toFixed(1)}, 25, 15)`);
        }
        if (refs.backNear) {
          refs.backNear.setAttribute('transform', `rotate(${swingFront.toFixed(1)}, 12, 16)`);
        }
        if (refs.frontNear) {
          refs.frontNear.setAttribute('transform', `rotate(${swingBack.toFixed(1)}, 27, 15)`);
        }
      }

      // 4. Rudolph pulsing red nose glow
      if (rudolphNoseRef.current) {
        const s = 1 + Math.sin(t * 5.6) * 0.26;
        rudolphNoseRef.current.setAttribute(
          'transform',
          `translate(42, 4) scale(${s.toFixed(2)}) translate(-42, -4)`
        );
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const reindeers = [
    { x: 162, y: 38, isRudolph: false },
    { x: 218, y: 34, isRudolph: false },
    { x: 274, y: 30, isRudolph: true },
  ];

  return (
    <div
      ref={sleighWrapRef}
      className="absolute top-[66px] sm:top-[70px] left-0 pointer-events-none"
      style={{ willChange: 'transform, opacity' }}
    >
      <svg
        width="335"
        height="98"
        viewBox="0 0 335 98"
        fill="none"
        className="w-[215px] sm:w-[300px] h-auto drop-shadow-[0_3px_8px_rgba(15,23,42,0.35)]"
      >
        {/* Sparkling Golden Stardust Trail Behind Runners */}
        <g>
          <path
            d="M14 57L17.5 62.5L23 64L17.5 66L14 71L10.5 66L5 64L10.5 62.5Z"
            fill="#FBBF24"
            stroke="#92400E"
            strokeWidth="0.7"
            className="hf-anim-twinkle"
            style={{ ['--hf-dur' as string]: '1.5s', ['--hf-delay' as string]: '0s' }}
          />
          <circle cx="31" cy="66" r="2.6" fill="#FDE68A" stroke="#B45309" strokeWidth="0.7" />
          <path
            d="M44 51L46.5 55.5L51 57L46.5 58.5L44 63L41.5 58.5L37 57L41.5 55.5Z"
            fill="#F59E0B"
            stroke="#78350F"
            strokeWidth="0.6"
            className="hf-anim-twinkle"
            style={{ ['--hf-dur' as string]: '1.9s', ['--hf-delay' as string]: '-0.5s' }}
          />
          <circle cx="58" cy="61" r="2.3" fill="#FCD34D" stroke="#92400E" strokeWidth="0.6" />
          <circle
            cx="24"
            cy="52"
            r="1.9"
            fill="#FEF08A"
            stroke="#B45309"
            strokeWidth="0.5"
            className="hf-anim-twinkle"
            style={{ ['--hf-dur' as string]: '1.4s', ['--hf-delay' as string]: '-0.9s' }}
          />
        </g>

        {/* Reins & Harness */}
        <path
          d="M142 50C160 52 178 49 186 48M186 48C206 47 224 46 242 44M242 44C262 43 278 41 297 38"
          stroke="#F59E0B"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray="2 2"
        />

        {/* Santa Claus, Waving Arm & Gift Sack */}
        <g>
          <ellipse cx="90" cy="46" rx="12" ry="11" fill="#15803D" stroke="#064E3B" strokeWidth="1.4" />
          <rect x="85" y="34" width="10" height="5" rx="2" fill="#FBBF24" stroke="#92400E" strokeWidth="1" />
          <circle cx="111" cy="44" r="9" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.3" />
          <g ref={santaArmRef}>
            <path d="M115 40L125 30" stroke="#DC2626" strokeWidth="4.2" strokeLinecap="round" />
            <circle cx="126" cy="29" r="2.5" fill="#FFFFFF" stroke="#64748B" strokeWidth="0.8" />
          </g>
          <circle cx="112" cy="31" r="6" fill="#FDE68A" stroke="#78350F" strokeWidth="1.1" />
          <path d="M107 34C109 39 115 39 117 34Z" fill="#FFFFFF" stroke="#64748B" strokeWidth="0.8" />
          <path d="M106 28L112 18L120 27Z" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.1" />
          <circle cx="120" cy="27" r="2.5" fill="#FFFFFF" stroke="#64748B" strokeWidth="0.8" />
          <path
            d="M74 44C76 58 84 65 98 65H136C144 65 148 57 146 49H122C118 55 104 56 96 47L86 44Z"
            fill="#B91C1C"
            stroke="#7F1D1D"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M78 47H144" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" />
          <path
            d="M68 72H145C152 72 156 67 154 62M88 65V72M128 65V72"
            stroke="#D97706"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>

        {/* 3-Reindeer Team with 60fps Leaping Body Bounce & Articulated Striding Legs */}
        {reindeers.map((deer, idx) => (
          <g key={idx} transform={`translate(${deer.x}, ${deer.y})`}>
            <g
              ref={(node) => {
                deerRefs.current[idx].body = node;
              }}
            >
              {/* Back-far leg */}
              <g
                ref={(node) => {
                  deerRefs.current[idx].backFar = node;
                }}
              >
                <path
                  d="M10 16L6 24L3 31"
                  stroke="#78350F"
                  strokeWidth="2.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="3" cy="31" r="1.3" fill="#FDE68A" />
              </g>

              {/* Front-far leg */}
              <g
                ref={(node) => {
                  deerRefs.current[idx].frontFar = node;
                }}
              >
                <path
                  d="M25 15L31 22L35 29"
                  stroke="#78350F"
                  strokeWidth="2.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="35" cy="29" r="1.3" fill="#FDE68A" />
              </g>

              {/* Torso & Neck */}
              <ellipse cx="18" cy="13" rx="13" ry="6.5" fill="#B45309" stroke="#451A03" strokeWidth="1.3" />
              <path
                d="M25 11L32 2L37 4L30 15Z"
                fill="#B45309"
                stroke="#451A03"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              {/* Tail */}
              <path d="M5 11L1 9" stroke="#FDE68A" strokeWidth="2.4" strokeLinecap="round" />
              {/* Head */}
              <ellipse cx="36" cy="4" rx="5.5" ry="3.8" fill="#C26D32" stroke="#451A03" strokeWidth="1.2" />
              {/* Antlers */}
              <path
                d="M33 1L30 -6M30 -3L27 -5M35 0L37 -7M36 -4L40 -5"
                stroke="#D97706"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              {/* Collar & Bell */}
              <path d="M26 10L31 14" stroke="#DC2626" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx="29" cy="14" r="1.7" fill="#FBBF24" />

              {/* Back-near leg */}
              <g
                ref={(node) => {
                  deerRefs.current[idx].backNear = node;
                }}
              >
                <path
                  d="M12 16L15 24L11 32"
                  stroke="#D97706"
                  strokeWidth="2.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="11" cy="32" r="1.4" fill="#FEF3C7" />
              </g>

              {/* Front-near leg */}
              <g
                ref={(node) => {
                  deerRefs.current[idx].frontNear = node;
                }}
              >
                <path
                  d="M27 15L33 21L29 29"
                  stroke="#D97706"
                  strokeWidth="2.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="29" cy="29" r="1.4" fill="#FEF3C7" />
              </g>

              {/* Rudolph's Glowing Pulsing Red Nose */}
              {deer.isRudolph ? (
                <g ref={rudolphNoseRef}>
                  <circle cx="42" cy="4" r="6.5" fill="rgba(239, 68, 68, 0.48)" />
                  <circle cx="42" cy="4" r="3" fill="#EF4444" stroke="#7F1D1D" strokeWidth="0.9" />
                  <circle cx="41.2" cy="3.2" r="0.9" fill="#FECACA" />
                </g>
              ) : (
                <circle cx="41.2" cy="4" r="1.4" fill="#1F2937" />
              )}
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}

function SpringButterflyScene() {
  return (
    <div className="hf-anim-butterfly-glide absolute top-0 left-0 pointer-events-none">
      <svg
        width="54"
        height="48"
        viewBox="0 0 54 48"
        fill="none"
        className="drop-shadow-[0_2px_6px_rgba(190,24,93,0.28)]"
      >
        <g className="hf-anim-wing-flutter">
          <path
            d="M26 24C18 10 4 8 6 20C7 27 17 28 26 25Z"
            fill="#F472B6"
            stroke="#9D174D"
            strokeWidth="1.5"
          />
          <path
            d="M26 26C17 27 10 34 15 40C20 44 25 36 26 28Z"
            fill="#FBCFE8"
            stroke="#9D174D"
            strokeWidth="1.4"
          />
          <circle cx="15" cy="18" r="2.6" fill="#FDE68A" />
          <path
            d="M28 24C36 10 50 8 48 20C47 27 37 28 28 25Z"
            fill="#F472B6"
            stroke="#9D174D"
            strokeWidth="1.5"
          />
          <path
            d="M28 26C37 27 44 34 39 40C34 44 29 36 28 28Z"
            fill="#FBCFE8"
            stroke="#9D174D"
            strokeWidth="1.4"
          />
          <circle cx="39" cy="18" r="2.6" fill="#FDE68A" />
        </g>
        <rect x="25.5" y="16" width="3" height="19" rx="1.5" fill="#4A044E" />
        <path
          d="M26.5 16C24 11 21 9 19 10M27.5 16C30 11 33 9 35 10"
          stroke="#4A044E"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

function SummerSeagullsScene() {
  const gulls = [
    { dur: '24s', delay: '-4s', scale: 1 },
    { dur: '30s', delay: '-15s', scale: 0.78 },
  ];
  return (
    <>
      <div className="pointer-events-none absolute -top-12 right-[6%] w-72 h-72 overflow-hidden">
        <div
          className="hf-anim-sunbeam w-28 h-80 mx-auto rounded-full"
          style={{
            background:
              'linear-gradient(180deg, rgba(251, 191, 36, 0.34) 0%, rgba(56, 189, 248, 0.08) 65%, transparent 100%)',
          }}
        />
      </div>

      {gulls.map((gull, idx) => (
        <div
          key={idx}
          className="hf-anim-gull-soar absolute top-[74px] left-0 pointer-events-none"
          style={{ ['--hf-dur' as string]: gull.dur, ['--hf-delay' as string]: gull.delay }}
        >
          <svg
            width={Math.round(56 * gull.scale)}
            height={Math.round(28 * gull.scale)}
            viewBox="0 0 56 28"
            fill="none"
            className="drop-shadow-[0_1px_4px_rgba(12,30,46,0.28)]"
          >
            <g className="hf-anim-gull-flap">
              <path
                d="M4 16C12 6 22 6 28 15C34 6 44 6 52 16"
                stroke="#0F172A"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M4 16C12 6 22 6 28 15C34 6 44 6 52 16"
                stroke="#FFFFFF"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </svg>
        </div>
      ))}
    </>
  );
}

function WinterAuroraScene() {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-14 h-44 overflow-hidden">
      <svg
        viewBox="0 0 1200 220"
        preserveAspectRatio="none"
        className="hf-anim-aurora w-full h-full"
      >
        <defs>
          <linearGradient id="hfAuroraA" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(56, 189, 248, 0)" />
            <stop offset="28%" stopColor="rgba(34, 211, 238, 0.28)" />
            <stop offset="56%" stopColor="rgba(59, 130, 246, 0.26)" />
            <stop offset="82%" stopColor="rgba(52, 211, 153, 0.24)" />
            <stop offset="100%" stopColor="rgba(56, 189, 248, 0)" />
          </linearGradient>
        </defs>
        <path
          d="M0,90 C220,25 410,135 640,65 C840,10 1010,120 1200,55 L1200,160 C980,195 790,95 600,145 C400,195 210,115 0,165 Z"
          fill="url(#hfAuroraA)"
        />
      </svg>
    </div>
  );
}

function renderChristmasParticle(
  kind: number,
  variant: number,
  size: number,
  colorMode: 'light' | 'dark'
) {
  if (kind === 0) {
    const primaryStroke = colorMode === 'light' ? '#0284C7' : '#E0F7FA';
    const haloColor =
      colorMode === 'light'
        ? 'drop-shadow(0 0 2.5px rgba(255,255,255,0.95)) drop-shadow(0 1px 2px rgba(2,132,199,0.28))'
        : 'drop-shadow(0 0 3px rgba(56,189,248,0.55))';

    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        style={{ filter: haloColor }}
      >
        {colorMode === 'light' && (
          <g stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" opacity="0.9">
            <path d="M12 2V22M3.34 7L20.66 17M20.66 7L3.34 17" />
          </g>
        )}
        <g stroke={primaryStroke} strokeWidth="1.75" strokeLinecap="round">
          <path d="M12 2V22M3.34 7L20.66 17M20.66 7L3.34 17" />
          <path d="M9.8 4.4L12 6.6L14.2 4.4M9.8 19.6L12 17.4L14.2 19.6" />
          <path d="M4.6 9.8L7.4 9.3L6.8 6.5M19.4 14.2L16.6 14.7L17.2 17.5" />
          <path d="M17.2 6.5L16.6 9.3L19.4 9.8M6.8 17.5L7.4 14.7L4.6 14.2" />
        </g>
      </svg>
    );
  }

  if (kind === 1) {
    const isRed = variant === 0;
    const boxMain = isRed ? '#DC2626' : '#059669';
    const boxLid = isRed ? '#EF4444' : '#10B981';
    const boxStroke = isRed ? '#7F1D1D' : '#064E3B';

    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        className="drop-shadow-[0_2px_4px_rgba(15,23,42,0.28)]"
      >
        <rect x="4" y="9" width="16" height="12" rx="2" fill={boxMain} stroke={boxStroke} strokeWidth="1.3" />
        <rect x="3" y="6.5" width="18" height="4" rx="1.2" fill={boxLid} stroke={boxStroke} strokeWidth="1.2" />
        <rect x="10.4" y="6.5" width="3.2" height="14.5" fill="#FBBF24" />
        <rect x="4" y="13.5" width="16" height="2.4" fill="#FBBF24" />
        <path
          d="M12 6.5C9.6 2.8 6.4 3.4 8.2 6.5M12 6.5C14.4 2.8 17.6 3.4 15.8 6.5"
          stroke="#F59E0B"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  const isRed = variant === 0;
  const ballFill = isRed ? '#DC2626' : '#F59E0B';
  const ballStroke = isRed ? '#7F1D1D' : '#92400E';
  const bandColor = isRed ? '#FBBF24' : '#FEF3C7';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className="drop-shadow-[0_2px_4px_rgba(15,23,42,0.28)]"
    >
      <circle cx="12" cy="2.6" r="1.4" stroke="#94A3B8" strokeWidth="1.2" />
      <rect x="9.6" y="4" width="4.8" height="2.6" rx="0.8" fill="#CBD5E1" stroke="#475569" strokeWidth="1" />
      <circle cx="12" cy="14" r="7.4" fill={ballFill} stroke={ballStroke} strokeWidth="1.3" />
      <path d="M5.6 13.8C9 11.4 15 16.4 18.4 13.8" stroke={bandColor} strokeWidth="1.5" strokeLinecap="round" />
      <path
        d="M8.5 9.8C7.6 11 7.3 12.2 7.6 13.4"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.85"
      />
      <circle cx="10.2" cy="8.8" r="1.1" fill="#FFFFFF" opacity="0.9" />
    </svg>
  );
}

function renderSpringParticle(kind: number, size: number) {
  if (kind === 0) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <g fill="#FBCFE8" stroke="#BE185D" strokeWidth="1.2">
          <ellipse cx="12" cy="6.5" rx="3.2" ry="4.5" />
          <ellipse cx="17.2" cy="10.5" rx="3.2" ry="4.5" transform="rotate(72 17.2 10.5)" />
          <ellipse cx="15.2" cy="16.8" rx="3.2" ry="4.5" transform="rotate(144 15.2 16.8)" />
          <ellipse cx="8.8" cy="16.8" rx="3.2" ry="4.5" transform="rotate(-144 8.8 16.8)" />
          <ellipse cx="6.8" cy="10.5" rx="3.2" ry="4.5" transform="rotate(-72 6.8 10.5)" />
        </g>
        <circle cx="12" cy="12" r="2" fill="#F59E0B" />
      </svg>
    );
  }
  if (kind === 1) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path
          d="M12 3C16.5 6 18 12.5 12 21C6 12.5 7.5 6 12 3Z"
          fill="#F9A8D4"
          stroke="#9D174D"
          strokeWidth="1.3"
        />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M5 19C5 10 11 4 20 4C20 13 14 19 5 19Z"
        fill="#4ADE80"
        stroke="#15803D"
        strokeWidth="1.4"
      />
      <path d="M5 19L15 9" stroke="#166534" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

function renderSummerParticle(kind: number, size: number) {
  if (kind === 0) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path
          d="M12 2.5L14.8 8.8L21.5 9.5L16.4 14L17.9 20.8L12 17.2L6.1 20.8L7.6 14L2.5 9.5L9.2 8.8Z"
          fill="#FB923C"
          stroke="#9A3412"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (kind === 1) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path
          d="M12 3L13.8 10.2L21 12L13.8 13.8L12 21L10.2 13.8L3 12L10.2 10.2Z"
          fill="#FBBF24"
          stroke="#B45309"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="6.5" fill="#7DD3FC" stroke="#0369A1" strokeWidth="1.3" opacity="0.9" />
      <circle cx="9.8" cy="9.8" r="1.7" fill="#FFFFFF" />
    </svg>
  );
}

function renderAutumnParticle(kind: number, size: number) {
  if (kind === 0) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path
          d="M12 2L14 7L19 5.5L16.5 10.5L21 12.5L16 15.5L17 19L12 17L7 19L8 15.5L3 12.5L7.5 10.5L5 5.5L10 7Z"
          fill="#EA580C"
          stroke="#7C2D12"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path d="M12 17V22" stroke="#7C2D12" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 1) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path
          d="M6.5 10.5H17.5V13.5C17.5 17.5 14.5 20.5 12 21.5C9.5 20.5 6.5 17.5 6.5 13.5V10.5Z"
          fill="#D97706"
          stroke="#78350F"
          strokeWidth="1.3"
        />
        <path
          d="M5 10.5C5 7.5 8 5.5 12 5.5C16 5.5 19 7.5 19 10.5H5Z"
          fill="#78350F"
          stroke="#451A03"
          strokeWidth="1.3"
        />
        <path d="M12 5.5V3" stroke="#451A03" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M12 6.5V3.5" stroke="#166534" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="12" cy="14" rx="8.5" ry="6.5" fill="#F97316" stroke="#7C2D12" strokeWidth="1.3" />
      <ellipse cx="12" cy="14" rx="4.2" ry="6.5" fill="#FB923C" stroke="#9A3412" strokeWidth="1" />
    </svg>
  );
}

function renderWinterParticle(kind: number, size: number, colorMode: 'light' | 'dark') {
  if (kind === 0) {
    const stroke = colorMode === 'light' ? '#0284C7' : '#E0F2FE';
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        {colorMode === 'light' && (
          <g stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.85">
            <path d="M12 2V22M3.3 7L20.7 17M20.7 7L3.3 17" />
          </g>
        )}
        <g stroke={stroke} strokeWidth="1.6" strokeLinecap="round">
          <path d="M12 2V22M3.3 7L20.7 17M20.7 7L3.3 17" />
        </g>
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M12 2L19 12L12 22L5 12Z"
        fill="#BAE6FD"
        stroke="#1D4ED8"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M12 2V22M5 12H19" stroke="#FFFFFF" strokeWidth="1" opacity="0.85" />
    </svg>
  );
}

export function SeasonalBackdrop() {
  const { seasonState, colorMode, festiveSnowBoost, sleighPassId, incrementFestiveCheer } =
    useTheme();
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [bursts, setBursts] = useState<SparkleBurst[]>([]);
  const burstSeqRef = useRef(0);
  const particleRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const spawnBurst = useCallback((x: number, y: number) => {
    const id = ++burstSeqRef.current;
    setBursts((prev) => [...prev.slice(-10), { id, x, y }]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((item) => item.id !== id));
    }, 780);
  }, []);

  const season = seasonState.season;

  useEffect(() => {
    if (season !== 'christmas') {
      setBursts([]);
      return;
    }

    const onCustomBurst = (ev: Event) => {
      const detail = (ev as CustomEvent<{ x: number; y: number }>).detail;
      if (detail && typeof detail.x === 'number' && typeof detail.y === 'number') {
        spawnBurst(detail.x, detail.y);
      }
    };

    const onCanvasPointerDown = (ev: PointerEvent) => {
      const target = ev.target as HTMLElement | null;
      if (!target) return;
      if (
        target.closest(
          'a, button, input, select, textarea, label, [role="button"], [data-festive-ignore="true"]'
        )
      ) {
        return;
      }
      spawnBurst(ev.clientX, ev.clientY);
      incrementFestiveCheer();
    };

    window.addEventListener('hf:festive-burst', onCustomBurst);
    window.addEventListener('pointerdown', onCanvasPointerDown, { passive: true });
    return () => {
      window.removeEventListener('hf:festive-burst', onCustomBurst);
      window.removeEventListener('pointerdown', onCanvasPointerDown);
    };
  }, [season, spawnBurst, incrementFestiveCheer]);

  const isFestiveFlurry = season === 'christmas' && festiveSnowBoost;
  const particleCount =
    season === 'christmas' ? (isFestiveFlurry ? 18 : 9) : isMobile ? 9 : 14;

  const particles = useMemo(
    () => buildParticles(particleCount, season.length * 13, isFestiveFlurry, season === 'christmas'),
    [particleCount, season, isFestiveFlurry]
  );
  const twinkles = useMemo(() => buildTwinkles(isMobile ? 6 : 10), [isMobile]);

  // 60fps falling particle engine (immune to OS reduced-motion CSS overrides)
  useEffect(() => {
    let rafId = 0;
    const startTs = performance.now();

    const tick = (now: number) => {
      const elapsedSec = (now - startTs) / 1000;
      const vh = window.innerHeight || 800;

      for (let i = 0; i < particles.length; i++) {
        const el = particleRefs.current[i];
        if (!el) continue;
        const p = particles[i];
        const prog = (p.initialProgress + elapsedSec / p.durSec) % 1;
        const yPx = (-0.1 + prog * 1.22) * vh;
        const swayPx = Math.sin(prog * Math.PI * 2 + i) * p.swayAmp;

        const isUprightChristmas = season === 'christmas' && p.kind !== 0;
        const rotDeg = isUprightChristmas
          ? Math.sin(prog * Math.PI * 3 + i) * 7
          : prog * p.spinEnd;

        let alpha = p.opacity;
        if (prog < 0.08) alpha = (prog / 0.08) * p.opacity;
        else if (prog > 0.92) alpha = ((1 - prog) / 0.08) * p.opacity;

        el.style.transform = `translate3d(${swayPx.toFixed(1)}px, ${yPx.toFixed(1)}px, 0) rotate(${rotDeg.toFixed(1)}deg)`;
        el.style.opacity = String(Math.max(0, Math.min(1, alpha)).toFixed(3));
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [particles, season]);

  return (
    <>
      <div
        aria-hidden="true"
        className="fixed inset-0 z-20 pointer-events-none overflow-hidden select-none"
      >
        <div
          className="absolute -top-24 -left-24 h-96 w-96 rounded-full blur-3xl"
          style={{ background: 'var(--hf-glow-1)' }}
        />
        <div
          className="absolute top-1/3 -right-24 h-80 w-80 rounded-full blur-3xl"
          style={{ background: 'var(--hf-glow-2)' }}
        />

        {season === 'christmas' && <SantaSleighScene passId={sleighPassId} />}
        {season === 'spring' && <SpringButterflyScene />}
        {season === 'summer' && <SummerSeagullsScene />}
        {season === 'winter' && <WinterAuroraScene />}

        {(season === 'christmas' || season === 'winter' || season === 'summer') &&
          twinkles.map((t) => (
            <div
              key={`tw-${t.id}`}
              className="hf-anim-twinkle absolute"
              style={{
                top: t.top,
                left: t.left,
                ['--hf-dur' as string]: t.duration,
                ['--hf-delay' as string]: t.delay,
              }}
            >
              <svg width={t.size} height={t.size} viewBox="0 0 20 20" fill="none">
                <path
                  d="M10 1L11.8 8.2L19 10L11.8 11.8L10 19L8.2 11.8L1 10L8.2 8.2Z"
                  fill={season === 'winter' ? '#7DD3FC' : '#FBBF24'}
                  stroke={
                    colorMode === 'light'
                      ? season === 'winter'
                        ? '#1E40AF'
                        : '#92400E'
                      : '#FFFFFF'
                  }
                  strokeWidth="0.9"
                />
              </svg>
            </div>
          ))}

        {particles.map((p, idx) => (
          <div
            key={`pt-${season}-${isFestiveFlurry ? 'fast' : 'std'}-${p.id}`}
            ref={(node) => {
              particleRefs.current[idx] = node;
            }}
            className="absolute top-0"
            style={{
              left: p.left,
              willChange: 'transform, opacity',
            }}
          >
            {season === 'christmas' &&
              renderChristmasParticle(p.kind, p.variant, p.size, colorMode)}
            {season === 'spring' && renderSpringParticle(p.kind, p.size)}
            {season === 'summer' && renderSummerParticle(p.kind, p.size)}
            {season === 'autumn' && renderAutumnParticle(p.kind, p.size)}
            {season === 'winter' && renderWinterParticle(p.kind, p.size, colorMode)}
          </div>
        ))}
      </div>

      {/* Transient Tap/Click Festive Sparkle Bursts */}
      {season === 'christmas' && bursts.length > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 overflow-hidden select-none"
        >
          {bursts.map((b) => (
            <div
              key={b.id}
              className="hf-anim-sparkle-burst fixed"
              style={{ left: `${b.x}px`, top: `${b.y}px` }}
            >
              <svg width="78" height="78" viewBox="0 0 78 78" fill="none">
                <path
                  d="M39 6L43 31L68 35L43 39L39 64L35 39L10 35L35 31Z"
                  fill="#FBBF24"
                  stroke="#92400E"
                  strokeWidth="1.2"
                />
                <circle cx="17" cy="18" r="3.5" fill="#EF4444" stroke="#FFFFFF" strokeWidth="1" />
                <circle cx="60" cy="19" r="3" fill="#22C55E" stroke="#FFFFFF" strokeWidth="1" />
                <circle cx="20" cy="57" r="3" fill="#22C55E" stroke="#FFFFFF" strokeWidth="1" />
                <circle cx="59" cy="56" r="3.5" fill="#EF4444" stroke="#FFFFFF" strokeWidth="1" />
                <circle cx="39" cy="35" r="5" fill="#FEF3C7" />
              </svg>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
