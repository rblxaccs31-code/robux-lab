import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm";
export const supabase = createClient(
  "https://bjrvcnkjeplqwitznqpk.supabase.co",
  "sb_publishable_mQ1Awgg3fdvdK832XFQPVw_Hr4rULYy",
  { auth: { flowType: "pkce", autoRefreshToken: true, persistSession: true, detectSessionInUrl: true } }
);
export function localSaved(){try{const v=JSON.parse(localStorage.getItem('robuxlab-saved')||'[]');return Array.isArray(v)?v.filter(x=>typeof x==='string'):[]}catch{return []}}
export async function ensureProfile(user){
 const {data:existing,error:readError}=await supabase.from('learner_profiles').select('*').eq('user_id',user.id).maybeSingle();
 if(readError) throw readError;
 if(existing) return existing;
 let username=String(user.user_metadata?.username||user.email?.split('@')[0]||'creator').replace(/[^A-Za-z0-9_]/g,'_').slice(0,20);
 if(username.length<3) username='creator_'+user.id.slice(0,6);
 const profile={user_id:user.id,username,display_name:String(user.user_metadata?.display_name||username).slice(0,40),saved_lessons:[],updated_at:new Date().toISOString()};
 let {data,error}=await supabase.from('learner_profiles').insert(profile).select().single();
 if(error && error.code==='23505'){
   profile.username=(username.slice(0,12)+'_'+user.id.slice(0,6)).slice(0,20);
   ({data,error}=await supabase.from('learner_profiles').insert(profile).select().single());
 }
 if(error) throw error; return data;
}
export async function syncSavedLessons(user,{merge=true}={}){
 if(!user){const {data}=await supabase.auth.getUser();user=data.user;}
 if(!user)return null;
 const profile=await ensureProfile(user);
 const local=localSaved(), cloud=Array.isArray(profile.saved_lessons)?profile.saved_lessons:[];
 const saved=merge?[...new Set([...cloud,...local])].slice(0,500):[...new Set(local)].slice(0,500);
 const {data,error}=await supabase.from('learner_profiles').update({saved_lessons:saved,updated_at:new Date().toISOString()}).eq('user_id',user.id).select().single();
 if(error)throw error;
 localStorage.setItem('robuxlab-saved',JSON.stringify(saved));
 window.dispatchEvent(new CustomEvent('robuxlab-saved-updated',{detail:{saved}}));
 return data;
}
