# Supabase setup for TEENZDEV

The admin panel needs a Supabase project. Follow these steps once. It takes
about 10 minutes.

## 1. Create the project

1. Go to <https://supabase.com> and create a new project.
2. Wait for the database to finish starting.

## 2. Create the database

1. Open **SQL Editor** in the Supabase dashboard.
2. Open `supabase/schema.sql` from this folder.
3. Paste the whole file into the editor and run it.

This creates every table, the Row Level Security policies and the public
`media` storage bucket.

## 3. Create the admin user

1. Open **Authentication > Users > Add user**.
2. Enter your email and a strong password. Turn on **Auto confirm user**.
3. Open **SQL Editor** and run this, with your email:

```sql
insert into public.admins (user_id, email)
select id, email from auth.users where email = 'you@example.com'
on conflict (user_id) do nothing;
```

Only users in `public.admins` can change website content. The password check
is done by Supabase Auth on the server, never in the browser.

## 4. Add the keys to the site

1. Open **Project Settings > API**.
2. Copy **Project URL** and the **anon public** key.
3. Put both values in `assets/js/config.js`:

```js
supabase: {
  url: "https://YOUR-PROJECT.supabase.co",
  anonKey: "YOUR-ANON-PUBLIC-KEY",
},
```

The anon key is safe to publish. Row Level Security decides what it can do.
**Never** put the `service_role` key in any frontend file.

## 5. Sign in

1. Open `/admin-login.html`.
2. Sign in with the user from step 3.
3. Change the theme, add a project, and open the public site to see it.

## Notes

* Only rows with `status = 'published'` are visible to visitors.
* The contact form writes new enquiries to the `enquiries` table.
* Images upload to the public `media` bucket. The schema limits writes to
  admins.
* If the site has no keys yet, the public pages keep their built-in content and
  the admin pages show a setup notice. Nothing breaks.
