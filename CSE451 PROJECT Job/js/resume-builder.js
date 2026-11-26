// Resume Builder JavaScript
// Handles all resume building functionality with AI integration

let educationCount = 1;
let experienceCount = 1;
let projectCount = 1;
let skillCategoryCount = 1;
let certificationCount = 1;

// Utility function for toast notifications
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

// Show/hide loading indicator
const setLoading = (isLoading) => {
  const indicator = document.getElementById('loadingIndicator');
  const form = document.getElementById('resume-form');
  if (indicator) {
    indicator.style.display = isLoading ? 'flex' : 'none';
  }
  if (form) {
    form.style.opacity = isLoading ? '0.5' : '1';
    form.style.pointerEvents = isLoading ? 'none' : 'auto';
  }
};

// Collect form data
const collectFormData = () => {
  const data = {
    full_name: document.getElementById('fullName')?.value || '',
    email: document.getElementById('email')?.value || '',
    phone: document.getElementById('phone')?.value || '',
    location: document.getElementById('location')?.value || '',
    linkedin_url: document.getElementById('linkedin')?.value || '',
    portfolio_url: document.getElementById('portfolio')?.value || '',
    professional_summary: document.getElementById('summary')?.value || '',
    education: [],
    experience: [],
    projects: [],
    skills: [],
    certifications: []
  };

  // Collect education entries
  document.querySelectorAll('.education-entry').forEach((entry, idx) => {
    const institution = entry.querySelector(`[name="edu_institution_${idx}"]`)?.value;
    const degree = entry.querySelector(`[name="edu_degree_${idx}"]`)?.value;
    if (institution || degree) {
      data.education.push({
        institution: institution || '',
        degree: degree || '',
        field: entry.querySelector(`[name="edu_field_${idx}"]`)?.value || '',
        start_date: entry.querySelector(`[name="edu_start_${idx}"]`)?.value || '',
        end_date: entry.querySelector(`[name="edu_end_${idx}"]`)?.value || '',
        gpa: entry.querySelector(`[name="edu_gpa_${idx}"]`)?.value || '',
        achievements: entry.querySelector(`[name="edu_achievements_${idx}"]`)?.value || ''
      });
    }
  });

  // Collect experience entries
  document.querySelectorAll('.experience-entry').forEach((entry, idx) => {
    const company = entry.querySelector(`[name="exp_company_${idx}"]`)?.value;
    const position = entry.querySelector(`[name="exp_position_${idx}"]`)?.value;
    if (company || position) {
      const responsibilities = entry.querySelector(`[name="exp_responsibilities_${idx}"]`)?.value || '';
      data.experience.push({
        company: company || '',
        position: position || '',
        location: entry.querySelector(`[name="exp_location_${idx}"]`)?.value || '',
        start_date: entry.querySelector(`[name="exp_start_${idx}"]`)?.value || '',
        end_date: entry.querySelector(`[name="exp_end_${idx}"]`)?.value || '',
        current: entry.querySelector(`[name="exp_current_${idx}"]`)?.checked || false,
        responsibilities: responsibilities.split('\n').filter(r => r.trim())
      });
    }
  });

  // Collect project entries
  document.querySelectorAll('.project-entry').forEach((entry, idx) => {
    const title = entry.querySelector(`[name="proj_title_${idx}"]`)?.value;
    if (title) {
      data.projects.push({
        title: title,
        description: entry.querySelector(`[name="proj_description_${idx}"]`)?.value || '',
        technologies: (entry.querySelector(`[name="proj_tech_${idx}"]`)?.value || '').split(',').map(t => t.trim()).filter(Boolean),
        url: entry.querySelector(`[name="proj_url_${idx}"]`)?.value || '',
        start_date: entry.querySelector(`[name="proj_start_${idx}"]`)?.value || '',
        end_date: entry.querySelector(`[name="proj_end_${idx}"]`)?.value || ''
      });
    }
  });

  // Collect skills
  document.querySelectorAll('.skill-category').forEach((entry, idx) => {
    const category = entry.querySelector(`[name="skill_category_${idx}"]`)?.value;
    const items = entry.querySelector(`[name="skill_items_${idx}"]`)?.value;
    if (items) {
      data.skills.push({
        category: category || 'Skills',
        items: items.split(',').map(s => s.trim()).filter(Boolean)
      });
    }
  });

  // Collect certifications
  document.querySelectorAll('.certification-entry').forEach((entry, idx) => {
    const name = entry.querySelector(`[name="cert_name_${idx}"]`)?.value;
    if (name) {
      data.certifications.push({
        name: name,
        issuer: entry.querySelector(`[name="cert_issuer_${idx}"]`)?.value || '',
        date: entry.querySelector(`[name="cert_date_${idx}"]`)?.value || '',
        url: entry.querySelector(`[name="cert_url_${idx}"]`)?.value || ''
      });
    }
  });

  return data;
};

