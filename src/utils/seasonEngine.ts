import type { SelectedLocation } from '../data/worldLocations';

export type SeasonId = 'christmas' | 'spring' | 'summer' | 'autumn' | 'winter';
export type ColorMode = 'light' | 'dark';
export type Hemisphere = 'Northern' | 'Southern';
export type ClimateType = 'Tropical' | 'Four-Season';

export interface SeasonMetadata {
  id: SeasonId;
  label: string;
  tagline: string;
  heroImage: string;
  heroAlt: string;
  themeColorLight: string;
  themeColorDark: string;
}

export interface ComputedSeasonState {
  season: SeasonId;
  meta: SeasonMetadata;
  hemisphere: Hemisphere;
  climate: ClimateType;
  localMonth: number;
  localDateText: string;
  localTimeText: string;
}

export const SEASON_METADATA: Record<SeasonId, SeasonMetadata> = {
  christmas: {
    id: 'christmas',
    label: 'Christmas Festive',
    tagline: 'Warm holiday care and seasonal home readiness across every neighborhood.',
    heroImage: '/src/assets/images/season_hero_christmas_1797173278655.jpg',
    heroAlt: 'Modern home exterior at December twilight with pine wreaths and warm golden porch lights',
    themeColorLight: '#146C3B',
    themeColorDark: '#08110C',
  },
  spring: {
    id: 'spring',
    label: 'Spring Bloom',
    tagline: 'Fresh seasonal maintenance, garden prep, and bright home upgrades.',
    heroImage: '/src/assets/images/season_hero_spring_1797173278386.jpg',
    heroAlt: 'Bright modern home surrounded by blooming cherry blossom trees and lush green foliage',
    themeColorLight: '#BE185D',
    themeColorDark: '#130A10',
  },
  summer: {
    id: 'summer',
    label: 'Summer Coast',
    tagline: 'Cooling tune-ups, outdoor upkeep, and breezy coastal comfort.',
    heroImage: '/src/assets/images/season_hero_summer_1797173278334.jpg',
    heroAlt: 'Sunlit coastal modern home terrace overlooking crisp blue ocean waters',
    themeColorLight: '#0369A1',
    themeColorDark: '#07111C',
  },
  autumn: {
    id: 'autumn',
    label: 'Autumn Harvest',
    tagline: 'Weatherproofing, warm lighting checks, and cozy seasonal home care.',
    heroImage: '/src/assets/images/season_hero_autumn_1797173278466.jpg',
    heroAlt: 'Contemporary home framed by golden amber and burnt sienna maple trees in autumn',
    themeColorLight: '#B45309',
    themeColorDark: '#140D0A',
  },
  winter: {
    id: 'winter',
    label: 'Winter Frost',
    tagline: 'Heating checks, insulation care, and dependable winter protection.',
    heroImage: '/src/assets/images/season_hero_winter_1797173278119.jpg',
    heroAlt: 'Modern timber and glass home glowing warmly in a serene snowy winter landscape',
    themeColorLight: '#1D4ED8',
    themeColorDark: '#070D19',
  },
};

function getLocalCalendarParts(timeZone: string, date: Date) {
  try {
    const monthFormatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      month: 'numeric',
    });
    const localMonth = Number(monthFormatter.format(date)) || date.getMonth() + 1;

    const localDateText = new Intl.DateTimeFormat('en-US', {
      timeZone,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(date);

    const localTimeText = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour: 'numeric',
      minute: '2-digit',
      timeZoneName: 'short',
    }).format(date);

    return { localMonth, localDateText, localTimeText };
  } catch {
    return {
      localMonth: date.getMonth() + 1,
      localDateText: date.toDateString(),
      localTimeText: date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
    };
  }
}

export function resolveSeasonForLocation(
  location: SelectedLocation,
  now: Date = new Date()
): ComputedSeasonState {
  const hemisphere: Hemisphere = location.lat < 0 ? 'Southern' : 'Northern';
  const isTropical = Math.abs(location.lat) <= 23.5;
  const climate: ClimateType = isTropical ? 'Tropical' : 'Four-Season';

  const { localMonth, localDateText, localTimeText } = getLocalCalendarParts(
    location.timeZone,
    now
  );

  let season: SeasonId;

  if (localMonth === 12) {
    season = 'christmas';
  } else if (isTropical) {
    // Tropical dry/warm vs rainy/lush calendar by hemisphere
    if (hemisphere === 'Northern') {
      season = localMonth >= 1 && localMonth <= 5 ? 'summer' : 'spring';
    } else {
      season = localMonth >= 6 && localMonth <= 11 ? 'summer' : 'spring';
    }
  } else if (hemisphere === 'Northern') {
    if (localMonth >= 3 && localMonth <= 5) {
      season = 'spring';
    } else if (localMonth >= 6 && localMonth <= 8) {
      season = 'summer';
    } else if (localMonth >= 9 && localMonth <= 11) {
      season = 'autumn';
    } else {
      season = 'winter';
    }
  } else {
    // Southern Hemisphere four-season calendar
    if (localMonth >= 9 && localMonth <= 11) {
      season = 'spring';
    } else if (localMonth === 1 || localMonth === 2) {
      season = 'summer';
    } else if (localMonth >= 3 && localMonth <= 5) {
      season = 'autumn';
    } else {
      season = 'winter';
    }
  }

  return {
    season,
    meta: SEASON_METADATA[season],
    hemisphere,
    climate,
    localMonth,
    localDateText,
    localTimeText,
  };
}
