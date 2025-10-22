# AI-Moderated Brainstorm Board - Setup Guide

## Overview

This is a collaborative brainstorming board with AI-powered moderation using Claude. The system clusters ideas, detects overlaps, and ranks ideas by novelty and feasibility.

## Prerequisites

- **Node.js** (v18 or higher)
- **pnpm** package manager
- **PostgreSQL** database
- **Anthropic API Key** for Claude integration

## Quick Start

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Environment Setup

Create a `.env` file in the root directory:

```env
# Database Configuration
DATABASE_URL=postgresql://idea_board:ideaboard@localhost:5432/idea_board

# API Configuration  
PORT=8787
CORS_ORIGIN=http://localhost:5173

# AI Configuration
ANTHROPIC_API_KEY=your_anthropic_api_key_here

# Optional: Admin token for advanced features
ADMIN_TOKEN=your_admin_token_here
```

### 3. Database Setup

#### Option A: Automatic Setup (Recommended)
```bash
pnpm setup:db --execute
```

#### Option B: Manual Setup
1. Create a PostgreSQL database named `idea_board`
2. Create a user `idea_board` with password `ideaboard`
3. Run the SQL from `infra/db/001_init.sql` to create tables

#### Database Reset (if needed)
```bash
pnpm reset:db
```

### 4. Start Development Servers

```bash
pnpm dev
```

This starts both servers:
- **API Server**: http://localhost:8787
- **Web Application**: http://localhost:5173

### 5. Verify Installation

Test the API:
```bash
pnpm test:api
```

## Architecture

### Monorepo Structure
```
├── apps/
│   ├── api/          # Express.js API server
│   └── web/          # React web application
├── packages/
│   └── types/        # Shared TypeScript types
├── infra/
│   └── db/           # Database schema
└── scripts/          # Utility scripts
```

### Technology Stack

**Backend:**
- Express.js with TypeScript
- PostgreSQL with connection pooling
- Zod for request validation
- Anthropic SDK for AI integration

**Frontend:**
- React with TypeScript
- BlockNote for rich text editing
- Vite for development and building

**AI Integration:**
- Headless Claude for idea analysis
- Clustering and overlap detection
- Novelty and feasibility scoring

## Available Commands

### Development
```bash
# Start both API and web servers
pnpm dev

# Start only API server
pnpm dev:api

# Start only web server  
pnpm dev:web
```

### Database
```bash
# Setup database (display SQL)
pnpm setup:db

# Setup database (execute automatically)
pnpm setup:db --execute

# Reset database (drop and recreate)
pnpm reset:db

# Test database schema
pnpm test:db
```

### Testing
```bash
# Test API functionality
pnpm test:api

# Run linting
pnpm lint

# Build all packages
pnpm build
```

## API Endpoints

### Boards
- `POST /boards` - Create a new board
- `GET /boards/:id` - Get board details

### Ideas
- `GET /boards/:id/ideas` - Get ideas, clusters, and overlaps
- `POST /boards/:id/ideas` - Add a new idea
- `POST /ideas/:id/vote` - Vote on an idea

### AI Analysis
- `POST /boards/:id/ai/refresh` - Run AI analysis (rate limited)

### Events
- `GET /boards/:id/events` - Poll for real-time updates

## Features

### Left Rail - Ideas Management
- Add new ideas with tags
- Vote on ideas (up/down)
- View idea scores and metadata
- Real-time updates via polling

### Center - BlockNote Editor
- Rich text editing with BlockNote
- AI-generated digest display
- Collaborative editing capabilities

### Right Rail - AI Analysis Panel
- **Clusters**: Groups of related ideas with summaries
- **Overlaps**: Detection of similar ideas with explanations
- **Scores**: Novelty and feasibility ratings
- **AI Refresh**: Trigger analysis with rate limiting

### Real-time Updates
- Polling every 2 seconds for live updates
- Event-driven architecture
- Optimistic UI updates

## AI Analysis Features

### Clustering
- Groups related ideas automatically
- Generates cluster summaries
- Identifies theme patterns

### Overlap Detection
- Finds similar or duplicate ideas
- Provides similarity scores
- Explains overlap rationale

### Scoring
- **Novelty**: How original/creative the idea is
- **Feasibility**: How practical/implementable the idea is
- Scores range from 0.0 to 1.0

### Rate Limiting
- AI refresh limited to once every 30 seconds per board
- Prevents API abuse and manages costs

## Troubleshooting

### Common Issues

**Database Connection Errors:**
```bash
# Check if PostgreSQL is running
# Verify DATABASE_URL in .env file
# Test connection: pnpm test:db
```

**Port Already in Use:**
```bash
# Kill existing processes
Get-Process | Where-Object {$_.ProcessName -eq "node"} | Stop-Process -Force
```

**Environment Variables Not Loading:**
- Ensure `.env` file is in the root directory
- Check file permissions
- Restart the development servers

**API Test Failures:**
- Verify database is set up: `pnpm setup:db --execute`
- Check API server is running: `pnpm dev:api`
- Test individual endpoints

### Development Tips

1. **Database Changes**: Use `pnpm reset:db` to start fresh
2. **API Testing**: Use `pnpm test:api` to verify functionality
3. **Hot Reload**: Both API and web servers support hot reload
4. **Logs**: Check console output for detailed error messages

## Production Deployment

### Environment Variables
- Set `NODE_ENV=production`
- Use production database URL
- Configure proper CORS origins
- Set secure admin tokens

### Database
- Use managed PostgreSQL service
- Configure connection pooling
- Set up proper backups

### Security
- Never expose API keys in client code
- Use HTTPS in production
- Implement proper authentication
- Rate limit API endpoints

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Verify all prerequisites are installed
3. Test with `pnpm test:api` to isolate issues
4. Check console logs for detailed error messages