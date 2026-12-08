import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CreditCard,
  Search,
  Star,
  User,
  Wrench,
  ArrowRight,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { BookingSummaryItem, Service } from '../types/database';
import { formatCurrency, formatDateTime } from '../utils/format';
import { StatusBadge } from '../components/StatusBadge';
import { ConfirmDialog } from '../components/ConfirmDialog';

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#1F2937]">
            Customer Dashboard
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Welcome back, <span className="font-semibold text-[#1F2937]">{profile?.full_name}</span>.
            Manage your repair appointments, payments, and reviews.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/payments"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#1F2937] bg-[#F3F4F6] hover:bg-gray-200 rounded-lg transition-colors whitespace-nowrap"
          >
            <CreditCard className="h-4 w-4 text-[#15803D]" />
            Payments
          </Link>
          <Link
            to="/profile"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#1F2937] bg-[#F3F4F6] hover:bg-gray-200 rounded-lg transition-colors whitespace-nowrap"
          >
            <User className="h-4 w-4 text-[#15803D]" />
            My Profile
          </Link>
          <Link
            to="/technicians"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors whitespace-nowrap"
          >
            <Calendar className="h-4 w-4" />
            New Booking
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Bookings', value: totalBookings, tone: 'text-[#1F2937]' },
          { label: 'Pending Bookings', value: pendingCount, tone: 'text-[#F59E0B]' },
          { label: 'Accepted / Active', value: acceptedCount, tone: 'text-[#15803D]' },
          { label: 'Completed Bookings', value: completedCount, tone: 'text-[#166534]' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-gray-200 bg-white p-5">
            <span className="text-xs font-medium text-gray-500">{stat.label}</span>
            <p className={`mt-2 font-display text-3xl font-bold tabular-nums ${stat.tone}`}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Recent & Booking History */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#1F2937]">
              My Bookings & History
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Track progress, view itemized totals, pay invoices, or submit reviews.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Search technician or issue..."
                aria-label="Search bookings"
                className="pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter bookings by status"
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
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
          <div className="space-y-3">
            {[...Array(3)].map((_, idx) => (
              <div key={idx} className="h-16 bg-[#F3F4F6] rounded-lg animate-pulse" />
            ))}
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center">
            <p className="text-sm font-medium text-[#1F2937]">No bookings match your view</p>
            <p className="mt-1 text-xs text-gray-500">
              Ready to book a repair? Choose a technician to schedule your first appointment.
            </p>
            <Link
              to="/technicians"
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#15803D] rounded-lg"
            >
              Find a Technician
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200 text-xs font-semibold text-gray-500">
                  <th className="py-3 pr-4">Technician</th>
                  <th className="py-3 pr-4">Schedule</th>
                  <th className="py-3 pr-4">Issue</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4">Payment</th>
                  <th className="py-3 pr-4 text-right">Total</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {filteredBookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-[#F3F4F6]/60">
                    <td className="py-3.5 pr-4 font-medium text-[#1F2937] whitespace-nowrap">
                      {booking.technician_name}
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-gray-600 tabular-nums whitespace-nowrap">
                      {formatDateTime(booking.scheduled_at)}
                    </td>
                    <td className="py-3.5 pr-4 text-gray-600 max-w-xs truncate">
                      {booking.problem_description}
                    </td>
                    <td className="py-3.5 pr-4">
                      <StatusBadge status={booking.status} />
                    </td>
                    <td className="py-3.5 pr-4">
                      <StatusBadge status={booking.payment_status || 'pending'} />
                    </td>
                    <td className="py-3.5 pr-4 text-right font-semibold text-[#1F2937] tabular-nums whitespace-nowrap">
                      {formatCurrency(booking.total_amount)}
                    </td>
                    <td className="py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to={`/bookings/${booking.id}`}
                          className="px-3 py-1.5 text-xs font-medium text-[#15803D] bg-[#F0FDF4] hover:bg-green-100 rounded-md transition-colors"
                        >
                          Details
                        </Link>
                        {booking.status === 'completed' && !booking.has_review && (
                          <Link
                            to={`/bookings/${booking.id}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#B45309] bg-amber-50 hover:bg-amber-100 rounded-md transition-colors"
                          >
                            <Star className="h-3 w-3" />
                            Review
                          </Link>
                        )}
                        {booking.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => setCancelTarget(booking)}
                            className="px-3 py-1.5 text-xs font-medium text-[#DC2626] bg-red-50 hover:bg-red-100 rounded-md transition-colors cursor-pointer"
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

      {/* Available Services Quick View */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-2">
            <Wrench className="h-5 w-5 text-[#15803D]" />
            <h2 className="font-display text-xl font-semibold text-[#1F2937]">
              Available Services
            </h2>
          </div>
          <Link
            to="/services"
            className="inline-flex items-center gap-1 text-sm font-medium text-[#15803D] hover:text-[#166534]"
          >
            Browse all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map((svc) => (
            <Link
              key={svc.id}
              to={`/technicians?service=${svc.id}`}
              className="rounded-lg border border-gray-200 p-4 hover:border-[#15803D] transition-colors flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-xs text-[#166534] font-medium">
                  {svc.service_categories?.name}
                </p>
                <p className="text-sm font-semibold text-[#1F2937] truncate">{svc.name}</p>
              </div>
              <span className="text-sm font-bold text-[#1F2937] tabular-nums shrink-0">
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
    </div>
  );
}
