# Food Management & Sustainability Platform

A full-stack web app for managing food inventory, logging daily consumption, and reducing food waste. Built around **SDG 2 (Zero Hunger)** and **SDG 12 (Responsible Consumption)**.

## Features

- User registration and login (JWT)
- Inventory management with expiry alerts
- Daily consumption logging and weekly summaries
- Sustainability resources and recommendations
- NourishBot chat assistant
- AI helpers: consumption analysis, meal optimization, expiry risk, waste estimation, image OCR
- Admin analytics (staff only)

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, shadcn-ui
- **Backend:** Django 5.1, Django REST Framework, SimpleJWT, SQLite

## Setup

### Backend

```bash
cd backend

python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS / Linux

pip install -r requirements.txt

python manage.py migrate
python manage.py seed_data         # adds sample food items + resources
python manage.py createsuperuser   # optional, for admin pages

python manage.py runserver
```

Runs at `http://localhost:8000`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Runs at `http://localhost:5173`.

## Configuration

Both apps read from a `.env` file:

- `backend/.env` — secret key, debug flag, allowed hosts, CORS origins, database, JWT lifetimes
- `frontend/.env` — `VITE_API_URL` (defaults to `http://localhost:8000/api`)

The committed values are development defaults. For deployment, set `DEBUG=False` and provide your own `SECRET_KEY`.

## Checks

```bash
cd backend
python manage.py check

cd ../frontend
npm run lint
npm run build
```

## API

All endpoints are prefixed with `/api`. Everything except register, login, and token refresh needs an `Authorization: Bearer <access_token>` header.

Routes are defined in `backend/api/urls.py`. List routes are paginated (`PAGE_SIZE=20`) and return `{ count, next, previous, results }`.

## Project Structure

```
Food Management/
├── backend/            # Django project
│   ├── api/            # models, views, serializers, urls
│   └── food_management/# settings and config
├── frontend/           # React app
│   └── src/
│       ├── components/ # layout + UI primitives
│       ├── pages/      # Home, Dashboard, Inventory, Logs, Resources, Chat, Admin, Profile
│       ├── context/    # auth context
│       └── lib/        # api client, types, utils
└── README.md
```

## Usage

1. Register or log in
2. Add items to your inventory and watch the expiry warnings
3. Log what you eat each day
4. Check the dashboard for summaries and recommendations
5. Browse resources or ask NourishBot for tips

