-- ============================================================================
-- HomeFix - Home Repair and Maintenance Booking System
-- File: supabase/triggers.sql
-- Purpose: Attach Database Triggers to Auth and Application Tables
-- Run Order: 3 of 5 (after functions.sql)
-- ============================================================================

-- 1. Auth user signup trigger -> automatically creates profile & technician row
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 2. updated_at triggers across mutable tables
DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_technicians_updated_at ON public.technicians;
CREATE TRIGGER trg_technicians_updated_at
  BEFORE UPDATE ON public.technicians
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_services_updated_at ON public.services;
CREATE TRIGGER trg_services_updated_at
  BEFORE UPDATE ON public.services
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_technician_services_updated_at ON public.technician_services;
CREATE TRIGGER trg_technician_services_updated_at
  BEFORE UPDATE ON public.technician_services
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_bookings_updated_at ON public.bookings;
CREATE TRIGGER trg_bookings_updated_at
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_payments_updated_at ON public.payments;
CREATE TRIGGER trg_payments_updated_at
  BEFORE UPDATE ON public.payments
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_reviews_updated_at ON public.reviews;
CREATE TRIGGER trg_reviews_updated_at
  BEFORE UPDATE ON public.reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 3. Prevent unauthorized role/active status escalation on profiles (INSERT and UPDATE)
DROP TRIGGER IF EXISTS trg_prevent_profile_role_change ON public.profiles;
CREATE TRIGGER trg_prevent_profile_role_change
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_profile_role_change();

-- 4. Ensure technicians row only belongs to a user with role = 'technician'
DROP TRIGGER IF EXISTS trg_ensure_technician_role ON public.technicians;
CREATE TRIGGER trg_ensure_technician_role
  BEFORE INSERT OR UPDATE ON public.technicians
  FOR EACH ROW
  EXECUTE FUNCTION public.ensure_technician_role();

-- 5. Prevent non-admin technicians from modifying their own verification_status
DROP TRIGGER IF EXISTS trg_protect_technician_verification ON public.technicians;
CREATE TRIGGER trg_protect_technician_verification
  BEFORE UPDATE ON public.technicians
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_technician_verification();

-- 6. Ensure booking_services only includes services offered by the chosen technician
DROP TRIGGER IF EXISTS trg_validate_booking_service_offer ON public.booking_services;
CREATE TRIGGER trg_validate_booking_service_offer
  BEFORE INSERT OR UPDATE ON public.booking_services
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_booking_service_offer();

-- 7. Enforce valid booking status transitions and immutable participants
DROP TRIGGER IF EXISTS trg_validate_booking_update ON public.bookings;
CREATE TRIGGER trg_validate_booking_update
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_booking_update();

-- 8. Ensure reviews can only be added for completed bookings
DROP TRIGGER IF EXISTS trg_validate_review_eligibility ON public.reviews;
CREATE TRIGGER trg_validate_review_eligibility
  BEFORE INSERT ON public.reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_review_eligibility();

-- 9. Enforce payment amount equals itemized booking total & protect payment status
DROP TRIGGER IF EXISTS trg_validate_payment_mutation ON public.payments;
CREATE TRIGGER trg_validate_payment_mutation
  BEFORE INSERT OR UPDATE ON public.payments
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_payment_mutation();

-- 10. Auto-populate paid_at timestamp when payment_status = 'paid'
DROP TRIGGER IF EXISTS trg_sync_payment_paid_at ON public.payments;
CREATE TRIGGER trg_sync_payment_paid_at
  BEFORE INSERT OR UPDATE ON public.payments
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_payment_paid_at();