// Populate form with data
const populateForm = (data) => {
  document.getElementById('fullName').value = data.full_name || '';
  document.getElementById('email').value = data.email || '';
  document.getElementById('phone').value = data.phone || '';
  document.getElementById('location').value = data.location || '';
  document.getElementById('linkedin').value = data.linkedin_url || '';
  document.getElementById('portfolio').value = data.portfolio_url || '';
  document.getElementById('summary').value = data.professional_summary || '';

  // Clear and populate education
  if (data.education && data.education.length > 0) {
    const container = document.getElementById('educationContainer');
    container.innerHTML = '';
    data.education.forEach((edu, idx) => {
      if (idx > 0) addEducationEntry();
      const entry = container.children[idx];
      entry.querySelector(`[name="edu_institution_${idx}"]`).value = edu.institution || '';
      entry.querySelector(`[name="edu_degree_${idx}"]`).value = edu.degree || '';
      entry.querySelector(`[name="edu_field_${idx}"]`).value = edu.field || '';
      entry.querySelector(`[name="edu_start_${idx}"]`).value = edu.start_date || '';
      entry.querySelector(`[name="edu_end_${idx}"]`).value = edu.end_date || '';
      entry.querySelector(`[name="edu_gpa_${idx}"]`).value = edu.gpa || '';
      entry.querySelector(`[name="edu_achievements_${idx}"]`).value = edu.achievements || '';
    });
  }

  // Similar for experience, projects, skills, certifications...
  updatePreview();
};

