-- ============================================================================
-- HomeFix - Home Repair and Maintenance Booking System
-- File: supabase/policies.sql
-- Purpose: Schema/Table Grants & Granular Row Level Security (RLS) Policies
-- Run Order: 5 of 5 (after views.sql)
-- ============================================================================

-- Ensure Supabase API roles (anon & authenticated) can access only intended objects
-- Note: Row Level Security (RLS) still strictly restricts every row!
GRANT USAGE ON SCHEMA public TO anon, authenticated;
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon;
GRANT SELECT ON public.service_categories, public.services, public.technician_services, public.reviews, public.technician_directory_view, public.public_reviews_view TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_user_role(), public.is_admin(), public.is_technician(), public.is_active_user() TO anon, authenticated;

-- ============================================================================
-- 1. PROFILES POLICIES
-- ============================================================================
DROP POLICY IF EXISTS "Profiles: read own, technician public, shared booking, or admin" ON public.profiles;
DROP POLICY IF EXISTS "Profiles: read own, shared booking, or admin" ON public.profiles;
CREATE POLICY "Profiles: read own, shared booking, or admin"
  ON public.profiles FOR SELECT
  USING (
    auth.uid() = id
    OR public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE (b.customer_id = auth.uid() AND b.technician_id = profiles.id)
         OR (b.technician_id = auth.uid() AND b.customer_id = profiles.id)
    )
  );

DROP POLICY IF EXISTS "Profiles: insert own profile" ON public.profiles;
CREATE POLICY "Profiles: insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Profiles: update own or admin" ON public.profiles;
CREATE POLICY "Profiles: update own or admin"
  ON public.profiles FOR UPDATE
  USING ((auth.uid() = id AND public.is_active_user()) OR public.is_admin())
  WITH CHECK ((auth.uid() = id AND public.is_active_user()) OR public.is_admin());

DROP POLICY IF EXISTS "Profiles: admin delete" ON public.profiles;
CREATE POLICY "Profiles: admin delete"
  ON public.profiles FOR DELETE
  USING (public.is_admin());

