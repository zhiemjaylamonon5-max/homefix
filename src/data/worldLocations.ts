export interface CityLocation {
  name: string;
  lat: number;
  lon: number;
  timeZone: string;
}

export interface RegionLocation {
  name: string;
  cities: CityLocation[];
}

export interface CountryLocation {
  name: string;
  code: string;
  regions: RegionLocation[];
}

export interface SelectedLocation {
  country: string;
  region: string;
  city: string;
  customTown: string;
  lat: number;
  lon: number;
  timeZone: string;
}

export const WORLD_LOCATIONS: CountryLocation[] = [
  {
    name: 'Philippines',
    code: 'PH',
    regions: [
      {
        name: 'Davao Region',
        cities: [
          { name: 'Mati City', lat: 6.9551, lon: 126.2166, timeZone: 'Asia/Manila' },
          { name: 'Davao City', lat: 7.1907, lon: 125.4553, timeZone: 'Asia/Manila' },
          { name: 'Tagum City', lat: 7.4478, lon: 125.8078, timeZone: 'Asia/Manila' },
        ],
      },
      {
        name: 'Metro Manila (NCR)',
        cities: [
          { name: 'Manila', lat: 14.5995, lon: 120.9842, timeZone: 'Asia/Manila' },
          { name: 'Quezon City', lat: 14.676, lon: 121.0437, timeZone: 'Asia/Manila' },
          { name: 'Makati', lat: 14.5547, lon: 121.0244, timeZone: 'Asia/Manila' },
        ],
      },
      {
        name: 'Central Visayas',
        cities: [
          { name: 'Cebu City', lat: 10.3157, lon: 123.8854, timeZone: 'Asia/Manila' },
          { name: 'Lapu-Lapu City', lat: 10.3103, lon: 123.9494, timeZone: 'Asia/Manila' },
          { name: 'Tagbilaran', lat: 9.65, lon: 123.85, timeZone: 'Asia/Manila' },
        ],
      },
      {
        name: 'Calabarzon',
        cities: [
          { name: 'Calamba', lat: 14.2117, lon: 121.1653, timeZone: 'Asia/Manila' },
          { name: 'Antipolo', lat: 14.5866, lon: 121.1753, timeZone: 'Asia/Manila' },
        ],
      },
      {
        name: 'Cordillera (CAR)',
        cities: [{ name: 'Baguio City', lat: 16.4023, lon: 120.596, timeZone: 'Asia/Manila' }],
      },
    ],
  },
  {
    name: 'United States',
    code: 'US',
    regions: [
      {
        name: 'California',
        cities: [
          { name: 'Los Angeles', lat: 34.0522, lon: -118.2437, timeZone: 'America/Los_Angeles' },
          { name: 'San Francisco', lat: 37.7749, lon: -122.4194, timeZone: 'America/Los_Angeles' },
        ],
      },
      {
        name: 'New York',
        cities: [
          { name: 'New York City', lat: 40.7128, lon: -74.006, timeZone: 'America/New_York' },
          { name: 'Buffalo', lat: 42.8864, lon: -78.8784, timeZone: 'America/New_York' },
        ],
      },
      {
        name: 'Florida',
        cities: [
          { name: 'Miami', lat: 25.7617, lon: -80.1918, timeZone: 'America/New_York' },
          { name: 'Orlando', lat: 28.5383, lon: -81.3792, timeZone: 'America/New_York' },
        ],
      },
      {
        name: 'Illinois',
        cities: [{ name: 'Chicago', lat: 41.8781, lon: -87.6298, timeZone: 'America/Chicago' }],
      },
      {
        name: 'Hawaii',
        cities: [{ name: 'Honolulu', lat: 21.3069, lon: -157.8583, timeZone: 'Pacific/Honolulu' }],
      },
      {
        name: 'Alaska',
        cities: [{ name: 'Anchorage', lat: 61.2181, lon: -149.9003, timeZone: 'America/Anchorage' }],
      },
    ],
  },
  {
    name: 'Japan',
    code: 'JP',
    regions: [
      {
        name: 'Kanto',
        cities: [
          { name: 'Tokyo', lat: 35.6762, lon: 139.6503, timeZone: 'Asia/Tokyo' },
          { name: 'Yokohama', lat: 35.4437, lon: 139.638, timeZone: 'Asia/Tokyo' },
        ],
      },
      {
        name: 'Kansai',
        cities: [
          { name: 'Osaka', lat: 34.6937, lon: 135.5023, timeZone: 'Asia/Tokyo' },
          { name: 'Kyoto', lat: 35.0116, lon: 135.7681, timeZone: 'Asia/Tokyo' },
        ],
      },
      {
        name: 'Hokkaido',
        cities: [{ name: 'Sapporo', lat: 43.0618, lon: 141.3545, timeZone: 'Asia/Tokyo' }],
      },
    ],
  },
  {
    name: 'Canada',
    code: 'CA',
    regions: [
      {
        name: 'Ontario',
        cities: [
          { name: 'Toronto', lat: 43.6532, lon: -79.3832, timeZone: 'America/Toronto' },
          { name: 'Ottawa', lat: 45.4215, lon: -75.6972, timeZone: 'America/Toronto' },
        ],
      },
      {
        name: 'British Columbia',
        cities: [{ name: 'Vancouver', lat: 49.2827, lon: -123.1207, timeZone: 'America/Vancouver' }],
      },
      {
        name: 'Quebec',
        cities: [{ name: 'Montreal', lat: 45.5017, lon: -73.5673, timeZone: 'America/Toronto' }],
      },
    ],
  },
  {
    name: 'United Kingdom',
    code: 'GB',
    regions: [
      {
        name: 'England',
        cities: [
          { name: 'London', lat: 51.5074, lon: -0.1278, timeZone: 'Europe/London' },
          { name: 'Manchester', lat: 53.4808, lon: -2.2426, timeZone: 'Europe/London' },
        ],
      },
      {
        name: 'Scotland',
        cities: [{ name: 'Edinburgh', lat: 55.9533, lon: -3.1883, timeZone: 'Europe/London' }],
      },
    ],
  },
  {
    name: 'Australia',
    code: 'AU',
    regions: [
      {
        name: 'New South Wales',
        cities: [{ name: 'Sydney', lat: -33.8688, lon: 151.2093, timeZone: 'Australia/Sydney' }],
      },
      {
        name: 'Victoria',
        cities: [{ name: 'Melbourne', lat: -37.8136, lon: 144.9631, timeZone: 'Australia/Melbourne' }],
      },
      {
        name: 'Queensland',
        cities: [{ name: 'Brisbane', lat: -27.4698, lon: 153.0251, timeZone: 'Australia/Brisbane' }],
      },
    ],
  },
  {
    name: 'New Zealand',
    code: 'NZ',
    regions: [
      {
        name: 'Auckland Region',
        cities: [{ name: 'Auckland', lat: -36.8485, lon: 174.7633, timeZone: 'Pacific/Auckland' }],
      },
      {
        name: 'Canterbury',
        cities: [{ name: 'Christchurch', lat: -43.532, lon: 172.6306, timeZone: 'Pacific/Auckland' }],
      },
    ],
  },
  {
    name: 'Singapore',
    code: 'SG',
    regions: [
      {
        name: 'Central Region',
        cities: [{ name: 'Singapore', lat: 1.3521, lon: 103.8198, timeZone: 'Asia/Singapore' }],
      },
    ],
  },
  {
    name: 'South Korea',
    code: 'KR',
    regions: [
      {
        name: 'Seoul Capital Area',
        cities: [{ name: 'Seoul', lat: 37.5665, lon: 126.978, timeZone: 'Asia/Seoul' }],
      },
      {
        name: 'Yeongnam',
        cities: [{ name: 'Busan', lat: 35.1796, lon: 129.0756, timeZone: 'Asia/Seoul' }],
      },
    ],
  },
  {
    name: 'France',
    code: 'FR',
    regions: [
      {
        name: 'Ile-de-France',
        cities: [{ name: 'Paris', lat: 48.8566, lon: 2.3522, timeZone: 'Europe/Paris' }],
      },
      {
        name: "Provence-Alpes-Cote d'Azur",
        cities: [{ name: 'Nice', lat: 43.7102, lon: 7.262, timeZone: 'Europe/Paris' }],
      },
    ],
  },
  {
    name: 'Germany',
    code: 'DE',
    regions: [
      {
        name: 'Bavaria',
        cities: [{ name: 'Munich', lat: 48.1351, lon: 11.582, timeZone: 'Europe/Berlin' }],
      },
      {
        name: 'Berlin',
        cities: [{ name: 'Berlin', lat: 52.52, lon: 13.405, timeZone: 'Europe/Berlin' }],
      },
    ],
  },
  {
    name: 'Norway',
    code: 'NO',
    regions: [
      {
        name: 'Oslo',
        cities: [{ name: 'Oslo', lat: 59.9139, lon: 10.7522, timeZone: 'Europe/Oslo' }],
      },
      {
        name: 'Troms',
        cities: [{ name: 'Tromso', lat: 69.6492, lon: 18.9553, timeZone: 'Europe/Oslo' }],
      },
    ],
  },
  {
    name: 'Brazil',
    code: 'BR',
    regions: [
      {
        name: 'Sao Paulo',
        cities: [{ name: 'Sao Paulo', lat: -23.5505, lon: -46.6333, timeZone: 'America/Sao_Paulo' }],
      },
      {
        name: 'Rio de Janeiro',
        cities: [{ name: 'Rio de Janeiro', lat: -22.9068, lon: -43.1729, timeZone: 'America/Sao_Paulo' }],
      },
      {
        name: 'Amazonas',
        cities: [{ name: 'Manaus', lat: -3.119, lon: -60.0217, timeZone: 'America/Manaus' }],
      },
    ],
  },
  {
    name: 'Argentina',
    code: 'AR',
    regions: [
      {
        name: 'Buenos Aires',
        cities: [{ name: 'Buenos Aires', lat: -34.6037, lon: -58.3816, timeZone: 'America/Argentina/Buenos_Aires' }],
      },
      {
        name: 'Tierra del Fuego',
        cities: [{ name: 'Ushuaia', lat: -54.8019, lon: -68.303, timeZone: 'America/Argentina/Ushuaia' }],
      },
    ],
  },
  {
    name: 'South Africa',
    code: 'ZA',
    regions: [
      {
        name: 'Western Cape',
        cities: [{ name: 'Cape Town', lat: -33.9249, lon: 18.4241, timeZone: 'Africa/Johannesburg' }],
      },
      {
        name: 'Gauteng',
        cities: [{ name: 'Johannesburg', lat: -26.2041, lon: 28.0473, timeZone: 'Africa/Johannesburg' }],
      },
    ],
  },
  {
    name: 'United Arab Emirates',
    code: 'AE',
    regions: [
      {
        name: 'Dubai',
        cities: [{ name: 'Dubai', lat: 25.2048, lon: 55.2708, timeZone: 'Asia/Dubai' }],
      },
      {
        name: 'Abu Dhabi',
        cities: [{ name: 'Abu Dhabi', lat: 24.4539, lon: 54.3773, timeZone: 'Asia/Dubai' }],
      },
    ],
  },
  {
    name: 'India',
    code: 'IN',
    regions: [
      {
        name: 'Maharashtra',
        cities: [{ name: 'Mumbai', lat: 19.076, lon: 72.8777, timeZone: 'Asia/Kolkata' }],
      },
      {
        name: 'Delhi',
        cities: [{ name: 'New Delhi', lat: 28.6139, lon: 77.209, timeZone: 'Asia/Kolkata' }],
      },
    ],
  },
];

