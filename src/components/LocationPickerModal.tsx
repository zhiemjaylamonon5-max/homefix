import { useEffect, useState, type FormEvent } from 'react';
import { MapPin, Navigation, X, Calendar, Globe2 } from 'lucide-react';
import { WORLD_LOCATIONS, type SelectedLocation } from '../data/worldLocations';
import { resolveSeasonForLocation } from '../utils/seasonEngine';
import { useTheme } from '../context/ThemeContext';

export function LocationPickerModal() {
  const {
    location,
    setLocation,
    autoDetectLocation,
    locationModalOpen,
    setLocationModalOpen,
  } = useTheme();

  const [countryName, setCountryName] = useState(location.country);
  const [regionName, setRegionName] = useState(location.region);
  const [cityName, setCityName] = useState(location.city);
  const [customTown, setCustomTown] = useState(location.customTown);

  useEffect(() => {
    if (locationModalOpen) {
      setCountryName(location.country);
      setRegionName(location.region);
      setCityName(location.city);
      setCustomTown(location.customTown);
    }
  }, [locationModalOpen, location]);

  if (!locationModalOpen) return null;

  const currentCountry =
    WORLD_LOCATIONS.find((c) => c.name === countryName) ?? WORLD_LOCATIONS[0];
  const currentRegion =
    currentCountry.regions.find((r) => r.name === regionName) ?? currentCountry.regions[0];
  const currentCity =
    currentRegion.cities.find((c) => c.name === cityName) ?? currentRegion.cities[0];

  const previewLocation: SelectedLocation = {
    country: currentCountry.name,
    region: currentRegion.name,
    city: currentCity.name,
    customTown: customTown.trim(),
    lat: currentCity.lat,
    lon: currentCity.lon,
    timeZone: currentCity.timeZone,
  };

  const previewSeason = resolveSeasonForLocation(previewLocation);

  const handleCountryChange = (nextCountryName: string) => {
    const nextCountry =
      WORLD_LOCATIONS.find((c) => c.name === nextCountryName) ?? WORLD_LOCATIONS[0];
    const nextRegion = nextCountry.regions[0];
    const nextCity = nextRegion.cities[0];
    setCountryName(nextCountry.name);
    setRegionName(nextRegion.name);
    setCityName(nextCity.name);
  };

  const handleRegionChange = (nextRegionName: string) => {
    const nextRegion =
      currentCountry.regions.find((r) => r.name === nextRegionName) ?? currentCountry.regions[0];
    const nextCity = nextRegion.cities[0];
    setRegionName(nextRegion.name);
    setCityName(nextCity.name);
  };

  const handleAutoDetect = () => {
    const detected = autoDetectLocation();
    setCountryName(detected.country);
    setRegionName(detected.region);
    setCityName(detected.city);
    setCustomTown(detected.customTown);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    setLocation(previewLocation);
    setLocationModalOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="location-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] text-[var(--hf-text)] shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--hf-border)] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-[var(--hf-accent-soft)] text-[var(--hf-accent-text)] flex items-center justify-center shrink-0">
              <MapPin className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 id="location-modal-title" className="font-display text-lg font-bold">
                Your Location &amp; Local Season
              </h2>
              <p className="text-xs text-[var(--hf-text-muted)]">
                Theme palette updates automatically from your local calendar and hemisphere.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setLocationModalOpen(false)}
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-[var(--hf-text-muted)] hover:bg-[var(--hf-surface-muted)] cursor-pointer"
            aria-label="Close location picker"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleAutoDetect}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[var(--hf-accent-text)] bg-[var(--hf-accent-soft)] hover:opacity-90 border border-[var(--hf-accent-border)] rounded-lg transition-opacity cursor-pointer"
            >
              <Navigation className="h-3.5 w-3.5" />
              Auto-Detect from Browser Timezone
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="loc-country"
                className="block text-xs font-semibold text-[var(--hf-text-secondary)] mb-1"
              >
                Country
              </label>
              <select
                id="loc-country"
                value={currentCountry.name}
                onChange={(e) => handleCountryChange(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[var(--hf-input-border)] bg-[var(--hf-card)] text-[var(--hf-text)] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--hf-accent)]/30"
              >
                {WORLD_LOCATIONS.map((c) => (
                  <option key={c.code} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="loc-region"
                className="block text-xs font-semibold text-[var(--hf-text-secondary)] mb-1"
              >
                Province / State / Region
              </label>
              <select
                id="loc-region"
                value={currentRegion.name}
                onChange={(e) => handleRegionChange(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[var(--hf-input-border)] bg-[var(--hf-card)] text-[var(--hf-text)] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--hf-accent)]/30"
              >
                {currentCountry.regions.map((r) => (
                  <option key={r.name} value={r.name}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="loc-city"
                className="block text-xs font-semibold text-[var(--hf-text-secondary)] mb-1"
              >
                City / Municipality
              </label>
              <select
                id="loc-city"
                value={currentCity.name}
                onChange={(e) => setCityName(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[var(--hf-input-border)] bg-[var(--hf-card)] text-[var(--hf-text)] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--hf-accent)]/30"
              >
                {currentRegion.cities.map((ct) => (
                  <option key={ct.name} value={ct.name}>
                    {ct.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="loc-town"
                className="block text-xs font-semibold text-[var(--hf-text-secondary)] mb-1"
              >
                Town / Barangay (Optional)
              </label>
              <input
                id="loc-town"
                type="text"
                value={customTown}
                onChange={(e) => setCustomTown(e.target.value)}
                placeholder="e.g., Badas, Poblacion"
                className="w-full px-3.5 py-2.5 border border-[var(--hf-input-border)] bg-[var(--hf-card)] text-[var(--hf-text)] placeholder:text-[var(--hf-text-muted)] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--hf-accent)]/30"
              />
            </div>
          </div>

          {/* Automatic Season Preview */}
          <div className="rounded-xl border border-[var(--hf-border)] bg-[var(--hf-bg-subtle)] p-4 space-y-1.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-[var(--hf-text)] inline-flex items-center gap-1.5">
                <Globe2 className="h-3.5 w-3.5 text-[var(--hf-accent-text)]" />
                Detected Season: {previewSeason.meta.label}
              </span>
              <span className="text-[var(--hf-text-muted)]">
                {previewSeason.hemisphere} Hemisphere · {previewSeason.climate}
              </span>
            </div>
            <p className="text-[var(--hf-text-secondary)] inline-flex items-center gap-1.5 tabular-nums">
              <Calendar className="h-3.5 w-3.5 text-[var(--hf-accent-text)]" />
              {previewSeason.localDateText} · {previewSeason.localTimeText}
            </p>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setLocationModalOpen(false)}
              className="px-4 py-2.5 text-sm font-semibold text-[var(--hf-text-secondary)] border border-[var(--hf-border)] bg-[var(--hf-card)] hover:bg-[var(--hf-surface-muted)] rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-semibold text-[var(--hf-accent-ink)] bg-[var(--hf-accent)] hover:bg-[var(--hf-accent-hover)] rounded-xl transition-colors cursor-pointer"
            >
              Apply Location
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
