# Arman's Gaming Studio

Static gaming-studio website with a Supabase-backed project library and private admin console.

## Netlify deployment

- Repository: `Arman-352/armans-gaming-studio`
- Production branch: `main`
- Base directory: repository root (empty)
- Build command: empty
- Publish directory: `.`
- Functions directory: `netlify/functions`
- Required Netlify environment variables: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`

## Admin

Open `/admin/`. Login uses a Supabase email OTP and checks `public.admin_users`. No admin code is hard-coded in client-side files.

Read `supabase/SETUP.md` and run `supabase/SETUP.sql` in the Supabase SQL Editor to create the CMS schema and authorize the first admin user.

## Public project list

The homepage no longer contains demo projects. It displays only rows from `public.games` where `is_published = true`. If no games are published, it shows a proper empty state.

## Security

- Only a Supabase publishable/anon key is sent to the browser.
- Never expose Supabase secret/service-role keys.
- RLS is enabled on the CMS tables.
- Public visitors can read published games only.
- Only allowlisted admins can manage projects and cover images.
