# JobBuddy™ - AI Resume Builder & Job Finder

A comprehensive web application for job seekers featuring AI-powered resume building, cover letter generation, and job search functionality. Built with vanilla JavaScript, Supabase for backend, and Groq API for AI capabilities.

## 🚀 Features

### ✨ AI-Powered Resume Builder
- **Comprehensive Form**: Collect detailed information including education, experience, projects, skills, and certifications
- **AI Generation**: Generate professional summaries and optimize content with Groq AI
- **Live Preview**: See your resume update in real-time as you type
- **Cloud Storage**: Save resumes to Supabase database (when signed in)
- **Local Fallback**: Works offline with localStorage when not signed in
- **PDF Export**: Print or save as PDF with professional formatting

### 📝 AI Cover Letter Builder
- **Smart Generation**: Create personalized cover letters based on job details and your resume
- **Resume Integration**: Auto-fill information from your saved resume
- **AI Optimization**: Improve existing cover letters with AI suggestions
- **Multiple Versions**: Save and manage multiple cover letters
- **Export Options**: PDF export with professional formatting

### 💼 Job Finder with AI
- **Job Search**: Search for jobs by keyword, location, type, and experience level
- **AI Cover Letters**: Generate custom cover letters for each job with one click
- **Save Jobs**: Track job applications and update their status
- **Application Tracking**: Monitor your job search progress (saved/applied/interviewing/offered/rejected)

### 🔐 Authentication & User Management
- **Supabase Auth**: Secure email/password authentication
- **User Profiles**: Save personal information and preferences
- **Password Reset**: Email-based password recovery
- **Session Management**: Persistent login sessions

## 📋 Technology Stack

- **Frontend**: Vanilla JavaScript (ES6+), HTML5, CSS3
- **Backend**: Supabase (PostgreSQL, Authentication, Storage)
- **AI/LLM**: Groq API (llama-3.1-70b-versatile or other models)
- **Styling**: Custom CSS with modern gradients and animations
- **Architecture**: Modular JavaScript with separate client modules

## 📁 Project Structure

```
JobBuddy/
├── index.html              # Home page
├── resume.html            # Resume builder page
├── cover.html             # Cover letter builder page
├── jobs.html              # Job finder page
├── login.html             # Authentication page
├── about.html             # About page
├── styles.css             # Global styles
├── config.example.js      # Configuration template
├── .env.example          # Environment variables template
├── .gitignore            # Git ignore file
│
├── js/
│   ├── supabase-client.js    # Supabase integration
│   ├── groq-client.js         # Groq API integration
│   ├── resume-builder.js      # Resume functionality
│   ├── cover-letter.js        # Cover letter functionality
│   ├── jobs.js                # Job search functionality
│   └── auth.js                # Authentication logic
│
├── supabase/
│   └── schema.sql            # Database schema and migrations
│
└── README.md                 # This file
```

## 🛠️ Setup Instructions

### Prerequisites
- Node.js (optional, for local development server)
- A Supabase account (free tier works)
- A Groq API key (free tier available)
- Modern web browser

### Step 1: Clone or Download
```bash
git clone <your-repo-url>
cd JobBuddy
```

### Step 2: Set Up Supabase

1. **Create a Supabase project**:
   - Go to https://supabase.com
   - Create a new project
   - Note your project URL and anon key

2. **Run the database schema**:
   - Go to Supabase Dashboard → SQL Editor
   - Copy the contents of `supabase/schema.sql`
   - Run the SQL script to create tables and policies

3. **Enable Email Authentication**:
   - Go to Authentication → Settings
   - Enable Email provider
   - Configure email templates (optional)

### Step 3: Get Groq API Key

1. Visit https://console.groq.com
2. Sign up for a free account
3. Generate an API key
4. Note the key for configuration

### Step 4: Configure the Application

1. **Create config.js from template**:
   ```bash
   cp config.example.js config.js
   ```

2. **Edit config.js** with your credentials:
   ```javascript
   const CONFIG = {
     supabase: {
       url: 'https://your-project.supabase.co',
       anonKey: 'your-anon-key-here'
     },
     groq: {
       apiKey: 'your-groq-api-key-here',
       model: 'llama-3.1-70b-versatile',
       baseUrl: 'https://api.groq.com/openai/v1'
     }
   };
   ```

3. **IMPORTANT**: Add `config.js` to `.gitignore` to protect your keys:
   ```bash
   echo "config.js" >> .gitignore
   ```

### Step 5: Run the Application

#### Option A: Simple HTTP Server (Recommended)
```bash
# Using Python 3
python -m http.server 8000

# Using Python 2
python -m SimpleHTTPServer 8000

# Using Node.js
npx http-server -p 8000
```

Then open http://localhost:8000 in your browser.

#### Option B: VS Code Live Server
1. Install "Live Server" extension in VS Code
2. Right-click `index.html` → "Open with Live Server"

#### Option C: Direct File Access
Simply open `index.html` in your browser (some features may not work due to CORS)

## 📖 Usage Guide

### Creating a Resume

1. **Sign Up/Sign In** (optional but recommended)
   - Click "Sign in" → "Sign Up"
   - Enter your email and password
   - Verify your email