-- ============================================================================
-- 2. TECHNICIANS POLICIES
-- ============================================================================
DROP POLICY IF EXISTS "Technicians: public browse non-suspended, own, or admin" ON public.technicians;
CREATE POLICY "Technicians: public browse non-suspended, own, or admin"
  ON public.technicians FOR SELECT
  USING (
    verification_status IN ('verified', 'pending')
    OR auth.uid() = id
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "Technicians: technician or admin insert" ON public.technicians;
CREATE POLICY "Technicians: technician or admin insert"
  ON public.technicians FOR INSERT
  WITH CHECK ((auth.uid() = id AND public.is_technician()) OR public.is_admin());

DROP POLICY IF EXISTS "Technicians: own update or admin" ON public.technicians;
CREATE POLICY "Technicians: own update or admin"
  ON public.technicians FOR UPDATE
  USING ((auth.uid() = id AND public.is_active_user()) OR public.is_admin())
  WITH CHECK ((auth.uid() = id AND public.is_active_user()) OR public.is_admin());

DROP POLICY IF EXISTS "Technicians: admin delete" ON public.technicians;
CREATE POLICY "Technicians: admin delete"
  ON public.technicians FOR DELETE
  USING (public.is_admin());

-- ============================================================================
-- 3. SERVICE_CATEGORIES POLICIES
-- ============================================================================
DROP POLICY IF EXISTS "Service categories: public read" ON public.service_categories;
CREATE POLICY "Service categories: public read"
  ON public.service_categories FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "Service categories: admin insert" ON public.service_categories;
CREATE POLICY "Service categories: admin insert"
  ON public.service_categories FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Service categories: admin update" ON public.service_categories;
CREATE POLICY "Service categories: admin update"
  ON public.service_categories FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Service categories: admin delete" ON public.service_categories;
CREATE POLICY "Service categories: admin delete"
  ON public.service_categories FOR DELETE
  USING (public.is_admin());

-- ============================================================================
-- 4. SERVICES POLICIES
-- ============================================================================
DROP POLICY IF EXISTS "Services: public read" ON public.services;
CREATE POLICY "Services: public read"
  ON public.services FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "Services: admin insert" ON public.services;
CREATE POLICY "Services: admin insert"
  ON public.services FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Services: admin update" ON public.services;
CREATE POLICY "Services: admin update"
  ON public.services FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Services: admin delete" ON public.services;
CREATE POLICY "Services: admin delete"
  ON public.services FOR DELETE
  USING (public.is_admin());

-- ============================================================================
-- 5. TECHNICIAN_SERVICES POLICIES
-- ============================================================================
DROP POLICY IF EXISTS "Technician services: public read" ON public.technician_services;
CREATE POLICY "Technician services: public read"
  ON public.technician_services FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "Technician services: technician or admin insert" ON public.technician_services;
CREATE POLICY "Technician services: technician or admin insert"
  ON public.technician_services FOR INSERT
  WITH CHECK ((auth.uid() = technician_id AND public.is_technician()) OR public.is_admin());

DROP POLICY IF EXISTS "Technician services: technician or admin update" ON public.technician_services;
CREATE POLICY "Technician services: technician or admin update"
  ON public.technician_services FOR UPDATE
  USING ((auth.uid() = technician_id AND public.is_active_user()) OR public.is_admin())
  WITH CHECK ((auth.uid() = technician_id AND public.is_active_user()) OR public.is_admin());

DROP POLICY IF EXISTS "Technician services: technician or admin delete" ON public.technician_services;
CREATE POLICY "Technician services: technician or admin delete"
  ON public.technician_services FOR DELETE
  USING ((auth.uid() = technician_id AND public.is_active_user()) OR public.is_admin());

-- ============================================================================
-- 6. BOOKINGS POLICIES
-- ============================================================================
DROP POLICY IF EXISTS "Bookings: read own customer/technician or admin" ON public.bookings;
CREATE POLICY "Bookings: read own customer/technician or admin"
  ON public.bookings FOR SELECT
  USING (
    auth.uid() = customer_id
    OR auth.uid() = technician_id
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "Bookings: customer create pending booking" ON public.bookings;
CREATE POLICY "Bookings: customer create pending booking"
  ON public.bookings FOR INSERT
  WITH CHECK (
    (auth.uid() = customer_id AND public.is_active_user() AND status = 'pending')
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "Bookings: customer cancel, technician progress, or admin" ON public.bookings;
CREATE POLICY "Bookings: customer cancel, technician progress, or admin"
  ON public.bookings FOR UPDATE
  USING (
    (public.is_active_user() AND (auth.uid() = customer_id OR auth.uid() = technician_id))
    OR public.is_admin()
  )
  WITH CHECK (
    public.is_admin()
    OR (auth.uid() = technician_id AND public.is_active_user() AND status IN ('accepted', 'rejected', 'in_progress', 'completed'))
    OR (auth.uid() = customer_id AND public.is_active_user() AND status IN ('pending', 'cancelled'))
  );

DROP POLICY IF EXISTS "Bookings: customer delete pending or admin" ON public.bookings;
CREATE POLICY "Bookings: customer delete pending or admin"
  ON public.bookings FOR DELETE
  USING (
    (auth.uid() = customer_id AND public.is_active_user() AND status IN ('pending', 'cancelled'))
    OR public.is_admin()
  );

-- ============================================================================
-- 7. BOOKING_SERVICES POLICIES
-- ============================================================================
DROP POLICY IF EXISTS "Booking services: read via parent booking" ON public.booking_services;
CREATE POLICY "Booking services: read via parent booking"
  ON public.booking_services FOR SELECT
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_id
        AND (b.customer_id = auth.uid() OR b.technician_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Booking services: customer insert on pending booking or admin" ON public.booking_services;
CREATE POLICY "Booking services: customer insert on pending booking or admin"
  ON public.booking_services FOR INSERT
  WITH CHECK (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_id
        AND b.customer_id = auth.uid()
        AND b.status = 'pending'
    )
  );

DROP POLICY IF EXISTS "Booking services: customer update on pending booking or admin" ON public.booking_services;
CREATE POLICY "Booking services: customer update on pending booking or admin"
  ON public.booking_services FOR UPDATE
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_id
        AND b.customer_id = auth.uid()
        AND b.status = 'pending'
    )
  )
  WITH CHECK (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_id
        AND b.customer_id = auth.uid()
        AND b.status = 'pending'
    )
  );