// Update preview
const updatePreview = () => {
  const data = collectFormData();
  const preview = document.getElementById('previewArea');
  
  let html = `<div class="resume-content">`;
  
  // Header
  html += `<div class="resume-header">
    <h2>${data.full_name || 'Your Name'}</h2>
    <div class="contact-info">`;
  if (data.email) html += `<span>📧 ${data.email}</span>`;
  if (data.phone) html += `<span>📱 ${data.phone}</span>`;
  if (data.location) html += `<span>📍 ${data.location}</span>`;
  if (data.linkedin_url) html += `<span><a href="${data.linkedin_url}" target="_blank">LinkedIn</a></span>`;
  if (data.portfolio_url) html += `<span><a href="${data.portfolio_url}" target="_blank">Portfolio</a></span>`;
  html += `</div></div>`;
  
  // Summary
  if (data.professional_summary) {
    html += `<div class="resume-section">
      <h3>Professional Summary</h3>
      <p>${data.professional_summary}</p>
    </div>`;
  }
  
  // Education
  if (data.education.length > 0) {
    html += `<div class="resume-section"><h3>Education</h3>`;
    data.education.forEach(edu => {
      html += `<div class="resume-item">
        <div class="item-header">
          <strong>${edu.degree}${edu.field ? ' in ' + edu.field : ''}</strong>
          <span>${edu.start_date || ''} - ${edu.end_date || ''}</span>
        </div>
        <div>${edu.institution}</div>`;
      if (edu.gpa) html += `<div>GPA: ${edu.gpa}</div>`;
      if (edu.achievements) html += `<div>${edu.achievements}</div>`;
      html += `</div>`;
    });
    html += `</div>`;
  }
  
  // Experience
  if (data.experience.length > 0) {
    html += `<div class="resume-section"><h3>Experience</h3>`;
    data.experience.forEach(exp => {
      html += `<div class="resume-item">
        <div class="item-header">
          <strong>${exp.position}</strong>
          <span>${exp.start_date || ''} - ${exp.current ? 'Present' : exp.end_date || ''}</span>
        </div>
        <div>${exp.company}${exp.location ? ' • ' + exp.location : ''}</div>`;
      if (exp.responsibilities.length > 0) {
        html += `<ul>`;
        exp.responsibilities.forEach(r => html += `<li>${r}</li>`);
        html += `</ul>`;
      }
      html += `</div>`;
    });
    html += `</div>`;
  }
  
  // Projects
  if (data.projects.length > 0) {
    html += `<div class="resume-section"><h3>Projects</h3>`;
    data.projects.forEach(proj => {
      html += `<div class="resume-item">
        <div class="item-header">
          <strong>${proj.title}</strong>
          ${proj.url ? `<a href="${proj.url}" target="_blank">View →</a>` : ''}
        </div>`;
      if (proj.technologies.length > 0) {
        html += `<div><em>Technologies: ${proj.technologies.join(', ')}</em></div>`;
      }
      if (proj.description) html += `<div>${proj.description}</div>`;
      html += `</div>`;
    });
    html += `</div>`;
  }
  
  // Skills
  if (data.skills.length > 0) {
    html += `<div class="resume-section"><h3>Skills</h3>`;
    data.skills.forEach(skillSet => {
      html += `<div class="skill-group">
        <strong>${skillSet.category}:</strong> ${skillSet.items.join(', ')}
      </div>`;
    });
    html += `</div>`;
  }
  
  // Certifications
  if (data.certifications.length > 0) {
    html += `<div class="resume-section"><h3>Certifications</h3>`;
    data.certifications.forEach(cert => {
      html += `<div class="resume-item">
        <strong>${cert.name}</strong> - ${cert.issuer} (${cert.date})
        ${cert.url ? `<a href="${cert.url}" target="_blank">View</a>` : ''}
      </div>`;
    });
    html += `</div>`;
  }
  
  html += `</div>`;
  preview.innerHTML = html;
};

// Add education entry
const addEducationEntry = () => {
  const container = document.getElementById('educationContainer');
  const entry = document.createElement('div');
  entry.className = 'education-entry';
  entry.dataset.entry = educationCount;
  entry.innerHTML = `
    <div class="form-row">
      <div>
        <label>Institution</label>
        <input type="text" name="edu_institution_${educationCount}" placeholder="University Name"/>
      </div>
      <div>
        <label>Degree</label>
        <input type="text" name="edu_degree_${educationCount}" placeholder="B.Sc. Computer Science"/>
      </div>
    </div>
    <div class="form-row">
      <div>
        <label>Field of Study</label>
        <input type="text" name="edu_field_${educationCount}" placeholder="Computer Science"/>
      </div>
      <div class="form-row" style="grid-template-columns: 1fr 1fr">
        <div>
          <label>Start Date</label>
          <input type="month" name="edu_start_${educationCount}"/>
        </div>
        <div>
          <label>End Date</label>
          <input type="month" name="edu_end_${educationCount}"/>
        </div>
      </div>
    </div>
    <div class="form-row">
      <div>
        <label>GPA (Optional)</label>
        <input type="text" name="edu_gpa_${educationCount}" placeholder="3.8/4.0"/>
      </div>
      <div>
        <label>Achievements/Coursework</label>
        <input type="text" name="edu_achievements_${educationCount}" placeholder="Dean's List, Relevant coursework"/>
      </div>
    </div>
    <button type="button" class="remove-entry btn-small danger" data-type="education" data-entry="${educationCount}">Remove</button>
    <hr style="margin:16px 0;border:none;border-top:1px solid #eef3fb"/>
  `;
  container.appendChild(entry);
  educationCount++;
  attachInputListeners();
};

