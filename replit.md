# Notion-like Workspace Application

## Overview
This is a full-stack TypeScript application that provides a Notion-like workspace management system with pages, boards (Kanban), databases, and collaborative features. Built with React, Express, PostgreSQL, and modern web technologies.

## Architecture
- **Frontend**: React with TypeScript, Vite build system, Tailwind CSS, Radix UI components
- **Backend**: Express.js with TypeScript, RESTful APIs
- **Database**: PostgreSQL with Drizzle ORM for schema management
- **Authentication**: Built-in user authentication system
- **Real-time**: WebSocket support for collaborative features

## Key Features
- **Pages**: Rich text editor with blocks (text, headings, lists, callouts, code, etc.)
- **Boards**: Kanban-style board management with cards, lists, and drag-and-drop
- **Databases**: Structured data management with custom properties
- **Workspaces**: Multi-tenant workspace support with member management
- **Comments**: Commenting system for pages, blocks, and cards
- **File Attachments**: Support for file uploads and attachments
- **Activity Tracking**: Comprehensive activity logging

## Recent Changes
- **September 24, 2025**: Successfully imported GitHub project and configured for Replit environment
  - Installed all npm dependencies (516 packages)
  - Fixed TypeScript configuration and LSP diagnostic errors
  - Set up PostgreSQL database with Drizzle ORM schema
  - Enabled AUTH_DISABLED mode for local development
  - Configured development workflow on port 5000 with proper host settings
  - Set up deployment configuration for autoscale production deployment
  - Verified application functionality with working API endpoints

## Project Structure
```
├── client/           # React frontend application
│   ├── src/
│   │   ├── components/  # UI components (editor, kanban, database, etc.)
│   │   ├── pages/       # Main application pages
│   │   ├── hooks/       # Custom React hooks
│   │   ├── lib/         # Utility libraries and configurations
│   │   └── types/       # TypeScript type definitions
│   └── index.html       # HTML entry point
├── server/           # Express backend
│   ├── index.ts         # Main server entry point
│   ├── routes.ts        # API route definitions
│   ├── vite.ts          # Vite middleware setup
│   ├── db.ts            # Database connection
│   └── replitAuth.ts    # Authentication setup
├── shared/           # Shared code between client and server
│   └── schema.ts        # Database schema definitions
├── package.json      # Dependencies and scripts
├── vite.config.ts    # Vite configuration
├── drizzle.config.ts # Database configuration
└── tsconfig.json     # TypeScript configuration
```

## Development Workflow
- **Port**: Application runs on port 5000 (frontend and backend combined)
- **Database**: PostgreSQL with environment variables configured
- **Hot Reload**: Vite provides fast hot module replacement
- **TypeScript**: Full TypeScript support with strict type checking

## Database Schema
The application uses a comprehensive PostgreSQL schema with:
- User management and authentication
- Workspace and member management
- Page and block system for rich content
- Board and card system for Kanban functionality
- Database and entry system for structured data
- Comment and attachment systems
- Activity logging

## Environment Configuration
- NODE_ENV: Set to 'development' for dev mode
- DATABASE_URL: PostgreSQL connection string (configured)
- PORT: Server port (defaults to 5000)

## Deployment
- **Target**: Autoscale deployment for serverless scaling
- **Build**: npm run build (Vite + esbuild)
- **Start**: npm start for production mode