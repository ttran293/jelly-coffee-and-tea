# Jelly's

Open the Recipes tab to browse coffee, tea, and toppings. Drag objects around the desk, flip Jelly's photo, or open the envelope to stamp the guestbook. Tap the wooden stamp to leave paw prints. Tidy desk clears them and resets the objects.

The notebook contains 12 coffee, tea, and topping recipes. Five recipes from the retired collections are preserved in [Other recipes](docs/other-recipes.md).

## Run locally

Requires Node.js 22.13 or newer.

```sh
npm install
npm run dev
```

Open `http://127.0.0.1:5173/`.

## Visit counter

Create `.env.local` from `.env.example` and set `SUPABASE_URL` and `SUPABASE_SECRET_KEY`. The visit counter and guestbook read the secret on the server. Local environment files are ignored by `.gitignore`.

Run [`supabase/page-visits.sql`](supabase/page-visits.sql) once in the Supabase SQL Editor. The counter records one visit per browser every 24 hours; refreshes show the current total. Set the same two variables in Vercel's project environment settings for the deployed counter.

## Guestbook

Open the envelope to leave one of 12 stamps. The newest stamps appear first, 24 per page. An open guestbook refreshes every 30 seconds. No account, nickname, or message is needed.

Development uses a shared SQLite database in `work/guestbook.sqlite` so local tests stay off the public site. To test against Supabase, set `GUESTBOOK_USE_SUPABASE=true` in `.env.local` and restart the dev server. Production uses Supabase with the same server-only environment variables as the visit counter. For a new database, apply [guestbook.sql](supabase/guestbook.sql) once.

The API sets a 10-second cooldown cookie. The database also caps new stamps at 60 per minute across all visitors. Existing browser-only stamps stay private.

## Build

```sh
npm run build
```

The site uses Next.js. Vercel should use the Next.js framework preset and the default `.next` output directory.

The homepage loads the notebook from `app/desk/desk.tsx`. Desk styles live in `app/desk/desk.css`, artwork in `public/desk/`, and recipes in `app/recipes.ts`.

The optional 3D preview in `app/desk/recipe-cards.tsx` stays outside the homepage bundle. It accepts a recipe ID and displays up to three cards. Printing is disabled.

## Sound credit

The notebook uses a trimmed recording of [“Turning a page” by planish](https://commons.wikimedia.org/wiki/File:Turning_a_page.ogg), released into the public domain. The original Ogg and the edited MP3 are in `public/sounds/`.
