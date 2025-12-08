# Overview

This is a Korean-language administrative management system built with React (frontend) and Express (backend), using MySQL/MariaDB for data persistence. The application provides separate login portals and dashboards for administrators, operational staff, general members, and partner organizations. The system manages job postings, member information, and organizational data with role-based access control.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript for type safety
- Vite as the build tool and development server
- Wouter for lightweight client-side routing (instead of React Router)
- Path aliases configured (@/ for client/src, @shared for shared types)

**UI Component Strategy**
- Radix UI primitives for accessible, unstyled components
- Tailwind CSS v4 for styling with custom design tokens
- shadcn/ui component library following the "new-york" style variant
- Korean fonts: Noto Sans KR and Inter for internationalization
- Custom CSS variables for theming (colors, radius, shadows)

**State Management**
- TanStack Query (React Query) for server state management
- Custom AuthProvider context for authentication state
- localStorage for session persistence (mock implementation)

**Form Handling**
- React Hook Form for form state management
- Hookform resolvers for validation integration
- Zod for schema validation (shared with backend)

**Key Design Patterns**
- Split authentication: `/adm/login` for administrators/operators, `/usr/login` for general members
- Role-based routing: Different dashboard paths based on user type (mb_type)
- Component composition: Reusable UI primitives combined into complex interfaces
- Responsive design: Mobile-first approach with breakpoint-aware components

## Backend Architecture

**Server Framework**
- Express.js with TypeScript
- ES Modules (type: "module" in package.json)
- HTTP server with middleware for JSON parsing and URL encoding

**Database Layer**
- Drizzle ORM for type-safe database queries
- MySQL2 driver for MariaDB connection pooling
- Schema-first approach with TypeScript types generated from Drizzle schemas
- Database migrations in ./migrations directory

**Data Access Pattern**
- Repository pattern implemented in `storage.ts`
- IStorage interface defining data operations
- DatabaseStorage class implementing CRUD operations
- Separation of concerns: routes handle HTTP, storage handles data

**Authentication Strategy**
- User type discrimination: 'A' (admin), 'J' (operator), 'U' (general), 'H' (partner), 'E' (withdrawn)
- Password stored in database (production should use bcrypt hashing)
- Session management through localStorage (client-side for now)
- Login validation against g5_member table

**API Design**
- RESTful endpoints under /api prefix
- JSON request/response format
- Error handling with structured error messages in Korean
- Request logging with timestamps and duration tracking

**Build Process**
- Custom build script using esbuild for server bundling
- Vite for client bundling
- Allowlist for bundled dependencies to reduce cold start time
- Separate dist/public for client and dist for server output

## Database Schema Design

**Primary Tables**

*g5_member* - User authentication and profiles
- Auto-incrementing idx as primary key
- mb_id as unique username
- mb_type for role-based access ('A', 'J', 'U', 'H', 'E')
- mb_unid as sequential member identifier (N + 6 digits)
- mb_appr for approval workflow (N=pending, Y=approved, S=suspended, E=withdrawal)
- Korean address fields with postal code and sigungu code
- Bank account information for payment processing

*g5_job* - Job posting management
- Tracks job listings with employer and work site information
- Date/time fields for work schedules (wfdate, wtdate)
- Location data with latitude/longitude
- Payment information and conditions
- Age, parking, gender, and nationality restrictions
- Status tracking (W=waiting, A=approved, D=deleted)

*g5_code* - System code tables
- Group-based code organization
- Sequential ordering within groups
- Used/unused flag for soft deletion
- Supports dropdowns, categories, and system constants

**Key Relationships**
- g5_job references g5_member via userid and unid
- Code tables referenced by various fields (bank codes, area codes)
- Company hierarchy through comid and custid fields

## External Dependencies

**Database**
- MariaDB hosted at 1.234.38.59:3306
- Database name: monug
- Hardcoded credentials in server/db.ts (should use environment variables in production)
- Connection pooling via mysql2/promise

**Development Tools**
- Replit-specific plugins for development environment
- Runtime error overlay for debugging
- Cartographer and dev banner for Replit IDE integration
- Meta images plugin for OpenGraph tag management

**Third-Party Services**
- Google Fonts CDN for Noto Sans KR and Inter typefaces
- No external authentication providers (local database authentication)
- No payment gateways (stores bank info only)
- No email service integration (future enhancement)

**Notable Packages**
- drizzle-orm and drizzle-zod for database operations
- express-session with connect-pg-simple (configured but using MySQL)
- date-fns for date manipulation
- Various Radix UI component primitives
- lucide-react for iconography

**Build & Development**
- tsx for TypeScript execution in development
- esbuild for production server bundling
- Vite with React plugin for client development
- Tailwind CSS v4 with PostCSS