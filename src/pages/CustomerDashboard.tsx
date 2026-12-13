import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Search, Star, Wrench, ArrowRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { BookingSummaryItem, Service } from '../types/database';
import { formatCurrency, formatDateTime } from '../utils/format';
import { StatusBadge } from '../components/StatusBadge';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { WorkspaceShell } from '../components/WorkspaceShell';

export function CustomerDashboard() {
  const { user, profile } = useAuth();
  const { showToast } = useToast();

  const [bookings, setBookings] = useState<BookingSummaryItem[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [cancelTarget, setCancelTarget] = useState<BookingSummaryItem | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const loadData = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);

    const [bookingRes, serviceRes] = await Promise.all([
      supabase
        .from('booking_summary_view')
        .select('*')
        .eq('customer_id', user.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('services')
        .select('*, service_categories(*)')
        .eq('is_active', true)
        .order('name')
        .limit(6),
    ]);

    if (bookingRes.error) {
      showToast(bookingRes.error.message, 'error');
    } else {
      setBookings((bookingRes.data as BookingSummaryItem[]) ?? []);
    }

    if (serviceRes.data) {
      setServices(serviceRes.data as Service[]);
    }
    setLoading(false);
  }, [user?.id, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCancelBooking = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    const { error } = await supabase
      .from('bookings')
      .update({ status: 'cancelled' })
      .eq('id', cancelTarget.id);
    setCancelling(false);
    setCancelTarget(null);

    if (error) {
      showToast(error.message, 'error');
      return;
    }
    showToast('Booking cancelled.', 'info');
    loadData();
  };

  const totalBookings = bookings.length;
  const pendingCount = bookings.filter((b) => b.status === 'pending').length;
  const acceptedCount = bookings.filter(
    (b) => b.status === 'accepted' || b.status === 'in_progress'
  ).length;
  const completedCount = bookings.filter((b) => b.status === 'completed').length;

  const filteredBookings = bookings.filter((b) => {
    const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
    const term = keyword.trim().toLowerCase();
    const matchesKeyword =
      !term ||
      b.technician_name.toLowerCase().includes(term) ||
      b.problem_description.toLowerCase().includes(term) ||
      b.service_address.toLowerCase().includes(term);
    return matchesStatus && matchesKeyword;
  });

  return (
    <WorkspaceShell
      roleLabel="Customer Workspace"
      title="Customer Dashboard"
      subtitle={`Welcome back, ${profile?.full_name || 'Customer'}. Manage your repair appointments, payments, and reviews.`}
      actions={
        <Link
          to="/technicians"
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[var(--hf-accent-ink)] bg-[var(--hf-accent)] hover:bg-[var(--hf-accent-hover)] rounded-xl transition-colors whitespace-nowrap"
        >
          <Calendar className="h-4 w-4" />
          New Booking
        </Link>
      }
    >
      {/* Unified KPI Metric Strip */}
      <div className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--hf-border)] overflow-hidden">
        {[
          { label: 'Total Bookings', value: totalBookings, tone: 'text-[var(--hf-text)]' },
          {
            label: 'Pending',
            value: pendingCount,
            tone: 'text-[#B45309] dark:text-amber-300',
          },
          {
            label: 'Active / Accepted',
            value: acceptedCount,
            tone: 'text-[var(--hf-accent-text)]',
          },
          {
            label: 'Completed',
            value: completedCount,
            tone: 'text-[var(--hf-accent-text)]',
          },
        ].map((stat) => (
          <div key={stat.label} className="p-5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--hf-text-muted)]">
              {stat.label}
            </span>
            <p className={`mt-2 font-display text-3xl font-bold tabular-nums ${stat.tone}`}>
              {loading ? '—' : stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Bookings Ledger */}
      <div className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] overflow-hidden">
        <div className="p-6 border-b border-[var(--hf-border-subtle)] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--hf-text)]">
              My Bookings &amp; History
            </h2>
            <p className="text-xs text-[var(--hf-text-secondary)] mt-0.5">
              Track progress, view itemized totals, pay invoices, or submit reviews.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative">
              <Search className="h-4 w-4 text-[var(--hf-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Search technician or issue..."
                aria-label="Search bookings"
                className="w-full sm:w-56 pl-9 pr-3 py-2 bg-[var(--hf-bg-subtle)] border border-[var(--hf-input-border)] text-[var(--hf-text)] placeholder-[var(--hf-text-muted)] rounded-lg text-sm focus:bg-[var(--hf-card)] focus:outline-none focus:ring-2 focus:ring-[var(--hf-accent)]/25 focus:border-[var(--hf-accent)]"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter bookings by status"
              className="px-3 py-2 bg-[var(--hf-bg-subtle)] border border-[var(--hf-input-border)] text-[var(--hf-text)] rounded-lg text-sm focus:bg-[var(--hf-card)] focus:outline-none focus:ring-2 focus:ring-[var(--hf-accent)]/25 focus:border-[var(--hf-accent)]"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="rejected">Rejected</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="p-6 space-y-3">
            {[...Array(3)].map((_, idx) => (
              <div key={idx} className="h-14 bg-[var(--hf-bg-subtle)] rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-semibold text-[var(--hf-text)]">
              No bookings match your view
            </p>
            <p className="mt-1 text-xs text-[var(--hf-text-secondary)]">
              Ready to book a repair? Choose a technician to schedule your first appointment.
            </p>
            <Link
              to="/technicians"
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[var(--hf-accent-ink)] bg-[var(--hf-accent)] rounded-lg"
            >
              Find a Technician
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[var(--hf-bg-subtle)] border-b border-[var(--hf-border)] text-[11px] font-bold uppercase tracking-wider text-[var(--hf-text-muted)]">
                  <th className="py-3 pl-6 pr-4">Technician</th>
                  <th className="py-3 pr-4">Schedule</th>
                  <th className="py-3 pr-4">Issue</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4">Payment</th>
                  <th className="py-3 pr-4 text-right">Total</th>
                  <th className="py-3 pl-2 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--hf-border-subtle)] text-sm">
                {filteredBookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-[var(--hf-bg-subtle)]/70 transition-colors">
                    <td className="py-3 pl-6 pr-4 font-semibold text-[var(--hf-text)] whitespace-nowrap">
                      {booking.technician_name}
                    </td>
                    <td className="py-3 pr-4 text-xs text-[var(--hf-text-secondary)] tabular-nums whitespace-nowrap">
                      {formatDateTime(booking.scheduled_at)}
                    </td>
                    <td className="py-3 pr-4 text-xs text-[var(--hf-text-secondary)] max-w-[220px] truncate">
                      {booking.problem_description}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusBadge status={booking.status} />
                    </td>
                    <td className="py-3 pr-4">
                      <StatusBadge status={booking.payment_status || 'pending'} />
                    </td>
                    <td className="py-3 pr-4 text-right font-mono text-xs font-semibold text-[var(--hf-text)] tabular-nums whitespace-nowrap">
                      {formatCurrency(booking.total_amount)}
                    </td>
                    <td className="py-3 pl-2 pr-6 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          to={`/bookings/${booking.id}`}
                          className="px-2.5 py-1 text-xs font-semibold text-[var(--hf-accent-text)] bg-[var(--hf-accent-soft)] hover:opacity-85 rounded-md transition-opacity"
                        >
                          Details
                        </Link>
                        {booking.status === 'completed' && !booking.has_review && (
                          <Link
                            to={`/bookings/${booking.id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#B45309] dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 hover:opacity-85 rounded-md transition-opacity"
                          >
                            <Star className="h-3 w-3" />
                            Review
                          </Link>
                        )}
                        {booking.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => setCancelTarget(booking)}
                            className="px-2.5 py-1 text-xs font-semibold text-[#DC2626] dark:text-red-300 bg-red-50 dark:bg-red-950/50 hover:opacity-85 rounded-md transition-opacity cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick Browse Services */}
      <div className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] p-6">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-2">
            <Wrench className="h-4.5 w-4.5 text-[var(--hf-accent-text)]" />
            <h2 className="font-display text-lg font-bold text-[var(--hf-text)]">
              Quick Service Lookup
            </h2>
          </div>
          <Link
            to="/services"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--hf-accent-text)] hover:opacity-85"
          >
            Browse all
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {services.map((svc) => (
            <Link
              key={svc.id}
              to={`/technicians?service=${svc.id}`}
              className="rounded-xl border border-[var(--hf-border)] px-4 py-3 hover:border-[var(--hf-accent)] hover:bg-[var(--hf-accent-soft)] transition-colors flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-[var(--hf-accent-text)]">
                  {svc.service_categories?.name}
                </p>
                <p className="text-sm font-semibold text-[var(--hf-text)] truncate">{svc.name}</p>
              </div>
              <span className="font-mono text-xs font-bold text-[var(--hf-text)] tabular-nums shrink-0">
                {formatCurrency(svc.base_price)}
              </span>
            </Link>
          ))}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel Booking Request"
        message={`Are you sure you want to cancel your pending booking with ${cancelTarget?.technician_name}?`}
        confirmLabel="Yes, Cancel Booking"
        loading={cancelling}
        onConfirm={handleCancelBooking}
        onCancel={() => setCancelTarget(null)}
      />
    </WorkspaceShell>
  );
}
