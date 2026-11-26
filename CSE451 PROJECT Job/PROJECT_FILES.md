# JobBuddy™ - Project File Reference

Complete listing of all files in the project with descriptions.

## 📄 Core HTML Pages

### `index.html`
- **Purpose**: Home/landing page
- **Features**: Hero section, feature highlights, navigation
- **Dependencies**: Supabase client
- **Auth Required**: No (but shows user menu if logged in)

### `resume.html`
- **Purpose**: AI-powered resume builder
- **Features**: Comprehensive form, AI generation, live preview, PDF export
- **Dependencies**: Supabase client, Groq client, resume-builder.js
- **Auth Required**: Optional (can work with localStorage)

### `cover.html`
- **Purpose**: AI-powered cover letter generator
- **Features**: AI generation, resume integration, multiple versions, PDF export
- **Dependencies**: Supabase client, Groq client, cover-letter.js
- **Auth Required**: Optional (can work with localStorage)

### `jobs.html`
- **Purpose**: Job search and application tracking
- **Features**: Job search, AI cover letter generation, save jobs, track status
- **Dependencies**: Supabase client, Groq client, jobs.js
- **Auth Required**: Optional (limited features without login)

### `login.html`
- **Purpose**: User authentication (sign in/sign up)
- **Features**: Email/password auth, password reset, account creation
- **Dependencies**: Supabase client, auth.js
- **Auth Required**: No (this is where users login)

### `about.html`
- **Purpose**: About the application
- **Features**: Feature descriptions, mission statement
- **Dependencies**: None
- **Auth Required**: No

## 🎨 Styling

### `styles.css`
- **Purpose**: All application styles
- **Contents**:
  - CSS variables for theming
  - Header and navigation styles
  - Form styling
  - Card layouts
  - Button styles
  - Modal styles
  - Resume preview styles
  - Job card styles
  - Loading spinners
  - Responsive breakpoints
  - Animations

## ⚙️ Configuration Files

### `config.example.js`
- **Purpose**: Template for API configuration
- **Instructions**: Copy to `config.js` and add your credentials
- **Contains**: Supabase URL/key placeholders, Groq API key placeholder

### `.env.example`
- **Purpose**: Environment variable template
- **Note**: Not actively used (config.js is preferred for client-side)
- **Contains**: Variable names and examples

### `.gitignore`
- **Purpose**: Exclude sensitive files from Git
- **Contains**: config.js, .env, node_modules, IDE files

## 📜 JavaScript Modules

### `js/supabase-client.js`
- **Purpose**: Supabase integration and database operations
- **Exports**: `supabaseClient` singleton
- **Methods**:
  - Authentication (signUp, signIn, signOut, resetPassword)
  - Resume operations (saveResume, getResume)
  - Cover letter operations (saveCoverLetter, getCoverLetters, deleteCoverLetter)
  - Saved jobs operations (saveJob, getSavedJobs, updateJobStatus, deleteSavedJob)
  - Auth state management

### `js/groq-client.js`
- **Purpose**: Groq API integration for AI features
- **Exports**: `groqClient` singleton
- **Methods**:
  - `generateProfessionalSummary()` - Create professional summaries
  - `optimizeResumeContent()` - Improve resume sections
  - `generateCompleteResume()` - Full resume generation
  - `generateCoverLetter()` - Full cover letters with resume data
  - `generateQuickCoverLetter()` - Quick cover letters
  - `analyzeJobMatch()` - Job-resume matching
  - `improveSection()` - Improve any text section

### `js/resume-builder.js`
- **Purpose**: Resume builder page functionality
- **Features**:
  - Dynamic form management (add/remove entries)
  - Live preview generation
  - AI content generation integration
  - Save/load resume data
  - PDF export
  - Form validation
  - Character counting

### `js/cover-letter.js`
- **Purpose**: Cover letter page functionality
- **Features**:
  - Cover letter generation with AI
  - Resume data integration
  - Save/load cover letters
  - PDF export
  - Character counting
  - List saved letters

### `js/jobs.js`
- **Purpose**: Job search page functionality
- **Features**:
  - Mock job search (generates sample jobs)
  - Job detail modals
  - AI cover letter generation for jobs
  - Save and track jobs
  - Application status updates
  - Job filtering

### `js/auth.js`
- **Purpose**: Authentication page functionality
- **Features**:
  - Login form handling
  - Signup form handling
  - Password reset
  - Form validation
  - Error/success messaging
  - Form toggling

## 🗄️ Database

### `supabase/schema.sql`
- **Purpose**: Database schema and initial setup
- **Contains**:
  - Table definitions (resumes, cover_letters, saved_jobs)
  - JSONB fields for flexible data storage
  - Indexes for performance
  - Row Level Security (RLS) policies
  - Triggers for updated_at timestamps
  - User access policies

## 📚 Documentation

### `README.md`
- **Purpose**: Main project documentation
- **Contents**:
  - Project overview
  - Features list
  - Technology stack
  - Project structure
  - Complete setup instructions
  - Usage guide
  - Configuration options
  - Database schema explanation
  - Security notes
  - Deployment options
  - Troubleshooting
  - Future enhancements

