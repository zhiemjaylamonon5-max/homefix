import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, CreditCard, MapPin, Star, Wrench } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type {
  BookingServiceItem,
  BookingSummaryItem,
  Payment,
  PaymentMethod,
  Review,
} from '../types/database';
import { formatCurrency, formatDateTime } from '../utils/format';
import { StatusBadge } from '../components/StatusBadge';
import { ConfirmDialog } from '../components/ConfirmDialog';

export function BookingDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { showToast } = useToast();

  const [booking, setBooking] = useState<BookingSummaryItem | null>(null);
  const [items, setItems] = useState<BookingServiceItem[]>([]);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [review, setReview] = useState<Review | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Payment Form
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('gcash');
  const [paying, setPaying] = useState(false);

  // Review Form
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Delete/Cancel confirm
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const loadDetails = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);

    const [bookRes, itemRes, payRes, revRes] = await Promise.all([
      supabase.from('booking_summary_view').select('*').eq('id', id).maybeSingle(),
      supabase
        .from('booking_services')
        .select('*, services(id, name, estimated_duration_mins)')
        .eq('booking_id', id),
      supabase.from('payments').select('*').eq('booking_id', id).maybeSingle(),
      supabase.from('reviews').select('*').eq('booking_id', id).maybeSingle(),
    ]);

    if (bookRes.error) {
      setError(bookRes.error.message);
    } else {
      setBooking((bookRes.data as BookingSummaryItem | null) ?? null);
    }
    if (itemRes.data) setItems(itemRes.data as BookingServiceItem[]);
    if (payRes.data) setPayment(payRes.data as Payment);
    if (revRes.data) setReview(revRes.data as Review);
    setLoading(false);
  }, [id]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const handleStatusUpdate = async (
    nextStatus: 'accepted' | 'rejected' | 'in_progress' | 'completed' | 'cancelled'
  ) => {
    if (!booking) return;
    setBusy(true);
    const { error: err } = await supabase
      .from('bookings')
      .update({ status: nextStatus })
      .eq('id', booking.id);
    setBusy(false);

    if (err) {
      showToast(err.message, 'error');
      return;
    }
    showToast(`Booking status updated to ${nextStatus.replace('_', ' ')}.`, 'success');
    loadDetails();
  };

  const handlePaymentSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!booking) return;
    const total = Number(booking.total_amount);
    if (total <= 0) {
      showToast('Booking total must be greater than zero before paying.', 'error');
      return;
    }

    setPaying(true);
    const txRef = `HF-${Date.now().toString(36).toUpperCase()}`;

    if (payment) {
      const { error: payErr } = await supabase
        .from('payments')
        .update({
          payment_method: paymentMethod,
          payment_status: 'paid',
          transaction_reference: payment.transaction_reference || txRef,
          paid_at: new Date().toISOString(),
        })
        .eq('id', payment.id);
      setPaying(false);
      if (payErr) return showToast(payErr.message, 'error');
    } else {
      const { error: payErr } = await supabase.from('payments').insert({
        booking_id: booking.id,
        amount: total,
        payment_method: paymentMethod,
        payment_status: 'paid',
        transaction_reference: txRef,
        paid_at: new Date().toISOString(),
      });
      setPaying(false);
      if (payErr) return showToast(payErr.message, 'error');
    }

    showToast('Payment recorded successfully!', 'success');
    loadDetails();
  };

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!booking) return;
    setSubmittingReview(true);
    const { error: revErr } = await supabase.from('reviews').insert({
      booking_id: booking.id,
      rating,
      comment: comment.trim(),
    });
    setSubmittingReview(false);

    if (revErr) {
      showToast(revErr.message, 'error');
      return;
    }
    showToast('Thank you! Your review has been posted.', 'success');
    loadDetails();
  };

  const handleDeleteBooking = async () => {
    if (!booking) return;
    setBusy(true);
    const { error: delErr } = await supabase.from('bookings').delete().eq('id', booking.id);
    setBusy(false);
    setConfirmDeleteOpen(false);
    if (delErr) {
      showToast(delErr.message, 'error');
      return;
    }
    showToast('Booking deleted.', 'info');
    navigate('/dashboard');
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="h-64 rounded-2xl bg-[var(--hf-surface-muted)] animate-pulse" />
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-[var(--hf-text)]">Booking Not Found</h1>
        <p className="mt-2 text-sm text-[var(--hf-text-secondary)]">
          {error || 'You do not have permission to view this booking or it does not exist.'}
        </p>
        <Link
          to="/dashboard"
          className="mt-6 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[var(--hf-accent-ink)] bg-[var(--hf-accent)] rounded-lg"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const isCustomer = user?.id === booking.customer_id;
  const isTechnician = user?.id === booking.technician_id;
  const isAdmin = profile?.role === 'admin';

  return (
    <div className="bg-[var(--hf-bg-subtle)] min-h-[calc(100vh-4rem)]">
      {/* Header Band */}
      <div className="bg-[var(--hf-card)] border-b border-[var(--hf-border)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--hf-accent-text)] hover:opacity-85 mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-mono text-[var(--hf-text-muted)]">
                Booking #{booking.id.slice(0, 8)}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--hf-text)] mt-1 tracking-tight">
                Appointment &amp; Service Invoice
              </h1>
            </div>
            <div className="flex items-center gap-2.5">
              <StatusBadge status={booking.status} />
              <StatusBadge status={payment?.payment_status || 'pending'} />
            </div>
          </div>
        </div>
      </div>

      {/* Two-Column Order & Invoice Layout */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Appointment Details & Actions */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] p-6">
              <h2 className="font-display text-lg font-bold text-[var(--hf-text)] mb-5">
                Appointment Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                <div className="space-y-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--hf-text-muted)] block">
                      Customer
                    </span>
                    <span className="font-semibold text-[var(--hf-text)] mt-0.5 block">
                      {booking.customer_name}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--hf-text-muted)] block">
                      Assigned Technician
                    </span>
                    <Link
                      to={`/technicians/${booking.technician_id}`}
                      className="font-semibold text-[var(--hf-accent-text)] hover:underline mt-0.5 inline-block"
                    >
                      {booking.technician_name}
                    </Link>
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--hf-text-muted)] block">
                      Scheduled Date &amp; Time
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium text-[var(--hf-text)] tabular-nums mt-0.5">
                      <Calendar className="h-4 w-4 text-[var(--hf-accent-text)]" />
                      {formatDateTime(booking.scheduled_at)}
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--hf-text-muted)] block">
                      Service Address
                    </span>
                    <span className="inline-flex items-start gap-1.5 font-medium text-[var(--hf-text)] mt-0.5">
                      <MapPin className="h-4 w-4 text-[var(--hf-accent-text)] shrink-0 mt-0.5" />
                      {booking.service_address}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--hf-text-muted)] block">
                      Problem Description
                    </span>
                    <p className="text-[var(--hf-text-secondary)] leading-relaxed mt-0.5">
                      {booking.problem_description}
                    </p>
                  </div>
                  {booking.notes && (
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--hf-text-muted)] block">
                        Notes
                      </span>
                      <p className="text-[var(--hf-text-secondary)] mt-0.5">{booking.notes}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Role Action Bar */}
              {((isTechnician || isAdmin) || (isCustomer && booking.status === 'pending')) && (
                <div className="mt-6 pt-5 border-t border-[var(--hf-border-subtle)] flex flex-wrap items-center gap-2.5">
                  {(isTechnician || isAdmin) && booking.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleStatusUpdate('accepted')}
                        className="px-4 py-2 text-xs font-semibold text-[var(--hf-accent-ink)] bg-[var(--hf-accent)] hover:bg-[var(--hf-accent-hover)] rounded-lg cursor-pointer"
                      >
                        Accept Request
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleStatusUpdate('rejected')}
                        className="px-4 py-2 text-xs font-semibold text-[#DC2626] dark:text-red-300 bg-red-50 dark:bg-red-950/50 hover:opacity-85 rounded-lg cursor-pointer"
                      >
                        Reject Request
                      </button>
                    </>
                  )}
                  {(isTechnician || isAdmin) && booking.status === 'accepted' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleStatusUpdate('in_progress')}
                      className="px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg cursor-pointer"
                    >
                      Start Job
                    </button>
                  )}
                  {(isTechnician || isAdmin) &&
                    (booking.status === 'accepted' || booking.status === 'in_progress') && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleStatusUpdate('completed')}
                        className="px-4 py-2 text-xs font-semibold text-[var(--hf-accent-ink)] bg-[var(--hf-accent)] hover:bg-[var(--hf-accent-hover)] rounded-lg cursor-pointer"
                      >
                        Mark Job Completed
                      </button>
                    )}
                  {isCustomer && booking.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleStatusUpdate('cancelled')}
                        className="px-4 py-2 text-xs font-semibold text-[var(--hf-text-secondary)] bg-[var(--hf-surface-muted)] hover:opacity-85 rounded-lg cursor-pointer"
                      >
                        Cancel Booking
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setConfirmDeleteOpen(true)}
                        className="px-4 py-2 text-xs font-semibold text-[#DC2626] dark:text-red-300 bg-red-50 dark:bg-red-950/50 hover:opacity-85 rounded-lg cursor-pointer"
                      >
                        Delete Request
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Review Section */}
            <div className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] p-6">
              <h2 className="font-display text-lg font-bold text-[var(--hf-text)] flex items-center gap-2 mb-4">
                <Star className="h-5 w-5 text-[#F59E0B]" />
                Rating &amp; Review
              </h2>

              {review ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, idx) => (
                      <Star
                        key={idx}
                        className={`h-4 w-4 ${
                          idx < review.rating
                            ? 'fill-[#F59E0B] text-[#F59E0B]'
                            : 'text-[var(--hf-border)]'
                        }`}
                      />
                    ))}
                    <span className="ml-2 text-xs font-semibold text-[var(--hf-text-secondary)] tabular-nums">
                      {review.rating}/5
                    </span>
                  </div>
                  <p className="text-sm text-[var(--hf-text-secondary)] leading-relaxed">
                    {review.comment}
                  </p>
                </div>
              ) : isCustomer && booking.status === 'completed' ? (
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--hf-text-secondary)] mb-1">
                      Star Rating *
                    </label>
                    <select
                      value={rating}
                      onChange={(e) => setRating(Number(e.target.value))}
                      className="px-3.5 py-2 border border-[var(--hf-input-border)] rounded-xl text-sm bg-[var(--hf-card)] text-[var(--hf-text)]"
                    >
                      <option value={5}>5 Stars — Excellent</option>
                      <option value={4}>4 Stars — Good</option>
                      <option value={3}>3 Stars — Satisfactory</option>
                      <option value={2}>2 Stars — Needs Improvement</option>
                      <option value={1}>1 Star — Poor</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--hf-text-secondary)] mb-1">
                      Your Review
                    </label>
                    <textarea
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share how the repair went..."
                      className="w-full px-3.5 py-2.5 bg-[var(--hf-card)] border border-[var(--hf-input-border)] text-[var(--hf-text)] placeholder-[var(--hf-text-muted)] rounded-xl text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="px-5 py-2.5 text-sm font-semibold text-[var(--hf-accent-ink)] bg-[var(--hf-accent)] hover:bg-[var(--hf-accent-hover)] rounded-xl cursor-pointer disabled:opacity-50"
                  >
                    {submittingReview ? 'Submitting Review...' : 'Submit Review'}
                  </button>
                </form>
              ) : (
                <p className="text-sm text-[var(--hf-text-secondary)]">
                  Reviews can be submitted by the customer once the booking status reaches Completed.
                </p>
              )}
            </div>
          </div>

          {/* Right Column: Itemized Invoice & Payment Settlement */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] p-6">
              <h2 className="font-display text-lg font-bold text-[var(--hf-text)] flex items-center gap-2 mb-4">
                <Wrench className="h-4.5 w-4.5 text-[var(--hf-accent-text)]" />
                Booked Services
              </h2>
              <div className="divide-y divide-[var(--hf-border-subtle)]">
                {items.map((item) => (
                  <div key={item.service_id} className="py-3 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-semibold text-[var(--hf-text)]">{item.services?.name}</p>
                      <p className="text-xs text-[var(--hf-text-secondary)] tabular-nums">
                        Qty: {item.quantity} &times; {formatCurrency(item.agreed_price)}
                      </p>
                    </div>
                    <span className="font-mono font-semibold text-[var(--hf-text)] tabular-nums">
                      {formatCurrency(item.quantity * Number(item.agreed_price))}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-[var(--hf-border)] flex items-center justify-between text-base font-bold text-[var(--hf-text)] tabular-nums">
                <span>Total Amount</span>
                <span className="font-mono text-[var(--hf-accent-text)] text-lg">
                  {formatCurrency(booking.total_amount)}
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] p-6">
              <h2 className="font-display text-lg font-bold text-[var(--hf-text)] flex items-center gap-2 mb-3">
                <CreditCard className="h-4.5 w-4.5 text-[var(--hf-accent-text)]" />
                Payment Settlement
              </h2>

              {payment && payment.payment_status === 'paid' ? (
                <div className="rounded-xl bg-[var(--hf-accent-soft)] border border-[var(--hf-accent-border)] p-4 text-sm space-y-1.5">
                  <p className="font-bold text-[var(--hf-accent-text)]">Payment Completed</p>
                  <p className="text-[var(--hf-text)] tabular-nums">
                    Amount:{' '}
                    <span className="font-mono font-semibold">
                      {formatCurrency(payment.amount)}
                    </span>{' '}
                    · Method:{' '}
                    <span className="uppercase font-semibold">{payment.payment_method}</span>
                  </p>
                  <p className="text-xs text-[var(--hf-text-secondary)] font-mono">
                    Ref: {payment.transaction_reference} · Paid on {formatDateTime(payment.paid_at)}
                  </p>
                </div>
              ) : isCustomer && booking.status !== 'cancelled' && booking.status !== 'rejected' ? (
                <form onSubmit={handlePaymentSubmit} className="space-y-4">
                  <p className="text-xs text-[var(--hf-text-secondary)]">
                    Select a payment method to record payment for this appointment (demonstration
                    checkout).
                  </p>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--hf-text-secondary)] mb-1">
                      Payment Method
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                      className="w-full px-3.5 py-2.5 border border-[var(--hf-input-border)] rounded-xl text-sm bg-[var(--hf-card)] text-[var(--hf-text)]"
                    >
                      <option value="gcash">GCash</option>
                      <option value="card">Debit / Credit Card</option>
                      <option value="bank_transfer">Bank Transfer</option>
                      <option value="cash">Cash on Completion</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    disabled={paying}
                    className="w-full px-5 py-2.5 text-sm font-semibold text-[var(--hf-accent-ink)] bg-[var(--hf-accent)] hover:bg-[var(--hf-accent-hover)] rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {paying
                      ? 'Recording Payment...'
                      : `Pay ${formatCurrency(booking.total_amount)}`}
                  </button>
                </form>
              ) : (
                <p className="text-sm text-[var(--hf-text-secondary)]">
                  Payment status:{' '}
                  <span className="font-semibold capitalize text-[var(--hf-text)]">
                    {payment?.payment_status || 'pending'}
                  </span>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Delete Booking Request"
        message="Are you sure you want to permanently delete this pending booking request?"
        confirmLabel="Delete Booking"
        loading={busy}
        onConfirm={handleDeleteBooking}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </div>
  );
}
