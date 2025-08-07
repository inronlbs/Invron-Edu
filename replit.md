# Overview

Invron Labs is a comprehensive educational management platform designed for modern AI, Robotics, and Computer Science education. The application serves as a student management and resource sharing platform that connects teachers, administrators, and students in an integrated learning environment. The platform facilitates course management, resource sharing, user administration, and educational content delivery across three core subjects: AI, Robotics, and Computer Science.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The frontend is built using React with TypeScript, leveraging Vite as the build tool and development server. The application follows a component-based architecture using:

- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Framework**: Radix UI primitives with custom shadcn/ui components for consistent design
- **Styling**: Tailwind CSS with CSS variables for theming and responsive design
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

The frontend implements a role-based interface that adapts based on user permissions (admin, teacher, student), with protected routes and conditional feature access.

## Backend Architecture
The backend follows a REST API architecture built on Express.js with TypeScript:

- **Server Framework**: Express.js with custom middleware for logging, error handling, and authentication
- **Database Layer**: Drizzle ORM for type-safe database operations with PostgreSQL
- **File Handling**: Multer middleware for file uploads with configurable storage and validation
- **API Structure**: Modular route organization with separate concerns for authentication, resource management, and user operations

The backend implements a storage abstraction layer that provides a clean interface for all database operations, making the system maintainable and testable.

## Authentication System
The application uses Replit's OpenID Connect (OIDC) authentication system:

- **Authentication Provider**: Replit OIDC with Passport.js strategy
- **Session Management**: Express sessions with PostgreSQL session store for persistence
- **Authorization**: Role-based access control (RBAC) with three user roles: admin, teacher, and student
- **Security**: HTTP-only cookies, CSRF protection, and secure session configuration

## Database Design
The system uses PostgreSQL with a well-structured schema supporting:

- **User Management**: Comprehensive user profiles with role-based permissions and educational metadata
- **Course System**: Full course lifecycle management with instructor assignments and enrollment tracking
- **Resource Library**: Multi-format content storage with categorization, metadata, and access control
- **Session Storage**: Mandatory Replit Auth session persistence table

The database schema supports three subject areas (AI, Robotics, Computer Science) with appropriate categorization and filtering capabilities.

## File Management System
The platform implements a robust file handling system:

- **Upload System**: Multer-based file upload with configurable storage directory
- **File Validation**: Type checking, size limits (50MB), and format restrictions
- **Supported Formats**: PDF, DOC, DOCX, MP4, AVI, MOV, TXT, and MD files
- **Storage Strategy**: Local filesystem storage with unique filename generation to prevent conflicts

# External Dependencies

## Database Infrastructure
- **Neon Database**: Serverless PostgreSQL database with connection pooling
- **Drizzle ORM**: Type-safe database operations with schema migrations
- **connect-pg-simple**: PostgreSQL session store for Express sessions

## Authentication Services
- **Replit Authentication**: OIDC-based authentication system
- **Passport.js**: Authentication middleware with OpenID Connect strategy
- **openid-client**: OpenID Connect client library for token management

## UI and Styling
- **Radix UI**: Comprehensive primitive component library for accessibility
- **shadcn/ui**: Pre-built component system with consistent design patterns
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **Lucide React**: Icon library for consistent iconography

## Development Tools
- **Vite**: Fast build tool and development server with hot module replacement
- **TypeScript**: Static type checking across the entire application
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind CSS and Autoprefixer

## Content Management
- **Multer**: File upload middleware with validation and storage management
- **React Hook Form**: Form state management with validation
- **Zod**: Schema validation for type-safe data handling
- **TanStack Query**: Server state management with caching and synchronization