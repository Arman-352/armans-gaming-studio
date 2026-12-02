# Arman's Gaming Studio

A responsive static gaming-studio website with a Supabase-backed project library and private admin console.

## Netlify

- Git repository: \`Arman-352/armans-gaming-studio\`
- Production branch: \`main\`
- Base directory: repository root
- Build command: empty
- Publish directory: \`.\`
- Functions directory: \`netlify/functions\`
- Environment variables for the content system: \`SUPABASE_URL\`, \`SUPABASE_PUBLISHABLE_KEY\`

## Admin

Open \`/admin/\`. The admin uses Supabase email OTP and checks the authenticated user against \`public.admin_users\`. No admin code is hard-coded in browser files.

See \`supabase/SETUP.md\` and \`supabase/SETUP.sql\` to connect the database, create the first admin allowlist entry, configure email OTP, and enable the content manager.

## Project display

The homepage no longer uses demo project cards. It displays only records from \`public.games\` where \`is_published = true\`. When there are no published games, it shows an honest empty-state message.

## Security

- Use only a Supabase publishable key in the browser.
- Never put Supabase secret/service-role keys into Netlify public variables or source files.
- RLS protects the project and admin tables.
- Public visitors can read only published games.
- Only users in \`admin_users\` can create, update or delete projects or manage cover images.
