import { useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles, Snowflake, Lightbulb, Send } from 'lucide-react';
import { useTheme, type FestiveLightMode } from '../context/ThemeContext';
import { SantaSleighGraphic, triggerFestiveBurstAt } from './SeasonalBackdrop';

interface DroppedGift {
  id: number;
  leftPct: number;
  color: 'red' | 'green' | 'gold';
  swayPx: number;
}

const BULB_PALETTE = [
  { fill: '#EF4444', glow: 'rgba(239, 68, 68, 0.55)', stroke: '#991B1B' },
  { fill: '#22C55E', glow: 'rgba(34, 197, 94, 0.55)', stroke: '#166534' },
  { fill: '#FBBF24', glow: 'rgba(251, 191, 36, 0.6)', stroke: '#92400E' },
  { fill: '#F8FAFC', glow: 'rgba(248, 250, 252, 0.6)', stroke: '#475569' },
];

export function DecemberHeroGarland() {
  const { seasonState, festiveLightMode, incrementFestiveCheer } = useTheme();
  const [toggledBulbs, setToggledBulbs] = useState<Record<number, boolean>>({});
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const bulbCount = isMobile ? 10 : 18;
  const bulbs = useMemo(() => {
    return Array.from({ length: bulbCount }, (_, idx) => {
      const palette = BULB_PALETTE[idx % BULB_PALETTE.length];
      // Gentle catenary drape height in px
      const progress = idx / Math.max(1, bulbCount - 1);
      const wave = Math.sin(progress * Math.PI * 3) * 5;
      return {
        id: idx,
        palette,
        offsetY: Math.round(4 + Math.abs(wave)),
        twinkleDur: `${1.8 + ((idx * 0.37) % 1.6)}s`,
        twinkleDelay: `${-((idx * 0.42) % 2.2)}s`,
        chaseDelay: `${(idx * 0.14).toFixed(2)}s`,
      };
    });
  }, [bulbCount]);

  if (seasonState.season !== 'christmas') return null;

  const handleBulbClick = (idx: number, e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setToggledBulbs((prev) => ({
      ...prev,
      [idx]: prev[idx] === undefined ? festiveLightMode === 'off' : !prev[idx],
    }));
    const rect = e.currentTarget.getBoundingClientRect();
    triggerFestiveBurstAt(rect.left + rect.width / 2, rect.top + rect.height / 2);
    incrementFestiveCheer();
  };

  return (
    <div
      data-festive-ignore="true"
      className="relative w-full overflow-hidden border-b border-[var(--hf-border)]/70 bg-gradient-to-b from-[#0b2418]/12 via-transparent to-transparent dark:from-[#06130c]/70 select-none"
      aria-label="Interactive holiday string lights"
    >
      {/* Subtle Evergreen Cord */}
      <svg
        viewBox="0 0 1200 18"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="w-full h-3.5 block pointer-events-none"
      >
        <path
          d="M0 3 Q 200 16, 400 4 T 800 4 T 1200 4"
          stroke="#14532D"
          strokeWidth="2.5"
          fill="none"
        />
      </svg>

      {/* Interactive Clickable Holiday Bulbs */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 -mt-2.5 pb-1.5 flex items-start justify-between">
        {bulbs.map((bulb) => {
          const isIndividuallyToggled = toggledBulbs[bulb.id];
          const isLit =
            isIndividuallyToggled !== undefined
              ? isIndividuallyToggled
              : festiveLightMode !== 'off';

          const animClass = !isLit
            ? ''
            : festiveLightMode === 'twinkle'
              ? 'hf-anim-bulb-twinkle'
              : festiveLightMode === 'chase'
                ? 'hf-anim-bulb-chase'
                : '';

          return (
            <button
              key={bulb.id}
              type="button"
              onClick={(e) => handleBulbClick(bulb.id, e)}
              aria-label={`Toggle holiday light ${bulb.id + 1}`}
              title="Click to toggle holiday bulb"
              style={{
                transform: `translateY(${bulb.offsetY}px)`,
              }}
              className="group relative flex flex-col items-center p-1 rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hf-accent)] transition-transform hover:scale-125 active:scale-95"
            >
              {/* Bulb Socket */}
              <span className="block w-2 h-1.5 rounded-t-sm bg-[#14532D] border border-[#064E3B]" />
              {/* Glowing Bulb Glass */}
              <span
                className={`block w-3 h-4 sm:w-3.5 sm:h-4.5 rounded-b-full rounded-t-sm border transition-opacity ${animClass}`}
                style={{
                  backgroundColor: isLit ? bulb.palette.fill : '#64748B',
                  borderColor: isLit ? bulb.palette.stroke : '#334155',
                  opacity: isLit ? 1 : 0.38,
                  boxShadow: isLit ? `0 0 10px 2px ${bulb.palette.glow}` : 'none',
                  ['--hf-dur' as string]: bulb.twinkleDur,
                  ['--hf-delay' as string]:
                    festiveLightMode === 'chase' ? bulb.chaseDelay : bulb.twinkleDelay,
                }}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function DecemberHeroSkyStage() {
  const { seasonState, sleighPassId, triggerSleighFlyby, incrementFestiveCheer } = useTheme();
  const [droppedGifts, setDroppedGifts] = useState<DroppedGift[]>([]);
  const giftSeqRef = useRef(0);

  useEffect(() => {
    if (seasonState.season !== 'christmas' || sleighPassId <= 1) return;

    const colors: Array<'red' | 'green' | 'gold'> = ['red', 'green', 'gold'];
    const spawned: DroppedGift[] = Array.from({ length: 3 }, (_, idx) => {
      const id = ++giftSeqRef.current;
      return {
        id,
        leftPct: 18 + idx * 24 + (sleighPassId % 7),
        color: colors[(sleighPassId + idx) % colors.length],
        swayPx: (idx % 2 === 0 ? 1 : -1) * (10 + idx * 5),
      };
    });

    setDroppedGifts((prev) => [...prev.slice(-5), ...spawned]);

    const timer = window.setTimeout(() => {
      const spawnedIds = new Set(spawned.map((g) => g.id));
      setDroppedGifts((prev) => prev.filter((g) => !spawnedIds.has(g.id)));
    }, 9500);

    return () => window.clearTimeout(timer);
  }, [seasonState.season, sleighPassId]);

  if (seasonState.season !== 'christmas') return null;

  const handleSleighClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    triggerFestiveBurstAt(rect.left + rect.width * 0.45, rect.top + rect.height * 0.5);
    incrementFestiveCheer();
    triggerSleighFlyby();
  };

  const handleGiftPop = (giftId: number, e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    triggerFestiveBurstAt(rect.left + rect.width / 2, rect.top + rect.height / 2);
    incrementFestiveCheer();
    setDroppedGifts((prev) => prev.filter((g) => g.id !== giftId));
  };

  return (
    <div
      aria-hidden="false"
      className="pointer-events-none relative w-full h-14 sm:h-18 z-20"
    >
      {/* Interactive Santa Sleigh in dedicated Hero sky corridor (never overlaps page headings) */}
      <div
        key={sleighPassId}
        className={`${
          sleighPassId > 1 ? 'hf-anim-sleigh-express' : 'hf-anim-sleigh-glide'
        } absolute top-0 left-0`}
      >
        <button
          type="button"
          onClick={handleSleighClick}
          data-festive-ignore="true"
          title="Click Santa's sleigh to drop holiday gifts"
          aria-label="Click Santa's sleigh to trigger a gift drop"
          className="pointer-events-auto cursor-pointer bg-transparent border-0 p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-lg transition-transform hover:scale-105 active:scale-95"
        >
          <SantaSleighGraphic className="w-[165px] sm:w-[235px] h-auto" />
        </button>
      </div>

      {/* Poppable Wrapped Gifts Dropped from Santa's Sleigh */}
      {droppedGifts.map((gift) => {
        const boxFill =
          gift.color === 'red' ? '#DC2626' : gift.color === 'green' ? '#15803D' : '#D97706';
        const ribbonFill = gift.color === 'gold' ? '#DC2626' : '#FBBF24';

        return (
          <button
            key={gift.id}
            type="button"
            data-festive-ignore="true"
            onClick={(e) => handleGiftPop(gift.id, e)}
            aria-label="Pop festive gift box"
            title="Click gift box to pop sparkles!"
            style={{
              left: `${gift.leftPct}%`,
              ['--hf-sway' as string]: `${gift.swayPx}px`,
            }}
            className="hf-anim-gift-float pointer-events-auto absolute top-2 p-1.5 rounded-xl cursor-pointer hover:scale-115 active:scale-90 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <svg width="32" height="32" viewBox="0 0 28 28" fill="none" className="drop-shadow-md">
              <rect x="4" y="9" width="20" height="16" rx="2.5" fill={boxFill} stroke="#1E293B" strokeWidth="1.2" />
              <rect x="3" y="6.5" width="22" height="4.5" rx="1.5" fill={boxFill} stroke="#1E293B" strokeWidth="1.2" />
              <rect x="12" y="6.5" width="4" height="18.5" fill={ribbonFill} />
              <path
                d="M14 6.5C11.5 3 8 3.5 9.5 6.5M14 6.5C16.5 3 20 3.5 18.5 6.5"
                stroke={ribbonFill}
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>
        );
      })}
    </div>
  );
}

export function DecemberFestiveControls() {
  const {
    seasonState,
    festiveLightMode,
    setFestiveLightMode,
    festiveSnowBoost,
    toggleFestiveSnowBoost,
    triggerSleighFlyby,
    festiveCheerCount,
    incrementFestiveCheer,
  } = useTheme();

  if (seasonState.season !== 'christmas') return null;

  const nextLightModeMap: Record<FestiveLightMode, FestiveLightMode> = {
    twinkle: 'chase',
    chase: 'steady',
    steady: 'off',
    off: 'twinkle',
  };

  const lightModeLabelMap: Record<FestiveLightMode, string> = {
    twinkle: 'Lights: Twinkle',
    chase: 'Lights: Chase',
    steady: 'Lights: Steady',
    off: 'Lights: Off',
  };

  const handleFlyClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    triggerFestiveBurstAt(rect.left + rect.width / 2, rect.top);
    incrementFestiveCheer();
    triggerSleighFlyby();
  };

  const handleSnowClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    triggerFestiveBurstAt(rect.left + rect.width / 2, rect.top);
    toggleFestiveSnowBoost();
  };

  const handleLightsClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    triggerFestiveBurstAt(rect.left + rect.width / 2, rect.top);
    setFestiveLightMode(nextLightModeMap[festiveLightMode]);
  };

  return (
    <div
      data-festive-ignore="true"
      className="pt-3 mt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2"
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={handleFlyClick}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
        >
          <Send className="h-3.5 w-3.5 text-amber-300 shrink-0" />
          <span>Fly Sleigh</span>
        </button>

        <button
          type="button"
          onClick={handleSnowClick}
          aria-pressed={festiveSnowBoost}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-lg border text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap ${
            festiveSnowBoost
              ? 'bg-emerald-600/80 border-emerald-300/60 hover:bg-emerald-600'
              : 'bg-white/15 hover:bg-white/25 border-white/25'
          }`}
        >
          <Snowflake className="h-3.5 w-3.5 text-sky-200 shrink-0" />
          <span>{festiveSnowBoost ? 'Snow Flurry: On' : 'Snow Flurry'}</span>
        </button>

        <button
          type="button"
          onClick={handleLightsClick}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
        >
          <Lightbulb className="h-3.5 w-3.5 text-amber-300 shrink-0" />
          <span>{lightModeLabelMap[festiveLightMode]}</span>
        </button>
      </div>

      {festiveCheerCount > 0 && (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-200 tabular-nums whitespace-nowrap">
          <Sparkles className="h-3.5 w-3.5 shrink-0" />
          <span>{festiveCheerCount} sparkles</span>
        </span>
      )}
    </div>
  );
}
