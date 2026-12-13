import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Trash2,
  Edit3,
  Search,
  Layers,
  Users,
  ClipboardList,
  CreditCard,
  Activity,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useToast } from '../context/ToastContext';
import type {
  AdminDashboardSummary,
  BookingSummaryItem,
  Payment,
  Profile,
  PublicReviewItem,
  Service,
  ServiceCategory,
  Technician,
  UserRole,
  VerificationStatus,
} from '../types/database';
import { formatCurrency, formatDate, formatDateTime } from '../utils/format';
import { StatusBadge } from '../components/StatusBadge';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { WorkspaceShell } from '../components/WorkspaceShell';

interface PaymentWithBooking extends Payment {
  bookings?: {
    service_address: string;
    customer_id: string;
  };
}

export function AdminDashboard() {
  const { showToast } = useToast();

  const [tab, setTab] = useState<'catalog' | 'users' | 'bookings' | 'payments' | 'activity'>(
    'catalog'
  );
  const [summary, setSummary] = useState<AdminDashboardSummary | null>(null);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [bookings, setBookings] = useState<BookingSummaryItem[]>([]);
  const [payments, setPayments] = useState<PaymentWithBooking[]>([]);
  const [reviews, setReviews] = useState<PublicReviewItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Search filters
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [bookingSearch, setBookingSearch] = useState('');

  // Category Form
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catIcon, setCatIcon] = useState('Wrench');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);

  // Service Form
  const [svcCatId, setSvcCatId] = useState('');
  const [svcName, setSvcName] = useState('');
  const [svcDesc, setSvcDesc] = useState('');
  const [svcPrice, setSvcPrice] = useState('');
  const [svcDuration, setSvcDuration] = useState('60');
  const [editingSvcId, setEditingSvcId] = useState<string | null>(null);

  // Delete confirmation
  const [confirmDelete, setConfirmDelete] = useState<{
    type: 'category' | 'service' | 'review';
    id: string;
    label: string;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    const [sumRes, catRes, svcRes, profRes, techRes, bookRes, payRes, revRes] = await Promise.all([
      supabase.from('admin_dashboard_summary').select('*').maybeSingle(),
      supabase.from('service_categories').select('*').order('name'),
      supabase.from('services').select('*, service_categories(*)').order('name'),
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('technicians').select('*'),
      supabase.from('booking_summary_view').select('*').order('created_at', { ascending: false }),
      supabase.from('payments').select('*').order('created_at', { ascending: false }),
      supabase.from('public_reviews_view').select('*').order('created_at', { ascending: false }),
    ]);

    const firstErr =
      sumRes.error ||
      catRes.error ||
      svcRes.error ||
      profRes.error ||
      techRes.error ||
      bookRes.error ||
      payRes.error ||
      revRes.error;
    if (firstErr) {
      showToast(`Error loading admin data: ${firstErr.message}`, 'error');
    }

    if (sumRes.data) setSummary(sumRes.data as AdminDashboardSummary);
    if (catRes.data) setCategories(catRes.data as ServiceCategory[]);
    if (svcRes.data) setServices(svcRes.data as Service[]);
    if (profRes.data) setProfiles(profRes.data as Profile[]);
    if (techRes.data) setTechnicians(techRes.data as Technician[]);
    if (bookRes.data) setBookings(bookRes.data as BookingSummaryItem[]);
    if (payRes.data) setPayments(payRes.data as PaymentWithBooking[]);
    if (revRes.data) setReviews(revRes.data as PublicReviewItem[]);
    setLoading(false);
  }, [showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSaveCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (catName.trim().length < 2) {
      showToast('Category name must be at least 2 characters.', 'error');
      return;
    }
    setBusy(true);
    if (editingCatId) {
      const { error } = await supabase
        .from('service_categories')
        .update({ name: catName.trim(), description: catDesc.trim(), icon_name: catIcon })
        .eq('id', editingCatId);
      setBusy(false);
      if (error) return showToast(error.message, 'error');
      showToast('Category updated.', 'success');
    } else {
      const { error } = await supabase.from('service_categories').insert({
        name: catName.trim(),
        description: catDesc.trim(),
        icon_name: catIcon,
      });
      setBusy(false);
      if (error) return showToast(error.message, 'error');
      showToast('Category created.', 'success');
    }
    setCatName('');
    setCatDesc('');
    setCatIcon('Wrench');
    setEditingCatId(null);
    loadAll();
  };

  const handleSaveService = async (e: FormEvent) => {
    e.preventDefault();
    if (!svcCatId || svcName.trim().length < 2 || Number(svcPrice) < 0) {
      showToast('Please complete all required service fields.', 'error');
      return;
    }
    setBusy(true);
    const payload = {
      category_id: svcCatId,
      name: svcName.trim(),
      description: svcDesc.trim(),
      base_price: Number(svcPrice),
      estimated_duration_mins: Number(svcDuration) || 60,
    };

    if (editingSvcId) {
      const { error } = await supabase.from('services').update(payload).eq('id', editingSvcId);
      setBusy(false);
      if (error) return showToast(error.message, 'error');
      showToast('Service updated.', 'success');
    } else {
      const { error } = await supabase.from('services').insert(payload);
      setBusy(false);
      if (error) return showToast(error.message, 'error');
      showToast('Service created.', 'success');
    }
    setSvcCatId('');
    setSvcName('');
    setSvcDesc('');
    setSvcPrice('');
    setSvcDuration('60');
    setEditingSvcId(null);
    loadAll();
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setBusy(true);
    const table =
      confirmDelete.type === 'category'
        ? 'service_categories'
        : confirmDelete.type === 'service'
        ? 'services'
        : 'reviews';

    const { error } = await supabase.from(table).delete().eq('id', confirmDelete.id);
    setBusy(false);
    setConfirmDelete(null);

    if (error) {
      showToast(error.message, 'error');
      return;
    }
    showToast('Record deleted.', 'info');
    loadAll();
  };

  const handleToggleUserActive = async (prof: Profile) => {
    const { error } = await supabase
      .from('profiles')
      .update({ is_active: !prof.is_active })
      .eq('id', prof.id);
    if (error) return showToast(error.message, 'error');
    showToast(`Account ${!prof.is_active ? 'activated' : 'deactivated'}.`, 'success');
    loadAll();
  };

  const handleRoleChange = async (prof: Profile, nextRole: UserRole) => {
    const { error } = await supabase
      .from('profiles')
      .update({ role: nextRole })
      .eq('id', prof.id);
    if (error) return showToast(error.message, 'error');
    if (nextRole === 'technician') {
      await supabase
        .from('technicians')
        .upsert({ id: prof.id, bio: 'HomeFix repair specialist.', verification_status: 'verified' });
    }
    showToast(`Updated ${prof.full_name}'s role to ${nextRole}.`, 'success');
    loadAll();
  };

  const handleTechVerification = async (techId: string, status: VerificationStatus) => {
    const { error } = await supabase
      .from('technicians')
      .update({ verification_status: status })
      .eq('id', techId);
    if (error) return showToast(error.message, 'error');
    showToast(`Technician status set to ${status}.`, 'success');
    loadAll();
  };

  const handlePaymentStatus = async (paymentId: string, status: Payment['payment_status']) => {
    const { error } = await supabase
      .from('payments')
      .update({ payment_status: status })
      .eq('id', paymentId);
    if (error) return showToast(error.message, 'error');
    showToast(`Payment marked ${status}.`, 'success');
    loadAll();
  };

  const filteredProfiles = profiles.filter((p) => {
    const matchesRole = userRoleFilter === 'all' || p.role === userRoleFilter;
    const term = userSearch.trim().toLowerCase();
    const matchesSearch =
      !term || p.full_name.toLowerCase().includes(term) || p.email.toLowerCase().includes(term);
    return matchesRole && matchesSearch;
  });

  const filteredBookings = bookings.filter((b) => {
    const term = bookingSearch.trim().toLowerCase();
    return (
      !term ||
      b.customer_name.toLowerCase().includes(term) ||
      b.technician_name.toLowerCase().includes(term) ||
      b.status.toLowerCase().includes(term)
    );
  });

  return (
    <WorkspaceShell
      roleLabel="Administrator Console"
      title="Administrator Dashboard"
      subtitle="Platform-wide catalog management, user & technician verification, bookings, and payment monitoring."
      sectionItems={[
        {
          key: 'catalog',
          label: 'Categories & Services',
          icon: Layers,
          active: tab === 'catalog',
          onClick: () => setTab('catalog'),
        },
        {
          key: 'users',
          label: `Users (${profiles.length})`,
          icon: Users,
          active: tab === 'users',
          onClick: () => setTab('users'),
        },
        {
          key: 'bookings',
          label: `Bookings (${bookings.length})`,
          icon: ClipboardList,
          active: tab === 'bookings',
          onClick: () => setTab('bookings'),
        },
        {
          key: 'payments',
          label: `Payments (${payments.length})`,
          icon: CreditCard,
          active: tab === 'payments',
          onClick: () => setTab('payments'),
        },
        {
          key: 'activity',
          label: `Reviews (${reviews.length})`,
          icon: Activity,
          active: tab === 'activity',
          onClick: () => setTab('activity'),
        },
      ]}
    >
      {/* Unified KPI Metric Strip + Compact Operational Breakdown */}
      <div className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] overflow-hidden">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--hf-border)]">
          {[
            {
              label: 'Paid Revenue',
              value: formatCurrency(summary?.total_paid_revenue ?? 0),
              tone: 'text-[var(--hf-accent-text)]',
            },
            {
              label: 'Total Bookings',
              value: summary?.total_bookings ?? bookings.length,
              tone: 'text-[var(--hf-text)]',
            },
            {
              label: 'Total Users',
              value: summary?.total_users ?? profiles.length,
              tone: 'text-[var(--hf-text)]',
            },
            {
              label: 'Active Services',
              value: summary?.total_active_services ?? services.length,
              tone: 'text-[var(--hf-accent-text)]',
            },
          ].map((kpi) => (
            <div key={kpi.label} className="p-5">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--hf-text-muted)]">
                {kpi.label}
              </span>
              <p className={`mt-2 font-display text-2xl sm:text-3xl font-bold tabular-nums ${kpi.tone}`}>
                {loading ? '—' : kpi.value}
              </p>
            </div>
          ))}
        </div>
        <div className="bg-[var(--hf-bg-subtle)] border-t border-[var(--hf-border)] px-5 py-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[var(--hf-text-secondary)] tabular-nums">
          <span>
            Customers:{' '}
            <strong className="text-[var(--hf-text)]">
              {loading ? '—' : summary?.total_customers ?? 0}
            </strong>
          </span>
          <span>
            Technicians:{' '}
            <strong className="text-[var(--hf-text)]">
              {loading ? '—' : summary?.total_technicians ?? 0}
            </strong>
          </span>
          <span>
            Pending Bookings:{' '}
            <strong className="text-[#B45309] dark:text-amber-300">
              {loading ? '—' : summary?.pending_bookings ?? 0}
            </strong>
          </span>
          <span>
            Active Jobs:{' '}
            <strong className="text-[var(--hf-accent-text)]">
              {loading
                ? '—'
                : (summary?.accepted_bookings ?? 0) + (summary?.in_progress_bookings ?? 0)}
            </strong>
          </span>
          <span>
            Completed:{' '}
            <strong className="text-[var(--hf-text)]">
              {loading ? '—' : summary?.completed_bookings ?? 0}
            </strong>
          </span>
          <span>
            Pending Payments:{' '}
            <strong className="text-[var(--hf-text)]">
              {loading ? '—' : summary?.pending_payments_count ?? 0}
            </strong>
          </span>
        </div>
      </div>

      {/* Tab 1: Categories & Services CRUD */}
      {tab === 'catalog' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] p-6">
              <h2 className="font-display text-lg font-bold text-[var(--hf-text)] flex items-center gap-2">
                <Plus className="h-5 w-5 text-[var(--hf-accent-text)]" />
                {editingCatId ? 'Edit Service Category' : 'Add Service Category'}
              </h2>
              <form onSubmit={handleSaveCategory} className="mt-4 space-y-3">
                <input
                  type="text"
                  required
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="Category name (e.g., Appliance Repair)"
                  className="w-full px-3.5 py-2.5 bg-[var(--hf-card)] border border-[var(--hf-input-border)] text-[var(--hf-text)] placeholder-[var(--hf-text-muted)] rounded-xl text-sm"
                />
                <input
                  type="text"
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  placeholder="Short description"
                  className="w-full px-3.5 py-2.5 bg-[var(--hf-card)] border border-[var(--hf-input-border)] text-[var(--hf-text)] placeholder-[var(--hf-text-muted)] rounded-xl text-sm"
                />
                <select
                  value={catIcon}
                  onChange={(e) => setCatIcon(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[var(--hf-input-border)] rounded-xl text-sm bg-[var(--hf-card)] text-[var(--hf-text)]"
                >
                  <option value="Wrench">Icon: Wrench</option>
                  <option value="Droplets">Icon: Plumbing (Droplets)</option>
                  <option value="Zap">Icon: Electrical (Zap)</option>
                  <option value="Hammer">Icon: Carpentry (Hammer)</option>
                  <option value="Wind">Icon: AC (Wind)</option>
                  <option value="Paintbrush">Icon: Painting (Paintbrush)</option>
                  <option value="Sparkles">Icon: Cleaning (Sparkles)</option>
                </select>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={busy}
                    className="flex-1 px-4 py-2.5 text-sm font-semibold text-[var(--hf-accent-ink)] bg-[var(--hf-accent)] hover:bg-[var(--hf-accent-hover)] rounded-xl cursor-pointer"
                  >
                    {editingCatId ? 'Save Category' : 'Create Category'}
                  </button>
                  {editingCatId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCatId(null);
                        setCatName('');
                        setCatDesc('');
                      }}
                      className="px-3.5 py-2.5 text-sm text-[var(--hf-text-secondary)] bg-[var(--hf-surface-muted)] rounded-xl cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] overflow-hidden">
              <div className="px-6 py-4 border-b border-[var(--hf-border-subtle)]">
                <h2 className="font-display text-lg font-bold text-[var(--hf-text)]">
                  Service Categories ({categories.length})
                </h2>
              </div>
              <div className="divide-y divide-[var(--hf-border-subtle)]">
                {categories.map((cat) => (
                  <div key={cat.id} className="px-6 py-3.5 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-sm text-[var(--hf-text)]">{cat.name}</p>
                      <p className="text-xs text-[var(--hf-text-secondary)]">{cat.description}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCatId(cat.id);
                          setCatName(cat.name);
                          setCatDesc(cat.description);
                          setCatIcon(cat.icon_name);
                        }}
                        className="p-1.5 text-[var(--hf-accent-text)] bg-[var(--hf-accent-soft)] hover:opacity-85 rounded-lg cursor-pointer"
                        aria-label="Edit category"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDelete({ type: 'category', id: cat.id, label: cat.name })
                        }
                        className="p-1.5 text-[#DC2626] dark:text-red-300 bg-red-50 dark:bg-red-950/50 hover:opacity-85 rounded-lg cursor-pointer"
                        aria-label="Delete category"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] p-6">
              <h2 className="font-display text-lg font-bold text-[var(--hf-text)] flex items-center gap-2">
                <Plus className="h-5 w-5 text-[var(--hf-accent-text)]" />
                {editingSvcId ? 'Edit Service' : 'Add Service'}
              </h2>
              <form onSubmit={handleSaveService} className="mt-4 space-y-3">
                <select
                  required
                  value={svcCatId}
                  onChange={(e) => setSvcCatId(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[var(--hf-input-border)] rounded-xl text-sm bg-[var(--hf-card)] text-[var(--hf-text)]"
                >
                  <option value="">Select category...</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={svcName}
                  onChange={(e) => setSvcName(e.target.value)}
                  placeholder="Service title"
                  className="w-full px-3.5 py-2.5 bg-[var(--hf-card)] border border-[var(--hf-input-border)] text-[var(--hf-text)] placeholder-[var(--hf-text-muted)] rounded-xl text-sm"
                />
                <textarea
                  rows={2}
                  value={svcDesc}
                  onChange={(e) => setSvcDesc(e.target.value)}
                  placeholder="Service description"
                  className="w-full px-3.5 py-2.5 bg-[var(--hf-card)] border border-[var(--hf-input-border)] text-[var(--hf-text)] placeholder-[var(--hf-text-muted)] rounded-xl text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={svcPrice}
                    onChange={(e) => setSvcPrice(e.target.value)}
                    placeholder="Base price ($)"
                    className="w-full px-3.5 py-2.5 bg-[var(--hf-card)] border border-[var(--hf-input-border)] text-[var(--hf-text)] placeholder-[var(--hf-text-muted)] rounded-xl text-sm tabular-nums"
                  />
                  <input
                    type="number"
                    min="15"
                    required
                    value={svcDuration}
                    onChange={(e) => setSvcDuration(e.target.value)}
                    placeholder="Duration (mins)"
                    className="w-full px-3.5 py-2.5 bg-[var(--hf-card)] border border-[var(--hf-input-border)] text-[var(--hf-text)] placeholder-[var(--hf-text-muted)] rounded-xl text-sm tabular-nums"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={busy}
                    className="flex-1 px-4 py-2.5 text-sm font-semibold text-[var(--hf-accent-ink)] bg-[var(--hf-accent)] hover:bg-[var(--hf-accent-hover)] rounded-xl cursor-pointer"
                  >
                    {editingSvcId ? 'Save Service' : 'Create Service'}
                  </button>
                  {editingSvcId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSvcId(null);
                        setSvcCatId('');
                        setSvcName('');
                        setSvcDesc('');
                        setSvcPrice('');
                      }}
                      className="px-3.5 py-2.5 text-sm text-[var(--hf-text-secondary)] bg-[var(--hf-surface-muted)] rounded-xl cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] overflow-hidden">
              <div className="px-6 py-4 border-b border-[var(--hf-border-subtle)]">
                <h2 className="font-display text-lg font-bold text-[var(--hf-text)]">
                  Catalog Services ({services.length})
                </h2>
              </div>
              <div className="max-h-[420px] overflow-y-auto divide-y divide-[var(--hf-border-subtle)]">
                {services.map((svc) => (
                  <div key={svc.id} className="px-6 py-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--hf-accent-text)]">
                        {svc.service_categories?.name}
                      </p>
                      <p className="font-semibold text-sm text-[var(--hf-text)] truncate">
                        {svc.name}
                      </p>
                      <p className="text-xs text-[var(--hf-text-secondary)] tabular-nums">
                        <span className="font-mono font-medium">
                          {formatCurrency(svc.base_price)}
                        </span>{' '}
                        · {svc.estimated_duration_mins} mins
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSvcId(svc.id);
                          setSvcCatId(svc.category_id);
                          setSvcName(svc.name);
                          setSvcDesc(svc.description);
                          setSvcPrice(String(svc.base_price));
                          setSvcDuration(String(svc.estimated_duration_mins));
                        }}
                        className="p-1.5 text-[var(--hf-accent-text)] bg-[var(--hf-accent-soft)] hover:opacity-85 rounded-lg cursor-pointer"
                        aria-label="Edit service"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDelete({ type: 'service', id: svc.id, label: svc.name })
                        }
                        className="p-1.5 text-[#DC2626] dark:text-red-300 bg-red-50 dark:bg-red-950/50 hover:opacity-85 rounded-lg cursor-pointer"
                        aria-label="Delete service"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Users & Technicians */}
      {tab === 'users' && (
        <div className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] overflow-hidden">
          <div className="p-6 border-b border-[var(--hf-border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-[var(--hf-text)]">
              User &amp; Technician Accounts
            </h2>
            <div className="flex gap-2.5">
              <div className="relative">
                <Search className="h-4 w-4 text-[var(--hf-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search name or email..."
                  className="pl-9 pr-3 py-2 bg-[var(--hf-bg-subtle)] border border-[var(--hf-input-border)] text-[var(--hf-text)] placeholder-[var(--hf-text-muted)] rounded-lg text-sm"
                />
              </div>
              <select
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                className="px-3 py-2 bg-[var(--hf-bg-subtle)] border border-[var(--hf-input-border)] text-[var(--hf-text)] rounded-lg text-sm"
              >
                <option value="all">All Roles</option>
                <option value="customer">Customer</option>
                <option value="technician">Technician</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[var(--hf-bg-subtle)] border-b border-[var(--hf-border)] text-[11px] font-bold uppercase tracking-wider text-[var(--hf-text-muted)]">
                  <th className="py-3 pl-6 pr-4">Name</th>
                  <th className="py-3 pr-4">Email</th>
                  <th className="py-3 pr-4">Role</th>
                  <th className="py-3 pr-4">Verification</th>
                  <th className="py-3 pl-2 pr-6 text-right">Account Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--hf-border-subtle)]">
                {filteredProfiles.map((prof) => {
                  const techRecord = technicians.find((t) => t.id === prof.id);
                  return (
                    <tr key={prof.id} className="hover:bg-[var(--hf-bg-subtle)]/70">
                      <td className="py-3 pl-6 pr-4 font-semibold text-[var(--hf-text)]">
                        {prof.full_name}
                      </td>
                      <td className="py-3 pr-4 text-xs text-[var(--hf-text-secondary)]">
                        {prof.email}
                      </td>
                      <td className="py-3 pr-4">
                        <select
                          value={prof.role}
                          onChange={(e) => handleRoleChange(prof, e.target.value as UserRole)}
                          className="px-2 py-1 border border-[var(--hf-input-border)] rounded-md text-xs bg-[var(--hf-card)] text-[var(--hf-text)]"
                        >
                          <option value="customer">customer</option>
                          <option value="technician">technician</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td className="py-3 pr-4">
                        {techRecord ? (
                          <select
                            value={techRecord.verification_status}
                            onChange={(e) =>
                              handleTechVerification(
                                techRecord.id,
                                e.target.value as VerificationStatus
                              )
                            }
                            className="px-2 py-1 border border-[var(--hf-input-border)] rounded-md text-xs bg-[var(--hf-card)] text-[var(--hf-text)]"
                          >
                            <option value="verified">verified</option>
                            <option value="pending">pending</option>
                            <option value="suspended">suspended</option>
                          </select>
                        ) : (
                          <span className="text-xs text-[var(--hf-text-muted)]">—</span>
                        )}
                      </td>
                      <td className="py-3 pl-2 pr-6 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleUserActive(prof)}
                          className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                            prof.is_active
                              ? 'bg-[#DCFCE7] text-[#15803D] dark:bg-emerald-900/50 dark:text-emerald-300'
                              : 'bg-red-50 text-[#DC2626] dark:bg-red-950/50 dark:text-red-300'
                          }`}
                        >
                          {prof.is_active ? 'Active' : 'Disabled'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Bookings */}
      {tab === 'bookings' && (
        <div className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] overflow-hidden">
          <div className="p-6 border-b border-[var(--hf-border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-[var(--hf-text)]">All Bookings</h2>
            <input
              type="text"
              value={bookingSearch}
              onChange={(e) => setBookingSearch(e.target.value)}
              placeholder="Search customer, technician, status..."
              className="px-3.5 py-2 bg-[var(--hf-bg-subtle)] border border-[var(--hf-input-border)] text-[var(--hf-text)] placeholder-[var(--hf-text-muted)] rounded-lg text-sm"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[var(--hf-bg-subtle)] border-b border-[var(--hf-border)] text-[11px] font-bold uppercase tracking-wider text-[var(--hf-text-muted)]">
                  <th className="py-3 pl-6 pr-4">Customer</th>
                  <th className="py-3 pr-4">Technician</th>
                  <th className="py-3 pr-4">Scheduled</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4 text-right">Amount</th>
                  <th className="py-3 pl-2 pr-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--hf-border-subtle)]">
                {filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-[var(--hf-bg-subtle)]/70">
                    <td className="py-3 pl-6 pr-4 font-semibold text-[var(--hf-text)]">
                      {b.customer_name}
                    </td>
                    <td className="py-3 pr-4 text-[var(--hf-text-secondary)]">
                      {b.technician_name}
                    </td>
                    <td className="py-3 pr-4 text-xs text-[var(--hf-text-secondary)] tabular-nums">
                      {formatDateTime(b.scheduled_at)}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusBadge status={b.status} />
                    </td>
                    <td className="py-3 pr-4 text-right font-mono text-xs font-semibold text-[var(--hf-text)] tabular-nums">
                      {formatCurrency(b.total_amount)}
                    </td>
                    <td className="py-3 pl-2 pr-6 text-right">
                      <Link
                        to={`/bookings/${b.id}`}
                        className="px-3 py-1 text-xs font-semibold text-[var(--hf-accent-text)] bg-[var(--hf-accent-soft)] hover:opacity-85 rounded-md"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Payments */}
      {tab === 'payments' && (
        <div className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] overflow-hidden">
          <div className="px-6 py-5 border-b border-[var(--hf-border-subtle)]">
            <h2 className="font-display text-lg font-bold text-[var(--hf-text)]">Payment Records</h2>
          </div>
          {payments.length === 0 ? (
            <p className="p-6 text-sm text-[var(--hf-text-secondary)]">
              No payment records created yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[var(--hf-bg-subtle)] border-b border-[var(--hf-border)] text-[11px] font-bold uppercase tracking-wider text-[var(--hf-text-muted)]">
                    <th className="py-3 pl-6 pr-4">Reference</th>
                    <th className="py-3 pr-4">Method</th>
                    <th className="py-3 pr-4">Amount</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 pr-4">Paid Date</th>
                    <th className="py-3 pl-2 pr-6 text-right">Update Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--hf-border-subtle)]">
                  {payments.map((pay) => (
                    <tr key={pay.id} className="hover:bg-[var(--hf-bg-subtle)]/70">
                      <td className="py-3 pl-6 pr-4 font-mono text-xs text-[var(--hf-text)]">
                        {pay.transaction_reference || pay.id.slice(0, 8)}
                      </td>
                      <td className="py-3 pr-4 uppercase text-xs font-semibold text-[var(--hf-text-secondary)]">
                        {pay.payment_method}
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs font-semibold text-[var(--hf-text)] tabular-nums">
                        {formatCurrency(pay.amount)}
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge status={pay.payment_status} />
                      </td>
                      <td className="py-3 pr-4 text-xs text-[var(--hf-text-secondary)] tabular-nums">
                        {formatDate(pay.paid_at)}
                      </td>
                      <td className="py-3 pl-2 pr-6 text-right">
                        <select
                          value={pay.payment_status}
                          onChange={(e) =>
                            handlePaymentStatus(
                              pay.id,
                              e.target.value as Payment['payment_status']
                            )
                          }
                          className="px-2 py-1 border border-[var(--hf-input-border)] rounded-md text-xs bg-[var(--hf-card)] text-[var(--hf-text)]"
                        >
                          <option value="pending">pending</option>
                          <option value="paid">paid</option>
                          <option value="failed">failed</option>
                          <option value="refunded">refunded</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 5: Activity & Reviews */}
      {tab === 'activity' && (
        <div className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] overflow-hidden">
          <div className="px-6 py-5 border-b border-[var(--hf-border-subtle)]">
            <h2 className="font-display text-lg font-bold text-[var(--hf-text)]">
              Platform Reviews &amp; Recent Activity
            </h2>
          </div>
          {reviews.length === 0 ? (
            <p className="p-6 text-sm text-[var(--hf-text-secondary)]">
              No customer reviews recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-[var(--hf-border-subtle)]">
              {reviews.map((rev) => (
                <div key={rev.id} className="px-6 py-4 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-[var(--hf-text)]">
                      {rev.customer_name} reviewed {rev.technician_name} ({rev.rating}/5)
                    </p>
                    <p className="text-sm text-[var(--hf-text-secondary)] mt-1">{rev.comment}</p>
                    <p className="text-xs text-[var(--hf-text-muted)] mt-1">
                      {formatDateTime(rev.created_at)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmDelete({
                        type: 'review',
                        id: rev.id,
                        label: `review by ${rev.customer_name}`,
                      })
                    }
                    className="p-1.5 text-[#DC2626] dark:text-red-300 bg-red-50 dark:bg-red-950/50 hover:opacity-85 rounded-lg cursor-pointer shrink-0"
                    aria-label="Delete review"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Confirm Deletion"
        message={`Are you sure you want to delete "${confirmDelete?.label}"? This action cannot be undone.`}
        confirmLabel="Delete"
        loading={busy}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </WorkspaceShell>
  );
}
