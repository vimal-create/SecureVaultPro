# SecureVault Pro

SecureVault Pro is a production-ready, full-stack web application designed for secure, military-grade file encryption and decryption. Built with a responsive, glassmorphic cybersecurity-themed user interface, it provides local-first encryption utilizing AES-256 (Fernet with key derivation via PBKDF2-HMAC-SHA256) combined with real-time audit trails.

---

## Table of Contents
1. [Key Features](#key-features)
2. [System Architecture](#system-architecture)
3. [Folder Structure](#folder-structure)
4. [Environment Variables](#environment-variables)
5. [Database Schema](#database-schema)
6. [API Documentation](#api-documentation)
7. [Local Setup & Installation](#local-setup--installation)
8. [Running Tests](#running-tests)
9. [Production Deployment Instructions](#production-deployment-instructions)

---

## Key Features
- **Aesthetic Glassmorphic UI**: Sleek, modern cybersecurity mainframe theme featuring interactive hover glows, custom entry/exit notifications, progress indicator bars, and seamless dark/light mode toggles.
- **AES-256 Encryption**: Uses `cryptography` Fernet blocks derived from user-supplied passwords via PBKDF2-HMAC-SHA256 with cryptographically secure, random 16-byte salts generated per-file.
- **Robust Authentication**: Session tokens handled via JWT Bearer authentication, and password security verified using bcrypt hashes.
- **Audit Logging**: Keeps a record of user operation history (file size, filename, operation type, success/failure rate, timestamps) displayed via searchable dashboards and tables.
- **Universal File Type Support**: Safely process all files including images, PDFs, spreadsheets, executables, ZIP archives, audios, videos, source code, and binaries.
- **Production-Ready Fallback**: Automatically connects to PostgreSQL in production environments while offering an out-of-the-box local SQLite database fallback during development.

---

## System Architecture

```mermaid
graph TD
    User([Operator / Client Web Browser]) -->|HTTPS / JWT| Frontend[React + Vite + Tailwind CSS v4]
    Frontend -->|REST API Request / FormData| Backend[FastAPI Backend Engine]
    
    subgraph Cryptography Service
        Backend -->|Extracts Salt + Key Derivation| PBKDF2[PBKDF2-HMAC-SHA256 KDF]
        PBKDF2 -->|Creates base64 key| Fernet[AES-256 Fernet Block]
    end
    
    subgraph Data Layer
        Backend -->|SQLAlchemy ORM| DB[(PostgreSQL Database / SQLite Fallback)]
        Backend -->|Alembic| Migrations[Database Migration Versioning]
    end
```

---

## Folder Structure

```
SecureVault pro/
├── .gitignore                  # Unified git ignore rules
├── README.md                   # System documentation
├── backend/                    # Python FastAPI Backend
│   ├── app/
│   │   ├── __init__.py         # App package descriptor
│   │   ├── main.py             # FastAPI router, CORS, and startup hooks
│   │   ├── database.py         # SQLAlchemy Engine & session pooler
│   │   ├── models.py           # DB models (User, History)
│   │   ├── schemas.py          # Pydantic request/response serializers
│   │   ├── auth.py             # bcrypt crypt functions and JWT extraction dependency
│   │   └── crypto.py           # AES-256 Fernet file processors
│   ├── migrations/             # Alembic database migrations directory
│   ├── alembic.ini             # Alembic migration configuration
│   ├── requirements.txt        # Backend dependencies
│   ├── .env                    # Active backend environment configurations
│   ├── .env.example            # Environment configurations reference
│   └── tests/                  # Backend test suite
│       ├── __init__.py
│       └── test_app.py         # Pytest integrations (4 specs)
└── frontend/                   # React Frontend
    ├── index.html              # Main HTML entrypoint (SEO optimized)
    ├── package.json            # Node dependencies
    ├── vite.config.js          # Vite React + Tailwind compiler settings
    ├── .env                    # Active frontend environment configurations
    ├── .env.example            # Frontend environment configurations reference
    └── src/
        ├── index.css           # Global Tailwind CSS and glassmorphic classes
        ├── main.jsx            # DOM mounting root
        ├── App.jsx             # Route controller and provider wrapper
        ├── context/
        │   └── AuthContext.jsx # Global Auth state, theme management, and API calls
        ├── components/
        │   ├── Layout.jsx      # Glassmorphic sidebar responsive template
        │   ├── PasswordStrength.jsx # Password strength checklist
        │   └── Toast.jsx       # Custom animated toast hook and layout
        └── pages/
            ├── Login.jsx       # Default login form
            ├── Signup.jsx      # New operator registration form
            ├── ForgotPassword.jsx # Recovery credentials form
            ├── Dashboard.jsx   # Metrics, statistics, and activity widgets
            ├── Encrypt.jsx     # Encryption drag-and-drop terminal
            ├── Decrypt.jsx     # Decryption drag-and-drop terminal
            ├── History.jsx     # Full audit history log
            └── Profile.jsx     # Administrator profile settings
```

---

## Environment Variables

### Backend (`backend/.env`)
Create a file named `.env` in the `backend/` directory:
```ini
# PostgreSQL URI (e.g. Neon, Local PostgreSQL)
# Defaults to sqlite:///./securevault.db if omitted
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/securevault

# JWT Secrets (Change in production!)
SECRET_KEY=supersecretjwtkeychangeinproduction123456!@#
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
```

### Frontend (`frontend/.env`)
Create a file named `.env` in the `frontend/` directory:
```ini
# Target Backend API URL
VITE_API_URL=http://127.0.0.1:8000
```

---

## Database Schema

```
Users Table
  id (Integer, Primary Key)
  username (String, Unique, Indexed)
  hashed_password (String)
  created_at (DateTime)

History Table
  id (Integer, Primary Key)
  user_id (Integer, ForeignKey users.id, Cascade)
  filename (String)
  operation (String: 'encrypt' or 'decrypt')
  file_size (Integer, Size in bytes)
  status (String: 'success' or 'failed')
  created_at (DateTime)
```

---

## API Documentation

### Public Endpoints
- **`POST /api/signup`**: Creates a new user profile.
  - *Body*: `{"username": "name", "password": "pwd", "confirm_password": "pwd"}`
- **`POST /api/login`**: Authenticates user and issues access token.
  - *Body*: `{"username": "name", "password": "pwd"}`
  - *Response*: `{"access_token": "JWT_STRING", "token_type": "bearer"}`
- **`POST /api/reset-password`**: Resets a user's password.
  - *Body*: `{"username": "name", "new_password": "newpwd"}`

### Authenticated Endpoints (Requires `Authorization: Bearer <JWT_Token>`)
- **`POST /api/encrypt`**: Upload and encrypt a file.
  - *Payload*: `multipart/form-data` with `file` (binary) and `password` (string).
  - *Response*: Returns the raw binary stream containing `16-bytes salt + ciphertext` with attachment header `.enc`.
- **`POST /api/decrypt`**: Upload and decrypt an encrypted file.
  - *Payload*: `multipart/form-data` with `file` (binary) and `password` (string).
  - *Response*: Returns the decrypted raw binary stream matching original name.
- **`GET /api/history`**: Returns list of all operations performed by current user.
- **`GET /api/profile`**: Returns operator username, registration date, and cumulative file metadata statistics.

---

## Local Setup & Installation

### Prerequisites
- Node.js (v18+)
- Python (v3.9+)
- PostgreSQL (Optional, defaults to local SQLite)

### Step 1: Clone and Configure Environment Files
Navigate to the root directory and create the `.env` files in both `backend` and `frontend` folders using the templates provided above.

### Step 2: Install and Run Backend
1. Open a terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Initialize virtual environment and install packages:
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   
   pip install -r requirements.txt
   ```
3. Run migrations to initialize the database:
   ```bash
   alembic upgrade head
   ```
4. Start the FastAPI development server:
   ```bash
   uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
   ```
The backend API documentation will be available at `http://127.0.0.1:8000/docs`.

### Step 3: Install and Run Frontend
1. Open another terminal and navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
4. Access the web app in your browser at `http://localhost:5173`.

---

## Running Tests
Ensure the virtual environment is activated, then run the integration test suite:
```bash
cd backend
python -m pytest tests/
```

---

## Production Deployment Instructions

### 1. Database Setup (Neon PostgreSQL)
1. Go to [Neon.tech](https://neon.tech) and create a free PostgreSQL database instance.
2. Copy the Connection String from the dashboard.
3. Replace the `DATABASE_URL` in your backend environment variables with this connection string.

### 2. Backend Deployment (Render)
1. Register on [Render.com](https://render.com).
2. Create a new **Web Service** and link it to your GitHub repository.
3. Set the following configuration settings:
   - **Environment**: `Python`
   - **Root Directory**: `backend`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Add the following **Environment Variables** in Render's configuration tab:
   - `DATABASE_URL`: *[Your Neon PostgreSQL connection string]*
   - `SECRET_KEY`: *[A long, secure random key string]*
   - `ALGORITHM`: `HS256`
   - `ACCESS_TOKEN_EXPIRE_MINUTES`: `60`
5. Click **Deploy**.

### 3. Frontend Deployment (Vercel)
1. Register on [Vercel.com](https://vercel.com).
2. Create a new project and import your repository.
3. Configure the following deployment settings:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Add the following **Environment Variables**:
   - `VITE_API_URL`: *[Your Render backend URL (e.g. `https://securevault-api.onrender.com`)]*
5. Click **Deploy**.
