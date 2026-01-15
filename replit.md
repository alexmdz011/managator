# Managator - Rental Property Management SaaS

## Overview

Managator is a multi-tenant rental property management SaaS platform. It provides a comprehensive solution for managing properties, units, tenants, maintenance requests, and vendor relationships. The application supports multiple user roles (superadmin, manager, owner, vendor, tenant) with role-based access control and dedicated portal dashboards for each user type.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state caching and synchronization
- **Styling**: Tailwind CSS v4 with CSS variables for theming
- **UI Components**: shadcn/ui component library (New York style variant) with Radix UI primitives
- **Build Tool**: Vite for development and production builds
- **Theme Support**: Dark/light mode with system preference detection

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ESM modules
- **API Pattern**: RESTful JSON API with `/api` prefix
- **Session Management**: Express-session with connect-pg-simple for PostgreSQL session storage
- **Authentication**: Session-based auth with bcrypt password hashing

### Data Storage
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM with drizzle-zod for schema validation
- **Schema Location**: `shared/schema.ts` contains all table definitions
- **Migrations**: Drizzle Kit for schema migrations (`npm run db:push`)

### Authentication & Authorization
- Session-based authentication stored in PostgreSQL
- Role-based access control with five user roles: superadmin, manager, owner, vendor, tenant
- Protected routes require authentication middleware
- Role-specific middleware for restricting access to certain endpoints

### Project Structure
```
├── client/           # React frontend application
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── pages/       # Route page components
│   │   ├── lib/         # Utilities, API hooks, auth context
│   │   └── hooks/       # Custom React hooks
├── server/           # Express backend
│   ├── index.ts      # Server entry point
│   ├── routes.ts     # API route definitions
│   ├── storage.ts    # Database access layer
│   └── db.ts         # Database connection
├── shared/           # Shared code between client/server
│   └── schema.ts     # Drizzle database schema
└── migrations/       # Database migration files
```

### Key Design Patterns
- **Shared Schema**: Database types and validation schemas are shared between frontend and backend
- **Storage Interface**: `IStorage` interface abstracts database operations for testability
- **Query Hooks**: Custom React Query hooks in `client/src/lib/api.ts` for data fetching
- **Layout Component**: Consistent page layout with sidebar navigation

## External Dependencies

### Database
- PostgreSQL database (connection via `DATABASE_URL` environment variable)
- Drizzle ORM for type-safe database queries
- connect-pg-simple for session persistence

### UI/Frontend Libraries
- Radix UI primitives for accessible components
- Recharts for data visualization
- Embla Carousel for carousel functionality
- react-day-picker for calendar components
- cmdk for command palette

### Development Tools
- Vite with React plugin for hot module replacement
- Tailwind CSS v4 with @tailwindcss/vite plugin
- TypeScript for type safety
- esbuild for production server bundling

### Replit-Specific Integrations
- @replit/vite-plugin-runtime-error-modal for error display
- @replit/vite-plugin-cartographer for code mapping (dev only)
- @replit/vite-plugin-dev-banner for development indicators
- Custom meta images plugin for OpenGraph tags with Replit deployment URLs

## Demo Accounts

The following demo accounts are available for testing (password: `mngtr321`):
- superadmin@demo.com (SuperAdmin role)
- owner@demo.com (Owner role)
- manager@demo.com (Manager role)
- tenant@demo.com (Tenant role)
- vendor@demo.com (Vendor role)

## Modules

### Amenities Module
Property-level amenities that can be configured per property. Features:
- Name, location, open hours, rules, notes
- Booking requirement flag (requires_booking)
- Paid amenity flag (is_paid)
- Active/inactive status
- Show in tenant portal toggle
- API: `/api/amenities` (CRUD operations)
- Manager Portal: `/manager/amenities`

### Parking Module
Property-level parking spaces with assignment capability. Features:
- Unique label per parking space
- Type: covered, uncovered, garage
- EV charger availability flag
- Status: available, assigned, inactive
- Tenant assignment (future feature)
- API: `/api/parking` (CRUD operations)
- Manager Portal: `/manager/parking`

### Storage Module
Property-level storage units that can be assigned to leases. Features:
- Label (unique identifier within property)
- Size: small, medium, large
- Monthly rate (in cents)
- Status: available, assigned, inactive
- Tenant assignment (via lease_resources table)
- Notes field for additional information
- API: `/api/storage` (CRUD operations)
- Manager Portal: `/manager/storage`

### Lease Resources
Link parking spaces and storage units to leases. Features:
- Many-to-many relationship between leases and resources
- Resource types: parking, storage
- Monthly amount tracking for billing
- Automatic status update when assigned to lease

### Assets Module
Track property and unit-level assets with maintenance history. Features:
- Name, category (Appliance, HVAC, Plumbing, Electrical, Fixture, Other)
- Linked to property (required) and unit (optional)
- Serial number, model, manufacturer fields
- Condition tracking (Excellent, Good, Fair, Poor, Needs Repair)
- Status: Active, Inactive, In Maintenance, Retired
- Purchase date and cost tracking
- Warranty expiry date
- Maintenance history with vendor and cost tracking
- API: `/api/assets` (CRUD), `/api/assets/:id/history` (maintenance records)
- Manager Portal: `/manager/assets`

