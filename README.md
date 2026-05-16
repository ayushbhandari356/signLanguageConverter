# SignBridge — Speech to Sign Language Converter (MERN Stack)

A full-stack MERN application that converts speech/text into Indian Sign Language (ISL) animations. This is a complete rebuild of the original Django project using MongoDB, Express.js, React, and Node.js.

---

## Features

- 🎤 **Voice input** via Web Speech API (real-time, in-browser)
- ⌨️ **Text input** for manual sentence entry
- 📁 **Audio file upload** (MP3/WAV/M4A) — Whisper-ready endpoint
- 🧠 **NLP pipeline** — tokenization, POS tagging, stop-word removal, lemmatization, tense detection
- 🎬 **Sequential video playback** — word-by-word sign animations
- 👤 **User auth** — JWT-based register/login
- 📜 **Conversion history** — saved per user in MongoDB
- 🌙 **Dark theme** UI with polished design

---

## Project Structure

```
sign-language-mern/
├── server/                   # Express + Node backend
│   ├── src/
│   │   ├── index.js          # Entry point
│   │   ├── models/User.js    # Mongoose user schema
│   │   ├── middleware/auth.js # JWT middleware
│   │   └── routes/
│   │       ├── auth.js       # Register / Login / Me / History
│   │       └── nlp.js        # NLP processing + audio transcribe
│   ├── .env.example
│   └── package.json
│
├── client/                   # React frontend
│   ├── public/
│   │   ├── index.html
│   │   └── signs/            # ← PUT YOUR .mp4 FILES HERE
│   ├── src/
│   │   ├── App.js
│   │   ├── index.js
│   │   ├── index.css
│   │   ├── context/AuthContext.js
│   │   ├── components/
│   │   │   ├── Navbar.js
│   │   │   └── ProtectedRoute.js
│   │   └── pages/
│   │       ├── Home.js
│   │       ├── Login.js
│   │       ├── Register.js
│   │       ├── Converter.js  # Main converter page
│   │       ├── History.js
│   │       └── About.js
│   └── package.json
│
└── package.json              # Root scripts (concurrently)
```

---

## Setup & Installation

### Prerequisites
- Node.js ≥ 18
- MongoDB running locally (or a MongoDB Atlas URI)

### 1. Clone / extract this project

### 2. Install all dependencies
```bash
npm run install-all
```

### 3. Configure environment
```bash
cp server/.env.example server/.env
```
Edit `server/.env`:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/signlanguage
JWT_SECRET=change_this_to_a_long_random_secret
```

### 4. Add sign language videos
Copy your `.mp4` sign language files into:
```
client/public/signs/
```
Name each file after the word it represents (`Hello.mp4`, `A.mp4`, etc.).

### 5. Start the app
```bash
npm run dev
```
This starts:
- Backend at `http://localhost:5000`
- Frontend at `http://localhost:3000`

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | ❌ | Register new user |
| POST | `/api/auth/login` | ❌ | Login, get JWT |
| GET | `/api/auth/me` | ✅ | Get current user |
| GET | `/api/auth/history` | ✅ | Get conversion history |
| POST | `/api/nlp/process` | ✅ | Process text → sign words |
| POST | `/api/nlp/transcribe` | ✅ | Upload audio → transcribe → sign words |

---

## Adding Whisper Transcription

The `/api/nlp/transcribe` endpoint is set up and ready. To enable real transcription, choose one:

**Option A — OpenAI Whisper API** (easiest):
```bash
cd server && npm install openai
```
Then in `server/src/routes/nlp.js`, uncomment the OpenAI block and add to `.env`:
```
OPENAI_API_KEY=sk-...
```

**Option B — Local Python Whisper microservice**:
```bash
pip install fastapi uvicorn openai-whisper
# run a small FastAPI server that accepts audio and returns transcript
```

---

## Original Project vs MERN

| Feature | Original (Django) | This (MERN) |
|---------|------------------|-------------|
| Backend | Python / Django | Node.js / Express |
| Database | SQLite | MongoDB |
| Auth | Django sessions | JWT tokens |
| NLP | NLTK | Pure JS port |
| Whisper | Direct Python | API-ready endpoint |
| Frontend | Jinja2 templates | React SPA |
