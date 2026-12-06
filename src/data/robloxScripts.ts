export interface RobloxScriptFile {
  id: string;
  name: string;
  robloxClass: 'ModuleScript' | 'Script' | 'LocalScript';
  servicePath: string;
  category: 'ReplicatedStorage' | 'ServerScriptService' | 'StarterPlayerScripts';
  summary: string;
  source: string;
}

export const ROBLOX_SCRIPTS: RobloxScriptFile[] = [
  {
    id: 'shared_config',
    name: 'SharedConfig',
    robloxClass: 'ModuleScript',
    servicePath: 'ReplicatedStorage/Modules/SharedConfig',
    category: 'ReplicatedStorage',
    summary: 'Central economy, 5 city districts, 12 properties, 3 rival factions, 6 convoy unit tiers, upgrades, GamePasses, and Developer Products.',
    source: `--!strict
-- ReplicatedStorage/Modules/SharedConfig.luau
-- Complete economy & world configuration for Ironcrown Metro

local SharedConfig = {}

SharedConfig.CITY_SCALE = 4 -- 4 studs per simulation meter (~800x800 stud metropolis)
SharedConfig.PASSIVE_TICK_SECONDS = 5
SharedConfig.CONVOY_COOLDOWN_SECONDS = 12

SharedConfig.Factions = {
	vanguard = {
		Id = "vanguard",
		Name = "Vanguard Directorate",
		Color = Color3.fromRGB(6, 182, 212),
		BonusDescription = "+15% Convoy Shielding & Turret Accuracy",
		ShieldMultiplier = 1.15,
		PayoutMultiplier = 1.0,
		SpeedMultiplier = 1.0,
		HQPosition = Vector3.new(-288, 2, -256),
	},
	syndicate = {
		Id = "syndicate",
		Name = "Iron Syndicate",
		Color = Color3.fromRGB(245, 158, 11),
		BonusDescription = "+20% Convoy Cargo Payouts & Hauler Armor",
		ShieldMultiplier = 1.05,
		PayoutMultiplier = 1.20,
		SpeedMultiplier = 0.96,
		HQPosition = Vector3.new(296, 2, -224),
	},
	aether = {
		Id = "aether",
		Name = "Aether Cartel",
		Color = Color3.fromRGB(239, 68, 68),
		BonusDescription = "+25% Raid Bounty & Convoy Speed",
		ShieldMultiplier = 1.0,
		PayoutMultiplier = 1.10,
		SpeedMultiplier = 1.22,
		HQPosition = Vector3.new(0, 2, 312),
	},
}

SharedConfig.Districts = {
	{ Id = "downtown", Name = "Financial Core", Center = Vector3.new(0, 0, 0), Radius = 136, Multiplier = 1.50 },
	{ Id = "port", Name = "Deepwater Port", Center = Vector3.new(232, 0, 72), Radius = 112, Multiplier = 1.35 },
	{ Id = "industrial", Name = "Ironworks Belt", Center = Vector3.new(208, 0, -192), Radius = 112, Multiplier = 1.25 },
	{ Id = "citadel", Name = "Citadel Heights", Center = Vector3.new(-232, 0, -176), Radius = 112, Multiplier = 1.30 },
	{ Id = "skyway", Name = "Westgate Loop", Center = Vector3.new(-224, 0, 152), Radius = 112, Multiplier = 1.40 },
}

SharedConfig.Properties = {
	{ Id = "prop_central_reserve", Name = "Central Metro Reserve", District = "downtown", Type = "Bank Vault", BaseCost = 12000, IncomePerTick = 420, MaxLevel = 5, ConvoyBonus = 1, Position = Vector3.new(-48, 1, -40), Size = Vector3.new(44, 2, 44) },
	{ Id = "prop_apex_exchange", Name = "Apex Skyscraper Exchange", District = "downtown", Type = "Trade Tower", BaseCost = 24000, IncomePerTick = 850, MaxLevel = 5, ConvoyBonus = 1, Position = Vector3.new(56, 1, 48), Size = Vector3.new(48, 2, 48) },
	{ Id = "prop_vault_nine", Name = "Sub-Zero Bullion Vault", District = "downtown", Type = "Bank Vault", BaseCost = 42000, IncomePerTick = 1480, MaxLevel = 5, ConvoyBonus = 2, Position = Vector3.new(56, 1, -56), Size = Vector3.new(42, 2, 42) },
	{ Id = "prop_harbor_crane", Name = "Pier 7 Freight Terminal", District = "port", Type = "Logistics Hub", BaseCost = 5500, IncomePerTick = 210, MaxLevel = 5, ConvoyBonus = 1, Position = Vector3.new(216, 1, 40), Size = Vector3.new(44, 2, 38) },
	{ Id = "prop_drydock_yard", Name = "Drydock Armored Yard", District = "port", Type = "Arms Depot", BaseCost = 16500, IncomePerTick = 590, MaxLevel = 5, ConvoyBonus = 1, Position = Vector3.new(256, 1, 128), Size = Vector3.new(48, 2, 42) },
	{ Id = "prop_foundry_six", Name = "Foundry Heavy Works", District = "industrial", Type = "Arms Depot", BaseCost = 3500, IncomePerTick = 140, MaxLevel = 5, ConvoyBonus = 1, Position = Vector3.new(168, 1, -176), Size = Vector3.new(44, 2, 44) },
	{ Id = "prop_refinery_hub", Name = "North Refinery Depot", District = "industrial", Type = "Logistics Hub", BaseCost = 9200, IncomePerTick = 340, MaxLevel = 5, ConvoyBonus = 1, Position = Vector3.new(248, 1, -128), Size = Vector3.new(42, 2, 42) },
	{ Id = "prop_citadel_garrison", Name = "Citadel North Bastion", District = "citadel", Type = "Defense Bastion", BaseCost = 4800, IncomePerTick = 185, MaxLevel = 5, ConvoyBonus = 1, Position = Vector3.new(-192, 1, -168), Size = Vector3.new(42, 2, 42) },
	{ Id = "prop_penthouse_spire", Name = "Crown Heights Penthouse", District = "citadel", Type = "Trade Tower", BaseCost = 32000, IncomePerTick = 1150, MaxLevel = 5, ConvoyBonus = 2, Position = Vector3.new(-256, 1, -88), Size = Vector3.new(46, 2, 46) },
	{ Id = "prop_westgate_toll", Name = "Westgate Highway Gate", District = "skyway", Type = "Defense Bastion", BaseCost = 8400, IncomePerTick = 310, MaxLevel = 5, ConvoyBonus = 1, Position = Vector3.new(-208, 1, 96), Size = Vector3.new(40, 2, 40) },
	{ Id = "prop_black_market_depot", Name = "Overpass Munitions Hub", District = "skyway", Type = "Arms Depot", BaseCost = 19500, IncomePerTick = 720, MaxLevel = 5, ConvoyBonus = 1, Position = Vector3.new(-248, 1, 192), Size = Vector3.new(44, 2, 44) },
	{ Id = "prop_skyway_relay", Name = "Metro Command Relay", District = "skyway", Type = "Logistics Hub", BaseCost = 54000, IncomePerTick = 1920, MaxLevel = 5, ConvoyBonus = 2, Position = Vector3.new(-96, 1, 216), Size = Vector3.new(48, 2, 48) },
}

SharedConfig.ConvoyUnits = {
	[1] = { Name = "Recon Interceptor", Role = "Lead Scout", BaseHP = 350, BaseDPS = 28, UnlockCost = 0, Size = Vector3.new(7, 4, 12), Color = Color3.fromRGB(56, 189, 248) },
	[2] = { Name = "Bulwark Cargo Hauler", Role = "Primary Freight", BaseHP = 900, BaseDPS = 36, UnlockCost = 2500, Size = Vector3.new(9, 6, 16), Color = Color3.fromRGB(245, 158, 11) },
	[3] = { Name = "Valkyrie Escort APC", Role = "Flank Support", BaseHP = 750, BaseDPS = 65, UnlockCost = 7500, Size = Vector3.new(8, 5, 14), Color = Color3.fromRGB(16, 185, 129) },
	[4] = { Name = "Bastion AA Guntruck", Role = "Heavy Firepower", BaseHP = 1100, BaseDPS = 110, UnlockCost = 18500, Size = Vector3.new(9, 6, 16), Color = Color3.fromRGB(249, 115, 22) },
	[5] = { Name = "Titan Armored Rig", Role = "Super Hauler", BaseHP = 2100, BaseDPS = 145, UnlockCost = 42000, Size = Vector3.new(11, 8, 20), Color = Color3.fromRGB(168, 85, 247) },
	[6] = { Name = "Sovereign Dreadnought", Role = "Command Fortress", BaseHP = 3400, BaseDPS = 240, UnlockCost = 95000, Size = Vector3.new(13, 9, 24), Color = Color3.fromRGB(250, 204, 21) },
}

-- Highway circuit around Ironcrown Metro (16 ordered waypoints)
SharedConfig.ConvoyWaypoints = {
	Vector3.new(0, 3, -240),
	Vector3.new(140, 3, -240),
	Vector3.new(260, 3, -180),
	Vector3.new(280, 3, -60),
	Vector3.new(280, 3, 80),
	Vector3.new(230, 3, 210),
	Vector3.new(100, 3, 248),
	Vector3.new(-40, 3, 248),
	Vector3.new(-180, 3, 220),
	Vector3.new(-268, 3, 120),
	Vector3.new(-268, 3, -20),
	Vector3.new(-250, 3, -150),
	Vector3.new(-150, 3, -236),
	Vector3.new(-60, 3, -120),
	Vector3.new(0, 3, 0),
	Vector3.new(0, 3, -130),
}

-- Replace placeholder IDs with your published Roblox GamePass & Developer Product IDs
SharedConfig.GamePasses = {
	VIPCrown = { Id = 900001, Name = "Syndicate VIP Crown", PriceRobux = 499 },
	HeavyEscort = { Id = 900002, Name = "Heavy Escort License", PriceRobux = 799 },
	AutoCollector = { Id = 900003, Name = "Auto-Collector Drone", PriceRobux = 299 },
	RealEstateMagnate = { Id = 900004, Name = "Executive Real Estate Magnate", PriceRobux = 649 },
	RailgunArsenal = { Id = 900005, Name = "Tactical Railgun Arsenal", PriceRobux = 399 },
}

SharedConfig.DeveloperProducts = {
	InstantMaxConvoy = { Id = 800001, Name = "Instant Max-Strength Convoy", PriceRobux = 99 },
	ServerConvoyRush = { Id = 800002, Name = "2x Server Convoy Rush (15m)", PriceRobux = 199 },
	Warchest250k = { Id = 800003, Name = "Armored Warchest ($250K)", PriceRobux = 149 },
	Treasury1500k = { Id = 800004, Name = "Metropolis Treasury ($1.5M)", PriceRobux = 599 },
	MercenaryStrike = { Id = 800005, Name = "Faction Mercenary Strike", PriceRobux = 129 },
	UpgradeOverdrive = { Id = 800006, Name = "Instant Upgrade Overdrive", PriceRobux = 49 },
}

SharedConfig.DailyRewards = { 1500, 3500, 7500, 15000, 30000, 60000, 125000 }

function SharedConfig.GetPropertyUpgradeCost(baseCost: number, currentLevel: number, hasMagnatePass: boolean): number
	local raw = math.floor(baseCost * (1.65 ^ currentLevel))
	if hasMagnatePass then
		return math.floor(raw * 0.8)
	end
	return raw
end

function SharedConfig.GetStrengthUpgradeCost(level: number): number
	return math.floor(1200 * (1.38 ^ (level - 1)))
end

function SharedConfig.GetConvoyPower(convoySize: number, hullLevel: number, firepowerLevel: number, shieldLevel: number): number
	local unitPower = 0
	for i = 1, math.clamp(convoySize, 1, 6) do
		local unit = SharedConfig.ConvoyUnits[i]
		unitPower += unit.BaseHP * (1 + (hullLevel - 1) * 0.14) + unit.BaseDPS * 10 * (1 + (firepowerLevel - 1) * 0.16)
	end
	return math.floor(unitPower * (1 + (shieldLevel - 1) * 0.10))
end

return SharedConfig
`
  },
  {
    id: 'signal_setup',
    name: 'SignalSetup',
    robloxClass: 'ModuleScript',
    servicePath: 'ReplicatedStorage/Modules/SignalSetup',
    category: 'ReplicatedStorage',
    summary: 'Creates and returns all RemoteEvents and RemoteFunctions inside ReplicatedStorage.Remotes for client-server communication.',
    source: `--!strict
-- ReplicatedStorage/Modules/SignalSetup.luau
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local SignalSetup = {}

local REMOTE_EVENTS = {
	"StateSync",
	"DispatchConvoy",
	"UpgradeConvoySize",
	"UpgradeConvoyStat",
	"BuyOrUpgradeProperty",
	"CollectPropertyVault",
	"SwitchFaction",
	"RaidRivalConvoy",
	"ClaimDailyReward",
	"PromptMonetization",
	"ServerToast",
	"FactionStateSync",
}

function SignalSetup.Init(): Folder
	local remotes = ReplicatedStorage:FindFirstChild("Remotes") :: Folder?
	if not remotes then
		remotes = Instance.new("Folder")
		remotes.Name = "Remotes"
		remotes.Parent = ReplicatedStorage
	end

	for _, eventName in ipairs(REMOTE_EVENTS) do
		if not remotes:FindFirstChild(eventName) then
			local remote = Instance.new("RemoteEvent")
			remote.Name = eventName
			remote.Parent = remotes
		end
	end

	return remotes :: Folder
end

return SignalSetup
`
  },
  {
    id: 'city_builder',
    name: 'CityBuilder',
    robloxClass: 'Script',
    servicePath: 'ServerScriptService/Core/CityBuilder',
    category: 'ServerScriptService',
    summary: 'Procedurally constructs the 800x800 stud Ironcrown Metro city map, road loop, skyscrapers, 3 faction HQs, 12 interactive property pads, and convoy waypoints.',
    source: `--!strict
-- ServerScriptService/Core/CityBuilder.server.luau
local Workspace = game:GetService("Workspace")
local Lighting = game:GetService("Lighting")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Modules = ReplicatedStorage:WaitForChild("Modules")
local SharedConfig = require(Modules:WaitForChild("SharedConfig"))
local SignalSetup = require(Modules:WaitForChild("SignalSetup"))

SignalSetup.Init()

-- Configure crisp golden-dusk metropolitan lighting so the full city is clearly visible
Lighting.ClockTime = 16.8
Lighting.Brightness = 2.6
Lighting.Ambient = Color3.fromRGB(70, 82, 110)
Lighting.OutdoorAmbient = Color3.fromRGB(115, 130, 165)
Lighting.FogEnd = 2400
Lighting.FogColor = Color3.fromRGB(20, 28, 48)

local existingCity = Workspace:FindFirstChild("CityMap")
if existingCity then
	local propsFolder = existingCity:FindFirstChild("Properties")
	if propsFolder then
		for _, prop in ipairs(SharedConfig.Properties) do
			local propModel = propsFolder:FindFirstChild(prop.Id)
			local pad = propModel and propModel:FindFirstChild("PlotPad") :: BasePart?
			if propModel and pad then
				if not pad:FindFirstChild("ManagePrompt") then
					local prompt = Instance.new("ProximityPrompt")
					prompt.Name = "ManagePrompt"
					prompt.ActionText = "Buy " .. prop.Name
					prompt.ObjectText = string.format("$%d · +%d/tick", prop.BaseCost, prop.IncomePerTick)
					prompt.HoldDuration = 0.4
					prompt.MaxActivationDistance = 26
					prompt.Parent = pad
				end
				if not pad:FindFirstChild("StatusGui") then
					local bb = Instance.new("BillboardGui")
					bb.Name = "StatusGui"
					bb.Size = UDim2.fromOffset(230, 74)
					bb.StudsOffset = Vector3.new(0, 14, 0)
					bb.AlwaysOnTop = true
					bb.MaxDistance = 260
					bb.Parent = pad

					local frame = Instance.new("Frame")
					frame.Size = UDim2.fromScale(1, 1)
					frame.BackgroundColor3 = Color3.fromRGB(12, 18, 32)
					frame.BackgroundTransparency = 0.15
					frame.BorderSizePixel = 0
					frame.Parent = bb

					local corner = Instance.new("UICorner")
					corner.CornerRadius = UDim.new(0, 6)
					corner.Parent = frame

					local title = Instance.new("TextLabel")
					title.Name = "Title"
					title.Size = UDim2.new(1, -10, 0.5, 0)
					title.Position = UDim2.fromOffset(5, 2)
					title.BackgroundTransparency = 1
					title.TextColor3 = Color3.fromRGB(248, 250, 252)
					title.Font = Enum.Font.GothamBold
					title.TextScaled = true
					title.Text = prop.Name
					title.Parent = frame

					local sub = Instance.new("TextLabel")
					sub.Name = "Subtitle"
					sub.Size = UDim2.new(1, -10, 0.45, 0)
					sub.Position = UDim2.new(0, 5, 0.52, 0)
					sub.BackgroundTransparency = 1
					sub.TextColor3 = Color3.fromRGB(245, 158, 11)
					sub.Font = Enum.Font.GothamMedium
					sub.TextScaled = true
					sub.Text = string.format("FOR SALE · $%d", prop.BaseCost)
					sub.Parent = frame
				end
			end
		end
	end
	local hqFolder = existingCity:FindFirstChild("FactionHQs")
	if hqFolder then
		for id, faction in pairs(SharedConfig.Factions) do
			local hqModel = hqFolder:FindFirstChild("HQ_" .. id)
			local base = hqModel and hqModel:FindFirstChild("HQBase") :: BasePart?
			if base and not base:FindFirstChildOfClass("BillboardGui") then
				local billboard = Instance.new("BillboardGui")
				billboard.Size = UDim2.fromOffset(220, 60)
				billboard.StudsOffset = Vector3.new(0, 62, 0)
				billboard.AlwaysOnTop = true
				billboard.Parent = base

				local label = Instance.new("TextLabel")
				label.Size = UDim2.fromScale(1, 1)
				label.BackgroundTransparency = 0.25
				label.BackgroundColor3 = Color3.fromRGB(9, 13, 22)
				label.TextColor3 = faction.Color
				label.Font = Enum.Font.GothamBold
				label.TextScaled = true
				label.Text = faction.Name .. " HQ"
				label.Parent = billboard
			end
		end
	end
	print("[Ironcrown Metro] Attached prompts & labels to pre-built CityMap.")
	return
end

local cityMap = Instance.new("Folder")
cityMap.Name = "CityMap"
cityMap.Parent = Workspace

local function makePart(props: {
	Name: string,
	Size: Vector3,
	Position: Vector3,
	Color: Color3,
	Material: Enum.Material?,
	Anchored: boolean?,
	CanCollide: boolean?,
	Parent: Instance,
}): Part
	local part = Instance.new("Part")
	part.Name = props.Name
	part.Size = props.Size
	part.Position = props.Position
	part.Color = props.Color
	part.Material = props.Material or Enum.Material.SmoothPlastic
	part.Anchored = if props.Anchored ~= nil then props.Anchored else true
	part.CanCollide = if props.CanCollide ~= nil then props.CanCollide else true
	part.TopSurface = Enum.SurfaceType.Smooth
	part.BottomSurface = Enum.SurfaceType.Smooth
	part.Parent = props.Parent
	return part
end

-- 1. City Ground Foundation
makePart({
	Name = "CityGround",
	Size = Vector3.new(900, 4, 900),
	Position = Vector3.new(0, -2, 0),
	Color = Color3.fromRGB(22, 28, 42),
	Material = Enum.Material.Concrete,
	Parent = cityMap,
})

-- 2. Highway Circuit & Waypoints
local roadsFolder = Instance.new("Folder")
roadsFolder.Name = "Roads"
roadsFolder.Parent = cityMap

local waypointsFolder = Instance.new("Folder")
waypointsFolder.Name = "Waypoints"
waypointsFolder.Parent = cityMap

local waypoints = SharedConfig.ConvoyWaypoints
for i, wp in ipairs(waypoints) do
	local marker = makePart({
		Name = string.format("WP_%02d", i),
		Size = Vector3.new(6, 1, 6),
		Position = wp,
		Color = Color3.fromRGB(245, 158, 11),
		Material = Enum.Material.Neon,
		CanCollide = false,
		Parent = waypointsFolder,
	})
	marker.Transparency = 0.85

	local nextWp = waypoints[(i % #waypoints) + 1]
	local diff = nextWp - wp
	local dist = diff.Magnitude
	local mid = (wp + nextWp) / 2
	local road = Instance.new("Part")
	road.Name = "HighwaySegment_" .. i
	road.Size = Vector3.new(28, 0.6, dist + 14)
	road.CFrame = CFrame.lookAt(Vector3.new(mid.X, 0.3, mid.Z), Vector3.new(nextWp.X, 0.3, nextWp.Z))
	road.Color = Color3.fromRGB(34, 40, 54)
	road.Material = Enum.Material.Asphalt
	road.Anchored = true
	road.Parent = roadsFolder

	-- Glowing lane center strip
	local strip = Instance.new("Part")
	strip.Name = "LaneLine_" .. i
	strip.Size = Vector3.new(0.8, 0.7, dist)
	strip.CFrame = road.CFrame
	strip.Color = Color3.fromRGB(245, 158, 11)
	strip.Material = Enum.Material.Neon
	strip.Anchored = true
	strip.CanCollide = false
	strip.Parent = roadsFolder
end

-- 3. Procedural Skyscrapers (avoiding property plots and roads)
local skylineFolder = Instance.new("Folder")
skylineFolder.Name = "Skyscrapers"
skylineFolder.Parent = cityMap

local rng = Random.new(4207)
local function isNearRoadOrProperty(pos: Vector3): boolean
	for _, prop in ipairs(SharedConfig.Properties) do
		if (Vector2.new(pos.X, pos.Z) - Vector2.new(prop.Position.X, prop.Position.Z)).Magnitude < 55 then
			return true
		end
	end
	for _, wp in ipairs(waypoints) do
		if (Vector2.new(pos.X, pos.Z) - Vector2.new(wp.X, wp.Z)).Magnitude < 46 then
			return true
		end
	end
	return false
end

for idx = 1, 64 do
	local x = rng:NextNumber(-360, 360)
	local z = rng:NextNumber(-360, 360)
	local pos = Vector3.new(x, 0, z)
	if not isNearRoadOrProperty(pos) then
		local distFromCenter = Vector2.new(x, z).Magnitude
		local height = math.clamp(220 - distFromCenter * 0.42 + rng:NextNumber(-20, 65), 40, 260)
		local width = rng:NextNumber(22, 38)
		local depth = rng:NextNumber(22, 38)

		local tower = makePart({
			Name = "Skyscraper_" .. idx,
			Size = Vector3.new(width, height, depth),
			Position = Vector3.new(x, height / 2, z),
			Color = Color3.fromRGB(30 + rng:NextInteger(0, 18), 38 + rng:NextInteger(0, 20), 56 + rng:NextInteger(0, 25)),
			Material = Enum.Material.Glass,
			Parent = skylineFolder,
		})

		-- Illuminated architectural crown band
		makePart({
			Name = "CrownLight_" .. idx,
			Size = Vector3.new(width + 0.6, 2.2, depth + 0.6),
			Position = Vector3.new(x, height - 4, z),
			Color = if idx % 3 == 0 then Color3.fromRGB(6, 182, 212) elseif idx % 3 == 1 then Color3.fromRGB(245, 158, 11) else Color3.fromRGB(239, 68, 68),
			Material = Enum.Material.Neon,
			CanCollide = false,
			Parent = tower,
		})
	end
end

-- 4. Three Faction Headquarters
local hqFolder = Instance.new("Folder")
hqFolder.Name = "FactionHQs"
hqFolder.Parent = cityMap

for id, faction in pairs(SharedConfig.Factions) do
	local hqModel = Instance.new("Model")
	hqModel.Name = "HQ_" .. id
	hqModel.Parent = hqFolder

	local base = makePart({
		Name = "HQBase",
		Size = Vector3.new(56, 4, 56),
		Position = faction.HQPosition,
		Color = Color3.fromRGB(26, 33, 48),
		Material = Enum.Material.Metal,
		Parent = hqModel,
	})

	makePart({
		Name = "HQCitadel",
		Size = Vector3.new(30, 52, 30),
		Position = faction.HQPosition + Vector3.new(0, 26, 0),
		Color = Color3.fromRGB(36, 44, 62),
		Material = Enum.Material.DiamondPlate,
		Parent = hqModel,
	})

	makePart({
		Name = "HQBeacon",
		Size = Vector3.new(32, 3, 32),
		Position = faction.HQPosition + Vector3.new(0, 53, 0),
		Color = faction.Color,
		Material = Enum.Material.Neon,
		Parent = hqModel,
	})

	local billboard = Instance.new("BillboardGui")
	billboard.Size = UDim2.fromOffset(220, 60)
	billboard.StudsOffset = Vector3.new(0, 62, 0)
	billboard.AlwaysOnTop = true
	billboard.Parent = base

	local label = Instance.new("TextLabel")
	label.Size = UDim2.fromScale(1, 1)
	label.BackgroundTransparency = 0.25
	label.BackgroundColor3 = Color3.fromRGB(9, 13, 22)
	label.TextColor3 = faction.Color
	label.Font = Enum.Font.GothamBold
	label.TextScaled = true
	label.Text = faction.Name .. " HQ"
	label.Parent = billboard
end

-- 5. Twelve Purchasable City Property Plots
local propsFolder = Instance.new("Folder")
propsFolder.Name = "Properties"
propsFolder.Parent = cityMap

for _, prop in ipairs(SharedConfig.Properties) do
	local propModel = Instance.new("Model")
	propModel.Name = prop.Id
	propModel:SetAttribute("PropertyId", prop.Id)
	propModel:SetAttribute("OwnerUserId", 0)
	propModel:SetAttribute("OwnerFaction", "neutral")
	propModel:SetAttribute("Level", 0)
	propModel.Parent = propsFolder

	local pad = makePart({
		Name = "PlotPad",
		Size = prop.Size,
		Position = prop.Position,
		Color = Color3.fromRGB(45, 55, 72),
		Material = Enum.Material.Concrete,
		Parent = propModel,
	})
	propModel.PrimaryPart = pad

	local border = makePart({
		Name = "PlotNeonTrim",
		Size = prop.Size + Vector3.new(2, -1.2, 2),
		Position = prop.Position - Vector3.new(0, 0.3, 0),
		Color = Color3.fromRGB(100, 116, 139),
		Material = Enum.Material.Neon,
		CanCollide = false,
		Parent = propModel,
	})
	border.Name = "PlotNeonTrim"

	local prompt = Instance.new("ProximityPrompt")
	prompt.Name = "ManagePrompt"
	prompt.ActionText = "Buy " .. prop.Name
	prompt.ObjectText = string.format("$%d · +%d/tick", prop.BaseCost, prop.IncomePerTick)
	prompt.HoldDuration = 0.4
	prompt.MaxActivationDistance = 26
	prompt.Parent = pad

	local bb = Instance.new("BillboardGui")
	bb.Name = "StatusGui"
	bb.Size = UDim2.fromOffset(230, 74)
	bb.StudsOffset = Vector3.new(0, 14, 0)
	bb.AlwaysOnTop = true
	bb.MaxDistance = 220
	bb.Parent = pad

	local frame = Instance.new("Frame")
	frame.Size = UDim2.fromScale(1, 1)
	frame.BackgroundColor3 = Color3.fromRGB(12, 18, 32)
	frame.BackgroundTransparency = 0.15
	frame.BorderSizePixel = 0
	frame.Parent = bb

	local corner = Instance.new("UICorner")
	corner.CornerRadius = UDim.new(0, 6)
	corner.Parent = frame

	local title = Instance.new("TextLabel")
	title.Name = "Title"
	title.Size = UDim2.new(1, -10, 0.5, 0)
	title.Position = UDim2.fromOffset(5, 2)
	title.BackgroundTransparency = 1
	title.TextColor3 = Color3.fromRGB(248, 250, 252)
	title.Font = Enum.Font.GothamBold
	title.TextScaled = true
	title.Text = prop.Name
	title.Parent = frame

	local sub = Instance.new("TextLabel")
	sub.Name = "Subtitle"
	sub.Size = UDim2.new(1, -10, 0.45, 0)
	sub.Position = UDim2.new(0, 5, 0.52, 0)
	sub.BackgroundTransparency = 1
	sub.TextColor3 = Color3.fromRGB(245, 158, 11)
	sub.Font = Enum.Font.GothamMedium
	sub.TextScaled = true
	sub.Text = string.format("FOR SALE · $%d", prop.BaseCost)
	sub.Parent = frame
end

-- 6. Central Spawn Location
local spawn = Instance.new("SpawnLocation")
spawn.Name = "MetroSpawn"
spawn.Size = Vector3.new(18, 1, 18)
spawn.Position = Vector3.new(0, 1, -76)
spawn.Color = Color3.fromRGB(15, 23, 42)
spawn.Material = Enum.Material.SmoothPlastic
spawn.Anchored = true
spawn.Duration = 0
spawn.Parent = cityMap

print("[Ironcrown Metro] CityMap constructed with 12 properties, 3 faction HQs, and 16 convoy waypoints.")
`
  },
  {
    id: 'data_manager',
    name: 'DataManager',
    robloxClass: 'Script',
    servicePath: 'ServerScriptService/Core/DataManager',
    category: 'ServerScriptService',
    summary: 'DataStoreService persistence with retry backoff, BindToClose safety, leaderstats, daily rewards, and StateSync networking.',
    source: `--!strict
-- ServerScriptService/Core/DataManager.server.luau
local Players = game:GetService("Players")
local DataStoreService = game:GetService("DataStoreService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Modules = ReplicatedStorage:WaitForChild("Modules")
local SharedConfig = require(Modules:WaitForChild("SharedConfig"))
local Remotes = ReplicatedStorage:WaitForChild("Remotes")
local StateSync = Remotes:WaitForChild("StateSync") :: RemoteEvent
local ClaimDailyReward = Remotes:WaitForChild("ClaimDailyReward") :: RemoteEvent
local ServerToast = Remotes:WaitForChild("ServerToast") :: RemoteEvent

local DATASTORE_NAME = "IroncrownMetro_PlayerData_v1"
local playerStore = nil :: DataStore?
pcall(function()
	playerStore = DataStoreService:GetDataStore(DATASTORE_NAME)
end)

export type PlayerProfile = {
	Cash: number,
	Influence: number,
	Faction: string,
	ConvoySize: number,
	HullLevel: number,
	FirepowerLevel: number,
	ShieldLevel: number,
	OwnedProperties: { [string]: number },
	PropertyVaults: { [string]: number },
	DailyStreak: number,
	LastDailyClaim: number,
	Passes: { [string]: boolean },
}

local Profiles: { [Player]: PlayerProfile } = {}

local function defaultProfile(): PlayerProfile
	return {
		Cash = 6000,
		Influence = 100,
		Faction = "vanguard",
		ConvoySize = 1,
		HullLevel = 1,
		FirepowerLevel = 1,
		ShieldLevel = 1,
		OwnedProperties = {},
		PropertyVaults = {},
		DailyStreak = 0,
		LastDailyClaim = 0,
		Passes = {},
	}
end

local DataAPI = {}

function DataAPI.GetProfile(player: Player): PlayerProfile?
	return Profiles[player]
end

function DataAPI.SyncClient(player: Player)
	local profile = Profiles[player]
	if not profile then
		return
	end
	local leaderstats = player:FindFirstChild("leaderstats")
	if leaderstats then
		(leaderstats:FindFirstChild("Cash") :: IntValue).Value = math.floor(profile.Cash);
		(leaderstats:FindFirstChild("Influence") :: IntValue).Value = math.floor(profile.Influence);
		(leaderstats:FindFirstChild("Power") :: IntValue).Value = SharedConfig.GetConvoyPower(
			profile.ConvoySize,
			profile.HullLevel,
			profile.FirepowerLevel,
			profile.ShieldLevel
		)
	end
	StateSync:FireClient(player, profile)
end

function DataAPI.AddCash(player: Player, amount: number)
	local profile = Profiles[player]
	if not profile then
		return
	end
	profile.Cash += math.floor(amount)
	DataAPI.SyncClient(player)
end

function DataAPI.SpendCash(player: Player, amount: number): boolean
	local profile = Profiles[player]
	if not profile or profile.Cash < amount then
		return false
	end
	profile.Cash -= math.floor(amount)
	DataAPI.SyncClient(player)
	return true
end

function DataAPI.AddInfluence(player: Player, amount: number)
	local profile = Profiles[player]
	if not profile then
		return
	end
	profile.Influence += math.floor(amount)
	DataAPI.SyncClient(player)
end

local function loadProfile(player: Player): PlayerProfile
	local profile = defaultProfile()
	if not playerStore then
		return profile
	end

	for attempt = 1, 3 do
		local ok, saved = pcall(function()
			return (playerStore :: DataStore):GetAsync("Player_" .. player.UserId)
		end)
		if ok then
			if type(saved) == "table" then
				for k, v in pairs(saved) do
					(profile :: any)[k] = v
				end
			end
			return profile
		end
		task.wait(attempt * 0.6)
	end

	warn("[DataManager] Falling back to default profile for " .. player.Name)
	return profile
end

local function saveProfile(player: Player)
	local profile = Profiles[player]
	if not profile or not playerStore then
		return
	end
	local payload = table.clone(profile)
	payload.Passes = nil :: any -- GamePasses are re-verified with MarketplaceService

	for attempt = 1, 3 do
		local ok = pcall(function()
			(playerStore :: DataStore):SetAsync("Player_" .. player.UserId, payload)
		end)
		if ok then
			return
		end
		task.wait(attempt * 0.5)
	end
end

-- Expose shared server bridge via _G.IroncrownData for modular services
_G.IroncrownData = DataAPI

Players.PlayerAdded:Connect(function(player: Player)
	local leaderstats = Instance.new("Folder")
	leaderstats.Name = "leaderstats"
	leaderstats.Parent = player

	local cashVal = Instance.new("IntValue")
	cashVal.Name = "Cash"
	cashVal.Parent = leaderstats

	local infVal = Instance.new("IntValue")
	infVal.Name = "Influence"
	infVal.Parent = leaderstats

	local pwrVal = Instance.new("IntValue")
	pwrVal.Name = "Power"
	pwrVal.Parent = leaderstats

	local profile = loadProfile(player)
	Profiles[player] = profile
	DataAPI.SyncClient(player)
end)

Players.PlayerRemoving:Connect(function(player: Player)
	saveProfile(player)
	Profiles[player] = nil
end)

ClaimDailyReward.OnServerEvent:Connect(function(player: Player)
	local profile = Profiles[player]
	if not profile then
		return
	end
	local now = os.time()
	if now - profile.LastDailyClaim < 20 * 3600 then
		ServerToast:FireClient(player, "Daily reward already claimed today.", "warn")
		return
	end
	if now - profile.LastDailyClaim > 48 * 3600 then
		profile.DailyStreak = 0
	end
	profile.DailyStreak = (profile.DailyStreak % #SharedConfig.DailyRewards) + 1
	profile.LastDailyClaim = now
	local reward = SharedConfig.DailyRewards[profile.DailyStreak]
	profile.Cash += reward
	DataAPI.SyncClient(player)
	ServerToast:FireClient(player, string.format("Day %d Streak Claimed: +$%d", profile.DailyStreak, reward), "success")
end)

-- Auto-save every 60 seconds
task.spawn(function()
	while true do
		task.wait(60)
		for _, player in ipairs(Players:GetPlayers()) do
			task.spawn(saveProfile, player)
		end
	end
end)

game:BindToClose(function()
	for _, player in ipairs(Players:GetPlayers()) do
		saveProfile(player)
	end
end)
`
  },
  {
    id: 'convoy_service',
    name: 'ConvoyService',
    robloxClass: 'Script',
    servicePath: 'ServerScriptService/Systems/ConvoyService',
    category: 'ServerScriptService',
    summary: 'Spawns multi-vehicle 3D convoys (1 to 6 units), runs highway pathfinding, simulates rival faction ambushes, and calculates payouts.',
    source: `--!strict
-- ServerScriptService/Systems/ConvoyService.server.luau
local Players = game:GetService("Players")
local Workspace = game:GetService("Workspace")
local RunService = game:GetService("RunService")
local Debris = game:GetService("Debris")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Modules = ReplicatedStorage:WaitForChild("Modules")
local SharedConfig = require(Modules:WaitForChild("SharedConfig"))
local Remotes = ReplicatedStorage:WaitForChild("Remotes")

local DispatchConvoy = Remotes:WaitForChild("DispatchConvoy") :: RemoteEvent
local UpgradeConvoySize = Remotes:WaitForChild("UpgradeConvoySize") :: RemoteEvent
local UpgradeConvoyStat = Remotes:WaitForChild("UpgradeConvoyStat") :: RemoteEvent
local RaidRivalConvoy = Remotes:WaitForChild("RaidRivalConvoy") :: RemoteEvent
local ServerToast = Remotes:WaitForChild("ServerToast") :: RemoteEvent

type ActiveConvoy = {
	Id: string,
	Owner: Player?,
	Faction: string,
	Size: number,
	HP: number,
	MaxHP: number,
	DPS: number,
	Speed: number,
	PayoutMultiplier: number,
	IsPremium: boolean,
	WaypointIndex: number,
	Progress: number,
	Model: Model,
	Vehicles: { Model },
	HealthLabel: TextLabel?,
}

local ActiveConvoys: { ActiveConvoy } = {}
local Cooldowns: { [Player]: number } = {}
local ConvoyAPI = {}

local function createLaserTracer(fromPos: Vector3, toPos: Vector3, color: Color3)
	local dist = (toPos - fromPos).Magnitude
	local beam = Instance.new("Part")
	beam.Size = Vector3.new(0.45, 0.45, dist)
	beam.CFrame = CFrame.lookAt((fromPos + toPos) / 2, toPos)
	beam.Color = color
	beam.Material = Enum.Material.Neon
	beam.Anchored = true
	beam.CanCollide = false
	beam.Parent = Workspace
	Debris:AddItem(beam, 0.14)
end

local function buildVehicleModel(unitIndex: number, factionColor: Color3, isPremium: boolean): Model
	local unitDef = SharedConfig.ConvoyUnits[unitIndex]
	local model = Instance.new("Model")
	model.Name = unitDef.Name

	local body = Instance.new("Part")
	body.Name = "Chassis"
	body.Size = unitDef.Size
	body.Color = if isPremium then Color3.fromRGB(250, 204, 21) else Color3.fromRGB(30, 41, 59)
	body.Material = Enum.Material.Metal
	body.Anchored = true
	body.CanCollide = false
	body.Parent = model
	model.PrimaryPart = body

	local trim = Instance.new("Part")
	trim.Name = "FactionStrip"
	trim.Size = Vector3.new(unitDef.Size.X + 0.3, 0.9, unitDef.Size.Z * 0.85)
	trim.Position = Vector3.new(0, 0.8, 0)
	trim.Color = factionColor
	trim.Material = Enum.Material.Neon
	trim.Anchored = true
	trim.CanCollide = false
	trim.Parent = model

	local weldOffset = CFrame.new(0, 0.8, 0)
	trim.CFrame = body.CFrame * weldOffset

	if unitIndex >= 3 then
		local turret = Instance.new("Part")
		turret.Name = "Turret"
		turret.Size = Vector3.new(3, 2.2, 4)
		turret.Color = Color3.fromRGB(15, 23, 42)
		turret.Material = Enum.Material.DiamondPlate
		turret.Anchored = true
		turret.CanCollide = false
		turret.Parent = model
	end

	return model
end

function ConvoyAPI.SpawnConvoy(owner: Player?, factionId: string, convoySize: number, hullLv: number, fpLv: number, shieldLv: number, isPremium: boolean)
	local faction = SharedConfig.Factions[factionId] or SharedConfig.Factions.vanguard
	local DataAPI = _G.IroncrownData
	local hasVip = owner and DataAPI and DataAPI.GetProfile(owner) and DataAPI.GetProfile(owner).Passes.VIPCrown
	local hasRailgun = owner and DataAPI and DataAPI.GetProfile(owner) and DataAPI.GetProfile(owner).Passes.RailgunArsenal

	local totalHP = 0
	local totalDPS = 0
	for i = 1, math.clamp(convoySize, 1, 6) do
		local u = SharedConfig.ConvoyUnits[i]
		totalHP += u.BaseHP * (1 + (hullLv - 1) * 0.14)
		totalDPS += u.BaseDPS * (1 + (fpLv - 1) * 0.16)
	end

	totalHP *= faction.ShieldMultiplier * (1 + (shieldLv - 1) * 0.10) * (if isPremium then 1.5 else 1.0)
	totalDPS *= (if hasRailgun then 1.35 else 1.0)

	local convoyModel = Instance.new("Model")
	convoyModel.Name = string.format("Convoy_%s_%d", factionId, os.clock() * 100)
	convoyModel.Parent = Workspace

	local vehicles: { Model } = {}
	for i = 1, convoySize do
		local veh = buildVehicleModel(i, faction.Color, isPremium)
		veh.Parent = convoyModel
		table.insert(vehicles, veh)
	end

	local leadChassis = vehicles[1].PrimaryPart :: Part
	local bb = Instance.new("BillboardGui")
	bb.Size = UDim2.fromOffset(200, 50)
	bb.StudsOffset = Vector3.new(0, 12, 0)
	bb.AlwaysOnTop = true
	bb.Parent = leadChassis

	local hpLabel = Instance.new("TextLabel")
	hpLabel.Size = UDim2.fromScale(1, 1)
	hpLabel.BackgroundColor3 = Color3.fromRGB(9, 13, 22)
	hpLabel.BackgroundTransparency = 0.2
	hpLabel.TextColor3 = faction.Color
	hpLabel.Font = Enum.Font.GothamBold
	hpLabel.TextScaled = true
	hpLabel.Text = string.format("%s Convoy (%d Units)", if owner then owner.Name else faction.Name, convoySize)
	hpLabel.Parent = bb

	local rushMult = if _G.IroncrownServerRushUntil and os.time() < _G.IroncrownServerRushUntil then 2 else 1
	local payoutMult = faction.PayoutMultiplier * (if hasVip then 2 else 1) * (if isPremium then 2 else 1) * rushMult

	table.insert(ActiveConvoys, {
		Id = convoyModel.Name,
		Owner = owner,
		Faction = factionId,
		Size = convoySize,
		HP = math.floor(totalHP),
		MaxHP = math.floor(totalHP),
		DPS = math.floor(totalDPS),
		Speed = 48 * faction.SpeedMultiplier,
		PayoutMultiplier = payoutMult,
		IsPremium = isPremium,
		WaypointIndex = 1,
		Progress = 0,
		Model = convoyModel,
		Vehicles = vehicles,
		HealthLabel = hpLabel,
	})
end

function ConvoyAPI.SpawnPremiumConvoy(player: Player)
	local DataAPI = _G.IroncrownData
	local profile = DataAPI and DataAPI.GetProfile(player)
	if not profile then return end
	ConvoyAPI.SpawnConvoy(player, profile.Faction, 6, math.max(profile.HullLevel, 5), math.max(profile.FirepowerLevel, 5), math.max(profile.ShieldLevel, 5), true)
	ServerToast:FireClient(player, "Golden 6-Unit Max-Strength Convoy dispatched!", "success")
end

function ConvoyAPI.GrantOverdriveUpgrade(player: Player)
	local DataAPI = _G.IroncrownData
	local profile = DataAPI and DataAPI.GetProfile(player)
	if not profile then return end
	profile.HullLevel += 2
	profile.FirepowerLevel += 2
	profile.ShieldLevel += 2
	DataAPI.SyncClient(player)
	ServerToast:FireClient(player, "Overdrive Applied: +2 Hull, +2 Firepower, +2 Shielding!", "success")
end

_G.IroncrownConvoy = ConvoyAPI

DispatchConvoy.OnServerEvent:Connect(function(player: Player)
	local DataAPI = _G.IroncrownData
	local profile = DataAPI and DataAPI.GetProfile(player)
	if not profile then return end

	local now = os.clock()
	if Cooldowns[player] and now - Cooldowns[player] < SharedConfig.CONVOY_COOLDOWN_SECONDS then
		ServerToast:FireClient(player, "Convoy bay reloading. Please wait a few seconds.", "warn")
		return
	end
	Cooldowns[player] = now

	ConvoyAPI.SpawnConvoy(player, profile.Faction, profile.ConvoySize, profile.HullLevel, profile.FirepowerLevel, profile.ShieldLevel, false)
	ServerToast:FireClient(player, string.format("Dispatched %d-unit %s convoy!", profile.ConvoySize, profile.Faction), "success")
end)

UpgradeConvoySize.OnServerEvent:Connect(function(player: Player)
	local DataAPI = _G.IroncrownData
	local profile = DataAPI and DataAPI.GetProfile(player)
	if not profile then return end

	if profile.ConvoySize >= 6 then
		ServerToast:FireClient(player, "Fleet is already at maximum 6-unit capacity!", "warn")
		return
	end

	local nextSize = profile.ConvoySize + 1
	local nextUnit = SharedConfig.ConvoyUnits[nextSize]
	local hasHeavyPass = profile.Passes.HeavyEscort == true
	local cost = if nextSize >= 5 and hasHeavyPass then 0 else nextUnit.UnlockCost

	if not DataAPI.SpendCash(player, cost) then
		ServerToast:FireClient(player, string.format("Need $%d to unlock %s.", cost, nextUnit.Name), "warn")
		return
	end

	profile.ConvoySize = nextSize
	DataAPI.SyncClient(player)
	ServerToast:FireClient(player, string.format("Convoy expanded: %s joined your formation!", nextUnit.Name), "success")
end)

UpgradeConvoyStat.OnServerEvent:Connect(function(player: Player, statName: string)
	local DataAPI = _G.IroncrownData
	local profile = DataAPI and DataAPI.GetProfile(player)
	if not profile then return end

	local valid = statName == "HullLevel" or statName == "FirepowerLevel" or statName == "ShieldLevel"
	if not valid then return end

	local currentLv = (profile :: any)[statName] :: number
	local cost = SharedConfig.GetStrengthUpgradeCost(currentLv)
	if not DataAPI.SpendCash(player, cost) then
		ServerToast:FireClient(player, string.format("Need $%d to upgrade %s.", cost, statName), "warn")
		return
	end

	(profile :: any)[statName] = currentLv + 1
	DataAPI.SyncClient(player)
	ServerToast:FireClient(player, string.format("%s upgraded to Level %d!", statName, currentLv + 1), "success")
end)

RaidRivalConvoy.OnServerEvent:Connect(function(player: Player)
	local DataAPI = _G.IroncrownData
	local profile = DataAPI and DataAPI.GetProfile(player)
	if not profile then return end

	local target: ActiveConvoy? = nil
	for _, c in ipairs(ActiveConvoys) do
		if c.Faction ~= profile.Faction and c.HP > 0 then
			target = c
			break
		end
	end

	if not target then
		-- Spawn an immediate rival freight convoy to raid
		local rivalId = if profile.Faction == "vanguard" then "syndicate" else "vanguard"
		ConvoyAPI.SpawnConvoy(nil, rivalId, math.clamp(profile.ConvoySize, 2, 5), profile.HullLevel, profile.FirepowerLevel, 1, false)
		ServerToast:FireClient(player, "Rival supply convoy spotted on the highway! Raid again to strike it.", "info")
		return
	end

	local power = SharedConfig.GetConvoyPower(profile.ConvoySize, profile.HullLevel, profile.FirepowerLevel, profile.ShieldLevel)
	local dmg = math.floor(180 + power * 0.08)
	target.HP -= dmg

	if player.Character and player.Character:FindFirstChild("HumanoidRootPart") and target.Vehicles[1].PrimaryPart then
		createLaserTracer(
			(player.Character.HumanoidRootPart :: Part).Position,
			(target.Vehicles[1].PrimaryPart :: Part).Position,
			SharedConfig.Factions[profile.Faction].Color
		)
	end

	if target.HP <= 0 then
		local bounty = math.floor(1800 * target.Size * (if profile.Faction == "aether" then 1.25 else 1.0))
		DataAPI.AddCash(player, bounty)
		DataAPI.AddInfluence(player, 35)
		ServerToast:FireClient(player, string.format("Rival convoy destroyed! Looted +$%d & +35 Influence", bounty), "success")
	else
		ServerToast:FireClient(player, string.format("Hit rival convoy for %d damage (%d HP left)", dmg, target.HP), "info")
	end
end)

-- Main Convoy Movement & Skirmish Simulation Loop
RunService.Heartbeat:Connect(function(dt: number)
	local wps = SharedConfig.ConvoyWaypoints
	local DataAPI = _G.IroncrownData

	for i = #ActiveConvoys, 1, -1 do
		local c = ActiveConvoys[i]
		if c.HP <= 0 then
			c.Model:Destroy()
			table.remove(ActiveConvoys, i)
			continue
		end

		local wpA = wps[c.WaypointIndex]
		local nextIdx = (c.WaypointIndex % #wps) + 1
		local wpB = wps[nextIdx]
		local segLen = (wpB - wpA).Magnitude
		c.Progress += (c.Speed * dt) / math.max(segLen, 1)

		if c.Progress >= 1 then
			c.Progress -= 1
			c.WaypointIndex = nextIdx

			-- Checkpoint payout when owned by a player
			if c.Owner and c.Owner.Parent == Players and DataAPI then
				local stepCash = math.floor((320 * c.Size + c.DPS * 2) * c.PayoutMultiplier)
				DataAPI.AddCash(c.Owner, stepCash)
				DataAPI.AddInfluence(c.Owner, 8 * c.Size)
			end

			-- Completed full city loop
			if c.WaypointIndex == 1 then
				if c.Owner and c.Owner.Parent == Players and DataAPI then
					local finishBonus = math.floor(2500 * c.Size * c.PayoutMultiplier)
					DataAPI.AddCash(c.Owner, finishBonus)
					DataAPI.AddInfluence(c.Owner, 50)
					ServerToast:FireClient(c.Owner, string.format("Convoy Circuit Complete! +$%d", finishBonus), "success")
				end
				c.Model:Destroy()
				table.remove(ActiveConvoys, i)
				continue
			end
		end

		local leadPos = wpA:Lerp(wpB, c.Progress)
		local lookTarget = wpB

		for vIdx, veh in ipairs(c.Vehicles) do
			local chassis = veh.PrimaryPart :: Part?
			if chassis then
				local trailOffset = (wpA - wpB).Unit * ((vIdx - 1) * 24)
				local pos = leadPos + trailOffset + Vector3.new(0, chassis.Size.Y / 2, 0)
				local cf = CFrame.lookAt(pos, Vector3.new(lookTarget.X, pos.Y, lookTarget.Z) + trailOffset)
				chassis.CFrame = cf

				local strip = veh:FindFirstChild("FactionStrip") :: Part?
				if strip then
					strip.CFrame = cf * CFrame.new(0, 0.8, 0)
				end
				local turret = veh:FindFirstChild("Turret") :: Part?
				if turret then
					turret.CFrame = cf * CFrame.new(0, chassis.Size.Y / 2 + 1.1, 0)
				end
			end
		end

		if c.HealthLabel then
			c.HealthLabel.Text = string.format("%s · %d/%d HP", string.upper(c.Faction), math.max(0, c.HP), c.MaxHP)
		end

		-- Clash with nearby rival convoys
		for j, other in ipairs(ActiveConvoys) do
			if i ~= j and other.Faction ~= c.Faction and other.HP > 0 then
				local p1 = c.Vehicles[1].PrimaryPart
				local p2 = other.Vehicles[1].PrimaryPart
				if p1 and p2 and (p1.Position - p2.Position).Magnitude < 75 then
					other.HP -= math.floor(c.DPS * dt)
					if math.random() < 0.18 then
						createLaserTracer(p1.Position + Vector3.new(0, 5, 0), p2.Position + Vector3.new(0, 4, 0), SharedConfig.Factions[c.Faction].Color)
					end
				end
			end
		end
	end
end)
`
  },
  {
    id: 'property_service',
    name: 'PropertyService',
    robloxClass: 'Script',
    servicePath: 'ServerScriptService/Systems/PropertyService',
    category: 'ServerScriptService',
    summary: 'Handles purchasing and upgrading the 12 city properties, spawns physical multi-tier towers & defense turrets, and processes vault income.',
    source: `--!strict
-- ServerScriptService/Systems/PropertyService.server.luau
local Players = game:GetService("Players")
local Workspace = game:GetService("Workspace")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Modules = ReplicatedStorage:WaitForChild("Modules")
local SharedConfig = require(Modules:WaitForChild("SharedConfig"))
local Remotes = ReplicatedStorage:WaitForChild("Remotes")

local BuyOrUpgradeProperty = Remotes:WaitForChild("BuyOrUpgradeProperty") :: RemoteEvent
local CollectPropertyVault = Remotes:WaitForChild("CollectPropertyVault") :: RemoteEvent
local ServerToast = Remotes:WaitForChild("ServerToast") :: RemoteEvent

local PropertyLookup: { [string]: any } = {}
for _, p in ipairs(SharedConfig.Properties) do
	PropertyLookup[p.Id] = p
end

local function updatePropertyVisuals(propModel: Model, ownerName: string, factionId: string, level: number)
	local pad = propModel.PrimaryPart :: Part
	local trim = propModel:FindFirstChild("PlotNeonTrim") :: Part?
	local faction = SharedConfig.Factions[factionId]
	local color = if faction then faction.Color else Color3.fromRGB(100, 116, 139)

	if trim then
		trim.Color = color
	end

	local oldStructure = propModel:FindFirstChild("OwnedStructure")
	if oldStructure then
		oldStructure:Destroy()
	end

	if level > 0 then
		local structure = Instance.new("Model")
		structure.Name = "OwnedStructure"
		structure.Parent = propModel

		local height = 14 + level * 14
		local tower = Instance.new("Part")
		tower.Name = "BuildingBody"
		tower.Size = Vector3.new(pad.Size.X * 0.65, height, pad.Size.Z * 0.65)
		tower.Position = pad.Position + Vector3.new(0, height / 2 + 1, 0)
		tower.Color = Color3.fromRGB(30, 41, 59)
		tower.Material = Enum.Material.Metal
		tower.Anchored = true
		tower.Parent = structure

		local crown = Instance.new("Part")
		crown.Name = "FactionCrown"
		crown.Size = Vector3.new(tower.Size.X + 1.5, 2.5, tower.Size.Z + 1.5)
		crown.Position = pad.Position + Vector3.new(0, height + 1, 0)
		crown.Color = color
		crown.Material = Enum.Material.Neon
		crown.Anchored = true
		crown.Parent = structure

		if level >= 3 then
			local turret = Instance.new("Part")
			turret.Name = "DefenseTurret"
			turret.Size = Vector3.new(6, 5, 10)
			turret.Position = pad.Position + Vector3.new(0, height + 5, 0)
			turret.Color = Color3.fromRGB(15, 23, 42)
			turret.Material = Enum.Material.DiamondPlate
			turret.Anchored = true
			turret.Parent = structure
		end
	end

	local bb = pad:FindFirstChild("StatusGui")
	if bb then
		local sub = bb:FindFirstChild("Frame") and (bb.Frame :: Frame):FindFirstChild("Subtitle") :: TextLabel?
		if sub then
			sub.TextColor3 = color
			sub.Text = if level > 0
				then string.format("%s · LV %d", ownerName, level)
				else string.format("FOR SALE · $%d", PropertyLookup[propModel.Name].BaseCost)
		end
	end
end

local function handleBuyOrUpgrade(player: Player, propertyId: string)
	local DataAPI = _G.IroncrownData
	local profile = DataAPI and DataAPI.GetProfile(player)
	local propDef = PropertyLookup[propertyId]
	if not profile or not propDef then
		return
	end

	local currentLv = profile.OwnedProperties[propertyId] or 0
	if currentLv >= propDef.MaxLevel then
		ServerToast:FireClient(player, propDef.Name .. " is already Max Level!", "warn")
		return
	end

	local hasMagnate = profile.Passes.RealEstateMagnate == true
	local cost = if currentLv == 0
		then (if hasMagnate then math.floor(propDef.BaseCost * 0.8) else propDef.BaseCost)
		else SharedConfig.GetPropertyUpgradeCost(propDef.BaseCost, currentLv, hasMagnate)

	if not DataAPI.SpendCash(player, cost) then
		ServerToast:FireClient(player, string.format("Need $%d for %s.", cost, propDef.Name), "warn")
		return
	end

	local newLv = currentLv + 1
	profile.OwnedProperties[propertyId] = newLv
	DataAPI.AddInfluence(player, 25 * newLv)
	DataAPI.SyncClient(player)

	local cityMap = Workspace:FindFirstChild("CityMap")
	local propsFolder = cityMap and cityMap:FindFirstChild("Properties")
	local propModel = propsFolder and propsFolder:FindFirstChild(propertyId) :: Model?
	if propModel then
		propModel:SetAttribute("OwnerUserId", player.UserId)
		propModel:SetAttribute("OwnerFaction", profile.Faction)
		propModel:SetAttribute("Level", newLv)
		updatePropertyVisuals(propModel, player.Name, profile.Faction, newLv)
	end

	ServerToast:FireClient(player, string.format("%s upgraded to Level %d!", propDef.Name, newLv), "success")
end

-- Hook up world ProximityPrompts
task.defer(function()
	local cityMap = Workspace:WaitForChild("CityMap")
	local propsFolder = cityMap:WaitForChild("Properties")
	for _, propModel in ipairs(propsFolder:GetChildren()) do
		local pad = propModel:FindFirstChild("PlotPad")
		local prompt = pad and pad:FindFirstChild("ManagePrompt") :: ProximityPrompt?
		if prompt then
			prompt.Triggered:Connect(function(player: Player)
				handleBuyOrUpgrade(player, propModel.Name)
			end)
		end
	end
end)

BuyOrUpgradeProperty.OnServerEvent:Connect(handleBuyOrUpgrade)

CollectPropertyVault.OnServerEvent:Connect(function(player: Player, propertyId: string?)
	local DataAPI = _G.IroncrownData
	local profile = DataAPI and DataAPI.GetProfile(player)
	if not profile then return end

	local collected = 0
	if propertyId and profile.PropertyVaults[propertyId] then
		collected = profile.PropertyVaults[propertyId]
		profile.PropertyVaults[propertyId] = 0
	else
		for id, amt in pairs(profile.PropertyVaults) do
			collected += amt
			profile.PropertyVaults[id] = 0
		end
	end

	if collected > 0 then
		DataAPI.AddCash(player, collected)
		ServerToast:FireClient(player, string.format("Collected $%d from Property Vaults!", collected), "success")
	else
		DataAPI.SyncClient(player)
	end
end)

-- Passive Property Income Tick Loop
task.spawn(function()
	while true do
		task.wait(SharedConfig.PASSIVE_TICK_SECONDS)
		local DataAPI = _G.IroncrownData
		if not DataAPI then continue end

		for _, player in ipairs(Players:GetPlayers()) do
			local profile = DataAPI.GetProfile(player)
			if not profile then continue end

			local vipMult = if profile.Passes.VIPCrown then 2 else 1
			local hasAuto = profile.Passes.AutoCollector == true
			local tickTotal = 0

			for propId, lv in pairs(profile.OwnedProperties) do
				local def = PropertyLookup[propId]
				if def and lv > 0 then
					local earned = math.floor(def.IncomePerTick * (1 + (lv - 1) * 0.65) * vipMult)
					if hasAuto then
						tickTotal += earned
					else
						profile.PropertyVaults[propId] = (profile.PropertyVaults[propId] or 0) + earned
					end
				end
			end

			if hasAuto and tickTotal > 0 then
				profile.Cash += tickTotal
			end
			DataAPI.SyncClient(player)
		end
	end
end)
`
  },
  {
    id: 'faction_service',
    name: 'FactionService',
    robloxClass: 'Script',
    servicePath: 'ServerScriptService/Systems/FactionService',
    category: 'ServerScriptService',
    summary: 'Manages 3 rival factions, district control weights, periodic rival convoy spawns, server-wide 2x rush events, and mercenary strikes.',
    source: `--!strict
-- ServerScriptService/Systems/FactionService.server.luau
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Modules = ReplicatedStorage:WaitForChild("Modules")
local SharedConfig = require(Modules:WaitForChild("SharedConfig"))
local Remotes = ReplicatedStorage:WaitForChild("Remotes")

local SwitchFaction = Remotes:WaitForChild("SwitchFaction") :: RemoteEvent
local FactionStateSync = Remotes:WaitForChild("FactionStateSync") :: RemoteEvent
local ServerToast = Remotes:WaitForChild("ServerToast") :: RemoteEvent

local FactionScores = {
	vanguard = 340,
	syndicate = 330,
	aether = 330,
}

local FactionAPI = {}

function FactionAPI.TriggerServerRush(buyer: Player, durationSeconds: number)
	_G.IroncrownServerRushUntil = os.time() + durationSeconds
	for _, p in ipairs(Players:GetPlayers()) do
		ServerToast:FireClient(p, string.format("%s activated 2X SERVER CONVOY RUSH for 15 minutes!", buyer.Name), "gold")
	end
end

function FactionAPI.DeployMercenaryStrike(player: Player)
	local DataAPI = _G.IroncrownData
	local profile = DataAPI and DataAPI.GetProfile(player)
	if not profile then return end
	FactionScores[profile.Faction] = (FactionScores[profile.Faction] or 0) + 250
	DataAPI.AddInfluence(player, 250)
	DataAPI.AddCash(player, 35000)
	FactionStateSync:FireAllClients(FactionScores, _G.IroncrownServerRushUntil or 0)
	ServerToast:FireClient(player, "Mercenary Strike deployed! +250 Faction Dominance & +$35,000", "gold")
end

_G.IroncrownFaction = FactionAPI

SwitchFaction.OnServerEvent:Connect(function(player: Player, factionId: string)
	if not SharedConfig.Factions[factionId] then
		return
	end
	local DataAPI = _G.IroncrownData
	local profile = DataAPI and DataAPI.GetProfile(player)
	if not profile then return end

	profile.Faction = factionId
	DataAPI.SyncClient(player)
	ServerToast:FireClient(player, "Allegiance pledged to " .. SharedConfig.Factions[factionId].Name, "info")
end)

-- Periodic AI Rival Convoy Spawner so city highways always stay dynamic
task.spawn(function()
	local order = { "vanguard", "syndicate", "aether" }
	local idx = 1
	while true do
		task.wait(22)
		local ConvoyAPI = _G.IroncrownConvoy
		if ConvoyAPI then
			local fId = order[idx]
			idx = (idx % #order) + 1
			ConvoyAPI.SpawnConvoy(nil, fId, math.random(2, 4), 2, 2, 2, false)
		end
		FactionStateSync:FireAllClients(FactionScores, _G.IroncrownServerRushUntil or 0)
	end
end)
`
  },
  {
    id: 'monetization_service',
    name: 'MonetizationService',
    robloxClass: 'Script',
    servicePath: 'ServerScriptService/Monetization/MonetizationService',
    category: 'ServerScriptService',
    summary: 'MarketplaceService GamePass verification, live purchase hooks, and idempotent ProcessReceipt handler for all 6 Developer Products.',
    source: `--!strict
-- ServerScriptService/Monetization/MonetizationService.server.luau
local Players = game:GetService("Players")
local MarketplaceService = game:GetService("MarketplaceService")
local DataStoreService = game:GetService("DataStoreService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Modules = ReplicatedStorage:WaitForChild("Modules")
local SharedConfig = require(Modules:WaitForChild("SharedConfig"))
local Remotes = ReplicatedStorage:WaitForChild("Remotes")
local ServerToast = Remotes:WaitForChild("ServerToast") :: RemoteEvent

local purchaseHistoryStore = nil :: DataStore?
pcall(function()
	purchaseHistoryStore = DataStoreService:GetDataStore("Ironcrown_PurchaseReceipts_v1")
end)

local function syncPlayerPasses(player: Player)
	local DataAPI = _G.IroncrownData
	if not DataAPI then return end
	local profile = DataAPI.GetProfile(player)
	if not profile then return end

	for passKey, passInfo in pairs(SharedConfig.GamePasses) do
		local ok, owns = pcall(function()
			return MarketplaceService:UserOwnsGamePassAsync(player.UserId, passInfo.Id)
		end)
		if ok and owns then
			profile.Passes[passKey] = true
		end
	end
	DataAPI.SyncClient(player)
end

Players.PlayerAdded:Connect(function(player: Player)
	task.delay(1.5, function()
		if player.Parent == Players then
			syncPlayerPasses(player)
		end
	end)
end)

MarketplaceService.PromptGamePassPurchaseFinished:Connect(function(player: Player, passId: number, wasPurchased: boolean)
	if not wasPurchased then return end
	local DataAPI = _G.IroncrownData
	local profile = DataAPI and DataAPI.GetProfile(player)
	if not profile then return end

	for passKey, passInfo in pairs(SharedConfig.GamePasses) do
		if passInfo.Id == passId then
			profile.Passes[passKey] = true
			DataAPI.SyncClient(player)
			ServerToast:FireClient(player, passInfo.Name .. " unlocked permanently!", "gold")
			break
		end
	end
end)

-- Product Grant Handlers keyed by Developer Product Id
local ProductHandlers: { [number]: (Player) -> () } = {
	[SharedConfig.DeveloperProducts.InstantMaxConvoy.Id] = function(player: Player)
		if _G.IroncrownConvoy then
			_G.IroncrownConvoy.SpawnPremiumConvoy(player)
		end
	end,
	[SharedConfig.DeveloperProducts.ServerConvoyRush.Id] = function(player: Player)
		if _G.IroncrownFaction then
			_G.IroncrownFaction.TriggerServerRush(player, 900)
		end
	end,
	[SharedConfig.DeveloperProducts.Warchest250k.Id] = function(player: Player)
		if _G.IroncrownData then
			_G.IroncrownData.AddCash(player, 250000)
			ServerToast:FireClient(player, "Armored Warchest Credited: +$250,000!", "gold")
		end
	end,
	[SharedConfig.DeveloperProducts.Treasury1500k.Id] = function(player: Player)
		if _G.IroncrownData then
			_G.IroncrownData.AddCash(player, 1500000)
			ServerToast:FireClient(player, "Metropolis Treasury Credited: +$1,500,000!", "gold")
		end
	end,
	[SharedConfig.DeveloperProducts.MercenaryStrike.Id] = function(player: Player)
		if _G.IroncrownFaction then
			_G.IroncrownFaction.DeployMercenaryStrike(player)
		end
	end,
	[SharedConfig.DeveloperProducts.UpgradeOverdrive.Id] = function(player: Player)
		if _G.IroncrownConvoy then
			_G.IroncrownConvoy.GrantOverdriveUpgrade(player)
		end
	end,
}

MarketplaceService.ProcessReceipt = function(receiptInfo)
	local player = Players:GetPlayerByUserId(receiptInfo.PlayerId)
	if not player then
		return Enum.ProductPurchaseDecision.NotProcessedYet
	end

	local receiptKey = receiptInfo.PlayerId .. "_" .. receiptInfo.PurchaseId
	if purchaseHistoryStore then
		local okCheck, alreadyGranted = pcall(function()
			return (purchaseHistoryStore :: DataStore):GetAsync(receiptKey)
		end)
		if okCheck and alreadyGranted == true then
			return Enum.ProductPurchaseDecision.PurchaseGranted
		end
	end

	local handler = ProductHandlers[receiptInfo.ProductId]
	if not handler then
		warn("[MonetizationService] Unknown ProductId:", receiptInfo.ProductId)
		return Enum.ProductPurchaseDecision.NotProcessedYet
	end

	local okGrant, errGrant = pcall(handler, player)
	if not okGrant then
		warn("[MonetizationService] Failed to grant product:", errGrant)
		return Enum.ProductPurchaseDecision.NotProcessedYet
	end

	if purchaseHistoryStore then
		pcall(function()
			(purchaseHistoryStore :: DataStore):SetAsync(receiptKey, true)
		end)
	end

	return Enum.ProductPurchaseDecision.PurchaseGranted
end
`
  },
  {
    id: 'client_hud',
    name: 'IroncrownClient',
    robloxClass: 'LocalScript',
    servicePath: 'StarterPlayer/StarterPlayerScripts/IroncrownClient',
    category: 'StarterPlayerScripts',
    summary: 'Builds the complete dark tactical HUD, Convoy Fleet Garage, 12-Property Portfolio with GPS beams, Faction War panel, and Robux Storefront.',
    source: `--!strict
-- StarterPlayer/StarterPlayerScripts/IroncrownClient.client.luau
local Players = game:GetService("Players")
local MarketplaceService = game:GetService("MarketplaceService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local LocalPlayer = Players.LocalPlayer
local PlayerGui = LocalPlayer:WaitForChild("PlayerGui")
local Modules = ReplicatedStorage:WaitForChild("Modules")
local SharedConfig = require(Modules:WaitForChild("SharedConfig"))
local Remotes = ReplicatedStorage:WaitForChild("Remotes")

local StateSync = Remotes:WaitForChild("StateSync") :: RemoteEvent
local DispatchConvoy = Remotes:WaitForChild("DispatchConvoy") :: RemoteEvent
local UpgradeConvoySize = Remotes:WaitForChild("UpgradeConvoySize") :: RemoteEvent
local UpgradeConvoyStat = Remotes:WaitForChild("UpgradeConvoyStat") :: RemoteEvent
local BuyOrUpgradeProperty = Remotes:WaitForChild("BuyOrUpgradeProperty") :: RemoteEvent
local CollectPropertyVault = Remotes:WaitForChild("CollectPropertyVault") :: RemoteEvent
local SwitchFaction = Remotes:WaitForChild("SwitchFaction") :: RemoteEvent
local RaidRivalConvoy = Remotes:WaitForChild("RaidRivalConvoy") :: RemoteEvent
local ClaimDailyReward = Remotes:WaitForChild("ClaimDailyReward") :: RemoteEvent
local ServerToast = Remotes:WaitForChild("ServerToast") :: RemoteEvent

local CurrentProfile: any = nil
local ActiveTab: string = "convoy"

-- Build Root ScreenGui
local screenGui = Instance.new("ScreenGui")
screenGui.Name = "IroncrownHUD"
screenGui.ResetOnSpawn = false
screenGui.IgnoreGuiInset = true
screenGui.Parent = PlayerGui

local function round(inst: GuiObject, px: number)
	local c = Instance.new("UICorner")
	c.CornerRadius = UDim.new(0, px)
	c.Parent = inst
end

local function stroke(inst: GuiObject, color: Color3, thickness: number)
	local s = Instance.new("UIStroke")
	s.Color = color
	s.Thickness = thickness
	s.Parent = inst
end

-- Top Stats Bar
local topBar = Instance.new("Frame")
topBar.Size = UDim2.new(0, 680, 0, 52)
topBar.Position = UDim2.new(0.5, -340, 0, 14)
topBar.BackgroundColor3 = Color3.fromRGB(11, 16, 28)
topBar.BackgroundTransparency = 0.08
topBar.Parent = screenGui
round(topBar, 8)
stroke(topBar, Color3.fromRGB(51, 65, 85), 1)

local statsLabel = Instance.new("TextLabel")
statsLabel.Size = UDim2.new(1, -140, 1, 0)
statsLabel.Position = UDim2.fromOffset(16, 0)
statsLabel.BackgroundTransparency = 1
statsLabel.TextColor3 = Color3.fromRGB(248, 250, 252)
statsLabel.Font = Enum.Font.GothamBold
statsLabel.TextSize = 15
statsLabel.TextXAlignment = Enum.TextXAlignment.Left
statsLabel.Text = "CASH: $0   ·   POWER: 0   ·   FACTION: VANGUARD"
statsLabel.Parent = topBar

local collectBtn = Instance.new("TextButton")
collectBtn.Size = UDim2.new(0, 120, 0, 34)
collectBtn.Position = UDim2.new(1, -130, 0.5, -17)
collectBtn.BackgroundColor3 = Color3.fromRGB(245, 158, 11)
collectBtn.TextColor3 = Color3.fromRGB(15, 23, 42)
collectBtn.Font = Enum.Font.GothamBold
collectBtn.TextSize = 13
collectBtn.Text = "Collect Vaults"
collectBtn.Parent = topBar
round(collectBtn, 6)
collectBtn.MouseButton1Click:Connect(function()
	CollectPropertyVault:FireServer()
end)

-- Toast Notification Banner
local toastLabel = Instance.new("TextLabel")
toastLabel.Size = UDim2.new(0, 460, 0, 36)
toastLabel.Position = UDim2.new(0.5, -230, 0, 74)
toastLabel.BackgroundColor3 = Color3.fromRGB(15, 23, 42)
toastLabel.TextColor3 = Color3.fromRGB(250, 204, 21)
toastLabel.Font = Enum.Font.GothamBold
toastLabel.TextSize = 14
toastLabel.Visible = false
toastLabel.Parent = screenGui
round(toastLabel, 6)
stroke(toastLabel, Color3.fromRGB(245, 158, 11), 1)

ServerToast.OnClientEvent:Connect(function(msg: string)
	toastLabel.Text = msg
	toastLabel.Visible = true
	task.delay(4, function()
		if toastLabel.Text == msg then
			toastLabel.Visible = false
		end
	end)
end)

-- Left Tactical Command Drawer
local panel = Instance.new("Frame")
panel.Size = UDim2.new(0, 360, 0, 440)
panel.Position = UDim2.new(0, 18, 0.5, -200)
panel.BackgroundColor3 = Color3.fromRGB(11, 16, 28)
panel.BackgroundTransparency = 0.06
panel.Parent = screenGui
round(panel, 10)
stroke(panel, Color3.fromRGB(51, 65, 85), 1)

local tabBar = Instance.new("Frame")
tabBar.Size = UDim2.new(1, -16, 0, 36)
tabBar.Position = UDim2.fromOffset(8, 8)
tabBar.BackgroundTransparency = 1
tabBar.Parent = panel

local tabLayout = Instance.new("UIListLayout")
tabLayout.FillDirection = Enum.FillDirection.Horizontal
tabLayout.Padding = UDim.new(0, 6)
tabLayout.Parent = tabBar

local contentScroll = Instance.new("ScrollingFrame")
contentScroll.Size = UDim2.new(1, -16, 1, -58)
contentScroll.Position = UDim2.fromOffset(8, 50)
contentScroll.BackgroundTransparency = 1
contentScroll.ScrollBarThickness = 4
contentScroll.AutomaticCanvasSize = Enum.AutomaticSize.Y
contentScroll.CanvasSize = UDim2.new(0, 0, 0, 0)
contentScroll.Parent = panel

local listLayout = Instance.new("UIListLayout")
listLayout.Padding = UDim.new(0, 8)
listLayout.Parent = contentScroll

local function addActionRow(title: string, subtitle: string, buttonText: string, btnColor: Color3, onClick: () -> ())
	local row = Instance.new("Frame")
	row.Size = UDim2.new(1, -8, 0, 62)
	row.BackgroundColor3 = Color3.fromRGB(20, 29, 48)
	row.Parent = contentScroll
	round(row, 6)

	local t = Instance.new("TextLabel")
	t.Size = UDim2.new(1, -118, 0, 26)
	t.Position = UDim2.fromOffset(10, 6)
	t.BackgroundTransparency = 1
	t.TextColor3 = Color3.fromRGB(241, 245, 249)
	t.Font = Enum.Font.GothamBold
	t.TextSize = 14
	t.TextXAlignment = Enum.TextXAlignment.Left
	t.Text = title
	t.Parent = row

	local s = Instance.new("TextLabel")
	s.Size = UDim2.new(1, -118, 0, 22)
	s.Position = UDim2.fromOffset(10, 32)
	s.BackgroundTransparency = 1
	s.TextColor3 = Color3.fromRGB(148, 163, 184)
	s.Font = Enum.Font.Gotham
	s.TextSize = 12
	s.TextXAlignment = Enum.TextXAlignment.Left
	s.Text = subtitle
	s.Parent = row

	local btn = Instance.new("TextButton")
	btn.Size = UDim2.new(0, 98, 0, 38)
	btn.Position = UDim2.new(1, -106, 0.5, -19)
	btn.BackgroundColor3 = btnColor
	btn.TextColor3 = Color3.fromRGB(15, 23, 42)
	btn.Font = Enum.Font.GothamBold
	btn.TextSize = 12
	btn.Text = buttonText
	btn.Parent = row
	round(btn, 6)
	btn.MouseButton1Click:Connect(onClick)
end

local function renderPanel()
	for _, child in ipairs(contentScroll:GetChildren()) do
		if child:IsA("Frame") then
			child:Destroy()
		end
	end

	if not CurrentProfile then return end

	if ActiveTab == "convoy" then
		addActionRow("Dispatch Convoy Column", string.format("%d/%d Units Active", CurrentProfile.ConvoySize, 6), "Dispatch", Color3.fromRGB(245, 158, 11), function()
			DispatchConvoy:FireServer()
		end)
		addActionRow("Raid Rival Convoy", "Intercept enemy freight on highway", "Raid Now", Color3.fromRGB(239, 68, 68), function()
			RaidRivalConvoy:FireServer()
		end)
		local nextSize = math.min(6, CurrentProfile.ConvoySize + 1)
		local nextUnit = SharedConfig.ConvoyUnits[nextSize]
		addActionRow("Expand Convoy Size", string.format("Next: %s", nextUnit.Name), string.format("$%d", nextUnit.UnlockCost), Color3.fromRGB(6, 182, 212), function()
			UpgradeConvoySize:FireServer()
		end)
		addActionRow("Upgrade Hull Armor", "Level " .. CurrentProfile.HullLevel, string.format("$%d", SharedConfig.GetStrengthUpgradeCost(CurrentProfile.HullLevel)), Color3.fromRGB(16, 185, 129), function()
			UpgradeConvoyStat:FireServer("HullLevel")
		end)
		addActionRow("Upgrade Turret Firepower", "Level " .. CurrentProfile.FirepowerLevel, string.format("$%d", SharedConfig.GetStrengthUpgradeCost(CurrentProfile.FirepowerLevel)), Color3.fromRGB(16, 185, 129), function()
			UpgradeConvoyStat:FireServer("FirepowerLevel")
		end)
		addActionRow("Upgrade Reactive Shields", "Level " .. CurrentProfile.ShieldLevel, string.format("$%d", SharedConfig.GetStrengthUpgradeCost(CurrentProfile.ShieldLevel)), Color3.fromRGB(16, 185, 129), function()
			UpgradeConvoyStat:FireServer("ShieldLevel")
		end)
		addActionRow("Claim Daily Streak", string.format("Current Streak: Day %d", CurrentProfile.DailyStreak), "Claim", Color3.fromRGB(245, 158, 11), function()
			ClaimDailyReward:FireServer()
		end)
	elseif ActiveTab == "city" then
		for _, prop in ipairs(SharedConfig.Properties) do
			local lv = CurrentProfile.OwnedProperties[prop.Id] or 0
			local cost = if lv == 0 then prop.BaseCost else SharedConfig.GetPropertyUpgradeCost(prop.BaseCost, lv, CurrentProfile.Passes.RealEstateMagnate == true)
			addActionRow(
				prop.Name,
				string.format("%s · Lv %d/%d · +$%d/tick", prop.Type, lv, prop.MaxLevel, prop.IncomePerTick),
				if lv == 0 then ("Buy $" .. cost) elseif lv >= prop.MaxLevel then "MAX" else ("Up $" .. cost),
				if lv > 0 then Color3.fromRGB(6, 182, 212) else Color3.fromRGB(245, 158, 11),
				function()
					BuyOrUpgradeProperty:FireServer(prop.Id)
				end
			)
		end
	elseif ActiveTab == "factions" then
		for id, f in pairs(SharedConfig.Factions) do
			addActionRow(f.Name, f.BonusDescription, if CurrentProfile.Faction == id then "ACTIVE" else "Join", f.Color, function()
				SwitchFaction:FireServer(id)
			end)
		end
	elseif ActiveTab == "shop" then
		for _, gp in pairs(SharedConfig.GamePasses) do
			addActionRow(gp.Name, "GamePass · Permanent Perk", gp.PriceRobux .. " R$", Color3.fromRGB(245, 158, 11), function()
				MarketplaceService:PromptGamePassPurchase(LocalPlayer, gp.Id)
			end)
		end
		for _, dp in pairs(SharedConfig.DeveloperProducts) do
			addActionRow(dp.Name, "Developer Product · Instant", dp.PriceRobux .. " R$", Color3.fromRGB(16, 185, 129), function()
				MarketplaceService:PromptProductPurchase(LocalPlayer, dp.Id)
			end)
		end
	end
end

for _, tabDef in ipairs({
	{ id = "convoy", label = "Convoy" },
	{ id = "city", label = "Properties" },
	{ id = "factions", label = "Factions" },
	{ id = "shop", label = "Robux Shop" },
}) do
	local tBtn = Instance.new("TextButton")
	tBtn.Size = UDim2.new(0.25, -5, 1, 0)
	tBtn.BackgroundColor3 = Color3.fromRGB(26, 36, 56)
	tBtn.TextColor3 = Color3.fromRGB(248, 250, 252)
	tBtn.Font = Enum.Font.GothamBold
	tBtn.TextSize = 12
	tBtn.Text = tabDef.label
	tBtn.Parent = tabBar
	round(tBtn, 6)
	tBtn.MouseButton1Click:Connect(function()
		ActiveTab = tabDef.id
		renderPanel()
	end)
end

StateSync.OnClientEvent:Connect(function(profile)
	CurrentProfile = profile
	local power = SharedConfig.GetConvoyPower(profile.ConvoySize, profile.HullLevel, profile.FirepowerLevel, profile.ShieldLevel)
	local vaultSum = 0
	for _, v in pairs(profile.PropertyVaults or {}) do
		vaultSum += v
	end
	statsLabel.Text = string.format("CASH: $%d   ·   POWER: %d   ·   VAULTS: $%d", profile.Cash, power, vaultSum)
	renderPanel()
end)
`
  }
];