2. **Fill in Resume Information**:
   - Personal details (name, email, phone, etc.)
   - Professional summary (or use AI to generate)
   - Education (add multiple entries)
   - Work experience (add multiple entries)
   - Projects (add multiple entries)
   - Skills (organized by category)
   - Certifications (optional)

3. **Use AI Features**:
   - Click "✨ AI Generate Summary" for professional summary
   - Click "✨ AI Optimize" on experience/project sections
   - Click "🚀 Generate Complete Resume with AI" for full optimization

4. **Save and Export**:
   - Click "💾 Save Resume" to save to cloud (or locally)
   - Click "📄 Export PDF" to download

### Creating Cover Letters

1. **Enter Job Information**:
   - Company name
   - Job title
   - Job description (optional, helps AI personalize)

2. **Add Your Information**:
   - Your name and email
   - Key skills/background
   - Or click "📂 Load from My Resume"

3. **Generate with AI**:
   - Click "✨ AI Generate Cover Letter"
   - AI will create a personalized letter based on job details

4. **Edit and Save**:
   - Edit the generated content as needed
   - Click "💾 Save Cover Letter"
   - Export as PDF for applications

### Finding Jobs

1. **Search for Jobs**:
   - Enter keywords (job title, skills)
   - Specify location
   - Filter by job type and experience level
   - Click "🔍 Search Jobs"

2. **View Job Details**:
   - Click "View Details" on any job card
   - Read full job description

3. **Generate Cover Letter for Job**:
   - Click "✨ Generate Cover Letter" in job modal
   - AI creates a custom letter for that specific job
   - Save or copy the letter

4. **Track Applications**:
   - Click "📌 Save Job" to track jobs
   - View saved jobs and update application status

## 🔧 Configuration Options

### Groq Models
You can change the AI model in `config.js`:
- `llama-3.1-70b-versatile` (recommended, balanced)
- `mixtral-8x7b-32768` (good for long content)
- `gemma2-9b-it` (faster, lighter)

### Customization
- **Colors**: Edit CSS variables in `styles.css` under `:root`
- **Branding**: Update logo SVG and text in HTML files
- **Database Schema**: Modify `supabase/schema.sql` and re-run migration

## 🗄️ Database Schema

### Tables
- **resumes**: Stores user resume data with JSONB fields for flexibility
- **cover_letters**: Stores cover letters linked to resumes
- **saved_jobs**: Tracks saved jobs and application status

### Row Level Security (RLS)
All tables have RLS policies ensuring users can only access their own data.

## 🔒 Security Notes

### API Keys Protection
- **NEVER** commit `config.js` to version control
- Use `.gitignore` to exclude sensitive files
- In production, use environment variables or secure key management

### Supabase RLS
- All database access is protected by Row Level Security
- Users can only access their own data
- Anonymous access is prevented for sensitive operations

### Client-Side vs Server-Side
This is a client-side application. For production:
- Consider moving Groq API calls to a backend server
- Use Supabase Edge Functions or a Node.js backend
- Protect API keys server-side

## 🚀 Deployment

### Option 1: Static Hosting (Netlify, Vercel)
1. Push code to GitHub (exclude `config.js`)
2. Set environment variables in hosting platform
3. Update code to read from environment variables
4. Deploy

### Option 2: Supabase Storage
1. Upload files to Supabase Storage
2. Serve as static site
3. Configure environment variables

### Option 3: Traditional Web Host
1. Upload files via FTP
2. Create `config.js` on server with credentials
3. Ensure HTTPS for security

## 🐛 Troubleshooting

### "CONFIG is not defined"
- Make sure `config.js` exists and is properly formatted
- Check that it's loaded before other scripts in HTML

### Supabase Connection Failed
- Verify your Supabase URL and anon key
- Check that Supabase project is active
- Ensure RLS policies are set up correctly

### Groq API Errors
- Verify API key is valid
- Check rate limits (free tier has limits)
- Ensure model name is correct

### Resume Not Saving
- Check browser console for errors
- Verify you're signed in (for cloud save)
- Check localStorage quota (for local save)

## 📝 Future Enhancements

- [ ] Real job board API integration (Indeed, LinkedIn)
- [ ] Multiple resume templates
- [ ] Resume ATS scoring
- [ ] Interview preparation tools
- [ ] Email notifications for job updates
- [ ] Mobile app (React Native)
- [ ] Team collaboration features
- [ ] Advanced analytics dashboard

## 👨‍💻 Development

### Adding New Features
1. Create new module in `js/` directory
2. Add script reference in relevant HTML file
3. Update database schema if needed
4. Test with and without authentication

### Code Style
- Use ES6+ features
- Modular, single-responsibility functions
- Async/await for promises
- Descriptive variable names

## 📄 License

This project is created for educational purposes as part of CSE309 course project.

## 👤 Author

**SAJID AHMED**
- Course: CSE309 - Web Programming
- Project: JobBuddy™ - AI Resume Builder & Job Finder

## 🙏 Acknowledgments

- Supabase for backend infrastructure
- Groq for AI capabilities
- Open source community

---

**Note**: This is a course project. API keys and credentials should be properly secured before any production deployment.
