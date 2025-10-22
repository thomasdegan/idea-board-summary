# AI-Moderated Brainstorm Board

A collaborative brainstorming platform powered by AI that automatically clusters ideas, detects overlaps, and ranks concepts by novelty and feasibility.

## 🚀 Features

### Core Functionality
- **Real-time Collaboration**: Add ideas, vote, and see updates instantly
- **AI-Powered Analysis**: Automatic clustering, overlap detection, and scoring
- **Rich Text Editing**: BlockNote integration for detailed idea descriptions
- **Smart Organization**: Ideas grouped by themes with AI-generated summaries

### AI Capabilities
- **Clustering**: Groups related ideas automatically with summaries
- **Overlap Detection**: Identifies similar or duplicate concepts
- **Scoring**: Rates ideas on novelty (0-1) and feasibility (0-1)
- **Rate Limited**: AI analysis limited to once per 30 seconds per board

### User Interface
- **Left Rail**: Ideas list with voting and metadata
- **Center**: BlockNote editor for rich text collaboration
- **Right Rail**: AI analysis panel with clusters and overlaps

## 🏗️ Architecture

### Technology Stack
- **Frontend**: React + TypeScript + BlockNote + Vite
- **Backend**: Express.js + TypeScript + PostgreSQL
- **AI**: Anthropic Claude (Messages API)
- **Database**: PostgreSQL with connection pooling
- **Validation**: Zod for type-safe API requests

### Project Structure
```
├── apps/
│   ├── api/              # Express.js API server
│   │   ├── src/
│   │   │   ├── routes/   # API route handlers
│   │   │   ├── modules/  # Business logic
│   │   │   ├── data/     # Database repositories
│   │   │   └── ai/       # AI integration
│   │   └── package.json
│   └── web/              # React web application
│       ├── src/
│       │   ├── features/ # UI components
│       │   ├── api/      # API client
│       │   └── types/   # TypeScript types
│       └── package.json
├── packages/
│   └── types/            # Shared TypeScript definitions
├── infra/
│   └── db/               # Database schema
└── scripts/              # Utility scripts
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v18+)
- pnpm package manager
- PostgreSQL database
- Anthropic API key

### Installation

1. **Clone and install dependencies:**
   ```bash
   git clone <repository-url>
   cd idea-board-summary
   pnpm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your database and API credentials
   ```

3. **Set up the database:**
   ```bash
   pnpm setup:db --execute
   ```

4. **Start development servers:**
   ```bash
   pnpm dev
   ```

5. **Access the application:**
   - Web App: http://localhost:5173
   - API Server: http://localhost:8787

## 📋 Available Commands

### Development
```bash
pnpm dev          # Start both API and web servers
pnpm dev:api      # Start only API server
pnpm dev:web      # Start only web server
```

### Database
```bash
pnpm setup:db              # Display database setup SQL
pnpm setup:db --execute   # Execute database setup automatically
pnpm reset:db             # Drop and recreate all tables
pnpm test:db              # Test database connection and schema
```

### Testing & Quality
```bash
pnpm test:api     # Test API functionality
pnpm lint         # Run ESLint
pnpm build        # Build all packages
```

## 🔌 API Reference

### Boards
- `POST /boards` - Create a new board
- `GET /boards/:id` - Get board details

### Ideas
- `GET /boards/:id/ideas` - Get ideas with clusters and overlaps
- `POST /boards/:id/ideas` - Add a new idea
- `POST /ideas/:id/vote` - Vote on an idea

### AI Analysis
- `POST /boards/:id/ai/refresh` - Run AI analysis (rate limited)

### Real-time Updates
- `GET /boards/:id/events` - Poll for events (2-second intervals)

## 🤖 AI Integration

### Claude Integration
- Uses Anthropic Messages API
- Server-side only (no API keys in browser)
- Structured JSON responses
- 10-second timeout for requests

### Analysis Features
- **Idea Clustering**: Groups related concepts with summaries
- **Overlap Detection**: Finds similar ideas with explanations
- **Scoring System**: Novelty and feasibility ratings
- **Rate Limiting**: Prevents API abuse (30s cooldown per board)

## 🎨 User Interface

### Left Rail - Ideas Management
- Add new ideas with tags
- Vote on ideas (up/down)
- View AI scores and metadata
- Real-time updates

### Center - BlockNote Editor
- Rich text editing capabilities
- AI-generated digest display
- Collaborative editing
- Markdown support

### Right Rail - AI Analysis
- Cluster visualization
- Overlap detection results
- Score breakdowns
- AI refresh controls

## 🔧 Configuration

### Environment Variables
```env
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/idea_board

# Server
PORT=8787
CORS_ORIGIN=http://localhost:5173

# AI
ANTHROPIC_API_KEY=your_api_key_here

# Optional
ADMIN_TOKEN=your_admin_token
```

### Database Schema
- **td_boards**: Board metadata
- **td_ideas**: Ideas with tags and AI scores
- **td_votes**: User votes on ideas
- **td_clusters**: AI-generated idea clusters
- **td_overlaps**: Detected idea overlaps
- **td_events**: Real-time event log

## 🚨 Troubleshooting

### Common Issues

**Database Connection:**
```bash
# Test database connection
pnpm test:db

# Reset database if needed
pnpm reset:db
```

**Port Conflicts:**
```bash
# Kill existing Node processes
Get-Process | Where-Object {$_.ProcessName -eq "node"} | Stop-Process -Force
```

**API Errors:**
```bash
# Test API functionality
pnpm test:api

# Check server logs
pnpm dev:api
```

### Development Tips
1. Use `pnpm test:api` to verify API functionality
2. Check console logs for detailed error messages
3. Use `pnpm reset:db` to start with a clean database
4. Ensure all environment variables are set correctly

## 📚 Documentation

- [Setup Guide](SETUP.md) - Detailed installation instructions
- [Architecture](docs/ARCHITECTURE.md) - System design overview
- [API Reference](docs/API_REFERENCE.md) - Complete API documentation
- [Database Schema](infra/db/001_init.sql) - Database structure

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test with `pnpm test:api`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **BlockNote** for rich text editing
- **Anthropic** for Claude AI integration
- **PostgreSQL** for reliable data storage
- **Express.js** for robust API development