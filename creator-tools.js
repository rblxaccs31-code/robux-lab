(() => {
  'use strict';
  const main = document.getElementById('main-view');
  const view = document.getElementById('feature-view');
  if (!main || !view) return;
  const keys = { done: 'robuxlab-completed-lessons', xp: 'robuxlab-xp', challenges: 'robuxlab-challenge-days', quiz: 'robuxlab-quiz-days', snippets: 'robuxlab-snippets' };
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); } catch { return fallback; } };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const done = () => read(keys.done, []);
  const xp = () => Number(read(keys.xp, 0)) || 0;
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); };
  const safe = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const lessons = () => Number(document.getElementById('lesson-count')?.textContent || 0);
  const challengeSet = [
    {title:'Build a coin pickup',task:'Create a Part that gives a player 5 Coins when touched. Add a short cooldown so it cannot award repeatedly.',hint:'Use Touched, find the player from the character model, and validate the leaderstats Coins value on the server.',goal:'A server Script awards Coins safely, once per pickup.'},
    {title:'Make a sprint system',task:'Plan a sprint mechanic with a keyboard input and a mobile button.',hint:'Keep input handling on the client, but validate any stamina or gameplay consequences on the server.',goal:'A clear client/server design with a stamina limit.'},
    {title:'Create an obby checkpoint',task:'Build a checkpoint that updates the player respawn point after they touch it.',hint:'Use a SpawnLocation and assign Player.RespawnLocation after verifying the touching character belongs to a player.',goal:'A working checkpoint tested after resetting the character.'},
    {title:'Design an inventory slot',task:'Create one reusable inventory slot with an icon, item name, and quantity.',hint:'Use a UIGridLayout for the slots and keep the actual inventory data server-authoritative.',goal:'A responsive slot that stays readable on a phone.'},
    {title:'Secure a shop purchase',task:'Write down the checks a server must perform before granting an item.',hint:'Never trust a client-supplied price. Validate item IDs, balance, ownership, and request rate on the server.',goal:'A server-validated purchase flow.'},
    {title:'Optimize a busy map',task:'Find three ways to improve performance in a large Roblox map.',hint:'Measure first. Check part count, expensive loops, physics, transparency, and streaming settings.',goal:'A short optimization checklist backed by playtesting.'},
    {title:'Add a welcome UI',task:'Design a welcome panel that works on both desktop and mobile.',hint:'Use scale sizing, anchors, safe padding, readable contrast, and touch-friendly buttons.',goal:'A ScreenGui that adapts to multiple screen sizes.'}
  ];
  const questions = [
    {q:'Where should important currency rewards be validated?',a:['A LocalScript','A server Script','A TextLabel'],c:1,e:'The server must validate rewards so clients cannot simply award themselves currency.'},
    {q:'What does local do in Luau?',a:['Creates a local variable','Publishes a game','Deletes an Instance'],c:0,e:'local declares a variable in the current scope.'},
    {q:'Which service stores persistent player data?',a:['Lighting','DataStoreService','TweenService'],c:1,e:'DataStoreService provides persistent storage and should be accessed from server scripts.'},
    {q:'What does WaitForChild do?',a:['Waits for a named child object','Creates a new player','Copies a script'],c:0,e:'WaitForChild yields until the child exists or a timeout is reached.'},
    {q:'Which object is commonly used for client-server messages?',a:['RemoteEvent','Folder only','Part'],c:0,e:'RemoteEvents send messages between client and server. Validate all client input on the server.'},
    {q:'What does Anchored = true do to a Part?',a:['Makes it invisible','Keeps it fixed in place','Makes it damage players'],c:1,e:'Anchored prevents physics from moving the part.'},
    {q:'Which method starts a Tween?',a:[':Play()',' :StartGame()',' :Run()'],c:0,e:'Create a tween with TweenService:Create(), then call :Play().' },
    {q:'Where do you normally put server-only game logic?',a:['ServerScriptService','StarterGui','ReplicatedFirst'],c:0,e:'ServerScriptService is a common location for server scripts.'},
    {q:'What does pcall help with?',a:['Catching errors from a function call','Making a part bigger','Opening the Explorer'],c:0,e:'pcall runs a function safely and returns whether it succeeded.'},
    {q:'What is a good mobile UI practice?',a:['Tiny buttons','Use only fixed pixel sizes','Use responsive sizing and touch-friendly targets'],c:2,e:'Scale, anchors, constraints, and sufficiently large touch targets help UI adapt to phones.'}
  ];
  const badges = () => {
    const n = done().length, points = xp(), challengeCount = read(keys.challenges, []).length;
    return [
      ['First Steps','Complete your first lesson',n>=1,'✦'],['Script Learner','Complete 5 lessons',n>=5,'⌘'],['Builder','Complete 10 lessons',n>=10,'⬡'],['Knowledge Seeker','Earn 100 XP',points>=100,'★'],['Daily Creator','Finish a daily challenge',challengeCount>=1,'⚡'],['Dedicated Creator','Complete 25 lessons',n>=25,'♛']
    ];
  };
  const streak = () => { const days = new Set(read(keys.challenges, [])); let count=0; const d=new Date(); while(true){const key=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');if(!days.has(key))break;count++;d.setDate(d.getDate()-1);} return count; };
  const shell = (eyebrow,title,desc,body) => { view.innerHTML = '<div class="rl-tool-head"><div class="eyebrow">'+eyebrow+'</div><h2>'+title+'</h2><p>'+desc+'</p></div>'+body+'<p class="rl-local-note">Your learning stats and saved snippets are stored on this device in this browser. They are not synced to your account yet.</p>'; };
  const show = (tool) => {
    view.classList.remove('hidden');
    Array.from(main.children).forEach(el => { if (el !== view) el.classList.add('rl-tool-muted'); });
    if (tool === 'dashboard') dashboard(); else if (tool === 'quiz') quiz(); else if (tool === 'challenge') challenge(); else if (tool === 'codelab') codelab();
    view.scrollIntoView({behavior:'smooth',block:'start'});
  };
  const restore = () => { view.classList.add('hidden'); Array.from(main.children).forEach(el => el.classList.remove('rl-tool-muted')); };
  document.querySelectorAll('[data-tool]').forEach(btn => btn.addEventListener('click', () => show(btn.dataset.tool)));
  document.querySelectorAll('[data-screen], [data-library], [data-platform]').forEach(btn => btn.addEventListener('click', restore));
  function dashboard(){
    const n=done().length, points=xp(), b=badges(), earned=b.filter(x=>x[2]).length;
    const challengeDays=read(keys.challenges,[]);
    const percent=Math.min(100,Math.round(n/Math.max(1,lessons())*100));
    shell('YOUR CREATOR JOURNEY','Progress dashboard','Track completed lessons, XP, daily practice, and achievements.',
      '<div class="rl-stats-grid"><div class="rl-stat"><strong>'+n+'</strong><span>LESSONS DONE</span></div><div class="rl-stat"><strong>'+points+'</strong><span>TOTAL XP</span></div><div class="rl-stat"><strong>'+streak()+'</strong><span>DAY STREAK</span></div><div class="rl-stat"><strong>'+earned+'/'+b.length+'</strong><span>BADGES</span></div></div>'+
      '<div class="rl-panel"><div class="rl-row"><b>Lesson completion</b><strong>'+percent+'%</strong></div><div class="rl-progress"><span style="width:'+percent+'%"></span></div><p>'+n+' lesson'+(n===1?'':'s')+' completed on this device.</p></div>'+
      '<div class="rl-panel"><div class="rl-row"><b>Achievements</b><span class="rl-muted">'+earned+' unlocked</span></div><div class="rl-badges">'+b.map(x=>'<div class="rl-badge '+(x[2]?'earned':'locked')+'"><span>'+x[3]+'</span><div><b>'+x[0]+'</b><small>'+x[1]+'</small></div><em>'+(x[2]?'UNLOCKED':'LOCKED')+'</em></div>').join('')+'</div></div>'+
      '<div class="rl-panel"><div class="rl-row"><b>Daily practice</b><strong>'+challengeDays.length+' challenges</strong></div><p>Complete the daily challenge to build your streak and earn XP.</p><button class="rl-primary" data-jump="challenge">OPEN DAILY CHALLENGE</button></div>');
    view.querySelector('[data-jump="challenge"]').onclick=()=>show('challenge');
  }
  function challenge(){
    const index=Math.floor(new Date(today()).getTime()/86400000)%challengeSet.length, item=challengeSet[index], days=read(keys.challenges,[]), finished=days.includes(today());
    shell('DAILY CREATOR QUEST','Daily challenge','A fresh practical Roblox Studio task every day. Finish it to earn 20 XP.',
      '<div class="rl-panel rl-challenge"><div class="rl-row"><span class="rl-tag">'+today()+'</span><span class="rl-tag">+20 XP</span></div><h3>'+item.title+'</h3><p>'+item.task+'</p><div class="rl-hint"><b>HINT</b><p>'+item.hint+'</p></div><div class="rl-hint"><b>SUCCESS CHECK</b><p>'+item.goal+'</p></div><button class="rl-primary" id="rl-finish-challenge" '+(finished?'disabled':'')+'>'+(finished?'✓ COMPLETED TODAY':'MARK CHALLENGE COMPLETE')+'</button><p class="rl-muted">Current streak: '+streak()+' day'+(streak()===1?'':'s')+'. Mark complete only after you have tried the task.</p></div>');
    view.querySelector('#rl-finish-challenge').onclick=()=>{const list=read(keys.challenges,[]);if(!list.includes(today())){list.push(today());write(keys.challenges,list);write(keys.xp,xp()+20);}challenge();};
  }
  function quiz(){
    const day=today(), already=read(keys.quiz,[]);let order=questions.map((_,i)=>i).sort(()=>Math.random()-.5).slice(0,5), answers={}, current=0;
    const render=()=>{const q=questions[order[current]], selected=answers[current];shell('TEST YOUR LU​AU KNOWLEDGE','Quiz arena','Answer five questions. Earn up to 25 XP once per day with a score of at least 3/5.',
      '<div class="rl-panel"><div class="rl-row"><span class="rl-tag">QUESTION '+(current+1)+' / 5</span><span class="rl-muted">'+Object.keys(answers).length+' answered</span></div><div class="rl-progress"><span style="width:'+((current+1)*20)+'%"></span></div><h3>'+q.q+'</h3><div class="rl-options">'+q.a.map((a,i)=>'<button class="rl-option '+(selected===i?'selected':'')+'" data-answer="'+i+'">'+String.fromCharCode(65+i)+'. '+a+'</button>').join('')+'</div><div class="rl-row rl-quiz-nav"><button class="rl-secondary" id="rl-prev" '+(current===0?'disabled':'')+'>BACK</button><button class="rl-primary" id="rl-next" '+(selected===undefined?'disabled':'')+'>'+(current===4?'FINISH QUIZ':'NEXT QUESTION')+'</button></div></div>');
      view.querySelectorAll('[data-answer]').forEach(btn=>btn.onclick=()=>{answers[current]=Number(btn.dataset.answer);render();});
      view.querySelector('#rl-prev').onclick=()=>{current--;render();};
      view.querySelector('#rl-next').onclick=()=>{if(selected===undefined)return;if(current<4){current++;render();}else finish();};
    };
    const finish=()=>{let score=order.reduce((sum,id,i)=>sum+(answers[i]===questions[id].c?1:0),0);let reward=0;if(score>=3&&!already.includes(day)){reward=25;already.push(day);write(keys.quiz,already);write(keys.xp,xp()+reward);}shell('QUIZ RESULTS','You scored '+score+'/5',score>=3?'Nice work — you passed the creator quiz.':'Keep learning and try again tomorrow for the daily XP reward.',
      '<div class="rl-panel"><div class="rl-score">'+Math.round(score/5*100)+'<small>%</small></div><p class="rl-center">'+(reward?'+'+reward+' XP earned':already.includes(day)?'Daily XP already claimed':'No XP this time — review the explanations below')+'</p>'+order.map((id,i)=>'<div class="rl-answer-review"><b>'+(answers[i]===questions[id].c?'✓':'✕')+' '+questions[id].q+'</b><p>Correct answer: '+questions[id].a[questions[id].c]+'</p><small>'+questions[id].e+'</small></div>').join('')+'<button class="rl-primary" id="rl-quiz-again">TRY ANOTHER QUIZ</button></div>');view.querySelector('#rl-quiz-again').onclick=quiz;};
    render();
  }
  const templates=[['Leaderstats','local Players = game:GetService("Players")\n\nPlayers.PlayerAdded:Connect(function(player)\n    local stats = Instance.new("Folder")\n    stats.Name = "leaderstats"\n    stats.Parent = player\n\n    local coins = Instance.new("IntValue")\n    coins.Name = "Coins"\n    coins.Value = 0\n    coins.Parent = stats\nend)'],['Part touch','local part = script.Parent\n\npart.Touched:Connect(function(hit)\n    local character = hit:FindFirstAncestorOfClass("Model")\n    local player = character and game.Players:GetPlayerFromCharacter(character)\n    if not player then return end\n    print(player.Name .. " touched the part")\nend)'],['RemoteEvent server','local ReplicatedStorage = game:GetService("ReplicatedStorage")\nlocal event = ReplicatedStorage:WaitForChild("RequestAction")\n\nevent.OnServerEvent:Connect(function(player, action)\n    if typeof(action) ~= "string" then return end\n    if action ~= "OpenDoor" then return end\n    print(player.Name .. " requested the door")\nend)']];
  function codelab(){
    const saved=read(keys.snippets,[]);
    shell('YOUR SCRIPT WORKSPACE','Luau code lab','Draft, save, organize, and copy your Luau snippets. Code runs in Roblox Studio, not inside this webpage.',
      '<div class="rl-panel"><label class="rl-field">Snippet name<input id="rl-snippet-name" maxlength="48" placeholder="e.g. My coin system"></label><label class="rl-field">Starter template<select id="rl-template"><option value="">Choose a template…</option>'+templates.map((t,i)=>'<option value="'+i+'">'+t[0]+'</option>').join('')+'</select></label><label class="rl-field">Luau code<textarea id="rl-code" rows="12" spellcheck="false" placeholder="-- Write your Luau code here"></textarea></label><div class="rl-row"><button class="rl-secondary" id="rl-copy-code">COPY CODE</button><button class="rl-primary" id="rl-save-code">SAVE SNIPPET</button></div></div><div class="rl-panel"><div class="rl-row"><b>Saved snippets</b><span class="rl-muted">'+saved.length+'/50</span></div><div id="rl-snippet-list">'+(saved.length?saved.map((x,i)=>'<div class="rl-snippet" data-snippet="'+i+'"><div><b>'+safe(x.name)+'</b><small>'+new Date(x.updated).toLocaleDateString()+'</small></div><button class="rl-secondary" data-load="'+i+'">OPEN</button><button class="rl-danger" data-delete="'+i+'">DELETE</button></div>').join(''):'<p class="rl-muted">No saved snippets yet. Save your first script above.</p>')+'</div></div>');
    view.querySelector('#rl-template').onchange=e=>{const t=templates[Number(e.target.value)];if(t)view.querySelector('#rl-code').value=t[1];};
    view.querySelector('#rl-copy-code').onclick=async()=>{const code=view.querySelector('#rl-code').value;try{await navigator.clipboard.writeText(code);view.querySelector('#rl-copy-code').textContent='COPIED!';}catch{view.querySelector('#rl-code').select();view.querySelector('#rl-copy-code').textContent='SELECTED — COPY';}};
    view.querySelector('#rl-save-code').onclick=()=>{const name=view.querySelector('#rl-snippet-name').value.trim(),code=view.querySelector('#rl-code').value;if(!name||!code.trim()){alert('Add a snippet name and some Luau code first.');return;}let list=read(keys.snippets,[]);if(list.length>=50){alert('You can save up to 50 snippets on this device. Delete one to make room.');return;}list.unshift({name,code,updated:Date.now()});write(keys.snippets,list);codelab();};
    view.querySelectorAll('[data-load]').forEach(btn=>btn.onclick=()=>{const x=saved[Number(btn.dataset.load)];view.querySelector('#rl-snippet-name').value=x.name;view.querySelector('#rl-code').value=x.code;view.querySelector('#rl-code').scrollIntoView({behavior:'smooth',block:'center'});});
    view.querySelectorAll('[data-delete]').forEach(btn=>btn.onclick=()=>{if(!confirm('Delete this saved snippet?'))return;const list=read(keys.snippets,[]);list.splice(Number(btn.dataset.delete),1);write(keys.snippets,list);codelab();});
  }
  function injectCompletion(){
    const detail=document.getElementById('detail-view'), actions=detail?.querySelector('.detail-actions'), save=detail?.querySelector('#save'), heading=detail?.querySelector('h2');
    if(!actions||!save||!heading||actions.querySelector('#rl-complete-lesson'))return;
    const key='lesson:'+heading.textContent.trim().toLowerCase();const complete=done().includes(key);
    const btn=document.createElement('button');btn.id='rl-complete-lesson';btn.className='rl-complete '+(complete?'is-done':'');btn.type='button';btn.textContent=complete?'✓ COMPLETED · 25 XP':'MARK COMPLETE · +25 XP';
    actions.appendChild(btn);
    btn.onclick=()=>{let list=done();if(!list.includes(key)){list.push(key);write(keys.done,list);write(keys.xp,xp()+25);btn.classList.add('is-done');btn.textContent='✓ COMPLETED · 25 XP';}else{btn.classList.remove('is-done');btn.textContent='✓ COMPLETED · 25 XP';}};
  }
  const detail=document.getElementById('detail-view');if(detail){new MutationObserver(injectCompletion).observe(detail,{childList:true,subtree:true});}
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!view.classList.contains('hidden'))restore();});
})();