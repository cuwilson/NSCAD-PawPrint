
-- -----------------------------------------------------
-- PawPrint Shared Lookup Data
-- -----------------------------------------------------
-- Run after security_policies.sql.
-- Populates shared categories used by the application.
-- Can be rerun without creating duplicates.
-- -----------------------------------------------------

BEGIN;

-- Reminder types
INSERT INTO public.reminder_types (type_name)
VALUES
    ('Vaccination'),
    ('Checkup'),
    ('Medication'),
    ('Food'),
    ('Grooming'),
    ('Equipment'),
    ('Other')
ON CONFLICT (type_name) DO NOTHING;

-- Care record types
INSERT INTO public.care_record_types (type_name)
VALUES
    ('Vaccination'),
    ('Checkup'),
    ('Medication'),
    ('Surgery'),
    ('Dental'),
    ('Lab Work'),
    ('Other')
ON CONFLICT (type_name) DO NOTHING;

-- Foods
INSERT INTO public.foods (
    food_brand,
    food_name,
    food_type,
    species
)
VALUES
    ('Nutrish', 'Indoor Complete Chicken, Lentils & Salmon', 'Dry Food', 'Cat'),
    ('Hill''s Prescription Diet', 'Multicare Urinary Care Dry, Chicken Flavor', 'Prescription Dry Food', 'Cat'),
    ('Hill''s Science Diet', 'Kitten Formula', 'Dry Food', 'Cat'),
    ('Blue Buffalo', 'Large Breed Adult', 'Dry Food', 'Dog'),
    ('Taste of the Wild', 'High Prairie Canine', 'Dry Food', 'Dog')
ON CONFLICT (food_brand, food_name) DO NOTHING;

COMMIT;
