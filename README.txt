IG Classy Dashboard Package
---------------------------

Contents:
- backend/ : Node.js + Express + Socket.IO backend (demo)
- bot/ : Python Replit bot scaffold (24/7 loops)
- frontend/ : React + Vite + Tailwind frontend with a dark neon theme

Notes:
- Frontend uses Vite + Tailwind. To run locally:
    cd frontend
    npm install
    npm run dev
- Backend:
    cd backend
    npm install
    node index.js
- Bot:
    pip install -r bot/requirements.txt
    set env BACKEND_URL, BOT_ID, BOT_NAME and run python bot/bot.py

This package is a UI/UX facelift for your dashboard. It is still a demo scaffold:
- No Instagram automation is included.
- Secure credentials and add auth for production.

