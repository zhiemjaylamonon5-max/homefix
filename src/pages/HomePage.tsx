import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Star,
  ArrowRight,
  ShieldCheck,
  MapPin,
  Wrench,
  Calendar,
  Clock,
  ChevronRight,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { useTheme } from '../context/ThemeContext';
import { formatLocationLabel } from '../data/worldLocations';
import type {
  PublicReviewItem,
  ServiceCategory,
  TechnicianDirectoryItem,
} from '../types/database';
import { formatCurrency, formatDate, getCategoryIcon } from '../utils/format';
import {
  DecemberFestiveControls,
  DecemberHeroGarland,
  DecemberHeroSkyStage,
} from '../components/DecemberHeroFestivities';

export function HomePage() {
  const navigate = useNavigate();
  const { location, seasonState, setLocationModalOpen } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [technicians, setTechnicians] = useState<TechnicianDirectoryItem[]>([]);
  const [reviews, setReviews] = useState<PublicReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [heroImgError, setHeroImgError] = useState(false);
  const [brokenAvatars, setBrokenAvatars] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setHeroImgError(false);
  }, [seasonState.season]);

  useEffect(() => {
    let mounted = true;
    async function loadHomeData() {
      if (!isSupabaseConfigured) {
        if (mounted) setLoading(false);
        return;
      }
      setLoading(true);
      const [catRes, techRes, revRes] = await Promise.all([
        supabase.from('service_categories').select('*').order('name').limit(6),
        supabase
          .from('technician_directory_view')
          .select('*')
          .neq('verification_status', 'suspended')
          .order('average_rating', { ascending: false })
          .order('completed_jobs', { ascending: false })
          .limit(4),
        supabase
          .from('public_reviews_view')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(3),
      ]);

      if (!mounted) return;
      const firstErr = catRes.error || techRes.error || revRes.error;
      if (firstErr) setLoadError(firstErr.message);
      if (catRes.data) setCategories(catRes.data as ServiceCategory[]);
      if (techRes.data) setTechnicians(techRes.data as TechnicianDirectoryItem[]);
      if (revRes.data) setReviews(revRes.data as PublicReviewItem[]);
      setLoading(false);
    }

    loadHomeData();
    return () => {
      mounted = false;
    };
  }, []);

  const handleHeroSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/services?q=${encodeURIComponent(trimmed)}` : '/services');
  };

  return (
    <div>
      {/* 1. Asymmetric Split Hero Section with Seasonal Photography Banner */}
      <section
        className="relative overflow-x-clip bg-[var(--hf-bg-subtle)]/75 border-b border-[var(--hf-border)]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 18% 20%, var(--hf-glow-1), transparent 52%), radial-gradient(circle at 86% 78%, var(--hf-glow-2), transparent 50%)',
        }}
      >
        <DecemberHeroGarland />
        <DecemberHeroSkyStage />
        <div
          className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${
            seasonState.season === 'christmas'
              ? 'pt-3 sm:pt-5 pb-12 lg:pb-20'
              : 'py-12 lg:py-20'
          }`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--hf-accent-text)] mb-4">
                HomeFix Marketplace · Your home, our priority
              </p>
              <h1
                className="font-display font-extrabold text-[var(--hf-text)] tracking-tight leading-[1.08] [text-wrap:balance]"
                style={{ fontSize: 'clamp(2.25rem, 4.1vw, 3.5rem)' }}
              >
                Reliable home repair and maintenance, booked in minutes.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-[var(--hf-text-secondary)] max-w-2xl leading-relaxed">
                Browse transparent repair services, compare experienced technicians, schedule visits
                around your day, and track every job from request to completion.
              </p>

              {/* Inline Service Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="mt-8 bg-[var(--hf-card)] border border-[var(--hf-border)] rounded-xl p-1.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shadow-sm max-w-2xl focus-within:ring-2 focus-within:ring-[var(--hf-accent)]/25 focus-within:border-[var(--hf-accent)] transition-all"
              >
                <div className="flex items-center gap-3 flex-1 px-3 py-2">
                  <Search className="h-5 w-5 text-[var(--hf-text-muted)] shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search plumbing, AC repair, electrical, carpentry..."
                    aria-label="Search home repair services"
                    className="w-full text-sm text-[var(--hf-text)] placeholder-[var(--hf-text-muted)] focus:outline-none bg-transparent"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 text-sm font-semibold text-[var(--hf-accent-ink)] bg-[var(--hf-accent)] hover:bg-[var(--hf-accent-hover)] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Search Services
                </button>
              </form>

              <div className="mt-7 flex flex-wrap items-center gap-6">
                <Link
                  to="/technicians"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[var(--hf-hero-deep)] hover:bg-[var(--hf-accent)] rounded-lg transition-colors whitespace-nowrap"
                >
                  Browse Technicians
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/register"
                  className="text-sm font-semibold text-[var(--hf-accent-text)] hover:opacity-85 underline underline-offset-4 whitespace-nowrap"
                >
                  Become a HomeFix Technician
                </Link>
              </div>
            </div>

            {/* Seasonal Hero Banner */}
            <div className="lg:col-span-5">
              <div className="relative h-full min-h-[320px] lg:min-h-[430px] rounded-2xl overflow-hidden border border-[var(--hf-border)] bg-[var(--hf-hero-deep)] shadow-md flex flex-col justify-between">
                {!heroImgError ? (
                  <img
                    src={seasonState.meta.heroImage}
                    alt={seasonState.meta.heroAlt}
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-8 bg-[var(--hf-hero-deep)] text-white/80">
                    <Wrench className="h-12 w-12 mb-3 opacity-80" />
                  </div>
                )}

                {/* High-contrast dark scrims for readable white text across Light & Dark mode */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/55"
                />

                {/* Top Overlay Bar: Clickable Location + Automatic Season Indicator */}
                <div className="relative z-10 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setLocationModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/55 hover:bg-black/75 border border-white/25 backdrop-blur-sm text-xs font-semibold text-white transition-colors cursor-pointer max-w-full"
                    title="Change city or location"
                  >
                    <MapPin className="h-3.5 w-3.5 text-white shrink-0" />
                    <span className="truncate">{formatLocationLabel(location)}</span>
                    <ChevronRight className="h-3.5 w-3.5 text-white/75 shrink-0" />
                  </button>

                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/55 border border-white/25 backdrop-blur-sm text-xs font-semibold text-white whitespace-nowrap"
                    title="Season is automatically detected from your location and live calendar date"
                  >
                    <Calendar className="h-3.5 w-3.5 text-white/90 shrink-0" />
                    <span>{seasonState.meta.label}</span>
                    <span className="text-[10px] uppercase tracking-wider text-white/75">Auto</span>
                  </span>
                </div>

                {/* Bottom Overlay Content: Live Local Date/Time + Seasonal Copy */}
                <div className="relative z-10 p-5 sm:p-6 text-white space-y-2.5">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/90 tabular-nums">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Clock className="h-3.5 w-3.5 text-white/80 shrink-0" />
                      {seasonState.localDateText} · {seasonState.localTimeText}
                    </span>
                    <span aria-hidden="true" className="text-white/50">
                      ·
                    </span>
                    <span className="text-white/80">
                      {seasonState.hemisphere} Hemisphere · {seasonState.climate}
                    </span>
                  </div>

                  <div>
                    <p className="font-display text-base sm:text-lg font-bold text-white leading-snug">
                      Upfront Rates &amp; Verified Specialists
                    </p>
                    <p className="text-xs sm:text-sm text-white/85 mt-1 leading-relaxed">
                      {seasonState.meta.tagline}
                    </p>
                  </div>

                  <DecemberFestiveControls />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Asymmetric Bento Service Categories */}
      <section className="py-16 lg:py-20 bg-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loadError && (
            <div className="mb-8 rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 p-4 text-sm text-[#DC2626] dark:text-red-300">
              Could not load live catalog data: {loadError}
            </div>
          )}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[var(--hf-accent-text)] mb-1.5">
                Service Catalog
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--hf-text)] tracking-tight">
                Popular Home Repair Services
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-[var(--hf-text-secondary)]">
                Explore standard maintenance categories backed by our live service catalog.
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--hf-accent-text)] hover:opacity-85 whitespace-nowrap"
            >
              View all services
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              {[...Array(6)].map((_, idx) => (
                <div
                  key={idx}
                  className={`${
                    idx < 2 ? 'md:col-span-6 h-40' : 'md:col-span-3 h-44'
                  } rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-bg-subtle)] animate-pulse`}
                />
              ))}
            </div>
          ) : categories.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              {categories.map((cat, idx) => {
                const Icon = getCategoryIcon(cat.icon_name);
                const isLead = idx < 2;
                return (
                  <Link
                    key={cat.id}
                    to={`/services?category=${encodeURIComponent(cat.id)}`}
                    className={`group rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] p-6 hover:border-[var(--hf-accent)] hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 flex ${
                      isLead
                        ? 'md:col-span-6 flex-col sm:flex-row sm:items-center gap-5'
                        : 'md:col-span-6 lg:col-span-3 flex-col justify-between'
                    }`}
                  >
                    <div
                      className={`${
                        isLead ? 'h-14 w-14 rounded-xl' : 'h-11 w-11 rounded-xl mb-4'
                      } bg-[var(--hf-accent-soft)] border border-[var(--hf-accent-border)] text-[var(--hf-accent-text)] flex items-center justify-center shrink-0 group-hover:bg-[var(--hf-accent)] group-hover:text-[var(--hf-accent-ink)] transition-colors`}
                    >
                      <Icon className={isLead ? 'h-6 w-6' : 'h-5 w-5'} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-display text-lg font-bold text-[var(--hf-text)] group-hover:text-[var(--hf-accent-text)] transition-colors">
                        {cat.name}
                      </h3>
                      <p className="mt-1.5 text-sm text-[var(--hf-text-secondary)] leading-relaxed line-clamp-2">
                        {cat.description}
                      </p>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--hf-accent-text)]">
                        Explore category
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-bg-subtle)] p-8 text-center">
              <p className="text-sm text-[var(--hf-text-secondary)] font-medium">
                No service categories loaded yet. Connect your Supabase keys or add categories in
                the Admin Dashboard.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 3. Featured Technicians */}
      <section className="py-16 lg:py-20 bg-[var(--hf-bg-subtle)]/72 border-y border-[var(--hf-border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[var(--hf-accent-text)] mb-1.5">
                Verified Professionals
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--hf-text)] tracking-tight">
                Featured Technicians
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-[var(--hf-text-secondary)]">
                Compare experience, service areas, ratings, and starting rates before you book.
              </p>
            </div>
            <Link
              to="/technicians"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--hf-accent-text)] hover:opacity-85 whitespace-nowrap"
            >
              Open Technician Directory
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, idx) => (
                <div
                  key={idx}
                  className="h-80 rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] animate-pulse"
                />
              ))}
            </div>
          ) : technicians.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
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
                    className="group rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] overflow-hidden flex flex-col justify-between hover:border-[var(--hf-accent)] hover:shadow-md transition-all duration-200"
                  >
                    <div>
                      <div className="aspect-[4/3] bg-[var(--hf-surface-muted)] overflow-hidden border-b border-[var(--hf-border)]">
                        <img
                          src={avatarSrc}
                          alt={tech.full_name}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setBrokenAvatars((prev) => ({ ...prev, [tech.id]: true }))
                          }
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                        />
                      </div>
                      <div className="p-5">
                        <h3 className="font-display text-base font-bold text-[var(--hf-text)] truncate">
                          {tech.full_name}
                        </h3>
                        <p className="mt-1 text-xs text-[var(--hf-text-secondary)] flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[var(--hf-accent-text)] shrink-0" />
                          <span className="truncate">{tech.service_area}</span>
                        </p>
                        <div className="mt-3 flex items-center gap-2 text-xs text-[var(--hf-text-secondary)] tabular-nums">
                          <span className="inline-flex items-center gap-1 font-semibold text-[var(--hf-text)]">
                            <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                            {Number(tech.average_rating).toFixed(1)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{tech.total_reviews} reviews</span>
                          <span aria-hidden="true">·</span>
                          <span>{tech.years_experience} yrs exp</span>
                        </div>
                        <p className="mt-2.5 text-sm text-[var(--hf-text-secondary)] line-clamp-2 leading-relaxed">
                          {tech.bio || 'Home repair and maintenance specialist.'}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 py-3.5 border-t border-[var(--hf-border-subtle)] bg-[var(--hf-bg-subtle)]/70 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--hf-text)] tabular-nums">
                        {tech.starting_price
                          ? `From ${formatCurrency(tech.starting_price)}`
                          : 'Custom quote'}
                      </span>
                      <Link
                        to={`/technicians/${tech.id}`}
                        className="px-3.5 py-2 text-xs font-semibold text-[var(--hf-accent-ink)] bg-[var(--hf-accent)] hover:bg-[var(--hf-accent-hover)] rounded-lg transition-colors whitespace-nowrap"
                      >
                        View Profile
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] p-8 text-center">
              <p className="text-base font-semibold text-[var(--hf-text)]">
                No technicians registered in the database yet.
              </p>
              <p className="mt-1 text-sm text-[var(--hf-text-secondary)]">
                Create a Technician account and add offered services to appear here live.
              </p>
              <Link
                to="/register"
                className="mt-4 inline-flex items-center px-4 py-2 text-sm font-semibold text-[var(--hf-accent-ink)] bg-[var(--hf-accent)] hover:bg-[var(--hf-accent-hover)] rounded-lg transition-colors"
              >
                Register as a Technician
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 4. Asymmetric Editorial Process: How HomeFix Works */}
      <section className="py-16 lg:py-20 bg-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-24">
              <p className="text-xs font-bold uppercase tracking-widest text-[var(--hf-accent-text)] mb-2">
                Booking Workflow
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--hf-text)] tracking-tight [text-wrap:balance]">
                From repair request to verified completion, in three clear steps.
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[var(--hf-text-secondary)] leading-relaxed">
                No guesswork on pricing or scheduling. Pick a technician with upfront service rates,
                confirm your preferred time, and track progress in your dashboard.
              </p>
              <div className="mt-6">
                <Link
                  to="/services"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[var(--hf-accent-ink)] bg-[var(--hf-accent)] hover:bg-[var(--hf-accent-hover)] rounded-lg transition-colors"
                >
                  Explore Service Catalog
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 divide-y divide-[var(--hf-border)] border-y border-[var(--hf-border)]">
              {[
                {
                  num: '01',
                  title: 'Choose a Service & Technician',
                  body: 'Search by repair category, compare technician experience and custom service prices, and pick the pro that fits your needs.',
                },
                {
                  num: '02',
                  title: 'Book Your Appointment',
                  body: 'Enter your service address, describe the issue, select your preferred date and time, and submit your request.',
                },
                {
                  num: '03',
                  title: 'Track, Pay & Review',
                  body: 'Follow your booking from Pending to Completed, settle payment transparently, and leave a verified rating after the job.',
                },
              ].map((item) => (
                <div key={item.num} className="py-7 flex items-start gap-6">
                  <span className="font-mono text-sm font-semibold text-[var(--hf-accent-text)] bg-[var(--hf-accent-soft)] border border-[var(--hf-accent-border)] rounded-lg px-3 py-1.5 shrink-0 tabular-nums">
                    {item.num}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold text-[var(--hf-text)]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[var(--hf-text-secondary)] leading-relaxed">
                      {item.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Customer Testimonials */}
      <section className="py-16 lg:py-20 bg-[var(--hf-bg-subtle)]/72 border-t border-[var(--hf-border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[var(--hf-accent-text)] mb-1.5">
                Verified Feedback
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--hf-text)] tracking-tight">
                Customer Reviews
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-[var(--hf-text-secondary)]">
                Real feedback submitted by homeowners after completed appointments.
              </p>
            </div>
            <Link
              to="/reviews"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--hf-accent-text)] hover:opacity-85 whitespace-nowrap"
            >
              Read all reviews
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {reviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] p-6 flex flex-col justify-between shadow-xs"
                >
                  <div>
                    <div className="flex items-center gap-1 mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < rev.rating
                              ? 'fill-[#F59E0B] text-[#F59E0B]'
                              : 'text-[var(--hf-border)]'
                          }`}
                        />
                      ))}
                      <span className="ml-2 text-xs font-semibold text-[var(--hf-text-secondary)] tabular-nums">
                        {rev.rating}.0
                      </span>
                    </div>
                    <p className="text-sm text-[var(--hf-text)] leading-relaxed">
                      &ldquo;{rev.comment || 'Great service and timely completion.'}&rdquo;
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[var(--hf-border-subtle)] text-xs text-[var(--hf-text-secondary)]">
                    <span className="font-semibold text-[var(--hf-text)]">{rev.customer_name}</span>
                    <span className="mx-1.5" aria-hidden="true">
                      ·
                    </span>
                    <span>Technician: {rev.technician_name}</span>
                    <span className="mx-1.5" aria-hidden="true">
                      ·
                    </span>
                    <span>{formatDate(rev.created_at)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] p-8 text-center">
              <p className="text-sm font-semibold text-[var(--hf-text)]">
                No completed-booking reviews have been posted yet.
              </p>
              <p className="mt-1 text-xs text-[var(--hf-text-secondary)]">
                Once a customer completes an appointment and submits a review, it appears here
                automatically.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 6. Seasonal Deep Call-to-Action Banner */}
      <section className="py-16 bg-[var(--hf-hero-deep)] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-white/80 text-xs font-semibold uppercase tracking-wider mb-3">
              <ShieldCheck className="h-4 w-4" />
              Role-Protected Booking &amp; Payment Tracking
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold [text-wrap:balance] tracking-tight">
              Ready to schedule your next repair or offer your trade skills?
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-white/80">
              Create your free HomeFix account as a Customer or Technician in under a minute.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3.5 shrink-0">
            <Link
              to="/register"
              className="px-6 py-3 text-sm font-semibold text-[var(--hf-hero-deep)] bg-white hover:bg-white/90 rounded-lg transition-colors whitespace-nowrap"
            >
              Get Started Free
            </Link>
            <Link
              to="/services"
              className="px-6 py-3 text-sm font-semibold text-white border border-white/35 hover:bg-white/10 rounded-lg transition-colors whitespace-nowrap"
            >
              Explore Services
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
