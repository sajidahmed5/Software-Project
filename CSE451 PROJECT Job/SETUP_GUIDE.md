# JobBuddy™ - Quick Setup Guide

## 🎯 Quick Start (5 Minutes)

### Step 1: Get Your API Keys

#### Supabase Setup (2 minutes)
1. Go to https://supabase.com and sign up
2. Click "New Project"
3. Fill in project details and click "Create"
4. Wait for project to initialize
5. Go to Project Settings → API
6. Copy:
   - Project URL (looks like: https://xxxxx.supabase.co)
   - anon/public key (long string starting with "eyJ...")

#### Groq API Setup (1 minute)
1. Go to https://console.groq.com
2. Sign up with Google or Email
3. Go to API Keys section
4. Click "Create API Key"
5. Copy the key (starts with "gsk_...")

### Step 2: Set Up Database (2 minutes)

1. In Supabase Dashboard, go to "SQL Editor"
2. Click "New Query"
3. Open the file `supabase/schema.sql` from this project
4. Copy all the SQL code
5. Paste it into the Supabase SQL Editor
6. Click "Run" button
7. You should see "Success. No rows returned"

### Step 3: Configure Application (1 minute)

1. Find `config.example.js` in the project folder
2. Copy it and rename to `config.js`
3. Open `config.js` in a text editor
4. Replace the placeholder values:

```javascript
const CONFIG = {
  supabase: {
    url: 'PASTE_YOUR_SUPABASE_URL_HERE',
    anonKey: 'PASTE_YOUR_SUPABASE_ANON_KEY_HERE'
  },
  groq: {
    apiKey: 'PASTE_YOUR_GROQ_API_KEY_HERE',
    model: 'llama-3.1-70b-versatile',
    baseUrl: 'https://api.groq.com/openai/v1'
  }
};
```

4. Save the file

### Step 4: Run the Application

**Option A - Simple Python Server:**
```bash
cd "path/to/JobBuddy"
python -m http.server 8000
```
Then open: http://localhost:8000

**Option B - VS Code:**
1. Install "Live Server" extension
2. Right-click on `index.html`
3. Select "Open with Live Server"

**Option C - Direct:**
Just double-click `index.html` (some features may not work)

## ✅ Testing Your Setup

### Test 1: Create Account
1. Click "Sign in" → "Sign Up"
2. Enter email and password
3. Check your email for verification
4. You should be redirected to home page

### Test 2: AI Resume Generation
1. Go to "Resume" page
2. Fill in your name and email
3. Click "✨ AI Generate Summary"
4. You should see AI-generated text appear

### Test 3: Save Resume
1. Fill in some resume information
2. Click "💾 Save Resume"
3. Refresh the page
4. Click "📂 Load My Resume"
5. Your data should appear

### Test 4: Generate Cover Letter
1. Go to "Cover" page
2. Enter company name and job title
3. Click "✨ AI Generate Cover Letter"
4. You should see a personalized letter

## 🔧 Common Issues

### Error: "CONFIG is not defined"
**Solution:** You forgot to create `config.js` from `config.example.js`

### Error: "Failed to fetch" or network errors
**Solution:** 
- Check your Supabase URL and keys are correct
- Make sure you're running the app through a server (not file://)

### Error: "Invalid API key" (Groq)
**Solution:**
- Verify your Groq API key is correct
- Make sure there are no extra spaces

### Supabase auth not working
**Solution:**
- Go to Supabase Dashboard → Authentication → Settings
- Make sure Email provider is enabled
- Check that RLS policies are created (run schema.sql)

### Resume not saving
**Solution:**
- Make sure you're signed in
- Check browser console (F12) for errors
- Verify database tables were created

## 📊 Supabase Dashboard Overview

### Where to find things:

1. **Check if tables were created:**
   - Table Editor → You should see: resumes, cover_letters, saved_jobs

2. **View your data:**
   - Table Editor → Click on table name → See rows

3. **Check authentication:**
   - Authentication → Users → See registered users

4. **View logs:**
   - Logs → See all database queries

5. **API keys:**
   - Settings → API → Your keys

## 🎨 Customization Tips

### Change Colors
Edit `styles.css` at the top:
```css
:root {
  --accent-start: #4f46e5;  /* Primary color */
  --accent-end: #06b6d4;    /* Secondary color */
}
```

### Change AI Model
Edit `config.js`:
```javascript
model: 'llama-3.1-70b-versatile',  // Fast and balanced
// or
model: 'mixtral-8x7b-32768',       // Better for long content
```

### Change App Name
Search and replace "JobBuddy™" in all HTML files

## 🚨 Security Checklist

- [ ] `config.js` is in `.gitignore`
- [ ] Never commit API keys to Git
- [ ] Use HTTPS in production
- [ ] Enable Supabase email verification
- [ ] Set up proper CORS in Supabase

## 📱 Mobile Testing

1. Find your computer's IP address
   - Windows: `ipconfig`
   - Mac/Linux: `ifconfig`

2. Run server on `0.0.0.0`:
   ```bash
   python -m http.server 8000 --bind 0.0.0.0
   ```

3. On phone, go to: `http://YOUR_IP:8000`

## 🎓 Learning Resources

- [Supabase Docs](https://supabase.com/docs)
- [Groq Documentation](https://console.groq.com/docs)
- [JavaScript MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

## 🆘 Need Help?

1. Check browser console (F12 → Console tab)
2. Check Supabase logs in dashboard
3. Review the main README.md for detailed docs
4. Check that all files are in correct locations

## ✨ Next Steps After Setup

1. Create your first resume
2. Generate a cover letter
3. Browse mock jobs
4. Save a job and track it
5. Customize the design
6. Deploy to the web!

---

**Congratulations!** You now have a fully functional AI-powered resume builder! 🎉
