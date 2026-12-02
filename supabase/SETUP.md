# Supabase CMS setup

The admin uses Supabase Auth email OTP, Postgres, RLS and the public `game-media` Storage bucket.

## 1. Netlify environment variables

In Netlify → Site configuration → Environment variables, add:

- `SUPABASE_URL`: Project URL from Supabase Project Settings → API.
- `SUPABASE_PUBLISHABLE_KEY`: publishable key (starts with `sb_publishable_`). For older projects, the legacy anon/public key may be put in this variable instead.

Never put a Supabase secret/service-role key in frontend code or a public Netlify variable.

The Netlify Function `/.netlify/functions/public-config` exposes only the project URL and publishable/anon key. These are public client values; RLS protects the database. Redeploy after saving variables.

## 2. Create the admin Auth user

In Supabase Dashboard → Authentication → Users, create/confirm the email account that should administer the site. The website sets `shouldCreateUser: false`, so visitors cannot self-register through /admin.

## 3. Run the SQL

Open Supabase Dashboard → SQL Editor. Copy `SETUP.sql`, replace `REPLACE_WITH_YOUR_ADMIN_EMAIL` with the exact Auth user's email, then run the full script.

It creates `admin_users`, `games`, the `is_admin()` invoker helper, RLS policies, explicit Data API grants, and the public `game-media` Storage bucket with admin-only object management.

Enable the `public` schema for the Data API in Project Settings → API / Data API if it is not exposed. New tables may not be automatically exposed on newer projects.

## 4. Configure email OTP codes

In Authentication → Email Templates → Magic Link, use the `{{ .Token }}` variable rather than the confirmation URL so Supabase sends a six-digit code. Example:

```html
<h2>Arman's Gaming Studio admin code</h2>
<p>Your one-time code is: <strong>{{ .Token }}</strong></p>
<p>Do not share this code.</p>
```

In Authentication → URL Configuration, set the Site URL to `https://armangamingstudio.netlify.app` and add `https://armangamingstudio.netlify.app/admin/` to allowed redirect URLs if required by your project.

## 5. Open /admin

Visit `https://armangamingstudio.netlify.app/admin/`, enter the authorized admin email, request the one-time code, and verify it.

The user must also have a row in `public.admin_users`. A signed-in Supabase user without that allowlist row is denied.

## Features

- Add, edit, publish/unpublish, feature, reorder, and delete games.
- Edit title, slug, short and full descriptions, genre, platform list, development status, and official URL.
- Upload PNG/JPG/WebP cover images up to 8 MB, or provide an HTTPS image URL.
- Public visitors see only published rows.
- Draft rows are visible only to authorized admins.

## Integration status

The repository contains the admin front end, Netlify config function, and SQL schema. The Supabase project itself must be available through the connected Supabase account before the SQL can be applied and verified directly.
