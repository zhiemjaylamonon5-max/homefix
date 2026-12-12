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
      {/* 1. Hero Section */}
      <section className="bg-[#F0FDF4] border-b border-green-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-sm font-semibold text-[#166534] tracking-wide mb-3">
                HomeFix Marketplace · Your home, our priority.
              </p>
              <h1
                className="font-display font-bold text-[#1F2937] tracking-tight leading-[1.12] [text-wrap:balance]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
              >
                Reliable home repair and maintenance, booked in minutes.
              </h1>
              <p className="mt-4 text-base sm:text-lg text-gray-600 max-w-2xl leading-relaxed">
                Browse transparent repair services, compare experienced technicians, schedule visits
                around your day, and track every job from request to completion.
              </p>

              {/* Service Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="mt-8 bg-white border border-gray-200 rounded-xl p-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shadow-sm max-w-2xl"
              >
                <div className="flex items-center gap-2.5 flex-1 px-3 py-2">
                  <Search className="h-5 w-5 text-gray-400 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search plumbing, AC repair, electrical, carpentry..."
                    aria-label="Search home repair services"
                    className="w-full text-sm text-[#1F2937] placeholder-gray-400 focus:outline-none bg-transparent"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 text-sm font-medium text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Search Services
                </button>
              </form>

              <div className="mt-6 flex flex-wrap items-center gap-6">
                <Link
                  to="/technicians"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#166534] hover:bg-[#15803D] rounded-lg transition-colors whitespace-nowrap"
                >
                  Browse Technicians
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/register"
                  className="text-sm font-medium text-[#15803D] hover:text-[#166534] underline underline-offset-4 whitespace-nowrap"
                >
                  Become a HomeFix Technician
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="h-full min-h-[260px] lg:min-h-[380px] rounded-2xl overflow-hidden border border-green-200 bg-white">
                {!heroImgError ? (
                  <img
                    src="/src/assets/images/hero_home_repair_1796746403678.jpg"
                    alt="HomeFix technician performing kitchen plumbing maintenance"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-[#F0FDF4] to-white text-center">
                    <Wrench className="h-12 w-12 text-[#15803D] mb-3" />
                    <p className="font-display font-semibold text-[#1F2937]">
                      Skilled Home Repair Specialists
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      Plumbing · Electrical · AC · Carpentry · Painting · Cleaning
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Popular Home Repair Services */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loadError && (
            <div className="mb-8 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-[#DC2626]">
              Could not load live catalog data: {loadError}
            </div>
          )}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2937]">
                Popular Home Repair Services
              </h2>
              <p className="mt-2 text-sm sm:text-base text-gray-600">
                Explore standard maintenance categories backed by your live service catalog.
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#15803D] hover:text-[#166534] whitespace-nowrap"
            >
              View all services
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, idx) => (
                <div
                  key={idx}
                  className="h-36 rounded-xl border border-gray-200 bg-[#F3F4F6] animate-pulse"
                />
              ))}
            </div>
          ) : categories.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map((cat) => {
                const Icon = getCategoryIcon(cat.icon_name);
                return (
                  <Link
                    key={cat.id}
                    to={`/services?category=${encodeURIComponent(cat.id)}`}
                    className="group rounded-xl border border-gray-200 bg-white p-6 hover:border-[#15803D] transition-colors flex flex-col justify-between"
                  >
                    <div>
                      <div className="h-11 w-11 rounded-lg bg-[#F0FDF4] text-[#15803D] flex items-center justify-center mb-4">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="font-display text-lg font-semibold text-[#1F2937] group-hover:text-[#15803D] transition-colors">
                        {cat.name}
                      </h3>
                      <p className="mt-1.5 text-sm text-gray-600 leading-relaxed">
                        {cat.description}
                      </p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-[#15803D]">
                      Explore category
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-gray-200 bg-[#F3F4F6] p-8 text-center">
              <p className="text-sm text-gray-700 font-medium">
                No service categories loaded yet. Connect your Supabase keys or add categories in
                the Admin Dashboard.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 3. Featured Technicians */}
      <section className="py-16 bg-[#F3F4F6] border-y border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2937]">
                Featured Technicians
              </h2>
              <p className="mt-2 text-sm sm:text-base text-gray-600">
                Compare experience, service areas, ratings, and starting prices before you book.
              </p>
            </div>
            <Link
              to="/technicians"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#15803D] hover:text-[#166534] whitespace-nowrap"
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
                  className="h-72 rounded-xl border border-gray-200 bg-white animate-pulse"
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
                return (
                  <div
                    key={tech.id}
                    className="rounded-xl border border-gray-200 bg-white overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-square bg-[#F3F4F6] overflow-hidden border-b border-gray-200">
                        <img
                          src={tech.avatar_url || fallbackAvatar}
                          alt={tech.full_name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-5">
                        <h3 className="font-display text-base font-semibold text-[#1F2937] truncate">
                          {tech.full_name}
                        </h3>
                        <p className="mt-1 text-xs text-gray-500 flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#15803D] shrink-0" />
                          <span className="truncate">{tech.service_area}</span>
                        </p>
                        <div className="mt-3 flex items-center gap-2 text-xs text-gray-600 tabular-nums">
                          <span className="inline-flex items-center gap-1 font-semibold text-[#1F2937]">
                            <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                            {Number(tech.average_rating).toFixed(1)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{tech.total_reviews} reviews</span>
                          <span aria-hidden="true">·</span>
                          <span>{tech.years_experience} yrs exp</span>
                        </div>
                        <p className="mt-2.5 text-sm text-gray-600 line-clamp-2">
                          {tech.bio || 'Home repair and maintenance specialist.'}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                      <span className="text-xs text-gray-600 tabular-nums">
                        {tech.starting_price
                          ? `From ${formatCurrency(tech.starting_price)}`
                          : 'View services'}
                      </span>
                      <Link
                        to={`/technicians/${tech.id}`}
                        className="px-3.5 py-2 text-xs font-medium text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors whitespace-nowrap"
                      >
                        View Profile
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
              <p className="text-base font-medium text-[#1F2937]">
                No technicians registered in the database yet.
              </p>
              <p className="mt-1 text-sm text-gray-600">
                Create a Technician account and add offered services to appear here live.
              </p>
              <Link
                to="/register"
                className="mt-4 inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors"
              >
                Register as a Technician
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 4. How HomeFix Works */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2937]">
              How HomeFix Works
            </h2>
            <p className="mt-2 text-sm sm:text-base text-gray-600">
              Three clear steps from finding the right specialist to completing your repair.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: '01. Choose a Service & Technician',
                body: 'Search by repair category, compare technician experience and custom service prices, and pick the pro that fits your needs.',
              },
              {
                step: '02. Book Your Appointment',
                body: 'Enter your service address, describe the issue, select your preferred date and time, and submit your request.',
              },
              {
                step: '03. Track, Pay & Review',
                body: 'Follow your booking from Pending to Completed, settle payment transparently, and leave a verified rating after the job.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-gray-200 bg-white p-6"
              >
                <h3 className="font-display text-lg font-semibold text-[#15803D]">{item.step}</h3>
                <p className="mt-2 text-sm text-gray-600 leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Customer Testimonials */}
      <section className="py-16 bg-[#F0FDF4] border-t border-green-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2937]">
                Customer Reviews
              </h2>
              <p className="mt-2 text-sm sm:text-base text-gray-600">
                Real feedback submitted by homeowners after completed appointments.
              </p>
            </div>
            <Link
              to="/reviews"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#15803D] hover:text-[#166534] whitespace-nowrap"
            >
              Read all reviews
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {reviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviews.map((rev) => (
                <div key={rev.id} className="rounded-xl border border-green-200 bg-white p-6">
                  <div className="flex items-center gap-1 mb-3">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < rev.rating ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-gray-300'
                        }`}
                      />
                    ))}
                    <span className="ml-2 text-xs font-medium text-gray-500 tabular-nums">
                      {rev.rating}/5
                    </span>
                  </div>
                  <p className="text-sm text-[#1F2937] leading-relaxed">
                    "{rev.comment || 'Great service and timely completion.'}"
                  </p>
                  <div className="mt-4 pt-4 border-t border-gray-100 text-xs text-gray-500">
                    <span className="font-semibold text-[#1F2937]">{rev.customer_name}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>Technician: {rev.technician_name}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{formatDate(rev.created_at)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-green-200 bg-white p-8 text-center">
              <p className="text-sm font-medium text-[#1F2937]">
                No completed-booking reviews have been posted yet.
              </p>
              <p className="mt-1 text-xs text-gray-600">
                Once a customer completes an appointment and submits a review, it appears here
                automatically.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 6. Call-to-Action Section */}
      <section className="py-16 bg-[#166534] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-green-100 text-sm font-medium mb-2">
              <ShieldCheck className="h-4 w-4" />
              Role-Protected Booking & Payment Tracking
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold [text-wrap:balance]">
              Ready to schedule your next repair or offer your trade skills?
            </h2>
            <p className="mt-2 text-sm sm:text-base text-green-100">
              Create your free HomeFix account as a Customer or Technician in under a minute.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <Link
              to="/register"
              className="px-6 py-3 text-sm font-semibold text-[#166534] bg-white hover:bg-[#F0FDF4] rounded-lg transition-colors whitespace-nowrap"
            >
              Get Started Free
            </Link>
            <Link
              to="/services"
              className="px-6 py-3 text-sm font-semibold text-white border border-green-300 hover:bg-[#15803D] rounded-lg transition-colors whitespace-nowrap"
            >
              Explore Services
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
