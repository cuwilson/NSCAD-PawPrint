# AD371 Project Progress — PawPrint

## Project Overview

PawPrint is a pet care management application I'm developing using React Native, Expo, TypeScript, PostgreSQL, and Supabase. The goal is to give pet owners one place to manage their pets' information, including appointments, reminders, medical records, and food logs.

The project originally started as a UI/UX prototype for a previous class and has continued to grow as I've learned more about databases, application development, and software architecture.

## My Role

I'm the sole developer of PawPrint, responsible for designing the interface, developing features, managing the database, testing functionality, and maintaining the GitHub repository.

## Work Completed

Throughout AD371, I've focused on improving PawPrint's architecture, functionality, and security.

- **Application Architecture:** Moved database operations into reusable service files to separate data access from the user interface.
- **Authentication:** Integrated Supabase Authentication for registration and login, replacing the original password handling. Added automatic owner profile creation and a password recovery interface.
- **Database Security:** Implemented Row Level Security (RLS) policies to restrict access to owner-specific records. Tested cross-account permissions, including unauthorized reads, inserts, updates, and deletes.
- **Database Recovery:** Updated the SQL scripts and successfully recreated the database in a separate Supabase project. Verified that registration, pet information, appointments, and reminders worked in the rebuilt environment.
- **Application Functionality:** Improved appointment and reminder management, including creating appointments, editing reminders, and marking reminders complete.
- **Reusable Components:** Updated the main and pet dashboards to share appointment and reminder forms, list rows, and details panels. This reduced duplicate code and made the interfaces more consistent.

## Challenges and Solutions

One of the biggest challenges was transitioning from the original database structure to Supabase Authentication while keeping the application functional. I worked through this by updating the database schema, adding authentication triggers, implementing RLS policies, and testing changes in a separate Supabase project.

Another challenge was maintaining consistent functionality between the main dashboard and individual pet dashboards. Instead of duplicating the same features, I created reusable components that adjust their behavior depending on where they're used.

## Key Learnings

This project has helped me better understand how application architecture, database security, and frontend development work together. I've gained experience with Supabase Authentication, PostgreSQL RLS, service-based code organization, and reusable React Native components.

I've also learned the importance of testing changes in an isolated environment, documenting database recovery procedures, and making incremental improvements rather than trying to change everything at once.

## Project Links

- **GitHub Repository:** [NSCAD-PawPrint](https://github.com/cuwilson/NSCAD-PawPrint)
- **Database Documentation:** [SQL README](SQL/README.md)

The web deployment is currently protected while additional security testing and development continue.

