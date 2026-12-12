import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Trash2,
  Edit3,
  Star,
  CheckCircle2,
  Clock,
  Search,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type {
  BookingSummaryItem,
  PublicReviewItem,
  Service,
  TechnicianService,
} from '../types/database';
import { formatCurrency, formatDate, formatDateTime } from '../utils/format';
import { StatusBadge } from '../components/StatusBadge';
import { ConfirmDialog } from '../components/ConfirmDialog';

export function TechnicianDashboard() {
  const { user, profile, technician, refreshProfile } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'bookings' | 'services' | 'reviews'>('bookings');
  const [bookings, setBookings] = useState<BookingSummaryItem[]>([]);
  const [offeredServices, setOfferedServices] = useState<TechnicianService[]>([]);
  const [catalogServices, setCatalogServices] = useState<Service[]>([]);
  const [reviews, setReviews] = useState<PublicReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [keyword, setKeyword] = useState('');

  // Add/Edit Offered Service Form
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [customPrice, setCustomPrice] = useState('');
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [savingService, setSavingService] = useState(false);

  // Confirm Dialogs
  const [deleteServiceTarget, setDeleteServiceTarget] = useState<TechnicianService | null>(null);
  const [statusConfirmTarget, setStatusConfirmTarget] = useState<{
    booking: BookingSummaryItem;
    nextStatus: 'accepted' | 'rejected' | 'in_progress' | 'completed';
  } | null>(null);
  const [processingAction, setProcessingAction] = useState(false);

  const loadData = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);

    const [bookingRes, offeredRes, catalogRes, reviewRes] = await Promise.all([
      supabase
        .from('booking_summary_view')
        .select('*')
        .eq('technician_id', user.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('technician_services')
        .select('*, services(*, service_categories(*))')
        .eq('technician_id', user.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('services')
        .select('*, service_categories(*)')
        .eq('is_active', true)
        .order('name'),
      supabase
        .from('public_reviews_view')
        .select('*')
        .eq('technician_id', user.id)
        .order('created_at', { ascending: false }),
    ]);

    const firstErr =
      bookingRes.error || offeredRes.error || catalogRes.error || reviewRes.error;
    if (firstErr) {
      showToast(`Error loading dashboard data: ${firstErr.message}`, 'error');
    }
    if (bookingRes.data) setBookings(bookingRes.data as BookingSummaryItem[]);
    if (offeredRes.data) setOfferedServices(offeredRes.data as TechnicianService[]);
    if (catalogRes.data) setCatalogServices(catalogRes.data as Service[]);
    if (reviewRes.data) setReviews(reviewRes.data as PublicReviewItem[]);
    setLoading(false);
  }, [user?.id, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleAvailability = async () => {
    if (!user?.id || !technician) return;
    const nextVal = !technician.is_available;
    const { error } = await supabase
      .from('technicians')
      .update({ is_available: nextVal })
      .eq('id', user.id);

    if (error) {
      showToast(error.message, 'error');
      return;
    }
    await refreshProfile();
    showToast(
      nextVal ? 'You are now marked Available for bookings.' : 'Availability paused.',
      'success'
    );
  };

  const handleSaveOfferedService = async (e: FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;

    const priceNum = Number(customPrice);
    if (!selectedServiceId || Number.isNaN(priceNum) || priceNum <= 0) {
      showToast('Select a service and enter a custom price greater than 0.', 'error');
      return;
    }

    setSavingService(true);
    if (editingServiceId) {
      const { error } = await supabase
        .from('technician_services')
        .update({ custom_price: priceNum })
        .eq('technician_id', user.id)
        .eq('service_id', editingServiceId);
      setSavingService(false);
      if (error) {
        showToast(error.message, 'error');
        return;
      }
      showToast('Custom service price updated.', 'success');
    } else {
      const { error } = await supabase.from('technician_services').insert({
        technician_id: user.id,
        service_id: selectedServiceId,
        custom_price: priceNum,
        is_available: true,
      });
      setSavingService(false);
      if (error) {
        showToast(error.message, 'error');
        return;
      }
      showToast('Service added to your offered list!', 'success');
    }

    setSelectedServiceId('');
    setCustomPrice('');
    setEditingServiceId(null);
    loadData();
  };

  const handleToggleOfferedAvailability = async (item: TechnicianService) => {
    if (!user?.id) return;
    const { error } = await supabase
      .from('technician_services')
      .update({ is_available: !item.is_available })
      .eq('technician_id', user.id)
      .eq('service_id', item.service_id);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    showToast('Service availability updated.', 'success');
    loadData();
  };

  const handleDeleteOfferedService = async () => {
    if (!user?.id || !deleteServiceTarget) return;
    setProcessingAction(true);
    const { error } = await supabase
      .from('technician_services')
      .delete()
      .eq('technician_id', user.id)
      .eq('service_id', deleteServiceTarget.service_id);
    setProcessingAction(false);
    setDeleteServiceTarget(null);

    if (error) {
      showToast(error.message, 'error');
      return;
    }
    showToast('Service removed from your profile.', 'info');
    loadData();
  };

  const handleUpdateBookingStatus = async () => {
    if (!statusConfirmTarget) return;
    setProcessingAction(true);
    const { booking, nextStatus } = statusConfirmTarget;
    const { error } = await supabase
      .from('bookings')
      .update({ status: nextStatus })
      .eq('id', booking.id);
    setProcessingAction(false);
    setStatusConfirmTarget(null);

    if (error) {
      showToast(error.message, 'error');
      return;
    }
    showToast(`Booking marked as ${nextStatus.replace('_', ' ')}.`, 'success');
    loadData();
  };

  const totalRequests = bookings.length;
  const pendingRequests = bookings.filter((b) => b.status === 'pending').length;
  const acceptedBookings = bookings.filter(
    (b) => b.status === 'accepted' || b.status === 'in_progress'
  ).length;
  const completedJobs = bookings.filter((b) => b.status === 'completed').length;

  const filteredBookings = bookings.filter((b) => {
    const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
    const term = keyword.trim().toLowerCase();
    const matchesKeyword =
      !term ||
      b.customer_name.toLowerCase().includes(term) ||
      b.problem_description.toLowerCase().includes(term) ||
      b.service_address.toLowerCase().includes(term);
    return matchesStatus && matchesKeyword;
  });

  const unaddedCatalogServices = catalogServices.filter(
    (svc) => !offeredServices.some((o) => o.service_id === svc.id)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#1F2937]">
            Technician Dashboard
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Welcome, <span className="font-semibold text-[#1F2937]">{profile?.full_name}</span> ·{' '}
            {technician?.service_area || 'General'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={toggleAvailability}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
              technician?.is_available
                ? 'bg-[#F0FDF4] text-[#15803D] border-green-300 hover:bg-green-100'
                : 'bg-[#F3F4F6] text-gray-700 border-gray-300 hover:bg-gray-200'
            }`}
          >
            {technician?.is_available ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                Status: Available
              </>
            ) : (
              <>
                <Clock className="h-4 w-4" />
                Status: Paused
              </>
            )}
          </button>
          <Link
            to="/profile"
            className="px-4 py-2 text-sm font-medium text-[#1F2937] bg-[#F3F4F6] hover:bg-gray-200 rounded-lg whitespace-nowrap"
          >
            Edit Technician Profile
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Booking Requests', value: totalRequests, tone: 'text-[#1F2937]' },
          { label: 'Pending Requests', value: pendingRequests, tone: 'text-[#F59E0B]' },
          { label: 'Accepted / In Progress', value: acceptedBookings, tone: 'text-[#15803D]' },
          { label: 'Completed Jobs', value: completedJobs, tone: 'text-[#166534]' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-gray-200 bg-white p-5">
            <span className="text-xs font-medium text-gray-500">{stat.label}</span>
            <p className={`mt-2 font-display text-3xl font-bold tabular-nums ${stat.tone}`}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Workspace Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-gray-200 pb-3">
        {[
          { key: 'bookings', label: `Booking Requests (${bookings.length})` },
          { key: 'services', label: `My Offered Services (${offeredServices.length})` },
          { key: 'reviews', label: `Customer Reviews (${reviews.length})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key as 'bookings' | 'services' | 'reviews')}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === tab.key
                ? 'bg-[#15803D] text-white'
                : 'bg-[#F3F4F6] text-[#1F2937] hover:bg-gray-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Bookings */}
      {activeTab === 'bookings' && (
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <h2 className="font-display text-xl font-semibold text-[#1F2937]">
              Incoming & Active Jobs
            </h2>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative">
                <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Search customer or address..."
                  className="pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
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
            <div className="h-40 bg-[#F3F4F6] rounded-lg animate-pulse" />
          ) : filteredBookings.length === 0 ? (
            <p className="text-sm text-gray-600 py-8 text-center">
              No booking requests match your filter.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 text-xs font-semibold text-gray-500">
                    <th className="py-3 pr-4">Customer</th>
                    <th className="py-3 pr-4">Schedule</th>
                    <th className="py-3 pr-4">Address & Issue</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 pr-4 text-right">Amount</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {filteredBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-[#F3F4F6]/60">
                      <td className="py-3.5 pr-4 font-medium text-[#1F2937] whitespace-nowrap">
                        {b.customer_name}
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-gray-600 tabular-nums whitespace-nowrap">
                        {formatDateTime(b.scheduled_at)}
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-gray-600 max-w-xs">
                        <p className="font-medium text-[#1F2937] truncate">{b.service_address}</p>
                        <p className="truncate">{b.problem_description}</p>
                      </td>
                      <td className="py-3.5 pr-4">
                        <StatusBadge status={b.status} />
                      </td>
                      <td className="py-3.5 pr-4 text-right font-semibold text-[#1F2937] tabular-nums whitespace-nowrap">
                        {formatCurrency(b.total_amount)}
                      </td>
                      <td className="py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            to={`/bookings/${b.id}`}
                            className="px-2.5 py-1.5 text-xs font-medium text-[#1F2937] bg-[#F3F4F6] hover:bg-gray-200 rounded-md"
                          >
                            View
                          </Link>
                          {b.status === 'pending' && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  setStatusConfirmTarget({ booking: b, nextStatus: 'accepted' })
                                }
                                className="px-2.5 py-1.5 text-xs font-medium text-white bg-[#15803D] hover:bg-[#166534] rounded-md cursor-pointer"
                              >
                                Accept
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setStatusConfirmTarget({ booking: b, nextStatus: 'rejected' })
                                }
                                className="px-2.5 py-1.5 text-xs font-medium text-[#DC2626] bg-red-50 hover:bg-red-100 rounded-md cursor-pointer"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          {b.status === 'accepted' && (
                            <button
                              type="button"
                              onClick={() =>
                                setStatusConfirmTarget({ booking: b, nextStatus: 'in_progress' })
                              }
                              className="px-2.5 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md cursor-pointer"
                            >
                              Start Job
                            </button>
                          )}
                          {(b.status === 'accepted' || b.status === 'in_progress') && (
                            <button
                              type="button"
                              onClick={() =>
                                setStatusConfirmTarget({ booking: b, nextStatus: 'completed' })
                              }
                              className="px-2.5 py-1.5 text-xs font-medium text-white bg-[#166534] hover:bg-[#15803D] rounded-md cursor-pointer"
                            >
                              Mark Completed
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
      )}

      {/* Tab 2: Offered Services CRUD */}
      {activeTab === 'services' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-xl border border-gray-200 bg-white p-6 h-fit">
            <h2 className="font-display text-lg font-semibold text-[#1F2937] flex items-center gap-2">
              <Plus className="h-5 w-5 text-[#15803D]" />
              {editingServiceId ? 'Update Custom Service Price' : 'Add Offered Service'}
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Only services you add here can be booked by customers on your profile.
            </p>

            <form onSubmit={handleSaveOfferedService} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#1F2937] mb-1">
                  Catalog Service *
                </label>
                <select
                  value={selectedServiceId}
                  disabled={Boolean(editingServiceId)}
                  onChange={(e) => {
                    const id = e.target.value;
                    setSelectedServiceId(id);
                    const found = catalogServices.find((s) => s.id === id);
                    if (found && !customPrice) setCustomPrice(String(found.base_price));
                  }}
                  required
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm bg-white disabled:bg-[#F3F4F6]"
                >
                  <option value="">Select a service...</option>
                  {(editingServiceId ? catalogServices : unaddedCatalogServices).map((svc) => (
                    <option key={svc.id} value={svc.id}>
                      {svc.service_categories?.name} — {svc.name} (Base: {formatCurrency(svc.base_price)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1F2937] mb-1">
                  Your Custom Price (USD) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  required
                  value={customPrice}
                  onChange={(e) => setCustomPrice(e.target.value)}
                  placeholder="65.00"
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm tabular-nums"
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={savingService}
                  className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                >
                  {savingService
                    ? 'Saving...'
                    : editingServiceId
                    ? 'Save Price'
                    : 'Add Service'}
                </button>
                {editingServiceId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingServiceId(null);
                      setSelectedServiceId('');
                      setCustomPrice('');
                    }}
                    className="px-4 py-2.5 text-sm font-medium text-[#1F2937] bg-[#F3F4F6] rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="lg:col-span-7 rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="font-display text-lg font-semibold text-[#1F2937] mb-4">
              Your Listed Services
            </h2>
            {offeredServices.length === 0 ? (
              <p className="text-sm text-gray-600 py-6">
                You haven&apos;t added any offered services yet. Add one using the form to start
                receiving bookings.
              </p>
            ) : (
              <div className="divide-y divide-gray-100">
                {offeredServices.map((item) => (
                  <div
                    key={item.service_id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-xs font-medium text-[#166534]">
                        {item.services?.service_categories?.name}
                      </p>
                      <p className="font-semibold text-sm text-[#1F2937]">{item.services?.name}</p>
                      <p className="text-xs text-gray-500 tabular-nums mt-0.5">
                        Custom Rate: <span className="font-semibold text-[#1F2937]">{formatCurrency(item.custom_price)}</span>
                        {' · '}
                        {item.is_available ? 'Active' : 'Hidden'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleOfferedAvailability(item)}
                        className="px-3 py-1.5 text-xs font-medium bg-[#F3F4F6] hover:bg-gray-200 text-[#1F2937] rounded-md cursor-pointer"
                      >
                        {item.is_available ? 'Pause' : 'Enable'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingServiceId(item.service_id);
                          setSelectedServiceId(item.service_id);
                          setCustomPrice(String(item.custom_price));
                        }}
                        className="p-1.5 text-[#15803D] bg-[#F0FDF4] hover:bg-green-100 rounded-md cursor-pointer"
                        aria-label="Edit price"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteServiceTarget(item)}
                        className="p-1.5 text-[#DC2626] bg-red-50 hover:bg-red-100 rounded-md cursor-pointer"
                        aria-label="Remove service"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Customer Reviews */}
      {activeTab === 'reviews' && (
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="font-display text-xl font-semibold text-[#1F2937] mb-4">
            Customer Reviews
          </h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-gray-600 py-6">
              No reviews received yet. Completed jobs allow customers to rate your service.
            </p>
          ) : (
            <div className="divide-y divide-gray-100">
              {reviews.map((rev) => (
                <div key={rev.id} className="py-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-[#1F2937]">{rev.customer_name}</span>
                    <span className="text-xs text-gray-500">{formatDate(rev.created_at)}</span>
                  </div>
                  <div className="flex items-center gap-1 mt-1">
                    {[...Array(5)].map((_, idx) => (
                      <Star
                        key={idx}
                        className={`h-4 w-4 ${
                          idx < rev.rating ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-gray-300'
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
      )}

      <ConfirmDialog
        open={Boolean(deleteServiceTarget)}
        title="Remove Offered Service"
        message={`Remove "${deleteServiceTarget?.services?.name}" from your technician profile?`}
        confirmLabel="Remove Service"
        loading={processingAction}
        onConfirm={handleDeleteOfferedService}
        onCancel={() => setDeleteServiceTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(statusConfirmTarget)}
        title="Update Booking Status"
        message={`Change booking for ${statusConfirmTarget?.booking.customer_name} to "${statusConfirmTarget?.nextStatus.replace('_', ' ')}"?`}
        confirmLabel="Confirm Update"
        danger={statusConfirmTarget?.nextStatus === 'rejected'}
        loading={processingAction}
        onConfirm={handleUpdateBookingStatus}
        onCancel={() => setStatusConfirmTarget(null)}
      />
    </div>
  );
}
