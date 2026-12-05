
-- -----------------------------------------------------
-- PawPrint Authorization Tests
-- -----------------------------------------------------
-- Run in Supabase SQL Editor against a TEST database.
-- Never run these tests against production data.
--
-- Prerequisites:
-- 1. Two registered Supabase Auth accounts.
-- 2. Both accounts have linked owner profiles.
-- 3. One owner has pets, appointments, and reminders.
-- 4. The second user does NOT own those records.
-- 5. Shared reminder types have been populated.
--
-- Run each test section separately.
-- Do NOT execute the entire file at once.
--
-- Test configuration:
-- Replace REPLACE_WITH_TEST_USER_UUID with the UUID
-- of the user attempting unauthorized access.
--
-- Current recovery-test pet IDs:
-- Biscuit = 1
-- Mochi   = 2
--
-- If you follow and then run the sample_user script, 
-- you shouldn't have to update these IDs when rebuilding the database.
-- -----------------------------------------------------


-- -----------------------------------------------------
-- Test 1: Verify Protected Test Data
-- -----------------------------------------------------
-- Run using the SQL Editor's normal privileged role.
-- Expected: Biscuit and Mochi exist under another owner.
-- Confirm at least one appointment and reminder exist.

SELECT
    p.pet_id,
    p.name,
    p.owner_id,
    (
        SELECT COUNT(*)
        FROM public.appointments a
        WHERE a.pet_id = p.pet_id
    ) AS appointment_count,
    (
        SELECT COUNT(*)
        FROM public.reminders r
        WHERE r.pet_id = p.pet_id
    ) AS reminder_count
FROM public.pets p
WHERE p.pet_id IN (1, 2)
ORDER BY p.pet_id;


-- -----------------------------------------------------
-- Test 2: Cross-Account Read Access
-- -----------------------------------------------------
-- Simulate a different authenticated user.
-- Expected: 0 for all three counts.
-- The user must NOT own Biscuit or Mochi.

BEGIN;

SET LOCAL ROLE authenticated;

WITH auth_context AS MATERIALIZED (
    SELECT set_config(
        'request.jwt.claim.sub',
        'REPLACE_WITH_TEST_USER_UUID',
        true
    ) AS jwt
)
SELECT
    (
        SELECT COUNT(*)
        FROM public.pets
        WHERE pet_id IN (1, 2)
          AND auth_context.jwt IS NOT NULL
    ) AS visible_pets,

    (
        SELECT COUNT(*)
        FROM public.appointments
        WHERE pet_id IN (1, 2)
          AND auth_context.jwt IS NOT NULL
    ) AS visible_appointments,

    (
        SELECT COUNT(*)
        FROM public.reminders
        WHERE pet_id IN (1, 2)
          AND auth_context.jwt IS NOT NULL
    ) AS visible_reminders
FROM auth_context;

ROLLBACK;


-- -----------------------------------------------------
-- Test 3: Anonymous Access Verification
-- -----------------------------------------------------
-- Expected: FALSE for all six application tables.
-- Checks effective table-level SELECT privileges.

SELECT
    has_table_privilege(
        'anon', 'public.owners', 'SELECT'
    ) AS owners,
    has_table_privilege(
        'anon', 'public.pets', 'SELECT'
    ) AS pets,
    has_table_privilege(
        'anon', 'public.appointments', 'SELECT'
    ) AS appointments,
    has_table_privilege(
        'anon', 'public.reminders', 'SELECT'
    ) AS reminders,
    has_table_privilege(
        'anon', 'public.care_records', 'SELECT'
    ) AS care_records,
    has_table_privilege(
        'anon', 'public.food_logs', 'SELECT'
    ) AS food_logs;


-- -----------------------------------------------------
-- Test 4: Database View Permissions
-- -----------------------------------------------------
-- Expected:
-- Six views with authenticated SELECT access.
-- No anonymous grants.
-- No unnecessary INSERT, UPDATE, or DELETE grants.

SELECT
    grantee,
    table_name,
    privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
  AND table_name IN (
      'current_pet_foods',
      'owner_dashboard_stats',
      'owner_pet_summary',
      'pet_medical_history',
      'upcoming_appointments',
      'upcoming_reminders'
  )
  AND grantee IN ('anon', 'authenticated')
ORDER BY
    table_name,
    grantee,
    privilege_type;


-- -----------------------------------------------------
-- Test 5: Owner Profile Column Permissions
-- -----------------------------------------------------
-- Expected: SELECT access on six permitted columns.
-- No unnecessary column-level write grants.

SELECT
    column_name,
    privilege_type
FROM information_schema.column_privileges
WHERE table_schema = 'public'
  AND table_name = 'owners'
  AND grantee = 'authenticated'
