import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Star, ArrowRight, ShieldCheck, MapPin, Wrench } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  PublicReviewItem,
  ServiceCategory,
  TechnicianDirectoryItem,
} from '../types/database';
import { formatCurrency, formatDate, getCategoryIcon } from '../utils/format';

export function HomePage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [technicians, setTechnicians] = useState<TechnicianDirectoryItem[]>([]);
  const [reviews, setReviews] = useState<PublicReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [heroImgError, setHeroImgError] = useState(false);
  const [brokenAvatars, setBrokenAvatars] = useState<Record<string, boolean>>({});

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
      {/* 1. Asymmetric Split Hero Section */}
      <section className="bg-[#F0FDF4] border-b border-emerald-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#166534] mb-4">
                HomeFix Marketplace · Your home, our priority
              </p>
              <h1
                className="font-display font-extrabold text-[#111827] tracking-tight leading-[1.08] [text-wrap:balance]"
                style={{ fontSize: 'clamp(2.25rem, 4.1vw, 3.5rem)' }}
              >
                Reliable home repair and maintenance, booked in minutes.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-[#4B5563] max-w-2xl leading-relaxed">
                Browse transparent repair services, compare experienced technicians, schedule visits
                around your day, and track every job from request to completion.
              </p>

              {/* Inline Service Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="mt-8 bg-white border border-slate-200 rounded-xl p-1.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shadow-sm max-w-2xl focus-within:ring-2 focus-within:ring-[#15803D]/25 focus-within:border-[#15803D] transition-all"
              >
                <div className="flex items-center gap-3 flex-1 px-3 py-2">
                  <Search className="h-5 w-5 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search plumbing, AC repair, electrical, carpentry..."
                    aria-label="Search home repair services"
                    className="w-full text-sm text-[#111827] placeholder-slate-400 focus:outline-none bg-transparent"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Search Services
                </button>
              </form>

              <div className="mt-7 flex flex-wrap items-center gap-6">
                <Link
                  to="/technicians"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0F291E] hover:bg-[#166534] rounded-lg transition-colors whitespace-nowrap"
                >
                  Browse Technicians
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/register"
                  className="text-sm font-semibold text-[#15803D] hover:text-[#166534] underline underline-offset-4 whitespace-nowrap"
                >
                  Become a HomeFix Technician
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative h-full min-h-[280px] lg:min-h-[420px] rounded-2xl overflow-hidden border border-emerald-200/80 bg-white shadow-sm">
                {!heroImgError ? (
                  <>
                    <img
                      src="/src/assets/images/hero_home_repair_1796746403678.jpg"
                      alt="HomeFix technician performing kitchen plumbing maintenance"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgError(true)}
                      className="w-full h-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0F291E]/80 via-[#0F291E]/35 to-transparent"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-5 text-white flex items-center justify-between gap-3">
                      <div>
                        <p className="font-display text-sm font-bold">
                          Upfront Rates &amp; Verified Specialists
                        </p>
                        <p className="text-xs text-emerald-100 mt-0.5">
                          Plumbing · Electrical · AC · Carpentry · Painting · Cleaning
                        </p>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-[#F0FDF4] to-white text-center">
                    <Wrench className="h-12 w-12 text-[#15803D] mb-3" />
                    <p className="font-display font-semibold text-[#111827]">
                      Skilled Home Repair Specialists
                    </p>
                    <p className="text-sm text-[#4B5563] mt-1">
                      Plumbing · Electrical · AC · Carpentry · Painting · Cleaning
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Asymmetric Bento Service Categories */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loadError && (
            <div className="mb-8 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-[#DC2626]">
              Could not load live catalog data: {loadError}
            </div>
          )}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#15803D] mb-1.5">
                Service Catalog
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111827] tracking-tight">
                Popular Home Repair Services
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-[#4B5563]">
                Explore standard maintenance categories backed by our live service catalog.
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] hover:text-[#166534] whitespace-nowrap"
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
                  } rounded-2xl border border-slate-200 bg-[#F8FAFC] animate-pulse`}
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
                    className={`group rounded-2xl border border-slate-200 bg-white p-6 hover:border-[#15803D] hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 flex ${
                      isLead
                        ? 'md:col-span-6 flex-col sm:flex-row sm:items-center gap-5 bg-gradient-to-br from-white to-[#F0FDF4]/60'
                        : 'md:col-span-6 lg:col-span-3 flex-col justify-between'
                    }`}
                  >
                    <div
                      className={`${
                        isLead ? 'h-14 w-14 rounded-xl' : 'h-11 w-11 rounded-xl mb-4'
                      } bg-[#F0FDF4] border border-emerald-200/70 text-[#15803D] flex items-center justify-center shrink-0 group-hover:bg-[#15803D] group-hover:text-white transition-colors`}
                    >
                      <Icon className={isLead ? 'h-6 w-6' : 'h-5 w-5'} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-display text-lg font-bold text-[#111827] group-hover:text-[#15803D] transition-colors">
                        {cat.name}
                      </h3>
                      <p className="mt-1.5 text-sm text-[#4B5563] leading-relaxed line-clamp-2">
                        {cat.description}
                      </p>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
                        Explore category
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-8 text-center">
              <p className="text-sm text-[#374151] font-medium">
                No service categories loaded yet. Connect your Supabase keys or add categories in
                the Admin Dashboard.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 3. Featured Technicians */}
      <section className="py-16 lg:py-20 bg-[#F8FAFC] border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#15803D] mb-1.5">
                Verified Professionals
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111827] tracking-tight">
                Featured Technicians
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-[#4B5563]">
                Compare experience, service areas, ratings, and starting rates before you book.
              </p>
            </div>
            <Link
              to="/technicians"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] hover:text-[#166534] whitespace-nowrap"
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
                  className="h-80 rounded-2xl border border-slate-200 bg-white animate-pulse"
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
                    className="group rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between hover:border-[#15803D] hover:shadow-md transition-all duration-200"
                  >
                    <div>
                      <div className="aspect-[4/3] bg-slate-100 overflow-hidden border-b border-slate-200">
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
                        <h3 className="font-display text-base font-bold text-[#111827] truncate">
                          {tech.full_name}
                        </h3>
                        <p className="mt-1 text-xs text-[#4B5563] flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#15803D] shrink-0" />
                          <span className="truncate">{tech.service_area}</span>
                        </p>
                        <div className="mt-3 flex items-center gap-2 text-xs text-[#4B5563] tabular-nums">
                          <span className="inline-flex items-center gap-1 font-semibold text-[#111827]">
                            <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                            {Number(tech.average_rating).toFixed(1)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{tech.total_reviews} reviews</span>
                          <span aria-hidden="true">·</span>
                          <span>{tech.years_experience} yrs exp</span>
                        </div>
                        <p className="mt-2.5 text-sm text-[#4B5563] line-clamp-2 leading-relaxed">
                          {tech.bio || 'Home repair and maintenance specialist.'}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#111827] tabular-nums">
                        {tech.starting_price
                          ? `From ${formatCurrency(tech.starting_price)}`
                          : 'Custom quote'}
                      </span>
                      <Link
                        to={`/technicians/${tech.id}`}
                        className="px-3.5 py-2 text-xs font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors whitespace-nowrap"
                      >
                        View Profile
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <p className="text-base font-semibold text-[#111827]">
                No technicians registered in the database yet.
              </p>
              <p className="mt-1 text-sm text-[#4B5563]">
                Create a Technician account and add offered services to appear here live.
              </p>
              <Link
                to="/register"
                className="mt-4 inline-flex items-center px-4 py-2 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors"
              >
                Register as a Technician
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 4. Asymmetric Editorial Process: How HomeFix Works */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-24">
              <p className="text-xs font-bold uppercase tracking-widest text-[#15803D] mb-2">
                Booking Workflow
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111827] tracking-tight [text-wrap:balance]">
                From repair request to verified completion, in three clear steps.
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#4B5563] leading-relaxed">
                No guesswork on pricing or scheduling. Pick a technician with upfront service rates,
                confirm your preferred time, and track progress in your dashboard.
              </p>
              <div className="mt-6">
                <Link
                  to="/services"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors"
                >
                  Explore Service Catalog
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 divide-y divide-slate-200 border-y border-slate-200">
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
                  <span className="font-mono text-sm font-semibold text-[#15803D] bg-[#F0FDF4] border border-emerald-200/70 rounded-lg px-3 py-1.5 shrink-0 tabular-nums">
                    {item.num}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#111827]">{item.title}</h3>
                    <p className="mt-1.5 text-sm text-[#4B5563] leading-relaxed">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Customer Testimonials */}
      <section className="py-16 lg:py-20 bg-[#F0FDF4] border-t border-emerald-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#166534] mb-1.5">
                Verified Feedback
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111827] tracking-tight">
                Customer Reviews
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-[#4B5563]">
                Real feedback submitted by homeowners after completed appointments.
              </p>
            </div>
            <Link
              to="/reviews"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] hover:text-[#166534] whitespace-nowrap"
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
                  className="rounded-2xl border border-emerald-200/80 bg-white p-6 flex flex-col justify-between shadow-xs"
                >
                  <div>
                    <div className="flex items-center gap-1 mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < rev.rating ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-slate-200'
                          }`}
                        />
                      ))}
                      <span className="ml-2 text-xs font-semibold text-[#374151] tabular-nums">
                        {rev.rating}.0
                      </span>
                    </div>
                    <p className="text-sm text-[#111827] leading-relaxed">
                      &ldquo;{rev.comment || 'Great service and timely completion.'}&rdquo;
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-slate-100 text-xs text-[#4B5563]">
                    <span className="font-semibold text-[#111827]">{rev.customer_name}</span>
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
            <div className="rounded-2xl border border-emerald-200 bg-white p-8 text-center">
              <p className="text-sm font-semibold text-[#111827]">
                No completed-booking reviews have been posted yet.
              </p>
              <p className="mt-1 text-xs text-[#4B5563]">
                Once a customer completes an appointment and submits a review, it appears here
                automatically.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 6. Deep Forest Call-to-Action Banner */}
      <section className="py-16 bg-[#0F291E] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-emerald-300 text-xs font-semibold uppercase tracking-wider mb-3">
              <ShieldCheck className="h-4 w-4" />
              Role-Protected Booking &amp; Payment Tracking
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold [text-wrap:balance] tracking-tight">
              Ready to schedule your next repair or offer your trade skills?
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-emerald-100/85">
              Create your free HomeFix account as a Customer or Technician in under a minute.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3.5 shrink-0">
            <Link
              to="/register"
              className="px-6 py-3 text-sm font-semibold text-[#0F291E] bg-white hover:bg-[#F0FDF4] rounded-lg transition-colors whitespace-nowrap"
            >
              Get Started Free
            </Link>
            <Link
              to="/services"
              className="px-6 py-3 text-sm font-semibold text-white border border-emerald-400/50 hover:bg-[#166534] rounded-lg transition-colors whitespace-nowrap"
            >
              Explore Services
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
