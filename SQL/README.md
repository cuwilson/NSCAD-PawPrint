# PawPrint Database

This folder contains the SQL scripts used to create and manage PawPrint's PostgreSQL database hosted on Supabase.

The goal is to maintain the database structure and supporting scripts in GitHub so the application can be rebuilt if the Supabase project needs to be replaced.

## SQL Files

| File | Purpose |
|---|---|
| `creating_tables.sql` | Drops existing PawPrint tables and views, then recreates the database structure and relationships. |
| `views.sql` | Creates the six database views with `security_invoker = true`. |
| `security_policies.sql` | Configures database permissions and Row Level Security policies. |
| `auth_trigger.sql` | Automatically creates an owner profile when a user registers through Supabase Authentication. |
| `seed_lookup_data.sql` | Populates shared reminder types, care record types, and foods without creating duplicates. |
| `sample_user.sql` | Adds Biscuit and Mochi to an existing Auth-linked demonstration account. |
| `authorization_tests.sql` | Contains reusable SQL tests for cross-account access, unauthorized modifications, and database permissions. |
| `insert_data_legacy.sql` | Preserves historical sample data. Incompatible with the current authentication schema; do not execute. |
| `owner_queries.sql` | Example SQL queries for owner-related data. |
| `common_joins.sql` | Example SQL queries demonstrating relationships between tables. |

## Database Structure

PawPrint uses the following primary tables:

- `owners` — Owner profiles linked to Supabase Authentication.
- `pets` — Pet information associated with each owner.
- `appointments` — Scheduled pet appointments.
- `reminders` — Pet care reminders and completion status.
- `care_records` — Medical and care history.
- `food_logs` — Pet food history.

Supporting tables include `foods`, `reminder_types`, and `care_record_types`.

The database also uses several views to simplify retrieving dashboard information.

## Authentication and Security

PawPrint uses Supabase Authentication to manage user accounts and passwords. A PostgreSQL trigger automatically creates an owner profile when a new Auth user registers.

### Row Level Security

Row Level Security (RLS) restricts access to database records based on the authenticated user's identity.

The database uses the following permissions:

- **Owners:** Users can read their own profile.
- **Pets:** Users can read pets belonging to their account.
- **Appointments:** Users can view and create appointments for their pets.
- **Reminders:** Users can view, create, update, and delete reminders for their pets.
- **Medical records:** Users can read medical records belonging to their pets.
- **Food logs:** Users can read food logs belonging to their pets.
- **Lookup tables:** Authenticated users have read-only access to shared food and care categories.

Database views use `security_invoker = true` to respect the underlying table permissions and RLS policies.

The policies and permissions are documented in `security_policies.sql`.

### Authorization Testing

The `authorization_tests.sql` script contains queries for verifying database permissions and Row Level Security (RLS).

The tests cover:

- **Cross-account access:** Verifies that users cannot read another owner's pets, appointments, or reminders.
- **Unauthorized modifications:** Tests whether users can insert, update, or delete records belonging to another owner.
- **Anonymous access:** Checks SELECT permissions for unauthenticated users.
- **View permissions:** Verifies that database views are accessible only to authenticated users with SELECT permissions.
- **Owner profile permissions:** Checks column-level SELECT permissions on the `owners` table.

Run each test separately in the Supabase SQL Editor against a test database. Tests requiring authentication must use a valid test user's UUID and pet IDs belonging to another owner.

Write tests use transactions with `ROLLBACK` to prevent permanent changes. Unauthorized INSERT operations are expected to produce RLS errors.

These tests validate database-level authorization. API-level authorization requires separate testing.

### Remaining Security Work

The security configuration is still being finalized. Remaining work includes testing unauthorized write operations, reviewing database permissions, removing legacy authentication fields, and testing the full password recovery process.

The Vercel deployment remains protected while this work is completed.

## Rebuilding the Database

**Warning:** `creating_tables.sql` deletes existing PawPrint application tables and views before recreating them. Running it against an existing database will permanently delete the affected application data.

For a new or intentionally reset Supabase project:

1. Create a new Supabase project.
2. Open the Supabase SQL Editor.
3. Run `creating_tables.sql` to create the nine application tables and relationships.
4. Run `views.sql` to create the six database views.
5. Run `security_policies.sql` to configure database permissions and Row Level Security policies.
6. Run `auth_trigger.sql` to enable automatic owner profile creation during registration.
7. Run `seed_lookup_data.sql` to populate the shared reminder types, care record types, and foods.
8. Configure the application's environment variables with the new Supabase project URL and publishable key.
9. Create the demonstration account through PawPrint's registration form so the authentication trigger creates its owner profile.
10. Run `sample_user.sql` to add Biscuit and Mochi to the demonstration account.
11. Test login, owner-specific retrieval, appointments, and reminders.
12. Run `authorization_tests.sql` with appropriate test account IDs to verify cross-account access restrictions.

**Recovery testing:** The table, view, security policy, authentication trigger, and sample data scripts have been tested successfully in a separate Supabase project. Both `seed_lookup_data.sql` and `sample_user.sql` were rerun without creating duplicate records.

**Remaining verification:** The complete rebuild sequence has not yet been repeated from an empty database. Application functionality, unauthorized write operations, and API-level permissions still require additional testing.

## Sample User Setup

PawPrint includes a fictional Sample User account for testing and demonstrations. The account contains two pets:

| Pet | Species | Breed |
|---|---|---|
| Biscuit | Dog | Golden Retriever |
| Mochi | Cat | Domestic Shorthair |

### Setup Instructions

1. Configure PawPrint to connect to the Supabase project using its Project URL and publishable key.
2. Open PawPrint and navigate to the registration page.
3. Register using `pawprint.demo@example.com`, or update the email in `sample_user.sql` if using a different address.
4. Provide a first name, last name, and password that meets the application's requirements.
5. Verify that the account appears in Supabase Authentication and that the authentication trigger created its owner profile.
6. Open **Supabase → SQL Editor**.
7. Run `sample_user.sql` to add Biscuit and Mochi to the existing owner profile.
8. Verify that the resulting query returns both pets.
9. Log in to PawPrint using the demonstration account.

### How It Works

When a user registers through PawPrint, the authentication trigger automatically creates an owner profile linked to their Supabase Auth UUID through `owners.auth_user_id`.

The `sample_user.sql` script finds the existing owner profile using the demonstration account's email address and adds Biscuit and Mochi.

The script can be run again without creating duplicate pets. It does not update existing pet information.

### Requirements

- The PawPrint database tables must already exist.
- Required RLS policies and database permissions must be configured.
- The Sample User must already exist in Supabase Authentication and have an owner profile linked through owners.auth_user_id.
- The database must use the updated schema without legacy password and security-answer requirements.

Passwords and authentication secrets are never stored in this script.

See [`sample_user.sql`](sample_user.sql) for the complete setup SQL.

## Future Improvements

- Complete authorization testing for database insert, update, and delete operations.
- Review database grants and permissions, including access to views.
- Remove legacy plaintext password and security-answer columns from the original database.
- Migrate useful historical sample appointments, medical records, and food logs into an Auth-compatible demonstration script.
- Verify password recovery and email confirmation workflows.
- Test the complete database rebuild process from start to finish and verify application functionality.

This documentation will be updated as the application's architecture and security features evolve.