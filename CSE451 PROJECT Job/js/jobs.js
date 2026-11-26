// Jobs Page JavaScript

let currentJobData = null;
let currentGeneratedLetter = '';

const toast = (msg, type = 'info') => {
  const t = document.createElement('div');
  t.textContent = msg;
  t.style.cssText = `
    position: fixed;
    bottom: 24px;
    left: 50%;
    transform: translateX(-50%);
    background: ${type === 'error' ? 'rgba(220,38,38,0.9)' : type === 'success' ? 'rgba(34,197,94,0.9)' : 'rgba(15,23,42,0.9)'};
    color: white;
    padding: 12px 20px;
    border-radius: 10px;
    z-index: 9999;
    font-weight: 600;
    max-width: 90%;
    text-align: center;
  `;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3000);
};

const setLoading = (isLoading) => {
  const indicator = document.getElementById('loadingIndicator');
  if (indicator) {
    indicator.style.display = isLoading ? 'flex' : 'none';
  }
};

// Mock job data (in real app, this would come from an API)
const generateMockJobs = (keyword, location) => {
  const companies = ['TechCorp', 'InnovateLabs', 'StartupHub', 'DevSolutions', 'CloudWorks', 'DataForge'];
  const titles = [
    'Junior Software Engineer',
    'Frontend Developer',
    'Backend Developer',
    'Full Stack Developer',
    'DevOps Engineer',
    'Data Analyst',
    'UI/UX Designer',
    'Product Manager Intern',
    'Quality Assurance Engineer',
    'Software Engineer Intern'
  ];
  
  const jobs = [];
  for (let i = 0; i < 8; i++) {
    const company = companies[Math.floor(Math.random() * companies.length)];
    const title = keyword || titles[i % titles.length];
    const loc = location || (Math.random() > 0.5 ? 'Remote' : ['New York, NY', 'San Francisco, CA', 'Austin, TX', 'Seattle, WA'][Math.floor(Math.random() * 4)]);
    
    jobs.push({
      id: `job_${Date.now()}_${i}`,
      title: title,
      company: company,
      location: loc,
      type: ['Full-time', 'Part-time', 'Contract', 'Internship'][Math.floor(Math.random() * 4)],
      salary: Math.random() > 0.5 ? `$${50 + Math.floor(Math.random() * 50)}k - $${80 + Math.floor(Math.random() * 50)}k` : null,
      description: `We are looking for a talented ${title} to join our team at ${company}. 

Key Responsibilities:
• Develop and maintain high-quality software applications
• Collaborate with cross-functional teams to define and implement new features
• Write clean, maintainable code following best practices
• Participate in code reviews and contribute to team knowledge sharing
• Debug and resolve technical issues

Requirements:
• Bachelor's degree in Computer Science or related field (or equivalent experience)
• Strong programming skills in JavaScript, Python, or Java
• Experience with modern frameworks (React, Node.js, etc.)
• Understanding of software development lifecycle
• Excellent problem-solving and communication skills
• Ability to work in a fast-paced environment

Nice to Have:
• Experience with cloud platforms (AWS, Azure, GCP)
• Knowledge of CI/CD pipelines
• Open source contributions
• Previous internship or project experience

We offer competitive salary, health benefits, flexible work arrangements, and opportunities for growth.`,
      postedDate: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
      url: '#'
    });
  }
  
  return jobs;
};

// Display jobs in the list
const displayJobs = (jobs) => {
  const container = document.getElementById('jobResults');
  
  if (!jobs || jobs.length === 0) {
    container.innerHTML = '<p class="small" style="color:var(--muted)">No jobs found. Try different search terms.</p>';
    return;
  }

  container.innerHTML = jobs.map(job => `
    <div class="job-card" data-job-id="${job.id}">
      <div class="job-card-header">
        <div>
          <h3 class="job-title">${job.title}</h3>
          <div class="job-company">${job.company}</div>
        </div>
        <button class="btn-small view-job" data-job-id="${job.id}">View Details</button>
      </div>
      <div class="job-meta">
        <span>📍 ${job.location}</span>
        <span>💼 ${job.type}</span>
        ${job.salary ? `<span>💰 ${job.salary}</span>` : ''}
      </div>
      <div class="job-card-actions">
        <button class="btn-small ghost save-job-quick" data-job-id="${job.id}">📌 Save</button>
        <button class="btn-small ghost generate-cover-quick" data-job-id="${job.id}">✨ Cover Letter</button>
      </div>
    </div>
  `).join('');

  // Store jobs in memory
  window.currentJobsList = jobs;

  // Attach event listeners
  attachJobCardListeners();
};

