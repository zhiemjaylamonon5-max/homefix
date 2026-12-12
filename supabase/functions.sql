-- ============================================================================
-- HomeFix - Home Repair and Maintenance Booking System
-- File: supabase/functions.sql
-- Purpose: Security Helper Functions & Trigger Business-Logic Functions
-- Run Order: 2 of 5 (after schema.sql)
-- ============================================================================

-- 1. Return current authenticated user's role safely without RLS recursion
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- 2. Check if current user is an Administrator
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin' AND is_active = TRUE
  );
$$;

-- 3. Check if current user is a Technician
CREATE OR REPLACE FUNCTION public.is_technician()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'technician' AND is_active = TRUE
  );
$$;

-- 4. Check if current authenticated user account is active
CREATE OR REPLACE FUNCTION public.is_active_user()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND is_active = TRUE
  );
$$;

-- 5. Automatically update updated_at timestamp on row edits
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

-- 6. Automatically create profile (and technician row if role = 'technician') on signup
-- Note: Public signup only allows 'customer' or 'technician'. Admin must be assigned in DB.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role TEXT;
  v_full_name TEXT;
BEGIN
  v_role := CASE
    WHEN NEW.raw_user_meta_data->>'role' = 'technician' THEN 'technician'
    ELSE 'customer'
  END;

  v_full_name := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data->>'full_name'), ''),
    split_part(NEW.email, '@', 1)
  );

  INSERT INTO public.profiles (id, full_name, email, phone, address, role)
  VALUES (
    NEW.id,
    v_full_name,
    NEW.email,
    NULLIF(trim(COALESCE(NEW.raw_user_meta_data->>'phone', '')), ''),
    NULLIF(trim(COALESCE(NEW.raw_user_meta_data->>'address', '')), ''),
    v_role
  );

  IF v_role = 'technician' THEN
    INSERT INTO public.technicians (id, bio, service_area, is_available, verification_status)
    VALUES (
      NEW.id,
      COALESCE(NEW.raw_user_meta_data->>'bio', 'Experienced HomeFix repair specialist.'),
      COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'service_area'), ''), 'General / Nationwide'),
      TRUE,
      'verified'
    );
  END IF;

  RETURN NEW;
END;
$$;

-- 7. Prevent non-admin users from assigning admin roles or changing active status on INSERT or UPDATE
CREATE OR REPLACE FUNCTION public.prevent_profile_role_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF current_user IN ('postgres', 'supabase_admin', 'service_role') OR public.is_admin() THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    IF NEW.role NOT IN ('customer', 'technician') OR NEW.is_active IS DISTINCT FROM TRUE THEN
      RAISE EXCEPTION 'Only administrators can assign admin roles or inactive status.';
    END IF;
    RETURN NEW;
  END IF;

  IF NEW.role IS DISTINCT FROM OLD.role OR NEW.is_active IS DISTINCT FROM OLD.is_active THEN
    RAISE EXCEPTION 'Only administrators can change user roles or account status.';
  END IF;

  RETURN NEW;
END;
$$;

-- 8. Ensure every row in technicians corresponds to a profile with role = 'technician'
CREATE OR REPLACE FUNCTION public.ensure_technician_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role TEXT;
BEGIN
  SELECT role INTO v_role FROM public.profiles WHERE id = NEW.id;
  IF v_role IS DISTINCT FROM 'technician' THEN
    RAISE EXCEPTION 'Only users with the technician role can have a technician profile.';
  END IF;
  RETURN NEW;
END;
$$;

-- 9. Prevent non-admin technicians from changing their own verification_status
CREATE OR REPLACE FUNCTION public.protect_technician_verification()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF current_user IN ('postgres', 'supabase_admin', 'service_role') OR public.is_admin() THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' AND NEW.verification_status IS DISTINCT FROM OLD.verification_status THEN
    RAISE EXCEPTION 'Only administrators can change technician verification status.';
  END IF;

  RETURN NEW;
END;
$$;

-- 10. Enforce that a booking can ONLY include services offered by the selected technician
-- Also snapshots the technician's custom_price into agreed_price to prevent tampering
CREATE OR REPLACE FUNCTION public.validate_booking_service_offer()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_technician_id UUID;
  v_custom_price NUMERIC(10, 2);
BEGIN
  SELECT technician_id INTO v_technician_id
  FROM public.bookings
  WHERE id = NEW.booking_id;

  IF v_technician_id IS NULL THEN
    RAISE EXCEPTION 'Referenced booking does not exist.';
  END IF;

  SELECT ts.custom_price INTO v_custom_price
  FROM public.technician_services ts
  WHERE ts.technician_id = v_technician_id
    AND ts.service_id = NEW.service_id
    AND ts.is_available = TRUE;

  IF v_custom_price IS NULL THEN
    RAISE EXCEPTION 'Selected service is not currently offered by the chosen technician.';
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.agreed_price := v_custom_price;
  END IF;

  RETURN NEW;
END;
$$;