### `SETUP_GUIDE.md`
- **Purpose**: Quick setup guide for first-time users
- **Contents**:
  - 5-minute quick start
  - Step-by-step API key setup
  - Database configuration
  - Running the application
  - Testing checklist
  - Common issues and solutions
  - Customization tips
  - Security checklist

### `API_SETUP.md`
- **Purpose**: Detailed API credential setup
- **Contents**:
  - Supabase account creation
  - Groq account creation
  - Getting API keys
  - Configuration examples
  - Free tier limits
  - Security best practices
  - Monitoring usage
  - Alternative options
  - Troubleshooting API issues

## 📂 Directory Structure

```
JobBuddy/
│
├── 📄 HTML Pages (6 files)
│   ├── index.html
│   ├── resume.html
│   ├── cover.html
│   ├── jobs.html
│   ├── login.html
│   └── about.html
│
├── 🎨 Styles (1 file)
│   └── styles.css
│
├── ⚙️ Configuration (3 files)
│   ├── config.example.js
│   ├── .env.example
│   └── .gitignore
│
├── 📜 JavaScript (6 files)
│   └── js/
│       ├── supabase-client.js
│       ├── groq-client.js
│       ├── resume-builder.js
│       ├── cover-letter.js
│       ├── jobs.js
│       └── auth.js
│
├── 🗄️ Database (1 file)
│   └── supabase/
│       └── schema.sql
│
└── 📚 Documentation (4 files)
    ├── README.md
    ├── SETUP_GUIDE.md
    ├── API_SETUP.md
    └── PROJECT_FILES.md (this file)
```

## 🔗 File Dependencies

### Load Order
Each HTML page loads scripts in this order:
1. `config.js` (your API keys)
2. Supabase CDN library
3. `js/supabase-client.js`
4. `js/groq-client.js` (if needed)
5. Page-specific JS file

### Example (resume.html):
```html
<script src="config.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="js/supabase-client.js"></script>
<script src="js/groq-client.js"></script>
<script src="js/resume-builder.js"></script>
```

## 📊 File Sizes (Approximate)

| File | Size | Purpose |
|------|------|---------|
| index.html | 2 KB | Landing page |
| resume.html | 8 KB | Resume builder |
| cover.html | 4 KB | Cover letter builder |
| jobs.html | 5 KB | Job finder |
| login.html | 5 KB | Authentication |
| about.html | 2 KB | About page |
| styles.css | 8 KB | All styles |
| supabase-client.js | 10 KB | Backend integration |
| groq-client.js | 7 KB | AI integration |
| resume-builder.js | 18 KB | Resume logic |
| cover-letter.js | 8 KB | Cover letter logic |
| jobs.js | 12 KB | Job search logic |
| auth.js | 6 KB | Auth logic |
| schema.sql | 6 KB | Database setup |
| **TOTAL** | **~100 KB** | Full application |

## 🔄 Data Flow

### User Authentication
```
login.html → auth.js → supabase-client.js → Supabase Auth
```

### Resume Creation
```
resume.html → resume-builder.js → groq-client.js → Groq API
                                 → supabase-client.js → Supabase DB
```

### Cover Letter Generation
```
cover.html → cover-letter.js → groq-client.js → Groq API
                             → supabase-client.js → Supabase DB
```

### Job Search
```
jobs.html → jobs.js → groq-client.js → Groq API
                   → supabase-client.js → Supabase DB
```

## 🛠️ Required External Dependencies

### CDN Libraries
- **Supabase JS Client**: v2 (loaded from CDN)
  - URL: `https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2`
  - Size: ~100 KB
  - Purpose: Database and authentication

### No NPM Packages!
This project uses vanilla JavaScript with no build process or package manager.

## 📝 Notes for Developers

### Adding New Pages
1. Create new HTML file
2. Copy header/footer from existing page
3. Load required scripts
4. Create corresponding JS file in `js/` directory
5. Add navigation link in all pages

### Modifying Database Schema
1. Edit `supabase/schema.sql`
2. Create migration in Supabase dashboard
3. Update relevant JS client methods
4. Test with sample data

### Adding New AI Features
1. Add method to `groq-client.js`
2. Call from page-specific JS
3. Handle loading states
4. Display results to user

## ✅ File Checklist for Deployment

Before deploying, ensure you have:
- [ ] All HTML files
- [ ] styles.css
- [ ] All JS files in `js/` directory
- [ ] config.js (with your credentials)
- [ ] Database schema executed in Supabase
- [ ] .gitignore properly configured
- [ ] README.md for documentation

## 🚫 Files NOT to Include in Git

- `config.js` (contains API keys)
- `.env` (if used)
- `node_modules/` (if added)
- `.DS_Store` (Mac)
- `.vscode/` (IDE settings)
- Any backup or temporary files

---

**Total Files**: 20 core files + documentation = ~24 files
**Languages**: HTML, CSS, JavaScript, SQL
**External Services**: Supabase (backend), Groq (AI)

For questions about any specific file, refer to its section above or check the main README.md.