ORDER BY column_name, privilege_type;


-- -----------------------------------------------------
-- Test 6: Unauthorized Reminder UPDATE
-- -----------------------------------------------------
-- Attempt to modify another owner's reminder.
-- Expected: unauthorized_updates = 0.
-- ROLLBACK prevents permanent changes.

BEGIN;

SET LOCAL ROLE authenticated;

WITH auth_context AS MATERIALIZED (
    SELECT set_config(
        'request.jwt.claim.sub',
        'REPLACE_WITH_TEST_USER_UUID',
        true
    ) AS jwt
),
attempted_update AS (
    UPDATE public.reminders
    SET reminder_title = 'Unauthorized Change'
    WHERE pet_id = 1
      AND (
          SELECT jwt
          FROM auth_context
      ) IS NOT NULL
    RETURNING reminder_id
)
SELECT
    COUNT(*) AS unauthorized_updates
FROM attempted_update;

ROLLBACK;


-- -----------------------------------------------------
-- Test 7: Unauthorized Reminder DELETE
-- -----------------------------------------------------
-- Attempt to delete another owner's reminder.
-- Expected: unauthorized_deletes = 0.
-- ROLLBACK prevents permanent changes.

BEGIN;

SET LOCAL ROLE authenticated;

WITH auth_context AS MATERIALIZED (
    SELECT set_config(
        'request.jwt.claim.sub',
        'REPLACE_WITH_TEST_USER_UUID',
        true
    ) AS jwt
),
attempted_delete AS (
    DELETE FROM public.reminders
    WHERE pet_id = 1
      AND (
          SELECT jwt
          FROM auth_context
      ) IS NOT NULL
    RETURNING reminder_id
)
SELECT
    COUNT(*) AS unauthorized_deletes
FROM attempted_delete;

ROLLBACK;


-- -----------------------------------------------------
-- Test 8: Unauthorized Reminder INSERT
-- -----------------------------------------------------
-- Attempt to create a reminder for another owner's pet.
-- Expected: Row Level Security policy violation.
--
-- Run this section independently.
-- Confirm that the 'Checkup' reminder type exists.

BEGIN;

SET LOCAL ROLE authenticated;

WITH auth_context AS MATERIALIZED (
    SELECT set_config(
        'request.jwt.claim.sub',
        'REPLACE_WITH_TEST_USER_UUID',
        true
    ) AS jwt
)
INSERT INTO public.reminders (
    pet_id,
    reminder_title,
    reminder_type_id,
    due_date
)
SELECT
    1,
    'Unauthorized Test Reminder',
    rt.reminder_type_id,
    DATE '2026-12-20'
FROM public.reminder_types rt
CROSS JOIN auth_context
WHERE rt.type_name = 'Checkup'
  AND auth_context.jwt IS NOT NULL;

ROLLBACK;


-- -----------------------------------------------------
-- Test 9: Unauthorized Appointment INSERT
-- -----------------------------------------------------
-- Attempt to create an appointment for another owner's pet.
-- Expected: Row Level Security policy violation.
--
-- Run this section independently.

BEGIN;

SET LOCAL ROLE authenticated;

WITH auth_context AS MATERIALIZED (
    SELECT set_config(
        'request.jwt.claim.sub',
        'REPLACE_WITH_TEST_USER_UUID',
        true
    ) AS jwt
)
INSERT INTO public.appointments (
    pet_id,
    appointment_title,
    appointment_date,
    status
)
SELECT
    2,
    'Unauthorized Test Appointment',
    TIMESTAMP '2026-12-20 10:00:00',
    'Scheduled'
FROM auth_context
WHERE auth_context.jwt IS NOT NULL;

ROLLBACK;


-- -----------------------------------------------------
-- Important Testing Notes
-- -----------------------------------------------------
--
-- 1. Run each test section independently.
-- 2. Replace the test UUID before execution.
-- 3. Update the pet IDs when rebuilding the database.
-- 4. Protected records must exist for meaningful tests.
-- 5. The simulated user must not own the protected pets.
--
-- UPDATE and DELETE tests:
-- Expected result is 0 affected records.
--
-- INSERT tests:
-- Expected result is an RLS policy violation.
-- A successful INSERT is a failed security test.
-- A successful command with 0 inserted rows is
-- inconclusive and requires investigation.
--
-- Expected INSERT errors abort the transaction.
-- If necessary, run ROLLBACK before another test.
--
-- All write tests use transactions to prevent
-- permanent database modifications.
--
-- These are database-level authorization tests.
-- Actual Supabase API requests must also be tested.
--
-- Never run these tests against production data.
-- -----------------------------------------------------
