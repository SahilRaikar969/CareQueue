# CareQueue — Smart OPD Queue & Token Management System

CareQueue is a full-stack healthcare web application built to manage OPD patient tokens, department-wise queues, emergency priority tokens, public display boards, and daily reports.

## Project Overview

Hospitals and clinics can use CareQueue to reduce manual queue confusion and manage patient flow digitally.

Patients can generate OPD tokens, staff can manage queues, and hospital screens can show live token updates.

## Features

### Patient Side

- Select department
- Enter patient details
- Generate OPD token
- View token number
- View queue position
- View estimated waiting time
- QR code for token
- Print token option

### Staff Side

- View department-wise queue
- Call next patient
- Complete token
- Skip token
- Cancel token
- Add emergency priority token
- View queue status cards

### Public Display Board

- Full-screen live display
- Current serving token
- Upcoming tokens
- Department-wise waiting status
- Auto-refresh every 10 seconds

### Reports Dashboard

- Total patients
- Completed count
- Emergency count
- Average waiting time
- Department-wise load chart
- Status breakdown chart
- Department report table

## Tech Stack

### Backend

- Python
- FastAPI
- SQLModel
- SQLite
- PostgreSQL-ready structure
- Pydantic
- Uvicorn
- Swagger/OpenAPI Docs

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Axios
- Framer Motion
- Lucide React
- React Hot Toast
- Recharts
- QR Code

### Deployment Ready For

- Netlify for frontend
- Render for backend
- Supabase PostgreSQL for production database

## Folder Structure

```text
CareQueue/
├── carequeue-backend/
│   ├── app/
│   │   ├── models/
│   │   ├── routers/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── config.py
│   │   ├── database.py
│   │   └── main.py
│   ├── requirements.txt
│   ├── runtime.txt
│   ├── .env.example
│   └── render-start.txt
│
├── carequeue-frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── types/
│   │   └── utils/
│   ├── package.json
│   ├── vite.config.ts
│   ├── vercel.json
│   └── .env.example
│
└── README.md