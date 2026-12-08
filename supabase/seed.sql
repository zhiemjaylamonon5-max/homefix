-- ============================================================================
-- HomeFix - Home Repair and Maintenance Booking System
-- File: supabase/seed.sql
-- Purpose: Initial Catalog Seed Data (Service Categories & Base Services)
-- Safe to run multiple times (uses ON CONFLICT DO NOTHING)
-- ============================================================================

INSERT INTO public.service_categories (name, description, icon_name)
VALUES
  ('Plumbing', 'Leak repairs, pipe replacement, drain clearing, and bathroom fixture installation.', 'Droplets'),
  ('Electrical', 'Wiring diagnostics, outlet and breaker repairs, lighting installation, and safety checks.', 'Zap'),
  ('Carpentry', 'Door and cabinet repairs, custom shelving, furniture assembly, and wood framing.', 'Hammer'),
  ('Air Conditioning Repair', 'AC cleaning, refrigerant check, compressor diagnostics, and split-type servicing.', 'Wind'),
  ('Painting', 'Interior and exterior wall painting, surface prep, waterproofing, and touch-ups.', 'Paintbrush'),
  ('Home Cleaning', 'Deep home cleaning, post-repair cleanup, kitchen sanitization, and disinfection.', 'Sparkles')
ON CONFLICT (name) DO NOTHING;

-- Seed initial services per category
INSERT INTO public.services (category_id, name, description, base_price, estimated_duration_mins)
SELECT c.id, s.name, s.description, s.base_price, s.estimated_duration_mins
FROM public.service_categories c
JOIN (
  VALUES
    ('Plumbing', 'Faucet & Pipe Leak Repair', 'Inspect and seal leaking pipes, faucets, or under-sink traps.', 45.00, 60),
    ('Plumbing', 'Drain Unclogging & Hydro Clearing', 'Clear blocked kitchen sinks, bathroom drains, or floor traps.', 60.00, 75),
    ('Plumbing', 'Toilet & Fixture Installation', 'Install or replace toilets, bidets, and bathroom fixtures.', 85.00, 90),

    ('Electrical', 'Outlet & Switch Replacement', 'Replace faulty wall outlets, switches, or faceplates safely.', 40.00, 45),
    ('Electrical', 'Circuit Breaker Troubleshooting', 'Diagnose tripping breakers, load imbalance, and panel issues.', 75.00, 90),
    ('Electrical', 'Ceiling Light & Fan Installation', 'Mount and wire indoor ceiling lights, chandeliers, or fans.', 65.00, 75),

    ('Carpentry', 'Door Hinge & Lock Alignment', 'Fix sticking doors, replace hinges, and install deadbolts.', 50.00, 60),
    ('Carpentry', 'Cabinet & Drawer Repair', 'Repair loose cabinet hinges, tracks, and wooden joints.', 55.00, 60),
    ('Carpentry', 'Custom Shelf Mounting', 'Measure, level, and securely mount floating or bracket shelves.', 60.00, 75),

    ('Air Conditioning Repair', 'AC Deep Cleaning & Tune-Up', 'Full chemical wash of indoor/outdoor coils, filter, and drain line.', 70.00, 90),
    ('Air Conditioning Repair', 'AC Cooling & Refrigerant Diagnostics', 'Inspect cooling performance, thermostat, and refrigerant pressure.', 80.00, 75),
    ('Air Conditioning Repair', 'Split-Type AC Installation', 'Standard mounting and commissioning of residential split AC units.', 180.00, 180),

    ('Painting', 'Interior Room Wall Painting', 'Two-coat premium latex wall painting for a standard bedroom or living area.', 140.00, 240),
    ('Painting', 'Exterior Trim & Gate Repainting', 'Weather-resistant primer and topcoat for trims, doors, or gates.', 120.00, 180),
    ('Painting', 'Drywall Patch & Touch-Up', 'Repair minor wall cracks, nail holes, and match surrounding paint.', 55.00, 90),

    ('Home Cleaning', 'Standard Whole-Home Cleaning', 'Dusting, vacuuming, mopping, and bathroom/kitchen wipe-down.', 85.00, 150),
    ('Home Cleaning', 'Deep Kitchen & Appliance Cleaning', 'Degreasing range hoods, counters, cabinets, and sink sanitization.', 95.00, 150),
    ('Home Cleaning', 'Post-Repair & Move-In Cleanup', 'Thorough dust removal and surface sanitization after renovations.', 130.00, 210)
) AS s(category_name, name, description, base_price, estimated_duration_mins)
  ON c.name = s.category_name
ON CONFLICT (category_id, name) DO NOTHING;
