// Supabase Client Module
// This module handles all Supabase operations including authentication and database

class SupabaseClient {
  constructor() {
    this.currentUser = null;
    this.supabase = null;
    this.configured = false;
    const settings = typeof CONFIG !== 'undefined' ? CONFIG?.supabase : null;
    const url = settings?.url;
    const anonKey = settings?.anonKey;
    const hasRealConfig = typeof url === 'string' && /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url)
      && typeof anonKey === 'string' && anonKey.length > 20 && !/YOUR_SUPABASE|PLACEHOLDER/i.test(anonKey);
    if (hasRealConfig && window.supabase?.createClient) {
      this.supabase = window.supabase.createClient(url, anonKey);
      this.configured = true;
      this.ready = this.initAuth();
    } else {
      this.ready = Promise.resolve(null);
      console.warn('JobBuddy authentication is not configured. Add real Supabase credentials to config.js.');
    }
  }

  // Initialize authentication state before checking the current session.
  async initAuth() {
    if (!this.supabase) return null;
    const { data: { session } } = await this.supabase.auth.getSession();
    this.currentUser = session?.user || null;
    this.supabase.auth.onAuthStateChange((event, session) => {
      this.currentUser = session?.user || null;
      this.handleAuthChange(event, session);
    });
    return this.currentUser;
  }

  // Return a helpful message when the project's Supabase credentials are missing.
  configurationError() {
    return 'Authentication is not connected yet. Add your Supabase URL and anon/public key to config.js, then try again.';
  }

  // Handle authentication state changes
  handleAuthChange(event, session) {
    if (event === 'SIGNED_IN') {
      console.log('User signed in:', session.user.email);
      // Redirect to home or dashboard if on login page
      if (window.location.pathname.includes('login.html')) {
        window.location.href = 'index.html';
      }
    } else if (event === 'SIGNED_OUT') {
      console.log('User signed out');
      // Redirect to login if on protected pages
      const protectedPages = ['resume.html', 'cover.html'];
      if (protectedPages.some(page => window.location.pathname.includes(page))) {
        window.location.href = 'login.html';
      }
    }
  }

  // Check if user is authenticated
  isAuthenticated() {
    return this.currentUser !== null;
  }

  // Get current user
  getCurrentUser() {
    return this.currentUser;
  }

  // Sign up with email and password
  async signUp(email, password, fullName) {
    try {
      if (!this.configured) return { success: false, error: this.configurationError() };
      const { data, error } = await this.supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/login.html?verified=1`,
          data: { full_name: fullName }
        }
      });

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Sign up error:', error);
      return { success: false, error: error.message };
    }
  }

  // Sign in with email and password
  async signIn(email, password) {
    try {
      if (!this.configured) return { success: false, error: this.configurationError() };
      const { data, error } = await this.supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Sign in error:', error);
      return { success: false, error: error.message };
    }
  }

  // Resend the Supabase email confirmation message.
  async resendVerification(email) {
    try {
      if (!this.configured) return { success: false, error: this.configurationError() };
      const { error } = await this.supabase.auth.resend({ type: 'signup', email,
        options: { emailRedirectTo: `${window.location.origin}/login.html?verified=1` }
      });
      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Resend verification error:', error);
      return { success: false, error: error.message };
    }
  }

  // Sign out
  async signOut() {
    try {
      if (!this.configured) return { success: false, error: this.configurationError() };
      const { error } = await this.supabase.auth.signOut();
      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Sign out error:', error);
      return { success: false, error: error.message };
    }
  }

  // Reset password
  async resetPassword(email) {
    try {
      if (!this.configured) return { success: false, error: this.configurationError() };
      const { error } = await this.supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password.html`
      });
      
      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Password reset error:', error);
      return { success: false, error: error.message };
    }
  }

  // ============ RESUME OPERATIONS ============

  // Create or update resume
  async saveResume(resumeData) {
    if (!this.currentUser) {
      return { success: false, error: 'User not authenticated' };
    }

    try {
      const dataToSave = {
        user_id: this.currentUser.id,
        ...resumeData,
        updated_at: new Date().toISOString()
      };

      // Check if resume exists for this user
      const { data: existing } = await this.supabase
        .from('resumes')
        .select('id')
        .eq('user_id', this.currentUser.id)
        .single();

      let result;
      if (existing) {
        // Update existing resume
        result = await this.supabase
          .from('resumes')
          .update(dataToSave)
          .eq('id', existing.id)
          .select()
          .single();
      } else {
        // Insert new resume
        result = await this.supabase
          .from('resumes')
          .insert(dataToSave)
          .select()
          .single();
      }

      if (result.error) throw result.error;
      return { success: true, data: result.data };
    } catch (error) {
      console.error('Save resume error:', error);
      return { success: false, error: error.message };
    }
  }

  // Get user's resume
  async getResume() {
    if (!this.currentUser) {
      return { success: false, error: 'User not authenticated' };
    }

    try {
      const { data, error } = await this.supabase
        .from('resumes')
        .select('*')
        .eq('user_id', this.currentUser.id)
        .single();

      if (error && error.code !== 'PGRST116') throw error; // PGRST116 = no rows
      return { success: true, data: data || null };
    } catch (error) {
      console.error('Get resume error:', error);
      return { success: false, error: error.message };
    }
  }

  // ============ COVER LETTER OPERATIONS ============

  // Save cover letter
  async saveCoverLetter(coverLetterData) {
    if (!this.currentUser) {
      return { success: false, error: 'User not authenticated' };
    }

    try {
      const dataToSave = {
        user_id: this.currentUser.id,
        ...coverLetterData,
        created_at: new Date().toISOString()
      };

      const { data, error } = await this.supabase
        .from('cover_letters')
        .insert(dataToSave)
        .select()
        .single();

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Save cover letter error:', error);
      return { success: false, error: error.message };
    }
  }

  // Get all cover letters for user
  async getCoverLetters() {
    if (!this.currentUser) {
      return { success: false, error: 'User not authenticated' };
    }

    try {
      const { data, error } = await this.supabase
        .from('cover_letters')
        .select('*')
        .eq('user_id', this.currentUser.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Get cover letters error:', error);
      return { success: false, error: error.message };
    }
  }

  // Get single cover letter
  async getCoverLetter(id) {
    if (!this.currentUser) {
      return { success: false, error: 'User not authenticated' };
    }

    try {
      const { data, error } = await this.supabase
        .from('cover_letters')
        .select('*')
        .eq('id', id)
        .eq('user_id', this.currentUser.id)
        .single();

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Get cover letter error:', error);
      return { success: false, error: error.message };
    }
  }

  // Delete cover letter
  async deleteCoverLetter(id) {
    if (!this.currentUser) {
      return { success: false, error: 'User not authenticated' };
    }

    try {
      const { error } = await this.supabase
        .from('cover_letters')
        .delete()
        .eq('id', id)
        .eq('user_id', this.currentUser.id);

      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Delete cover letter error:', error);
      return { success: false, error: error.message };
    }
  }

  // ============ SAVED JOBS OPERATIONS ============

  // Save a job
  async saveJob(jobData) {
    if (!this.currentUser) {
      return { success: false, error: 'User not authenticated' };
    }

    try {
      const dataToSave = {
        user_id: this.currentUser.id,
        ...jobData
      };

      const { data, error } = await this.supabase
        .from('saved_jobs')
        .insert(dataToSave)
        .select()
        .single();

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Save job error:', error);
      return { success: false, error: error.message };
    }
  }

  // Get all saved jobs
  async getSavedJobs() {
    if (!this.currentUser) {
      return { success: false, error: 'User not authenticated' };
    }

    try {
      const { data, error } = await this.supabase
        .from('saved_jobs')
        .select('*')
        .eq('user_id', this.currentUser.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Get saved jobs error:', error);
      return { success: false, error: error.message };
    }
  }

  // Update job application status
  async updateJobStatus(jobId, status, applied = false) {
    if (!this.currentUser) {
      return { success: false, error: 'User not authenticated' };
    }

    try {
      const updateData = { status };
      if (applied) {
        updateData.applied = true;
        updateData.application_date = new Date().toISOString();
      }

      const { data, error } = await this.supabase
        .from('saved_jobs')
        .update(updateData)
        .eq('id', jobId)
        .eq('user_id', this.currentUser.id)
        .select()
        .single();

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Update job status error:', error);
      return { success: false, error: error.message };
    }
  }

  // Delete saved job
  async deleteSavedJob(jobId) {
    if (!this.currentUser) {
      return { success: false, error: 'User not authenticated' };
    }

    try {
      const { error } = await this.supabase
        .from('saved_jobs')
        .delete()
        .eq('id', jobId)
        .eq('user_id', this.currentUser.id);

      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Delete saved job error:', error);
      return { success: false, error: error.message };
    }
  }
}

// Export singleton instance
const supabaseClient = new SupabaseClient();
