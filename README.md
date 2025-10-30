# MySQL Web Code Editor

A minimalist web-based code editor for writing and executing MySQL queries with syntax highlighting, autocomplete, and a clean TUI-style design.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-19-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue)
![Vite](https://img.shields.io/badge/Vite-7-purple)

## Features

- **TUI-Style Design** - Monochrome terminal-inspired interface
- **SQL Syntax Highlighting** - Powered by CodeMirror 6
- **150+ Autocomplete Commands** - MySQL keywords, functions, and data types
- **Real-time Query Execution** - Connect to your MySQL API backend
- **Table & Text Output** - Displays both SELECT results and query status messages
- **Server Configuration** - Easy backend API connection setup
- **Docker Ready** - Production-ready containerization

## Prerequisites

This frontend application requires a backend API server that accepts MySQL queries. The backend must expose:

- **Endpoint**: `POST /api/v1/execute`
- **Request**: `{ "query": "SELECT * FROM users;" }`
- **Response**:
  ```json
  {
    "success": true,
    "output": "MySQL CLI-style output with tables",
    "execution_time_ms": 45,
    "error": ""
  }
  ```

## Quick Start

### Local Development

```bash
# 1. Clone the repository
git clone <repository-url>
cd MySQL_WebCodeEditor

# 2. Install dependencies
npm install

# 3. Configure backend URL (optional)
cp .env.example .env
# Edit .env and set VITE_DEFAULT_API_URL=http://your-backend:8080

# 4. Start development server
npm run dev
# Opens http://localhost:3000

# 5. Configure backend in UI
# Click "Settings" and enter your backend API URL
```

### Production Build

```bash
# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

## Technology Stack

- **React 19** - UI framework
- **TypeScript 5.9** - Type safety
- **Vite 7** - Build tool and dev server
- **CodeMirror 6** - Code editor component
- **CSS Variables** - Theming and styling

## Project Structure

```
MySQL_WebCodeEditor/
├── src/
│   ├── components/       # React components
│   │   ├── Editor/       # CodeMirror editor wrapper
│   │   ├── TabManager/   # Multi-tab management
│   │   ├── ResultsPanel/ # Query results display
│   │   ├── History/      # Query history sidebar
│   │   ├── SavedQueries/ # Saved queries sidebar
│   │   └── Settings/     # Server connection settings
│   ├── services/         # API services
│   ├── hooks/            # Custom React hooks
│   ├── types/            # TypeScript types
│   ├── styles/           # CSS styles
│   └── utils/            # Utility functions
├── public/               # Static assets
└── CLAUDE.md             # Development guide for Claude Code
```

## Docker Deployment

### Build Docker Image

```bash
# Build the image
docker build -t mysql-web-editor .

# Run the container
docker run -d \
  --name mysql-editor \
  -p 3000:80 \
  mysql-web-editor

# Access at http://localhost:3000
```

### Deploy to DocPloy

1. Push your code to a Git repository
2. Connect repository to DocPloy
3. Configure deployment:
   - **Build Command**: `docker build -t mysql-editor .`
   - **Port**: `80`
4. Deploy and access via provided URL

### Deploy to VPS

```bash
# On your server
git clone <repository-url>
cd MySQL_WebCodeEditor

# Build and run
docker build -t mysql-editor .
docker run -d \
  --name mysql-editor \
  --restart unless-stopped \
  -p 80:80 \
  mysql-editor

# Optional: Set up nginx reverse proxy
# Add SSL with Let's Encrypt
```

## Configuration

### Backend API URL

Configure the MySQL backend API in two ways:

1. **Environment Variable** (build-time):
   ```bash
   VITE_DEFAULT_API_URL=http://your-backend:8080
   ```

2. **Settings UI** (runtime):
   - Click "Settings" button
   - Enter API Server URL
   - Saved in browser localStorage

### Keyboard Shortcuts

- `Cmd/Ctrl + Enter` - Execute current query

## Design Principles

- **TUI-Style** - Terminal user interface aesthetics
- **Monochrome** - Grayscale color palette
- **No animations** - Instant visual feedback
- **Professional** - Clean, developer-focused design
- **Typography** - JetBrains Mono for all text

## Browser Support

- Chrome/Edge 88+
- Firefox 78+
- Safari 14+

## License

MIT License - see LICENSE file for details

## Contributing

Contributions are welcome! Please read the CLAUDE.md file for development guidelines.

## Production Checklist

- [ ] Backend API server is running and accessible
- [ ] CORS is configured on backend to allow frontend origin
- [ ] Frontend is built with `npm run build`
- [ ] Docker image is tested locally
- [ ] Environment variables are set correctly
- [ ] Reverse proxy/SSL is configured (for HTTPS)

## Troubleshooting

### Cannot connect to API server

1. Check backend is running: `curl http://your-backend:8080/api/v1/execute`
2. Verify CORS headers allow your frontend origin
3. Check firewall rules allow connections
4. Ensure correct URL in Settings (no trailing slash)

### Queries timeout

1. Increase timeout in Settings (default: 30000ms)
2. Check backend processing time
3. Optimize slow MySQL queries

## Architecture

```
┌─────────────────┐      HTTP POST       ┌──────────────────┐
│  React Frontend │ ───────────────────► │  Backend API     │
│  (This project) │      /api/v1/execute │  (Your server)   │
│                 │ ◄─────────────────── │                  │
│  - CodeMirror   │    JSON Response     │  - MySQL Client  │
│  - SQL Parser   │                      │  - Query Engine  │
└─────────────────┘                      └──────────────────┘
```

## Notes

- Frontend stores settings in browser `localStorage`
- No authentication implemented (add in backend if needed)
- All queries are sent directly to backend API
- Parser handles MySQL CLI-style ASCII table output
