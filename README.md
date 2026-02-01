# Event Invite - Event Invitation SaaS Platform

Production-ready SaaS platform for creating beautiful, customizable event invitations.

## 🚀 Quick Start

### Prerequisites

- Python 3.12+
- Node.js 18+
- PostgreSQL (or Neon)
- Redis (optional, for caching)

### Backend Setup

```bash
# Clone and enter project
cd wedding-invite

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your credentials

# Run migrations
alembic upgrade head

# Seed templates
python -m scripts.seed_templates

# Start server
uvicorn app.main:app --reload
```

### Frontend Setup

```bash
cd admin-dashboard
npm install
npm start
```

## 📁 Project Structure

```
wedding-invite/
├── app/                    # FastAPI Backend
│   ├── api/v1/             # API routes
│   │   ├── auth.py         # Authentication
│   │   ├── events.py       # Event CRUD
│   │   ├── templates.py    # Template gallery
│   │   ├── media.py        # File uploads
│   │   └── public.py       # Public render
│   ├── core/               # Configuration
│   │   ├── config.py       # Settings
│   │   ├── security.py     # JWT/Auth
│   │   └── database.py     # SQLAlchemy
│   ├── models/             # Database models
│   ├── schemas/            # Pydantic schemas
│   └── services/           # Business logic
│       ├── template_renderer.py
│       ├── media_service.py
│       └── email_service.py
├── admin-dashboard/        # Angular 17 Frontend
│   └── src/app/
│       ├── pages/          # UI components
│       ├── services/       # API clients
│       └── guards/         # Route protection
├── templates/              # HTML invitation templates
│   └── wedding/
│       ├── classic-elegant.*
│       ├── modern-minimal.*
│       ├── garden-party.*
│       ├── floral-romance.*
│       └── royal-elegance.*
├── alembic/                # Database migrations
├── scripts/                # Utility scripts
├── Dockerfile              # Production container
├── render.yaml             # Render.com blueprint
└── requirements.txt        # Python dependencies
```

## 🎨 Templates

| Template        | Tier    | Description                     |
| --------------- | ------- | ------------------------------- |
| Classic Elegant | Free    | Gold/cream theme with countdown |
| Modern Minimal  | Free    | Black/white timeline design     |
| Garden Party    | Free    | Sage green split-screen         |
| Floral Romance  | Premium | Pink with animated petals       |
| Royal Elegance  | Premium | Navy/gold ornate design         |

## 🔌 API Endpoints

### Authentication

- `POST /api/v1/auth/register` - Create account
- `POST /api/v1/auth/login/json` - Get tokens
- `POST /api/v1/auth/refresh` - Refresh token

### Events

- `GET /api/v1/events` - List user events
- `POST /api/v1/events` - Create event
- `GET /api/v1/events/{id}` - Get event
- `PATCH /api/v1/events/{id}` - Update event
- `PUT /api/v1/events/{id}/config` - Update config
- `POST /api/v1/events/{id}/publish` - Publish event

### Public

- `GET /api/v1/public/events/{slug}` - Rendered HTML
- `GET /api/v1/public/events/{slug}/preview` - Preview mode

## 🚢 Deployment

### Render.com (Recommended)

1. Fork this repository
2. Create new Blueprint on Render
3. Connect your GitHub repo
4. Configure environment variables
5. Deploy!

### Docker

```bash
docker build -t event-invite .
docker run -p 8000:8000 --env-file .env event-invite
```

## 🔧 Environment Variables

```bash
# Database (Neon PostgreSQL)
DATABASE_URL=postgresql+asyncpg://user:pass@host/db

# Cache (Upstash Redis)
REDIS_URL=redis://default:xxx@host:port

# Storage (Cloudflare R2)
R2_ACCESS_KEY_ID=xxx
R2_SECRET_ACCESS_KEY=xxx
R2_BUCKET=event-invite
R2_ENDPOINT=https://xxx.r2.cloudflarestorage.com

# Email (Resend)
RESEND_API_KEY=re_xxx

# Security
SECRET_KEY=your-secret-key
JWT_SECRET_KEY=your-jwt-secret

# Domain
PLATFORM_DOMAIN=eventinvite.com
CORS_ORIGINS=["http://localhost:4200"]
```

## 📄 License

MIT License - See LICENSE file for details.