// Add experience entry
const addExperienceEntry = () => {
  const container = document.getElementById('experienceContainer');
  const entry = document.createElement('div');
  entry.className = 'experience-entry';
  entry.dataset.entry = experienceCount;
  entry.innerHTML = `
    <div class="form-row">
      <div>
        <label>Company</label>
        <input type="text" name="exp_company_${experienceCount}" placeholder="Company Name"/>
      </div>
      <div>
        <label>Position</label>
        <input type="text" name="exp_position_${experienceCount}" placeholder="Software Developer"/>
      </div>
    </div>
    <div class="form-row">
      <div>
        <label>Location</label>
        <input type="text" name="exp_location_${experienceCount}" placeholder="City, State"/>
      </div>
      <div class="form-row" style="grid-template-columns: 1fr 1fr">
        <div>
          <label>Start Date</label>
          <input type="month" name="exp_start_${experienceCount}"/>
        </div>
        <div>
          <label>End Date</label>
          <input type="month" name="exp_end_${experienceCount}"/>
          <label style="font-size:12px;margin-top:4px"><input type="checkbox" name="exp_current_${experienceCount}"/> Current</label>
        </div>
      </div>
    </div>
    <div class="form-row full">
      <div>
        <label>Responsibilities & Achievements</label>
        <textarea name="exp_responsibilities_${experienceCount}" rows="4" placeholder="• Built features&#10;• Improved performance"></textarea>
        <button type="button" class="btn-small ghost mt-8 optimize-exp" data-entry="${experienceCount}">✨ AI Optimize</button>
      </div>
    </div>
    <button type="button" class="remove-entry btn-small danger" data-type="experience" data-entry="${experienceCount}">Remove</button>
    <hr style="margin:16px 0;border:none;border-top:1px solid #eef3fb"/>
  `;
  container.appendChild(entry);
  experienceCount++;
  attachInputListeners();
  attachOptimizeListeners();
};

// Add project entry
const addProjectEntry = () => {
  const container = document.getElementById('projectsContainer');
  const entry = document.createElement('div');
  entry.className = 'project-entry';
  entry.dataset.entry = projectCount;
  entry.innerHTML = `
    <div class="form-row">
      <div>
        <label>Project Title</label>
        <input type="text" name="proj_title_${projectCount}" placeholder="E-commerce Platform"/>
      </div>
      <div>
        <label>Technologies Used</label>
        <input type="text" name="proj_tech_${projectCount}" placeholder="React, Node.js, MongoDB"/>
      </div>
    </div>
    <div class="form-row full">
      <div>
        <label>Description</label>
        <textarea name="proj_description_${projectCount}" rows="3" placeholder="Describe what you built"></textarea>
        <button type="button" class="btn-small ghost mt-8 optimize-proj" data-entry="${projectCount}">✨ AI Optimize</button>
      </div>
    </div>
    <div class="form-row">
      <div>
        <label>Project URL (Optional)</label>
        <input type="url" name="proj_url_${projectCount}" placeholder="https://github.com/yourproject"/>
      </div>
      <div class="form-row" style="grid-template-columns: 1fr 1fr">
        <div>
          <label>Start Date</label>
          <input type="month" name="proj_start_${projectCount}"/>
        </div>
        <div>
          <label>End Date</label>
          <input type="month" name="proj_end_${projectCount}"/>
        </div>
      </div>
    </div>
    <button type="button" class="remove-entry btn-small danger" data-type="project" data-entry="${projectCount}">Remove</button>
    <hr style="margin:16px 0;border:none;border-top:1px solid #eef3fb"/>
  `;
  container.appendChild(entry);
  projectCount++;
  attachInputListeners();
  attachOptimizeListeners();
};

// Add skill category
const addSkillCategory = () => {
  const container = document.getElementById('skillsContainer');
  const entry = document.createElement('div');
  entry.className = 'skill-category';
  entry.dataset.entry = skillCategoryCount;
  entry.innerHTML = `
    <div class="form-row">
      <div>
        <label>Category</label>
        <input type="text" name="skill_category_${skillCategoryCount}" placeholder="Soft Skills"/>
      </div>
      <div>
        <label>Skills (comma separated)</label>
        <input type="text" name="skill_items_${skillCategoryCount}" placeholder="Leadership, Communication"/>
      </div>
    </div>
    <button type="button" class="remove-entry btn-small danger" data-type="skill" data-entry="${skillCategoryCount}">Remove</button>
    <hr style="margin:16px 0;border:none;border-top:1px solid #eef3fb"/>
  `;
  container.appendChild(entry);
  skillCategoryCount++;
  attachInputListeners();
};

