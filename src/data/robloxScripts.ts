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
    summary:
      '2200x2200 metropolis configuration with real-life inspired Vehicles (Normal, Sport, Super, Military, Premium Convoy), 6 realistic Firearms, Roundabouts, Expressways, and 12 always-existing walk-in Properties.',
    source: `--!strict
-- ReplicatedStorage/Modules/SharedConfig.luau
local SharedConfig = {}

SharedConfig.CITY_HALF_SIZE = 1500 -- 3000x3000 coastal metropolis with Airport, Mega Mall & Oceanfront
SharedConfig.PASSIVE_TICK_SECONDS = 5
SharedConfig.CONVOY_COOLDOWN_SECONDS = 5
SharedConfig.PlayerBasePosition = Vector3.new(-135, 2, -675)

SharedConfig.PlayerBaseTiers = {
	[1] = { Name = "Forward Outpost & Garage", Cost = 0, Income = 120 },
	[2] = { Name = "Reinforced Armory Bunker", Cost = 4500, Income = 280 },
	[3] = { Name = "Twin-Turret Defense Grid", Cost = 11500, Income = 540 },
	[4] = { Name = "Executive Helipad & Vault", Cost = 24000, Income = 960 },
	[5] = { Name = "Sovereign Ironcrown Citadel", Cost = 48000, Income = 1650 },
}

SharedConfig.Factions = {
	vanguard = {
		Id = "vanguard",
		Name = "Vanguard Directorate",
		Color = Color3.fromRGB(6, 182, 212),
		BonusDescription = "+15% Convoy Shielding & Gun Accuracy",
		ShieldMultiplier = 1.15,
		PayoutMultiplier = 1.0,
		SpeedMultiplier = 1.0,
		HQPosition = Vector3.new(-675, 2, -675),
	},
	syndicate = {
		Id = "syndicate",
		Name = "Iron Syndicate",
		Color = Color3.fromRGB(245, 158, 11),
		BonusDescription = "+20% Cargo Delivery Payouts & Armor",
		ShieldMultiplier = 1.08,
		PayoutMultiplier = 1.20,
		SpeedMultiplier = 0.98,
		HQPosition = Vector3.new(675, 2, -675),
	},
	aether = {
		Id = "aether",
		Name = "Aether Cartel",
		Color = Color3.fromRGB(239, 68, 68),
		BonusDescription = "+22% Drive Speed & Raid Bounties",
		ShieldMultiplier = 1.0,
		PayoutMultiplier = 1.10,
		SpeedMultiplier = 1.22,
		HQPosition = Vector3.new(135, 2, 675),
	},
}

SharedConfig.Vehicles = {
	veh_crown_sedan = { Id = "veh_crown_sedan", Name = "Crown Victoria Cruiser", Category = "Normal", Style = "sedan", Cost = 0, MaxSpeed = 72, ArmorHP = 500, Size = Vector3.new(6.4, 3.1, 14.2), Color = Color3.fromRGB(51, 65, 85), Accent = Color3.fromRGB(148, 163, 184) },
	veh_escalade_suv = { Id = "veh_escalade_suv", Name = "Escalade Executive SUV", Category = "Normal", Style = "suv", Cost = 2800, MaxSpeed = 78, ArmorHP = 780, Size = Vector3.new(7.0, 4.0, 15.6), Color = Color3.fromRGB(30, 41, 59), Accent = Color3.fromRGB(226, 232, 240) },
	veh_cascadia_rig = { Id = "veh_cascadia_rig", Name = "Freightliner Cascadia Semi", Category = "Normal", Style = "hauler", Cost = 6500, MaxSpeed = 68, ArmorHP = 1350, Size = Vector3.new(7.8, 5.6, 17.8), Color = Color3.fromRGB(71, 85, 105), Accent = Color3.fromRGB(245, 158, 11) },
	veh_mustang_gt = { Id = "veh_mustang_gt", Name = "Mustang GT-500 Interceptor", Category = "Sport", Style = "sport_muscle", Cost = 9500, MaxSpeed = 95, ArmorHP = 680, Size = Vector3.new(6.6, 2.8, 14.2), Color = Color3.fromRGB(29, 78, 216), Accent = Color3.fromRGB(248, 250, 252) },
	veh_bavaria_m4 = { Id = "veh_bavaria_m4", Name = "Bavaria M4 Competition", Category = "Sport", Style = "sport_coupe", Cost = 16000, MaxSpeed = 102, ArmorHP = 720, Size = Vector3.new(6.6, 2.8, 13.8), Color = Color3.fromRGB(15, 118, 110), Accent = Color3.fromRGB(56, 189, 248) },
	veh_veloce_v10 = { Id = "veh_veloce_v10", Name = "Veloce V10 Huracan", Category = "Super", Style = "super_wedge", Cost = 32000, MaxSpeed = 122, ArmorHP = 640, Size = Vector3.new(6.8, 2.5, 13.6), Color = Color3.fromRGB(234, 88, 12), Accent = Color3.fromRGB(15, 23, 42) },
	veh_aurelia_w16 = { Id = "veh_aurelia_w16", Name = "Aurelia W16 Chiron", Category = "Super", Style = "hypercar", Cost = 68000, MaxSpeed = 142, ArmorHP = 760, Size = Vector3.new(7.0, 2.5, 14.0), Color = Color3.fromRGB(17, 24, 39), Accent = Color3.fromRGB(6, 182, 212) },
	veh_jltv_humvee = { Id = "veh_jltv_humvee", Name = "JLTV Tactical Humvee", Category = "Military", Style = "military_4x4", Cost = 22000, MaxSpeed = 82, ArmorHP = 1850, Size = Vector3.new(7.4, 4.2, 15.0), Color = Color3.fromRGB(75, 83, 32), Accent = Color3.fromRGB(163, 163, 128) },
	veh_cougar_mrap = { Id = "veh_cougar_mrap", Name = "Cougar 6x6 MRAP", Category = "Military", Style = "military_mrap", Cost = 48000, MaxSpeed = 76, ArmorHP = 3100, Size = Vector3.new(8.0, 5.2, 18.6), Color = Color3.fromRGB(63, 71, 54), Accent = Color3.fromRGB(245, 158, 11) },
	veh_pullman_guard = { Id = "veh_pullman_guard", Name = "Maybach Pullman Guard", Category = "Premium Convoy", Style = "premium_limo", Cost = 110000, MaxSpeed = 108, ArmorHP = 2800, Size = Vector3.new(6.8, 3.3, 19.2), Color = Color3.fromRGB(12, 16, 24), Accent = Color3.fromRGB(250, 204, 21) },
	veh_gold_dreadnought = { Id = "veh_gold_dreadnought", Name = "Oshkosh Gold Dreadnought", Category = "Premium Convoy", Style = "premium_dreadnought", Cost = 145000, MaxSpeed = 98, ArmorHP = 4500, Size = Vector3.new(8.4, 5.6, 19.8), Color = Color3.fromRGB(24, 32, 48), Accent = Color3.fromRGB(250, 204, 21) },
}

SharedConfig.VehicleOrder = {
	"veh_crown_sedan", "veh_escalade_suv", "veh_cascadia_rig",
	"veh_mustang_gt", "veh_bavaria_m4",
	"veh_veloce_v10", "veh_aurelia_w16",
	"veh_jltv_humvee", "veh_cougar_mrap",
	"veh_pullman_guard", "veh_gold_dreadnought",
}

SharedConfig.Properties = {
	{ Id = "prop_central_reserve", Name = "Central Metro Reserve", District = "downtown", Type = "Bank Vault", BaseCost = 12000, IncomePerTick = 420, MaxLevel = 5, Position = Vector3.new(-170, 1, -160), Size = Vector3.new(72, 2, 72), Height = 96 },
	{ Id = "prop_apex_exchange", Name = "Apex Skyscraper Exchange", District = "downtown", Type = "Trade Tower", BaseCost = 24000, IncomePerTick = 850, MaxLevel = 5, Position = Vector3.new(170, 1, 160), Size = Vector3.new(80, 2, 80), Height = 136 },
	{ Id = "prop_vault_nine", Name = "Sub-Zero Bullion Vault", District = "downtown", Type = "Bank Vault", BaseCost = 42000, IncomePerTick = 1480, MaxLevel = 5, Position = Vector3.new(170, 1, -170), Size = Vector3.new(72, 2, 72), Height = 112 },
	{ Id = "prop_harbor_crane", Name = "Pier 7 Freight Terminal", District = "port", Type = "Logistics Hub", BaseCost = 5500, IncomePerTick = 210, MaxLevel = 5, Position = Vector3.new(660, 1, 130), Size = Vector3.new(72, 2, 64), Height = 64 },
	{ Id = "prop_drydock_yard", Name = "Drydock Armored Yard", District = "port", Type = "Arms Depot", BaseCost = 16500, IncomePerTick = 590, MaxLevel = 5, Position = Vector3.new(680, 1, 380), Size = Vector3.new(80, 2, 72), Height = 72 },
	{ Id = "prop_foundry_six", Name = "Foundry Heavy Works", District = "industrial", Type = "Arms Depot", BaseCost = 3500, IncomePerTick = 140, MaxLevel = 5, Position = Vector3.new(420, 1, -420), Size = Vector3.new(72, 2, 72), Height = 64 },
	{ Id = "prop_refinery_hub", Name = "North Refinery Depot", District = "industrial", Type = "Logistics Hub", BaseCost = 9200, IncomePerTick = 340, MaxLevel = 5, Position = Vector3.new(680, 1, -320), Size = Vector3.new(72, 2, 72), Height = 72 },
	{ Id = "prop_citadel_garrison", Name = "Citadel North Bastion", District = "citadel", Type = "Defense Bastion", BaseCost = 4800, IncomePerTick = 185, MaxLevel = 5, Position = Vector3.new(-430, 1, -410), Size = Vector3.new(72, 2, 72), Height = 80 },
	{ Id = "prop_penthouse_spire", Name = "Crown Heights Penthouse", District = "citadel", Type = "Trade Tower", BaseCost = 32000, IncomePerTick = 1150, MaxLevel = 5, Position = Vector3.new(-680, 1, -240), Size = Vector3.new(80, 2, 80), Height = 128 },
	{ Id = "prop_westgate_toll", Name = "Westgate Highway Gate", District = "skyway", Type = "Defense Bastion", BaseCost = 8400, IncomePerTick = 310, MaxLevel = 5, Position = Vector3.new(-660, 1, 240), Size = Vector3.new(68, 2, 68), Height = 72 },
	{ Id = "prop_black_market_depot", Name = "Overpass Munitions Hub", District = "skyway", Type = "Arms Depot", BaseCost = 19500, IncomePerTick = 720, MaxLevel = 5, Position = Vector3.new(-675, 1, 660), Size = Vector3.new(72, 2, 72), Height = 72 },
	{ Id = "prop_skyway_relay", Name = "Metro Command Relay", District = "skyway", Type = "Logistics Hub", BaseCost = 54000, IncomePerTick = 1920, MaxLevel = 5, Position = Vector3.new(-135, 1, 660), Size = Vector3.new(80, 2, 80), Height = 112 },
}

SharedConfig.ConvoyUnits = {
	[1] = { Name = "Lead Garage Chassis", Role = "Player-Driven Vehicle", BaseHP = 500, BaseDPS = 32, UnlockCost = 0, Size = Vector3.new(6.6, 3.1, 14.0), Color = Color3.fromRGB(56, 189, 248) },
	[2] = { Name = "Escalade Escort SUV", Role = "Armored Flank Escort", BaseHP = 950, BaseDPS = 42, UnlockCost = 2500, Size = Vector3.new(7.0, 4.0, 15.6), Color = Color3.fromRGB(245, 158, 11) },
	[3] = { Name = "Mustang Interceptor Wing", Role = "Pursuit Escort", BaseHP = 850, BaseDPS = 76, UnlockCost = 7500, Size = Vector3.new(6.6, 2.8, 14.2), Color = Color3.fromRGB(16, 185, 129) },
	[4] = { Name = "JLTV Guntruck Escort", Role = "Turret Overwatch", BaseHP = 1350, BaseDPS = 120, UnlockCost = 18500, Size = Vector3.new(7.4, 4.2, 15.0), Color = Color3.fromRGB(249, 115, 22) },
	[5] = { Name = "Cougar 6x6 MRAP", Role = "Heavy Armor Support", BaseHP = 2400, BaseDPS = 165, UnlockCost = 42000, Size = Vector3.new(8.0, 5.2, 18.6), Color = Color3.fromRGB(168, 85, 247) },
	[6] = { Name = "Oshkosh Gold Dreadnought", Role = "Apex War Hauler", BaseHP = 3900, BaseDPS = 260, UnlockCost = 95000, Size = Vector3.new(8.4, 5.6, 19.8), Color = Color3.fromRGB(250, 204, 21) },
}

SharedConfig.Weapons = {
	wpn_glock19 = { Id = "wpn_glock19", Name = "G19 Tactical 9mm", Shape = "pistol", Cost = 0, Damage = 22, FireRate = 0.16, MagSize = 17, Range = 190, Color = Color3.fromRGB(56, 189, 248) },
	wpn_mp5 = { Id = "wpn_mp5", Name = "MP5-K Tactical SMG", Shape = "smg", Cost = 3500, Damage = 26, FireRate = 0.085, MagSize = 30, Range = 240, Color = Color3.fromRGB(245, 158, 11) },
	wpn_mk18 = { Id = "wpn_mk18", Name = "MK18 CQBR 5.56 Carbine", Shape = "carbine", Cost = 8800, Damage = 42, FireRate = 0.10, MagSize = 30, Range = 330, Color = Color3.fromRGB(250, 204, 21) },
	wpn_scar = { Id = "wpn_scar", Name = "SCAR-H 7.62 Battle Rifle", Shape = "battle_rifle", Cost = 19500, Damage = 68, FireRate = 0.16, MagSize = 20, Range = 420, Color = Color3.fromRGB(16, 185, 129) },
	wpn_barrett = { Id = "wpn_barrett", Name = "M82A1 .50 Anti-Materiel", Shape = "sniper", Cost = 38000, Damage = 165, FireRate = 0.65, MagSize = 10, Range = 580, Color = Color3.fromRGB(6, 182, 212) },
	wpn_m134 = { Id = "wpn_m134", Name = "M134 Vulcan Rotary Cannon", Shape = "rotary", Cost = 64000, Damage = 245, FireRate = 0.55, MagSize = 60, Range = 480, Color = Color3.fromRGB(239, 68, 68) },
}

SharedConfig.WeaponOrder = { "wpn_glock19", "wpn_mp5", "wpn_mk18", "wpn_scar", "wpn_barrett", "wpn_m134" }

SharedConfig.CargoZones = {
	{ Id = "cargo_downtown", Name = "Crown Plaza Bullion Hub", Position = Vector3.new(0, 1, -130), PayoutBase = 2800 },
	{ Id = "cargo_port", Name = "Deepwater Pier 9", Position = Vector3.new(680, 1, 230), PayoutBase = 3400 },
	{ Id = "cargo_industrial", Name = "Ironworks Express Ramp", Position = Vector3.new(590, 1, -580), PayoutBase = 2900 },
	{ Id = "cargo_skyway", Name = "Westgate Freight Interchange", Position = Vector3.new(-620, 1, 410), PayoutBase = 3600 },
	{ Id = "cargo_airport", Name = "Airport Air-Freight Hangar", Position = Vector3.new(-200, 1, 1075), PayoutBase = 4800 },
	{ Id = "cargo_mall", Name = "Vice Crown Mall Valet Plaza", Position = Vector3.new(-1110, 1, 40), PayoutBase = 4100 },
}

SharedConfig.Landmarks = {
	{ Id = "lm_airport", Name = "Ironcrown Int. Airport", Subtitle = "Dual Runways · ATC Tower · Hangars", Position = Vector3.new(-200, 2, 1040) },
	{ Id = "lm_mall", Name = "Vice Crown Mega Mall", Subtitle = "Glass Atrium · Plaza · Parking Deck", Position = Vector3.new(-1110, 2, 40) },
	{ Id = "lm_marina", Name = "Vice Bay Beach & Marina", Subtitle = "Coastal Causeway · Yacht Piers", Position = Vector3.new(1005, 2, 180) },
	{ Id = "lm_downtown", Name = "Crown Plaza Downtown", Subtitle = "Financial Core · Grand Roundabout", Position = Vector3.new(0, 2, -95) },
}

SharedConfig.AIPatrolPoints = {
	Vector3.new(0, 4, -540),
	Vector3.new(540, 4, -540),
	Vector3.new(540, 4, 0),
	Vector3.new(540, 4, 540),
	Vector3.new(0, 4, 540),
	Vector3.new(-540, 4, 540),
	Vector3.new(-540, 4, 0),
	Vector3.new(-540, 4, -540),
}

SharedConfig.GamePasses = {
	VIPCrown = { Id = 900001, Name = "Syndicate VIP Crown", PriceRobux = 499 },
	HeavyEscort = { Id = 900002, Name = "Heavy Escort License", PriceRobux = 799 },
	AutoCollector = { Id = 900003, Name = "Auto-Collector Drone", PriceRobux = 299 },
	RealEstateMagnate = { Id = 900004, Name = "Executive Real Estate Magnate", PriceRobux = 649 },
	RailgunArsenal = { Id = 900005, Name = "Special Ops Armory Pass", PriceRobux = 399 },
}

SharedConfig.DeveloperProducts = {
	InstantMaxConvoy = { Id = 800001, Name = "Instant Gold Dreadnought Fleet", PriceRobux = 99 },
	ServerConvoyRush = { Id = 800002, Name = "2x Server Cargo Rush (15m)", PriceRobux = 199 },
	Warchest250k = { Id = 800003, Name = "Armored Warchest ($250K)", PriceRobux = 149 },
	Treasury1500k = { Id = 800004, Name = "Metropolis Treasury ($1.5M)", PriceRobux = 599 },
	MercenaryStrike = { Id = 800005, Name = "Faction Mercenary Strike", PriceRobux = 129 },
	UpgradeOverdrive = { Id = 800006, Name = "Instant Drivetrain Overdrive", PriceRobux = 49 },
}

SharedConfig.DailyRewards = { 2500, 5000, 10000, 20000, 40000, 75000, 150000 }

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

function SharedConfig.GetConvoyPower(convoySize: number, hullLevel: number, firepowerLevel: number, shieldLevel: number, engineLevel: number?): number
	local unitPower = 0
	local eng = engineLevel or 1
	for i = 1, math.clamp(convoySize, 1, 6) do
		local unit = SharedConfig.ConvoyUnits[i]
		unitPower += unit.BaseHP * (1 + (hullLevel - 1) * 0.14) + unit.BaseDPS * 10 * (1 + (firepowerLevel - 1) * 0.16)
	end
	return math.floor(unitPower * (1 + (shieldLevel - 1) * 0.10 + (eng - 1) * 0.06))
end

return SharedConfig
`,
  },
  {
    id: 'signal_setup',
    name: 'SignalSetup',
    robloxClass: 'ModuleScript',
    servicePath: 'ReplicatedStorage/Modules/SignalSetup',
    category: 'ReplicatedStorage',
    summary:
      'Initializes all 19 RemoteEvents in ReplicatedStorage.Remotes for real vehicle garage selection, driving boost, firearms, buildings, personal base upgrades, and spawn selection.',
    source: `--!strict
-- ReplicatedStorage/Modules/SignalSetup.luau
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local SignalSetup = {}

local REMOTE_EVENTS = {
	"StateSync",
	"DispatchConvoy",
	"UpgradeConvoySize",
	"UpgradeConvoyStat",
	"BuyVehicle",
	"EquipVehicle",
	"VehicleBoost",
	"CompleteDelivery",
	"BuyOrUpgradeProperty",
	"CollectPropertyVault",
	"SwitchFaction",
	"FireWeapon",
	"BuyWeapon",
	"EquipWeapon",
	"ClaimDailyReward",
	"ServerToast",
	"FactionStateSync",
	"UpgradePlayerBase",
	"SetSpawnPoint",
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
`,
  },
  {
    id: 'city_builder',
    name: 'CityBuilder',
    robloxClass: 'Script',
    servicePath: 'ServerScriptService/Core/CityBuilder',
    category: 'ServerScriptService',
    summary:
      'Configures Future PBR Lighting, Atmosphere, Bloom, SunRays, DepthOfField, hydrates 12 walk-in buildings, and populates animated city Pedestrians and ambient street traffic.',
    source: `--!strict
-- ServerScriptService/Core/CityBuilder.server.luau
local Workspace = game:GetService("Workspace")
local Lighting = game:GetService("Lighting")
local RunService = game:GetService("RunService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Modules = ReplicatedStorage:WaitForChild("Modules")
local SharedConfig = require(Modules:WaitForChild("SharedConfig"))
local SignalSetup = require(Modules:WaitForChild("SignalSetup"))

SignalSetup.Init()

-- GTA 6 / Vice Coast Golden-Hour Future PBR lighting pipeline
Lighting.ClockTime = 17.25
Lighting.Brightness = 3.1
Lighting.GlobalShadows = true
Lighting.Ambient = Color3.fromRGB(84, 96, 128)
Lighting.OutdoorAmbient = Color3.fromRGB(168, 162, 188)
Lighting.EnvironmentDiffuseScale = 1.0
Lighting.EnvironmentSpecularScale = 1.0

if not Lighting:FindFirstChildOfClass("Atmosphere") then
	local atmo = Instance.new("Atmosphere")
	atmo.Density = 0.24
	atmo.Offset = 0.14
	atmo.Color = Color3.fromRGB(255, 206, 168)
	atmo.Decay = Color3.fromRGB(162, 128, 166)
	atmo.Glare = 0.62
	atmo.Haze = 1.45
	atmo.Parent = Lighting
end

if not Lighting:FindFirstChildOfClass("BloomEffect") then
	local bloom = Instance.new("BloomEffect")
	bloom.Intensity = 0.45
	bloom.Size = 26
	bloom.Threshold = 1.05
	bloom.Parent = Lighting
end

if not Lighting:FindFirstChildOfClass("SunRaysEffect") then
	local sun = Instance.new("SunRaysEffect")
	sun.Intensity = 0.18
	sun.Spread = 0.78
	sun.Parent = Lighting
end

if not Lighting:FindFirstChildOfClass("ColorCorrectionEffect") then
	local cc = Instance.new("ColorCorrectionEffect")
	cc.Contrast = 0.14
	cc.Saturation = 0.22
	cc.TintColor = Color3.fromRGB(255, 245, 236)
	cc.Parent = Lighting
end

if not Lighting:FindFirstChildOfClass("DepthOfFieldEffect") then
	local dof = Instance.new("DepthOfFieldEffect")
	dof.FarIntensity = 0.18
	dof.FocusDistance = 85
	dof.InFocusRadius = 110
	dof.NearIntensity = 0.05
	dof.Parent = Lighting
end

local function ensureBuildingPrompts(propsFolder: Instance)
	for _, prop in ipairs(SharedConfig.Properties) do
		local propModel = propsFolder:FindFirstChild(prop.Id)
		local pad = propModel and (propModel:FindFirstChild("ClaimTerminal") or propModel:FindFirstChild("PlotPad")) :: BasePart?
		if propModel and pad then
			propModel:SetAttribute("PropertyId", prop.Id)
			propModel:SetAttribute("OwnerUserId", 0)
			propModel:SetAttribute("OwnerFaction", "neutral")
			propModel:SetAttribute("Level", 0)

			if not pad:FindFirstChild("ManagePrompt") then
				local prompt = Instance.new("ProximityPrompt")
				prompt.Name = "ManagePrompt"
				prompt.ActionText = "Claim " .. prop.Name
				prompt.ObjectText = string.format("$%d · Walk inside & upgrade", prop.BaseCost)
				prompt.HoldDuration = 0.35
				prompt.MaxActivationDistance = 24
				prompt.Parent = pad
			end

			if not pad:FindFirstChild("StatusGui") then
				local bb = Instance.new("BillboardGui")
				bb.Name = "StatusGui"
				bb.Size = UDim2.fromOffset(250, 72)
				bb.StudsOffset = Vector3.new(0, 14, 0)
				bb.AlwaysOnTop = false
				bb.MaxDistance = 220
				bb.Parent = pad

				local frame = Instance.new("Frame")
				frame.Size = UDim2.fromScale(1, 1)
				frame.BackgroundColor3 = Color3.fromRGB(10, 15, 26)
				frame.BackgroundTransparency = 0.12
				frame.BorderSizePixel = 0
				frame.Parent = bb

				local corner = Instance.new("UICorner")
				corner.CornerRadius = UDim.new(0, 8)
				corner.Parent = frame

				local stroke = Instance.new("UIStroke")
				stroke.Color = Color3.fromRGB(245, 158, 11)
				stroke.Thickness = 1.4
				stroke.Parent = frame

				local title = Instance.new("TextLabel")
				title.Name = "Title"
				title.Size = UDim2.new(1, -14, 0.5, 0)
				title.Position = UDim2.fromOffset(7, 4)
				title.BackgroundTransparency = 1
				title.TextColor3 = Color3.fromRGB(248, 250, 252)
				title.Font = Enum.Font.GothamBold
				title.TextScaled = true
				title.Text = prop.Name
				title.Parent = frame

				local sub = Instance.new("TextLabel")
				sub.Name = "Subtitle"
				sub.Size = UDim2.new(1, -14, 0.42, 0)
				sub.Position = UDim2.new(0, 7, 0.54, 0)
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

local cityMap = Workspace:FindFirstChild("CityMap")
if not cityMap then
	cityMap = Instance.new("Folder")
	cityMap.Name = "CityMap"
	cityMap.Parent = Workspace
end

local propsFolder = cityMap:FindFirstChild("Properties")
if propsFolder then
	ensureBuildingPrompts(propsFolder)
end

-- Populate Living City: Animated Walking Pedestrians & Ambient Traffic Cars
local citizensFolder = cityMap:FindFirstChild("Citizens") :: Folder?
if not citizensFolder then
	citizensFolder = Instance.new("Folder")
	citizensFolder.Name = "Citizens"
	citizensFolder.Parent = cityMap
end

local SHIRT_COLORS = {
	Color3.fromRGB(37, 99, 235),
	Color3.fromRGB(217, 119, 6),
	Color3.fromRGB(16, 185, 129),
	Color3.fromRGB(220, 38, 38),
	Color3.fromRGB(226, 232, 240),
}

type CitizenWalker = { Model: Model, Root: Part, StartPos: Vector3, EndPos: Vector3, T: number, Dir: number, Speed: number }
local Walkers: { CitizenWalker } = {}

local function spawnCitizen(idx: number)
	local m = Instance.new("Model")
	m.Name = "Citizen_" .. idx
	m.Parent = citizensFolder

	local root = Instance.new("Part")
	root.Name = "Torso"
	root.Size = Vector3.new(2, 2.2, 1)
	root.Color = SHIRT_COLORS[(idx % #SHIRT_COLORS) + 1]
	root.Material = Enum.Material.SmoothPlastic
	root.Anchored = true
	root.CanCollide = false
	root.Parent = m
	m.PrimaryPart = root

	local head = Instance.new("Part")
	head.Name = "Head"
	head.Shape = Enum.PartType.Ball
	head.Size = Vector3.new(1.3, 1.3, 1.3)
	head.Color = Color3.fromRGB(235, 195, 165)
	head.Material = Enum.Material.SmoothPlastic
	head.Anchored = true
	head.CanCollide = false
	head.Parent = m

	local legs = Instance.new("Part")
	legs.Name = "Legs"
	legs.Size = Vector3.new(1.8, 2.0, 0.9)
	legs.Color = Color3.fromRGB(30, 41, 59)
	legs.Material = Enum.Material.SmoothPlastic
	legs.Anchored = true
	legs.CanCollide = false
	legs.Parent = m

	local avenues = { -540, -270, 0, 270, 540 }
	local lane = avenues[(idx % #avenues) + 1]
	local sideOffset = if idx % 2 == 0 then 23 else -23
	local isEW = idx % 3 ~= 0
	local a = if isEW then Vector3.new(-620, 3.2, lane + sideOffset) else Vector3.new(lane + sideOffset, 3.2, -620)
	local b = if isEW then Vector3.new(620, 3.2, lane + sideOffset) else Vector3.new(lane + sideOffset, 3.2, 620)

	table.insert(Walkers, {
		Model = m,
		Root = root,
		StartPos = a,
		EndPos = b,
		T = ((idx * 17) % 100) / 100,
		Dir = if idx % 2 == 0 then 1 else -1,
		Speed = 0.012 + (idx % 5) * 0.002,
	})
end

for i = 1, 32 do
	spawnCitizen(i)
end

-- Ambient Traffic Cars cruising avenues & roundabouts
local trafficFolder = cityMap:FindFirstChild("AmbientTraffic") :: Folder?
if not trafficFolder then
	trafficFolder = Instance.new("Folder")
	trafficFolder.Name = "AmbientTraffic"
	trafficFolder.Parent = cityMap
end

type TrafficCar = { Body: Part, Cabin: Part, Angle: number, Radius: number, Center: Vector3, Speed: number }
local TrafficCars: { TrafficCar } = {}
local CAR_PAINTS = {
	Color3.fromRGB(226, 232, 240),
	Color3.fromRGB(30, 41, 59),
	Color3.fromRGB(37, 99, 235),
	Color3.fromRGB(185, 28, 28),
	Color3.fromRGB(15, 118, 110),
}

for i = 1, 10 do
	local body = Instance.new("Part")
	body.Name = "TrafficSedan_" .. i
	body.Size = Vector3.new(6.8, 2.2, 14)
	body.Color = CAR_PAINTS[(i % #CAR_PAINTS) + 1]
	body.Material = Enum.Material.SmoothPlastic
	body.Reflectance = 0.25
	body.Anchored = true
	body.CanCollide = false
	body.Parent = trafficFolder

	local cabin = Instance.new("Part")
	cabin.Size = Vector3.new(6.0, 1.8, 7.2)
	cabin.Color = Color3.fromRGB(18, 24, 38)
	cabin.Material = Enum.Material.Glass
	cabin.Anchored = true
	cabin.CanCollide = false
	cabin.Parent = trafficFolder

	local hub = if i <= 4 then Vector3.new(0, 1.6, 0) elseif i <= 7 then Vector3.new(-540, 1.6, 0) else Vector3.new(540, 1.6, 0)
	local rad = if i <= 4 then 64 else 52
	table.insert(TrafficCars, {
		Body = body,
		Cabin = cabin,
		Angle = (i / 10) * math.pi * 2,
		Radius = rad,
		Center = hub,
		Speed = 0.48 + (i % 3) * 0.14,
	})
end

RunService.Heartbeat:Connect(function(dt: number)
	for _, w in ipairs(Walkers) do
		w.T += w.Speed * w.Dir * dt
		if w.T >= 1 then w.T = 1; w.Dir = -1 elseif w.T <= 0 then w.T = 0; w.Dir = 1 end
		local pos = w.StartPos:Lerp(w.EndPos, w.T)
		local target = if w.Dir > 0 then w.EndPos else w.StartPos
		local bob = math.abs(math.sin(os.clock() * 6 + w.T * 40)) * 0.25
		local cf = CFrame.lookAt(pos + Vector3.new(0, bob, 0), target)
		w.Root.CFrame = cf
		local head = w.Model:FindFirstChild("Head") :: Part?
		if head then head.CFrame = cf * CFrame.new(0, 1.8, 0) end
		local legs = w.Model:FindFirstChild("Legs") :: Part?
		if legs then legs.CFrame = cf * CFrame.new(0, -1.9, 0) end
	end

	for _, car in ipairs(TrafficCars) do
		car.Angle += car.Speed * dt
		local p = car.Center + Vector3.new(math.cos(car.Angle) * car.Radius, 0, math.sin(car.Angle) * car.Radius)
		local ahead = car.Center + Vector3.new(math.cos(car.Angle + 0.05) * car.Radius, 0, math.sin(car.Angle + 0.05) * car.Radius)
		local cf = CFrame.lookAt(p, ahead)
		car.Body.CFrame = cf
		car.Cabin.CFrame = cf * CFrame.new(0, 1.8, 0.6)
	end
end)
`,
  },
  {
    id: 'data_manager',
    name: 'DataManager',
    robloxClass: 'Script',
    servicePath: 'ServerScriptService/Core/DataManager',
    category: 'ServerScriptService',
    summary:
      'DataStore persistence via UpdateAsync saving Cash, Influence, UnlockedVehicles, EquippedVehicle, UnlockedWeapons, EquippedWeapon, OwnedProperties, and Upgrades.',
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

local DATASTORE_NAME = "IroncrownMetro_SaveData_v3"
local playerStore = nil :: DataStore?
pcall(function()
	playerStore = DataStoreService:GetDataStore(DATASTORE_NAME)
end)

export type PlayerProfile = {
	Cash: number,
	Influence: number,
	Faction: string,
	BaseLevel: number,
	SpawnMode: string,
	ConvoySize: number,
	HullLevel: number,
	EngineLevel: number,
	FirepowerLevel: number,
	ShieldLevel: number,
	UnlockedVehicles: { [string]: boolean },
	EquippedVehicle: string,
	OwnedProperties: { [string]: number },
	PropertyVaults: { [string]: number },
	UnlockedWeapons: { [string]: boolean },
	EquippedWeapon: string,
	DeliveriesCompleted: number,
	RivalsDestroyed: number,
	DailyStreak: number,
	LastDailyClaim: number,
	Passes: { [string]: boolean },
}

local Profiles: { [Player]: PlayerProfile } = {}

local function defaultProfile(): PlayerProfile
	return {
		Cash = 12000,
		Influence = 100,
		Faction = "vanguard",
		BaseLevel = 1,
		SpawnMode = "personal",
		ConvoySize = 1,
		HullLevel = 1,
		EngineLevel = 1,
		FirepowerLevel = 1,
		ShieldLevel = 1,
		UnlockedVehicles = { veh_crown_sedan = true },
		EquippedVehicle = "veh_crown_sedan",
		OwnedProperties = {},
		PropertyVaults = {},
		UnlockedWeapons = { wpn_glock19 = true },
		EquippedWeapon = "wpn_glock19",
		DeliveriesCompleted = 0,
		RivalsDestroyed = 0,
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
	if not profile then return end

	local leaderstats = player:FindFirstChild("leaderstats")
	if leaderstats then
		(leaderstats:FindFirstChild("Cash") :: IntValue).Value = math.floor(profile.Cash);
		(leaderstats:FindFirstChild("Influence") :: IntValue).Value = math.floor(profile.Influence);
		(leaderstats:FindFirstChild("Power") :: IntValue).Value = SharedConfig.GetConvoyPower(
			profile.ConvoySize,
			profile.HullLevel,
			profile.FirepowerLevel,
			profile.ShieldLevel,
			profile.EngineLevel
		)
	end
	StateSync:FireClient(player, profile)
end

function DataAPI.AddCash(player: Player, amount: number)
	local profile = Profiles[player]
	if not profile then return end
	profile.Cash += math.floor(amount)
	DataAPI.SyncClient(player)
end

function DataAPI.SpendCash(player: Player, amount: number): boolean
	local profile = Profiles[player]
	if not profile or profile.Cash < amount then return false end
	profile.Cash -= math.floor(amount)
	DataAPI.SyncClient(player)
	return true
end

function DataAPI.AddInfluence(player: Player, amount: number)
	local profile = Profiles[player]
	if not profile then return end
	profile.Influence += math.floor(amount)
	DataAPI.SyncClient(player)
end

local function loadProfile(player: Player): PlayerProfile
	local profile = defaultProfile()
	if not playerStore then return profile end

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
			profile.UnlockedWeapons = profile.UnlockedWeapons or { wpn_glock19 = true }
			profile.UnlockedWeapons.wpn_glock19 = true
			profile.UnlockedVehicles = profile.UnlockedVehicles or { veh_crown_sedan = true }
			profile.UnlockedVehicles.veh_crown_sedan = true
			profile.BaseLevel = math.clamp(tonumber(profile.BaseLevel) or 1, 1, 5)
			if profile.SpawnMode ~= "faction" then
				profile.SpawnMode = "personal"
			end
			if not SharedConfig.Weapons[profile.EquippedWeapon] then
				profile.EquippedWeapon = "wpn_glock19"
			end
			if not SharedConfig.Vehicles[profile.EquippedVehicle] then
				profile.EquippedVehicle = "veh_crown_sedan"
			end
			return profile
		end
		task.wait(attempt * 0.6)
	end

	return profile
end

local function saveProfile(player: Player)
	local profile = Profiles[player]
	if not profile or not playerStore then return end

	local payload = table.clone(profile)
	payload.Passes = nil :: any

	for attempt = 1, 3 do
		local ok = pcall(function()
			(playerStore :: DataStore):UpdateAsync("Player_" .. player.UserId, function()
				return payload
			end)
		end)
		if ok then return end
		task.wait(attempt * 0.5)
	end
end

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

	player.CharacterAdded:Connect(function(char: Model)
		local hrp = char:WaitForChild("HumanoidRootPart", 5) :: BasePart?
		local p = Profiles[player]
		if hrp and p then
			if p.SpawnMode == "faction" then
				local fac = SharedConfig.Factions[p.Faction] or SharedConfig.Factions.vanguard
				hrp.CFrame = CFrame.new(fac.HQPosition + Vector3.new(32, 4, 28))
			else
				hrp.CFrame = CFrame.new(SharedConfig.PlayerBasePosition + Vector3.new(28, 4, 28))
			end
		end
	end)

	task.defer(function()
		if _G.IroncrownProperty and _G.IroncrownProperty.RestorePlayerProperties then
			_G.IroncrownProperty.RestorePlayerProperties(player, profile)
		end
		if _G.IroncrownProperty and _G.IroncrownProperty.RestorePlayerBase then
			_G.IroncrownProperty.RestorePlayerBase(player, profile)
		end
		if _G.IroncrownWeapons and _G.IroncrownWeapons.SyncPlayerTools then
			_G.IroncrownWeapons.SyncPlayerTools(player)
		end
	end)
end)

Players.PlayerRemoving:Connect(function(player: Player)
	saveProfile(player)
	Profiles[player] = nil
end)

ClaimDailyReward.OnServerEvent:Connect(function(player: Player)
	local profile = Profiles[player]
	if not profile then return end
	local now = os.time()
	if now - profile.LastDailyClaim < 20 * 3600 then
		ServerToast:FireClient(player, "Daily reward already claimed today.", "warn")
		return
	end
	profile.DailyStreak = (profile.DailyStreak % #SharedConfig.DailyRewards) + 1
	profile.LastDailyClaim = now
	local reward = SharedConfig.DailyRewards[profile.DailyStreak]
	profile.Cash += reward
	DataAPI.SyncClient(player)
	saveProfile(player)
	ServerToast:FireClient(player, string.format("Day %d Streak Claimed: +$%d", profile.DailyStreak, reward), "success")
end)

task.spawn(function()
	while true do
		task.wait(45)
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
`,
  },
  {
    id: 'convoy_service',
    name: 'ConvoyService',
    robloxClass: 'Script',
    servicePath: 'ServerScriptService/Systems/ConvoyService',
    category: 'ServerScriptService',
    summary:
      'Constructs multi-part real-life styled cars (Normal, Sport, Super, Military, Premium Convoy) with VehicleSeat driving, spoilers, bullbars, turrets, wheels, and trailing escort fleets.',
    source: `--!strict
-- ServerScriptService/Systems/ConvoyService.server.luau
local Players = game:GetService("Players")
local Workspace = game:GetService("Workspace")
local RunService = game:GetService("RunService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Modules = ReplicatedStorage:WaitForChild("Modules")
local SharedConfig = require(Modules:WaitForChild("SharedConfig"))
local Remotes = ReplicatedStorage:WaitForChild("Remotes")

local DispatchConvoy = Remotes:WaitForChild("DispatchConvoy") :: RemoteEvent
local UpgradeConvoySize = Remotes:WaitForChild("UpgradeConvoySize") :: RemoteEvent
local UpgradeConvoyStat = Remotes:WaitForChild("UpgradeConvoyStat") :: RemoteEvent
local BuyVehicle = Remotes:WaitForChild("BuyVehicle") :: RemoteEvent
local EquipVehicle = Remotes:WaitForChild("EquipVehicle") :: RemoteEvent
local VehicleBoost = Remotes:WaitForChild("VehicleBoost") :: RemoteEvent
local CompleteDelivery = Remotes:WaitForChild("CompleteDelivery") :: RemoteEvent
local ServerToast = Remotes:WaitForChild("ServerToast") :: RemoteEvent

type PlayerConvoy = {
	Owner: Player,
	Model: Model,
	Seat: VehicleSeat,
	Units: { Model },
	HP: number,
	MaxHP: number,
	Size: number,
	IsPremium: boolean,
	TopSpeed: number,
	TrailHistory: { CFrame },
	BoostUntil: number,
}

type AIConvoy = {
	Id: string,
	Faction: string,
	Size: number,
	HP: number,
	MaxHP: number,
	Model: Model,
	PrimaryPart: Part,
	WaypointIndex: number,
	Progress: number,
}

local PlayerConvoys: { [Player]: PlayerConvoy } = {}
local AIConvoys: { AIConvoy } = {}
local ConvoyAPI = {}

local function toBool(v: any): boolean
	return v == true
end

local function weldParts(a: BasePart, b: BasePart)
	local w = Instance.new("WeldConstraint")
	w.Part0 = a
	w.Part1 = b
	w.Parent = a
end

-- Minifig-Scaled Hyper-Detailed Real-Life Vehicle Builder (Hollow Cabin + Interior Dashboard/Seats/Wheel + Model Trim)
local function buildRealisticCar(vehDef: any, factionColor: Color3, isPremium: boolean, topSpeed: number, spawnCF: CFrame): (Model, VehicleSeat)
	local model = Instance.new("Model")
	model.Name = "Driveable_" .. vehDef.Id

	local sz = vehDef.Size :: Vector3
	local bodyColor = if isPremium then Color3.fromRGB(212, 165, 32) else vehDef.Color
	local accentColor = if isPremium then Color3.fromRGB(250, 204, 21) else vehDef.Accent
	local carbonColor = Color3.fromRGB(16, 20, 28)
	local refl = if vehDef.Category == "Military" then 0.06 else 0.36
	local style = vehDef.Style :: string

	local chassis = Instance.new("Part")
	chassis.Name = "LowerBody"
	chassis.Size = Vector3.new(sz.X, sz.Y * 0.48, sz.Z)
	chassis.Color = bodyColor
	chassis.Material = Enum.Material.SmoothPlastic
	chassis.Reflectance = refl
	chassis.CustomPhysicalProperties = PhysicalProperties.new(0.9, 0.05, 0, 1, 1)
	chassis.CFrame = spawnCF * CFrame.new(0, 1.55, 0)
	chassis.Parent = model
	model.PrimaryPart = chassis

	local cabLen = if style == "suv" or style == "military_mrap" or style == "premium_limo" then sz.Z * 0.58 else sz.Z * 0.44
	local cabW = sz.X * 0.84
	local beltY = sz.Y * 0.24
	local cabH = math.max(2.1, sz.Y * 0.62)

	-- Minifig-Scaled DriverSeat tucked inside left front cockpit behind dashboard & steering wheel
	local seat = Instance.new("VehicleSeat")
	seat.Name = "DriverSeat"
	seat.Size = Vector3.new(1.8, 0.45, 1.8)
	seat.MaxSpeed = topSpeed
	seat.Torque = 240
	seat.TurnSpeed = 2.2
	seat.HeadsUpDisplay = false
	seat.CanCollide = false
	seat.Color = Color3.fromRGB(24, 28, 36)
	seat:SetAttribute("BaseTopSpeed", topSpeed)
	seat:SetAttribute("TurnSpeed", 2.4)
	seat:SetAttribute("Boosting", false)
	seat.CFrame = chassis.CFrame * CFrame.new(-cabW * 0.24, beltY + 0.1, 0.25)
	seat.Parent = model
	weldParts(chassis, seat)

	local reenterPrompt = Instance.new("ProximityPrompt")
	reenterPrompt.Name = "DrivePrompt"
	reenterPrompt.ActionText = "Drive " .. vehDef.Name
	reenterPrompt.ObjectText = vehDef.Category
	reenterPrompt.HoldDuration = 0
	reenterPrompt.MaxActivationDistance = 12
	reenterPrompt.Parent = seat
	reenterPrompt.Triggered:Connect(function(plr: Player)
		local hum = plr.Character and plr.Character:FindFirstChildOfClass("Humanoid")
		if hum and seat.Occupant == nil then
			seat:Sit(hum)
		end
	end)

	-- Constraint-Driven Arcade Propulsion & Anti-Flip Rig
	local driveAtt = Instance.new("Attachment")
	driveAtt.Name = "DriveAttachment"
	driveAtt.Parent = chassis

	local driveVel = Instance.new("LinearVelocity")
	driveVel.Name = "DriveVelocity"
	driveVel.Attachment0 = driveAtt
	driveVel.VelocityConstraintMode = Enum.VelocityConstraintMode.Vector
	driveVel.ForceLimitMode = Enum.ForceLimitMode.PerAxis
	driveVel.MaxAxesForce = Vector3.new(260000, 0, 260000)
	driveVel.RelativeTo = Enum.ActuatorRelativeTo.World
	driveVel.VectorVelocity = Vector3.zero
	driveVel.Parent = chassis

	local steerVel = Instance.new("AngularVelocity")
	steerVel.Name = "SteerVelocity"
	steerVel.Attachment0 = driveAtt
	steerVel.MaxTorque = 260000
	steerVel.RelativeTo = Enum.ActuatorRelativeTo.Attachment0
	steerVel.AngularVelocity = Vector3.zero
	steerVel.Parent = chassis

	local upAtt = Instance.new("Attachment")
	upAtt.Name = "UpAttachment"
	upAtt.CFrame = CFrame.Angles(0, 0, math.rad(90))
	upAtt.Parent = chassis

	local upright = Instance.new("AlignOrientation")
	upright.Name = "UprightAlign"
	upright.Mode = Enum.OrientationAlignmentMode.OneAttachment
	upright.Attachment0 = upAtt
	upright.PrimaryAxisOnly = true
	upright.CFrame = CFrame.Angles(0, 0, math.rad(90))
	upright.MaxTorque = 52000
	upright.Responsiveness = 14
	upright.Parent = chassis

	local function addSubPart(name: string, size: Vector3, cfOffset: CFrame, col: Color3, mat: Enum.Material, trans: number?, reflVal: number?): Part
		local p = Instance.new("Part")
		p.Name = name
		p.Size = size
		p.Color = col
		p.Material = mat
		p.Transparency = trans or 0
		p.Reflectance = reflVal or 0
		p.CanCollide = false
		p.CFrame = chassis.CFrame * cfOffset
		p.Parent = model
		weldParts(chassis, p)
		return p
	end

	-- Sculpted Front Hood + Aero Carbon Splitter
	addSubPart("Hood", Vector3.new(sz.X * 0.94, sz.Y * 0.22, sz.Z * 0.34), CFrame.new(0, beltY + 0.08, -sz.Z * 0.31) * CFrame.Angles(math.rad(-7), 0, 0), bodyColor, Enum.Material.SmoothPlastic, 0, refl)
	addSubPart("FrontSplitter", Vector3.new(sz.X * 1.02, 0.2, 0.9), CFrame.new(0, -beltY + 0.1, -sz.Z * 0.51), carbonColor, Enum.Material.Metal)

	-- Hollow Interior: Center Console, Passenger Seat, Dashboard, Illuminated Gauge Screen & Steering Wheel
	addSubPart("CenterConsole", Vector3.new(0.7, 0.65, cabLen * 0.65), CFrame.new(0, beltY + 0.22, 0.2), carbonColor, Enum.Material.SmoothPlastic)
	addSubPart("PassengerSeat", Vector3.new(1.75, 0.42, 1.75), CFrame.new(cabW * 0.24, beltY + 0.1, 0.25), Color3.fromRGB(28, 32, 42), Enum.Material.SmoothPlastic)
	addSubPart("PassengerBackrest", Vector3.new(1.65, 1.5, 0.35), CFrame.new(cabW * 0.24, beltY + 0.85, 1.0), Color3.fromRGB(28, 32, 42), Enum.Material.SmoothPlastic)
	addSubPart("Dashboard", Vector3.new(cabW * 0.92, 0.68, 1.15), CFrame.new(0, beltY + 0.55, -cabLen * 0.32), carbonColor, Enum.Material.SmoothPlastic)
	addSubPart("GaugeCluster", Vector3.new(1.5, 0.36, 0.14), CFrame.new(-cabW * 0.24, beltY + 0.72, -cabLen * 0.25), Color3.fromRGB(56, 189, 248), Enum.Material.Neon)
	addSubPart("SteeringWheel", Vector3.new(0.24, 0.92, 0.92), CFrame.new(-cabW * 0.24, beltY + 0.78, -cabLen * 0.16) * CFrame.Angles(0, math.rad(90), math.rad(18)), carbonColor, Enum.Material.Metal)

	-- Thin A / B / C Structural Pillars + Roof Cap + Clear Glass Windows
	local roofMatColor = if vehDef.Category == "Sport" or vehDef.Category == "Super" then carbonColor else bodyColor
	addSubPart("RoofCap", Vector3.new(cabW * 0.94, 0.32, cabLen * 0.72), CFrame.new(0, beltY + cabH, 0.25), roofMatColor, Enum.Material.SmoothPlastic, 0, refl * 0.6)
	for _, px in ipairs({ -cabW * 0.44, cabW * 0.44 }) do
		addSubPart("APillar", Vector3.new(0.26, cabH * 1.12, 0.28), CFrame.new(px, beltY + cabH * 0.5, -cabLen * 0.34) * CFrame.Angles(math.rad(-26), 0, 0), carbonColor, Enum.Material.Metal)
		addSubPart("BPillar", Vector3.new(0.26, cabH, 0.3), CFrame.new(px, beltY + cabH * 0.5, 0.2), carbonColor, Enum.Material.Metal)
		addSubPart("CPillar", Vector3.new(0.3, cabH * 1.08, 0.36), CFrame.new(px, beltY + cabH * 0.5, cabLen * 0.38) * CFrame.Angles(math.rad(22), 0, 0), bodyColor, Enum.Material.SmoothPlastic)
		addSubPart("SideWindow", Vector3.new(0.12, cabH * 0.82, cabLen * 0.68), CFrame.new(px * 1.01, beltY + cabH * 0.48, 0.18), Color3.fromRGB(160, 205, 240), Enum.Material.Glass, 0.62, 0.25)
	end
	addSubPart("Windshield", Vector3.new(cabW * 0.86, cabH * 1.1, 0.16), CFrame.new(0, beltY + cabH * 0.5, -cabLen * 0.35) * CFrame.Angles(math.rad(-28), 0, 0), Color3.fromRGB(170, 215, 248), Enum.Material.Glass, 0.58, 0.32)
	addSubPart("RearWindow", Vector3.new(cabW * 0.82, cabH * 1.02, 0.16), CFrame.new(0, beltY + cabH * 0.5, cabLen * 0.40) * CFrame.Angles(math.rad(24), 0, 0), Color3.fromRGB(170, 215, 248), Enum.Material.Glass, 0.58, 0.28)

	-- Model-Specific Real-Life Exterior Trim & Fascia
	if style == "sport_coupe" then
		for _, kx in ipairs({ -0.82, 0.82 }) do
			addSubPart("KidneyGrille", Vector3.new(1.15, sz.Y * 0.32, 0.35), CFrame.new(kx, -0.05, -sz.Z * 0.505), carbonColor, Enum.Material.Metal)
		end
	elseif style == "hypercar" then
		addSubPart("HorseshoeGrille", Vector3.new(1.7, sz.Y * 0.32, 0.36), CFrame.new(0, -0.05, -sz.Z * 0.505), accentColor, Enum.Material.Metal)
		for _, sx in ipairs({ -sz.X * 0.48, sz.X * 0.48 }) do
			addSubPart("ChironCArc", Vector3.new(0.24, cabH * 0.9, cabLen * 0.58), CFrame.new(sx, beltY + 0.35, 0.1), accentColor, Enum.Material.Metal)
		end
	else
		addSubPart("FrontGrille", Vector3.new(sz.X * 0.54, sz.Y * 0.26, 0.35), CFrame.new(0, -0.05, -sz.Z * 0.505), carbonColor, Enum.Material.Metal)
		if style == "premium_limo" then
			for gx = -1.2, 1.2, 0.6 do
				addSubPart("MaybachBar", Vector3.new(0.14, sz.Y * 0.24, 0.38), CFrame.new(gx, -0.05, -sz.Z * 0.51), accentColor, Enum.Material.Metal)
			end
			for _, cx in ipairs({ -sz.X * 0.505, sz.X * 0.505 }) do
				addSubPart("GoldCoachline", Vector3.new(0.14, 0.22, sz.Z * 0.84), CFrame.new(cx, beltY - 0.1, 0), accentColor, Enum.Material.Metal)
			end
		end
	end

	if style == "sedan" then
		addSubPart("PolicePushbar", Vector3.new(sz.X * 0.52, sz.Y * 0.32, 0.65), CFrame.new(0, -0.02, -sz.Z * 0.53), carbonColor, Enum.Material.Metal)
		addSubPart("LightbarRed", Vector3.new(1.5, 0.42, 0.65), CFrame.new(-0.85, beltY + cabH + 0.32, 0.1), Color3.fromRGB(239, 68, 68), Enum.Material.Neon)
		addSubPart("LightbarBlue", Vector3.new(1.5, 0.42, 0.65), CFrame.new(0.85, beltY + cabH + 0.32, 0.1), Color3.fromRGB(59, 130, 246), Enum.Material.Neon)
	elseif style == "sport_muscle" then
		addSubPart("HoodScoop", Vector3.new(1.75, 0.38, 2.4), CFrame.new(0, beltY + 0.25, -sz.Z * 0.28), carbonColor, Enum.Material.Metal)
		for _, sx in ipairs({ -0.65, 0.65 }) do
			addSubPart("RacingStripe", Vector3.new(0.42, 0.08, sz.Z * 0.9), CFrame.new(sx, beltY + 0.2, 0), accentColor, Enum.Material.SmoothPlastic)
		end
	elseif style == "super_wedge" then
		for l = 0, 3 do
			addSubPart("V10Louver", Vector3.new(sz.X * 0.5, 0.18, 0.45), CFrame.new(0, beltY + 0.22, sz.Z * 0.18 + l * 0.72) * CFrame.Angles(math.rad(15), 0, 0), carbonColor, Enum.Material.Metal)
		end
	elseif style == "suv" then
		for _, rx in ipairs({ -cabW * 0.38, cabW * 0.38 }) do
			addSubPart("RoofRail", Vector3.new(0.24, 0.28, cabLen * 0.8), CFrame.new(rx, beltY + cabH + 0.28, 0.2), accentColor, Enum.Material.Metal)
		end
	end

	-- Aerodynamic Side Mirrors, Skirts, Diffuser & Quad Exhaust Tips
	for _, xSide in ipairs({ -1, 1 }) do
		addSubPart("SideMirror", Vector3.new(0.65, 0.32, 0.45), CFrame.new(xSide * (sz.X * 0.52), beltY + 0.35, -cabLen * 0.28), bodyColor, Enum.Material.SmoothPlastic)
		addSubPart("SideSkirt", Vector3.new(0.32, 0.28, sz.Z * 0.68), CFrame.new(xSide * (sz.X * 0.49), -beltY + 0.08, 0), carbonColor, Enum.Material.Metal)
	end
	addSubPart("RearDiffuser", Vector3.new(sz.X * 0.88, 0.5, 0.5), CFrame.new(0, -beltY + 0.12, sz.Z * 0.505), carbonColor, Enum.Material.Metal)
	for _, ex in ipairs({ -sz.X * 0.3, -sz.X * 0.2, sz.X * 0.2, sz.X * 0.3 }) do
		local tip = addSubPart("ExhaustTip", Vector3.new(0.55, 0.36, 0.36), CFrame.new(ex, -beltY + 0.1, sz.Z * 0.52) * CFrame.Angles(0, math.rad(90), 0), Color3.fromRGB(220, 228, 238), Enum.Material.Metal)
		tip.Shape = Enum.PartType.Cylinder
	end

	if vehDef.Category == "Sport" or vehDef.Category == "Super" then
		addSubPart("CarbonSpoiler", Vector3.new(sz.X * 0.98, 0.2, 1.15), CFrame.new(0, beltY + 0.72, sz.Z * 0.45), carbonColor, Enum.Material.Metal)
		for _, px in ipairs({ -sz.X * 0.24, sz.X * 0.24 }) do
			addSubPart("WingPylon", Vector3.new(0.2, 0.65, 0.65), CFrame.new(px, beltY + 0.4, sz.Z * 0.44), carbonColor, Enum.Material.Metal)
		end
	end

	if style == "hauler" then
		addSubPart("FifthWheel", Vector3.new(2.8, 0.35, 2.8), CFrame.new(0, beltY + 0.15, sz.Z * 0.34), carbonColor, Enum.Material.Metal)
		for _, sx in ipairs({ -sz.X * 0.44, sz.X * 0.44 }) do
			local stack = addSubPart("ChromeStack", Vector3.new(sz.Y * 0.75, 0.42, 0.42), CFrame.new(sx, beltY + cabH * 0.68, cabLen * 0.38) * CFrame.Angles(0, 0, math.rad(90)), Color3.fromRGB(226, 232, 240), Enum.Material.Metal)
			stack.Shape = Enum.PartType.Cylinder
		end
	end

	if vehDef.Category == "Military" or style == "premium_dreadnought" then
		addSubPart("Bullbar", Vector3.new(sz.X * 0.94, sz.Y * 0.34, 0.55), CFrame.new(0, 0, -sz.Z * 0.53), carbonColor, Enum.Material.Metal)
		addSubPart("RoofTurret", Vector3.new(2.1, 1.25, 3.2), CFrame.new(0, beltY + cabH + 0.75, 0.2), Color3.fromRGB(28, 34, 44), Enum.Material.DiamondPlate)
		if style == "premium_dreadnought" then
			addSubPart("BullionVaultPod", Vector3.new(sz.X * 0.84, sz.Y * 0.36, sz.Z * 0.34), CFrame.new(0, beltY + 0.8, sz.Z * 0.26), Color3.fromRGB(250, 204, 21), Enum.Material.Metal)
		end
	end

	-- Upright Minifig-Proportioned Cylinder Wheels (zero Z-rotation keeps cylinder X-axis upright!)
	local axleZ = if style == "military_mrap" or style == "premium_dreadnought"
		then { -sz.Z * 0.34, 0, sz.Z * 0.34 }
		else { -sz.Z * 0.33, sz.Z * 0.33 }
	local wheelDiam = if style == "military_mrap" or style == "hauler" or style == "premium_dreadnought" then 3.0 else 2.55
	local wheelY = -sz.Y * 0.24 - 0.3
	for _, zOff in ipairs(axleZ) do
		for _, xSide in ipairs({ -sz.X * 0.49, sz.X * 0.49 }) do
			local wheel = Instance.new("Part")
			wheel.Name = "Wheel"
			wheel.Shape = Enum.PartType.Cylinder
			wheel.Size = Vector3.new(1.1, wheelDiam, wheelDiam)
			wheel.Color = Color3.fromRGB(16, 18, 24)
			wheel.Material = Enum.Material.SmoothPlastic
			wheel.CustomPhysicalProperties = PhysicalProperties.new(0.7, 0.01, 0, 100, 100)
			wheel.CFrame = chassis.CFrame * CFrame.new(xSide, wheelY, zOff)
			wheel.Parent = model
			weldParts(chassis, wheel)

			local rim = Instance.new("Part")
			rim.Name = "AlloyRim"
			rim.Shape = Enum.PartType.Cylinder
			rim.Size = Vector3.new(1.16, wheelDiam * 0.64, wheelDiam * 0.64)
			rim.Color = accentColor
			rim.Material = Enum.Material.Metal
			rim.Reflectance = 0.35
			rim.CanCollide = false
			rim.CFrame = wheel.CFrame
			rim.Parent = model
			weldParts(chassis, rim)

			local caliper = addSubPart("BrakeCaliper", Vector3.new(0.45, 0.65, 0.55), CFrame.new(xSide * 0.92, wheelY + 0.1, zOff + 0.35), if isPremium then Color3.fromRGB(250, 204, 21) else Color3.fromRGB(239, 68, 68), Enum.Material.Metal)
			caliper.Name = "BrakeCaliper"
		end
	end

	-- Twin LED Headlights + Real SpotLights + Dynamic Brake Tail Bar
	for _, xSide in ipairs({ -sz.X * 0.34, sz.X * 0.34 }) do
		local hl = addSubPart("Headlight", Vector3.new(if style == "suv" then 0.48 else 1.2, if style == "suv" then 1.05 else 0.38, 0.25), CFrame.new(xSide, 0.1, -sz.Z * 0.505), Color3.fromRGB(245, 250, 255), Enum.Material.Neon)
		local spot = Instance.new("SpotLight")
		spot.Name = "HeadlightLamp"
		spot.Color = Color3.fromRGB(255, 248, 225)
		spot.Range = 76
		spot.Angle = 58
		spot.Brightness = 2.8
		spot.Parent = hl
	end

	addSubPart("BrakeLights", Vector3.new(sz.X * 0.86, 0.34, 0.24), CFrame.new(0, 0.16, sz.Z * 0.505), Color3.fromRGB(190, 30, 30), Enum.Material.Neon)

	return model, seat
end

local function buildEscortUnit(unitIdx: number, factionColor: Color3, isPremium: boolean, spawnCF: CFrame): Model
	local def = SharedConfig.ConvoyUnits[unitIdx]
	local m = Instance.new("Model")
	m.Name = def.Name

	local body = Instance.new("Part")
	body.Name = "Chassis"
	body.Size = def.Size
	body.Color = if isPremium then Color3.fromRGB(212, 165, 32) else Color3.fromRGB(36, 46, 66)
	body.Material = Enum.Material.SmoothPlastic
	body.Reflectance = 0.28
	body.Anchored = true
	body.CanCollide = false
	body.CFrame = spawnCF
	body.Parent = m
	m.PrimaryPart = body

	local cabin = Instance.new("Part")
	cabin.Name = "Cabin"
	cabin.Size = Vector3.new(def.Size.X * 0.85, def.Size.Y * 0.45, def.Size.Z * 0.48)
	cabin.Color = Color3.fromRGB(20, 28, 42)
	cabin.Material = Enum.Material.Glass
	cabin.Anchored = true
	cabin.CanCollide = false
	cabin.CFrame = spawnCF * CFrame.new(0, def.Size.Y * 0.5, 0)
	cabin.Parent = m

	local trim = Instance.new("Part")
	trim.Name = "Trim"
	trim.Size = Vector3.new(def.Size.X + 0.3, 0.5, def.Size.Z * 0.88)
	trim.Color = factionColor
	trim.Material = Enum.Material.Neon
	trim.Anchored = true
	trim.CanCollide = false
	trim.CFrame = spawnCF * CFrame.new(0, def.Size.Y * 0.35, 0)
	trim.Parent = m

	return m
end

function ConvoyAPI.SpawnDriveableConvoy(player: Player, isPremium: boolean?, forceAtBase: boolean?, customPos: Vector3?)
	local DataAPI = _G.IroncrownData
	local profile = DataAPI and DataAPI.GetProfile(player)
	if not profile then return end

	if PlayerConvoys[player] then
		PlayerConvoys[player].Model:Destroy()
		PlayerConvoys[player] = nil
	end

	local vehDef = SharedConfig.Vehicles[profile.EquippedVehicle] or SharedConfig.Vehicles.veh_crown_sedan
	local faction = SharedConfig.Factions[profile.Faction] or SharedConfig.Factions.vanguard
	local size = if isPremium then 6 else profile.ConvoySize
	local topSpeed = (vehDef.MaxSpeed + (profile.EngineLevel - 1) * 9) * faction.SpeedMultiplier * (if profile.Passes.VIPCrown then 1.2 else 1)

	local baseSpawn = if profile.SpawnMode == "faction"
		then faction.HQPosition + Vector3.new(0, 2, 76)
		else SharedConfig.PlayerBasePosition + Vector3.new(0, 2, 76)
	local spawnPos = baseSpawn
	if typeof(customPos) == "Vector3" then
		spawnPos = customPos
	elseif not forceAtBase and player.Character and player.Character:FindFirstChild("HumanoidRootPart") then
		local hrp = player.Character.HumanoidRootPart :: BasePart
		spawnPos = hrp.Position + hrp.CFrame.LookVector * 18
	end
	local spawnCF = CFrame.new(spawnPos.X, 4.5, spawnPos.Z)

	local convoyRoot = Instance.new("Model")
	convoyRoot.Name = "Convoy_" .. player.Name
	convoyRoot.Parent = Workspace

	local leadModel, seat = buildRealisticCar(vehDef, faction.Color, toBool(isPremium), topSpeed, spawnCF)
	leadModel.Parent = convoyRoot

	local leadChassis = leadModel.PrimaryPart
	if leadChassis then
		pcall(function()
			leadChassis:SetNetworkOwner(player)
		end)
		seat:GetPropertyChangedSignal("Occupant"):Connect(function()
			local occ = seat.Occupant
			if occ and occ.Parent then
				local driver = Players:GetPlayerFromCharacter(occ.Parent)
				if driver then
					pcall(function()
						leadChassis:SetNetworkOwner(driver)
					end)
				end
			else
				local dv = leadChassis:FindFirstChild("DriveVelocity") :: LinearVelocity?
				if dv then dv.VectorVelocity = Vector3.zero end
				local sv = leadChassis:FindFirstChild("SteerVelocity") :: AngularVelocity?
				if sv then sv.AngularVelocity = Vector3.zero end
				pcall(function()
					leadChassis:SetNetworkOwner(nil)
				end)
			end
		end)
	end

	local units: { Model } = { leadModel }
	for i = 2, size do
		local unitCF = spawnCF * CFrame.new(0, 3.5, (i - 1) * 26)
		local escort = buildEscortUnit(i, faction.Color, toBool(isPremium), unitCF)
		escort.Parent = convoyRoot
		table.insert(units, escort)
	end

	if player.Character and player.Character:FindFirstChildOfClass("Humanoid") then
		task.defer(function()
			seat:Sit(player.Character:FindFirstChildOfClass("Humanoid") :: Humanoid)
			if leadChassis then
				pcall(function()
					leadChassis:SetNetworkOwner(player)
				end)
			end
		end)
	end

	local totalHP = SharedConfig.GetConvoyPower(size, profile.HullLevel, profile.FirepowerLevel, profile.ShieldLevel, profile.EngineLevel)
	PlayerConvoys[player] = {
		Owner = player,
		Model = convoyRoot,
		Seat = seat,
		Units = units,
		HP = totalHP,
		MaxHP = totalHP,
		Size = size,
		IsPremium = toBool(isPremium),
		TopSpeed = topSpeed,
		TrailHistory = { leadModel.PrimaryPart.CFrame },
		BoostUntil = 0,
	}
end

function ConvoyAPI.SpawnPremiumConvoy(player: Player)
	local DataAPI = _G.IroncrownData
	local profile = DataAPI and DataAPI.GetProfile(player)
	if profile then
		profile.UnlockedVehicles.veh_gold_dreadnought = true
		profile.EquippedVehicle = "veh_gold_dreadnought"
		DataAPI.SyncClient(player)
	end
	ConvoyAPI.SpawnDriveableConvoy(player, true)
	ServerToast:FireClient(player, "Oshkosh Gold Dreadnought Fleet spawned!", "gold")
end

function ConvoyAPI.GrantOverdriveUpgrade(player: Player)
	local DataAPI = _G.IroncrownData
	local profile = DataAPI and DataAPI.GetProfile(player)
	if not profile then return end
	profile.HullLevel += 2
	profile.EngineLevel += 2
	profile.FirepowerLevel += 2
	profile.ShieldLevel += 2
	DataAPI.SyncClient(player)
	ServerToast:FireClient(player, "Overdrive Applied: +2 Engine, Hull, Firepower & Shields!", "success")
end

_G.IroncrownConvoy = ConvoyAPI

BuyVehicle.OnServerEvent:Connect(function(player: Player, vehicleId: string)
	local DataAPI = _G.IroncrownData
	local profile = DataAPI and DataAPI.GetProfile(player)
	local veh = SharedConfig.Vehicles[vehicleId]
	if not profile or not veh then return end

	if profile.UnlockedVehicles[vehicleId] or (vehicleId == "veh_pullman_guard" and profile.Passes.VIPCrown) then
		profile.UnlockedVehicles[vehicleId] = true
		profile.EquippedVehicle = vehicleId
		DataAPI.SyncClient(player)
		ConvoyAPI.SpawnDriveableConvoy(player, false)
		return
	end

	if not DataAPI.SpendCash(player, veh.Cost) then
		ServerToast:FireClient(player, string.format("Need $%d for %s.", veh.Cost, veh.Name), "warn")
		return
	end

	profile.UnlockedVehicles[vehicleId] = true
	profile.EquippedVehicle = vehicleId
	DataAPI.SyncClient(player)
	ConvoyAPI.SpawnDriveableConvoy(player, false)
	ServerToast:FireClient(player, "Purchased & Spawned " .. veh.Name .. "!", "success")
end)

EquipVehicle.OnServerEvent:Connect(function(player: Player, vehicleId: string)
	local DataAPI = _G.IroncrownData
	local profile = DataAPI and DataAPI.GetProfile(player)
	if not profile or not profile.UnlockedVehicles[vehicleId] then return end
	profile.EquippedVehicle = vehicleId
	DataAPI.SyncClient(player)
	ConvoyAPI.SpawnDriveableConvoy(player, false)
end)

DispatchConvoy.OnServerEvent:Connect(function(player: Player, atBase: boolean?, customPos: Vector3?)
	ConvoyAPI.SpawnDriveableConvoy(player, false, atBase == true, customPos)
end)

VehicleBoost.OnServerEvent:Connect(function(player: Player)
	local pc = PlayerConvoys[player]
	if not pc or not pc.Seat or pc.Seat.Occupant == nil then return end
	local now = os.clock()
	if now < pc.BoostUntil then return end
	pc.BoostUntil = now + 3
	pc.Seat.MaxSpeed = pc.TopSpeed * 1.48
	pc.Seat:SetAttribute("Boosting", true)
	task.delay(3, function()
		if pc.Seat and pc.Seat.Parent then
			pc.Seat.MaxSpeed = pc.TopSpeed
			pc.Seat:SetAttribute("Boosting", false)
		end
	end)
end)

UpgradeConvoySize.OnServerEvent:Connect(function(player: Player)
	local DataAPI = _G.IroncrownData
	local profile = DataAPI and DataAPI.GetProfile(player)
	if not profile or profile.ConvoySize >= 6 then return end
	local nextSize = profile.ConvoySize + 1
	local nextUnit = SharedConfig.ConvoyUnits[nextSize]
	local cost = if nextSize >= 5 and profile.Passes.HeavyEscort then 0 else nextUnit.UnlockCost
	if not DataAPI.SpendCash(player, cost) then
		ServerToast:FireClient(player, string.format("Need $%d for %s.", cost, nextUnit.Name), "warn")
		return
	end
	profile.ConvoySize = nextSize
	DataAPI.SyncClient(player)
	ServerToast:FireClient(player, "Added escort: " .. nextUnit.Name, "success")
end)

UpgradeConvoyStat.OnServerEvent:Connect(function(player: Player, statName: string)
	local DataAPI = _G.IroncrownData
	local profile = DataAPI and DataAPI.GetProfile(player)
	if not profile then return end
	if statName ~= "HullLevel" and statName ~= "EngineLevel" and statName ~= "FirepowerLevel" and statName ~= "ShieldLevel" then
		return
	end
	local lv = (profile :: any)[statName] :: number
	local cost = SharedConfig.GetStrengthUpgradeCost(lv)
	if not DataAPI.SpendCash(player, cost) then
		ServerToast:FireClient(player, string.format("Need $%d for %s.", cost, statName), "warn")
		return
	end
	(profile :: any)[statName] = lv + 1
	DataAPI.SyncClient(player)
	ServerToast:FireClient(player, string.format("%s upgraded to Lv %d", statName, lv + 1), "success")
end)

CompleteDelivery.OnServerEvent:Connect(function(player: Player, zoneId: string)
	local DataAPI = _G.IroncrownData
	local profile = DataAPI and DataAPI.GetProfile(player)
	local pc = PlayerConvoys[player]
	if not profile or not pc or not pc.Model.PrimaryPart then return end

	for _, zone in ipairs(SharedConfig.CargoZones) do
		if zone.Id == zoneId and (pc.Model.PrimaryPart.Position - zone.Position).Magnitude < 70 then
			local vipMult = if profile.Passes.VIPCrown then 2 else 1
			local rushMult = if _G.IroncrownServerRushUntil and os.time() < _G.IroncrownServerRushUntil then 2 else 1
			local payout = math.floor(zone.PayoutBase * pc.Size * vipMult * rushMult)
			DataAPI.AddCash(player, payout)
			DataAPI.AddInfluence(player, 25 * pc.Size)
			profile.DeliveriesCompleted += 1
			ServerToast:FireClient(player, string.format("Cargo Delivered at %s! +$%d", zone.Name, payout), "success")
			return
		end
	end
end)

RunService.Heartbeat:Connect(function(dt: number)
	for _, pc in pairs(PlayerConvoys) do
		local leadChassis = pc.Model.PrimaryPart
		if not leadChassis then continue end

		local lastCF = pc.TrailHistory[1]
		if not lastCF or (leadChassis.Position - lastCF.Position).Magnitude > 3.5 then
			table.insert(pc.TrailHistory, 1, leadChassis.CFrame)
			if #pc.TrailHistory > 80 then table.remove(pc.TrailHistory) end
		end

		for i = 2, #pc.Units do
			local escort = pc.Units[i]
			local trailIdx = math.min(#pc.TrailHistory, (i - 1) * 7 + 1)
			local targetCF = pc.TrailHistory[trailIdx]
			if escort.PrimaryPart and targetCF then
				local body = escort.PrimaryPart :: Part
				local desired = targetCF * CFrame.new(0, body.Size.Y * 0.5 - 1.2, 0)
				body.CFrame = body.CFrame:Lerp(desired, math.clamp(dt * 10, 0, 1))
				local cab = escort:FindFirstChild("Cabin") :: Part?
				if cab then cab.CFrame = body.CFrame * CFrame.new(0, body.Size.Y * 0.5, 0) end
				local trim = escort:FindFirstChild("Trim") :: Part?
				if trim then trim.CFrame = body.CFrame * CFrame.new(0, body.Size.Y * 0.35, 0) end
			end
		end
	end

	if #AIConvoys < 3 then
		local factions = { "vanguard", "syndicate", "aether" }
		local fId = factions[math.random(1, #factions)]
		local fColor = SharedConfig.Factions[fId].Color
		local aiModel = Instance.new("Model")
		aiModel.Name = "AIRival_" .. fId .. "_" .. math.random(100, 999)
		aiModel:SetAttribute("Faction", fId)
		aiModel:SetAttribute("IsRivalConvoy", true)
		aiModel.Parent = Workspace

		local startPt = SharedConfig.AIPatrolPoints[math.random(1, #SharedConfig.AIPatrolPoints)]
		local hull = Instance.new("Part")
		hull.Name = "RivalHull"
		hull.Size = Vector3.new(9.5, 5.6, 20)
		hull.Color = Color3.fromRGB(36, 42, 56)
		hull.Material = Enum.Material.Metal
		hull.Anchored = true
		hull.Position = startPt
		hull.Parent = aiModel
		aiModel.PrimaryPart = hull

		local neon = Instance.new("Part")
		neon.Size = Vector3.new(9.8, 0.8, 18)
		neon.Color = fColor
		neon.Material = Enum.Material.Neon
		neon.Anchored = true
		neon.CanCollide = false
		neon.Parent = aiModel

		aiModel:SetAttribute("HP", 600)
		table.insert(AIConvoys, {
			Id = aiModel.Name, Faction = fId, Size = 3, HP = 600, MaxHP = 600,
			Model = aiModel, PrimaryPart = hull, WaypointIndex = 1, Progress = 0,
		})
	end

	local pts = SharedConfig.AIPatrolPoints
	for i = #AIConvoys, 1, -1 do
		local ai = AIConvoys[i]
		local curHP = ai.Model:GetAttribute("HP") :: number?
		if not ai.Model.Parent or (curHP and curHP <= 0) then
			if ai.Model.Parent then ai.Model:Destroy() end
			table.remove(AIConvoys, i)
			continue
		end
		local a = pts[ai.WaypointIndex]
		local nextIdx = (ai.WaypointIndex % #pts) + 1
		local b = pts[nextIdx]
		local seg = math.max((b - a).Magnitude, 1)
		ai.Progress += (44 * dt) / seg
		if ai.Progress >= 1 then ai.Progress -= 1; ai.WaypointIndex = nextIdx end
		local pos = a:Lerp(b, ai.Progress)
		ai.PrimaryPart.CFrame = CFrame.lookAt(pos, Vector3.new(b.X, pos.Y, b.Z))
		for _, ch in ipairs(ai.Model:GetChildren()) do
			if ch:IsA("BasePart") and ch ~= ai.PrimaryPart then
				ch.CFrame = ai.PrimaryPart.CFrame * CFrame.new(0, 2, 0)
			end
		end
	end
end)
`,
  },
  {
    id: 'property_service',
    name: 'PropertyService',
    robloxClass: 'Script',
    servicePath: 'ServerScriptService/Systems/PropertyService',
    category: 'ServerScriptService',
    summary:
      'Manages ownership and walk-in Level 1–5 physical interiors for all 12 existing city buildings.',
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
local UpgradePlayerBase = Remotes:WaitForChild("UpgradePlayerBase") :: RemoteEvent
local SetSpawnPoint = Remotes:WaitForChild("SetSpawnPoint") :: RemoteEvent
local ServerToast = Remotes:WaitForChild("ServerToast") :: RemoteEvent

local PropertyLookup: { [string]: any } = {}
for _, p in ipairs(SharedConfig.Properties) do
	PropertyLookup[p.Id] = p
end

local function updatePropertyOwnershipAndInterior(propModel: Model, ownerName: string, factionId: string, level: number)
	local faction = SharedConfig.Factions[factionId]
	local color = if faction then faction.Color else Color3.fromRGB(148, 163, 184)

	for _, desc in ipairs(propModel:GetDescendants()) do
		if desc:IsA("BasePart") and (desc.Name == "PlotNeonTrim" or desc.Name == "RoofBeacon") then
			desc.Color = color
		end
	end

	local interiorFolder = propModel:FindFirstChild("Interior")
	if interiorFolder then
		for lv = 1, 5 do
			local tierFolder = interiorFolder:FindFirstChild("Level_" .. lv)
			if tierFolder then
				for _, item in ipairs(tierFolder:GetDescendants()) do
					if item:IsA("BasePart") then
						item.Transparency = if level >= lv then 0 else 1
						item.CanCollide = level >= lv
					elseif item:IsA("PointLight") then
						item.Enabled = level >= lv
					end
				end
			end
		end
	end

	local terminal = propModel:FindFirstChild("ClaimTerminal") or propModel:FindFirstChild("PlotPad")
	local bb = terminal and terminal:FindFirstChild("StatusGui")
	if bb then
		local sub = bb:FindFirstChild("Frame") and (bb.Frame :: Frame):FindFirstChild("Subtitle") :: TextLabel?
		if sub then
			sub.TextColor3 = color
			sub.Text = if level > 0
				then string.format("OWNER: %s · INTERIOR LV %d", ownerName, level)
				else string.format("FOR SALE · $%d", PropertyLookup[propModel.Name].BaseCost)
		end
		local prompt = terminal:FindFirstChild("ManagePrompt") :: ProximityPrompt?
		if prompt then
			prompt.ActionText = if level > 0 then string.format("Upgrade Interior (Lv %d)", level + 1) else "Claim Building"
		end
	end
end

local function handleBuyOrUpgrade(player: Player, propertyId: string)
	local DataAPI = _G.IroncrownData
	local profile = DataAPI and DataAPI.GetProfile(player)
	local propDef = PropertyLookup[propertyId]
	if not profile or not propDef then return end

	local currentLv = profile.OwnedProperties[propertyId] or 0
	if currentLv >= propDef.MaxLevel then
		ServerToast:FireClient(player, propDef.Name .. " interior is Max Level 5!", "warn")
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
	DataAPI.AddInfluence(player, 30 * newLv)
	DataAPI.SyncClient(player)

	local cityMap = Workspace:FindFirstChild("CityMap")
	local propsFolder = cityMap and cityMap:FindFirstChild("Properties")
	local propModel = propsFolder and propsFolder:FindFirstChild(propertyId) :: Model?
	if propModel then
		propModel:SetAttribute("OwnerUserId", player.UserId)
		propModel:SetAttribute("OwnerFaction", profile.Faction)
		propModel:SetAttribute("Level", newLv)
		updatePropertyOwnershipAndInterior(propModel, player.Name, profile.Faction, newLv)
	end

	ServerToast:FireClient(player, string.format("%s upgraded to Interior Level %d!", propDef.Name, newLv), "success")
end

local PropertyAPI = {}
function PropertyAPI.RestorePlayerBase(player: Player, profile: any)
	local cityMap = Workspace:FindFirstChild("CityMap")
	local pBase = cityMap and cityMap:FindFirstChild("PlayerBase") :: Model?
	if not pBase then return end
	local lv = math.clamp(tonumber(profile.BaseLevel) or 1, 1, 5)
	local levelsFolder = pBase:FindFirstChild("BaseLevels")
	if levelsFolder then
		for tier = 2, 5 do
			local f = levelsFolder:FindFirstChild("Level_" .. tier)
			if f then
				for _, desc in ipairs(f:GetDescendants()) do
					if desc:IsA("BasePart") then
						desc.Transparency = if lv >= tier then 0 else 1
						desc.CanCollide = lv >= tier
					end
				end
			end
		end
	end
	local term = pBase:FindFirstChild("BaseTerminal")
	local prompt = term and term:FindFirstChild("BaseUpgradePrompt") :: ProximityPrompt?
	if prompt then
		if lv >= 5 then
			prompt.ActionText = "Personal Base Max Lv 5"
			prompt.ObjectText = "Sovereign Ironcrown Citadel"
		else
			local nextTier = SharedConfig.PlayerBaseTiers[lv + 1]
			prompt.ActionText = string.format("Upgrade Base to Lv %d ($%d)", lv + 1, nextTier.Cost)
			prompt.ObjectText = nextTier.Name
		end
	end
end

local function handleUpgradeBase(player: Player)
	local DataAPI = _G.IroncrownData
	local profile = DataAPI and DataAPI.GetProfile(player)
	if not profile then return end
	local curLv = math.clamp(tonumber(profile.BaseLevel) or 1, 1, 5)
	if curLv >= 5 then
		ServerToast:FireClient(player, "Personal Base is already Max Level 5!", "warn")
		return
	end
	local nextTier = SharedConfig.PlayerBaseTiers[curLv + 1]
	if not DataAPI.SpendCash(player, nextTier.Cost) then
		ServerToast:FireClient(player, string.format("Need $%d for Base Lv %d.", nextTier.Cost, curLv + 1), "warn")
		return
	end
	profile.BaseLevel = curLv + 1
	DataAPI.AddInfluence(player, 40 * profile.BaseLevel)
	DataAPI.SyncClient(player)
	PropertyAPI.RestorePlayerBase(player, profile)
	ServerToast:FireClient(player, string.format("Personal Base upgraded to Lv %d: %s!", profile.BaseLevel, nextTier.Name), "gold")
end

function PropertyAPI.RestorePlayerProperties(player: Player, profile: any)
	local cityMap = Workspace:FindFirstChild("CityMap")
	local propsFolder = cityMap and cityMap:FindFirstChild("Properties")
	if not propsFolder then return end
	for propId, lv in pairs(profile.OwnedProperties or {}) do
		local propModel = propsFolder:FindFirstChild(propId) :: Model?
		if propModel and lv > 0 then
			propModel:SetAttribute("OwnerUserId", player.UserId)
			propModel:SetAttribute("OwnerFaction", profile.Faction)
			propModel:SetAttribute("Level", lv)
			updatePropertyOwnershipAndInterior(propModel, player.Name, profile.Faction, lv)
		end
	end
end
_G.IroncrownProperty = PropertyAPI

task.defer(function()
	local cityMap = Workspace:WaitForChild("CityMap")
	local propsFolder = cityMap:WaitForChild("Properties")
	for _, propModel in ipairs(propsFolder:GetChildren()) do
		local pad = propModel:FindFirstChild("ClaimTerminal") or propModel:FindFirstChild("PlotPad")
		local prompt = pad and pad:FindFirstChild("ManagePrompt") :: ProximityPrompt?
		if prompt then
			prompt.Triggered:Connect(function(player: Player)
				handleBuyOrUpgrade(player, propModel.Name)
			end)
		end
	end

	local pBase = cityMap:FindFirstChild("PlayerBase")
	local bTerm = pBase and pBase:FindFirstChild("BaseTerminal")
	if bTerm then
		local prompt = Instance.new("ProximityPrompt")
		prompt.Name = "BaseUpgradePrompt"
		prompt.ActionText = "Upgrade Base to Lv 2 ($4500)"
		prompt.ObjectText = "Personal Command Base"
		prompt.HoldDuration = 0.35
		prompt.MaxActivationDistance = 24
		prompt.Parent = bTerm
		prompt.Triggered:Connect(function(player: Player)
			handleUpgradeBase(player)
		end)
	end
end)

UpgradePlayerBase.OnServerEvent:Connect(handleUpgradeBase)
SetSpawnPoint.OnServerEvent:Connect(function(player: Player, mode: string)
	if mode ~= "personal" and mode ~= "faction" then return end
	local DataAPI = _G.IroncrownData
	local profile = DataAPI and DataAPI.GetProfile(player)
	if not profile then return end
	profile.SpawnMode = mode
	DataAPI.SyncClient(player)
	local label = if mode == "faction" then "Faction Base HQ" else "Personal Base"
	ServerToast:FireClient(player, "Active Spawn set to " .. label, "info")
end)

BuyOrUpgradeProperty.OnServerEvent:Connect(handleBuyOrUpgrade)

CollectPropertyVault.OnServerEvent:Connect(function(player: Player)
	local DataAPI = _G.IroncrownData
	local profile = DataAPI and DataAPI.GetProfile(player)
	if not profile then return end

	local collected = 0
	for id, amt in pairs(profile.PropertyVaults) do
		collected += amt
		profile.PropertyVaults[id] = 0
	end

	if collected > 0 then
		DataAPI.AddCash(player, collected)
		ServerToast:FireClient(player, string.format("Collected $%d from building vaults!", collected), "success")
	else
		DataAPI.SyncClient(player)
	end
end)

task.spawn(function()
	while true do
		task.wait(SharedConfig.PASSIVE_TICK_SECONDS)
		local DataAPI = _G.IroncrownData
		if not DataAPI then continue end
		for _, player in ipairs(Players:GetPlayers()) do
			local profile = DataAPI.GetProfile(player)
			if not profile then continue end
			local vipMult = if profile.Passes.VIPCrown then 2 else 1
			local magnateMult = if profile.Passes.RealEstateMagnate then 1.25 else 1
			local hasAuto = profile.Passes.AutoCollector == true
			local tickTotal = 0
			for propId, lv in pairs(profile.OwnedProperties) do
				local def = PropertyLookup[propId]
				if def and lv > 0 then
					local earned = math.floor(def.IncomePerTick * (1 + (lv - 1) * 0.65) * vipMult * magnateMult)
					if hasAuto then
						tickTotal += earned
					else
						profile.PropertyVaults[propId] = (profile.PropertyVaults[propId] or 0) + earned
					end
				end
			end
			local baseTier = SharedConfig.PlayerBaseTiers[math.clamp(tonumber(profile.BaseLevel) or 1, 1, 5)]
			local baseIncome = if baseTier then math.floor(baseTier.Income * vipMult) else 0
			if hasAuto then
				tickTotal += baseIncome
			else
				profile.PropertyVaults.__personal_base = (profile.PropertyVaults.__personal_base or 0) + baseIncome
			end
			if hasAuto and tickTotal > 0 then
				profile.Cash += tickTotal
			end
			DataAPI.SyncClient(player)
		end
	end
end)
`,
  },
  {
    id: 'weapon_service',
    name: 'WeaponService',
    robloxClass: 'Script',
    servicePath: 'ServerScriptService/Systems/WeaponService',
    category: 'ServerScriptService',
    summary:
      'Constructs multi-part realistic firearm Tools (receiver, grip, mag, handguard, barrel, suppressor/muzzle brake, optics, tactical stock) with server raycast ballistics.',
    source: `--!strict
-- ServerScriptService/Systems/WeaponService.server.luau
local Players = game:GetService("Players")
local Workspace = game:GetService("Workspace")
local Debris = game:GetService("Debris")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Modules = ReplicatedStorage:WaitForChild("Modules")
local SharedConfig = require(Modules:WaitForChild("SharedConfig"))
local Remotes = ReplicatedStorage:WaitForChild("Remotes")

local FireWeapon = Remotes:WaitForChild("FireWeapon") :: RemoteEvent
local BuyWeapon = Remotes:WaitForChild("BuyWeapon") :: RemoteEvent
local EquipWeapon = Remotes:WaitForChild("EquipWeapon") :: RemoteEvent
local ServerToast = Remotes:WaitForChild("ServerToast") :: RemoteEvent

local LastShotAt: { [Player]: number } = {}
local WeaponAPI = {}

local function addGunPart(tool: Tool, handle: Part, name: string, size: Vector3, offset: CFrame, color: Color3, mat: Enum.Material, shape: Enum.PartType?): Part
	local p = Instance.new("Part")
	p.Name = name
	p.Size = size
	p.Color = color
	p.Material = mat
	if shape then p.Shape = shape end
	p.CanCollide = false
	p.CFrame = handle.CFrame * offset
	p.Parent = tool

	local w = Instance.new("WeldConstraint")
	w.Part0 = handle
	w.Part1 = p
	w.Parent = handle
	return p
end

-- Realistic Multi-Part Weapon Builder (Receiver, Pistol Grip, Mag, Barrel, Shroud, Optic, Stock)
local function createWeaponTool(weaponId: string): Tool
	local w = SharedConfig.Weapons[weaponId]
	local tool = Instance.new("Tool")
	tool.Name = w.Name
	tool:SetAttribute("WeaponId", weaponId)
	tool.RequiresHandle = true

	local handle = Instance.new("Part")
	handle.Name = "Handle"
	handle.Size = Vector3.new(0.28, 0.72, 0.36)
	handle.Color = Color3.fromRGB(22, 26, 32)
	handle.Material = Enum.Material.SmoothPlastic
	handle.Parent = tool

	local gunMetal = Color3.fromRGB(40, 45, 54)
	local darkPolymer = Color3.fromRGB(24, 28, 34)
	local tanFDE = Color3.fromRGB(168, 146, 110)

	if w.Shape == "pistol" then
		-- G19 Tactical 9mm: Machined Slide, Optic Dot, Under-rail Flashlight, Suppressor
		addGunPart(tool, handle, "Slide", Vector3.new(0.30, 0.32, 1.38), CFrame.new(0, 0.45, -0.35), gunMetal, Enum.Material.Metal)
		addGunPart(tool, handle, "TriggerGuard", Vector3.new(0.14, 0.24, 0.42), CFrame.new(0, 0.16, -0.25), darkPolymer, Enum.Material.SmoothPlastic)
		addGunPart(tool, handle, "TacLight", Vector3.new(0.24, 0.22, 0.58), CFrame.new(0, 0.16, -0.68), darkPolymer, Enum.Material.SmoothPlastic)
		addGunPart(tool, handle, "RedDotOptic", Vector3.new(0.24, 0.18, 0.34), CFrame.new(0, 0.68, -0.20), w.Color, Enum.Material.Neon)
		addGunPart(tool, handle, "Suppressor", Vector3.new(0.20, 0.20, 0.72), CFrame.new(0, 0.44, -1.24) * CFrame.Angles(0, math.rad(90), 0), Color3.fromRGB(15, 18, 22), Enum.Material.Metal, Enum.PartType.Cylinder)
	elseif w.Shape == "rotary" then
		-- M134 Vulcan 6-Barrel Rotary Cannon + Clamps & Ammo Chute
		addGunPart(tool, handle, "MotorHousing", Vector3.new(0.95, 0.95, 1.85), CFrame.new(0, 0.45, -0.4) * CFrame.Angles(0, math.rad(90), 0), gunMetal, Enum.Material.Metal, Enum.PartType.Cylinder)
		for b = 1, 6 do
			local ang = (b / 6) * math.pi * 2
			local bx = math.cos(ang) * 0.28
			local by = math.sin(ang) * 0.28 + 0.45
			addGunPart(tool, handle, "RotaryBarrel_" .. b, Vector3.new(0.12, 0.12, 2.7), CFrame.new(bx, by, -2.1) * CFrame.Angles(0, math.rad(90), 0), Color3.fromRGB(70, 78, 90), Enum.Material.Metal, Enum.PartType.Cylinder)
		end
		addGunPart(tool, handle, "BarrelClamp", Vector3.new(0.75, 0.75, 0.24), CFrame.new(0, 0.45, -3.1) * CFrame.Angles(0, math.rad(90), 0), darkPolymer, Enum.Material.Metal, Enum.PartType.Cylinder)
		addGunPart(tool, handle, "AmmoDrum", Vector3.new(0.88, 0.92, 0.92), CFrame.new(0.50, 0.05, -0.2), Color3.fromRGB(63, 71, 54), Enum.Material.Metal)
	else
		-- Rifles, Carbines, SMGs, .50 Cal Sniper
		local isTan = (w.Shape == "battle_rifle")
		local bodyCol = if isTan then tanFDE else gunMetal
		local barrelLen = if w.Shape == "sniper" then 3.2 elseif w.Shape == "smg" then 1.2 else 2.1

		addGunPart(tool, handle, "UpperReceiver", Vector3.new(0.32, 0.42, 1.55), CFrame.new(0, 0.48, -0.32), bodyCol, Enum.Material.Metal)
		addGunPart(tool, handle, "PicatinnyRail", Vector3.new(0.20, 0.10, 1.48), CFrame.new(0, 0.72, -0.36), darkPolymer, Enum.Material.Metal)
		addGunPart(tool, handle, "Handguard", Vector3.new(0.34, 0.36, barrelLen * 0.68), CFrame.new(0, 0.48, -1.1 - barrelLen * 0.22), bodyCol, Enum.Material.DiamondPlate)
		addGunPart(tool, handle, "Foregrip", Vector3.new(0.20, 0.48, 0.24), CFrame.new(0, 0.16, -1.55), darkPolymer, Enum.Material.SmoothPlastic)
		addGunPart(tool, handle, "Barrel", Vector3.new(0.16, 0.16, barrelLen), CFrame.new(0, 0.49, -1.1 - barrelLen * 0.45) * CFrame.Angles(0, math.rad(90), 0), Color3.fromRGB(28, 32, 38), Enum.Material.Metal, Enum.PartType.Cylinder)
		addGunPart(tool, handle, "Magazine", Vector3.new(0.24, 0.85, 0.42), CFrame.new(0, 0.02, -0.68) * CFrame.Angles(math.rad(-14), 0, 0), darkPolymer, Enum.Material.SmoothPlastic)
		addGunPart(tool, handle, "TacticalStock", Vector3.new(0.28, 0.56, 1.15), CFrame.new(0, 0.40, 0.98), darkPolymer, Enum.Material.SmoothPlastic)
		-- Optical Sight + Glowing Glass Objective Lens
		local scopeLen = if w.Shape == "sniper" then 1.28 else 0.58
		addGunPart(tool, handle, "OpticScope", Vector3.new(0.26, 0.28, scopeLen), CFrame.new(0, 0.86, -0.28), Color3.fromRGB(18, 20, 26), Enum.Material.Metal)
		addGunPart(tool, handle, "OpticLens", Vector3.new(0.20, 0.20, 0.08), CFrame.new(0, 0.86, -0.28 - scopeLen * 0.52), w.Color, Enum.Material.Neon)
		if w.Shape == "sniper" then
			addGunPart(tool, handle, "MuzzleBrake", Vector3.new(0.36, 0.26, 0.56), CFrame.new(0, 0.49, -1.1 - barrelLen), gunMetal, Enum.Material.Metal)
			addGunPart(tool, handle, "BipodL", Vector3.new(0.10, 0.72, 0.10), CFrame.new(-0.26, 0.05, -2.55) * CFrame.Angles(0, 0, math.rad(-20)), gunMetal, Enum.Material.Metal)
			addGunPart(tool, handle, "BipodR", Vector3.new(0.10, 0.72, 0.10), CFrame.new(0.26, 0.05, -2.55) * CFrame.Angles(0, 0, math.rad(20)), gunMetal, Enum.Material.Metal)
		end
	end

	return tool
end

function WeaponAPI.SyncPlayerTools(player: Player)
	local DataAPI = _G.IroncrownData
	local profile = DataAPI and DataAPI.GetProfile(player)
	if not profile then return end
	local backpack = player:FindFirstChildOfClass("Backpack")
	if not backpack then return end

	for wpnId, unlocked in pairs(profile.UnlockedWeapons) do
		if unlocked and SharedConfig.Weapons[wpnId] then
			local wName = SharedConfig.Weapons[wpnId].Name
			local hasInBag = backpack:FindFirstChild(wName)
			local hasEquipped = player.Character and player.Character:FindFirstChild(wName)
			if not hasInBag and not hasEquipped then
				createWeaponTool(wpnId).Parent = backpack
			end
		end
	end
end

_G.IroncrownWeapons = WeaponAPI

Players.PlayerAdded:Connect(function(player: Player)
	player.CharacterAdded:Connect(function()
		task.wait(0.3)
		WeaponAPI.SyncPlayerTools(player)
	end)
end)

local function spawnBulletTracer(origin: Vector3, hitPos: Vector3, color: Color3)
	local dist = (hitPos - origin).Magnitude
	local beam = Instance.new("Part")
	beam.Name = "BulletTracer"
	beam.Size = Vector3.new(0.2, 0.2, dist)
	beam.CFrame = CFrame.lookAt((origin + hitPos) / 2, hitPos)
	beam.Color = color
	beam.Material = Enum.Material.Neon
	beam.Anchored = true
	beam.CanCollide = false
	beam.Parent = Workspace
	Debris:AddItem(beam, 0.09)
end

BuyWeapon.OnServerEvent:Connect(function(player: Player, weaponId: string)
	local DataAPI = _G.IroncrownData
	local profile = DataAPI and DataAPI.GetProfile(player)
	local w = SharedConfig.Weapons[weaponId]
	if not profile or not w then return end

	if profile.UnlockedWeapons[weaponId] then
		profile.EquippedWeapon = weaponId
		DataAPI.SyncClient(player)
		WeaponAPI.SyncPlayerTools(player)
		return
	end

	if not DataAPI.SpendCash(player, w.Cost) then
		ServerToast:FireClient(player, string.format("Need $%d for %s.", w.Cost, w.Name), "warn")
		return
	end

	profile.UnlockedWeapons[weaponId] = true
	profile.EquippedWeapon = weaponId
	DataAPI.SyncClient(player)
	WeaponAPI.SyncPlayerTools(player)
	ServerToast:FireClient(player, "Purchased & Equipped " .. w.Name .. "!", "success")
end)

EquipWeapon.OnServerEvent:Connect(function(player: Player, weaponId: string)
	local DataAPI = _G.IroncrownData
	local profile = DataAPI and DataAPI.GetProfile(player)
	if not profile or not profile.UnlockedWeapons[weaponId] then return end
	profile.EquippedWeapon = weaponId
	DataAPI.SyncClient(player)
end)

FireWeapon.OnServerEvent:Connect(function(player: Player, weaponId: string, origin: Vector3, aimPoint: Vector3)
	if typeof(origin) ~= "Vector3" or typeof(aimPoint) ~= "Vector3" then return end
	local DataAPI = _G.IroncrownData
	local profile = DataAPI and DataAPI.GetProfile(player)
	local w = SharedConfig.Weapons[weaponId]
	if not profile or not w or not profile.UnlockedWeapons[weaponId] then return end

	local now = os.clock()
	if LastShotAt[player] and now - LastShotAt[player] < w.FireRate * 0.85 then return end
	LastShotAt[player] = now

	local dir = (aimPoint - origin)
	if dir.Magnitude < 0.01 then return end
	local rayDir = dir.Unit * w.Range

	local params = RaycastParams.new()
	params.FilterType = Enum.RaycastFilterType.Exclude
	if player.Character then params.FilterDescendantsInstances = { player.Character } end

	local result = Workspace:Raycast(origin, rayDir, params)
	local endPos = if result then result.Position else origin + rayDir
	spawnBulletTracer(origin, endPos, w.Color)

	if not result or not result.Instance then return end

	local dmgMult = if profile.Passes.RailgunArsenal then 1.35 else 1.0
	local dmg = math.floor(w.Damage * dmgMult)

	local model = result.Instance:FindFirstAncestorOfClass("Model")
	if model and model:GetAttribute("IsRivalConvoy") then
		local hp = (model:GetAttribute("HP") :: number?) or 0
		hp -= dmg
		model:SetAttribute("HP", hp)
		if hp <= 0 then
			local bounty = math.floor(3200 * (if profile.Faction == "aether" then 1.25 else 1.0))
			profile.RivalsDestroyed += 1
			DataAPI.AddCash(player, bounty)
			DataAPI.AddInfluence(player, 45)
			ServerToast:FireClient(player, string.format("Rival Patrol Destroyed! +$%d & +45 Influence", bounty), "gold")
		end
		return
	end

	local hum = model and model:FindFirstChildOfClass("Humanoid")
	if hum and hum.Health > 0 then
		hum:TakeDamage(dmg)
		if hum.Health <= 0 then
			DataAPI.AddCash(player, 750)
			DataAPI.AddInfluence(player, 15)
		end
	end
end)
`,
  },
  {
    id: 'faction_service',
    name: 'FactionService',
    robloxClass: 'Script',
    servicePath: 'ServerScriptService/Systems/FactionService',
    category: 'ServerScriptService',
    summary:
      'Manages 3 rival factions, city dominance scoreboards, 2x server cargo rush events, and mercenary strikes.',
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

local FactionScores = { vanguard = 360, syndicate = 330, aether = 310 }
local FactionAPI = {}

function FactionAPI.TriggerServerRush(buyer: Player, durationSeconds: number)
	_G.IroncrownServerRushUntil = os.time() + durationSeconds
	for _, p in ipairs(Players:GetPlayers()) do
		ServerToast:FireClient(p, string.format("%s activated 2X SERVER CARGO RUSH (15m)!", buyer.Name), "gold")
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
	ServerToast:FireClient(player, "Mercenary Strike cleared rival sector! +250 Influence & +$35,000", "gold")
end

_G.IroncrownFaction = FactionAPI

SwitchFaction.OnServerEvent:Connect(function(player: Player, factionId: string)
	if not SharedConfig.Factions[factionId] then return end
	local DataAPI = _G.IroncrownData
	local profile = DataAPI and DataAPI.GetProfile(player)
	if not profile then return end
	profile.Faction = factionId
	DataAPI.SyncClient(player)
	ServerToast:FireClient(player, "Allegiance switched to " .. SharedConfig.Factions[factionId].Name, "info")
end)

task.spawn(function()
	while true do
		task.wait(10)
		FactionStateSync:FireAllClients(FactionScores, _G.IroncrownServerRushUntil or 0)
	end
end)
`,
  },
  {
    id: 'monetization_service',
    name: 'MonetizationService',
    robloxClass: 'Script',
    servicePath: 'ServerScriptService/Monetization/MonetizationService',
    category: 'ServerScriptService',
    summary:
      'MarketplaceService GamePass verification and idempotent ProcessReceipt handler for all 6 Developer Products.',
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
	purchaseHistoryStore = DataStoreService:GetDataStore("Ironcrown_Receipts_v3")
end)

local function syncPlayerPasses(player: Player)
	local DataAPI = _G.IroncrownData
	local profile = DataAPI and DataAPI.GetProfile(player)
	if not profile then return end

	for passKey, passInfo in pairs(SharedConfig.GamePasses) do
		local ok, owns = pcall(function()
			return MarketplaceService:UserOwnsGamePassAsync(player.UserId, passInfo.Id)
		end)
		if ok and owns then profile.Passes[passKey] = true end
	end
	DataAPI.SyncClient(player)
end

Players.PlayerAdded:Connect(function(player: Player)
	task.delay(1.5, function()
		if player.Parent == Players then syncPlayerPasses(player) end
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

local ProductHandlers: { [number]: (Player) -> () } = {
	[SharedConfig.DeveloperProducts.InstantMaxConvoy.Id] = function(player: Player)
		if _G.IroncrownConvoy then _G.IroncrownConvoy.SpawnPremiumConvoy(player) end
	end,
	[SharedConfig.DeveloperProducts.ServerConvoyRush.Id] = function(player: Player)
		if _G.IroncrownFaction then _G.IroncrownFaction.TriggerServerRush(player, 900) end
	end,
	[SharedConfig.DeveloperProducts.Warchest250k.Id] = function(player: Player)
		if _G.IroncrownData then _G.IroncrownData.AddCash(player, 250000) end
	end,
	[SharedConfig.DeveloperProducts.Treasury1500k.Id] = function(player: Player)
		if _G.IroncrownData then _G.IroncrownData.AddCash(player, 1500000) end
	end,
	[SharedConfig.DeveloperProducts.MercenaryStrike.Id] = function(player: Player)
		if _G.IroncrownFaction then _G.IroncrownFaction.DeployMercenaryStrike(player) end
	end,
	[SharedConfig.DeveloperProducts.UpgradeOverdrive.Id] = function(player: Player)
		if _G.IroncrownConvoy then _G.IroncrownConvoy.GrantOverdriveUpgrade(player) end
	end,
}

MarketplaceService.ProcessReceipt = function(receiptInfo)
	local player = Players:GetPlayerByUserId(receiptInfo.PlayerId)
	if not player then return Enum.ProductPurchaseDecision.NotProcessedYet end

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
	if not handler then return Enum.ProductPurchaseDecision.NotProcessedYet end
	local okGrant = pcall(handler, player)
	if not okGrant then return Enum.ProductPurchaseDecision.NotProcessedYet end

	if purchaseHistoryStore then
		pcall(function()
			(purchaseHistoryStore :: DataStore):SetAsync(receiptKey, true)
		end)
	end
	return Enum.ProductPurchaseDecision.PurchaseGranted
end
`,
  },
  {
    id: 'client_hud',
    name: 'IroncrownClient',
    robloxClass: 'LocalScript',
    servicePath: 'StarterPlayer/StarterPlayerScripts/IroncrownClient',
    category: 'StarterPlayerScripts',
    summary:
      'Minimal uncluttered tactical HUD: slim top metric strip, collapsible Garage/Guns/Buildings/Factions/Shop menu [M], speedometer, and weapon ammo HUD.',
    source: `--!strict
-- StarterPlayer/StarterPlayerScripts/IroncrownClient.client.luau
local Players = game:GetService("Players")
local UserInputService = game:GetService("UserInputService")
local RunService = game:GetService("RunService")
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
local BuyVehicle = Remotes:WaitForChild("BuyVehicle") :: RemoteEvent
local VehicleBoost = Remotes:WaitForChild("VehicleBoost") :: RemoteEvent
local CompleteDelivery = Remotes:WaitForChild("CompleteDelivery") :: RemoteEvent
local BuyOrUpgradeProperty = Remotes:WaitForChild("BuyOrUpgradeProperty") :: RemoteEvent
local CollectPropertyVault = Remotes:WaitForChild("CollectPropertyVault") :: RemoteEvent
local SwitchFaction = Remotes:WaitForChild("SwitchFaction") :: RemoteEvent
local FireWeapon = Remotes:WaitForChild("FireWeapon") :: RemoteEvent
local BuyWeapon = Remotes:WaitForChild("BuyWeapon") :: RemoteEvent
local UpgradePlayerBase = Remotes:WaitForChild("UpgradePlayerBase") :: RemoteEvent
local SetSpawnPoint = Remotes:WaitForChild("SetSpawnPoint") :: RemoteEvent
local ServerToast = Remotes:WaitForChild("ServerToast") :: RemoteEvent

local CurrentProfile: any = nil
local ActiveTab: string = "garage"
local DrawerOpen: boolean = false
local CurrentAmmo: number = 17

local screenGui = Instance.new("ScreenGui")
screenGui.Name = "IroncrownTacticalHUD"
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

-- Uncluttered Slim Top Strip
local topBar = Instance.new("Frame")
topBar.Size = UDim2.new(0, 680, 0, 44)
topBar.Position = UDim2.new(0.5, -340, 0, 10)
topBar.BackgroundColor3 = Color3.fromRGB(10, 15, 26)
topBar.BackgroundTransparency = 0.08
topBar.Parent = screenGui
round(topBar, 10)
stroke(topBar, Color3.fromRGB(45, 60, 88), 1.2)

local statsLabel = Instance.new("TextLabel")
statsLabel.Size = UDim2.new(1, -245, 1, 0)
statsLabel.Position = UDim2.fromOffset(14, 0)
statsLabel.BackgroundTransparency = 1
statsLabel.TextColor3 = Color3.fromRGB(248, 250, 252)
statsLabel.Font = Enum.Font.GothamBold
statsLabel.TextSize = 13
statsLabel.TextXAlignment = Enum.TextXAlignment.Left
statsLabel.Text = "$0  ·  Power 0  ·  Vaults $0"
statsLabel.Parent = topBar

local menuBtn = Instance.new("TextButton")
menuBtn.Size = UDim2.new(0, 110, 0, 30)
menuBtn.Position = UDim2.new(1, -230, 0.5, -15)
menuBtn.BackgroundColor3 = Color3.fromRGB(30, 41, 59)
menuBtn.TextColor3 = Color3.fromRGB(226, 232, 240)
menuBtn.Font = Enum.Font.GothamBold
menuBtn.TextSize = 12
menuBtn.Text = "Menu [M]"
menuBtn.Parent = topBar
round(menuBtn, 6)

local spawnBtn = Instance.new("TextButton")
spawnBtn.Size = UDim2.new(0, 108, 0, 30)
spawnBtn.Position = UDim2.new(1, -114, 0.5, -15)
spawnBtn.BackgroundColor3 = Color3.fromRGB(245, 158, 11)
spawnBtn.TextColor3 = Color3.fromRGB(15, 23, 42)
spawnBtn.Font = Enum.Font.GothamBold
spawnBtn.TextSize = 12
spawnBtn.Text = "Spawn Car"
spawnBtn.Parent = topBar
round(spawnBtn, 6)
spawnBtn.MouseButton1Click:Connect(function() DispatchConvoy:FireServer() end)

-- Dedicated Automotive Driving Cluster HUD (Bottom-Right: MPH, Gear, RPM Bar, Nitro Reserve, Lights & Drift Status)
local driveCluster = Instance.new("Frame")
driveCluster.Size = UDim2.new(0, 246, 0, 102)
driveCluster.Position = UDim2.new(1, -262, 1, -118)
driveCluster.BackgroundColor3 = Color3.fromRGB(10, 15, 26)
driveCluster.BackgroundTransparency = 0.08
driveCluster.Visible = false
driveCluster.Parent = screenGui
round(driveCluster, 12)
stroke(driveCluster, Color3.fromRGB(56, 72, 104), 1.4)

local mphLabel = Instance.new("TextLabel")
mphLabel.Size = UDim2.new(0, 96, 0, 44)
mphLabel.Position = UDim2.fromOffset(12, 8)
mphLabel.BackgroundTransparency = 1
mphLabel.TextColor3 = Color3.fromRGB(248, 250, 252)
mphLabel.Font = Enum.Font.GothamBlack
mphLabel.TextSize = 30
mphLabel.TextXAlignment = Enum.TextXAlignment.Left
mphLabel.Text = "0"
mphLabel.Parent = driveCluster

local mphSub = Instance.new("TextLabel")
mphSub.Size = UDim2.new(0, 60, 0, 16)
mphSub.Position = UDim2.fromOffset(14, 48)
mphSub.BackgroundTransparency = 1
mphSub.TextColor3 = Color3.fromRGB(148, 163, 184)
mphSub.Font = Enum.Font.GothamBold
mphSub.TextSize = 10
mphSub.TextXAlignment = Enum.TextXAlignment.Left
mphSub.Text = "MPH"
mphSub.Parent = driveCluster

local gearBadge = Instance.new("TextLabel")
gearBadge.Size = UDim2.new(0, 36, 0, 36)
gearBadge.Position = UDim2.new(1, -48, 0, 10)
gearBadge.BackgroundColor3 = Color3.fromRGB(245, 158, 11)
gearBadge.TextColor3 = Color3.fromRGB(15, 23, 42)
gearBadge.Font = Enum.Font.GothamBlack
gearBadge.TextSize = 18
gearBadge.Text = "N"
gearBadge.Parent = driveCluster
round(gearBadge, 8)

local clusterMeta = Instance.new("TextLabel")
clusterMeta.Size = UDim2.new(0, 92, 0, 20)
clusterMeta.Position = UDim2.fromOffset(100, 14)
clusterMeta.BackgroundTransparency = 1
clusterMeta.TextColor3 = Color3.fromRGB(56, 189, 248)
clusterMeta.Font = Enum.Font.GothamBold
clusterMeta.TextSize = 11
clusterMeta.TextXAlignment = Enum.TextXAlignment.Left
clusterMeta.Text = "LIGHTS ON [L]"
clusterMeta.Parent = driveCluster

local rpmBg = Instance.new("Frame")
rpmBg.Size = UDim2.new(1, -24, 0, 7)
rpmBg.Position = UDim2.fromOffset(12, 68)
rpmBg.BackgroundColor3 = Color3.fromRGB(26, 36, 56)
rpmBg.Parent = driveCluster
round(rpmBg, 4)

local rpmFill = Instance.new("Frame")
rpmFill.Size = UDim2.fromScale(0.15, 1)
rpmFill.BackgroundColor3 = Color3.fromRGB(56, 189, 248)
rpmFill.Parent = rpmBg
round(rpmFill, 4)

local nitroBg = Instance.new("Frame")
nitroBg.Size = UDim2.new(1, -24, 0, 6)
nitroBg.Position = UDim2.fromOffset(12, 82)
nitroBg.BackgroundColor3 = Color3.fromRGB(26, 36, 56)
nitroBg.Parent = driveCluster
round(nitroBg, 3)

local nitroFill = Instance.new("Frame")
nitroFill.Size = UDim2.fromScale(1, 1)
nitroFill.BackgroundColor3 = Color3.fromRGB(250, 204, 21)
nitroFill.Parent = nitroBg
round(nitroFill, 3)

-- Bottom-Center Compact Driving & Weapon Strip
local bottomHud = Instance.new("Frame")
bottomHud.Size = UDim2.new(0, 480, 0, 42)
bottomHud.Position = UDim2.new(0.5, -240, 1, -56)
bottomHud.BackgroundColor3 = Color3.fromRGB(10, 15, 26)
bottomHud.BackgroundTransparency = 0.08
bottomHud.Parent = screenGui
round(bottomHud, 10)
stroke(bottomHud, Color3.fromRGB(45, 60, 88), 1.2)

local bottomText = Instance.new("TextLabel")
bottomText.Size = UDim2.fromScale(1, 1)
bottomText.BackgroundTransparency = 1
bottomText.TextColor3 = Color3.fromRGB(226, 232, 240)
bottomText.Font = Enum.Font.GothamBold
bottomText.TextSize = 12
bottomText.Text = "G19 9mm (17) [R Reload]  ·  Space Drift · L Lights · H Horn · [M] Menu"
bottomText.Parent = bottomHud

local toastLabel = Instance.new("TextLabel")
toastLabel.Size = UDim2.new(0, 460, 0, 34)
toastLabel.Position = UDim2.new(0.5, -230, 0, 62)
toastLabel.BackgroundColor3 = Color3.fromRGB(15, 23, 42)
toastLabel.TextColor3 = Color3.fromRGB(250, 204, 21)
toastLabel.Font = Enum.Font.GothamBold
toastLabel.TextSize = 12
toastLabel.Visible = false
toastLabel.Parent = screenGui
round(toastLabel, 8)
stroke(toastLabel, Color3.fromRGB(245, 158, 11), 1.2)

ServerToast.OnClientEvent:Connect(function(msg: string)
	toastLabel.Text = msg
	toastLabel.Visible = true
	task.delay(4, function()
		if toastLabel.Text == msg then toastLabel.Visible = false end
	end)
end)

-- Collapsible Center-Bottom Drawer (keeps 3D city clear while driving!)
local panel = Instance.new("Frame")
panel.Size = UDim2.new(0, 520, 0, 340)
panel.Position = UDim2.new(0.5, -260, 1, -408)
panel.BackgroundColor3 = Color3.fromRGB(10, 15, 26)
panel.BackgroundTransparency = 0.05
panel.Visible = false
panel.Parent = screenGui
round(panel, 12)
stroke(panel, Color3.fromRGB(56, 72, 104), 1.3)

menuBtn.MouseButton1Click:Connect(function()
	DrawerOpen = not DrawerOpen
	panel.Visible = DrawerOpen
	menuBtn.Text = if DrawerOpen then "Close [M]" else "Menu [M]"
end)

local tabBar = Instance.new("Frame")
tabBar.Size = UDim2.new(1, -16, 0, 34)
tabBar.Position = UDim2.fromOffset(8, 8)
tabBar.BackgroundTransparency = 1
tabBar.Parent = panel

local tabLayout = Instance.new("UIListLayout")
tabLayout.FillDirection = Enum.FillDirection.Horizontal
tabLayout.Padding = UDim.new(0, 5)
tabLayout.Parent = tabBar

local contentScroll = Instance.new("ScrollingFrame")
contentScroll.Size = UDim2.new(1, -16, 1, -54)
contentScroll.Position = UDim2.fromOffset(8, 48)
contentScroll.BackgroundTransparency = 1
contentScroll.ScrollBarThickness = 4
contentScroll.AutomaticCanvasSize = Enum.AutomaticSize.Y
contentScroll.CanvasSize = UDim2.new(0, 0, 0, 0)
contentScroll.Parent = panel

local listLayout = Instance.new("UIListLayout")
listLayout.Padding = UDim.new(0, 6)
listLayout.Parent = contentScroll

local function addActionRow(title: string, subtitle: string, buttonText: string, btnColor: Color3, onClick: () -> ())
	local row = Instance.new("Frame")
	row.Size = UDim2.new(1, -8, 0, 56)
	row.BackgroundColor3 = Color3.fromRGB(19, 27, 46)
	row.Parent = contentScroll
	round(row, 8)

	local t = Instance.new("TextLabel")
	t.Size = UDim2.new(1, -124, 0, 24)
	t.Position = UDim2.fromOffset(10, 6)
	t.BackgroundTransparency = 1
	t.TextColor3 = Color3.fromRGB(248, 250, 252)
	t.Font = Enum.Font.GothamBold
	t.TextSize = 13
	t.TextXAlignment = Enum.TextXAlignment.Left
	t.Text = title
	t.Parent = row

	local s = Instance.new("TextLabel")
	s.Size = UDim2.new(1, -124, 0, 20)
	s.Position = UDim2.fromOffset(10, 30)
	s.BackgroundTransparency = 1
	s.TextColor3 = Color3.fromRGB(148, 163, 184)
	s.Font = Enum.Font.Gotham
	s.TextSize = 11
	s.TextXAlignment = Enum.TextXAlignment.Left
	s.Text = subtitle
	s.Parent = row

	local btn = Instance.new("TextButton")
	btn.Size = UDim2.new(0, 104, 0, 34)
	btn.Position = UDim2.new(1, -112, 0.5, -17)
	btn.BackgroundColor3 = btnColor
	btn.TextColor3 = Color3.fromRGB(15, 23, 42)
	btn.Font = Enum.Font.GothamBold
	btn.TextSize = 11
	btn.Text = buttonText
	btn.Parent = row
	round(btn, 6)
	btn.MouseButton1Click:Connect(onClick)
end

local function renderPanel()
	for _, child in ipairs(contentScroll:GetChildren()) do
		if child:IsA("Frame") then child:Destroy() end
	end
	if not CurrentProfile then return end

	if ActiveTab == "garage" then
		for _, vId in ipairs(SharedConfig.VehicleOrder) do
			local v = SharedConfig.Vehicles[vId]
			local owned = CurrentProfile.UnlockedVehicles and CurrentProfile.UnlockedVehicles[vId]
			local equipped = CurrentProfile.EquippedVehicle == vId
			addActionRow(v.Name, string.format("%s · %d MPH · %d HP", v.Category, v.MaxSpeed, v.ArmorHP), if equipped then "DRIVING" elseif owned then "Spawn" else ("$" .. v.Cost), if owned then Color3.fromRGB(6, 182, 212) else Color3.fromRGB(245, 158, 11), function()
				BuyVehicle:FireServer(vId)
			end)
		end
	elseif ActiveTab == "convoy" then
		local nextSize = math.min(6, CurrentProfile.ConvoySize + 1)
		local nextUnit = SharedConfig.ConvoyUnits[nextSize]
		addActionRow("Expand Escort Fleet", string.format("%d/6 Units · Next: %s", CurrentProfile.ConvoySize, nextUnit.Name), "$" .. nextUnit.UnlockCost, Color3.fromRGB(6, 182, 212), function()
			UpgradeConvoySize:FireServer()
		end)
		addActionRow("Twin-Turbo Engine", "Level " .. (CurrentProfile.EngineLevel or 1), "$" .. SharedConfig.GetStrengthUpgradeCost(CurrentProfile.EngineLevel or 1), Color3.fromRGB(56, 189, 248), function()
			UpgradeConvoyStat:FireServer("EngineLevel")
		end)
		addActionRow("Composite Armor", "Level " .. CurrentProfile.HullLevel, "$" .. SharedConfig.GetStrengthUpgradeCost(CurrentProfile.HullLevel), Color3.fromRGB(16, 185, 129), function()
			UpgradeConvoyStat:FireServer("HullLevel")
		end)
		addActionRow("Collect Building Vaults", "Deposit passive real estate cash", "Collect", Color3.fromRGB(245, 158, 11), function()
			CollectPropertyVault:FireServer()
		end)
	elseif ActiveTab == "guns" then
		for _, wpnId in ipairs(SharedConfig.WeaponOrder) do
			local w = SharedConfig.Weapons[wpnId]
			local owned = CurrentProfile.UnlockedWeapons and CurrentProfile.UnlockedWeapons[wpnId]
			local equipped = CurrentProfile.EquippedWeapon == wpnId
			addActionRow(w.Name, string.format("%d DMG · %d Mag · %d Studs", w.Damage, w.MagSize, w.Range), if equipped then "EQUIPPED" elseif owned then "Equip" else ("$" .. w.Cost), if owned then Color3.fromRGB(6, 182, 212) else Color3.fromRGB(245, 158, 11), function()
				BuyWeapon:FireServer(wpnId)
			end)
		end
	elseif ActiveTab == "city" then
		for _, lm in ipairs(SharedConfig.Landmarks) do
			addActionRow(lm.Name, lm.Subtitle, "Drive Here", Color3.fromRGB(16, 185, 129), function()
				DispatchConvoy:FireServer(false, lm.Position)
			end)
		end
		local baseLv = math.clamp(tonumber(CurrentProfile.BaseLevel) or 1, 1, 5)
		local nextBase = SharedConfig.PlayerBaseTiers[baseLv + 1]
		addActionRow(
			string.format("Personal Base Compound (Lv %d/5)", baseLv),
			if CurrentProfile.SpawnMode == "faction" then "Active Spawn: Faction HQ" else "Active Spawn: Personal Base",
			if nextBase then ("Up $" .. nextBase.Cost) else "MAXED",
			Color3.fromRGB(245, 158, 11),
			function() UpgradePlayerBase:FireServer() end
		)
		addActionRow(
			"Spawn Mode: Personal / Faction",
			"Toggle where your character and base convoys deploy",
			if CurrentProfile.SpawnMode == "faction" then "Use Personal" else "Use Faction",
			Color3.fromRGB(56, 189, 248),
			function()
				local nextMode = if CurrentProfile.SpawnMode == "faction" then "personal" else "faction"
				SetSpawnPoint:FireServer(nextMode)
			end
		)
		for _, prop in ipairs(SharedConfig.Properties) do
			local lv = CurrentProfile.OwnedProperties[prop.Id] or 0
			local cost = if lv == 0 then prop.BaseCost else SharedConfig.GetPropertyUpgradeCost(prop.BaseCost, lv, CurrentProfile.Passes.RealEstateMagnate == true)
			addActionRow(prop.Name, string.format("Interior Lv %d/%d · +$%d/tick", lv, prop.MaxLevel, prop.IncomePerTick), if lv == 0 then ("Buy $" .. cost) elseif lv >= prop.MaxLevel then "MAX" else ("Up $" .. cost), if lv > 0 then Color3.fromRGB(6, 182, 212) else Color3.fromRGB(245, 158, 11), function()
				BuyOrUpgradeProperty:FireServer(prop.Id)
			end)
		end
	elseif ActiveTab == "shop" then
		for id, f in pairs(SharedConfig.Factions) do
			addActionRow(f.Name, f.BonusDescription, if CurrentProfile.Faction == id then "ACTIVE" else "Join", f.Color, function()
				SwitchFaction:FireServer(id)
			end)
		end
		for _, gp in pairs(SharedConfig.GamePasses) do
			addActionRow(gp.Name, "GamePass · Permanent", gp.PriceRobux .. " R$", Color3.fromRGB(245, 158, 11), function()
				MarketplaceService:PromptGamePassPurchase(LocalPlayer, gp.Id)
			end)
		end
		for _, dp in pairs(SharedConfig.DeveloperProducts) do
			addActionRow(dp.Name, "Developer Product", dp.PriceRobux .. " R$", Color3.fromRGB(16, 185, 129), function()
				MarketplaceService:PromptProductPurchase(LocalPlayer, dp.Id)
			end)
		end
	end
end

for _, tabDef in ipairs({
	{ id = "garage", label = "Garage" },
	{ id = "convoy", label = "Fleet" },
	{ id = "guns", label = "Armory" },
	{ id = "city", label = "City" },
	{ id = "shop", label = "Robux" },
}) do
	local tBtn = Instance.new("TextButton")
	tBtn.Size = UDim2.new(0.2, -4, 1, 0)
	tBtn.BackgroundColor3 = Color3.fromRGB(24, 34, 54)
	tBtn.TextColor3 = Color3.fromRGB(248, 250, 252)
	tBtn.Font = Enum.Font.GothamBold
	tBtn.TextSize = 11
	tBtn.Text = tabDef.label
	tBtn.Parent = tabBar
	round(tBtn, 6)
	tBtn.MouseButton1Click:Connect(function()
		ActiveTab = tabDef.id
		renderPanel()
	end)
end

local mouse = LocalPlayer:GetMouse()
mouse.Button1Down:Connect(function()
	if not CurrentProfile then return end
	local char = LocalPlayer.Character
	local tool = char and char:FindFirstChildOfClass("Tool")
	if not tool then return end
	local wpnId = (tool:GetAttribute("WeaponId") :: string?) or CurrentProfile.EquippedWeapon or "wpn_glock19"
	local w = SharedConfig.Weapons[wpnId]
	if not w or CurrentAmmo <= 0 then return end
	CurrentAmmo -= 1
	local handle = tool:FindFirstChild("Handle") :: BasePart?
	local origin = if handle then handle.Position else (char:FindFirstChild("Head") :: BasePart).Position
	FireWeapon:FireServer(wpnId, origin, mouse.Hit.Position)
end)

local headlightsOn = true
local nitroReserve = 1.0

UserInputService.InputBegan:Connect(function(input, gp)
	if gp then return end
	if input.KeyCode == Enum.KeyCode.M then
		DrawerOpen = not DrawerOpen
		panel.Visible = DrawerOpen
		menuBtn.Text = if DrawerOpen then "Close [M]" else "Menu [M]"
	elseif input.KeyCode == Enum.KeyCode.LeftShift then
		VehicleBoost:FireServer()
	elseif input.KeyCode == Enum.KeyCode.L then
		headlightsOn = not headlightsOn
		local char = LocalPlayer.Character
		local hum = char and char:FindFirstChildOfClass("Humanoid")
		local seat = hum and hum.SeatPart
		if seat and seat.Parent then
			for _, desc in ipairs(seat.Parent:GetDescendants()) do
				if desc:IsA("SpotLight") and desc.Name == "HeadlightLamp" then
					desc.Enabled = headlightsOn
				elseif desc:IsA("BasePart") and desc.Name == "Headlight" then
					desc.Color = if headlightsOn then Color3.fromRGB(245, 250, 255) else Color3.fromRGB(90, 100, 118)
				end
			end
		end
	elseif input.KeyCode == Enum.KeyCode.H then
		local char = LocalPlayer.Character
		local hum = char and char:FindFirstChildOfClass("Humanoid")
		local seat = hum and hum.SeatPart
		if seat then
			local horn = Instance.new("Sound")
			horn.SoundId = "rbxassetid://138081500"
			horn.Volume = 0.6
			horn.PlaybackSpeed = 0.92
			horn.Parent = seat
			horn:Play()
			game:GetService("Debris"):AddItem(horn, 1.2)
		end
	elseif input.KeyCode == Enum.KeyCode.R and CurrentProfile then
		local w = SharedConfig.Weapons[CurrentProfile.EquippedWeapon or "wpn_glock19"]
		if w then CurrentAmmo = w.MagSize end
	end
end)

local lastDeliveryTick = 0
local currentDriveSpeed = 0
RunService.Heartbeat:Connect(function(dt: number)
	local char = LocalPlayer.Character
	local hum = char and char:FindFirstChildOfClass("Humanoid")
	local seat = hum and hum.SeatPart
	local w = CurrentProfile and SharedConfig.Weapons[CurrentProfile.EquippedWeapon or "wpn_glock19"]
	local wName = if w then w.Name else "G19 9mm"

	if seat and seat:IsA("VehicleSeat") then
		driveCluster.Visible = true
		local throttleInput = 0
		if UserInputService:IsKeyDown(Enum.KeyCode.W) or UserInputService:IsKeyDown(Enum.KeyCode.Up) then
			throttleInput += 1
		end
		if UserInputService:IsKeyDown(Enum.KeyCode.S) or UserInputService:IsKeyDown(Enum.KeyCode.Down) then
			throttleInput -= 1
		end
		if throttleInput == 0 and math.abs(seat.ThrottleFloat) > 0.05 then
			throttleInput = seat.ThrottleFloat
		end

		local steerInput = 0
		if UserInputService:IsKeyDown(Enum.KeyCode.A) or UserInputService:IsKeyDown(Enum.KeyCode.Left) then
			steerInput += 1
		end
		if UserInputService:IsKeyDown(Enum.KeyCode.D) or UserInputService:IsKeyDown(Enum.KeyCode.Right) then
			steerInput -= 1
		end
		if steerInput == 0 and math.abs(seat.SteerFloat) > 0.05 then
			steerInput = -seat.SteerFloat
		end

		local handbrake = UserInputService:IsKeyDown(Enum.KeyCode.Space) or UserInputService:IsKeyDown(Enum.KeyCode.LeftControl)
		local boosting = ((seat:GetAttribute("Boosting") == true) or UserInputService:IsKeyDown(Enum.KeyCode.LeftShift)) and nitroReserve > 0.04
		if boosting and math.abs(currentDriveSpeed) > 2 then
			nitroReserve = math.max(0, nitroReserve - dt * 0.25)
		else
			nitroReserve = math.min(1, nitroReserve + dt * 0.14)
		end

		local baseMax = (seat:GetAttribute("BaseTopSpeed") :: number?) or seat.MaxSpeed or 74
		local maxSpd = baseMax * (if boosting then 1.48 else 1.0)
		local turnSpd = (seat:GetAttribute("TurnSpeed") :: number?) or 2.4

		if handbrake then
			currentDriveSpeed *= math.pow(0.18, dt)
			if math.abs(currentDriveSpeed) < 0.4 then currentDriveSpeed = 0 end
		else
			local targetSpeed = if throttleInput > 0
				then throttleInput * maxSpd
				elseif throttleInput < 0 then throttleInput * maxSpd * 0.48
				else 0
			local accelRate = if throttleInput > 0 then 3.4 elseif throttleInput < 0 then 4.6 else 2.0
			currentDriveSpeed += (targetSpeed - currentDriveSpeed) * math.clamp(dt * accelRate, 0, 1)
			if math.abs(currentDriveSpeed) < 0.35 and throttleInput == 0 then
				currentDriveSpeed = 0
			end
		end

		local carModel = seat.Parent
		local chassis = if carModel and carModel:IsA("Model") then carModel.PrimaryPart else nil
		if chassis then
			local driveVel = chassis:FindFirstChild("DriveVelocity") :: LinearVelocity?
			local steerVel = chassis:FindFirstChild("SteerVelocity") :: AngularVelocity?
			local look = chassis.CFrame.LookVector
			local flatFwd = Vector3.new(look.X, 0, look.Z)
			flatFwd = if flatFwd.Magnitude > 0.01 then flatFwd.Unit else Vector3.new(0, 0, -1)
			if driveVel then
				driveVel.VectorVelocity = flatFwd * currentDriveSpeed
			end
			if steerVel then
				local speedFactor = math.clamp(math.abs(currentDriveSpeed) / 14, 0.35, 1.0)
				local driftMult = if handbrake and math.abs(currentDriveSpeed) > 6 then 1.38 else 1.0
				local turnDir = if currentDriveSpeed >= -1 then 1 else -1
				steerVel.AngularVelocity = Vector3.new(0, steerInput * turnDir * turnSpd * speedFactor * driftMult, 0)
			end
			local brakeBar = carModel:FindFirstChild("BrakeLights") :: BasePart?
			if brakeBar then
				local braking = handbrake or (throttleInput < 0 and currentDriveSpeed > 2)
				brakeBar.Color = if braking then Color3.fromRGB(255, 55, 55) else Color3.fromRGB(165, 24, 24)
			end
		end

		local spd = math.floor(seat.AssemblyLinearVelocity.Magnitude)
		local mph = math.floor(spd * 1.45)
		local absSpd = math.abs(currentDriveSpeed)
		local gearText = "N"
		local rpmNorm = 0.14
		if absSpd >= 1 then
			if currentDriveSpeed < -1 then
				gearText = "R"
				rpmNorm = math.clamp(absSpd / (baseMax * 0.48), 0.2, 0.95)
			else
				local ratio = math.clamp(absSpd / math.max(1, baseMax), 0, 0.999)
				gearText = tostring(math.clamp(math.floor(ratio * 6) + 1, 1, 6))
				rpmNorm = math.clamp(0.24 + ((ratio * 6) % 1) * 0.72, 0.24, 0.98)
			end
		end
		mphLabel.Text = tostring(mph)
		gearBadge.Text = gearText
		rpmFill.Size = UDim2.fromScale(rpmNorm, 1)
		rpmFill.BackgroundColor3 = if rpmNorm > 0.84 then Color3.fromRGB(239, 68, 68) else Color3.fromRGB(56, 189, 248)
		nitroFill.Size = UDim2.fromScale(math.clamp(nitroReserve, 0.02, 1), 1)
		clusterMeta.Text = if handbrake and absSpd > 6 then "DRIFTING" elseif headlightsOn then "LIGHTS [L]" else "LIGHTS OFF"
		clusterMeta.TextColor3 = if handbrake and absSpd > 6 then Color3.fromRGB(245, 158, 11) elseif headlightsOn then Color3.fromRGB(56, 189, 248) else Color3.fromRGB(148, 163, 184)

		bottomText.Text = string.format("%d MPH · SPACE DRIFT · SHIFT NITRO · L LIGHTS · H HORN · %s (%d)", mph, wName, CurrentAmmo)
		if os.clock() - lastDeliveryTick > 8 then
			for _, zone in ipairs(SharedConfig.CargoZones) do
				if (seat.Position - zone.Position).Magnitude < 64 then
					lastDeliveryTick = os.clock()
					CompleteDelivery:FireServer(zone.Id)
					break
				end
			end
		end
	else
		driveCluster.Visible = false
		currentDriveSpeed = 0
		bottomText.Text = string.format("%s (%d) [R Reload] · [M] Garage, Airport & Mall", wName, CurrentAmmo)
	end
end)

StateSync.OnClientEvent:Connect(function(profile)
	CurrentProfile = profile
	local power = SharedConfig.GetConvoyPower(profile.ConvoySize, profile.HullLevel, profile.FirepowerLevel, profile.ShieldLevel, profile.EngineLevel)
	local vaultSum = 0
	for _, v in pairs(profile.PropertyVaults or {}) do vaultSum += v end
	statsLabel.Text = string.format("$%d  ·  Power %d  ·  Vaults $%d", profile.Cash, power, vaultSum)
	renderPanel()
end)
`,
  },
];
