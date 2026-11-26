// Cover Letter Builder JavaScript

const toast = (msg, type = 'info') => {
  const t = document.createElement('div');
  t.textContent = msg;
  t.style.cssText = `
    position: fixed;
    bottom: 24px;
    left: 50%;
    transform: translateX(-50%);
    background: ${type === 'error' ? 'rgba(220,38,38,0.9)' : 'rgba(15,23,42,0.9)'};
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
  const form = document.getElementById('cover-form');
  if (indicator) {
    indicator.style.display = isLoading ? 'flex' : 'none';
  }
  if (form) {
    form.style.opacity = isLoading ? '0.5' : '1';
    form.style.pointerEvents = isLoading ? 'none' : 'auto';
  }
};

// Update character count
const updateCharCount = () => {
  const text = document.getElementById('coverText').value;
  document.getElementById('charCount').textContent = `${text.length} characters`;
};

// Collect form data
const collectCoverLetterData = () => {
  return {
    company_name: document.getElementById('company').value,
    job_title: document.getElementById('jobTitle').value,
    job_description: document.getElementById('jobDescription').value,
    letter_content: document.getElementById('coverText').value,
    user_name: document.getElementById('yourName').value,
    user_email: document.getElementById('yourEmail').value,
    key_skills: document.getElementById('keySkills').value,
    ai_generated: false
  };
};

// Load saved cover letters
const loadSavedCoverLetters = async () => {
  if (!supabaseClient.isAuthenticated()) {
    document.getElementById('savedLettersList').innerHTML = '<p class="small" style="color:var(--muted)">Sign in to view saved cover letters</p>';
    return;
  }

  const result = await supabaseClient.getCoverLetters();
  const container = document.getElementById('savedLettersList');
  
  if (!result.success || !result.data || result.data.length === 0) {
    container.innerHTML = '<p class="small" style="color:var(--muted)">No saved cover letters yet</p>';
    return;
  }

  container.innerHTML = result.data.map(letter => `
    <div class="saved-letter-item">
      <div class="letter-header">
        <div>
          <strong>${letter.job_title}</strong> at ${letter.company_name}
          ${letter.ai_generated ? '<span class="badge">✨ AI</span>' : ''}
        </div>
        <div class="letter-actions">
          <button class="btn-small ghost load-letter" data-id="${letter.id}">Load</button>
          <button class="btn-small danger delete-letter" data-id="${letter.id}">Delete</button>
        </div>
      </div>
      <div class="small" style="color:var(--muted);margin-top:4px">
        Created: ${new Date(letter.created_at).toLocaleDateString()}
      </div>
    </div>
  `).join('');

  // Attach event listeners
  container.querySelectorAll('.load-letter').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const id = e.target.dataset.id;
      const result = await supabaseClient.getCoverLetter(id);
      if (result.success && result.data) {
        document.getElementById('company').value = result.data.company_name;
        document.getElementById('jobTitle').value = result.data.job_title;
        document.getElementById('jobDescription').value = result.data.job_description || '';
        document.getElementById('coverText').value = result.data.letter_content;
        updateCharCount();
        toast('📂 Cover letter loaded!');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  });

  container.querySelectorAll('.delete-letter').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      if (!confirm('Delete this cover letter?')) return;
      const id = e.target.dataset.id;
      const result = await supabaseClient.deleteCoverLetter(id);
      if (result.success) {
        toast('🗑️ Cover letter deleted');
        loadSavedCoverLetters();
      } else {
        toast('Failed to delete: ' + result.error, 'error');
      }
    });
  });
};

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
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
    
    // Load saved cover letters
    loadSavedCoverLetters();
  }

  // Character count
  document.getElementById('coverText').addEventListener('input', updateCharCount);
  updateCharCount();

  // Load from resume
  document.getElementById('loadFromResume').addEventListener('click', async () => {
    if (!supabaseClient.isAuthenticated()) {
      // Try localStorage
      const saved = localStorage.getItem('resume_data');
      if (saved) {
        const resume = JSON.parse(saved);
        document.getElementById('yourName').value = resume.full_name || '';
        document.getElementById('yourEmail').value = resume.email || '';
        
        // Build skills summary
        let skillsText = '';
        if (resume.professional_summary) {
          skillsText = resume.professional_summary;
        } else if (resume.skills && resume.skills.length > 0) {
          const allSkills = resume.skills.flatMap(s => s.items || []).join(', ');
          skillsText = `Skilled in: ${allSkills}`;
        }
        document.getElementById('keySkills').value = skillsText;
        toast('📂 Information loaded from local resume!');
      } else {
        toast('No resume found. Create one first!', 'error');
      }
      return;
    }

    setLoading(true);
    const result = await supabaseClient.getResume();
    setLoading(false);

    if (result.success && result.data) {
      document.getElementById('yourName').value = result.data.full_name || '';
      document.getElementById('yourEmail').value = result.data.email || '';
      
      // Build skills summary
      let skillsText = '';
      if (result.data.professional_summary) {
        skillsText = result.data.professional_summary;
      } else if (result.data.skills && result.data.skills.length > 0) {
        const allSkills = result.data.skills.flatMap(s => s.items || []).join(', ');
        skillsText = `Skilled in: ${allSkills}`;
      }
      document.getElementById('keySkills').value = skillsText;
      toast('📂 Information loaded from your resume!');
    } else {
      toast('No resume found. Create one first!', 'error');
    }
  });

  // AI Generate Cover Letter
  document.getElementById('generateCoverLetter').addEventListener('click', async () => {
    const company = document.getElementById('company').value;
    const jobTitle = document.getElementById('jobTitle').value;
    
    if (!company || !jobTitle) {
      toast('Please enter company name and job title', 'error');
      return;
    }

    const name = document.getElementById('yourName').value || 'Candidate';
    const skills = document.getElementById('keySkills').value || 'motivated professional';
    const jobDesc = document.getElementById('jobDescription').value;

    setLoading(true);
    
    // Check if we have full resume data
    if (supabaseClient.isAuthenticated()) {
      const resumeResult = await supabaseClient.getResume();
      if (resumeResult.success && resumeResult.data) {
        // Use full resume data for better generation
        const result = await groqClient.generateCoverLetter(
          resumeResult.data,
          {
            company_name: company,
            job_title: jobTitle,
            job_description: jobDesc
          }
        );
        
        setLoading(false);
        
        if (result.success) {
          document.getElementById('coverText').value = result.content;
          updateCharCount();
          toast('✨ AI generated your cover letter!');
        } else {
          toast('Failed to generate: ' + result.error, 'error');
        }
        return;
      }
    }
    
    // Fall back to quick generation
    const result = await groqClient.generateQuickCoverLetter(
      name,
      skills,
      company,
      jobTitle,
      jobDesc
    );
    
    setLoading(false);
    
    if (result.success) {
      document.getElementById('coverText').value = result.content;
      updateCharCount();
      toast('✨ AI generated your cover letter!');
    } else {
      toast('Failed to generate: ' + result.error, 'error');
    }
  });

  // Improve existing cover letter
  document.getElementById('improveCoverLetter').addEventListener('click', async () => {
    const currentText = document.getElementById('coverText').value;
    
    if (!currentText.trim()) {
      toast('Please write or generate a cover letter first', 'error');
      return;
    }

    const company = document.getElementById('company').value;
    const jobTitle = document.getElementById('jobTitle').value;
    const context = company && jobTitle ? `For ${jobTitle} at ${company}` : '';

    setLoading(true);
    const result = await groqClient.improveSection('cover letter', currentText, context);
    setLoading(false);

    if (result.success) {
      document.getElementById('coverText').value = result.content;
      updateCharCount();
      toast('✨ Cover letter improved with AI!');
    } else {
      toast('Failed to improve: ' + result.error, 'error');
    }
  });

  // Save cover letter
  document.getElementById('saveCoverLetter').addEventListener('click', async () => {
    const data = collectCoverLetterData();
    
    if (!data.company_name || !data.job_title || !data.letter_content) {
      toast('Please fill in company, job title, and letter content', 'error');
      return;
    }

    if (supabaseClient.isAuthenticated()) {
      setLoading(true);
      
      // Get resume ID if exists
      const resumeResult = await supabaseClient.getResume();
      const coverData = {
        ...data,
        resume_id: resumeResult.success && resumeResult.data ? resumeResult.data.id : null,
        ai_generated: true // Mark as AI generated if appropriate
      };
      
      const result = await supabaseClient.saveCoverLetter(coverData);
      setLoading(false);
      
      if (result.success) {
        toast('✅ Cover letter saved to cloud!');
        loadSavedCoverLetters();
      } else {
        toast('Failed to save: ' + result.error, 'error');
      }
    } else {
      // Save locally
      const saved = JSON.parse(localStorage.getItem('cover_letters') || '[]');
      saved.push({
        ...data,
        id: Date.now(),
        created_at: new Date().toISOString()
      });
      localStorage.setItem('cover_letters', JSON.stringify(saved));
      toast('💾 Cover letter saved locally');
    }
  });

  // Export as PDF
  document.getElementById('exportCoverLetter').addEventListener('click', () => {
    const data = collectCoverLetterData();
    
    if (!data.letter_content) {
      toast('Please write or generate a cover letter first', 'error');
      return;
    }

    const printWindow = window.open('', '_blank');
    const today = new Date().toLocaleDateString();
    
    printWindow.document.write(`
      <html>
        <head>
          <title>Cover Letter - ${data.company_name || 'Cover Letter'}</title>
          <style>
            body {
              font-family: 'Times New Roman', Times, serif;
              max-width: 700px;
              margin: 60px auto;
              line-height: 1.6;
              font-size: 12pt;
            }
            .header {
              margin-bottom: 30px;
            }
            .date {
              margin-bottom: 20px;
            }
            .recipient {
              margin-bottom: 20px;
            }
            .content {
              white-space: pre-wrap;
              text-align: justify;
            }
            .signature {
              margin-top: 40px;
            }
            @media print {
              body { margin: 40px; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            ${data.user_name ? `<div><strong>${data.user_name}</strong></div>` : ''}
            ${data.user_email ? `<div>${data.user_email}</div>` : ''}
          </div>
          <div class="date">${today}</div>
          <div class="recipient">
            ${data.company_name ? `<div><strong>${data.company_name}</strong></div>` : ''}
            ${data.job_title ? `<div>Re: ${data.job_title} Position</div>` : ''}
          </div>
          <div class="content">${data.letter_content}</div>
          <div class="signature">
            <div>Sincerely,</div>
            <div style="margin-top:40px">${data.user_name || '_________________'}</div>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  });
});
