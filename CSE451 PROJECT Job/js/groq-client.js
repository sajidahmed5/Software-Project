// Groq API Client Module
// This module handles all AI generation using Groq API

class GroqClient {
  constructor() {
    if (typeof CONFIG === 'undefined') {
      throw new Error('CONFIG is not defined. Please create config.js from config.example.js');
    }
    
    this.apiKey = CONFIG.groq.apiKey;
    this.model = CONFIG.groq.model;
    this.baseUrl = CONFIG.groq.baseUrl;
  }

  // Generic method to call Groq API
  async callGroq(messages, temperature = 0.7, maxTokens = 2048) {
    try {
      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: this.model,
          messages: messages,
          temperature: temperature,
          max_tokens: maxTokens
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Groq API request failed');
      }

      const data = await response.json();
      return {
        success: true,
        content: data.choices[0].message.content,
        usage: data.usage
      };
    } catch (error) {
      console.error('Groq API error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Generate professional summary based on user data
  async generateProfessionalSummary(resumeData) {
    const prompt = `You are an expert career counselor and resume writer. Based on the following information about a job seeker, write a compelling professional summary (2-3 sentences) that highlights their strengths, skills, and career objectives.

Job Seeker Information:
- Name: ${resumeData.full_name || 'Graduate'}
- Education: ${JSON.stringify(resumeData.education || [])}
- Experience: ${JSON.stringify(resumeData.experience || [])}
- Projects: ${JSON.stringify(resumeData.projects || [])}
- Skills: ${JSON.stringify(resumeData.skills || [])}

Write a professional summary that is:
1. Concise and impactful (2-3 sentences)
2. Highlights key strengths and achievements
3. Shows career direction and value proposition
4. Uses action-oriented language
5. Tailored for entry-level to mid-level positions

Professional Summary:`;

    const messages = [
      {
        role: 'system',
        content: 'You are an expert resume writer specializing in helping fresh graduates and early-career professionals create compelling professional summaries.'
      },
      {
        role: 'user',
        content: prompt
      }
    ];

    return await this.callGroq(messages, 0.8, 200);
  }

  // Optimize resume bullet points
  async optimizeResumeContent(section, content) {
    const sectionPrompts = {
      experience: 'Transform the following work experience description into 3-5 professional, action-oriented bullet points that quantify achievements where possible:',
      projects: 'Transform the following project description into 3-4 professional bullet points highlighting technologies used, your role, and impact:',
      education: 'Enhance the following education information with relevant coursework, achievements, and GPA (if strong):'
    };

    const prompt = `${sectionPrompts[section] || 'Improve the following content:'}\n\n${content}\n\nOptimized bullet points:`;

    const messages = [
      {
        role: 'system',
        content: 'You are an expert resume writer. Create compelling, ATS-friendly bullet points that showcase achievements and skills.'
      },
      {
        role: 'user',
        content: prompt
      }
    ];

    return await this.callGroq(messages, 0.7, 400);
  }

  // Generate complete resume from user input
  async generateCompleteResume(resumeData) {
    const prompt = `You are an expert resume writer. Based on the following information, create a complete, professional resume with optimized content for each section.

Personal Information:
- Name: ${resumeData.full_name}
- Email: ${resumeData.email}
- Phone: ${resumeData.phone || 'Not provided'}
- Location: ${resumeData.location || 'Not provided'}

Education:
${JSON.stringify(resumeData.education, null, 2)}

Experience:
${JSON.stringify(resumeData.experience, null, 2)}

Projects:
${JSON.stringify(resumeData.projects, null, 2)}

Skills:
${JSON.stringify(resumeData.skills, null, 2)}

Generate a JSON object with the following structure:
{
  "professional_summary": "2-3 sentence compelling summary",
  "education": [...optimized education entries with achievements],
  "experience": [...optimized experience with quantified bullet points],
  "projects": [...enhanced project descriptions],
  "skills": [...organized skill categories],
  "suggestions": ["tip 1", "tip 2", "tip 3"]
}

Make it ATS-friendly, achievement-focused, and tailored for entry-level to mid-level positions.`;

    const messages = [
      {
        role: 'system',
        content: 'You are an expert resume writer with deep knowledge of ATS systems and hiring best practices. Always return valid JSON.'
      },
      {
        role: 'user',
        content: prompt
      }
    ];

    return await this.callGroq(messages, 0.7, 2048);
  }

  // Generate cover letter
  async generateCoverLetter(resumeData, jobData) {
    const prompt = `You are an expert career counselor. Write a professional, compelling cover letter for the following job application.

Job Information:
- Company: ${jobData.company_name}
- Position: ${jobData.job_title}
- Job Description: ${jobData.job_description || 'Not provided'}

Candidate Information:
- Name: ${resumeData.full_name}
- Current Role/Status: ${resumeData.professional_summary || 'Recent graduate'}
- Key Skills: ${JSON.stringify(resumeData.skills)}
- Relevant Experience: ${JSON.stringify(resumeData.experience)}
- Notable Projects: ${JSON.stringify(resumeData.projects)}

Write a cover letter that:
1. Opens with a strong hook showing enthusiasm and fit
2. Highlights 2-3 relevant experiences/projects that match the job
3. Demonstrates knowledge of the company (if job description provided)
4. Shows personality while maintaining professionalism
5. Closes with a clear call to action
6. Is 3-4 paragraphs long
7. Uses specific examples and achievements

Cover Letter:`;

    const messages = [
      {
        role: 'system',
        content: 'You are an expert career counselor specializing in helping job seekers create personalized, compelling cover letters that get interviews.'
      },
      {
        role: 'user',
        content: prompt
      }
    ];

    return await this.callGroq(messages, 0.8, 1500);
  }

  // Generate cover letter for a specific job (without full resume data)
  async generateQuickCoverLetter(name, skills, company, jobTitle, jobDescription = '') {
    const prompt = `Write a professional cover letter for ${name} applying for the ${jobTitle} position at ${company}.

Skills and Background: ${skills}
${jobDescription ? `Job Description: ${jobDescription}` : ''}

Create a compelling 3-4 paragraph cover letter that highlights relevant skills and shows enthusiasm for the role.`;

    const messages = [
      {
        role: 'system',
        content: 'You are an expert career counselor. Write personalized, professional cover letters.'
      },
      {
        role: 'user',
        content: prompt
      }
    ];

    return await this.callGroq(messages, 0.8, 1000);
  }

  // Analyze job description and suggest matching skills
  async analyzeJobMatch(resumeData, jobDescription) {
    const prompt = `Analyze how well this candidate matches the job requirements and provide specific suggestions.

Candidate Skills and Experience:
${JSON.stringify(resumeData, null, 2)}

Job Description:
${jobDescription}

Provide a JSON response with:
{
  "match_score": 0-100,
  "matching_skills": ["skill1", "skill2"],
  "missing_skills": ["skill1", "skill2"],
  "suggestions": ["suggestion 1", "suggestion 2"],
  "resume_improvements": ["improvement 1", "improvement 2"]
}`;

    const messages = [
      {
        role: 'system',
        content: 'You are an expert recruiter and career counselor. Analyze job-candidate fit and provide actionable advice. Always return valid JSON.'
      },
      {
        role: 'user',
        content: prompt
      }
    ];

    return await this.callGroq(messages, 0.5, 1024);
  }

  // Improve specific resume section
  async improveSection(sectionName, sectionContent, context = '') {
    const prompt = `Improve the following ${sectionName} section of a resume:

Current Content:
${sectionContent}

${context ? `Additional Context: ${context}` : ''}

Provide an improved version that is:
- More impactful and achievement-focused
- Uses strong action verbs
- Quantifies results where possible
- Is ATS-friendly
- Concise and professional

Improved ${sectionName}:`;

    const messages = [
      {
        role: 'system',
        content: 'You are an expert resume writer. Improve resume content to be more impactful and professional.'
      },
      {
        role: 'user',
        content: prompt
      }
    ];

    return await this.callGroq(messages, 0.7, 800);
  }
}

// Export singleton instance
const groqClient = new GroqClient();
