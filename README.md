# Cod-IE

Coding education SaaS for **grades 2–5**, designed for schools. Teachers run your authored lessons; students learn with a kid-friendly step player.

## Quick start

```bash
cd apps/web
cp .env.example .env
# Set AUTH_SECRET to any random string (32+ chars)

npm install
npx prisma migrate dev --name init
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Demo accounts

| Role | How to sign in |
|------|----------------|
| **Teacher** | `teacher@maple.edu` / `teacher123` |
| **Student** | Class code `BEEP42` + any nickname (e.g. `Alex`) |

## Project structure

```
apps/web/
  content/lessons/     # Your lesson JSON (authoring v1)
  content/course.json  # Course manifest
  prisma/              # SQLite dev database
  src/
    app/               # Next.js routes (student, teacher, login)
    components/        # Lesson player + UI
    lib/               # Auth, lesson schema (Zod), DB
```

## Adding a lesson

**HTML lessons (primary):**

Lessons in `apps/web/lessons_in_html/` are served with **Cod-IE's built-in Python runner** (Skulpt). Trinket embeds are converted automatically at serve time — no Trinket account or internet dependency for code execution.

1. Add lesson HTML to `apps/web/lessons_in_html/{unit-folder}/`.
2. Register it in `apps/web/lessons_in_html/course.json`.
3. For hosted Trinket projects (not inline `#code=`), add the Python source to `apps/web/content/python-snippets.json`.
4. Re-run `npm run db:seed` to assign new lessons to the demo class.

**JSON step lessons (optional):** add files under `content/lessons/` per `src/lib/lesson-schema.ts`.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run db:seed` | Reset demo school, teacher, class |

## Stack

- Next.js 16 (App Router) + React + TypeScript
- Tailwind CSS 4
- Prisma + SQLite (swap to Postgres for production)
- Auth.js (NextAuth v5) — teacher email/password, student class code + nickname

## Roadmap

- [ ] Teacher: assign lessons from UI
- [ ] Lesson authoring validator CLI
- [ ] Clever / Google Classroom roster
- [ ] District admin + PDF reports
- [ ] Postgres + hosted deploy
