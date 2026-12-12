import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import type { BookingSummaryItem, Payment } from '../types/database';
import { formatCurrency, formatDateTime } from '../utils/format';
import { StatusBadge } from '../components/StatusBadge';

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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#1F2937]">Payment Information</h1>
          <p className="mt-1 text-sm text-gray-600">
            {profile?.role === 'admin'
              ? 'All platform payment transactions protected by Row Level Security.'
              : 'Your booking payment history, transaction references, and invoice totals.'}
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter payments by status"
          className="px-3.5 py-2 border border-gray-300 rounded-lg text-sm bg-white"
        >
          <option value="all">All Payment Statuses</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <span className="text-xs font-medium text-gray-500">Total Paid Amount</span>
          <p className="mt-1.5 font-display text-3xl font-bold text-[#15803D] tabular-nums">
            {formatCurrency(totalPaid)}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <span className="text-xs font-medium text-gray-500">Total Payment Records</span>
          <p className="mt-1.5 font-display text-3xl font-bold text-[#1F2937] tabular-nums">
            {payments.length}
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-[#DC2626]">
          Failed to load payments: {error}
        </div>
      )}

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        {loading ? (
          <div className="h-40 bg-[#F3F4F6] rounded-lg animate-pulse" />
        ) : filtered.length === 0 ? (
          <div className="py-10 text-center">
            <CreditCard className="h-8 w-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-[#1F2937]">No payment records found</p>
            <p className="mt-1 text-xs text-gray-500">
              Open any booking in your dashboard to complete or view its payment.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-xs font-semibold text-gray-500">
                  <th className="py-3 pr-4">Reference</th>
                  <th className="py-3 pr-4">Booking</th>
                  <th className="py-3 pr-4">Method</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4">Paid At</th>
                  <th className="py-3 pr-4 text-right">Amount</th>
                  <th className="py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((pay) => {
                  const b = bookingsMap[pay.booking_id];
                  return (
                    <tr key={pay.id}>
                      <td className="py-3.5 pr-4 font-mono text-xs text-[#1F2937]">
                        {pay.transaction_reference || pay.id.slice(0, 8)}
                      </td>
                      <td className="py-3.5 pr-4 text-gray-700">
                        {b ? `${b.customer_name} → ${b.technician_name}` : pay.booking_id.slice(0, 8)}
                      </td>
                      <td className="py-3.5 pr-4 uppercase text-xs font-medium">
                        {pay.payment_method}
                      </td>
                      <td className="py-3.5 pr-4">
                        <StatusBadge status={pay.payment_status} />
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-gray-500 tabular-nums">
                        {formatDateTime(pay.paid_at)}
                      </td>
                      <td className="py-3.5 pr-4 text-right font-semibold tabular-nums">
                        {formatCurrency(pay.amount)}
                      </td>
                      <td className="py-3.5 text-right">
                        <Link
                          to={`/bookings/${pay.booking_id}`}
                          className="px-3 py-1.5 text-xs font-medium text-[#15803D] bg-[#F0FDF4] rounded-md"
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
    </div>
  );
}
