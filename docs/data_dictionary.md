# HomeFix Data Dictionary

This Data Dictionary documents every table, column, PostgreSQL data type, constraint, and purpose implemented in Supabase for **HomeFix – Home Repair and Maintenance Booking System**.

---

## 1. `profiles`
Stores core account information for all users (`customer`, `technician`, `admin`), linked 1:1 to Supabase Auth (`auth.users`).

| Column Name | Data Type | Constraints / Keys | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `FK -> auth.users(id) ON DELETE CASCADE` | Unique user ID matching Supabase Auth |
| `full_name` | `TEXT` | `NOT NULL`, `CHECK (char_length(trim(full_name)) >= 2)` | User's display name |
| `email` | `TEXT` | `NOT NULL`, `UNIQUE` | User's login email address |
| `phone` | `TEXT` | Nullable | Contact phone number |
| `address` | `TEXT` | Nullable | Default home or business address |
| `avatar_url` | `TEXT` | Nullable | Optional profile photo URL |
| `role` | `TEXT` | `NOT NULL`, `DEFAULT 'customer'`, `CHECK (role IN ('customer', 'technician', 'admin'))` | Role-based access control role |
| `is_active` | `BOOLEAN` | `NOT NULL`, `DEFAULT TRUE` | Whether the account is active |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | Timestamp when profile was created |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | Timestamp when profile was last updated |

---

## 2. `technicians`
1:1 extension table holding technician-specific business details.

| Column Name | Data Type | Constraints / Keys | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `FK -> public.profiles(id) ON DELETE CASCADE` | Technician ID matching `profiles.id` |
| `bio` | `TEXT` | `NOT NULL`, `DEFAULT ''` | Short professional biography |
| `years_experience` | `INTEGER` | `NOT NULL`, `DEFAULT 0`, `CHECK (years_experience >= 0 AND years_experience <= 70)` | Years of repair/trade experience |
| `service_area` | `TEXT` | `NOT NULL`, `DEFAULT 'General / Nationwide'` | Geographic areas covered |
| `is_available` | `BOOLEAN` | `NOT NULL`, `DEFAULT TRUE` | Current availability toggle for new jobs |
| `verification_status` | `TEXT` | `NOT NULL`, `DEFAULT 'verified'`, `CHECK (verification_status IN ('pending', 'verified', 'suspended'))` | Admin moderation status |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | Record creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | Last update timestamp |

---

## 3. `service_categories`
Master lookup table for home repair categories (e.g., Plumbing, Electrical).

| Column Name | Data Type | Constraints / Keys | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique category identifier |
| `name` | `TEXT` | `NOT NULL`, `UNIQUE`, `CHECK (char_length(trim(name)) >= 2)` | Category display name |
| `description` | `TEXT` | `NOT NULL`, `DEFAULT ''` | Category summary description |
| `icon_name` | `TEXT` | `NOT NULL`, `DEFAULT 'Wrench'` | Icon name for UI rendering |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | Creation timestamp |

---

## 4. `services`
Standard catalog of repair & maintenance services belonging to a category (`1:N`).

| Column Name | Data Type | Constraints / Keys | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique service identifier |
| `category_id` | `UUID` | `NOT NULL`, `FK -> public.service_categories(id) ON DELETE RESTRICT` | Parent category reference |
| `name` | `TEXT` | `NOT NULL`, `UNIQUE (category_id, name)` | Service name |
| `description` | `TEXT` | `NOT NULL`, `DEFAULT ''` | Detailed service scope |
| `base_price` | `NUMERIC(10, 2)` | `NOT NULL`, `CHECK (base_price >= 0)` | Suggested baseline price |
| `estimated_duration_mins` | `INTEGER` | `NOT NULL`, `DEFAULT 60`, `CHECK (estimated_duration_mins > 0)` | Estimated job duration in minutes |
| `is_active` | `BOOLEAN` | `NOT NULL`, `DEFAULT TRUE` | Whether service is active in catalog |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | Creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | Last update timestamp |

---

## 5. `technician_services` *(M:N Junction Table)*
Resolves the Many-to-Many relationship between `technicians` and `services` with custom technician pricing.

