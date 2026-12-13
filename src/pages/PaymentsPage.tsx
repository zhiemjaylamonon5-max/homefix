import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import type { BookingSummaryItem, Payment } from '../types/database';
import { formatCurrency, formatDateTime } from '../utils/format';
import { StatusBadge } from '../components/StatusBadge';
import { WorkspaceShell } from '../components/WorkspaceShell';

export function PaymentsPage() {
  const { user, profile } = useAuth();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [bookingsMap, setBookingsMap] = useState<Record<string, BookingSummaryItem>>({});
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    async function loadPayments() {
      if (!user?.id) return;
      setLoading(true);
      setError(null);

      const [payRes, bookRes] = await Promise.all([
        supabase.from('payments').select('*').order('created_at', { ascending: false }),
        supabase.from('booking_summary_view').select('*'),
      ]);

      if (!mounted) return;
      if (payRes.error) {
        setError(payRes.error.message);
      } else if (payRes.data) {
        setPayments(payRes.data as Payment[]);
      }
      if (bookRes.error && !payRes.error) {
        setError(bookRes.error.message);
      } else if (bookRes.data) {
        const map: Record<string, BookingSummaryItem> = {};
        for (const row of bookRes.data as BookingSummaryItem[]) {
          map[row.id] = row;
        }
        setBookingsMap(map);
      }
      setLoading(false);
    }

    loadPayments();
    return () => {
      mounted = false;
    };
  }, [user?.id]);

  const filtered = payments.filter(
    (p) => statusFilter === 'all' || p.payment_status === statusFilter
  );

  const totalPaid = payments
    .filter((p) => p.payment_status === 'paid')
    .reduce((sum, p) => sum + Number(p.amount), 0);

  return (
    <WorkspaceShell
      roleLabel="Billing & Invoices"
      title="Payment Information"
      subtitle={
        profile?.role === 'admin'
          ? 'All platform payment transactions protected by Row Level Security.'
          : 'Your booking payment history, transaction references, and invoice totals.'
      }
      actions={
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter payments by status"
          className="px-3.5 py-2 border border-slate-300 rounded-xl text-sm bg-white"
        >
          <option value="all">All Payment Statuses</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
      }
    >
      {/* Unified KPI Strip */}
      <div className="rounded-2xl border border-slate-200 bg-white grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 overflow-hidden">
        <div className="p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Total Paid Amount
          </span>
          <p className="mt-2 font-display text-3xl font-bold text-[#15803D] tabular-nums">
            {formatCurrency(totalPaid)}
          </p>
        </div>
        <div className="p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Total Payment Records
          </span>
          <p className="mt-2 font-display text-3xl font-bold text-[#111827] tabular-nums">
            {payments.length}
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-[#DC2626]">
          Failed to load payments: {error}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        {loading ? (
          <div className="p-6">
            <div className="h-40 bg-[#F8FAFC] rounded-xl animate-pulse" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center px-6">
            <CreditCard className="h-8 w-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-[#111827]">No payment records found</p>
            <p className="mt-1 text-xs text-[#4B5563]">
              Open any booking in your dashboard to complete or view its payment.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 pl-6 pr-4">Reference</th>
                  <th className="py-3 pr-4">Booking</th>
                  <th className="py-3 pr-4">Method</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4">Paid At</th>
                  <th className="py-3 pr-4 text-right">Amount</th>
                  <th className="py-3 pl-2 pr-6 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((pay) => {
                  const b = bookingsMap[pay.booking_id];
                  return (
                    <tr key={pay.id} className="hover:bg-[#F8FAFC]/80">
                      <td className="py-3.5 pl-6 pr-4 font-mono text-xs text-[#111827]">
                        {pay.transaction_reference || pay.id.slice(0, 8)}
                      </td>
                      <td className="py-3.5 pr-4 text-xs font-medium text-[#374151]">
                        {b ? `${b.customer_name} → ${b.technician_name}` : pay.booking_id.slice(0, 8)}
                      </td>
                      <td className="py-3.5 pr-4 uppercase text-xs font-semibold text-[#4B5563]">
                        {pay.payment_method}
                      </td>
                      <td className="py-3.5 pr-4">
                        <StatusBadge status={pay.payment_status} />
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-[#4B5563] tabular-nums">
                        {formatDateTime(pay.paid_at)}
                      </td>
                      <td className="py-3.5 pr-4 text-right font-mono text-xs font-semibold tabular-nums">
                        {formatCurrency(pay.amount)}
                      </td>
                      <td className="py-3.5 pl-2 pr-6 text-right">
                        <Link
                          to={`/bookings/${pay.booking_id}`}
                          className="px-3 py-1 text-xs font-semibold text-[#15803D] bg-[#F0FDF4] hover:bg-emerald-100 rounded-md"
                        >
                          View Booking
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </WorkspaceShell>
  );
}
