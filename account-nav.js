import {supabase,syncSavedLessons} from './account-client.js';
const top=document.querySelector('.topbar')||document.querySelector('.ai-top');
if(top){const a=document.createElement('a');a.className='account-link account-nav-link';a.href='auth.html';a.textContent='SIGN IN';if(top.classList.contains('ai-top'))a.style.marginLeft='auto';const before=top.querySelector('.settings-open')||top.querySelector('.back');if(before)top.insertBefore(a,before);else top.append(a);
 const update=async session=>{if(session?.user){a.textContent='MY ACCOUNT';a.href='account.html';try{await syncSavedLessons(session.user)}catch(e){console.warn('ROBUX LAB cloud sync:',e.message)}}else{a.textContent='SIGN IN';a.href='auth.html'}};
 supabase.auth.getSession().then(({data})=>update(data.session));supabase.auth.onAuthStateChange((_event,session)=>{setTimeout(()=>update(session),0)});
 const original=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){const out=original.call(this,key,value);if(key==='robuxlab-saved'){supabase.auth.getSession().then(({data})=>{if(data.session)syncSavedLessons(data.session.user).catch(e=>console.warn('Cloud save sync:',e.message))})}return out};
}
