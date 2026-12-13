import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Star,
  MapPin,
  Briefcase,
  CheckCircle2,
  Clock,
  Calendar,
  Check,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type {
  PublicReviewItem,
  TechnicianDirectoryItem,
  TechnicianService,
} from '../types/database';
import { formatCurrency, formatDate } from '../utils/format';

export function TechnicianProfilePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { showToast } = useToast();

  const [tech, setTech] = useState<TechnicianDirectoryItem | null>(null);
  const [offeredServices, setOfferedServices] = useState<TechnicianService[]>([]);
  const [reviews, setReviews] = useState<PublicReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const pad = (n: number) => String(n).padStart(2, '0');
  const toLocalDateTimeInput = (d: Date) =>
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const minScheduleValue = toLocalDateTimeInput(new Date());

  // Booking form state
  const [selectedServices, setSelectedServices] = useState<Record<string, number>>({});
  const [serviceAddress, setServiceAddress] = useState('');
  const [scheduledAt, setScheduledAt] = useState(() => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return `${tomorrow.getFullYear()}-${pad(tomorrow.getMonth() + 1)}-${pad(tomorrow.getDate())}T10:00`;
  });
  const [problemDescription, setProblemDescription] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    if (profile?.address && !serviceAddress) {
      setServiceAddress(profile.address);
    }
  }, [profile?.address, serviceAddress]);

  useEffect(() => {
    let mounted = true;
    async function loadProfileData() {
      if (!id || !isSupabaseConfigured) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);

      const [techRes, svcRes, revRes] = await Promise.all([
        supabase.from('technician_directory_view').select('*').eq('id', id).maybeSingle(),
        supabase
          .from('technician_services')
          .select('*, services(*, service_categories(*))')
          .eq('technician_id', id)
          .eq('is_available', true),
        supabase
          .from('public_reviews_view')
          .select('*')
          .eq('technician_id', id)
          .order('created_at', { ascending: false }),
      ]);

      if (!mounted) return;
      if (techRes.error) {
        setError(techRes.error.message);
      } else {
        setTech((techRes.data as TechnicianDirectoryItem | null) ?? null);
      }
      if (svcRes.data) setOfferedServices(svcRes.data as TechnicianService[]);
      if (revRes.data) setReviews(revRes.data as PublicReviewItem[]);
      setLoading(false);
    }

    loadProfileData();
    return () => {
      mounted = false;
    };
  }, [id]);

  const toggleService = (serviceId: string) => {
    setSelectedServices((prev) => {
      const next = { ...prev };
      if (next[serviceId]) {
        delete next[serviceId];
      } else {
        next[serviceId] = 1;
      }
      return next;
    });
  };

  const updateQty = (serviceId: string, qty: number) => {
    if (qty < 1) return;
    setSelectedServices((prev) => ({ ...prev, [serviceId]: qty }));
  };

  const estimatedTotal = offeredServices.reduce((sum, item) => {
    const qty = selectedServices[item.service_id] ?? 0;
    return sum + qty * Number(item.custom_price);
  }, 0);

  const handleBookingSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !profile) {
      showToast('Please sign in as a customer to book an appointment.', 'error');
      navigate('/login');
      return;
    }
    if (user.id === id) {
      showToast('You cannot book yourself as a technician.', 'error');
      return;
    }

    const chosenEntries = Object.entries(selectedServices);
    if (chosenEntries.length === 0) {
      showToast('Please select at least one service offered by this technician.', 'error');
      return;
    }
    if (serviceAddress.trim().length < 5) {
      showToast('Please enter a complete service address (at least 5 characters).', 'error');
      return;
    }
    if (problemDescription.trim().length < 5) {
      showToast('Please describe the repair issue (at least 5 characters).', 'error');
      return;
    }
    const parsedDate = new Date(scheduledAt);
    if (!scheduledAt || Number.isNaN(parsedDate.getTime())) {
      showToast('Please choose a valid appointment date and time.', 'error');
      return;
    }
    if (parsedDate.getTime() < Date.now() - 5 * 60 * 1000) {
      showToast('Please choose a future appointment date and time.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const { data: bookingData, error: bookingError } = await supabase
        .from('bookings')
        .insert({
          customer_id: user.id,
          technician_id: id,
          service_address: serviceAddress.trim(),
          problem_description: problemDescription.trim(),
          scheduled_at: new Date(scheduledAt).toISOString(),
          notes: notes.trim(),
          status: 'pending',
        })
        .select()
        .single();

      if (bookingError || !bookingData) {
        throw new Error(bookingError?.message || 'Unable to create booking.');
      }

      const itemsToInsert = chosenEntries.map(([serviceId, qty]) => {
        const offered = offeredServices.find((o) => o.service_id === serviceId);
        return {
          booking_id: bookingData.id,
          service_id: serviceId,
          quantity: qty,
          agreed_price: Number(offered?.custom_price ?? 0),
        };
      });

      const { error: itemsError } = await supabase
        .from('booking_services')
        .insert(itemsToInsert);

      if (itemsError) {
        await supabase.from('bookings').delete().eq('id', bookingData.id);
        throw new Error(itemsError.message);
      }

      showToast('Booking request sent! You can track its status in your dashboard.', 'success');
      navigate(`/bookings/${bookingData.id}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Booking failed.';
      showToast(message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="h-56 rounded-2xl bg-[#F3F4F6] animate-pulse" />
      </div>
    );
  }

  if (error || !tech) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-[#111827]">Technician Not Found</h1>
        <p className="mt-2 text-sm text-[#4B5563]">
          {error || 'This technician profile is unavailable or has been removed.'}
        </p>
        <Link
          to="/technicians"
          className="mt-6 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#15803D] rounded-lg"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Technician Directory
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#F8FAFC] min-h-[calc(100vh-4rem)]">
      {/* Technician Profile Header Band */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link
            to="/technicians"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] hover:text-[#166534] mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Technician Directory
          </Link>

          <div className="flex flex-col sm:flex-row items-start gap-6">
            <img
              src={
                avatarError || !tech.avatar_url
                  ? '/src/assets/images/tech_avatar_male_1796746404620.jpg'
                  : tech.avatar_url
              }
              alt={tech.full_name}
              referrerPolicy="no-referrer"
              onError={() => setAvatarError(true)}
              className="h-24 w-24 rounded-2xl object-cover border border-slate-200 shrink-0 shadow-xs"
            />
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111827] tracking-tight">
                  {tech.full_name}
                </h1>
                {tech.is_available ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] bg-[#F0FDF4] px-2.5 py-1 rounded-md">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Accepting Bookings
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md">
                    <Clock className="h-3.5 w-3.5" />
                    Currently Unavailable
                  </span>
                )}
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-[#4B5563] tabular-nums">
                <span className="inline-flex items-center gap-1 font-semibold text-[#111827]">
                  <Star className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]" />
                  {Number(tech.average_rating).toFixed(1)} ({tech.total_reviews} reviews)
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Briefcase className="h-3.5 w-3.5 text-[#15803D]" />
                  {tech.years_experience} yrs experience
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#15803D]" />
                  {tech.service_area}
                </span>
              </div>

              <p className="mt-3.5 text-sm text-[#4B5563] leading-relaxed max-w-3xl">
                {tech.bio || 'HomeFix repair and maintenance specialist.'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Booking Workspace */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Offered Services & Reviews */}
          <div className="lg:col-span-7 space-y-8">
            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100">
                <h2 className="font-display text-lg font-bold text-[#111827]">
                  Offered Services &amp; Custom Rates
                </h2>
                <p className="mt-0.5 text-xs text-[#4B5563]">
                  Select one or more services to add them to your appointment ledger.
                </p>
              </div>

              {offeredServices.length === 0 ? (
                <p className="p-6 text-sm text-[#4B5563]">
                  This technician has not listed active services yet.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {offeredServices.map((item) => {
                    const selected = Boolean(selectedServices[item.service_id]);
                    return (
                      <div
                        key={item.service_id}
                        className={`px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                          selected ? 'bg-[#F0FDF4]/70' : 'hover:bg-slate-50/70'
                        }`}
                      >
                        <div className="flex-1">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-[#166534]">
                            {item.services?.service_categories?.name ?? 'Service'}
                          </p>
                          <h3 className="font-display text-base font-bold text-[#111827] mt-0.5">
                            {item.services?.name}
                          </h3>
                          <p className="mt-1 text-xs text-[#4B5563] leading-relaxed">
                            {item.services?.description}
                          </p>
                        </div>

                        <div className="flex items-center gap-4 shrink-0">
                          <span className="font-display text-base font-bold text-[#111827] tabular-nums">
                            {formatCurrency(item.custom_price)}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleService(item.service_id)}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                              selected
                                ? 'bg-[#15803D] text-white'
                                : 'bg-white text-[#15803D] border border-emerald-200 hover:bg-[#F0FDF4]'
                            }`}
                          >
                            {selected && <Check className="h-3.5 w-3.5" />}
                            {selected ? 'Selected' : 'Select'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Reviews */}
            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100">
                <h2 className="font-display text-lg font-bold text-[#111827]">
                  Customer Reviews ({reviews.length})
                </h2>
              </div>
              {reviews.length === 0 ? (
                <p className="p-6 text-sm text-[#4B5563]">
                  No reviews yet. Reviews appear after customers complete an appointment.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="px-6 py-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#111827]">
                          {rev.customer_name}
                        </span>
                        <span className="text-xs text-slate-500">{formatDate(rev.created_at)}</span>
                      </div>
                      <div className="mt-1 flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3.5 w-3.5 ${
                              i < rev.rating ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="mt-2 text-sm text-[#4B5563] leading-relaxed">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Sticky Appointment Ledger & Form */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sticky top-24">
              <div className="flex items-center gap-2.5 mb-1">
                <div className="h-9 w-9 rounded-lg bg-[#F0FDF4] text-[#15803D] flex items-center justify-center shrink-0">
                  <Calendar className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-[#111827]">
                    Book Appointment
                  </h2>
                  <p className="text-xs text-[#4B5563]">
                    Schedule directly with {tech.full_name}
                  </p>
                </div>
              </div>

              <form onSubmit={handleBookingSubmit} className="mt-5 space-y-4">
                {/* Selected Services Ledger */}
                <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Selected Services ({Object.keys(selectedServices).length})
                  </span>
                  {Object.keys(selectedServices).length === 0 ? (
                    <p className="text-xs text-[#4B5563]">
                      Click &ldquo;Select&rdquo; on any offered service on the left to add it here.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {Object.entries(selectedServices).map(([serviceId, qty]) => {
                        const item = offeredServices.find((o) => o.service_id === serviceId);
                        if (!item) return null;
                        return (
                          <div
                            key={serviceId}
                            className="flex items-center justify-between gap-2 text-xs bg-white px-2.5 py-2 rounded-lg border border-slate-200"
                          >
                            <span className="font-medium text-[#111827] truncate flex-1">
                              {item.services?.name}
                            </span>
                            <div className="flex items-center gap-2 shrink-0">
                              <input
                                type="number"
                                min={1}
                                max={20}
                                value={qty}
                                onChange={(e) => updateQty(serviceId, Number(e.target.value))}
                                aria-label="Quantity"
                                className="w-12 px-1.5 py-1 border border-slate-300 rounded text-center tabular-nums"
                              />
                              <span className="font-semibold text-[#111827] tabular-nums w-16 text-right">
                                {formatCurrency(qty * Number(item.custom_price))}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                      <div className="pt-2.5 border-t border-slate-200 flex items-center justify-between text-sm font-bold text-[#111827] tabular-nums">
                        <span>Estimated Total</span>
                        <span className="text-[#15803D]">{formatCurrency(estimatedTotal)}</span>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1">
                    Service Address *
                  </label>
                  <input
                    type="text"
                    required
                    value={serviceAddress}
                    onChange={(e) => setServiceAddress(e.target.value)}
                    placeholder="Street, Barangay / City, House or Unit #"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 focus:border-[#15803D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1">
                    Preferred Date &amp; Time *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    min={minScheduleValue}
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 focus:border-[#15803D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1">
                    Problem Description *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={problemDescription}
                    onChange={(e) => setProblemDescription(e.target.value)}
                    placeholder="Describe what needs to be repaired or installed..."
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 focus:border-[#15803D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1">
                    Additional Notes (Optional)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Gate instructions, parking info, preferred contact..."
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 focus:border-[#15803D]"
                  />
                </div>

                {!user ? (
                  <Link
                    to="/login"
                    className="block w-full text-center px-4 py-3 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-xl transition-colors"
                  >
                    Sign In to Submit Booking
                  </Link>
                ) : (
                  <button
                    type="submit"
                    disabled={submitting || !tech.is_available || offeredServices.length === 0}
                    className="w-full px-4 py-3 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {submitting
                      ? 'Submitting Booking...'
                      : !tech.is_available
                      ? 'Technician Unavailable'
                      : 'Confirm Booking Request'}
                  </button>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
