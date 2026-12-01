# Room Planner 3D: API

Express 5 + TypeScript + Prisma 7 (PostgreSQL) backend for Room Planner 3D. Handles accounts (JWT + bcrypt), the furniture catalog, and saving or sharing designs. The data contract follows sections 5 and 6 of `PRD.md`.

## Requirements

- Node.js 20.19 or newer (developed on Node 24)
- A PostgreSQL database. Neon or Supabase free tier both work.

## Setup

```bash
npm install            # also runs prisma generate
cp .env.example .env   # then fill in the values below
npm run prisma:migrate # creates the tables
npm run prisma:seed    # loads the 11 catalog presets (safe to run again)
npm run dev            # http://localhost:4000
```

## Environment variables

| Name | Required | Notes |
| :--- | :--- | :--- |
| `DATABASE_URL` | yes | Postgres URL the app connects with. A pooled URL is fine. |
| `DIRECT_URL` | no | Non-pooled URL for `prisma migrate`. On Neon it is the same URL without `-pooler` in the host; on Supabase, use it when `DATABASE_URL` points at the transaction pooler (port 6543). Falls back to `DATABASE_URL`. |
| `JWT_SECRET` | yes | At least 32 characters. Generate with `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`. |
| `JWT_EXPIRES_IN` | no | Token lifetime such as `12h` or `7d`. Default `7d`. |
| `CORS_ORIGIN` | no | Comma-separated frontend origins. Default `http://localhost:5173`. |
| `PORT` | no | Default `4000`. Only used by `src/server.ts` when running locally. |
| `NODE_ENV` | no | `development`, `production` or `test`. In production, 500 responses hide the error text. |

The server exits on startup with a list of problems if any variable is missing or invalid.

## Scripts

| Script | What it does |
| :--- | :--- |
| `npm run dev` | Runs `src/server.ts` with reload on change. |
| `npm run build` | Generates the Prisma client and compiles to `dist/`. |
| `npm start` | Runs the compiled build. |
| `npm run typecheck` / `npm run lint` | `tsc --noEmit` and ESLint (type-checked rules). |
| `npm run prisma:migrate` | `prisma migrate dev`, for local schema changes. |
| `npm run prisma:deploy` | `prisma migrate deploy`, for production. |
| `npm run prisma:seed` | Upserts the furniture catalog. |
| `npm run smoke` | End-to-end checks against a running server (`API_URL`, default `http://localhost:4000`). Creates two throwaway users on each run. |

## API

Request and response fields use the snake_case column names from the PRD (`room_width`, `is_public`, `share_slug`). The `layout` JSON keeps the frontend's camelCase (`swingDirection`, `isFloorRug`, `rotationY`).

| Method & path | Auth | Response |
| :--- | :--- | :--- |
| `GET /health` | none | `{ status, uptime }` |
| `POST /auth/register` | none | `201 { token, user }` |
| `POST /auth/login` | none | `{ token, user }` |
| `GET /auth/me` | Bearer | `{ user }` |
| `GET /furniture` | none | `{ furniture: [...] }`, public items only |
| `GET /designs` | Bearer | `{ designs: [...] }`, own designs without `layout`, newest first |
| `POST /designs` | Bearer | `201 { design }` |
| `GET /designs/:id` | Bearer | `{ design }` |
| `PUT /designs/:id` | Bearer | `{ design }`. Accepts any subset of the fields. |
| `DELETE /designs/:id` | Bearer | `204` |
| `GET /designs/share/:slug` | none | `{ design }`, only when `is_public` is true. No owner id, email or design id. |

A design body looks like this (`is_public` defaults to `false` on create):

```json
{
  "title": "Kamar Kos 3x3",
  "room_width": 300,
  "room_length": 300,
  "room_height": 280,
  "is_public": false,
  "layout": { "doors": [], "windows": [], "items": [] }
}
```

### Validation rules

- Room: `room_width` and `room_length` 150–1500, `room_height` 200–500, whole centimetres.
- Doors: `width` 60–150, `offset` ≥ 0, and `offset + width` must fit the wall (north/south walls are `room_width` long, east/west are `room_length`).
- Windows: `width` 30–400, `height` 30–300, `sillHeight` 0–300. The window must fit the wall and stay below the ceiling.
- Items: whole-cm sizes, hex `color`, `rotationY` of 0, 90, 180 or 270. `x` and `z` may be fractional, but the item's center must be inside the room. Overlaps and wall collisions are allowed, since the editor treats them as soft warnings.
- Size caps: 8 doors, 16 windows, 200 items, ids and names up to 120 characters, title up to 100, request body up to 256 KB. Unknown keys and duplicate ids are rejected.
- A `PUT` is checked again after merging with the stored design, so shrinking the room can't leave a door outside its wall.

### Errors

Every error uses the same shape:

```json
{
  "status": 400,
  "message": "Validation failed",
  "details": [{ "path": "layout.doors.0.width", "message": "Too small: expected number to be >=60" }]
}
```

`details` appears only on validation errors. Requests for a design you don't own get `404`, the same as a design that doesn't exist, so ids can't be probed.

## Deploying on Vercel

- Create a Vercel project from this repo with **Root Directory** `server`. Vercel detects Express and serves the default export of `src/app.ts` as one Vercel Function; `src/server.ts` is only for running locally.
- `vercel-build` runs `prisma generate`, `prisma migrate deploy` and the catalog seed (an upsert, safe to repeat).
- `vercel.json` pins the function to `sin1`, next to the Neon database in ap-southeast-1.
- Set `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `CORS_ORIGIN` (the deployed frontend URL) and `NODE_ENV=production`.

**Cold start:** after a quiet period both the function and the free Neon database start cold, so the first request is slower. The frontend shows a waiting message instead of treating that wait as an error.
