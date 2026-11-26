// JobBuddy account access: sign-in, registration, email verification and password reset.
const $ = (id) => document.getElementById(id);
const showMessage = (id, message) => { const el=$(id); if (el) { el.textContent=message; el.style.display='block'; } };
const hideMessage = (id) => { const el=$(id); if (el) { el.textContent=''; el.style.display='none'; } };
const setLoading = (id, loading) => {
  const button=$(id); if(!button) return;
  button.disabled=loading; button.setAttribute('aria-busy', String(loading));
  const text=button.querySelector('.btn-text'), busy=button.querySelector('.btn-loading');
  if(text) text.style.display=loading?'none':'inline';
  if(busy) busy.style.display=loading?'inline':'none';
};
const friendlyError = (message='') => {
  const m=message.toLowerCase();
  if(m.includes('email not confirmed') || m.includes('email_not_confirmed')) return 'Please verify your email first. Open the confirmation link sent to your inbox, then sign in. You can request a new link below.';
  if(m.includes('invalid login credentials')) return 'Email or password is incorrect. Check your details and try again.';
  if(m.includes('user already registered')) return 'An account already exists for this email. Try signing in instead.';
  if(m.includes('password should be at least')) return 'Choose a stronger password with at least 8 characters.';
  return message || 'Something went wrong. Please try again.';
};
function showTab(tab) {
  const isLogin=tab==='login', isSignup=tab==='signup', isReset=tab==='reset';
  $('loginForm').style.display=isLogin?'block':'none'; $('signupForm').style.display=isSignup?'block':'none'; $('resetForm').style.display=isReset?'block':'none';
  $('showLogin').classList.toggle('active',isLogin); $('showSignup').classList.toggle('active',isSignup);
  $('showLogin').setAttribute('aria-selected',String(isLogin)); $('showSignup').setAttribute('aria-selected',String(isSignup));
  ['loginError','loginSuccess','signupError','signupSuccess','resetError','resetSuccess'].forEach(hideMessage);
}
document.addEventListener('DOMContentLoaded', async () => {
  if (typeof supabaseClient === 'undefined') return;
  if (!supabaseClient.configured) $('configWarning').style.display='block';
  else {
    await supabaseClient.ready;
    if (supabaseClient.isAuthenticated()) { window.location.replace('index.html'); return; }
  }
  if (new URLSearchParams(window.location.search).get('verified')==='1') {
    showTab('login'); showMessage('loginSuccess','Email verified successfully. You can now sign in.');
  }
  $('showLogin').addEventListener('click',()=>showTab('login'));
  $('showSignup').addEventListener('click',()=>showTab('signup'));
  $('forgotPassword').addEventListener('click',e=>{e.preventDefault();$('resetEmail').value=$('loginEmail').value;showTab('reset');});
  $('backToLogin').addEventListener('click',()=>showTab('login'));

  $('login-form-element').addEventListener('submit',async e=>{
    e.preventDefault(); ['loginError','loginSuccess'].forEach(hideMessage);
    const email=$('loginEmail').value.trim(), password=$('loginPassword').value;
    if(!email || !password){showMessage('loginError','Enter your email address and password.');return;}
    setLoading('loginBtn',true);
    try {
      const result=await supabaseClient.signIn(email,password);
      if(result.success){showMessage('loginSuccess','Signed in successfully. Opening your workspace…');setTimeout(()=>window.location.assign('index.html'),450);}
      else {
        showMessage('loginError',friendlyError(result.error));
        if((result.error||'').toLowerCase().includes('email not confirmed')) {
          const resend=document.createElement('button');resend.type='button';resend.className='btn ghost auth-submit';resend.style.marginTop='10px';resend.textContent='Resend verification email';
          resend.addEventListener('click',async()=>{resend.disabled=true;resend.textContent='Sending…';const r=await supabaseClient.resendVerification(email);resend.textContent=r.success?'Verification email sent':'Try sending again';resend.disabled=false;if(!r.success)showMessage('loginError',friendlyError(r.error));else showMessage('loginSuccess','Check your inbox for a new verification link.');});
          $('loginError').insertAdjacentElement('afterend',resend);
        }
      }
    } catch(err){showMessage('loginError',friendlyError(err.message));}
    finally{setLoading('loginBtn',false);}
  });

  $('signup-form-element').addEventListener('submit',async e=>{
    e.preventDefault();['signupError','signupSuccess'].forEach(hideMessage);
    const name=$('signupName').value.trim(),email=$('signupEmail').value.trim(),password=$('signupPassword').value,confirm=$('signupPasswordConfirm').value;
    if(!name||!email||!password||!confirm){showMessage('signupError','Please complete every field.');return;}
    if(password.length<8){showMessage('signupError','Your password must contain at least 8 characters.');return;}
    if(password!==confirm){showMessage('signupError','The passwords do not match.');return;}
    if(!$('signupEmail').checkValidity()){showMessage('signupError','Enter a valid email address.');return;}
    setLoading('signupBtn',true);
    try {
      const result=await supabaseClient.signUp(email,password,name);
      if(result.success){
        $('signup-form-element').reset();
        showMessage('signupSuccess','Account created. Check your email and click the verification link before signing in. If you do not see it, check your spam folder.');
      } else showMessage('signupError',friendlyError(result.error));
    } catch(err){showMessage('signupError',friendlyError(err.message));}
    finally{setLoading('signupBtn',false);}
  });

  $('reset-form-element').addEventListener('submit',async e=>{
    e.preventDefault();['resetError','resetSuccess'].forEach(hideMessage);
    const email=$('resetEmail').value.trim();
    if(!email||!$('resetEmail').checkValidity()){showMessage('resetError','Enter a valid email address.');return;}
    setLoading('resetBtn',true);
    try{const result=await supabaseClient.resetPassword(email);if(result.success){showMessage('resetSuccess','If the address belongs to an account, a password reset link will be sent. Check your inbox and spam folder.');$('reset-form-element').reset();}else showMessage('resetError',friendlyError(result.error));}
    catch(err){showMessage('resetError',friendlyError(err.message));}
    finally{setLoading('resetBtn',false);}
  });
});
