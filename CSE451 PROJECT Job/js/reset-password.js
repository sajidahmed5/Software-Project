document.addEventListener('DOMContentLoaded', async () => {
  const form=document.getElementById('new-password-form'), error=document.getElementById('resetError'), success=document.getElementById('resetSuccess'), btn=document.getElementById('savePasswordBtn');
  const show=(el,msg)=>{el.textContent=msg;el.style.display='block';};
  if(!supabaseClient.configured){document.getElementById('configWarning').style.display='block';btn.disabled=true;return;}
  await supabaseClient.ready;
  // Supabase consumes the recovery token from the URL and emits PASSWORD_RECOVERY.
  let recoveryReady=!!supabaseClient.getCurrentUser();
  supabaseClient.supabase.auth.onAuthStateChange((event,session)=>{if(event==='PASSWORD_RECOVERY'||session?.user) recoveryReady=true;});
  form.addEventListener('submit',async e=>{
    e.preventDefault();error.style.display='none';success.style.display='none';
    const password=document.getElementById('newPassword').value,confirm=document.getElementById('confirmPassword').value;
    if(password.length<8){show(error,'Use at least 8 characters for your password.');return;}
    if(password!==confirm){show(error,'The passwords do not match.');return;}
    btn.disabled=true;btn.textContent='Saving…';
    try{
      const {error: updateError}=await supabaseClient.supabase.auth.updateUser({password});
      if(updateError) throw updateError;
      show(success,'Password updated. You can now sign in with your new password.');
      form.reset();setTimeout(()=>window.location.assign('login.html'),1400);
    }catch(err){show(error,err.message||'Could not update the password. Open the latest reset link from your email and try again.');}
    finally{btn.disabled=false;btn.textContent='Save New Password';}
  });
});