// Display saved jobs
const displaySavedJobs = async () => {
  if (!supabaseClient.isAuthenticated()) {
    toast('Please sign in to view saved jobs', 'error');
    return;
  }

  const result = await supabaseClient.getSavedJobs();
  const container = document.getElementById('savedJobsList');

  if (!result.success || !result.data || result.data.length === 0) {
    container.innerHTML = '<p class="small" style="color:var(--muted)">No saved jobs yet</p>';
    return;
  }

  container.innerHTML = result.data.map(job => `
    <div class="job-card saved-job-card">
      <div class="job-card-header">
        <div>
          <h3 class="job-title">${job.job_title}</h3>
          <div class="job-company">${job.company_name}</div>
        </div>
        <div class="status-badge status-${job.status}">${job.status}</div>
      </div>
      <div class="job-meta">
        <span>📍 ${job.location || 'Not specified'}</span>
        <span>💼 ${job.job_type || 'Not specified'}</span>
        ${job.salary_range ? `<span>💰 ${job.salary_range}</span>` : ''}
      </div>
      <div class="job-card-actions">
        <button class="btn-small update-status" data-job-id="${job.id}">Update Status</button>
        <button class="btn-small ghost delete-saved-job" data-job-id="${job.id}">Delete</button>
        ${job.job_url ? `<a href="${job.job_url}" target="_blank" class="btn-small ghost">Apply</a>` : ''}
      </div>
    </div>
  `).join('');

  // Attach listeners
  container.querySelectorAll('.delete-saved-job').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      if (!confirm('Remove this job from saved jobs?')) return;
      const result = await supabaseClient.deleteSavedJob(e.target.dataset.jobId);
      if (result.success) {
        toast('Job removed', 'success');
        displaySavedJobs();
      }
    });
  });

  container.querySelectorAll('.update-status').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const newStatus = prompt('Enter new status (saved/applied/interviewing/offered/rejected):');
      if (!newStatus) return;
      const result = await supabaseClient.updateJobStatus(
        e.target.dataset.jobId,
        newStatus,
        newStatus === 'applied'
      );
      if (result.success) {
        toast('Status updated', 'success');
        displaySavedJobs();
      }
    });
  });
};

// Attach listeners to job cards
const attachJobCardListeners = () => {
  document.querySelectorAll('.view-job').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const jobId = e.target.dataset.jobId;
      const job = window.currentJobsList?.find(j => j.id === jobId);
      if (job) showJobModal(job);
    });
  });

  document.querySelectorAll('.save-job-quick').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const jobId = e.target.dataset.jobId;
      const job = window.currentJobsList?.find(j => j.id === jobId);
      if (job) await saveJob(job);
    });
  });

  document.querySelectorAll('.generate-cover-quick').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const jobId = e.target.dataset.jobId;
      const job = window.currentJobsList?.find(j => j.id === jobId);
      if (job) await generateCoverLetterForJob(job);
    });
  });
};

// Show job detail modal
const showJobModal = (job) => {
  currentJobData = job;
  document.getElementById('modalJobTitle').textContent = job.title;
  document.getElementById('modalCompany').textContent = job.company;
  document.getElementById('modalLocation').textContent = `📍 ${job.location}`;
  document.getElementById('modalType').textContent = `💼 ${job.type}`;
  
  const salaryEl = document.getElementById('modalSalary');
  if (job.salary) {
    salaryEl.textContent = `💰 ${job.salary}`;
    salaryEl.style.display = 'inline';
  } else {
    salaryEl.style.display = 'none';
  }
  
  document.getElementById('modalDescription').innerHTML = job.description.replace(/\n/g, '<br>');
  document.getElementById('jobModal').style.display = 'flex';
};

// Save job
const saveJob = async (job) => {
  if (!supabaseClient.isAuthenticated()) {
    if (confirm('Sign in to save jobs to your account?')) {
      window.location.href = 'login.html';
    }
    return;
  }

  const jobData = {
    job_title: job.title,
    company_name: job.company,
    location: job.location,
    job_description: job.description,
    job_url: job.url,
    salary_range: job.salary || null,
    job_type: job.type,
    status: 'saved'
  };

  const result = await supabaseClient.saveJob(jobData);
  if (result.success) {
    toast('✅ Job saved!', 'success');
  } else {
    toast('Failed to save job', 'error');
  }
};

