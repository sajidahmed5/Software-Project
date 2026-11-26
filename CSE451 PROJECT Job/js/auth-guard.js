// Enforce the requested flow: authentication first, then the existing JobBuddy app.
// Load this after config.js and js/supabase-client.js on protected pages.
(async function () {
  const path = window.location.pathname.toLowerCase();
  const page = path.split('/').pop() || 'index.html';
  const publicPages = ['login.html', 'reset-password.html'];
  if (publicPages.includes(page)) {
    document.documentElement.classList.add('auth-checked');
    return;
  }

  // Hide protected content until the current session has been checked.
  document.documentElement.classList.add('auth-checking');
  try {
    if (typeof supabaseClient === 'undefined' || !supabaseClient.configured) {
      window.location.replace('login.html?reason=setup');
      return;
    }
    await supabaseClient.ready;
    if (!supabaseClient.isAuthenticated()) {
      const next = encodeURIComponent(page + window.location.search + window.location.hash);
      window.location.replace('login.html?next=' + next);
      return;
    }
    document.documentElement.classList.remove('auth-checking');
    document.documentElement.classList.add('auth-checked');
  } catch (error) {
    console.error('Could not verify JobBuddy session:', error);
    window.location.replace('login.html?reason=session');
  }
})();
