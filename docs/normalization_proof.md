# HomeFix Database Normalization Proof (UNF to 3NF)

This document proves that the **HomeFix** 9-table PostgreSQL database satisfies **Third Normal Form (3NF)** by eliminating repeating groups, partial dependencies, transitive dependencies, and redundant calculated fields.

---

## Step 1: Unnormalized Form (UNF)
In a raw, unnormalized booking sheet or spreadsheet, every appointment repeats customer details, technician details, category names, comma-separated service lists, prices, payment info, and reviews in a single flat structure:

```text
raw_homefix_bookings(
  booking_id,
  customer_name, customer_email, customer_phone,
  technician_name, technician_bio, technician_area,
  service_address, problem_description, scheduled_at, status,
  service_names_csv, category_names_csv, quantities_csv, prices_csv,
  total_amount, payment_method, payment_status,
  review_rating, review_comment
)
```

**Problems in UNF:**
* Comma-separated repeating lists (`service_names_csv`, `prices_csv`) make querying, filtering, and enforcing prices impossible.
* Updating a technician's bio or a customer's phone number requires editing multiple booking rows (update anomaly).
* Cannot store a technician or a service catalog item before a booking happens (insert anomaly).

---

## Step 2: First Normal Form (1NF)
**Rule Applied:** Eliminate repeating groups, make every column atomic (single value per cell), and assign a composite primary key `(booking_id, service_id)`.

```text
bookings_1nf(
  booking_id, service_id,
  customer_id, customer_name, customer_email,
  technician_id, technician_name, technician_bio,
  category_id, category_name,
  service_name, custom_price, quantity, agreed_price,
  service_address, problem_description, scheduled_at, status,
  payment_method, payment_status, review_rating, review_comment
)
```

**Why it is not yet in 2NF:**
* Attributes like `customer_name`, `technician_name`, `service_address`, and `status` depend only on `booking_id` (part of the composite key).
* Attributes like `service_name` and `category_id` depend only on `service_id` (the other part of the composite key).
* These are **partial dependencies**.

---

## Step 3: Second Normal Form (2NF)
**Rule Applied:** Remove partial dependencies on composite primary keys by separating parent entities from Many-to-Many (`M:N`) junction tables:

* `bookings(id, customer_id, customer_name, customer_email, technician_id, technician_name, technician_bio, service_address, problem_description, scheduled_at, status)`
* `services(id, category_id, category_name, name, base_price)`
* `technicians(id, bio, service_area, is_available)`
* `technician_services(technician_id, service_id, custom_price, is_available)` *(M:N junction)*
* `booking_services(booking_id, service_id, quantity, agreed_price)` *(M:N junction)*
* `payments(id, booking_id, amount, payment_method, payment_status)`
* `reviews(id, booking_id, rating, comment)`

**Why it is not yet in 3NF:**
* Inside `bookings`, `customer_name` and `customer_email` depend on `customer_id`, not directly on `bookings.id`.
* Inside `services`, `category_name` depends on `category_id`, not directly on `services.id`.
* Storing `total_amount` on `bookings` or `average_rating` on `technicians` would introduce redundant calculated columns.
* These are **transitive dependencies**.

---

## Step 4: Third Normal Form (3NF)
**Rule Applied:** Remove all transitive dependencies so that every non-key column depends **solely on the primary key** of its own table ("the key, the whole key, and nothing but the key"), and move derived totals/ratings into SQL Views.

### Final 9 Normalized Tables in 3NF

1. **`profiles`**(`id` PK, `full_name`, `email`, `phone`, `address`, `avatar_url`, `role`, `is_active`, `created_at`, `updated_at`)
2. **`technicians`**(`id` PK/FK, `bio`, `years_experience`, `service_area`, `is_available`, `verification_status`, `created_at`, `updated_at`)
3. **`service_categories`**(`id` PK, `name`, `description`, `icon_name`, `created_at`)
4. **`services`**(`id` PK, `category_id` FK, `name`, `description`, `base_price`, `estimated_duration_mins`, `is_active`, `created_at`, `updated_at`)
5. **`technician_services`**(`technician_id` PK/FK, `service_id` PK/FK, `custom_price`, `is_available`, `created_at`, `updated_at`) — *M:N Junction*
6. **`bookings`**(`id` PK, `customer_id` FK, `technician_id` FK, `service_address`, `problem_description`, `scheduled_at`, `status`, `notes`, `created_at`, `updated_at`)
7. **`booking_services`**(`booking_id` PK/FK, `service_id` PK/FK, `quantity`, `agreed_price`, `created_at`) — *M:N Junction*
8. **`payments`**(`id` PK, `booking_id` UNIQUE FK, `amount`, `payment_method`, `payment_status`, `transaction_reference`, `paid_at`, `created_at`, `updated_at`)
9. **`reviews`**(`id` PK, `booking_id` UNIQUE FK, `rating`, `comment`, `created_at`, `updated_at`)

---

## Summary of Relationships & Cardinalities
* `auth.users` **1 : 1** `profiles`
* `profiles` **1 : 1** `technicians` *(only when `role = 'technician'`)*
* `service_categories` **1 : N** `services`
* `technicians` **M : N** `services` *(resolved via `technician_services`)*
* `profiles` *(customer)* **1 : N** `bookings`
* `technicians` **1 : N** `bookings`
* `bookings` **M : N** `services` *(resolved via `booking_services`)*
* `bookings` **1 : 1** `payments`
* `bookings` **1 : 1** `reviews`