export const DEFAULT_LOCATION: SelectedLocation = {
  country: 'Philippines',
  region: 'Davao Region',
  city: 'Mati City',
  customTown: '',
  lat: 6.9551,
  lon: 126.2166,
  timeZone: 'Asia/Manila',
};

export function detectLocationFromBrowser(): SelectedLocation {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!tz) return DEFAULT_LOCATION;

    for (const country of WORLD_LOCATIONS) {
      for (const region of country.regions) {
        for (const city of region.cities) {
          if (city.timeZone.toLowerCase() === tz.toLowerCase()) {
            return {
              country: country.name,
              region: region.name,
              city: city.name,
              customTown: '',
              lat: city.lat,
              lon: city.lon,
              timeZone: city.timeZone,
            };
          }
        }
      }
    }

    const areaPrefix = tz.split('/')[0]?.toLowerCase();
    if (areaPrefix === 'europe') {
      return {
        country: 'United Kingdom',
        region: 'England',
        city: 'London',
        customTown: '',
        lat: 51.5074,
        lon: -0.1278,
        timeZone: tz,
      };
    }
    if (areaPrefix === 'australia') {
      return {
        country: 'Australia',
        region: 'New South Wales',
        city: 'Sydney',
        customTown: '',
        lat: -33.8688,
        lon: 151.2093,
        timeZone: tz,
      };
    }
    if (areaPrefix === 'america') {
      return {
        country: 'United States',
        region: 'New York',
        city: 'New York City',
        customTown: '',
        lat: 40.7128,
        lon: -74.006,
        timeZone: tz,
      };
    }
    if (areaPrefix === 'africa') {
      return {
        country: 'South Africa',
        region: 'Western Cape',
        city: 'Cape Town',
        customTown: '',
        lat: -33.9249,
        lon: 18.4241,
        timeZone: tz,
      };
    }
    if (areaPrefix === 'asia') {
      return {
        ...DEFAULT_LOCATION,
        timeZone: tz,
      };
    }
  } catch {
    // Fallback cleanly when Intl timezone lookup is unavailable
  }

  return DEFAULT_LOCATION;
}

export function formatLocationLabel(loc: SelectedLocation): string {
  const parts = [loc.customTown.trim(), loc.city, loc.region, loc.country].filter(Boolean);
  return parts.join(', ');
}
