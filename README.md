# CivicTrack – Public Issue Reporting & Resolution Platform

CivicTrack is a full-stack civic-tech SaaS platform built with **React, Tailwind CSS, Leaflet, Recharts, Flask, SQLAlchemy, JWT**, and **MySQL**.

## Features
- **Landing Page**: Hero, How It Works, Issue Categories, Live Platform Statistics, Benefits, and Footer.
- **Role-Based Authentication**: Citizen, Authority, and Admin roles with JWT & password hashing.
- **Citizen Dashboard & Reporting**: Report issues with multiple photos, interactive Leaflet map picker, duplicate detection, and AI image classification.
- **Complaint Tracking**: Visual 5-step progress timeline, status history, and citizen feedback/rating.
- **Authority Console**: Search, filter, assign departments, update statuses, add progress notes, and upload resolution photos.
- **Admin Analytics**: Interactive Recharts dashboards, department management, and user role management.

## Demo Accounts (Seeded Automatically)
- **Citizen**: `citizen@civictrack.gov` / `citizen123`
- **Authority**: `authority@civictrack.gov` / `authority123`
- **Admin**: `admin@civictrack.gov` / `admin123`

## Local Setup

### 1. Database (MySQL)
Run `backend/schema.sql` in MySQL to create the `civictrack` database and tables, then copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL`:
```env
DATABASE_URL=mysql+pymysql://root:password@localhost:3306/civictrack
```
*(If `DATABASE_URL` is omitted, the backend defaults to SQLite `civictrack.db` for quick local testing.)*

### 2. Backend (Flask)
```bash
cd civictrack/backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python run.py
```
The API runs on `http://localhost:5000`.

### 3. Frontend (React + Vite)
```bash
cd civictrack/frontend
npm install
npm run dev
```
The app runs on `http://localhost:5173`.
