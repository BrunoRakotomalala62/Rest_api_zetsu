# RAPIDO API - REST API Dashboard

## Overview
This is a comprehensive REST API service providing 50+ endpoints across multiple categories including AI, Anime, Downloaders, Image Generation, Random utilities, Temporary Mail, and Tools. The project features a beautiful dashboard interface for exploring and testing all available endpoints.

## Recent Changes (November 11, 2025)
- **Migrated from Vercel to Replit**: Adapted configuration for Replit environment
- **Port Configuration**: Updated from hardcoded port 4000 to dynamic port (5000 default) with 0.0.0.0 binding
- **Dashboard Route Fix**: Corrected /docs route to properly serve dash.html (was looking for non-existent docs.html)
- **Workflow Setup**: Configured api-server workflow to run the Express application
- **Deployment**: Configured autoscale deployment for production use

## Project Architecture

### Structure
```
.
├── api/                   # API endpoint modules organized by category
│   ├── ai/               # AI-powered endpoints (5 endpoints)
│   ├── anime/            # Anime-related content (5 endpoints)
│   ├── downloader/       # Media downloaders (11 endpoints)
│   ├── image generation/ # Image generation APIs (4 endpoints)
│   ├── random/           # Random content generators (14 endpoints)
│   ├── tempmail/         # Temporary email services (4 endpoints)
│   └── tools/            # Utility tools (7 endpoints)
├── web/                  # Frontend static files
│   ├── portal.html       # Landing page
│   ├── dash.html         # API dashboard interface
│   ├── 404.html          # Custom 404 page
│   └── 500.html          # Custom error page
├── index.js              # Main Express server
├── settings.json         # API configuration and branding
└── package.json          # Project dependencies
```

### Key Features
- **No Authentication Required**: Free and open access to all endpoints
- **Rate Limiting**: 100 requests per second per IP
- **CORS Enabled**: Cross-origin requests supported
- **Auto-loading Routes**: Dynamic route discovery from api/ folder
- **Usage Analytics**: Built-in API usage tracking and rankings
- **Beautiful UI**: Modern, responsive dashboard with Tailwind CSS

### API Categories
1. **AI** (5): Gemma, Goody, Grok, TypeGPT, WebPilot
2. **Anime** (5): Anime GIF, Anime Image, Blue Archive, Neko, Waifu
3. **Downloader** (11): Facebook, Instagram, Pinterest, Spotify, Threads, TikTok, X, YouTube (multiple versions)
4. **Image Generation** (4): Flux Pro, Fotor, Magic Studio, Pollinations
5. **Random** (14): Advice, Blue Lock, Cat Facts/Images, Cosplay, Dog Images, Genshin, Honkai, Jokes, Quiz, Quotes, Recipes, Shoti, Wuwa
6. **Tempmail** (4): Email generation and inbox management
7. **Tools** (7): Background Remover, Catbox Uploader, Colorizer, Pastebin, Photo Restoration, Screenshot, Upscale

## Technology Stack
- **Backend**: Node.js + Express.js
- **Frontend**: HTML5 + Tailwind CSS (via CDN)
- **Rate Limiting**: express-rate-limit
- **Media Processing**: Jimp, @napi-rs/canvas
- **Web Scraping**: Cheerio, Axios
- **Other**: Chalk (logging), CORS, Body-parser

## Environment Configuration
- **PORT**: Server port (default: 5000, auto-configured by Replit)
- **HOST**: Binds to 0.0.0.0 for Replit compatibility

## Routes
- `/` - Landing page (portal.html)
- `/docs` - API Dashboard (dash.html)
- `/settings.json` - API configuration
- `/api/info` - List all available endpoints
- `/api/rankings` - Top 10 most-used APIs
- `/api/*` - Dynamic API endpoints (50+ routes)

## Development Notes
- All API modules must export `meta` object and `onStart` function
- Routes are auto-discovered from `/api` folder structure
- Custom operator branding configured in settings.json
- Dashboard uses CDN Tailwind CSS (consider PostCSS for production optimization)

## User Preferences
- Modern, clean UI design preferred
- No authentication barriers for ease of use
- Comprehensive documentation through interactive dashboard
- All APIs accessible via simple GET requests (mostly)

## Migration Notes
This project was successfully migrated from Vercel to Replit with the following changes:
1. Port binding updated to use environment variable with 0.0.0.0 host
2. Fixed static file routing (docs.html → dash.html)
3. Configured Replit workflow for continuous running
4. Set up autoscale deployment configuration
