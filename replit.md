# SQL Chat Assistant - replit.md

## Overview

This is a full-stack web application that serves as an AI-powered SQL assistant. It provides a chat interface where users can ask natural language questions about a database, and the AI generates SQL queries and executes them against a PostgreSQL database. The application is built with React on the frontend and Express.js on the backend, using modern web technologies for a seamless user experience.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

The application follows a modern full-stack architecture with clear separation between frontend and backend concerns:

- **Frontend**: React-based single-page application built with Vite
- **Backend**: Express.js REST API server
- **Database**: PostgreSQL with Drizzle ORM
- **AI Integration**: OpenAI GPT-4o for natural language to SQL conversion
- **Styling**: Tailwind CSS with shadcn/ui component library

## Key Components

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized builds
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Forms**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js for REST API
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL (configured for Neon serverless)
- **AI Service**: OpenAI API integration for SQL generation
- **Session Management**: Express sessions with PostgreSQL store

### Database Schema
The application includes a demo schema with business-related tables:
- **users**: Authentication and user management
- **departments**: Company departments
- **employees**: Employee information with department relationships
- **clients**: Client/customer information
- **sales**: Sales transactions linking employees and clients
- **chatMessages**: Chat history storage

### Data Flow
1. User submits natural language query through chat interface
2. Frontend sends query to backend API endpoint
3. Backend retrieves database schema information
4. OpenAI API converts natural language to SQL query
5. Generated SQL is executed against PostgreSQL database
6. Results are returned to frontend and displayed in a table format
7. Chat history is stored for future reference

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL connection for serverless environments
- **drizzle-orm**: Type-safe database ORM
- **@tanstack/react-query**: Server state management
- **@radix-ui/***: Headless UI components
- **openai**: OpenAI API client
- **express**: Web framework for Node.js

### Development Tools
- **vite**: Build tool and development server
- **typescript**: Type safety
- **tailwindcss**: Utility-first CSS framework
- **drizzle-kit**: Database migration and introspection tools

## Deployment Strategy

The application is configured for deployment on Replit with the following approach:

### Build Process
- **Development**: `npm run dev` starts both frontend and backend in development mode
- **Production Build**: `npm run build` compiles TypeScript and bundles frontend assets
- **Production Start**: `npm start` runs the compiled server

### Environment Configuration
- **DATABASE_URL**: PostgreSQL connection string (required)
- **OPENAI_API_KEY**: OpenAI API key for AI functionality
- **NODE_ENV**: Environment mode (development/production)

### File Structure
```
├── client/           # Frontend React application
├── server/           # Backend Express application
├── shared/           # Shared TypeScript types and schemas
├── dist/             # Production build output
└── migrations/       # Database migration files
```

### Unique Features
- **Real-time SQL Preview**: Shows generated SQL before execution
- **Query Confidence Scoring**: AI provides confidence levels for generated queries
- **Interactive Results**: Formatted tables with proper data type handling
- **Chat History**: Persistent conversation history with query results
- **Error Handling**: Comprehensive error handling for invalid queries
- **Mobile Responsive**: Optimized for both desktop and mobile usage

The application prioritizes developer experience with hot reloading, TypeScript safety, and clear error messages while providing a production-ready deployment strategy.