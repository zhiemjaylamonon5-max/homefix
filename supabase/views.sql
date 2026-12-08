-- ============================================================================
-- HomeFix - Home Repair and Maintenance Booking System
-- File: supabase/views.sql
-- Purpose: Reporting & Summary Views (Keeps base tables strictly in 3NF)
-- Run Order: 4 of 5 (after triggers.sql)
-- ============================================================================

-- 1. Technician Directory View
-- Dynamically calculates rating, review count, completed jobs, and min price
CREATE OR REPLACE VIEW public.technician_directory_view AS
SELECT
  t.id,
  p.full_name,
  p.avatar_url,
  t.bio,
  t.years_experience,
  t.service_area,
  t.is_available,
  t.verification_status,
  t.created_at,
  COALESCE(ROUND(AVG(r.rating)::numeric, 1), 0.0) AS average_rating,
  COUNT(DISTINCT r.id)::integer AS total_reviews,
  COUNT(DISTINCT CASE WHEN b.status = 'completed' THEN b.id END)::integer AS completed_jobs,
  COUNT(DISTINCT CASE WHEN ts.is_available THEN ts.service_id END)::integer AS active_services_count,
  MIN(CASE WHEN ts.is_available THEN ts.custom_price END) AS starting_price
FROM public.technicians t
JOIN public.profiles p ON p.id = t.id
LEFT JOIN public.technician_services ts ON ts.technician_id = t.id
LEFT JOIN public.bookings b ON b.technician_id = t.id
LEFT JOIN public.reviews r ON r.booking_id = b.id
WHERE p.is_active = TRUE
GROUP BY
  t.id,
  p.full_name,
  p.avatar_url,
  t.bio,
  t.years_experience,
  t.service_area,
  t.is_available,
  t.verification_status,
  t.created_at;

-- 2. Public Reviews View (Exposes safe customer display name & review details)
CREATE OR REPLACE VIEW public.public_reviews_view AS
SELECT
  r.id,
  r.booking_id,
  r.rating,
  r.comment,
  r.created_at,
  b.technician_id,
  tech_p.full_name AS technician_name,
  cust_p.full_name AS customer_name
FROM public.reviews r
JOIN public.bookings b ON b.id = r.booking_id
JOIN public.profiles cust_p ON cust_p.id = b.customer_id
JOIN public.profiles tech_p ON tech_p.id = b.technician_id;

-- 3. Booking Summary View (Calculates total booking price from booking_services)
-- Uses security_invoker = true so PostgreSQL enforces RLS of the calling user
CREATE OR REPLACE VIEW public.booking_summary_view
WITH (security_invoker = true) AS
SELECT
  b.id,
  b.customer_id,
  cust_p.full_name AS customer_name,
  b.technician_id,
  tech_p.full_name AS technician_name,
  b.service_address,
  b.problem_description,
  b.scheduled_at,
  b.status,
  b.notes,
  b.created_at,
  b.updated_at,
  COALESCE(SUM(bs.quantity * bs.agreed_price), 0.00) AS total_amount,
  COALESCE(SUM(bs.quantity), 0)::integer AS total_items,
  pay.payment_status,
  pay.payment_method,
  (rev.id IS NOT NULL) AS has_review
FROM public.bookings b
JOIN public.profiles cust_p ON cust_p.id = b.customer_id
JOIN public.profiles tech_p ON tech_p.id = b.technician_id
LEFT JOIN public.booking_services bs ON bs.booking_id = b.id
LEFT JOIN public.payments pay ON pay.booking_id = b.id
LEFT JOIN public.reviews rev ON rev.booking_id = b.id
GROUP BY
  b.id,
  cust_p.full_name,
  tech_p.full_name,
  pay.payment_status,
  pay.payment_method,
  rev.id;

-- 4. Admin Dashboard KPI Summary View (Real-time aggregate metrics)
-- Uses security_invoker = true so only authorized admins receive full platform counts
CREATE OR REPLACE VIEW public.admin_dashboard_summary
WITH (security_invoker = true) AS
SELECT
  (SELECT COUNT(*)::integer FROM public.profiles) AS total_users,
  (SELECT COUNT(*)::integer FROM public.profiles WHERE role = 'customer') AS total_customers,
  (SELECT COUNT(*)::integer FROM public.profiles WHERE role = 'technician') AS total_technicians,
  (SELECT COUNT(*)::integer FROM public.services WHERE is_active = TRUE) AS total_active_services,
  (SELECT COUNT(*)::integer FROM public.bookings) AS total_bookings,
  (SELECT COUNT(*)::integer FROM public.bookings WHERE status = 'pending') AS pending_bookings,
  (SELECT COUNT(*)::integer FROM public.bookings WHERE status = 'accepted') AS accepted_bookings,
  (SELECT COUNT(*)::integer FROM public.bookings WHERE status = 'in_progress') AS in_progress_bookings,
  (SELECT COUNT(*)::integer FROM public.bookings WHERE status = 'completed') AS completed_bookings,
  (SELECT COALESCE(SUM(amount), 0.00) FROM public.payments WHERE payment_status = 'paid') AS total_paid_revenue,
  (SELECT COUNT(*)::integer FROM public.payments WHERE payment_status = 'pending') AS pending_payments_count;
