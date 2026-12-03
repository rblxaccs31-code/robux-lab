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
,
{id:'datastore-basics',title:'Save player data with DataStoreService',category:'Game Systems',level:'Advanced',duration:'14 min',summary:'Learn the safe server-side pattern for saving player progress.',steps:['Publish the experience and enable Studio API access only for a test experience.','Create a Script in ServerScriptService.','Use DataStoreService from the server, not a LocalScript.','Wrap data calls in pcall so temporary failures do not crash the script.','Test carefully and avoid overwriting good data with defaults after a failed load.'],code:`local DataStoreService = game:GetService("DataStoreService")
local coinsStore = DataStoreService:GetDataStore("PlayerCoins_v1")

game.Players.PlayerAdded:Connect(function(player)
    local key = "player_" .. player.UserId
    local success, value = pcall(function()
        return coinsStore:GetAsync(key)
    end)
    if success then
        print("Loaded coins:", value or 0)
    else
        warn("Could not load player data")
    end
end)`,explanation:'This example demonstrates loading only. A complete system also needs safe saving, retries, validation, session handling and careful testing. Never treat a failed load as permission to overwrite existing data.'},
{id:'remoteevents',title:'Send messages with RemoteEvents',category:'Scripting',level:'Advanced',duration:'12 min',summary:'Understand how LocalScripts communicate with server Scripts.',steps:['Create a RemoteEvent named NotifyServer in ReplicatedStorage.','Create a LocalScript in a ScreenGui button.','Call FireServer when the player clicks.','Listen with OnServerEvent in a Script under ServerScriptService.','Validate every argument on the server before taking action.'],code:`-- LocalScript
local event = game:GetService("ReplicatedStorage"):WaitForChild("NotifyServer")
event:FireServer("Hello")

-- Server Script
local event = game:GetService("ReplicatedStorage"):WaitForChild("NotifyServer")
event.OnServerEvent:Connect(function(player, message)
    if typeof(message) ~= "string" then return end
    print(player.Name, message)
end)`,explanation:'The server receives the actual Player as the first argument. RemoteEvents are not a security boundary by themselves: validate type, length, permissions, distance and rate limits.'},
{id:'proximityprompt',title:'Create an interactable door',category:'Game Systems',level:'Intermediate',duration:'10 min',summary:'Use ProximityPrompt to let players open a door nearby.',steps:['Create a Part named Door in Workspace.','Insert a ProximityPrompt into the part.','Set ActionText to Open and ObjectText to Door.','Insert a Script inside the door and use the example.','Playtest on keyboard, controller and touch.'],code:`local door = script.Parent
local prompt = door:WaitForChild("ProximityPrompt")
local isOpen = false

prompt.Triggered:Connect(function(player)
    isOpen = not isOpen
    door.Transparency = isOpen and 0.6 or 0
    door.CanCollide = not isOpen
    prompt.ActionText = isOpen and "Close" or "Open"
end)`,explanation:'ProximityPrompt provides built-in interaction support across input types. For a real door, animate the hinge and check whether the player is allowed to open it.'},
{id:'tweenservice',title:'Animate objects with TweenService',category:'Scripting',level:'Intermediate',duration:'11 min',summary:'Move or fade objects smoothly without changing every frame manually.',steps:['Create an anchored Part in Workspace.','Insert a Script and get TweenService.','Create TweenInfo to set duration and easing.','Create a goal property table and play the tween.','Test the result and adjust duration.'],code:`local TweenService = game:GetService("TweenService")
local part = script.Parent
local info = TweenInfo.new(1.5, Enum.EasingStyle.Quad, Enum.EasingDirection.Out)
local goal = {Position = part.Position + Vector3.new(0, 6, 0)}
local tween = TweenService:Create(part, info, goal)
tween:Play()`,explanation:'TweenService interpolates supported properties over time. Avoid starting many overlapping tweens on the same property without deciding which animation should win.'},
{id:'mobile-controls',title:'Design touch-friendly controls',category:'Design',level:'Intermediate',duration:'10 min',summary:'Make buttons and menus comfortable on phone and tablet screens.',steps:['Create controls in StarterGui using ScreenGui.','Use large tap targets with clear labels or familiar icons.','Keep critical buttons away from screen edges and notches.','Use AnchorPoint and scale sizing for different resolutions.','Test with an actual touch device and landscape/portrait if supported.'],explanation:'Mobile controls should be easy to reach, visually distinct and forgiving. Avoid tiny buttons and make sure UI does not cover important gameplay.'},
{id:'npc-dialogue',title:'Build a simple NPC dialogue prompt',category:'Game Systems',level:'Intermediate',duration:'12 min',summary:'Show a dialogue message when a player interacts with an NPC.',steps:['Add an NPC model with a part to hold a ProximityPrompt.','Create a RemoteEvent named ShowDialogue in ReplicatedStorage.','Create a server Script that fires the event for the interacting player.','Create a LocalScript in a ScreenGui to display the message.','Test that only the interacting player sees the dialogue.'],code:`-- Server Script under the NPC prompt part
local event = game:GetService("ReplicatedStorage"):WaitForChild("ShowDialogue")
local prompt = script.Parent:WaitForChild("ProximityPrompt")
prompt.Triggered:Connect(function(player)
    event:FireClient(player, "Welcome, traveler!")
end)

-- LocalScript in a ScreenGui (connect your own TextLabel)
-- event.OnClientEvent:Connect(function(message)
--     dialogueLabel.Text = message
--     dialogueLabel.Visible = true
-- end)`,explanation:'FireClient targets one player, while FireAllClients broadcasts to everyone. The LocalScript needs a TextLabel reference that matches your UI hierarchy.'},
{id:'studio-mobi-project',platform:'mobi',title:'Start your first Studio Mobi project',category:'Getting Started',level:'Beginner',duration:'6 min',summary:'Set up a new mobile-first creation project and understand the workspace.',steps:['Open Studio Mobi and choose New Project.','Pick a starter template such as Blank World or Obby.','Name your project and choose a save location supported by the app.','Explore the scene, object and properties panels.','Save before making major changes.'],explanation:'Studio Mobi is treated in ROBUX LAB as a mobile creation environment. Exact buttons can differ by version, so use the closest matching project, scene and save controls in your app.'},
{id:'mobi-navigation',platform:'mobi',title:'Master the mobile editor layout',category:'Getting Started',level:'Beginner',duration:'7 min',summary:'Learn how to move between the scene view, object list and properties.',steps:['Open a project and locate the main scene or viewport.','Find the object hierarchy or scene tree.','Select an object and open its properties or inspector.','Use the toolbar or bottom action bar to switch tools.','Practice selecting, moving and deselecting an object.'],explanation:'On a phone, panels may be collapsed into drawers or tabs. Learn where selection, hierarchy and properties live before building a large scene.'},
{id:'mobi-move-scale',platform:'mobi',title:'Move, rotate and resize objects',category:'Building',level:'Beginner',duration:'8 min',summary:'Use transform tools to position objects accurately on a touchscreen.',steps:['Add a cube or basic object to the scene.','Choose the Move tool and drag an axis handle.','Switch to Rotate and turn the object.','Use Scale or Size to resize it.','Use numeric properties when you need more precision.'],explanation:'Touch dragging can be imprecise. Prefer axis handles, grid snapping and numeric values for accurate placement when the editor provides them.'},
{id:'mobi-terrain',platform:'mobi',title:'Create a landscape on mobile',category:'Building',level:'Intermediate',duration:'11 min',summary:'Shape a simple outdoor environment using terrain or large primitive objects.',steps:['Create a new scene or open your world.','Choose the terrain, sculpt or environment tool if available.','Start with broad hills and a flat playable area.','Add paths, water or rocks using terrain materials or objects.','Preview the scene from the player camera.'],explanation:'If your Studio Mobi version has no terrain sculpting, build the landscape from scaled primitive meshes. Keep paths readable and avoid excessive detail.'},
{id:'mobi-modeling',platform:'mobi',title:'Build a small house from parts',category:'Building',level:'Beginner',duration:'12 min',summary:'Combine simple shapes into a clean low-complexity structure.',steps:['Add a cube for the main walls.','Resize and position a second shape for the roof.','Add smaller parts for a door and windows.','Group or parent the pieces if the editor supports grouping.','Rename objects so the scene tree stays organized.'],explanation:'Simple modular parts are easier to edit on a phone than one complicated object. Use consistent dimensions and keep object names meaningful.'},
{id:'mobi-materials',platform:'mobi',title:'Apply materials and colors',category:'Design',level:'Beginner',duration:'7 min',summary:'Give your world a consistent visual style with color and surface choices.',steps:['Select an object in the scene.','Open its material, appearance or color settings.','Choose a base color and surface finish.','Repeat a small palette across related objects.','Check contrast in bright and dark areas.'],explanation:'A limited palette makes a mobile game feel cohesive. Use strong contrast for hazards, paths and interactive objects.'},
{id:'mobi-lighting',platform:'mobi',title:'Set up atmosphere and lighting',category:'Design',level:'Intermediate',duration:'9 min',summary:'Use lighting, sky and atmosphere settings to establish mood.',steps:['Open the environment or lighting settings.','Choose a time of day or brightness preset.','Adjust ambient light and shadows if available.','Add a sky or fog effect only if it helps the scene.','Preview on a phone-sized screen for readability.'],explanation:'Lighting should support navigation. Dark scenes need visible paths and clear interaction points; avoid effects that hide important objects.'},
{id:'mobi-ui',platform:'mobi',title:'Create a basic mobile game HUD',category:'UI Design',level:'Intermediate',duration:'12 min',summary:'Lay out score, health and action buttons for a phone screen.',steps:['Open the UI or interface editor.','Add a screen canvas or HUD container.','Place score and health indicators near the top corners.','Add large action buttons where thumbs can reach them.','Preview multiple aspect ratios and safe areas.'],explanation:'Prioritize gameplay visibility. Keep touch targets large, labels short and important UI away from notches and system gestures.'},
{id:'mobi-buttons',platform:'mobi',title:'Add buttons and connect actions',category:'Scripting',level:'Intermediate',duration:'10 min',summary:'Connect a UI button to a simple action using the scripting tools available.',steps:['Create a button in the UI editor.','Open its event or interaction settings.','Create a script or visual action connected to the button press.','Make the action change a test label or object.','Test repeatedly and prevent accidental double activation.'],explanation:'Different mobile editors use different scripting models. Studio Mobi lessons describe the workflow; use its event graph, script editor or interaction panel if available.'},
{id:'mobi-variables',platform:'mobi',title:'Use variables in Studio Mobi',category:'Scripting',level:'Beginner',duration:'8 min',summary:'Store values such as score, player speed or a door state.',steps:['Open the script editor or logic panel.','Create a variable named score and set it to 0.','Increase score when a test event runs.','Display the value in a debug panel or UI label.','Change the starting value and test again.'],code:`-- Example Luau-style logic, if supported by your Studio Mobi build
local score = 0
score += 10
print("Score:", score)`,explanation:'The example uses Luau syntax as a learning reference. Confirm which scripting language Studio Mobi supports before pasting code; some mobile editors use visual logic or a different language.'},
{id:'mobi-events',platform:'mobi',title:'Make an object react to touch',category:'Scripting',level:'Intermediate',duration:'9 min',summary:'Create an interaction that triggers when a player taps or touches an object.',steps:['Add an object that should be interactive.','Open its event, collision or interaction settings.','Choose a touch or tap event if the editor offers one.','Connect the event to a color change or message action.','Test with the device controls and avoid repeated triggers.'],explanation:'A touch event may mean screen tap or physical collision depending on the editor. Choose the event that matches the interaction you want.'},
{id:'mobi-obby',platform:'mobi',title:'Build an obstacle course',category:'Game Systems',level:'Beginner',duration:'12 min',summary:'Create a simple obby with platforms, hazards and a finish point.',steps:['Create a starting platform and a visible finish platform.','Add a short sequence of jumps using scaled parts.','Mark dangerous objects with a strong warning color.','Add checkpoints if the editor supports spawn or respawn markers.','Playtest each jump from the player view.'],explanation:'Start with easy jumps and increase difficulty gradually. A mobile player needs enough room to steer and jump accurately.'},
{id:'mobi-checkpoints',platform:'mobi',title:'Add checkpoints and respawns',category:'Game Systems',level:'Intermediate',duration:'10 min',summary:'Plan checkpoint behavior so players do not restart the whole level.',steps:['Place checkpoint markers along the route.','Give each checkpoint a clear visual state.',"Use the editor's spawn, save-point or event system.",'Update the active checkpoint when the player reaches it.','Test death and respawn several times.'],explanation:'Checkpoint logic depends on Studio Mobi features. If custom scripting is unavailable, use built-in spawn markers or level sections.'},
{id:'mobi-collectibles',platform:'mobi',title:'Create collectible items',category:'Game Systems',level:'Intermediate',duration:'11 min',summary:'Place coins or gems that disappear and update a counter when collected.',steps:['Create a small collectible object.','Add a trigger or overlap interaction.','Connect the event to increase a score variable.','Hide or remove the collectible after collection.','Prevent the same item from awarding points more than once.'],code:`-- Conceptual Luau-style example
local collected = false
local function collect()
    if collected then return end
    collected = true
    print("Collected! Add points to the player's score.")
end`,explanation:'This is a conceptual example, not guaranteed drop-in code for Studio Mobi. Use the editor-specific trigger and variable actions available in your version.'},
{id:'mobi-audio',platform:'mobi',title:'Add music and sound effects',category:'Design',level:'Beginner',duration:'8 min',summary:'Use sound to give feedback when players interact with the world.',steps:['Open the audio or asset panel.','Import or select audio you have permission to use.','Add background music at a comfortable volume.','Add short sound effects to important interactions.','Test volume on phone speakers and headphones.'],explanation:'Use audio you own or are licensed to use. Keep background music quieter than important feedback and provide a mute option where possible.'},
{id:'mobi-performance',platform:'mobi',title:'Optimize a project for phones',category:'Optimization',level:'Advanced',duration:'12 min',summary:'Reduce visual and scene complexity to keep mobile performance smooth.',steps:['Test the project on the lowest target device you can access.','Remove unused objects and duplicate assets.','Reduce unnecessary particles, lights and transparent layers.','Use simpler geometry for distant objects.','Measure performance again after each change.'],explanation:'Mobile devices have different CPU, GPU and memory limits. Optimize based on real testing rather than assuming one setting is best for every phone.'},
{id:'mobi-publish',platform:'mobi',title:'Test and share your Studio Mobi project',category:'Publishing',level:'Beginner',duration:'9 min',summary:'Prepare a project for sharing or publishing using the app options available.',steps:['Save a backup copy of the project.','Run the preview or playtest from the beginning.','Check controls, UI, audio and scene boundaries.',"Open the app's export, share or publish option.",'Review visibility and permissions before sharing.'],explanation:'Export and publishing options depend on the specific Studio Mobi app and version. Do not upload projects containing private information or assets you do not have rights to use.'},
{id:'mobi-scene-organize',platform:'mobi',title:'Organize scenes and object names',category:'Workflow',level:'Intermediate',duration:'8 min',summary:'Keep a growing mobile project easy to navigate and edit.',steps:['Create clear groups or folders for environment, UI and gameplay.','Rename objects by purpose instead of leaving default names.','Keep related scripts and assets together.','Remove temporary test objects before sharing.','Save a new version before major restructuring.'],explanation:'A tidy scene tree makes touch-based editing faster because you spend less time hunting for objects in a small interface.'}


];
let platform="roblox", category="All",screen="explore",query="";
let saved=JSON.parse(localStorage.getItem('robuxlab-saved')||'[]');
const $=s=>document.querySelector(s);const main=$('#main-view'),detail=$('#detail-view');
function currentLessons(){return lessons.filter(x=>(x.platform||'roblox')===platform)}
function counts(){const total=currentLessons().length;$('#saved-count').textContent=saved.length;$('#hero-saved').textContent=saved.length;$('#lesson-count').textContent=total;$('#topic-count').textContent=new Set(currentLessons().map(x=>x.category)).size}
function render(){counts();const data=currentLessons();$('#hero-kicker').textContent=platform==='roblox'?'ROBLOX STUDIO TRACK':'STUDIO MOBI TRACK';$('#hero-title').innerHTML=platform==='roblox'?'MAKE YOUR<br><span>ROBLOX</span> IDEAS REAL.':'BUILD GAMES<br><span>ON MOBILE.</span>';$('#hero-description').textContent=platform==='roblox'?'Learn Roblox Studio scripting, building, UI design and game systems with guided lessons.':'Learn mobile-first game creation workflows with Studio Mobi lessons for building, logic, UI and publishing.';$('#list-heading').textContent=screen==='saved'?'YOUR SAVED '+(platform==='roblox'?'ROBLOX STUDIO':'STUDIO MOBI')+' LESSONS':(platform==='roblox'?'ROBLOX STUDIO LESSONS':'STUDIO MOBI LESSONS');const cats=['All',...new Set(data.map(x=>x.category))];$('#filters').innerHTML=cats.map(c=>`<button class="chip ${category===c?'selected':''}" data-category="${c}">${c}</button>`).join('');document.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{category=b.dataset.category;render()});const list=data.filter(x=>(category==='All'||x.category===category)&&(screen!=='saved'||saved.includes(x.id))&&(`${x.title} ${x.summary} ${x.category}`.toLowerCase().includes(query.toLowerCase())));$('#lesson-list').innerHTML=list.length?list.map(x=>`<button class="lesson-card" data-id="${x.id}"><div class="card-top"><span class="category">${x.category.toUpperCase()}</span><span class="duration">${x.duration}</span></div><div class="card-title">${x.title}</div><div class="summary">${x.summary}</div><div class="card-bottom"><span class="level">${x.level.toUpperCase()}</span><span class="open">OPEN LESSON ›</span></div></button>`).join(''):'<div class="empty">No lessons found. Try another search or category.</div>';document.querySelectorAll('.lesson-card').forEach(b=>b.onclick=()=>openLesson(b.dataset.id))}
function openLesson(id){const x=lessons.find(v=>v.id===id);main.classList.add('hidden');detail.classList.remove('hidden');detail.innerHTML=`<button class="back" id="back">‹ &nbsp; BACK TO LESSONS</button><div class="eyebrow">${x.category.toUpperCase()} · ${x.duration.toUpperCase()}</div><h2>${x.title}</h2><p class="detail-summary">${x.summary}</p><div class="detail-actions"><span class="level">${x.level.toUpperCase()}</span><button class="save" id="save">${saved.includes(id)?'★ SAVED':'☆ SAVE LESSON'}</button></div><div class="section-title">STEP-BY-STEP GUIDE</div>${x.steps.map((s,i)=>`<div class="step"><b>${String(i+1).padStart(2,'0')}</b><span>${s}</span></div>`).join('')}${x.code?`<div class="code-head"><div class="section-title">CODE EXAMPLE</div><button class="copy" id="copy">COPY CODE</button></div><pre class="code" id="code"></pre>`:''}${x.explanation?`<div class="section-title">WHY IT WORKS</div><div class="tip">${x.explanation}</div>`:''}<p class="footnote">Always test scripts in a separate test place before publishing your game.</p>`;if(x.code){$('#code').textContent=x.code;$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(x.code);$('#copy').textContent='COPIED!'}catch{$('#copy').textContent='SELECT CODE TO COPY'}}}$('#back').onclick=()=>{detail.classList.add('hidden');main.classList.remove('hidden')};$('#save').onclick=()=>{saved=saved.includes(id)?saved.filter(v=>v!==id):[...saved,id];localStorage.setItem('robuxlab-saved',JSON.stringify(saved));openLesson(id);counts()}}
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{screen=b.dataset.screen;detail.classList.add('hidden');main.classList.remove('hidden');document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active',t===b));render()});document.querySelectorAll('.platform-tab').forEach(b=>b.onclick=()=>{platform=b.dataset.platform;category='All';screen='explore';query='';detail.classList.add('hidden');main.classList.remove('hidden');$('#search').value='';document.querySelectorAll('.platform-tab').forEach(t=>t.classList.toggle('active',t===b));document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active',t.dataset.screen==='explore'));render()});$('#search').oninput=e=>{query=e.target.value;render()};render();