-- 11. Enforce valid booking status transitions and prevent tampering with immutable booking fields
CREATE OR REPLACE FUNCTION public.validate_booking_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF current_user IN ('postgres', 'supabase_admin', 'service_role') OR public.is_admin() THEN
    RETURN NEW;
  END IF;

  IF NEW.customer_id IS DISTINCT FROM OLD.customer_id
     OR NEW.technician_id IS DISTINCT FROM OLD.technician_id THEN
    RAISE EXCEPTION 'Booking participants cannot be reassigned.';
  END IF;

  IF auth.uid() = OLD.customer_id THEN
    IF OLD.status IS DISTINCT FROM 'pending' THEN
      RAISE EXCEPTION 'Customers can only modify or cancel pending bookings.';
    END IF;
    IF NEW.status NOT IN ('pending', 'cancelled') THEN
      RAISE EXCEPTION 'Customers can only cancel pending bookings.';
    END IF;
    RETURN NEW;
  END IF;

  IF auth.uid() = OLD.technician_id THEN
    IF NEW.service_address IS DISTINCT FROM OLD.service_address
       OR NEW.problem_description IS DISTINCT FROM OLD.problem_description
       OR NEW.scheduled_at IS DISTINCT FROM OLD.scheduled_at
       OR NEW.notes IS DISTINCT FROM OLD.notes THEN
      RAISE EXCEPTION 'Technicians can only update booking status.';
    END IF;

    IF NEW.status IS DISTINCT FROM OLD.status THEN
      IF OLD.status = 'pending' AND NEW.status IN ('accepted', 'rejected') THEN
        RETURN NEW;
      ELSIF OLD.status = 'accepted' AND NEW.status IN ('in_progress', 'completed') THEN
        RETURN NEW;
      ELSIF OLD.status = 'in_progress' AND NEW.status = 'completed' THEN
        RETURN NEW;
      ELSE
        RAISE EXCEPTION 'Invalid booking status transition from % to %.', OLD.status, NEW.status;
      END IF;
    END IF;

    RETURN NEW;
  END IF;

  RAISE EXCEPTION 'Not authorized to update this booking.';
END;
$$;

-- 12. Enforce that reviews can ONLY be created for completed bookings
CREATE OR REPLACE FUNCTION public.validate_review_eligibility()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_status TEXT;
BEGIN
  SELECT status INTO v_status
  FROM public.bookings
  WHERE id = NEW.booking_id;

  IF v_status IS DISTINCT FROM 'completed' THEN
    RAISE EXCEPTION 'Reviews can only be submitted after the booking is completed.';
  END IF;

  RETURN NEW;
END;
$$;

-- 13. Enforce payment amount equals itemized booking total and prevent invalid status tampering
CREATE OR REPLACE FUNCTION public.validate_payment_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_booking_status TEXT;
  v_expected_total NUMERIC(10, 2);
BEGIN
  IF current_user IN ('postgres', 'supabase_admin', 'service_role') OR public.is_admin() THEN
    RETURN NEW;
  END IF;

  SELECT status INTO v_booking_status
  FROM public.bookings
  WHERE id = NEW.booking_id;

  IF v_booking_status IS NULL THEN
    RAISE EXCEPTION 'Referenced booking does not exist.';
  END IF;

  IF v_booking_status IN ('cancelled', 'rejected') THEN
    RAISE EXCEPTION 'Payments cannot be recorded for cancelled or rejected bookings.';
  END IF;

  SELECT COALESCE(SUM(quantity * agreed_price), 0.00) INTO v_expected_total
  FROM public.booking_services
  WHERE booking_id = NEW.booking_id;

  IF v_expected_total <= 0 THEN
    RAISE EXCEPTION 'Booking total must be greater than zero before recording payment.';
  END IF;

  NEW.amount := v_expected_total;

  IF TG_OP = 'INSERT' THEN
    IF NEW.payment_status NOT IN ('pending', 'paid') THEN
      RAISE EXCEPTION 'Customers cannot set payment status to %.', NEW.payment_status;
    END IF;
  ELSIF TG_OP = 'UPDATE' THEN
    IF NEW.booking_id IS DISTINCT FROM OLD.booking_id THEN
      RAISE EXCEPTION 'Payment booking reference cannot be changed.';
    END IF;
    IF OLD.payment_status = 'paid' AND NEW.payment_status IS DISTINCT FROM 'paid' THEN
      RAISE EXCEPTION 'Completed payments can only be modified by an administrator.';
    END IF;
    IF NEW.payment_status NOT IN ('pending', 'paid') THEN
      RAISE EXCEPTION 'Only administrators can mark payments as %.', NEW.payment_status;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- 14. Auto-set paid_at timestamp when payment_status transitions to 'paid'
CREATE OR REPLACE FUNCTION public.sync_payment_paid_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.payment_status = 'paid' AND NEW.paid_at IS NULL THEN
    NEW.paid_at := NOW();
  END IF;
  RETURN NEW;
END;
$$;
