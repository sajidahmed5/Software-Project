# JobBuddy Authentication Setup

The updated login page provides sign-in, account registration, email verification, password reset requests, and a password-reset completion page. Authentication is handled by Supabase; this project does not store passwords itself.

## 1. Add your Supabase credentials
1. Open your Supabase project dashboard.
2. Go to **Project Settings → API** (or the project's API settings page).
3. Copy the **Project URL** and the **anon/public key**.
4. Open `config.js` and replace `YOUR_SUPABASE_URL` and `YOUR_SUPABASE_ANON_KEY` with those values.
5. Do not put a `service_role` key in `config.js` or any browser-side file.

## 2. Enable email verification
1. In Supabase, open **Authentication → Sign In / Providers → Email** (menu wording may vary).
2. Enable email confirmations.
3. Configure the email/SMTP settings if required by your project. Supabase's default email service may have delivery or rate limits.
4. In **Authentication → URL Configuration**, set the Site URL to your deployed site, for example `https://jobhelper-tools.netlify.app`.
5. Add these redirect URLs to the allowed redirect list:
   - `https://jobhelper-tools.netlify.app/login.html`
   - `https://jobhelper-tools.netlify.app/reset-password.html`
   - Your local development URL, if used (for example `http://localhost:5500/**`).

## 3. Deploy to Netlify
Upload/deploy the updated project files. Make sure `config.js` is present and contains the correct public Supabase values. If using Git, keep private API keys out of commits; the Supabase anon/public key is intended for browser use, but database Row Level Security policies are still required.

## 4. Test the flow
1. Open `login.html` and create an account using an email you can access.
2. Click the confirmation link in your email.
3. Sign in with that email and password.
4. Use **Forgot password?**, open the email link, and set a new password on `reset-password.html`.

## Important notes
- The browser login uses email/password. A separate user-ID login would require a defined username field and a secure username-to-account lookup; it is not enabled in this version.
- Supabase confirmation behavior depends on the settings in your Supabase project. The code cannot send verification email until valid Supabase credentials and email settings are configured.
- The site's existing pages are not all automatically protected by a server-side session check. Treat front-end redirects as user experience, not as a security boundary. Protect database data with Supabase Row Level Security (RLS), scoped by `auth.uid()`.
- The included `config.js` contains placeholders only. Authentication will not work until you add your real project URL and anon/public key.
