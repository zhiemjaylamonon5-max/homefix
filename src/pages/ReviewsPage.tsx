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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-bold text-[#1F2937]">Customer Reviews</h1>
        <p className="mt-2 text-sm sm:text-base text-gray-600">
          Verified reviews written by homeowners after completed appointments.
        </p>
      </div>

      <div className="bg-[#F3F4F6] border border-gray-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-8 relative">
          <Search className="h-4 w-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Search technician name or review comment..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-lg text-sm"
          />
        </div>
        <div className="sm:col-span-4">
          <select
            value={minStars}
            onChange={(e) => setMinStars(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-lg text-sm"
          >
            <option value="0">All Star Ratings</option>
            <option value="5">5 Stars Only</option>
            <option value="4">4+ Stars</option>
            <option value="3">3+ Stars</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-[#DC2626]">
          Failed to load reviews: {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, idx) => (
            <div key={idx} className="h-44 rounded-xl bg-[#F3F4F6] animate-pulse" />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
          <p className="text-base font-semibold text-[#1F2937]">No reviews yet</p>
          <p className="mt-1 text-sm text-gray-600">
            Completed bookings allow customers to rate and review their technician.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reviews.map((rev) => (
            <div key={rev.id} className="rounded-xl border border-gray-200 bg-white p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < rev.rating ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-gray-300'
                      }`}
                    />
                  ))}
                  <span className="ml-2 text-xs font-semibold text-[#1F2937] tabular-nums">
                    {rev.rating}.0
                  </span>
                </div>
                <p className="text-sm text-[#1F2937] leading-relaxed">
                  &ldquo;{rev.comment || 'Great service.'}&rdquo;
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-gray-100 text-xs text-gray-500">
                <p className="font-semibold text-[#1F2937]">{rev.customer_name}</p>
                <p className="mt-0.5">
                  Technician:{' '}
                  <Link
                    to={`/technicians/${rev.technician_id}`}
                    className="text-[#15803D] font-medium hover:underline"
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
  );
}
