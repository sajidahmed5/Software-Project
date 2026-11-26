# API Implementation Guide

This guide explains how to get and configure your API credentials for JobBuddy™.

## 🔑 Supabase Setup (Backend Database & Auth)

### What is Supabase?
Supabase is an open-source Firebase alternative that provides:
- PostgreSQL database (with REST API)
- Authentication (email/password, OAuth)
- Real-time subscriptions
- Storage for files
- Row Level Security (RLS)

### Creating Your Supabase Project

1. **Sign Up**
   - Go to https://supabase.com
   - Click "Start your project"
   - Sign up with GitHub, Google, or email

2. **Create New Project**
   - Click "New Project"
   - Choose your organization (or create one)
   - Fill in:
     - **Project Name**: `jobbuddy` (or your choice)
     - **Database Password**: Create a strong password (save it!)
     - **Region**: Choose closest to you
     - **Pricing Plan**: Free (sufficient for this project)
   - Click "Create new project"
   - Wait 1-2 minutes for setup

3. **Get Your API Credentials**
   - Once created, go to **Settings** (gear icon) → **API**
   - You'll see:
     - **Project URL**: `https://xxxxxxxxxxxxx.supabase.co`
     - **anon/public key**: Long string starting with `eyJ...`
   - Copy both of these - you'll need them for `config.js`

4. **Set Up Database Tables**
   - Go to **SQL Editor** (left sidebar)
   - Click "New query"
   - Copy the entire contents of `supabase/schema.sql` from this project
   - Paste it into the editor
   - Click **RUN** (or Ctrl+Enter)
   - You should see: "Success. No rows returned"
   - Go to **Table Editor** to verify tables were created:
     - `resumes`
     - `cover_letters`
     - `saved_jobs`

5. **Enable Email Authentication**
   - Go to **Authentication** → **Providers**
   - Ensure **Email** is enabled (should be by default)
   - Optionally configure:
     - Email templates (customize welcome emails)
     - Email confirmation (recommended for production)

### Supabase Configuration in Code

Your Supabase credentials go in `config.js`:

```javascript
const CONFIG = {
  supabase: {
    url: 'https://xxxxxxxxxxxxx.supabase.co',  // Your Project URL
    anonKey: 'eyJhbGc...(very long string)'    // Your anon/public key
  },
  // ... groq config
};
```

### Free Tier Limits
- 500 MB database space
- 1 GB file storage
- 2 GB bandwidth
- 50,000 monthly active users
- Unlimited API requests

**Note**: More than enough for development and small production use!

---

## 🤖 Groq API Setup (AI/LLM Provider)

### What is Groq?
Groq is an AI infrastructure company providing ultra-fast LLM inference:
- Lightning-fast response times
- Multiple open-source models
- Free tier with generous limits
- OpenAI-compatible API

### Creating Your Groq Account

1. **Sign Up**
   - Go to https://console.groq.com
   - Click "Sign Up" or "Get Started"
   - Sign up with Google, GitHub, or email
   - Verify your email if required

2. **Generate API Key**
   - Once logged in, you'll be in the Groq Console
   - Go to **API Keys** (left sidebar) or **Settings**
   - Click "Create API Key"
   - Give it a name (e.g., "JobBuddy Development")
   - Click "Create"
   - **IMPORTANT**: Copy the key immediately - you won't see it again!
   - Key format: `gsk_xxxxxxxxxxxxxxxxxxxx`

3. **Choose Your Model**
   Available models (as of Dec 2024):
   - `llama-3.1-70b-versatile` - **Recommended** - Best balance
   - `llama-3.1-8b-instant` - Fastest, lighter responses
   - `mixtral-8x7b-32768` - Great for long content
   - `gemma2-9b-it` - Good for quick tasks

### Groq Configuration in Code

Your Groq credentials go in `config.js`:

```javascript
const CONFIG = {
  // ... supabase config
  groq: {
    apiKey: 'gsk_xxxxxxxxxxxxxxxxxxxx',        // Your API key
    model: 'llama-3.1-70b-versatile',          // Choose your model
    baseUrl: 'https://api.groq.com/openai/v1'  // Keep this as-is
  }
};
```

### Free Tier Limits
- 30 requests per minute
- 14,400 requests per day
- No credit card required
- Full access to all models

**Note**: Perfect for development and moderate production use!

### Testing Your Groq API

Quick test in browser console:
```javascript
fetch('https://api.groq.com/openai/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_API_KEY_HERE'
  },
  body: JSON.stringify({
    model: 'llama-3.1-70b-versatile',
    messages: [{ role: 'user', content: 'Say hello!' }]
  })
})
.then(r => r.json())
.then(d => console.log(d));
```

---

## 🔐 Security Best Practices

### DO ✅
- Keep API keys in `config.js` (gitignored)
- Use environment variables in production
- Rotate keys if exposed
- Use Supabase RLS policies
- Enable 2FA on your accounts

### DON'T ❌
- Commit API keys to Git
- Share keys publicly
- Use production keys in development
- Hardcode keys in source files
- Share screenshots with keys visible

---

## 📊 Monitoring Usage

### Supabase Dashboard
- **Database**: Table Editor → View data
- **Auth**: Authentication → Users
- **Logs**: See all API requests
- **Usage**: Project Settings → Usage

### Groq Console
- **API Keys**: Manage keys
- **Usage**: View request counts
- **Logs**: See API calls (if available)

---

## 🚀 Alternative Free Options

If you prefer different services:

### Alternative to Supabase
- **Firebase** - Google's BaaS platform
- **PocketBase** - Self-hosted alternative
- **Appwrite** - Open-source BaaS

### Alternative to Groq
- **OpenAI API** - Requires credit card, paid
- **Anthropic Claude** - Paid, high quality
- **Hugging Face Inference API** - Free tier available
- **Cohere** - Free tier available

---

## ❓ Troubleshooting

### Supabase Issues

**"Invalid API key" or "Project not found"**
- Double-check URL and anon key
- Make sure no extra spaces
- Verify project is active in dashboard

**"Row Level Security policy violation"**
- Make sure you ran `schema.sql`
- Verify RLS policies were created
- Check you're signed in

**Can't sign up/login**
- Go to Auth → Providers → Enable Email
- Check email confirmation settings
- Look at Auth logs for errors

### Groq Issues

**"Invalid API key"**
- Verify key starts with `gsk_`
- No extra spaces or quotes
- Key hasn't been deleted

**"Rate limit exceeded"**
- Free tier: 30 requests/minute
- Wait a minute and try again
- Consider batching requests

**"Model not found"**
- Check model name spelling
- Use one of the official models
- Check Groq docs for current models

---

## 📞 Support Resources

### Supabase
- Docs: https://supabase.com/docs
- Discord: https://discord.supabase.com
- GitHub: https://github.com/supabase/supabase

### Groq
- Docs: https://console.groq.com/docs
- Discord: https://discord.gg/groq
- Support: support@groq.com

---

## ✅ Configuration Checklist

Before running the app, ensure:

- [ ] Supabase project created
- [ ] Supabase URL copied
- [ ] Supabase anon key copied
- [ ] Database schema executed (schema.sql)
- [ ] Tables visible in Table Editor
- [ ] Email auth enabled
- [ ] Groq account created
- [ ] Groq API key generated and copied
- [ ] `config.js` created from `config.example.js`
- [ ] All credentials added to `config.js`
- [ ] `config.js` is in `.gitignore`

---

**You're all set!** Both services are configured and ready to use. 🎉

For next steps, see `SETUP_GUIDE.md` to run the application.
