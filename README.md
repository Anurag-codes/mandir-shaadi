# Shaadi - Matrimony Platform

A full-stack matrimony platform with Django REST backend, React frontend, and real-time WebSocket chat.

## Features

- **User Authentication** — Register, login, JWT-based auth with token refresh
- **Profile System** — 30+ fields covering personal, professional, and family details
- **Discovery** — Swipe deck or grid view with advanced filters (age, height, religion, location, etc.)
- **Matching** — Send interests with a message, accept/reject, auto-create matches
- **Real-time Chat** — WebSocket-powered messaging with typing indicators and read receipts
- **Photo Management** — Up to 6 photos per profile with primary photo selection
- **Flutter-ready APIs** — All APIs documented at `/api/docs/`

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Django 4.2, Django REST Framework 3.15 |
| Auth | JWT (djangorestframework-simplejwt) |
| Real-time | Django Channels 4.1 + Redis |
| Database | PostgreSQL 15 |
| Task Queue | Celery + Redis |
| Frontend | React 18 + Vite |
| Styling | TailwindCSS 3.4 |
| State | Redux Toolkit |
| Animations | Framer Motion 11 |

## Prerequisites

- Python 3.11+
- Node.js 20+
- PostgreSQL 15+
- Redis 7+

## Local Setup (without Docker)

### Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env
# Edit .env with your database and Redis credentials

# Create PostgreSQL database
# psql -U postgres
# CREATE USER shaadi_user WITH PASSWORD 'shaadi_password';
# CREATE DATABASE dating_db OWNER shaadi_user;

# Run migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Run development server (with ASGI for WebSockets)
daphne -p 8000 config.asgi:application
```

### Frontend

```bash
cd frontend

npm install

# Copy env file
cp .env.example .env
# Set VITE_API_URL=http://localhost:8000 if needed

npm run dev
# Runs on http://localhost:3000
```

## Docker Setup (recommended)

```bash
# Copy env file
cp backend/.env.example backend/.env
# Edit backend/.env — set DB_PASSWORD, SECRET_KEY, etc.

# Build and start all services
docker compose up --build

# Run migrations (first time)
docker compose exec backend python manage.py migrate

# Create superuser
docker compose exec backend python manage.py createsuperuser
```

Services start on:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Docs (Swagger)**: http://localhost:8000/api/docs/
- **Admin Panel**: http://localhost:8000/admin/

## Environment Variables

```env
# Django
SECRET_KEY=your-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Database
DB_NAME=dating_db
DB_USER=shaadi_user
DB_PASSWORD=shaadi_password
DB_HOST=localhost
DB_PORT=5432

# Redis
REDIS_URL=redis://localhost:6379/0

# JWT Token lifetimes (minutes/days)
ACCESS_TOKEN_LIFETIME=60
REFRESH_TOKEN_LIFETIME=7

# CORS
CORS_ALLOWED_ORIGINS=http://localhost:3000
```

## API Overview

All endpoints are prefixed with `/api/v1/`.

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register/` | Register new user |
| POST | `/auth/login/` | Login, returns JWT tokens |
| POST | `/auth/logout/` | Blacklist refresh token |
| POST | `/auth/token/refresh/` | Refresh access token |
| GET/PATCH | `/auth/me/` | Get/update current user |
| POST | `/auth/change-password/` | Change password |

### Profiles
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST/PATCH | `/profiles/me/` | Own profile |
| GET | `/profiles/` | Browse profiles (filterable) |
| GET | `/profiles/<user_id>/` | View a profile |
| POST | `/profiles/photos/upload/` | Upload photo |
| DELETE | `/profiles/photos/<id>/delete/` | Delete photo |
| POST | `/profiles/photos/<id>/set-primary/` | Set primary photo |

**Filter params**: `age_min`, `age_max`, `height_min`, `height_max`, `religion`, `marital_status`, `education`, `city`, `state`, `diet`, `manglik`, `is_premium`

### Matching
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/matching/discover/` | Discover new profiles (supports same filters) |
| POST | `/matching/like/` | Send interest to a user |
| GET | `/matching/likes/received/` | Pending received likes |
| GET | `/matching/likes/sent/` | Sent likes with status |
| POST | `/matching/likes/<id>/respond/` | Accept or reject a like |
| GET | `/matching/matches/` | All confirmed matches |

### Chat
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/chat/conversations/` | All conversations |
| GET | `/chat/conversations/<id>/messages/` | Message history |
| POST | `/chat/conversations/<id>/send/` | Send a message |
| POST | `/chat/conversations/<id>/read/` | Mark messages as read |

### WebSocket
```
ws://localhost:8000/ws/chat/<conversation_id>/?token=<access_token>
```

Message format:
```json
{ "type": "message", "content": "Hello!" }
{ "type": "typing", "is_typing": true }
```

## Project Structure

```
mandir-shaadi/
├── backend/
│   ├── apps/
│   │   ├── accounts/       # User auth (register, login, JWT)
│   │   ├── profiles/       # Profile CRUD, photos, filters
│   │   ├── matching/       # Likes, discover, matches
│   │   └── chat/           # Conversations, messages, WebSocket
│   ├── config/
│   │   ├── settings/       # base.py / development.py / production.py
│   │   ├── asgi.py         # ASGI + WebSocket routing
│   │   └── urls.py         # Root URL configuration
│   ├── requirements.txt
│   ├── Dockerfile
│   └── manage.py
├── frontend/
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   │   ├── common/     # Navbar, ProtectedRoute, Loader
│   │   │   ├── chat/       # ChatWindow, MessageBubble
│   │   │   ├── matching/   # SwipeDeck, LikeModal
│   │   │   ├── profile/    # ProfileCard
│   │   │   └── filters/    # FilterPanel
│   │   ├── hooks/          # useAuth, useWebSocket
│   │   ├── pages/          # Route-level page components
│   │   ├── services/       # Axios API services
│   │   └── store/          # Redux slices
│   ├── package.json
│   └── vite.config.js
└── docker-compose.yml
```

## Flutter Integration

The backend APIs are fully Flutter-compatible. Use the Swagger docs at `/api/docs/` for endpoint specifications. Key notes:
- Store JWT tokens securely using `flutter_secure_storage`
- Refresh tokens via `POST /api/v1/auth/token/refresh/`
- WebSocket connection requires the access token in the query string: `?token=<access_token>`
- All endpoints return consistent pagination: `{ count, next, previous, results }`

## License

MIT
