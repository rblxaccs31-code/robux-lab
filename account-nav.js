import {supabase,syncSavedLessons} from './account-client.js';
const navStyle=document.createElement('style');navStyle.textContent='.account-link{display:inline-flex;align-items:center;justify-content:center;color:#ff6977;text-decoration:none;font-size:10px;font-weight:900;letter-spacing:.6px;border:1px solid #71303a;padding:10px 12px;border-radius:9px;white-space:nowrap}.account-link:hover{background:#35151d}.ai-top .account-link{margin-left:auto}';document.head.append(navStyle);
const top=document.querySelector('.topbar')||document.querySelector('.ai-top');
if(top){const a=document.createElement('a');a.className='account-link account-nav-link';a.href='auth.html';a.textContent='SIGN IN';const before=top.querySelector('.settings-open')||top.querySelector('.back');if(before)top.insertBefore(a,before);else top.append(a);
 let syncingSaved=false;const safeSync=async(user,options)=>{syncingSaved=true;try{return await syncSavedLessons(user,options)}finally{syncingSaved=false}};
 const update=async session=>{if(session?.user){a.textContent='MY ACCOUNT';a.href='account.html';try{await safeSync(session.user,{merge:true})}catch(e){console.warn('ROBUX LAB cloud sync:',e.message)}}else{a.textContent='SIGN IN';a.href='auth.html'}};
 supabase.auth.getSession().then(({data})=>update(data.session));supabase.auth.onAuthStateChange((_event,session)=>{setTimeout(()=>update(session),0)});
 const original=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){const out=original.call(this,key,value);if(key==='robuxlab-saved'&&!syncingSaved){safeSync(null,{merge:false}).catch(e=>console.warn('Cloud save sync:',e.message))}return out};
}
