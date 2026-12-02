# Supabase setup for the Arman's Gaming Studio admin

The website uses Supabase Auth email OTP, Postgres, Row Level Security, and the public \`game-media\` Storage bucket.

## 1. Connect the Supabase project to Netlify

In Netlify, open **Site configuration → Environment variables** and add:

- \`SUPABASE_URL\` — Project URL from Supabase Project Settings → API.
- \`SUPABASE_PUBLISHABLE_KEY\` — the project's publishable key (starts with \`sb_publishable_\`). For an older project, the legacy anon/public key can also be used under this variable name.

Do **not** add a service-role key or secret key to the site. Do not put a secret key in browser code or in a public Netlify variable.

The Netlify Function at \`/.netlify/functions/public-config\` returns only the project URL and publishable/anon key. These are public client values and rely on RLS for access control.

After saving environment variables, trigger a new Netlify deploy.

## 2. Create or identify your admin Auth user

In Supabase Dashboard → Authentication → Users, create/confirm the email account that will receive admin login codes. Public signup is not enabled by this site: \`shouldCreateUser: false\`.

## 3. Create database objects

Open Supabase Dashboard → SQL Editor. Open \`SETUP.sql\` from this folder, replace \`REPLACE_WITH_YOUR_ADMIN_EMAIL\` with the exact admin email from step 2, then run the script.

The script creates:

- \`public.admin_users\` — allowlist of authorized admin identities.
- \`public.games\` — project content.
- RLS policies allowing public visitors to read only published games, while authorized admins can manage all projects.
- \`public.is_admin()\` — an invoker-security authorization helper.
- Public \`game-media\` Storage bucket with admin-only upload/management policies.
- Explicit Data API grants for the required roles.

All exposed tables have RLS enabled. The admin page verifies the signed-in user against \`admin_users\`; a normal authenticated user is not enough to enter.

If the Data API is disabled or the \`public\` schema is not exposed in Project Settings → API / Data API, enable the \`public\` schema for the website's Data API.

## 4. Configure email OTP

The admin login sends a six-digit email OTP. In Supabase Dashboard → Authentication → Email Templates → Magic Link, use the token variable (not the confirmation URL) so the message contains a code, for example:

\`\`\`html
<h2>Arman's Gaming Studio admin code</h2>
<p>Your one-time sign-in code is: <strong>{{ .Token }}</strong></p>
<p>This code expires according to your Supabase Auth OTP expiry setting. Do not share it.</p>
\`\`\`

In Authentication → URL Configuration, add \`https://armangamingstudio.netlify.app\` as the Site URL and \`https://armangamingstudio.netlify.app/admin/\` to allowed redirect URLs if your project settings require it.

## 5. Open the admin panel

Visit:

\`https://armangamingstudio.netlify.app/admin/\`

Enter the authorized admin email, request the code, enter the six-digit code, and open the dashboard.

## Admin features

- Add, edit, publish/unpublish, feature, reorder, and delete game projects.
- Manage titles, slugs, short/full descriptions, genre, status, platform list and official game URL.
- Upload a PNG/JPG/WebP cover image (max 8 MB) to Supabase Storage, or provide an HTTPS image URL.
- Public website lists only projects with \`is_published = true\`.
- Draft projects are only visible inside the admin dashboard.

## Current integration status

This source repository includes the complete admin front end, Netlify config function, and SQL setup script. The Supabase connector must have the target project available before the SQL can be applied and verified directly.
