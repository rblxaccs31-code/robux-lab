import {supabase,syncSavedLessons} from './account-client.js';
const top=document.querySelector('.topbar')||document.querySelector('.ai-top');
if(top){const a=document.createElement('a');a.className='account-link account-nav-link';a.href='auth.html';a.textContent='SIGN IN';if(top.classList.contains('ai-top'))a.style.marginLeft='auto';const before=top.querySelector('.settings-open')||top.querySelector('.back');if(before)top.insertBefore(a,before);else top.append(a);
 const update=async session=>{if(session?.user){a.textContent='MY ACCOUNT';a.href='account.html';try{await syncSavedLessons(session.user,{merge:true})}catch(e){console.warn('ROBUX LAB cloud sync:',e.message)}}else{a.textContent='SIGN IN';a.href='auth.html'}};
 supabase.auth.getSession().then(({data})=>update(data.session));supabase.auth.onAuthStateChange((_event,session)=>{setTimeout(()=>update(session),0)});
 let syncingSaved=false;const original=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){const out=original.call(this,key,value);if(key==='robuxlab-saved'&&!syncingSaved){syncingSaved=true;supabase.auth.getSession().then(({data})=>{if(data.session)return syncSavedLessons(data.session.user,{merge:false})}).catch(e=>console.warn('Cloud save sync:',e.message)).finally(()=>{syncingSaved=false})}return out};
}
