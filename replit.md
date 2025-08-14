# Xcelerate - AI Social Media Content Management Platform

## Overview

Xcelerate is a full-stack web application designed to help users manage and automate their social media content creation and scheduling. The platform leverages AI to generate content ideas, provides scheduling capabilities, and offers analytics to track post performance. Built with a modern React frontend and Express backend, it features a dark-themed, professional interface optimized for content creators and social media managers.

## User Preferences

Preferred communication style: Simple, everyday language.

## Project Status

**Current State**: Firebase authentication successfully implemented in React app

**Request**: User requested login/signup functionality and confirmed app name should be "Xcelerate" instead of "PostFlow". Firebase authentication with Google OAuth and email/password has been integrated.

**Completed**: 
- Firebase authentication setup with Google and email/password login
- Login and signup pages with dark theme design
- Protected routes requiring authentication
- User profile display and logout functionality
- App rebranded to "Xcelerate"

**Next Steps**: Continue enhancing features and functionality.

## System Architecture

### Frontend Architecture
- **Framework**: React 18+ with TypeScript for type safety and modern development practices
- **Routing**: Wouter for lightweight client-side routing without the overhead of React Router
- **State Management**: TanStack Query (React Query) for server state management, caching, and data synchronization
- **UI Components**: Shadcn/ui component library built on Radix UI primitives for accessibility and customization
- **Styling**: Tailwind CSS with custom CSS variables for theming and responsive design
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework for REST API endpoints
- **Language**: TypeScript with ES modules for modern JavaScript features
- **Database ORM**: Drizzle ORM with PostgreSQL dialect for type-safe database operations
- **Database**: PostgreSQL (configured via Drizzle, expecting Neon Database serverless)
- **Storage Pattern**: Repository pattern with interface-based storage layer for easy testing and swapping implementations

### Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for schema management and migrations
- **Schema Design**: 
  - Users table for authentication and user preferences
  - Posts table for scheduled and published content with engagement metrics
  - Ideas table for AI-generated content suggestions with approval workflow
  - Analytics table for tracking performance metrics over time
- **Session Management**: PostgreSQL sessions using connect-pg-simple for persistent user sessions

### Authentication and Authorization
- **Current State**: Placeholder implementation using default user ID
- **Session Storage**: PostgreSQL-backed sessions ready for authentication integration
- **User Management**: User schema supports username/password authentication and social media account linking

### API Architecture
- **Pattern**: RESTful API design with clear endpoint structure
- **Routes**: Organized by feature area (ideas, scheduling, analytics, settings)
- **Middleware**: Request logging, JSON parsing, and error handling
- **Response Format**: Consistent JSON responses with proper HTTP status codes

### Development and Build System
- **Development**: Vite dev server with hot module replacement and Replit integration
- **Build Process**: Vite for frontend bundling, ESBuild for backend bundling
- **TypeScript**: Strict mode enabled with path aliases for clean imports
- **Code Organization**: Monorepo structure with shared types between frontend and backend

## External Dependencies

### Core Framework Dependencies
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight routing library for React applications
- **express**: Web application framework for Node.js backend

### UI and Design System
- **@radix-ui/react-***: Comprehensive set of accessible UI primitives
- **tailwindcss**: Utility-first CSS framework for styling
- **class-variance-authority**: Utility for creating variant-based component APIs
- **lucide-react**: Icon library with consistent design language

### Database and ORM
- **drizzle-orm**: Type-safe ORM with excellent TypeScript support
- **drizzle-kit**: Database migration and schema management tools
- **@neondatabase/serverless**: PostgreSQL database connection for serverless environments
- **connect-pg-simple**: PostgreSQL session store for Express sessions

### Development Tools
- **vite**: Frontend build tool and development server
- **typescript**: Static type checking and modern JavaScript features
- **esbuild**: Fast JavaScript bundler for backend code
- **@replit/vite-plugin-***: Replit-specific development enhancements

### Utility Libraries
- **date-fns**: Date manipulation and formatting utilities
- **clsx** and **tailwind-merge**: CSS class name manipulation utilities
- **react-hook-form**: Form handling with validation support
- **zod**: Runtime type validation and schema parsing

### Chart and Data Visualization
- **recharts**: Charting library for analytics dashboard
- **embla-carousel-react**: Carousel component for content display

The application is designed to be easily deployable on Replit with automatic database provisioning and includes development-specific tooling for the Replit environment.