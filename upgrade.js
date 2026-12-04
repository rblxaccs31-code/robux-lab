(() => {
  'use strict';
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const root = $('#feature-view');
  const main = $('#main-view');
  if (!root || !main) return;
  const KEY = 'robuxlab-v11-progress';
  const today = () => new Date().toLocaleDateString('en-CA');
  const fresh = () => ({xp:0, streak:0, lastVisit:'', quizzes:0, completed:[], challengeDays:[], quizAwarded:false});
  let data = fresh();
  try { data = {...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}')}; } catch (_) { data = fresh(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (_) {} };
  const day = today();
  if (data.lastVisit !== day) {
    const yesterday = new Date(Date.now()-86400000).toLocaleDateString('en-CA');
    data.streak = data.lastVisit === yesterday ? data.streak + 1 : 1;
    data.lastVisit = day; save();
  }
  const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const quiz = [
    {q:'Which script runs trusted game logic on the Roblox server?',a:['LocalScript','Script','ModuleScript','ScreenGui'],correct:1,why:'A normal Script runs on the server when placed in a server-running container such as ServerScriptService.'},
    {q:'Which service is commonly used to store server-only game logic?',a:['StarterGui','ServerScriptService','Lighting','StarterPack'],correct:1,why:'ServerScriptService is intended for server scripts and is not replicated to clients.'},
    {q:'What does a LocalScript primarily run on?',a:['The server','Every player at once','One player’s client','The DataStore service'],correct:2,why:'A LocalScript runs on the client for an individual player, in supported locations.'},
    {q:'Which event fires when a player joins the server?',a:['PlayerAdded','CharacterRemoving','Heartbeat','Touched'],correct:0,why:'Players.PlayerAdded fires when a Player instance joins the Players service.'},
    {q:'What is the purpose of a RemoteEvent?',a:['Save terrain','Communicate across client and server','Create a 3D part','Change a script name'],correct:1,why:'RemoteEvents let the client and server send messages. The server must validate client requests.'},
    {q:'What does :WaitForChild("Door") do?',a:['Deletes Door','Waits for a child named Door','Creates a Door','Moves Door to Workspace'],correct:1,why:'WaitForChild yields until a matching child exists, with an optional timeout.'},
    {q:'Which value type stores a whole number?',a:['StringValue','BoolValue','IntValue','ObjectValue'],correct:2,why:'IntValue stores a signed integer. NumberValue stores a floating-point number.'},
    {q:'Where should important purchase validation happen?',a:['Only in a LocalScript','Only in a GUI button','On the server','In a comment'],correct:2,why:'Never trust the client for purchases. Validate ownership, price, and balance on the server.'}
  ];
  const snippets = [
    {name:'Leaderstats Coins',where:'ServerScriptService → Script',desc:'Creates a Coins value for every joining player.',code:`-- ServerScriptService/Leaderstats\ngame:GetService("Players").PlayerAdded:Connect(function(player)\n    local leaderstats = Instance.new("Folder")\n    leaderstats.Name = "leaderstats"\n    leaderstats.Parent = player\n\n    local coins = Instance.new("IntValue")\n    coins.Name = "Coins"\n    coins.Value = 0\n    coins.Parent = leaderstats\nend)`},
    {name:'Safe Coin Pickup',where:'Workspace → Coin Part → Script',desc:'Awards coins once per character touch and removes the pickup.',code:`-- Put this Script inside an anchored coin Part\nlocal Players = game:GetService("Players")\nlocal coin = script.Parent\nlocal amount = 1\nlocal collected = false\n\ncoin.Touched:Connect(function(hit)\n    if collected then return end\n    local character = hit:FindFirstAncestorOfClass("Model")\n    local player = character and Players:GetPlayerFromCharacter(character)\n    if not player then return end\n\n    local stats = player:FindFirstChild("leaderstats")\n    local coins = stats and stats:FindFirstChild("Coins")\n    if not coins then return end\n\n    collected = true\n    coins.Value += amount\n    coin:Destroy()\nend)`},
    {name:'Debounce Button',where:'Workspace → Button Part → Script',desc:'Prevents repeated activation while an action is running.',code:`local button = script.Parent\nlocal busy = false\n\nlocal function activate()\n    if busy then return end\n    busy = true\n\n    print("Button activated")\n    task.wait(1)\n\n    busy = false\nend\n\nbutton.Touched:Connect(activate)`},
    {name:'Server-Validated RemoteEvent',where:'ReplicatedStorage → RemoteEvent named RequestReward; ServerScriptService → Script',desc:'A minimal server-side validation example. The server decides the reward amount.',code:`-- ServerScriptService/RewardHandler\nlocal ReplicatedStorage = game:GetService("ReplicatedStorage")\nlocal Players = game:GetService("Players")\nlocal event = ReplicatedStorage:WaitForChild("RequestReward")\nlocal lastRequest = {}\n\nevent.OnServerEvent:Connect(function(player)\n    local now = os.clock()\n    if lastRequest[player] and now - lastRequest[player] < 3 then\n        return -- basic rate limit\n    end\n    lastRequest[player] = now\n\n    local stats = player:FindFirstChild("leaderstats")\n    local coins = stats and stats:FindFirstChild("Coins")\n    if not coins then return end\n\n    coins.Value += 5 -- reward amount is controlled by server\nend)\n\nPlayers.PlayerRemoving:Connect(function(player)\n    lastRequest[player] = nil\nend)`}
  ];
  const challengeBank = [
    ['Create a Part in Workspace and rename it Checkpoint.','Set the Part Anchored property to true.','Add a Script and print a message when the Part is touched.','Create a Coins IntValue inside leaderstats.','Explain why purchase checks belong on the server.'],
    ['Create a ScreenGui in StarterGui.','Add a TextButton to the ScreenGui.','Use a LocalScript to respond to the button click.','Change the button text after it is clicked.','Describe one thing the client should never be trusted to decide.'],
    ['Create a Folder named Collectibles in Workspace.','Add three anchored coin Parts to the folder.','Use a Script to detect a player touching a coin.','Add a debounce so each coin can only be collected once.','Test the system with two players in a local server test.'],
    ['Create a RemoteEvent in ReplicatedStorage.','Fire it from a LocalScript when a button is clicked.','Listen for it in a server Script.','Validate the player and requested action on the server.','Add a short rate limit to prevent spam.'],
    ['Create a ModuleScript with a configuration table.','Return the table from the ModuleScript.','Require it from a server Script.','Read one configuration value and print it.','Explain why reusable modules help larger projects.'],
    ['Build a simple obby platform and anchor it.','Add a SpawnLocation at the start.','Create a finish Part.','Use Touched to detect the player reaching the finish.','Test respawning after resetting your character.'],
    ['Create a ProximityPrompt inside a Part.','Set a clear ActionText and ObjectText.','Connect the Triggered event in a Script.','Check that the triggering player is valid.','Test the prompt from a second player.']
  ];
  const challengeIndex = Math.floor((Date.now()/86400000)) % challengeBank.length;
  const tasks = challengeBank[challengeIndex];
  const challengeKey = 'robuxlab-v11-challenge-' + day;
  let challengeState = {done:[],claimed:false,earned:[]};
  try { challengeState = {...challengeState,...JSON.parse(localStorage.getItem(challengeKey)||'{}')}; } catch (_) {}
  let activeTool = '';
  let quizIndex = 0, quizScore = 0, quizAnswered = false, quizDone = false;
  let activeSnippet = 0;
  const persistChallenge = () => { try { localStorage.setItem(challengeKey,JSON.stringify(challengeState)); } catch (_) {} };
  const award = amount => { data.xp += amount; save(); };
  const hideOriginal = hidden => {
    ['.hero','.search-wrap','#filters','#list-heading','#lesson-list','.footnote'].forEach(s=>{const el=$(s,main);if(el)el.classList.toggle('tools-hidden',hidden);});
    root.classList.toggle('hidden',!hidden);
  };
  const setTool = tool => {
    const detail = $('#detail-view'); if (detail) { detail.classList.add('hidden'); main.classList.remove('hidden'); }
    activeTool = tool;
    $$('.feature-tab').forEach(b=>{const on=b.dataset.tool===tool;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});
    hideOriginal(true);
    renderTool();
  };
  const exitTool = () => {
    if (!activeTool) return;
    activeTool=''; hideOriginal(false);
    $$('.feature-tab').forEach(b=>{b.classList.remove('active');b.setAttribute('aria-pressed','false');});
  };
  const badgeList = () => {
    const badges = [{n:'First Steps',d:'Earn 25 XP',ok:data.xp>=25},{n:'Script Explorer',d:'Earn 100 XP',ok:data.xp>=100},{n:'Dedicated Creator',d:'Earn 250 XP',ok:data.xp>=250},{n:'Quiz Finisher',d:'Complete a quiz',ok:data.quizzes>0},{n:'Weekly Builder',d:'Keep a 7-day streak',ok:data.streak>=7}];
    return badges.map(b=>`<div class="v11-badge ${b.ok?'earned':''}"><span>${b.ok?'★':'☆'}</span><b>${b.n}</b><small>${b.d}</small></div>`).join('');
  };
  const renderDashboard = () => {
    const done = challengeState.done.length;
    root.innerHTML = `<div class="v11-heading"><div class="v11-kicker">YOUR CREATOR JOURNEY</div><h2>Progress dashboard</h2><p>Build a learning habit, earn XP and unlock creator badges. Progress is saved on this device.</p></div><div class="v11-stat-grid"><article><strong>${data.xp}</strong><span>TOTAL XP</span></article><article><strong>${data.streak}</strong><span>DAY STREAK</span></article><article><strong>${data.quizzes}</strong><span>QUIZZES FINISHED</span></article><article><strong>${data.completed.length}</strong><span>CHALLENGES DONE</span></article></div><section class="v11-panel"><div class="v11-panel-head"><h3>DAILY CHALLENGE</h3><b>${done}/${tasks.length}</b></div><div class="v11-progress"><span style="width:${done/tasks.length*100}%"></span></div><p>${done===tasks.length?'All tasks completed. Great work!':'Complete today’s tasks to build your streak.'}</p><button class="v11-primary" data-go="challenge">OPEN TODAY’S CHALLENGE</button></section><section class="v11-panel"><div class="v11-panel-head"><h3>BADGE COLLECTION</h3><span>${[{ok:data.xp>=25},{ok:data.xp>=100},{ok:data.xp>=250},{ok:data.quizzes>0},{ok:data.streak>=7}].filter(x=>x.ok).length}/5 UNLOCKED</span></div><div class="v11-badge-grid">${badgeList()}</div></section><section class="v11-panel"><div class="v11-panel-head"><h3>KEEP LEARNING</h3></div><div class="v11-action-grid"><button data-go="quiz">Take a Luau quiz <span>›</span></button><button data-go="codelab">Explore Code Lab <span>›</span></button></div><button class="v11-secondary" id="export-progress">EXPORT MY PROGRESS</button></section>`;
  };
  const renderQuiz = () => {
    if (quizDone) {
      root.innerHTML = `<div class="v11-heading"><div class="v11-kicker">QUIZ ARENA · RESULTS</div><h2>${quizScore}/${quiz.length} correct</h2><p>${quizScore===quiz.length?'Perfect run! You know your Luau fundamentals.':quizScore>=5?'Nice work. Review the explanations and keep practicing.':'Good start. Read each explanation, then try again.'}</p></div><div class="v11-panel v11-result"><strong>+${quizRunXP} XP</strong><span>earned in this quiz</span><button class="v11-primary" id="retry-quiz">TRY AGAIN</button><button class="v11-secondary" data-go="dashboard">VIEW PROGRESS</button></div>`; return;
    }
    const q=quiz[quizIndex];
    root.innerHTML = `<div class="v11-heading"><div class="v11-kicker">QUIZ ARENA · LUAU BASICS</div><h2>Test your scripting skills</h2><p>Choose the best answer. Each correct answer earns 10 XP.</p></div><div class="v11-panel"><div class="v11-panel-head"><span>QUESTION ${quizIndex+1} OF ${quiz.length}</span><b>${quizScore*10} XP</b></div><div class="v11-progress"><span style="width:${(quizIndex+1)/quiz.length*100}%"></span></div><h3 class="v11-question">${q.q}</h3><div class="v11-answers">${q.a.map((a,i)=>`<button class="v11-answer" data-answer="${i}" ${quizAnswered?'disabled':''}>${String.fromCharCode(65+i)}. ${escapeHTML(a)}</button>`).join('')}</div>${quizAnswered?`<div class="v11-feedback ${quizLastCorrect?'correct':'incorrect'}"><b>${quizLastCorrect?'Correct! +10 XP':'Not quite.'}</b><p>${q.why}</p><button class="v11-primary" id="next-question">${quizIndex===quiz.length-1?'SEE RESULTS':'NEXT QUESTION'}</button></div>`:''}</div>`;
  };
  let quizLastCorrect=false, quizRunXP=0;
  const renderChallenge = () => {
    const done = challengeState.done.length;
    root.innerHTML = `<div class="v11-heading"><div class="v11-kicker">DAILY CREATOR CHALLENGE · ${escapeHTML(day)}</div><h2>Build something today</h2><p>Finish all five tasks to earn a 50 XP completion bonus. Check off each task as you finish it in Studio.</p></div><div class="v11-panel"><div class="v11-panel-head"><h3>TODAY’S BUILD PLAN</h3><b>${done}/${tasks.length}</b></div><div class="v11-progress"><span style="width:${done/tasks.length*100}%"></span></div><div class="v11-task-list">${tasks.map((t,i)=>`<label class="v11-task ${challengeState.done.includes(i)?'checked':''}"><input type="checkbox" data-task="${i}" ${challengeState.done.includes(i)?'checked':''}><span>${escapeHTML(t)}</span><small>+10 XP</small></label>`).join('')}</div>${done===tasks.length?`<div class="v11-feedback correct"><b>Daily challenge complete!</b><p>${challengeState.claimed?'Your completion bonus has already been claimed.':'You finished every task. Bonus awarded!'}</p></div>`:''}</div><p class="v11-note">Challenge tasks are learning prompts. They do not inspect your Roblox Studio project automatically.</p>`;
  };
  const renderCodeLab = () => {
    const s=snippets[activeSnippet];
    root.innerHTML = `<div class="v11-heading"><div class="v11-kicker">COPY · PASTE · LEARN</div><h2>Luau Code Lab</h2><p>Ready-to-study Roblox Luau examples with setup locations and practical notes.</p></div><div class="v11-code-layout"><aside class="v11-panel v11-snippet-list"><h3>SNIPPETS</h3>${snippets.map((x,i)=>`<button data-snippet="${i}" class="v11-snippet ${i===activeSnippet?'selected':''}">${escapeHTML(x.name)}</button>`).join('')}</aside><section class="v11-panel v11-code-panel"><div class="v11-panel-head"><h3>${escapeHTML(s.name)}</h3><button class="v11-copy" id="copy-snippet">COPY LUAU</button></div><p class="v11-note">${escapeHTML(s.desc)}</p><div class="v11-location">PLACE IN: ${escapeHTML(s.where)}</div><pre class="v11-code"><code id="snippet-code">${escapeHTML(s.code)}</code></pre><p class="v11-note">Test scripts in a separate place before publishing. Server-side validation is required for rewards and purchases.</p><div id="copy-status" class="v11-copy-status" aria-live="polite"></div></section></div>`;
  };
  const renderTool = () => ({dashboard:renderDashboard,quiz:renderQuiz,challenge:renderChallenge,codelab:renderCodeLab}[activeTool]||renderDashboard)();
  $$('.feature-tab').forEach(b=>b.addEventListener('click',()=>setTool(b.dataset.tool)));
  $$('.platform-tab,.library-tab,.tab').forEach(b=>b.addEventListener('click',exitTool));
  root.addEventListener('click', async e=>{
    const go=e.target.closest('[data-go]'); if(go){setTool(go.dataset.go);return;}
    const ans=e.target.closest('[data-answer]');
    if(ans && !quizAnswered){quizAnswered=true;quizLastCorrect=Number(ans.dataset.answer)===quiz[quizIndex].correct;if(quizLastCorrect){quizScore++;award(10);}renderQuiz();return;}
    if(e.target.closest('#next-question')){if(quizIndex===quiz.length-1){quizDone=true;data.quizzes++;save();renderQuiz();}else{quizIndex++;quizAnswered=false;renderQuiz();}return;}
    if(e.target.closest('#retry-quiz')){quizIndex=0;quizScore=0;quizAnswered=false;quizDone=false;renderQuiz();return;}
    if(e.target.closest('#copy-snippet')){const status=$('#copy-status',root);try{await navigator.clipboard.writeText(snippets[activeSnippet].code);status.textContent='Copied Luau code to clipboard.';}catch(_){status.textContent='Clipboard unavailable. Select the code above and copy it manually.';}return;}
    if(e.target.closest('#export-progress')){const blob=new Blob([JSON.stringify({app:'ROBUX LAB',version:11,exportedAt:new Date().toISOString(),progress:data},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='robux-lab-progress.json';a.click();URL.revokeObjectURL(url);return;}
  });
  root.addEventListener('change',e=>{
    const task=e.target.closest('[data-task]');if(!task)return;
    const i=Number(task.dataset.task);const was=challengeState.done.includes(i);
    if(task.checked&&!was){challengeState.done.push(i);if(!challengeState.earned.includes(i)){challengeState.earned.push(i);award(10);}}else if(!task.checked&&was){challengeState.done=challengeState.done.filter(x=>x!==i);}
    if(challengeState.done.length===tasks.length&&!challengeState.claimed){challengeState.claimed=true;award(50);if(!data.completed.includes(day)){data.completed.push(day);save();}}
    persistChallenge();renderChallenge();
  });
  // Keep the existing lesson library and its tabs fully functional.
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&activeTool)exitTool();});
})();