### Vendors Module
Manage maintenance vendors and contractors. Features:
- Company name, contact name, email, phone
- Address field
- Service types (Plumbing, Electrical, HVAC, etc.)
- Hourly rate tracking
- Internal/External vendor classification
- Active/Inactive status
- API: `/api/vendors` (CRUD operations)
- Manager Portal: `/manager/vendors`

### Maintenance Module
Enhanced maintenance request management with workflow. Features:
- Status workflow: New → Assigned → Scheduled → Closed
- Priority levels: Low, Medium, High, Emergency
- Linked to property and unit
- Vendor assignment with assignment notes
- Scheduled date for work
- Completed date and cost tracking on closure
- Filtering by status tabs, property, and priority
- API: `/api/maintenance` (CRUD operations)
- Manager Portal: `/manager/maintenance`

### Announcements Module
Post and schedule announcements for tenants with targeting options. Features:
- Title and content for announcements
- Target types: All tenants, specific property, specific floor
- Scheduling with start date/time and optional end date/time
- Recurring announcements (select days of week)
- Status: Draft, Active, Archived
- API: `/api/announcements` (CRUD operations)
- Manager Portal: `/manager/announcements`

### Inspections Module
Property and unit inspections with checklist and photo documentation. Features:
- Inspection types: Move-in, Routine, Move-out
- Status workflow: Scheduled → In progress → Completed
- Linked to property (required) and unit (optional)
- Assignable to managers/superadmins
- Template-based checklist (Kitchen, Bath, Living, Bedroom, Entry, Balcony)
- Each checklist item can be: Pending, OK, or Needs Attention
- Optional notes per checklist item
- Photo attachments with captions
- Overall notes/summary section
- Create maintenance requests from items needing attention
- Filter by property, status, and date range
- API: `/api/inspections` (CRUD), `/api/inspections/:id/items`, `/api/inspections/:id/photos`
- Manager Portal: `/manager/inspections`

### Violations Module
Track property and tenant violations. Features:
- Title and detailed description
- Linked to property (required), unit (optional), and tenant (optional)
- Date issued tracking
- Status: Open, Resolved
- Attachments support (array of URLs)
- API: `/api/violations` (CRUD operations)
- Manager Portal: `/manager/violations`

### Complaints Module
Manage tenant-submitted complaints. Features:
- Categories: Noise, Neighbor, Maintenance, Billing, Other
- Priority levels: Low, Normal, High
- Status workflow: New → In Progress → Resolved
- Linked to tenant (required), property (required), and unit (optional)
- Internal notes for staff (not visible to tenants)
- Attachments support (array of URLs)
- API: `/api/complaints` (CRUD operations)
- Tenant role can create complaints via POST /api/complaints
- Manager Portal: `/manager/complaints`

### SuperAdmin Portal
Complete system administration portal for platform-level management (sidebar-free design). Features:
- **Systems Management**: Create, view, edit, and delete tenant systems/organizations
  - System name and URL-friendly slug
  - Plan types: Trial or Standard
  - Status: Active, Suspended, Cancelled
  - Configurable limits (max properties, max users)
  - Settings button opens detailed system configuration sheet
- **System Settings Sheet**: Click the settings icon on any system to configure:
  - **General Tab**: System name, default theme (light/dark/system), plan type, property/user limits
  - **Modules Tab**: Enable/disable individual modules per system
  - **Organization Tab**: Organization name, address, phone, email
  - **Billing Tab**: Assign subscription package, manage status
- **Subscription Packages**: Create and manage subscription packages
  - Package name and description
  - Max units limit
  - Enabled modules selection (limit which modules are available)
  - Monthly and yearly pricing (stored in cents)
  - Active/inactive status
- **Module Configuration**: Enable/disable modules per system
  - Available modules: properties, units, tenants, leases, maintenance, vendors, amenities, parking, assets, inspections, violations, complaints, announcements, showings, applications, terminations, tasks, payments, expenses
  - Toggle switches for each module
- **User Impersonation**: Search and impersonate users for support purposes
  - User search by name or email
  - Secure impersonation with required reason
  - Audit logging of all impersonation sessions
  - Yellow banner indicator when impersonating
  - Quick exit button to stop impersonation
- API: `/api/superadmin/systems`, `/api/superadmin/users`, `/api/superadmin/impersonate`, `/api/superadmin/packages`
- SuperAdmin Portal: `/superadmin`

## Notes and TODOs

### Email Service
Password reset emails are sent via SendGrid integration. The email service is configured in `server/email.ts` using Replit's SendGrid connector. If email sending fails, the reset code is logged to the server console as a fallback.

### User Registration
Public user registration is disabled. All users must be created by administrators via:
- SuperAdmin portal's user management
- POST /api/admin/users endpoint (requires superadmin role)