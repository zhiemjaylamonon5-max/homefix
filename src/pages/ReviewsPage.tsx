import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Search } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { PublicReviewItem } from '../types/database';
import { formatDate, sanitizeSearchTerm } from '../utils/format';

export function ReviewsPage() {
  const [reviews, setReviews] = useState<PublicReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [keyword, setKeyword] = useState('');
  const [debouncedKeyword, setDebouncedKeyword] = useState('');
  const [minStars, setMinStars] = useState('0');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedKeyword(keyword), 250);
    return () => clearTimeout(timer);
  }, [keyword]);

  useEffect(() => {
    let mounted = true;
    async function loadReviews() {
      if (!isSupabaseConfigured) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      let query = supabase
        .from('public_reviews_view')
        .select('*')
        .order('created_at', { ascending: false });

      if (Number(minStars) > 0) {
        query = query.gte('rating', Number(minStars));
      }
      const term = sanitizeSearchTerm(debouncedKeyword);
      if (term) {
        query = query.or(
          `technician_name.ilike.%${term}%,customer_name.ilike.%${term}%,comment.ilike.%${term}%`
        );
      }

      const { data, error: fetchError } = await query;
      if (mounted) {
        if (fetchError) {
          setError(fetchError.message);
        } else {
          setReviews((data as PublicReviewItem[]) ?? []);
        }
        setLoading(false);
      }
    }

    loadReviews();
    return () => {
      mounted = false;
    };
  }, [debouncedKeyword, minStars]);

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviews.length).toFixed(1)
      : '—';

  return (
    <div className="bg-[var(--hf-bg-subtle)] min-h-[calc(100vh-4rem)]">
      <div className="bg-[var(--hf-card)] border-b border-[var(--hf-border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-[var(--hf-accent-text)] mb-1.5">
                Verified Homeowner Feedback
              </p>
              <h1 className="font-display text-3xl font-bold text-[var(--hf-text)] tracking-tight">
                Customer Reviews
              </h1>
              <p className="mt-2 text-sm sm:text-base text-[var(--hf-text-secondary)]">
                Verified reviews written by homeowners after completed appointments.
              </p>
            </div>

            {!loading && reviews.length > 0 && (
              <div className="flex items-center gap-4 px-5 py-3 rounded-xl bg-[var(--hf-accent-soft)] border border-[var(--hf-accent-border)] shrink-0 tabular-nums">
                <Star className="h-5 w-5 fill-[#F59E0B] text-[#F59E0B]" />
                <div>
                  <span className="font-display text-xl font-bold text-[var(--hf-text)]">
                    {avgRating}
                  </span>
                  <span className="text-xs text-[var(--hf-text-secondary)] ml-1.5">
                    average across {reviews.length} reviews
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="mt-7 grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-8 relative">
              <Search className="h-4 w-4 text-[var(--hf-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Search technician name or review comment..."
                aria-label="Search reviews"
                className="w-full pl-10 pr-4 py-2.5 bg-[var(--hf-bg-subtle)] border border-[var(--hf-input-border)] rounded-xl text-sm text-[var(--hf-text)] placeholder-[var(--hf-text-muted)] focus:bg-[var(--hf-card)] focus:outline-none focus:ring-2 focus:ring-[var(--hf-accent)]/25 focus:border-[var(--hf-accent)]"
              />
            </div>
            <div className="sm:col-span-4">
              <select
                value={minStars}
                onChange={(e) => setMinStars(e.target.value)}
                aria-label="Filter by minimum star rating"
                className="w-full px-3.5 py-2.5 bg-[var(--hf-bg-subtle)] border border-[var(--hf-input-border)] rounded-xl text-sm text-[var(--hf-text)] focus:bg-[var(--hf-card)] focus:outline-none focus:ring-2 focus:ring-[var(--hf-accent)]/25 focus:border-[var(--hf-accent)]"
              >
                <option value="0">All Star Ratings</option>
                <option value="5">5 Stars Only</option>
                <option value="4">4+ Stars</option>
                <option value="3">3+ Stars</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 p-4 text-sm text-[#DC2626] dark:text-red-300">
            Failed to load reviews: {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, idx) => (
              <div
                key={idx}
                className="h-44 rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] animate-pulse"
              />
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <div className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] p-10 text-center">
            <p className="text-base font-semibold text-[var(--hf-text)]">No reviews yet</p>
            <p className="mt-1 text-sm text-[var(--hf-text-secondary)]">
              Completed bookings allow customers to rate and review their technician.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 mb-3.5">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < rev.rating
                            ? 'fill-[#F59E0B] text-[#F59E0B]'
                            : 'text-[var(--hf-border)]'
                        }`}
                      />
                    ))}
                    <span className="ml-2 text-xs font-semibold text-[var(--hf-text)] tabular-nums">
                      {rev.rating}.0
                    </span>
                  </div>
                  <p className="text-sm text-[var(--hf-text)] leading-relaxed">
                    &ldquo;{rev.comment || 'Great service.'}&rdquo;
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-[var(--hf-border-subtle)] text-xs text-[var(--hf-text-secondary)]">
                  <p className="font-semibold text-[var(--hf-text)]">{rev.customer_name}</p>
                  <p className="mt-0.5">
                    Technician:{' '}
                    <Link
                      to={`/technicians/${rev.technician_id}`}
                      className="text-[var(--hf-accent-text)] font-semibold hover:underline"
                    >
                      {rev.technician_name}
                    </Link>
                    {' · '}
                    {formatDate(rev.created_at)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