// Add certification
const addCertification = () => {
  const container = document.getElementById('certificationsContainer');
  const entry = document.createElement('div');
  entry.className = 'certification-entry';
  entry.dataset.entry = certificationCount;
  entry.innerHTML = `
    <div class="form-row">
      <div>
        <label>Certification Name</label>
        <input type="text" name="cert_name_${certificationCount}" placeholder="AWS Certified Developer"/>
      </div>
      <div>
        <label>Issuing Organization</label>
        <input type="text" name="cert_issuer_${certificationCount}" placeholder="Amazon Web Services"/>
      </div>
    </div>
    <div class="form-row">
      <div>
        <label>Date Obtained</label>
        <input type="month" name="cert_date_${certificationCount}"/>
      </div>
      <div>
        <label>Credential URL (Optional)</label>
        <input type="url" name="cert_url_${certificationCount}" placeholder="https://credential-url.com"/>
      </div>
    </div>
    <button type="button" class="remove-entry btn-small danger" data-type="certification" data-entry="${certificationCount}">Remove</button>
    <hr style="margin:16px 0;border:none;border-top:1px solid #eef3fb"/>
  `;
  container.appendChild(entry);
  certificationCount++;
  attachInputListeners();
};

// Attach input listeners for live preview
const attachInputListeners = () => {
  document.querySelectorAll('input, textarea, select').forEach(el => {
    el.removeEventListener('input', updatePreview);
    el.addEventListener('input', updatePreview);
  });
};

