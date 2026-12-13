import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Clock, ArrowRight } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Service, ServiceCategory } from '../types/database';
import { formatCurrency, getCategoryIcon, sanitizeSearchTerm } from '../utils/format';

export function ServicesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [keyword, setKeyword] = useState(searchParams.get('q') ?? '');
  const [debouncedKeyword, setDebouncedKeyword] = useState(keyword);
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') ?? 'all');
  const [sortBy, setSortBy] = useState<'name' | 'price_asc' | 'price_desc'>('name');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedKeyword(keyword), 250);
    return () => clearTimeout(timer);
  }, [keyword]);

  useEffect(() => {
    async function loadCategories() {
      if (!isSupabaseConfigured) return;
      const { data } = await supabase.from('service_categories').select('*').order('name');
      if (data) setCategories(data as ServiceCategory[]);
    }
    loadCategories();
  }, []);

  useEffect(() => {
    let mounted = true;
    async function loadServices() {
      if (!isSupabaseConfigured) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);

      let query = supabase
        .from('services')
        .select('*, service_categories(*)')
        .eq('is_active', true);

      if (selectedCategory !== 'all') {
        query = query.eq('category_id', selectedCategory);
      }

      const cleanTerm = sanitizeSearchTerm(debouncedKeyword);
      if (cleanTerm) {
        query = query.or(`name.ilike.%${cleanTerm}%,description.ilike.%${cleanTerm}%`);
      }

      if (sortBy === 'price_asc') {
        query = query.order('base_price', { ascending: true });
      } else if (sortBy === 'price_desc') {
        query = query.order('base_price', { ascending: false });
      } else {
        query = query.order('name', { ascending: true });
      }

      const { data, error: fetchError } = await query;
      if (!mounted) return;
      if (fetchError) {
        setError(fetchError.message);
      } else {
        setServices((data as Service[]) ?? []);
      }
      setLoading(false);
    }

    loadServices();
    return () => {
      mounted = false;
    };
  }, [debouncedKeyword, selectedCategory, sortBy]);

  const handleCategoryChange = (catId: string) => {
    setSelectedCategory(catId);
    const next = new URLSearchParams(searchParams);
    if (catId === 'all') next.delete('category');
    else next.set('category', catId);
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="bg-[var(--hf-bg-subtle)] min-h-[calc(100vh-4rem)]">
      {/* Header Band */}
      <div className="bg-[var(--hf-card)] border-b border-[var(--hf-border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[var(--hf-accent-text)] mb-1.5">
              Service Catalog
            </p>
            <h1 className="font-display text-3xl font-bold text-[var(--hf-text)] tracking-tight">
              Home Repair &amp; Maintenance Services
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[var(--hf-text-secondary)]">
              Search our service catalog and find verified technicians offering the exact repair you
              need.
            </p>
          </div>

          {/* Search & Filters */}
          <div className="mt-7 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-8 relative">
                <Search className="h-4 w-4 text-[var(--hf-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Search service name or description..."
                  aria-label="Search services"
                  className="w-full pl-10 pr-4 py-2.5 bg-[var(--hf-bg-subtle)] border border-[var(--hf-input-border)] rounded-xl text-sm text-[var(--hf-text)] placeholder-[var(--hf-text-muted)] focus:bg-[var(--hf-card)] focus:outline-none focus:ring-2 focus:ring-[var(--hf-accent)]/25 focus:border-[var(--hf-accent)] transition-all"
                />
              </div>
              <div className="md:col-span-4">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'name' | 'price_asc' | 'price_desc')}
                  aria-label="Sort services"
                  className="w-full px-3.5 py-2.5 bg-[var(--hf-bg-subtle)] border border-[var(--hf-input-border)] rounded-xl text-sm text-[var(--hf-text)] focus:bg-[var(--hf-card)] focus:outline-none focus:ring-2 focus:ring-[var(--hf-accent)]/25 focus:border-[var(--hf-accent)]"
                >
                  <option value="name">Sort: Name (A–Z)</option>
                  <option value="price_asc">Sort: Base Price (Low to High)</option>
                  <option value="price_desc">Sort: Base Price (High to Low)</option>
                </select>
              </div>
            </div>

            {/* Category Segmented Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleCategoryChange('all')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCategory === 'all'
                    ? 'bg-[var(--hf-accent)] text-[var(--hf-accent-ink)]'
                    : 'bg-[var(--hf-surface-muted)] text-[var(--hf-text-secondary)] hover:text-[var(--hf-text)]'
                }`}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCategory === cat.id
                      ? 'bg-[var(--hf-accent)] text-[var(--hf-accent-ink)]'
                      : 'bg-[var(--hf-surface-muted)] text-[var(--hf-text-secondary)] hover:text-[var(--hf-text)]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {error && (
          <div className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 p-4 text-sm text-[#DC2626] dark:text-red-300 mb-6">
            Error loading services: {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, idx) => (
              <div
                key={idx}
                className="h-52 rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] animate-pulse"
              />
            ))}
          </div>
        ) : services.length === 0 ? (
          <div className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] p-10 text-center">
            <p className="text-base font-semibold text-[var(--hf-text)]">
              No matching services found
            </p>
            <p className="mt-1 text-sm text-[var(--hf-text-secondary)]">
              Try clearing your keyword search or switching to All Categories.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => {
              const Icon = getCategoryIcon(service.service_categories?.icon_name);
              return (
                <div
                  key={service.id}
                  className="group rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] p-6 flex flex-col justify-between hover:border-[var(--hf-accent)] hover:shadow-md transition-all duration-200"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[var(--hf-text-secondary)] mb-3.5">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--hf-accent-text)]">
                        <Icon className="h-4 w-4 text-[var(--hf-accent-text)]" />
                        {service.service_categories?.name ?? 'General'}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums text-[var(--hf-text-muted)]">
                        <Clock className="h-3.5 w-3.5" />
                        {service.estimated_duration_mins} mins
                      </span>
                    </div>
                    <h2 className="font-display text-lg font-bold text-[var(--hf-text)] group-hover:text-[var(--hf-accent-text)] transition-colors">
                      {service.name}
                    </h2>
                    <p className="mt-2 text-sm text-[var(--hf-text-secondary)] leading-relaxed">
                      {service.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[var(--hf-border-subtle)] flex items-center justify-between gap-3">
                    <div>
                      <span className="block text-[11px] font-medium uppercase tracking-wider text-[var(--hf-text-muted)]">
                        Base Rate
                      </span>
                      <span className="font-display text-lg font-bold text-[var(--hf-text)] tabular-nums">
                        {formatCurrency(service.base_price)}
                      </span>
                    </div>
                    <Link
                      to={`/technicians?service=${encodeURIComponent(service.id)}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[var(--hf-accent-ink)] bg-[var(--hf-accent)] hover:bg-[var(--hf-accent-hover)] rounded-lg transition-colors whitespace-nowrap"
                    >
                      Find Technicians
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
