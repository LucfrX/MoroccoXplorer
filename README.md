# MoroccoXplorer

Startup-style full-stack tourism and culture exploration web app focused on Morocco.

## Stack

- Frontend: React (Vite), TailwindCSS, React Router, Framer Motion, Leaflet
- Backend: Node.js, Express
- Database: MongoDB with Mongoose
- AI: OpenAI API with mock fallback

## Run locally

```bash
npm install
cd client && npm install
cd ../server && npm install
cd ..
npm run dev
```

Frontend: `http://localhost:5173`  
Backend: `http://localhost:5000`

## API routes

- `GET /places`
- `GET /places/:id`
- `GET /culture`
- `POST /chat`

## Notes

- If `MONGO_URI` is missing, backend uses fallback content so the app still demos cleanly.
- If `OPENAI_API_KEY` is missing, chat uses smart mock itinerary responses.
