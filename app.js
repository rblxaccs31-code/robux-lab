const lessons=[
{id:'leaderstats',title:'Create a leaderstats system',category:'Scripting',level:'Beginner',duration:'8 min',summary:'Display player Coins on the Roblox leaderboard when they join.',steps:['Open Roblox Studio and create or open a place.','In Explorer, find ServerScriptService. Insert a new Script and name it Leaderstats.','Replace the script contents with the example below.','Press Play. The Coins stat should appear in the player list.'],code:`game.Players.PlayerAdded:Connect(function(player)\n    local leaderstats = Instance.new("Folder")\n    leaderstats.Name = "leaderstats"\n    leaderstats.Parent = player\n\n    local coins = Instance.new("IntValue")\n    coins.Name = "Coins"\n    coins.Value = 0\n    coins.Parent = leaderstats\nend)`,explanation:'PlayerAdded runs when a player joins. Roblox displays values inside a folder named leaderstats. IntValue stores a whole number.'},
{id:'part-touch',title:'Make a part change color on touch',category:'Scripting',level:'Beginner',duration:'6 min',summary:'Use the Touched event to react when something touches a Part.',steps:['Insert a Part into Workspace.','Insert a Script inside the Part.','Paste the example code.','Run the game and touch the part.'],code:`local part = script.Parent\n\npart.Touched:Connect(function(hit)\n    part.BrickColor = BrickColor.Random()\nend)`,explanation:'script.Parent refers to the Part containing this Script. Touched fires when another physical object contacts it.'},
{id:'anchoring',title:'Build a stable platform',category:'Building',level:'Beginner',duration:'5 min',summary:'Create a simple platform and keep it from falling due to physics.',steps:['Open the Model tab and insert a Part.','Use the Scale tool to make it a wide platform.','In Properties, set Anchored to true.','Set CanCollide to true so characters can stand on it.','Duplicate the part to create steps or platforms.'],explanation:'Anchored parts stay in place. CanCollide controls whether physical objects can pass through a part.'},
{id:'terrain',title:'Shape terrain for an obby',category:'Building',level:'Intermediate',duration:'12 min',summary:'Use the Terrain Editor to create a more interesting obstacle course.',steps:['Open the Terrain Editor from the Home or Model tools.','Use Create or Edit tools to add hills and platforms.','Choose materials that contrast with hazards.','Playtest every jump from the player camera.','Keep a clear route so players can understand where to go.'],explanation:'Build with readable silhouettes and consistent jump distances. Test with a real character rather than judging only from the editor camera.'},
{id:'ui-design',title:'Design a clean game interface',category:'Design',level:'Intermediate',duration:'10 min',summary:'Plan a readable HUD using ScreenGui, frames, labels and consistent spacing.',steps:['In StarterGui, insert a ScreenGui.','Add a Frame for the HUD background.','Add TextLabels for values such as Coins or Level.','Use UIListLayout or UIPadding to keep spacing consistent.','Test on different screen sizes and use scale-based sizing where practical.'],explanation:'Keep important information close to the edges but inside safe areas. Use a small type scale, strong contrast and consistent padding.'},
{id:'shop',title:'Plan a simple in-game shop',category:'Game Systems',level:'Advanced',duration:'15 min',summary:'Understand the client/server split for a secure purchase flow.',steps:['Create a shop UI in StarterGui.','Let the LocalScript request a purchase through a RemoteEvent.','Handle the request in a server Script.','Validate the item ID and the player currency on the server.','Only subtract currency and grant items after server-side validation.'],code:`-- ServerScriptService/ShopHandler (concept example)\nlocal ReplicatedStorage = game:GetService("ReplicatedStorage")\nlocal purchaseEvent = ReplicatedStorage:WaitForChild("PurchaseItem")\n\nlocal prices = { SpeedBoost = 50 }\n\npurchaseEvent.OnServerEvent:Connect(function(player, itemId)\n    local price = prices[itemId]\n    if not price then return end\n\n    local stats = player:FindFirstChild("leaderstats")\n    local coins = stats and stats:FindFirstChild("Coins")\n    if not coins or coins.Value < price then return end\n\n    coins.Value -= price\n    -- Grant the validated item here on the server.\nend)`,explanation:'This is a teaching example. Create the RemoteEvent named PurchaseItem in ReplicatedStorage and add your own server-side item granting logic. Never trust the client to set prices or award itself items.'}
 ,
{id:'variables',title:'Learn variables and values',category:'Scripting',level:'Beginner',duration:'7 min',summary:'Store text, numbers and true/false values in Luau variables.',steps:['In ServerScriptService, create a Script named VariablesDemo.','Create variables with local and give each a value.','Use print() to display values in the Output window.','Change the values and run again to see the result.'],code:`local playerName = "Builder"
local coins = 25
local hasKey = true

print(playerName)
print("Coins:", coins)
print("Has key:", hasKey)`,explanation:'A variable is a named place to store a value. local keeps the variable in the current scope. Strings use quotes, numbers do not, and booleans are true or false.'},
{id:'functions',title:'Create and call functions',category:'Scripting',level:'Beginner',duration:'8 min',summary:'Package reusable instructions into functions.',steps:['Create a Script in ServerScriptService.','Define a function with the function keyword.','Call the function by writing its name followed by parentheses.','Try changing the message or adding a second function.'],code:`local function announce(message)
    print("GAME NOTICE:", message)
end

announce("Welcome to the game!")
announce("Find the hidden key.")`,explanation:'Functions help you reuse logic instead of copying the same code many times. Parameters such as message let you pass different values into the function.'},
{id:'conditionals',title:'Use if, elseif and else',category:'Scripting',level:'Beginner',duration:'8 min',summary:'Make scripts choose what to do based on a condition.',steps:['Create a Script in ServerScriptService.','Set a test number in the coins variable.','Use if and elseif to check different ranges.','Run the script and change the number to test each branch.'],code:`local coins = 75

if coins >= 100 then
    print("You can buy the rare item.")
elseif coins >= 50 then
    print("You can buy the basic item.")
else
    print("Keep collecting coins.")
end`,explanation:'An if statement runs a block only when its condition is true. elseif checks another condition, while else is the fallback.'},
{id:'loops',title:'Repeat actions with loops',category:'Scripting',level:'Intermediate',duration:'9 min',summary:'Use for and while loops for repeated tasks.',steps:['Create a Script in ServerScriptService.','Try the numeric for loop example first.','Check Output to see the numbers.','Only use while loops with a clear stopping condition or a task.wait() when appropriate.'],code:`for number = 1, 5 do
    print("Round", number)
end

local seconds = 3
while seconds > 0 do
    print(seconds)
    task.wait(1)
    seconds -= 1
end
print("Go!")`,explanation:'A for loop is useful when you know how many times to repeat. A while loop continues while its condition stays true. task.wait() yields instead of freezing the game.'},
{id:'events',title:'Connect a button to a function',category:'Scripting',level:'Intermediate',duration:'10 min',summary:'Use events to run code when a player interacts with a part.',steps:['Create a Part in Workspace and name it ButtonPart.','Insert a ClickDetector into the Part.','Insert a Script into the Part.','Paste the code and click the part while playtesting.'],code:`local part = script.Parent
local clickDetector = part:WaitForChild("ClickDetector")

clickDetector.MouseClick:Connect(function(player)
    print(player.Name .. " clicked the button!")
    part.BrickColor = BrickColor.Random()
end)`,explanation:'Events notify your script when something happens. MouseClick provides the player who clicked the ClickDetector.'},
{id:'remoteevent',title:'Send messages with RemoteEvents',category:'Scripting',level:'Advanced',duration:'14 min',summary:'Understand how a LocalScript can request an action from a server Script.',steps:['In ReplicatedStorage, create a RemoteEvent named RequestMessage.','In StarterPlayer > StarterPlayerScripts, add a LocalScript and send the event when the player presses a key or button.','In ServerScriptService, add a Script to listen for the event.','Validate all data on the server; never trust the client to award currency or items.'],code:`-- ServerScriptService/MessageServer
local event = game:GetService("ReplicatedStorage"):WaitForChild("RequestMessage")

event.OnServerEvent:Connect(function(player, message)
    if typeof(message) ~= "string" then return end
    if #message > 80 then return end
    print(player.Name .. " says: " .. message)
end)

-- Example line inside a LocalScript:
-- game.ReplicatedStorage.RequestMessage:FireServer("Hello server!")`,explanation:'RemoteEvents communicate between client and server. The server must check the type, length, permissions and meaning of every client-supplied value.'},
{id:'datastore',title:'Save player data with DataStoreService',category:'Game Systems',level:'Advanced',duration:'16 min',summary:'Learn the safe pattern for saving and loading player progress.',steps:['Publish your experience and enable Studio access to API services only in a separate test version.','Create a Script in ServerScriptService.','Use pcall around DataStore calls because network requests can fail.','Test carefully; never test experimental save code on important live player data.'],code:`local DataStoreService = game:GetService("DataStoreService")
local coinsStore = DataStoreService:GetDataStore("PlayerCoins_v1")

game.Players.PlayerAdded:Connect(function(player)
    local key = "player_" .. player.UserId
    local success, savedCoins = pcall(function()
        return coinsStore:GetAsync(key)
    end)

    local coins = Instance.new("IntValue")
    coins.Name = "Coins"
    coins.Value = (success and typeof(savedCoins) == "number") and savedCoins or 0
    local stats = Instance.new("Folder")
    stats.Name = "leaderstats"
    stats.Parent = player
    coins.Parent = stats
end)

game.Players.PlayerRemoving:Connect(function(player)
    local stats = player:FindFirstChild("leaderstats")
    local coins = stats and stats:FindFirstChild("Coins")
    if not coins then return end
    local key = "player_" .. player.UserId
    local success, err = pcall(function()
        coinsStore:SetAsync(key, coins.Value)
    end)
    if not success then warn("Could not save data:", err) end
end)`,explanation:'DataStores are server-only persistent storage. This minimal example demonstrates the pattern, but production games should also save on a safe interval and during BindToClose, handle retries and avoid overwriting newer data.'},
{id:'damage',title:'Create a safe damage zone',category:'Game Systems',level:'Intermediate',duration:'10 min',summary:'Make a hazard part damage a character that touches it.',steps:['Insert a Part into Workspace and name it Lava.','Set its Anchored property to true and choose a hazard appearance.','Insert a Script inside the part.','Playtest by walking into the hazard.'],code:`local hazard = script.Parent
local damage = 20

hazard.Touched:Connect(function(hit)
    local character = hit:FindFirstAncestorOfClass("Model")
    if not character then return end
    local humanoid = character:FindFirstChildOfClass("Humanoid")
    if humanoid then
        humanoid:TakeDamage(damage)
    end
end)`,explanation:'TakeDamage reduces a Humanoid health value. For a production hazard, add a per-character cooldown so multiple body parts do not cause instant repeated damage.'},
{id:'checkpoint',title:'Build an obby checkpoint',category:'Game Systems',level:'Intermediate',duration:'12 min',summary:'Set a player respawn point when they touch a checkpoint.',steps:['Add a Part to Workspace and name it Checkpoint.','Anchor it and place it on a safe platform.','Insert a Script inside the checkpoint.','Test by touching it and resetting your character.'],code:`local checkpoint = script.Parent

checkpoint.Touched:Connect(function(hit)
    local character = hit:FindFirstAncestorOfClass("Model")
    local player = character and game.Players:GetPlayerFromCharacter(character)
    if not player then return end

    player.RespawnLocation = checkpoint
end)`,explanation:'For this example, make the checkpoint a SpawnLocation rather than a regular Part. RespawnLocation expects a SpawnLocation instance. Set Neutral and TeamColor appropriately for your game.'},
{id:'door',title:'Make an interactive sliding door',category:'Game Systems',level:'Intermediate',duration:'12 min',summary:'Use TweenService to animate a door when a player clicks it.',steps:['Create an anchored Part named Door in Workspace.','Add a ClickDetector inside Door.','Add a Script inside Door.','Adjust the openOffset vector to match your doorway and test.'],code:`local TweenService = game:GetService("TweenService")
local door = script.Parent
local click = door:WaitForChild("ClickDetector")
local closedCFrame = door.CFrame
local openCFrame = closedCFrame * CFrame.new(0, 0, -6)
local isOpen = false
local busy = false

click.MouseClick:Connect(function()
    if busy then return end
    busy = true
    isOpen = not isOpen
    local target = isOpen and openCFrame or closedCFrame
    local tween = TweenService:Create(door, TweenInfo.new(0.6), {CFrame = target})
    tween:Play()
    tween.Completed:Wait()
    busy = false
end)`,explanation:'TweenService animates properties smoothly. This example moves the door six studs; change the direction and distance to fit your build.'},
{id:'tools',title:'Create a basic Tool',category:'Game Systems',level:'Intermediate',duration:'11 min',summary:'Set up a Tool that prints a message when activated.',steps:['In StarterPack, insert a Tool named MessageTool.','Set RequiresHandle to false in Properties.','Insert a LocalScript inside the Tool.','Equip it during a playtest and activate it.'],code:`local tool = script.Parent

tool.Activated:Connect(function()
    print("Tool activated!")
end)`,explanation:'Tools placed in StarterPack are given to players when they spawn. A LocalScript can handle local input, but important effects and rewards must be validated by the server.'},
{id:'spawns',title:'Set up player spawn points',category:'Building',level:'Beginner',duration:'7 min',summary:'Place SpawnLocations to control where players enter the map.',steps:['In the Model tab, insert a SpawnLocation.','Move it to a safe starting platform.','Set Anchored to true and CanCollide as needed.','Add more SpawnLocations for different areas or teams.','Playtest from multiple spawn points.'],explanation:'SpawnLocations define valid spawn positions. Check Neutral and TeamColor when using Teams, and ensure spawns are not inside hazards or walls.'},
{id:'lighting',title:'Create a cinematic atmosphere',category:'Design',level:'Intermediate',duration:'10 min',summary:'Use Lighting properties and Atmosphere to establish a mood.',steps:['Select Lighting in Explorer.','Adjust ClockTime and Brightness to set the time of day.','Insert an Atmosphere into Lighting.','Tune Density and Haze gently; avoid hiding important paths.','Test on low graphics settings and mobile.'],explanation:'Lighting changes the mood and readability of a game. Strong contrast can look dramatic, but players must still see platforms, hazards and UI.'},
{id:'sound',title:'Add sound effects to your game',category:'Design',level:'Beginner',duration:'8 min',summary:'Add a Sound object and play it from a script.',steps:['Select a Part or SoundService in Explorer.','Insert a Sound object.','Set SoundId to an audio asset you are allowed to use.','Set Volume and PlaybackSpeed, then test with Play().'],code:`local sound = script.Parent:WaitForChild("Sound")
sound:Play()`,explanation:'Use audio you own or have permission to use, and follow Roblox audio moderation and privacy rules. Avoid playing loud sounds repeatedly.'},
{id:'animations',title:'Play a character animation',category:'Scripting',level:'Advanced',duration:'13 min',summary:'Load an animation through a Humanoid Animator.',steps:['Create and publish an animation you have permission to use.','Copy its asset ID.','Create a Script or LocalScript appropriate to the animation behavior.','Replace the placeholder ID and test with the correct rig type.'],code:`local character = script.Parent
local humanoid = character:WaitForChild("Humanoid")
local animator = humanoid:WaitForChild("Animator")

local animation = Instance.new("Animation")
animation.AnimationId = "rbxassetid://YOUR_ANIMATION_ID"

local track = animator:LoadAnimation(animation)
track:Play()`,explanation:'Replace YOUR_ANIMATION_ID with your published animation ID. Animation ownership and rig compatibility matter; use server or client playback according to whether the animation should replicate.'},
{id:'ui-scale',title:'Make UI work on phones',category:'Design',level:'Intermediate',duration:'10 min',summary:'Use scale sizing, anchors and constraints for responsive interfaces.',steps:['Create a ScreenGui inside StarterGui.','Add a Frame and size it using Scale values instead of only pixel offsets.','Set AnchorPoint to position elements from their center or edge.','Add a UISizeConstraint when you need a minimum or maximum size.','Test with the Device Emulator for several screen sizes.'],explanation:'Responsive UI adapts to different screens. Keep touch targets large enough, text readable and important controls away from screen edges.'},
{id:'uilistlayout',title:'Arrange UI with UIListLayout',category:'Design',level:'Intermediate',duration:'9 min',summary:'Automatically stack buttons or cards with consistent spacing.',steps:['Create a Frame inside a ScreenGui.','Add three TextButtons as children of the Frame.','Insert UIListLayout into the Frame.','Set FillDirection to Vertical and adjust Padding.','Add UIPadding to create space around the group.'],explanation:'UIListLayout manages ordering and spacing as children are added or resized. It is useful for menus, inventories and mobile settings panels.'},
{id:'inventory',title:'Plan an inventory interface',category:'Design',level:'Advanced',duration:'14 min',summary:'Build a clean inventory grid and separate UI presentation from item data.',steps:['Create a ScreenGui and a main inventory Frame.','Add a title, close button and a scrolling area.','Use UIGridLayout inside the scrolling area for item slots.','Create one reusable slot design with an icon, name and quantity.','Keep authoritative inventory data on the server and send only display data to the client.'],explanation:'A good inventory has clear item hierarchy, consistent slot sizes, empty states and touch-friendly buttons. Do not let a client decide which valuable items it owns.'},
{id:'colorpalette',title:'Choose a game color palette',category:'Design',level:'Beginner',duration:'6 min',summary:'Build a consistent color system for environments and interfaces.',steps:['Choose one primary color for important actions.','Choose one accent color for highlights.','Use neutral colors for backgrounds and surfaces.','Reserve warning colors for hazards and errors.','Check text contrast and test the palette on a phone screen.'],explanation:'A limited palette makes a game feel cohesive. Color should support meaning, not be the only way to communicate important information.'},
{id:'terrain-water',title:'Create a lake with Terrain Editor',category:'Building',level:'Intermediate',duration:'11 min',summary:'Sculpt a simple landscape and add a water area.',steps:['Open Terrain Editor.','Use Add and Subtract to shape a basin.','Use Smooth to soften rough edges.','Choose Water material and fill the basin.','Playtest the shoreline and check for unexpected collision gaps.'],explanation:'Terrain tools let you sculpt natural shapes. Use a few clear terrain forms rather than too much visual noise.'},
{id:'modular',title:'Build with modular pieces',category:'Building',level:'Intermediate',duration:'10 min',summary:'Create reusable wall, floor and trim pieces for faster building.',steps:['Choose a consistent grid size for your build.','Create a wall segment and align it to the grid.','Duplicate it to form a room.','Make doorway and window variants with matching dimensions.','Group related parts into Models and name them clearly.'],explanation:'Modular building speeds up iteration and keeps proportions consistent. Use meaningful names and pivots so pieces are easy to reuse.'},
{id:'performance',title:'Optimize a map for performance',category:'Building',level:'Advanced',duration:'13 min',summary:'Reduce unnecessary complexity and test performance on mobile.',steps:['Open the MicroProfiler or performance stats while playtesting.','Look for scripts that run every frame without need.','Reduce excessive tiny parts and unnecessary transparent layers.','Use streaming and level-of-detail techniques where appropriate.','Test on a lower-end mobile device or emulator.'],explanation:'Measure before optimizing. Performance depends on scripts, physics, rendering, network traffic and device capability; one change rarely fixes everything.'},
{id:'teamcreate',title:'Collaborate with Team Create',category:'Building',level:'Beginner',duration:'7 min',summary:'Understand how to collaborate on a shared Roblox Studio project.',steps:['Publish a test experience to Roblox.','Open the collaboration or permissions settings for the experience.','Invite only trusted collaborators and give the minimum required permissions.','Use clear names and communicate before editing shared systems.','Keep a backup or version history before major changes.'],explanation:'Collaboration tools let multiple creators work together. Never share your account password, and review permissions regularly.'},
{id:'debugging',title:'Debug scripts with Output and warnings',category:'Scripting',level:'Intermediate',duration:'9 min',summary:'Find common script errors using print, warn and clear checks.',steps:['Open View and show the Output window.','Add print statements around important steps.','Use warn() for unexpected states.','Read the first error and its line number.','Fix one issue at a time and run the test again.'],code:`local coins = 10
print("Starting coins:", coins)

if coins < 0 then
    warn("Coins should not be negative")
else
    print("Coin value looks valid")
end`,explanation:'Output shows messages and runtime errors. Debugging is easier when you isolate the first failing step and verify assumptions with small checks.'},
{id:'module',title:'Organize code with ModuleScripts',category:'Scripting',level:'Advanced',duration:'12 min',summary:'Move reusable functions into a ModuleScript.',steps:['In ServerScriptService, create a ModuleScript named MathTools.','Return a table containing reusable functions.','Create a normal Script next to it.','Require the ModuleScript and call one of its functions.'],code:`-- ModuleScript: MathTools
local MathTools = {}

function MathTools.add(a, b)
    return a + b
end

return MathTools

-- In a separate Script:
-- local tools = require(script.Parent.MathTools)
-- print(tools.add(4, 6))`,explanation:'ModuleScripts return one value, commonly a table of functions. require() runs the module once per environment and returns the cached result.'},
{id:'raycast',title:'Detect objects with raycasting',category:'Scripting',level:'Advanced',duration:'13 min',summary:'Cast an invisible ray to detect what lies in a direction.',steps:['Create a Script in ServerScriptService.','Choose an origin and direction Vector3.','Use Workspace:Raycast with RaycastParams if you need to exclude objects.','Check whether a result was returned before reading its Instance.'],code:`local origin = Vector3.new(0, 10, 0)
local direction = Vector3.new(0, -20, 0)
local result = workspace:Raycast(origin, direction)

if result then
    print("Hit:", result.Instance:GetFullName())
    print("Position:", result.Position)
else
    print("Nothing hit")
end`,explanation:'Raycasting checks for the first eligible hit along a direction. The direction vector also controls the ray length; it is not automatically normalized.'},
{id:'collectionservice',title:'Tag objects with CollectionService',category:'Scripting',level:'Advanced',duration:'12 min',summary:'Use tags to manage groups of objects without hardcoding every name.',steps:['Add a tag named CoinPickup to selected parts using the Tag Editor.','Create a Script in ServerScriptService.','Use CollectionService:GetTagged to find tagged parts.','Connect behavior to each tagged part and consider parts added later.'],code:`local CollectionService = game:GetService("CollectionService")

local function setupCoin(part)
    if not part:IsA("BasePart") then return end
    print("Found coin:", part:GetFullName())
end

for _, part in CollectionService:GetTagged("CoinPickup") do
    setupCoin(part)
end

CollectionService:GetInstanceAddedSignal("CoinPickup"):Connect(setupCoin)`,explanation:'Tags let you apply shared behavior to many instances. Validate instance types and avoid connecting duplicate event handlers when setting up objects.'},
{id:'gamepass',title:'Understand passes and purchase security',category:'Game Systems',level:'Advanced',duration:'12 min',summary:'Learn the safe high-level flow for optional in-experience purchases.',steps:['Create and configure a pass or product using Roblox Creator Dashboard.','Display accurate details and price in your game UI.','Prompt purchases using the appropriate MarketplaceService API.','Grant entitlements only after server-side ownership or receipt validation.','Test purchase flows in accordance with Roblox documentation.'],explanation:'Never trust a client-side button click as proof of purchase. Follow current Roblox MarketplaceService documentation and handle receipts idempotently on the server.'},
{id:'game-design-loop',title:'Design a satisfying game loop',category:'Game Systems',level:'Intermediate',duration:'9 min',summary:'Plan the repeatable action, reward and progression that keeps a game understandable.',steps:['Write the main player action in one sentence.','Define a short-term goal the player can reach quickly.','Choose a reward that reinforces the main action.','Add gradual difficulty or meaningful choices.','Playtest and watch where players get confused or bored.'],explanation:'A clear loop gives players a reason to act, feedback that the action mattered and a next goal. Keep the first few minutes easy to understand.'},
{id:'level-design',title:'Plan an obby level',category:'Building',level:'Intermediate',duration:'10 min',summary:'Use pacing, landmarks and safe practice areas to make an obstacle course fair.',steps:['Sketch a start, a sequence of obstacles and a finish.','Introduce one obstacle type at a time.','Use a safe platform before a new difficult mechanic.','Add visual landmarks so players can read the route.','Test jumps with the default character and adjust spacing.'],explanation:'Difficulty should rise in understandable steps. Checkpoints reduce frustration, while clear silhouettes help players predict what to do.'},
{id:'publishing',title:'Prepare your experience for publishing',category:'Building',level:'Beginner',duration:'8 min',summary:'Use a pre-publish checklist before making your game public.',steps:['Playtest the full experience from a fresh server.','Check spawn points, UI, sound and mobile controls.','Remove unused test objects and scripts.','Set the title, description, icon and thumbnails accurately.','Review permissions and publish only when ready.'],explanation:'A final checklist catches simple problems. Keep a private test version and verify that assets and audio are permitted for use.'}

];
let category='All',screen='explore',query='';let saved=JSON.parse(localStorage.getItem('robuxlab-saved')||'[]');
const $=s=>document.querySelector(s);const main=$('#main-view'),detail=$('#detail-view');
function counts(){$('#saved-count').textContent=saved.length;$('#hero-saved').textContent=saved.length;$('#lesson-count').textContent=lessons.length}
function render(){counts();$('#list-heading').textContent=screen==='saved'?'YOUR BOOKMARKS':'LEARN SOMETHING NEW';const list=lessons.filter(x=>(category==='All'||x.category===category)&&(screen!=='saved'||saved.includes(x.id))&&(`${x.title} ${x.summary} ${x.category}`.toLowerCase().includes(query.toLowerCase())));$('#lesson-list').innerHTML=list.length?list.map(x=>`<button class="lesson-card" data-id="${x.id}"><div class="card-top"><span class="category">${x.category.toUpperCase()}</span><span class="duration">${x.duration}</span></div><div class="card-title">${x.title}</div><div class="summary">${x.summary}</div><div class="card-bottom"><span class="level">${x.level.toUpperCase()}</span><span class="open">OPEN LESSON ›</span></div></button>`).join(''):'<div class="empty">No lessons found. Try another search or category.</div>';document.querySelectorAll('.lesson-card').forEach(b=>b.onclick=()=>openLesson(b.dataset.id))}
function openLesson(id){const x=lessons.find(v=>v.id===id);main.classList.add('hidden');detail.classList.remove('hidden');detail.innerHTML=`<button class="back" id="back">‹ &nbsp; BACK TO LESSONS</button><div class="eyebrow">${x.category.toUpperCase()} · ${x.duration.toUpperCase()}</div><h2>${x.title}</h2><p class="detail-summary">${x.summary}</p><div class="detail-actions"><span class="level">${x.level.toUpperCase()}</span><button class="save" id="save">${saved.includes(id)?'★ SAVED':'☆ SAVE LESSON'}</button></div><div class="section-title">STEP-BY-STEP GUIDE</div>${x.steps.map((s,i)=>`<div class="step"><b>${String(i+1).padStart(2,'0')}</b><span>${s}</span></div>`).join('')}${x.code?`<div class="code-head"><div class="section-title">CODE EXAMPLE</div><button class="copy" id="copy">COPY CODE</button></div><pre class="code" id="code"></pre>`:''}${x.explanation?`<div class="section-title">WHY IT WORKS</div><div class="tip">${x.explanation}</div>`:''}<p class="footnote">Always test scripts in a separate test place before publishing your game.</p>`;if(x.code){$('#code').textContent=x.code;$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(x.code);$('#copy').textContent='COPIED!'}catch{$('#copy').textContent='SELECT CODE TO COPY'}}}$('#back').onclick=()=>{detail.classList.add('hidden');main.classList.remove('hidden')};$('#save').onclick=()=>{saved=saved.includes(id)?saved.filter(v=>v!==id):[...saved,id];localStorage.setItem('robuxlab-saved',JSON.stringify(saved));openLesson(id);counts()}}
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{screen=b.dataset.screen;document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active',t===b));render()});document.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{category=b.dataset.category;document.querySelectorAll('.chip').forEach(c=>c.classList.toggle('selected',c===b));render()});$('#search').oninput=e=>{query=e.target.value;render()};render();