// Attach optimize button listeners
const attachOptimizeListeners = () => {
  document.querySelectorAll('.optimize-exp').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const entry = e.target.dataset.entry;
      const textarea = document.querySelector(`[name="exp_responsibilities_${entry}"]`);
      if (!textarea.value.trim()) {
        toast('Please enter some content first', 'error');
        return;
      }
      
      setLoading(true);
      const result = await groqClient.optimizeResumeContent('experience', textarea.value);
      setLoading(false);
      
      if (result.success) {
        textarea.value = result.content;
        updatePreview();
        toast('✨ Content optimized with AI!');
      } else {
        toast('Failed to optimize: ' + result.error, 'error');
      }
    });
  });

  document.querySelectorAll('.optimize-proj').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const entry = e.target.dataset.entry;
      const textarea = document.querySelector(`[name="proj_description_${entry}"]`);
      if (!textarea.value.trim()) {
        toast('Please enter some content first', 'error');
        return;
      }
      
      setLoading(true);
      const result = await groqClient.optimizeResumeContent('projects', textarea.value);
      setLoading(false);
      
      if (result.success) {
        textarea.value = result.content;
        updatePreview();
        toast('✨ Content optimized with AI!');
      } else {
        toast('Failed to optimize: ' + result.error, 'error');
      }
    });
  });
};

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
  // Check authentication
  if (!supabaseClient.isAuthenticated()) {
    const continueAnyway = confirm('You are not signed in. Your resume will only be saved locally. Sign in to save to cloud?');
    if (!continueAnyway) {
      window.location.href = 'login.html';
      return;
    }
  } else {
    // Update UI for logged in user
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

  // Attach event listeners
  document.getElementById('addEducation').addEventListener('click', addEducationEntry);
  document.getElementById('addExperience').addEventListener('click', addExperienceEntry);
  document.getElementById('addProject').addEventListener('click', addProjectEntry);
  document.getElementById('addSkillCategory').addEventListener('click', addSkillCategory);
  document.getElementById('addCertification').addEventListener('click', addCertification);

  // Remove entry listeners
  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('remove-entry')) {
      e.target.closest('[data-entry]').remove();
      updatePreview();
    }
  });

  // Generate summary with AI
  document.getElementById('generateSummary').addEventListener('click', async () => {
    const data = collectFormData();
    if (!data.full_name) {
      toast('Please fill in your name first', 'error');
      return;
    }
    
    setLoading(true);
    const result = await groqClient.generateProfessionalSummary(data);
    setLoading(false);
    
    if (result.success) {
      document.getElementById('summary').value = result.content;
      updatePreview();
      toast('✨ Professional summary generated!');
    } else {
      toast('Failed to generate summary: ' + result.error, 'error');
    }
  });

  // Generate complete resume with AI
  document.getElementById('generateCompleteResume').addEventListener('click', async () => {
    const data = collectFormData();
    if (!data.full_name || !data.email) {
      toast('Please fill in at least your name and email', 'error');
      return;
    }
    
    if (!confirm('This will use AI to optimize all sections of your resume. Continue?')) {
      return;
    }
    
    setLoading(true);
    const result = await groqClient.generateCompleteResume(data);
    setLoading(false);
    
    if (result.success) {
      try {
        const generated = JSON.parse(result.content);
        document.getElementById('summary').value = generated.professional_summary || data.professional_summary;
        
        toast('✨ Resume generated and optimized with AI!');
        updatePreview();
        
        if (generated.suggestions && generated.suggestions.length > 0) {
          setTimeout(() => {
            alert('💡 AI Suggestions:\n\n' + generated.suggestions.join('\n\n'));
          }, 500);
        }
      } catch (e) {
        console.error('Parse error:', e);
        toast('Generated content, but had trouble formatting it', 'error');
      }
    } else {
      toast('Failed to generate resume: ' + result.error, 'error');
    }
  });

  // Save resume
  document.getElementById('saveResume').addEventListener('click', async () => {
    const data = collectFormData();
    
    if (!data.full_name || !data.email) {
      toast('Please fill in at least your name and email', 'error');
      return;
    }
    
    if (supabaseClient.isAuthenticated()) {
      setLoading(true);
      const result = await supabaseClient.saveResume(data);
      setLoading(false);
      
      if (result.success) {
        toast('✅ Resume saved to cloud!');
      } else {
        toast('Failed to save: ' + result.error, 'error');
      }
    } else {
      // Save locally
      localStorage.setItem('resume_data', JSON.stringify(data));
      toast('💾 Resume saved locally');
    }
  });

  // Load resume
  document.getElementById('loadResume').addEventListener('click', async () => {
    if (supabaseClient.isAuthenticated()) {
      setLoading(true);
      const result = await supabaseClient.getResume();
      setLoading(false);
      
      if (result.success && result.data) {
        populateForm(result.data);
        toast('📂 Resume loaded from cloud!');
      } else if (result.success) {
        toast('No saved resume found', 'error');
      } else {
        toast('Failed to load: ' + result.error, 'error');
      }
    } else {
      // Load from localStorage
      const saved = localStorage.getItem('resume_data');
      if (saved) {
        populateForm(JSON.parse(saved));
        toast('📂 Resume loaded from local storage!');
      } else {
        toast('No saved resume found', 'error');
      }
    }
  });

  // Export PDF
  document.getElementById('exportPdf').addEventListener('click', () => {
    const preview = document.getElementById('previewArea');
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Resume - ${document.getElementById('fullName').value || 'Resume'}</title>
          <style>
            body { font-family: Arial, sans-serif; max-width: 800px; margin: 40px auto; }
            .resume-header { text-align: center; margin-bottom: 20px; }
            .resume-header h2 { margin: 0; font-size: 28px; }
            .contact-info { margin-top: 10px; }
            .contact-info span { margin: 0 10px; font-size: 14px; }
            .resume-section { margin: 20px 0; }
            .resume-section h3 { border-bottom: 2px solid #333; padding-bottom: 5px; }
            .resume-item { margin: 15px 0; }
            .item-header { display: flex; justify-content: space-between; margin-bottom: 5px; }
            ul { margin: 5px 0; padding-left: 20px; }
            @media print {
              body { margin: 0; }
            }
          </style>
        </head>
        <body>${preview.innerHTML}</body>
      </html>
    `);
    printWindow.document.close();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  });

  attachInputListeners();
  attachOptimizeListeners();
  updatePreview();
});
