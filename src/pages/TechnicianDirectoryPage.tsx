import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Star, MapPin, CheckCircle2, Clock } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Service, TechnicianDirectoryItem } from '../types/database';
import { formatCurrency, sanitizeSearchTerm } from '../utils/format';

export function TechnicianDirectoryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [technicians, setTechnicians] = useState<TechnicianDirectoryItem[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [brokenAvatars, setBrokenAvatars] = useState<Record<string, boolean>>({});

  const [keyword, setKeyword] = useState(searchParams.get('q') ?? '');
  const [debouncedKeyword, setDebouncedKeyword] = useState(keyword);
  const [selectedServiceId, setSelectedServiceId] = useState(searchParams.get('service') ?? 'all');
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'available'>('all');
  const [minRating, setMinRating] = useState<string>('0');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedKeyword(keyword), 250);
    return () => clearTimeout(timer);
  }, [keyword]);

  useEffect(() => {
    async function loadServices() {
      if (!isSupabaseConfigured) return;
      const { data } = await supabase
        .from('services')
        .select('*')
        .eq('is_active', true)
        .order('name');
      if (data) setServices(data as Service[]);
    }
    loadServices();
  }, []);

  useEffect(() => {
    let mounted = true;
    async function loadTechnicians() {
      if (!isSupabaseConfigured) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);

      let allowedTechIds: string[] | null = null;
      if (selectedServiceId !== 'all') {
        const { data: offeredRows, error: offeredErr } = await supabase
          .from('technician_services')
          .select('technician_id')
          .eq('service_id', selectedServiceId)
          .eq('is_available', true);

        if (offeredErr) {
          if (mounted) {
            setError(offeredErr.message);
            setLoading(false);
          }
          return;
        }
        allowedTechIds = (offeredRows ?? []).map((r) => r.technician_id as string);
        if (allowedTechIds.length === 0) {
          if (mounted) {
            setTechnicians([]);
            setLoading(false);
          }
          return;
        }
      }

      let query = supabase
        .from('technician_directory_view')
        .select('*')
        .neq('verification_status', 'suspended');

      if (allowedTechIds) {
        query = query.in('id', allowedTechIds);
      }
      if (availabilityFilter === 'available') {
        query = query.eq('is_available', true);
      }
      if (Number(minRating) > 0) {
        query = query.gte('average_rating', Number(minRating));
      }
      const term = sanitizeSearchTerm(debouncedKeyword);
      if (term) {
        query = query.or(
          `full_name.ilike.%${term}%,service_area.ilike.%${term}%,bio.ilike.%${term}%`
        );
      }

      const { data, error: fetchError } = await query
        .order('is_available', { ascending: false })
        .order('average_rating', { ascending: false });

      if (!mounted) return;
      if (fetchError) {
        setError(fetchError.message);
      } else {
        setTechnicians((data as TechnicianDirectoryItem[]) ?? []);
      }
      setLoading(false);
    }

    loadTechnicians();
    return () => {
      mounted = false;
    };
  }, [debouncedKeyword, selectedServiceId, availabilityFilter, minRating]);

  const handleServiceFilterChange = (serviceId: string) => {
    setSelectedServiceId(serviceId);
    const next = new URLSearchParams(searchParams);
    if (serviceId === 'all') next.delete('service');
    else next.set('service', serviceId);
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="bg-[#F8FAFC] min-h-[calc(100vh-4rem)]">
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[#15803D] mb-1.5">
              Verified Professionals
            </p>
            <h1 className="font-display text-3xl font-bold text-[#111827] tracking-tight">
              Technician Directory
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[#4B5563]">
              Search and filter technicians by service offered, location, availability, and rating.
            </p>
          </div>

          {/* Filters */}
          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-5 relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Search by technician name, area, or skill..."
                aria-label="Search technicians"
                className="w-full pl-10 pr-4 py-2.5 bg-[#F8FAFC] border border-slate-200 rounded-xl text-sm text-[#111827] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 focus:border-[#15803D] transition-all"
              />
            </div>

            <div className="lg:col-span-3">
              <select
                value={selectedServiceId}
                onChange={(e) => handleServiceFilterChange(e.target.value)}
                aria-label="Filter by offered service"
                className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-slate-200 rounded-xl text-sm text-[#111827] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 focus:border-[#15803D]"
              >
                <option value="all">All Offered Services</option>
                {services.map((svc) => (
                  <option key={svc.id} value={svc.id}>
                    {svc.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                value={availabilityFilter}
                onChange={(e) => setAvailabilityFilter(e.target.value as 'all' | 'available')}
                aria-label="Filter by availability"
                className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-slate-200 rounded-xl text-sm text-[#111827] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 focus:border-[#15803D]"
              >
                <option value="all">Any Availability</option>
                <option value="available">Available Now</option>
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                value={minRating}
                onChange={(e) => setMinRating(e.target.value)}
                aria-label="Filter by minimum rating"
                className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-slate-200 rounded-xl text-sm text-[#111827] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 focus:border-[#15803D]"
              >
                <option value="0">Any Rating</option>
                <option value="4">4.0+ Stars</option>
                <option value="4.5">4.5+ Stars</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-[#DC2626]">
            Failed to load technicians: {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, idx) => (
              <div
                key={idx}
                className="h-64 rounded-2xl border border-slate-200 bg-white animate-pulse"
              />
            ))}
          </div>
        ) : technicians.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-base font-semibold text-[#111827]">No matching technicians found</p>
            <p className="mt-1 text-sm text-[#4B5563]">
              Try clearing your filters or register a Technician profile to offer services here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {technicians.map((tech, idx) => {
              const fallbackAvatar =
                idx % 2 === 0
                  ? '/src/assets/images/tech_avatar_male_1796746404620.jpg'
                  : '/src/assets/images/tech_avatar_female_1796746403890.jpg';
              const avatarSrc =
                brokenAvatars[tech.id] || !tech.avatar_url ? fallbackAvatar : tech.avatar_url;

              return (
                <div
                  key={tech.id}
                  className="group rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between hover:border-[#15803D] hover:shadow-md transition-all duration-200"
                >
                  <div>
                    <div className="flex items-start gap-4">
                      <img
                        src={avatarSrc}
                        alt={tech.full_name}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenAvatars((prev) => ({ ...prev, [tech.id]: true }))
                        }
                        className="h-16 w-16 rounded-xl object-cover border border-slate-200 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <h2 className="font-display text-lg font-bold text-[#111827] truncate group-hover:text-[#15803D] transition-colors">
                          {tech.full_name}
                        </h2>
                        <p className="text-xs text-[#4B5563] flex items-center gap-1 mt-0.5">
                          <MapPin className="h-3.5 w-3.5 text-[#15803D] shrink-0" />
                          <span className="truncate">{tech.service_area}</span>
                        </p>
                        <div className="mt-2 flex items-center gap-1.5 text-xs">
                          {tech.is_available ? (
                            <span className="inline-flex items-center gap-1 text-[#15803D] font-semibold">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Available for bookings
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-slate-500 font-medium">
                              <Clock className="h-3.5 w-3.5" />
                              Currently unavailable
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <p className="mt-4 text-sm text-[#4B5563] line-clamp-2 leading-relaxed">
                      {tech.bio || 'Home repair and maintenance specialist.'}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#4B5563] tabular-nums">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#111827]">
                        <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                        {Number(tech.average_rating).toFixed(1)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{tech.total_reviews} reviews</span>
                      <span aria-hidden="true">·</span>
                      <span>{tech.completed_jobs} completed</span>
                      <span aria-hidden="true">·</span>
                      <span>{tech.active_services_count} services</span>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <div className="tabular-nums">
                      <span className="block text-[11px] font-medium uppercase tracking-wider text-slate-400">
                        Starting From
                      </span>
                      <span className="font-display text-base font-bold text-[#111827]">
                        {tech.starting_price ? formatCurrency(tech.starting_price) : 'Custom quote'}
                      </span>
                    </div>
                    <Link
                      to={`/technicians/${tech.id}`}
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors whitespace-nowrap"
                    >
                      View Profile &amp; Book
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