// Generate cover letter for job
const generateCoverLetterForJob = async (job) => {
  setLoading(true);

  // Try to get user's resume
  let resumeData = null;
  if (supabaseClient.isAuthenticated()) {
    const result = await supabaseClient.getResume();
    if (result.success && result.data) {
      resumeData = result.data;
    }
  } else {
    const saved = localStorage.getItem('resume_data');
    if (saved) {
      resumeData = JSON.parse(saved);
    }
  }

  let coverResult;
  if (resumeData) {
    coverResult = await groqClient.generateCoverLetter(resumeData, {
      company_name: job.company,
      job_title: job.title,
      job_description: job.description
    });
  } else {
    const name = prompt('Enter your name:') || 'Candidate';
    const skills = prompt('Enter your key skills:') || 'motivated professional';
    coverResult = await groqClient.generateQuickCoverLetter(
      name,
      skills,
      job.company,
      job.title,
      job.description
    );
  }

  setLoading(false);

  if (coverResult.success) {
    currentGeneratedLetter = coverResult.content;
    document.getElementById('generatedCoverLetter').innerHTML = 
      `<pre style="white-space: pre-wrap; font-family: inherit;">${coverResult.content}</pre>`;
    document.getElementById('coverLetterModal').style.display = 'flex';
    document.getElementById('jobModal').style.display = 'none';
  } else {
    toast('Failed to generate cover letter: ' + coverResult.error, 'error');
  }
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  // Check authentication
  if (supabaseClient.isAuthenticated()) {
    const user = supabaseClient.getCurrentUser();
    document.getElementById('signInBtn').style.display = 'none';
    const userBtn = document.getElementById('userMenuBtn');
    userBtn.style.display = 'block';
    userBtn.textContent = user.email;
    userBtn.onclick = async () => {
      if (confirm('Sign out?')) {
        await supabaseClient.signOut();
        window.location.href = 'index.html';
      }
    };
  }

  // Search jobs
  document.getElementById('searchJobs').addEventListener('click', () => {
    const keyword = document.getElementById('jobKeyword').value;
    const location = document.getElementById('jobLocation').value;
    
    setLoading(true);
    setTimeout(() => {
      const jobs = generateMockJobs(keyword, location);
      displayJobs(jobs);
      setLoading(false);
      document.getElementById('resultsSection').style.display = 'block';
      document.getElementById('savedJobsSection').style.display = 'none';
      toast(`Found ${jobs.length} jobs`);
    }, 1000);
  });

  // Show saved jobs
  document.getElementById('showSavedJobs').addEventListener('click', () => {
    document.getElementById('resultsSection').style.display = 'none';
    document.getElementById('savedJobsSection').style.display = 'block';
    displaySavedJobs();
  });

  // Modal close buttons
  document.getElementById('closeModal').addEventListener('click', () => {
    document.getElementById('jobModal').style.display = 'none';
  });

  document.getElementById('closeCoverLetterModal').addEventListener('click', () => {
    document.getElementById('coverLetterModal').style.display = 'none';
  });

  // Close modals on outside click
  window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
      e.target.style.display = 'none';
    }
  });

  // Save job from modal
  document.getElementById('saveJobBtn').addEventListener('click', () => {
    if (currentJobData) saveJob(currentJobData);
  });

  // Generate cover letter from modal
  document.getElementById('generateCoverLetterBtn').addEventListener('click', () => {
    if (currentJobData) generateCoverLetterForJob(currentJobData);
  });

  // Apply button
  document.getElementById('applyBtn').addEventListener('click', () => {
    if (currentJobData?.url && currentJobData.url !== '#') {
      window.open(currentJobData.url, '_blank');
    } else {
      toast('Application link not available for this mock job', 'error');
    }
  });

  // Save cover letter
  document.getElementById('saveCoverLetterBtn').addEventListener('click', async () => {
    if (!currentGeneratedLetter || !currentJobData) return;

    if (!supabaseClient.isAuthenticated()) {
      if (confirm('Sign in to save cover letters?')) {
        window.location.href = 'login.html';
      }
      return;
    }

    const coverData = {
      company_name: currentJobData.company,
      job_title: currentJobData.title,
      job_description: currentJobData.description,
      letter_content: currentGeneratedLetter,
      ai_generated: true
    };

    const result = await supabaseClient.saveCoverLetter(coverData);
    if (result.success) {
      toast('✅ Cover letter saved!', 'success');
    } else {
      toast('Failed to save: ' + result.error, 'error');
    }
  });

  // Copy cover letter
  document.getElementById('copyCoverLetterBtn').addEventListener('click', () => {
    navigator.clipboard.writeText(currentGeneratedLetter).then(() => {
      toast('📋 Copied to clipboard!', 'success');
    }).catch(() => {
      toast('Failed to copy', 'error');
    });
  });

  // Edit cover letter
  document.getElementById('editCoverLetterBtn').addEventListener('click', () => {
    localStorage.setItem('temp_cover_letter', JSON.stringify({
      company: currentJobData.company,
      jobTitle: currentJobData.title,
      jobDescription: currentJobData.description,
      content: currentGeneratedLetter
    }));
    window.location.href = 'cover.html';
  });

  // Load initial mock jobs
  setTimeout(() => {
    const jobs = generateMockJobs('', '');
    displayJobs(jobs);
  }, 500);
});