DROP POLICY IF EXISTS "Booking services: customer delete on pending booking or admin" ON public.booking_services;
CREATE POLICY "Booking services: customer delete on pending booking or admin"
  ON public.booking_services FOR DELETE
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_id
        AND b.customer_id = auth.uid()
        AND b.status = 'pending'
    )
  );

-- ============================================================================
-- 8. PAYMENTS POLICIES
-- ============================================================================
DROP POLICY IF EXISTS "Payments: read by booking customer, technician, or admin" ON public.payments;
CREATE POLICY "Payments: read by booking customer, technician, or admin"
  ON public.payments FOR SELECT
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_id
        AND (b.customer_id = auth.uid() OR b.technician_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Payments: customer create for own booking or admin" ON public.payments;
CREATE POLICY "Payments: customer create for own booking or admin"
  ON public.payments FOR INSERT
  WITH CHECK (
    public.is_admin()
    OR (
      public.is_active_user()
      AND EXISTS (
        SELECT 1 FROM public.bookings b
        WHERE b.id = booking_id
          AND b.customer_id = auth.uid()
      )
    )
  );

DROP POLICY IF EXISTS "Payments: customer pay own booking or admin" ON public.payments;
CREATE POLICY "Payments: customer pay own booking or admin"
  ON public.payments FOR UPDATE
  USING (
    public.is_admin()
    OR (
      public.is_active_user()
      AND EXISTS (
        SELECT 1 FROM public.bookings b
        WHERE b.id = booking_id
          AND b.customer_id = auth.uid()
      )
    )
  )
  WITH CHECK (
    public.is_admin()
    OR (
      public.is_active_user()
      AND EXISTS (
        SELECT 1 FROM public.bookings b
        WHERE b.id = booking_id
          AND b.customer_id = auth.uid()
      )
    )
  );

DROP POLICY IF EXISTS "Payments: admin delete" ON public.payments;
CREATE POLICY "Payments: admin delete"
  ON public.payments FOR DELETE
  USING (public.is_admin());

-- ============================================================================
-- 9. REVIEWS POLICIES
-- ============================================================================
DROP POLICY IF EXISTS "Reviews: public read" ON public.reviews;
CREATE POLICY "Reviews: public read"
  ON public.reviews FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "Reviews: customer insert for own completed booking" ON public.reviews;
CREATE POLICY "Reviews: customer insert for own completed booking"
  ON public.reviews FOR INSERT
  WITH CHECK (
    public.is_active_user()
    AND EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_id
        AND b.customer_id = auth.uid()
        AND b.status = 'completed'
    )
  );

DROP POLICY IF EXISTS "Reviews: customer update own or admin" ON public.reviews;
CREATE POLICY "Reviews: customer update own or admin"
  ON public.reviews FOR UPDATE
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_id AND b.customer_id = auth.uid()
    )
  )
  WITH CHECK (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_id AND b.customer_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Reviews: customer delete own or admin" ON public.reviews;
CREATE POLICY "Reviews: customer delete own or admin"
  ON public.reviews FOR DELETE
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_id AND b.customer_id = auth.uid()
    )
  );
