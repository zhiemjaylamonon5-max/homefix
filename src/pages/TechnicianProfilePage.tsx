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
      // 1. Insert booking header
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

      // 2. Insert selected services (trigger verifies technician offers each & sets agreed_price)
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
        // Roll back header if junction rows fail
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
        <div className="h-48 rounded-xl bg-[#F3F4F6] animate-pulse" />
      </div>
    );
  }

  if (error || !tech) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-[#1F2937]">Technician Not Found</h1>
        <p className="mt-2 text-sm text-gray-600">
          {error || 'This technician profile is unavailable or has been removed.'}
        </p>
        <Link
          to="/technicians"
          className="mt-6 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#15803D] rounded-lg"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Technician Directory
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        to="/technicians"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#15803D] hover:text-[#166534] mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Technician Directory
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Profile Info, Offered Services, Reviews */}
        <div className="lg:col-span-7 space-y-8">
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <div className="flex flex-col sm:flex-row items-start gap-5">
              <img
                src={
                  avatarError || !tech.avatar_url
                    ? '/src/assets/images/tech_avatar_male_1796746404620.jpg'
                    : tech.avatar_url
                }
                alt={tech.full_name}
                referrerPolicy="no-referrer"
                onError={() => setAvatarError(true)}
                className="h-24 w-24 rounded-xl object-cover border border-gray-200 shrink-0"
              />
              <div className="flex-1">
                <h1 className="font-display text-2xl font-bold text-[#1F2937]">
                  {tech.full_name}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-gray-600 tabular-nums">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#1F2937]">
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
                <div className="mt-3">
                  {tech.is_available ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#15803D]">
                      <CheckCircle2 className="h-4 w-4" />
                      Accepting New Bookings
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500">
                      <Clock className="h-4 w-4" />
                      Currently Unavailable
                    </span>
                  )}
                </div>
              </div>
            </div>
            <p className="mt-5 text-sm text-gray-600 leading-relaxed border-t border-gray-100 pt-5">
              {tech.bio || 'HomeFix repair and maintenance specialist.'}
            </p>
          </div>

          {/* Offered Services */}
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="font-display text-xl font-semibold text-[#1F2937]">
              Offered Services & Custom Rates
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Select the services you want to include in your appointment on the booking panel.
            </p>

            {offeredServices.length === 0 ? (
              <p className="mt-4 text-sm text-gray-600">
                This technician has not listed active services yet.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-gray-100">
                {offeredServices.map((item) => {
                  const selected = Boolean(selectedServices[item.service_id]);
                  return (
                    <div
                      key={item.service_id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex-1">
                        <p className="text-xs font-medium text-[#166534]">
                          {item.services?.service_categories?.name ?? 'Service'}
                        </p>
                        <h3 className="font-display text-base font-semibold text-[#1F2937]">
                          {item.services?.name}
                        </h3>
                        <p className="mt-1 text-xs text-gray-600">{item.services?.description}</p>
                      </div>

                      <div className="flex items-center gap-4 shrink-0">
                        <span className="font-display text-base font-bold text-[#1F2937] tabular-nums">
                          {formatCurrency(item.custom_price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleService(item.service_id)}
                          className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                            selected
                              ? 'bg-[#166534] text-white'
                              : 'bg-[#F0FDF4] text-[#15803D] border border-green-200 hover:bg-[#15803D] hover:text-white'
                          }`}
                        >
                          {selected ? 'Selected' : 'Select Service'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Reviews */}
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="font-display text-xl font-semibold text-[#1F2937]">
              Customer Reviews ({reviews.length})
            </h2>
            {reviews.length === 0 ? (
              <p className="mt-3 text-sm text-gray-600">
                No reviews yet. Reviews appear after customers complete an appointment.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-gray-100">
                {reviews.map((rev) => (
                  <div key={rev.id} className="py-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#1F2937]">
                        {rev.customer_name}
                      </span>
                      <span className="text-xs text-gray-500">{formatDate(rev.created_at)}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${
                            i < rev.rating ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="mt-2 text-sm text-gray-600">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Book Appointment Panel */}
        <div className="lg:col-span-5">
          <div className="rounded-xl border border-gray-200 bg-white p-6 sticky top-24">
            <div className="flex items-center gap-2 mb-1">
              <Calendar className="h-5 w-5 text-[#15803D]" />
              <h2 className="font-display text-xl font-bold text-[#1F2937]">
                Book Appointment
              </h2>
            </div>
            <p className="text-xs text-gray-600 mb-5">
              Select services from {tech.full_name}&apos;s list and choose your preferred schedule.
            </p>

            <form onSubmit={handleBookingSubmit} className="space-y-4">
              {/* Selected Services List */}
              <div className="rounded-lg bg-[#F3F4F6] p-3.5">
                <span className="block text-xs font-semibold text-[#1F2937] mb-2">
                  Selected Services ({Object.keys(selectedServices).length})
                </span>
                {Object.keys(selectedServices).length === 0 ? (
                  <p className="text-xs text-gray-500">
                    Click &ldquo;Select Service&rdquo; on any offered service to add it here.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {Object.entries(selectedServices).map(([serviceId, qty]) => {
                      const item = offeredServices.find((o) => o.service_id === serviceId);
                      if (!item) return null;
                      return (
                        <div
                          key={serviceId}
                          className="flex items-center justify-between gap-2 text-xs bg-white p-2 rounded border border-gray-200"
                        >
                          <span className="font-medium text-[#1F2937] truncate flex-1">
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
                              className="w-14 px-2 py-1 border border-gray-300 rounded text-center tabular-nums"
                            />
                            <span className="font-semibold text-[#1F2937] tabular-nums w-16 text-right">
                              {formatCurrency(qty * Number(item.custom_price))}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                    <div className="pt-2 border-t border-gray-200 flex items-center justify-between text-sm font-bold text-[#1F2937] tabular-nums">
                      <span>Estimated Total</span>
                      <span className="text-[#15803D]">{formatCurrency(estimatedTotal)}</span>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1F2937] mb-1">
                  Service Address *
                </label>
                <input
                  type="text"
                  required
                  value={serviceAddress}
                  onChange={(e) => setServiceAddress(e.target.value)}
                  placeholder="Street, Barangay / City, House or Unit #"
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1F2937] mb-1">
                  Preferred Date & Time *
                </label>
                <input
                  type="datetime-local"
                  required
                  min={minScheduleValue}
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1F2937] mb-1">
                  Problem Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={problemDescription}
                  onChange={(e) => setProblemDescription(e.target.value)}
                  placeholder="Describe what needs to be repaired or installed..."
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1F2937] mb-1">
                  Additional Notes (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Gate instructions, parking info, preferred contact..."
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                />
              </div>

              {!user ? (
                <Link
                  to="/login"
                  className="block w-full text-center px-4 py-3 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors"
                >
                  Sign In to Submit Booking
                </Link>
              ) : (
                <button
                  type="submit"
                  disabled={submitting || !tech.is_available || offeredServices.length === 0}
                  className="w-full px-4 py-3 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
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
  );
}
