import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTheme } from '../context/ThemeContext';

interface ParticleSpec {
  id: number;
  left: string;
  duration: string;
  delay: string;
  sway: string;
  size: number;
  kind: number;
  spinHalf: string;
  spinEnd: string;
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

function buildParticles(count: number, seedOffset = 0, fastBoost = false): ParticleSpec[] {
  return Array.from({ length: count }, (_, idx) => {
    const n = idx + 1 + seedOffset;
    const leftPct = ((n * 37) % 94) + 3;
    const baseDur = fastBoost ? 7.5 : 11;
    const durSec = baseDur + ((n * 5) % (fastBoost ? 6 : 9));
    const delaySec = -((n * 2.3) % 16);
    const swayPx = (n % 2 === 0 ? 1 : -1) * (16 + ((n * 7) % 24));
    const size = 16 + ((n * 3) % 12);
    const spinDir = n % 2 === 0 ? 1 : -1;
    return {
      id: idx,
      left: `${leftPct}%`,
      duration: `${durSec}s`,
      delay: `${delaySec.toFixed(1)}s`,
      sway: `${swayPx}px`,
      size,
      kind: idx % 3,
      spinHalf: `${spinDir * (75 + (n % 50))}deg`,
      spinEnd: `${spinDir * (160 + (n % 80))}deg`,
    };
  });
}

function buildTwinkles(count: number): TwinkleSpec[] {
  return Array.from({ length: count }, (_, idx) => {
    const n = idx + 1;
    return {
      id: idx,
      top: `${10 + ((n * 17) % 68)}%`,
      left: `${4 + ((n * 29) % 92)}%`,
      size: 9 + ((n * 3) % 7),
      duration: `${2.8 + ((n * 0.7) % 2.4)}s`,
      delay: `${-((n * 0.8) % 3)}s`,
    };
  });
}

export function SantaSleighGraphic({ className = 'w-[220px] sm:w-[290px] h-auto' }: { className?: string }) {
  const reindeers = [
    { x: 162, y: 38, delayA: '0s', delayB: '-0.27s', isRudolph: false },
    { x: 218, y: 34, delayA: '-0.18s', delayB: '-0.45s', isRudolph: false },
    { x: 274, y: 31, delayA: '-0.09s', delayB: '-0.36s', isRudolph: true },
  ];

  return (
    <div className="hf-anim-sleigh-bob">
      <svg
        width="330"
        height="92"
        viewBox="0 0 330 92"
        fill="none"
        className={`${className} drop-shadow-[0_3px_8px_rgba(10,20,15,0.4)]`}
      >
        {/* Golden Stardust Trail */}
        <g>
          <path
            d="M16 56L19 61L24 62L19 64L16 69L13 64L8 62L13 61Z"
            fill="#FBBF24"
            stroke="#92400E"
            strokeWidth="0.7"
            className="hf-anim-twinkle"
            style={{ ['--hf-dur' as string]: '1.8s', ['--hf-delay' as string]: '0s' }}
          />
          <circle cx="34" cy="64" r="2.6" fill="#FDE68A" stroke="#B45309" strokeWidth="0.7" />
          <path
            d="M46 50L48 54L52 55L48 57L46 61L44 57L40 55L44 54Z"
            fill="#F59E0B"
            stroke="#78350F"
            strokeWidth="0.6"
            className="hf-anim-twinkle"
            style={{ ['--hf-dur' as string]: '2.1s', ['--hf-delay' as string]: '-0.6s' }}
          />
          <circle cx="62" cy="59" r="2.2" fill="#FCD34D" stroke="#92400E" strokeWidth="0.6" />
        </g>

        {/* Reins & Harness */}
        <path
          d="M142 50C160 52 178 49 186 48M186 48C206 47 224 46 242 44M242 44C262 43 278 41 297 39"
          stroke="#F59E0B"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray="2 2"
        />

        {/* Santa's Sleigh & Gift Sack */}
        <g>
          <ellipse cx="90" cy="46" rx="12" ry="11" fill="#15803D" stroke="#064E3B" strokeWidth="1.4" />
          <rect x="85" y="34" width="10" height="5" rx="2" fill="#FBBF24" stroke="#92400E" strokeWidth="1" />
          <circle cx="111" cy="44" r="9" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.3" />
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

        {/* 3-Reindeer Team with Articulated Galloping Legs */}
        {reindeers.map((deer, idx) => (
          <g key={idx} transform={`translate(${deer.x}, ${deer.y})`}>
            <g className="hf-anim-leg-b" style={{ animationDelay: deer.delayB }}>
              <path d="M9 17L4 31" stroke="#5C3A21" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M25 16L31 29" stroke="#5C3A21" strokeWidth="2.5" strokeLinecap="round" />
            </g>
            <g className="hf-anim-leg-a" style={{ animationDelay: deer.delayA }}>
              <path d="M12 17L16 32" stroke="#854D27" strokeWidth="2.7" strokeLinecap="round" />
              <path d="M27 16L22 31" stroke="#854D27" strokeWidth="2.7" strokeLinecap="round" />
            </g>
            <ellipse cx="18" cy="13" rx="13" ry="6.5" fill="#92582C" stroke="#451A03" strokeWidth="1.3" />
            <path d="M25 11L32 2L37 4L30 15Z" fill="#92582C" stroke="#451A03" strokeWidth="1.2" strokeLinejoin="round" />
            <path d="M5 11L1 9" stroke="#FDE68A" strokeWidth="2.4" strokeLinecap="round" />
            <ellipse cx="36" cy="4" rx="5.5" ry="3.8" fill="#9A5F32" stroke="#451A03" strokeWidth="1.2" />
            <path
              d="M33 1L30 -6M30 -3L27 -5M35 0L37 -7M36 -4L40 -5"
              stroke="#451A03"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
            <path d="M26 10L31 14" stroke="#DC2626" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="29" cy="14" r="1.7" fill="#FBBF24" />

            {deer.isRudolph ? (
              <g className="hf-anim-rudolph">
                <circle cx="42" cy="4" r="6" fill="rgba(239, 68, 68, 0.48)" />
                <circle cx="42" cy="4" r="3" fill="#EF4444" stroke="#7F1D1D" strokeWidth="0.9" />
                <circle cx="41.2" cy="3.2" r="0.9" fill="#FECACA" />
              </g>
            ) : (
              <circle cx="41.2" cy="4" r="1.4" fill="#1F2937" />
            )}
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

function renderChristmasParticle(kind: number, size: number, colorMode: 'light' | 'dark') {
  if (kind === 0) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <g
          stroke={colorMode === 'light' ? '#1E3A2F' : '#064E3B'}
          strokeWidth="2.8"
          strokeLinecap="round"
          opacity={colorMode === 'light' ? 0.45 : 0.65}
        >
          <path d="M12 2V22M3.3 7L20.7 17M20.7 7L3.3 17" />
        </g>
        <g stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round">
          <path d="M12 2V22M3.3 7L20.7 17M20.7 7L3.3 17" />
          <path d="M10 4.5L12 6.5L14 4.5M10 19.5L12 17.5L14 19.5" />
        </g>
      </svg>
    );
  }
  if (kind === 1) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <rect x="4" y="8" width="16" height="13" rx="2" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.4" />
        <rect x="3" y="6" width="18" height="4" rx="1.2" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.3" />
        <rect x="10.5" y="6" width="3" height="15" fill="#FBBF24" />
        <path d="M12 6C10 3 7 3.5 8 6M12 6C14 3 17 3.5 16 6" stroke="#F59E0B" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <rect x="10" y="3" width="4" height="3" rx="0.8" fill="#D97706" stroke="#78350F" strokeWidth="1" />
      <circle cx="12" cy="14" r="7.5" fill="#15803D" stroke="#064E3B" strokeWidth="1.4" />
      <path d="M6.5 14C9 12 15 16 17.5 14" stroke="#FBBF24" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="9.5" cy="10.5" r="1.5" fill="#DCFCE7" opacity="0.85" />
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

function renderWinterParticle(kind: number, size: number) {
  if (kind === 0) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <g stroke="#1E3A8A" strokeWidth="2.8" strokeLinecap="round" opacity="0.55">
          <path d="M12 2V22M3.3 7L20.7 17M20.7 7L3.3 17" />
        </g>
        <g stroke="#E0F2FE" strokeWidth="1.6" strokeLinecap="round">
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
  const { seasonState, colorMode, festiveSnowBoost, incrementFestiveCheer } = useTheme();
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [bursts, setBursts] = useState<SparkleBurst[]>([]);
  const burstSeqRef = useRef(0);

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
  const particleCount = isFestiveFlurry ? (isMobile ? 16 : 30) : isMobile ? 9 : 16;

  const particles = useMemo(
    () => buildParticles(particleCount, season.length * 13, isFestiveFlurry),
    [particleCount, season, isFestiveFlurry]
  );
  const twinkles = useMemo(() => buildTwinkles(isMobile ? 5 : 10), [isMobile]);

  return (
    <>
      {/* Non-occluding ambient layer behind <main> so typography & cards remain 100% crisp */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[5] overflow-hidden select-none"
      >
        <div
          className="absolute -top-24 -left-24 h-96 w-96 rounded-full blur-3xl"
          style={{ background: 'var(--hf-glow-1)' }}
        />
        <div
          className="absolute top-1/3 -right-24 h-80 w-80 rounded-full blur-3xl"
          style={{ background: 'var(--hf-glow-2)' }}
        />

        {season === 'spring' && <SpringButterflyScene />}
        {season === 'summer' && <SummerSeagullsScene />}
        {season === 'winter' && <WinterAuroraScene />}

        {(season === 'christmas' || season === 'winter') &&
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
              <svg width={t.size} height={t.size} viewBox="0 0 20 20" fill="none" opacity={0.62}>
                <path
                  d="M10 1L11.8 8.2L19 10L11.8 11.8L10 19L8.2 11.8L1 10L8.2 8.2Z"
                  fill={season === 'christmas' ? '#FBBF24' : '#7DD3FC'}
                  stroke={
                    colorMode === 'light'
                      ? season === 'christmas'
                        ? '#92400E'
                        : '#1E40AF'
                      : '#FFFFFF'
                  }
                  strokeWidth="0.9"
                />
              </svg>
            </div>
          ))}

        {particles.map((p) => (
          <div
            key={`pt-${season}-${isFestiveFlurry ? 'fast' : 'std'}-${p.id}`}
            className="hf-anim-fall absolute top-0"
            style={{
              left: p.left,
              ['--hf-dur' as string]: p.duration,
              ['--hf-delay' as string]: p.delay,
              ['--hf-sway' as string]: p.sway,
              ['--hf-spin-half' as string]: p.spinHalf,
              ['--hf-spin-end' as string]: p.spinEnd,
              ['--hf-particle-opacity' as string]:
                season === 'christmas'
                  ? colorMode === 'light'
                    ? '0.78'
                    : '0.75'
                  : colorMode === 'light'
                    ? '0.88'
                    : '0.85',
            }}
          >
            {season === 'christmas' && renderChristmasParticle(p.kind, p.size, colorMode)}
            {season === 'spring' && renderSpringParticle(p.kind, p.size)}
            {season === 'summer' && renderSummerParticle(p.kind, p.size)}
            {season === 'autumn' && renderAutumnParticle(p.kind, p.size)}
            {season === 'winter' && renderWinterParticle(p.kind, p.size)}
          </div>
        ))}
      </div>

      {/* Transient Tap/Click Festive Sparkle Bursts (December interactive feedback) */}
      {season === 'christmas' && bursts.length > 0 && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden select-none">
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