| Column Name | Data Type | Constraints / Keys | Description |
| :--- | :--- | :--- | :--- |
| `technician_id` | `UUID` | `PRIMARY KEY (part 1)`, `FK -> public.technicians(id) ON DELETE CASCADE` | Technician offering the service |
| `service_id` | `UUID` | `PRIMARY KEY (part 2)`, `FK -> public.services(id) ON DELETE CASCADE` | Offered catalog service |
| `custom_price` | `NUMERIC(10, 2)` | `NOT NULL`, `CHECK (custom_price > 0)` | Custom price set by the technician |
| `is_available` | `BOOLEAN` | `NOT NULL`, `DEFAULT TRUE` | Whether technician currently offers this service |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | Creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | Last update timestamp |

---

## 6. `bookings`
Customer appointment requests assigned to a selected technician.

| Column Name | Data Type | Constraints / Keys | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique booking identifier |
| `customer_id` | `UUID` | `NOT NULL`, `FK -> public.profiles(id) ON DELETE RESTRICT`, `CHECK (customer_id <> technician_id)` | Customer who created the booking |
| `technician_id` | `UUID` | `NOT NULL`, `FK -> public.technicians(id) ON DELETE RESTRICT` | Selected technician |
| `service_address` | `TEXT` | `NOT NULL`, `CHECK (char_length(trim(service_address)) >= 5)` | Address where repair is needed |
| `problem_description` | `TEXT` | `NOT NULL`, `CHECK (char_length(trim(problem_description)) >= 5)` | Description of the repair issue |
| `scheduled_at` | `TIMESTAMPTZ` | `NOT NULL` | Requested appointment date & time |
| `status` | `TEXT` | `NOT NULL`, `DEFAULT 'pending'`, `CHECK (status IN ('pending', 'accepted', 'in_progress', 'completed', 'rejected', 'cancelled'))` | Lifecycle status of the job |
| `notes` | `TEXT` | `NOT NULL`, `DEFAULT ''` | Optional notes from customer or technician |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | Creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | Last update timestamp |

---

## 7. `booking_services` *(M:N Junction Table)*
Resolves the Many-to-Many relationship between `bookings` and `services`, snapping the technician's agreed price at booking time.

| Column Name | Data Type | Constraints / Keys | Description |
| :--- | :--- | :--- | :--- |
| `booking_id` | `UUID` | `PRIMARY KEY (part 1)`, `FK -> public.bookings(id) ON DELETE CASCADE` | Parent booking reference |
| `service_id` | `UUID` | `PRIMARY KEY (part 2)`, `FK -> public.services(id) ON DELETE RESTRICT` | Booked service reference |
| `quantity` | `INTEGER` | `NOT NULL`, `DEFAULT 1`, `CHECK (quantity > 0)` | Number of units/rooms/fixtures |
| `agreed_price` | `NUMERIC(10, 2)` | `NOT NULL`, `CHECK (agreed_price >= 0)` | Price snapshot from `technician_services.custom_price` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | Creation timestamp |

---

## 8. `payments`
Tracks payment status and method for each booking (`1:1`).

| Column Name | Data Type | Constraints / Keys | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique payment identifier |
| `booking_id` | `UUID` | `NOT NULL`, `UNIQUE`, `FK -> public.bookings(id) ON DELETE RESTRICT` | Associated booking |
| `amount` | `NUMERIC(10, 2)` | `NOT NULL`, `CHECK (amount > 0)` | Total payment amount |
| `payment_method` | `TEXT` | `NOT NULL`, `CHECK (payment_method IN ('cash', 'gcash', 'card', 'bank_transfer'))` | Chosen payment method |
| `payment_status` | `TEXT` | `NOT NULL`, `DEFAULT 'pending'`, `CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded'))` | Current payment state |
| `transaction_reference` | `TEXT` | `UNIQUE` | Payment reference code |
| `paid_at` | `TIMESTAMPTZ` | Nullable | Timestamp when payment was confirmed |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | Creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | Last update timestamp |

---

## 9. `reviews`
Stores customer ratings and written feedback for completed bookings (`1:1`).

| Column Name | Data Type | Constraints / Keys | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique review identifier |
| `booking_id` | `UUID` | `NOT NULL`, `UNIQUE`, `FK -> public.bookings(id) ON DELETE CASCADE` | Completed booking being reviewed |
| `rating` | `INTEGER` | `NOT NULL`, `CHECK (rating BETWEEN 1 AND 5)` | Star rating from 1 to 5 |
| `comment` | `TEXT` | `NOT NULL`, `DEFAULT ''` | Written customer review |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | Creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | Last update timestamp |
