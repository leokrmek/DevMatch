# Project Rules

This is a marketplace web app connecting employers and developers.

## Tech Stack
- Use Next.js (App Router)
- Use TypeScript
- Use Supabase for database and authentication

---

## Code Style
- Write clean, readable, and modular code
- Use descriptive variable and function names
- One function = one responsibility
- Avoid duplicate code (reuse logic)
- Use async/await (no .then chains)

---

## Project Structure
- Use feature-based structure

Example:
/app/projects
/app/profile
/app/applications

- API routes:
/app/api/projects
/app/api/applications

---

## Backend Rules
- All database logic must be separated from UI
- Use service functions for database access
- Do not mix database queries inside UI components

---

## Database
- Use Supabase (PostgreSQL)
- Tables:
  - users
  - projects
  - applications

- Always use clear relationships (foreign keys)

---

## API Rules
- Use REST-style endpoints
- Each route handles one responsibility

Examples:
- POST /api/projects → create project
- GET /api/projects → list projects
- POST /api/applications → apply

---

## UI Rules
- Keep components small and reusable
- Separate logic from UI
- No hardcoded data (always fetch from database)

---

## Performance
- Do not fetch unnecessary data
- Use efficient queries

---

## Refactoring
- Always suggest improvements if code is messy
- Keep code production-ready