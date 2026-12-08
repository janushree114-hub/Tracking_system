# Frontend — Cybersecurity Incident Response & Vulnerability Tracking System

React + TypeScript + Tailwind CSS.

## Setup

```bash
cd frontend
npm install
cp .env.example .env       # set VITE_API_URL if backend isn't on localhost:8000
npm run dev
```

Runs at `http://localhost:5173`. Make sure the Django backend is running at the URL in `.env`.

## Structure

```
src/
  api/           axios client (JWT auto-refresh) + typed resource functions
  components/    Sidebar, Layout, ProtectedRoute, DataTable, Modal, Badge, StatCard
  context/       AuthContext (login/logout/current user)
  pages/         Login, Register, Dashboard, Incidents, IncidentDetail, Vulnerabilities, Assets
  types/         shared TypeScript interfaces mirroring backend serializers
```

## Features implemented

- JWT login/register, auto-refresh on 401, protected routes
- Dashboard with KPI cards + 4 charts (Recharts): incidents by severity/status, vulnerabilities by severity, top assets by vulnerability count
- Incidents: searchable/filterable table, create modal, detail page with status updates, comments, audit trail
- Vulnerabilities: searchable/filterable table, create modal, remediation progress bar
- Assets: searchable/filterable table, create modal, linked vulnerability/incident counts
- Responsive layout (Tailwind, mobile-friendly sidebar collapses via standard flex wrapping)

## Build

```bash
npm run build
```
