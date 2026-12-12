# Harbor & Pine Knowledge Base (FS-014)

A standalone full-stack prototype: editors create tagged articles, readers search published ones. Fictional content only.

## Stack

Next.js (App Router, API route handlers), React, MongoDB Atlas with Mongoose, Zod validation, signed-cookie sessions (jose).

## Run locally

1. Create a free MongoDB Atlas cluster, a throwaway database user, and allow network access (0.0.0.0/0 for the demo). Copy the connection string and add a database name, e.g. `/knowledgebase`.
2. `npm install`
3. Copy `.env.example` to `.env.local` and fill in `MONGODB_URI` and `AUTH_SECRET`.
4. `npm run seed` (loads 10 fictional articles, 2 of them drafts)
5. `npm run dev` and open http://localhost:3000

Demo editor login (fictional): `editor@example.test` / `demo-pass-123`

## Roles

- **Reader** (no login): search published articles, filter by tag, read articles. Drafts are never returned by the API.
- **Editor**: create, edit, publish/unpublish and delete articles. Write endpoints return 401 without an editor session.

## Validation (browser and server use the same rules, `src/lib/schema.js`)

Title 3-120 characters; body 20-5000; 1-5 tags of 2-24 characters (lowercase letters, numbers, hyphens); status draft or published. The API replies 400 with a message per field.

## Structure

```
src/lib/        db connection, shared validation, auth, seed data
src/models/     Article model
src/app/api/    articles (GET, POST), articles/[id] (GET, PUT, DELETE), auth (login, logout, me)
src/app/        search page, article page, login, editor dashboard and form
scripts/seed.mjs
```

Live demo: https://knowledge-base-prototype-one.vercel.app/ (editor login: editor@example.test / demo-pass-123, fictional)
