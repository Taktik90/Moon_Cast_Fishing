function fmtShort(n){n=Number(n)||0;const a=Math.abs(n);const trim=x=>x.toFixed(2).replace(/\.00$/,"").replace(/(\.\d)0$/,"$1");if(a>=1e12)return trim(n/1e12)+"T";if(a>=1e9)return trim(n/1e9)+"B";if(a>=1e6)return trim(n/1e6)+"M";if(a>=1e3)return trim(n/1e3)+"K";return String(Math.floor(n));}

function shopCostLabel(cost){
 cost=Number(cost)||0;
 return cost<=0 ? "FREE" : fmtShort(cost)+" coins";
}
function itemCostHtml(cost){
 return `<span class="shop-cost">Cost: <b>${shopCostLabel(cost)}</b></span>`;
}
function shopPackCostLabel(item){
 if(!item || !item.cost) return "FREE";
 return fmtShort(item.cost)+" coins / 10";
}
function zoneCostLabel(z){
 const parts=[];
 if((z.minLevel||1)>1) parts.push("Level "+z.minLevel);
 if((z.cost||0)>0) parts.push(fmtShort(z.cost)+" coins");
 return parts.length?parts.join(" • "):"FREE";
}

const SETTINGS_KEY="moonCastStableSettings";
const ACTIVE_SLOT_KEY="moonCastStableActiveSlot";

const RARITY={
 common:{bait:0,speed:1,red:22,mult:1},
 rare:{bait:1,speed:1.15,red:20,mult:1.7},
 epic:{bait:2,speed:1.35,red:18,mult:3.1},
 legendary:{bait:3,speed:1.65,red:15,mult:6},
 mythic:{bait:4,speed:2.05,red:12,mult:12},
 celestial:{bait:5,speed:2.55,red:10,mult:22},
 abyssal:{bait:6,speed:3.15,red:8,mult:40},
 transcendent:{bait:7,speed:3.75,red:7,mult:75},
 cosmic:{bait:8,speed:4.35,red:6,mult:140},
 treasure:{bait:0,speed:1.2,red:20,mult:1}
};

const FISH=[
 {name:"Tiny Minnow",rarity:"common",base:6,xp:12,weight:55,zones:["Moon Lake"],perk:"value"},
 {name:"Blue Gill",rarity:"common",base:11,xp:18,weight:42,zones:["Moon Lake","Pine River"],perk:"xp"},
 {name:"Silver Perch",rarity:"common",base:20,xp:24,weight:35,zones:["Moon Lake","Pine River"],perk:"time"},
 {name:"Glow Carp",rarity:"rare",base:48,xp:55,weight:15,zones:["Moon Lake"],perk:"luck"},
 {name:"Moon Trout",rarity:"epic",base:120,xp:120,weight:6,zones:["Moon Lake"],perk:"xp"},
 {name:"River Whiskerfish",rarity:"common",base:36,xp:38,weight:35,zones:["Pine River"],perk:"value"},
 {name:"Moss Pike",rarity:"rare",base:104,xp:105,weight:14,zones:["Pine River"],perk:"luck"},
 {name:"Ancient Koi",rarity:"epic",base:264,xp:240,weight:5,zones:["Pine River"],perk:"xp"},
 {name:"Frost Herring",rarity:"common",base:76,xp:75,weight:38,zones:["Ice Pier"],perk:"time"},
 {name:"Crystal Salmon",rarity:"rare",base:208,xp:190,weight:14,zones:["Ice Pier"],perk:"value"},
 {name:"Aurora Ray",rarity:"legendary",base:720,xp:540,weight:3,zones:["Ice Pier"],perk:"luck"},
 {name:"Ash Snapper",rarity:"common",base:144,xp:140,weight:36,zones:["Volcano Coast"],perk:"value"},
 {name:"Lava Tuna",rarity:"rare",base:416,xp:350,weight:14,zones:["Volcano Coast"],perk:"xp"},
 {name:"Dragonfin",rarity:"legendary",base:1440,xp:1000,weight:3,zones:["Volcano Coast"],perk:"luck"},
 {name:"Void Whale",rarity:"mythic",base:6400,xp:4000,weight:.4,zones:["Volcano Coast"],perk:"value"},
 {name:"Comet Leviathan",rarity:"celestial",base:15000,xp:8000,weight:.18,zones:["Volcano Coast"],perk:"xp"},
 {name:"Abyss Lanternfish",rarity:"abyssal",base:42000,xp:18000,weight:.06,zones:["Volcano Coast"],perk:"luck"},
 {name:"Eternal Sunfish",rarity:"transcendent",base:90000,xp:38000,weight:.025,zones:["Volcano Coast"],perk:"xp"},
 {name:"Galaxy Anglerfish",rarity:"cosmic",base:220000,xp:90000,weight:.009,zones:["Volcano Coast"],perk:"luck"},
 {name:"Wood Fragment",rarity:"treasure",base:0,xp:8,weight:1.8,zones:["Moon Lake","Pine River"],perk:"diamond",treasure:true,diamond:1},
 {name:"Metal Fragment",rarity:"treasure",base:0,xp:18,weight:1.1,zones:["Pine River","Ice Pier"],perk:"diamond",treasure:true,diamond:3},
 {name:"Gold Fragment",rarity:"treasure",base:0,xp:38,weight:.55,zones:["Ice Pier","Volcano Coast"],perk:"diamond",treasure:true,diamond:8},
 {name:"Pearl Fragment",rarity:"treasure",base:0,xp:80,weight:.18,zones:["Volcano Coast"],perk:"diamond",treasure:true,diamond:20},
 {name:"Crystal Guppy",rarity:"rare",base:720,xp:520,weight:18,zones:["Crystal Cavern"],perk:"xp"},
 {name:"Geode Eel",rarity:"epic",base:1800,xp:1200,weight:7,zones:["Crystal Cavern"],perk:"luck"},
 {name:"Prism Sturgeon",rarity:"legendary",base:5200,xp:3600,weight:2.4,zones:["Crystal Cavern"],perk:"value"},
 {name:"Crystal Shard",rarity:"treasure",base:0,xp:115,weight:.75,zones:["Crystal Cavern"],perk:"diamond",treasure:true,diamond:30},
 {name:"Ruins Snapper",rarity:"rare",base:1500,xp:900,weight:16,zones:["Sunken Ruins"],perk:"value"},
 {name:"Relic Ray",rarity:"legendary",base:7600,xp:5000,weight:2.1,zones:["Sunken Ruins"],perk:"luck"},
 {name:"Temple Leviathan",rarity:"mythic",base:22000,xp:13000,weight:.55,zones:["Sunken Ruins"],perk:"xp"},
 {name:"Ancient Relic",rarity:"treasure",base:0,xp:180,weight:.42,zones:["Sunken Ruins"],perk:"diamond",treasure:true,diamond:55}
];


const BOSS_FISH=[
 {name:"Ancient Shark",rarity:"legendary",base:6000,xp:4500,weight:.9,zones:["Boss Arena"],perk:"value",boss:true,ticketCost:1,diamondReward:[1,3],bossTier:1},
 {name:"Kraken",rarity:"mythic",base:28000,xp:18000,weight:.45,zones:["Boss Arena"],perk:"luck",boss:true,ticketCost:5,diamondReward:[10,25],bossTier:2},
 {name:"Leviathan",rarity:"celestial",base:85000,xp:60000,weight:.18,zones:["Boss Arena"],perk:"xp",boss:true,ticketCost:10,diamondReward:[25,50],bossTier:3},
 {name:"Abyssal Dragon",rarity:"cosmic",base:350000,xp:180000,weight:.05,zones:["Boss Arena"],perk:"value",boss:true,ticketCost:25,diamondReward:[100,160],bossTier:4}
];
BOSS_FISH.forEach(b=>{if(!FISH.some(f=>f.name===b.name))FISH.push(b);});
function bossTicketProgress(){return (state.casts||0)%20;}

function showTicketPopup(add){
 const pop=$("ticketPopup"), text=$("ticketPopupText");
 if(!pop||!text)return;
 text.innerHTML=`You earned <b>+${add} Boss Ticket${add===1?"":"s"}</b>.<br><br>Boss Tickets are used in the 🐉 Boss tab to fight stronger bosses for Gold, Diamonds, Boss Collection progress, and powerful Tank perks.`;
 pop.classList.remove("hidden");
}
function closeTicketPopup(){
 const pop=$("ticketPopup");
 if(pop)pop.classList.add("hidden");
}

function grantBossTicketsFromCasts(){
 state.bossTickets??=0;
 state.bossTicketMilestone??=0;
 const earned=Math.floor((state.casts||0)/20);
 if(earned>state.bossTicketMilestone){
   const add=earned-state.bossTicketMilestone;
   state.bossTickets+=add;
   state.bossTicketMilestone=earned;
   const ev=$("eventText");
   if(ev)ev.textContent=`Boss Ticket earned! +${add} 🎫`;
   showTicketPopup(add);
 }
}
function bossDiamondReward(boss){
 const r=boss.diamondReward||[1,3];
 return r[0]+Math.floor(Math.random()*(r[1]-r[0]+1));
}
function fightBossByName(name){
 const boss=BOSS_FISH.find(b=>b.name===name);
 if(!boss)return;
 state.bossTickets??=0;
 if(state.bossTickets<boss.ticketCost)return alert(`Not enough Boss Tickets. Need ${boss.ticketCost}.`);
 state.bossTickets-=boss.ticketCost;
 startReel(boss,false);
 updateUI();save();
}
function bossCollectionCount(name){
 state.bossCollection??={};
 return state.bossCollection[name]||0;
}


const ZONES=[
 {name:"Moon Lake",cost:0,cls:"",minLevel:1,benefit:"Starter zone. Balanced catches and easy early XP."},
 {name:"Pine River",cost:1800,cls:"forest",minLevel:5,benefit:"Better common value and early rare fish."},
 {name:"Ice Pier",cost:15000,cls:"ice",minLevel:12,benefit:"Higher XP fish and stronger treasure fragments."},
 {name:"Volcano Coast",cost:70000,cls:"volcano",minLevel:22,benefit:"Endgame fish, boss prep, and the best old treasure pool."},
 {name:"Crystal Cavern",cost:180000,cls:"crystal",minLevel:30,benefit:"XP-focused crystal fish with improved diamond treasure."},
 {name:"Sunken Ruins",cost:550000,cls:"ruins",minLevel:40,benefit:"High-value relic fish, mythic catches, and the strongest treasure rewards."}
];

const RODS=[
 {name:"Twig Rod",cost:0,bonus:1,control:0,maxDur:80,info:"Starter rod. Infinite durability in Normal Mode. Uses durability in Realistic Mode."},
 {name:"Carbon Fiber Rod",cost:1500,bonus:1.25,control:.04,maxDur:120,info:"Entry upgrade. +25% value and small control bonus."},
 {name:"Meteor Rod",cost:8000,bonus:1.75,control:.08,maxDur:160,info:"Mid-game rod. +75% value and better handling."},
 {name:"Dragonbone Rod",cost:40000,bonus:2.45,control:.13,maxDur:220,info:"Late-game rod. Strong value and control."},
 {name:"Void Rod",cost:200000,bonus:3.5,control:.2,maxDur:300,info:"Endgame rod. Excellent control."},
 {name:"Celestial Rod",cost:500000,bonus:4.5,control:.25,maxDur:450,special:"celestial",info:"Improves Celestial fish odds."},
 {name:"Cosmic Rod",cost:2500000,bonus:7,control:.35,maxDur:700,special:"cosmic",info:"Improves Cosmic fish and treasure odds."}
];

const BAITS=[
 {name:"Bread Ball",cost:0,bonus:1,rarity:0,stock:999999,rareBoost:0,xpBoost:0,valueBoost:0,treasureBoost:0,info:"Free bait. Mostly common fish."},
 {name:"Glow Worm",cost:250,bonus:1.08,rarity:1,stock:10,rareBoost:.12,xpBoost:.03,valueBoost:.02,treasureBoost:.02,info:"Rare tier bait. Useful, unlike fake DLC."},
 {name:"Moon Shrimp",cost:1500,bonus:1.22,rarity:2,stock:10,rareBoost:.22,xpBoost:.06,valueBoost:.04,treasureBoost:.04,info:"Epic tier bait."},
 {name:"Crystal Larva",cost:8000,bonus:1.45,rarity:3,stock:10,rareBoost:.35,xpBoost:.09,valueBoost:.07,treasureBoost:.06,info:"Legendary tier bait."},
 {name:"Star Bait",cost:35000,bonus:1.8,rarity:4,stock:10,rareBoost:.52,xpBoost:.13,valueBoost:.1,treasureBoost:.08,info:"Mythic tier bait."},
 {name:"Celestial Grub",cost:120000,bonus:2.25,rarity:5,stock:10,rareBoost:.72,xpBoost:.18,valueBoost:.14,treasureBoost:.11,info:"Celestial tier bait."},
 {name:"Abyssal Pearl",cost:400000,bonus:3,rarity:6,stock:10,rareBoost:.95,xpBoost:.24,valueBoost:.2,treasureBoost:.15,info:"Abyssal tier bait."},
 {name:"Transcendent Core",cost:1000000,bonus:4,rarity:7,stock:10,rareBoost:1.25,xpBoost:.32,valueBoost:.28,treasureBoost:.22,info:"Transcendent tier bait."},
 {name:"Cosmic Singularity",cost:3000000,bonus:5.5,rarity:8,stock:10,rareBoost:1.65,xpBoost:.45,valueBoost:.4,treasureBoost:.32,info:"Cosmic tier bait."}
];

const QUESTS=[
 {id:"c10",title:"Catch 10 fish",check:s=>s.casts>=10,reward:{coins:200,xp:120}},
 {id:"c50",title:"Catch 50 fish",check:s=>s.casts>=50,reward:{coins:900,xp:600}},
 {id:"c150",title:"Catch 150 fish",check:s=>s.casts>=150,reward:{coins:3500,xp:2000}},
 {id:"rare10",title:"Catch 10 rare+ fish",check:s=>s.rareCaught>=10,reward:{coins:1400,xp:900}},
 {id:"boss1",title:"Defeat 1 boss fish",check:s=>s.bossKills>=1,reward:{coins:5000,xp:2000}},
 {id:"book8",title:"Discover 8 species",check:s=>Object.keys(s.collection).length>=8,reward:{coins:2500,xp:1200}},
 {id:"tank3",title:"Upgrade Tank to level 3",check:s=>s.tankLevel>=3,reward:{coins:12000,xp:6500}},
 {id:"lvl20",title:"Reach level 20",check:s=>s.level>=20,reward:{coins:9000,xp:5000}}
];


const ACHIEVEMENTS=[
 {id:"catch100",title:"Small-Time Angler",desc:"Catch 100 fish.",check:s=>s.casts>=100,reward:{diamonds:25,coins:2000,title:"Angler"}},
 {id:"catch1000",title:"Lake Addict",desc:"Catch 1,000 fish.",check:s=>s.casts>=1000,reward:{diamonds:150,coins:25000,title:"Lake Addict"}},
 {id:"cosmic1",title:"Cosmic Hunter",desc:"Catch your first Cosmic fish.",check:s=>Object.keys(s.collection||{}).some(n=>{let f=FISH.find(x=>x.name===n);return f&&f.rarity==="cosmic"&&s.collection[n]>0}),reward:{diamonds:500,coins:100000,title:"Cosmic Hunter"}},
 {id:"boss25",title:"Kraken Bully",desc:"Defeat 25 boss fish.",check:s=>(s.bossKills||0)>=25,reward:{diamonds:250,coins:75000,title:"Kraken Slayer"}},
 {id:"millionaire",title:"Millionaire",desc:"Hold 1,000,000 coins.",check:s=>s.coins>=1000000,reward:{diamonds:300,coins:0,title:"Millionaire"}},
 {id:"level50",title:"Master Fisher",desc:"Reach level 50.",check:s=>s.level>=50,reward:{diamonds:300,coins:50000,title:"Master Fisher"}},
 {id:"tank10",title:"Aquarium Engineer",desc:"Upgrade Tank to level 10.",check:s=>(s.tankLevel||1)>=10,reward:{diamonds:100,coins:30000,title:"Tank Keeper"}}
];

const SPECIALIZATIONS=[
 {id:"balanced",name:"Balanced",cost:0,desc:"No penalty. Safe and boring, like oatmeal.",bonus:"No special change."},
 {id:"treasure",name:"Treasure Hunter",cost:250,desc:"+50% treasure chance, -15% fish value.",bonus:"+Treasure / -Value"},
 {id:"scholar",name:"Scholar",cost:250,desc:"+60% XP, -20% fish value.",bonus:"+XP / -Value"},
 {id:"lucky",name:"Lucky",cost:250,desc:"+30% rare fish chance.",bonus:"+Luck"},
 {id:"boss",name:"Boss Hunter",cost:250,desc:"+100% boss rewards. Bosses fight harder.",bonus:"+Boss rewards"}
];

const EVENTS=[
 {id:"none",name:"Calm Waters",icon:"🌊",duration:0,desc:"No special event.",catchRate:0,treasure:0,rare:0,diamond:0},
 {id:"frenzy",name:"Fish Frenzy",icon:"🐟",duration:10,desc:"+35% faster bites for 10 minutes.",catchRate:.35,treasure:0,rare:0,diamond:0},
 {id:"diamond",name:"Diamond Rain",icon:"💎",duration:10,desc:"+150% treasure chance for 10 minutes.",catchRate:0,treasure:1.5,rare:0,diamond:.5},
 {id:"bloodmoon",name:"Blood Moon",icon:"🌕",duration:10,desc:"Boss rewards improved for 10 minutes.",catchRate:0,treasure:0,rare:.1,diamond:0},
 {id:"auroraevent",name:"Aurora Surge",icon:"🌌",duration:10,desc:"+25% rare fish chance for 10 minutes.",catchRate:0,treasure:0,rare:.25,diamond:0}
];

const BREED_SECONDS=60;


const FISH_IDENTITY={
 "Ancient Shark":{color:"#ff5c5c",shape:"shark"},
 "Kraken":{color:"#a855f7",shape:"kraken"},
 "Leviathan":{color:"#55d6ff",shape:"whale"},
 "Abyssal Dragon":{color:"#ff3d8a",shape:"dragon"},
 "Tiny Minnow":{color:"#C7D4E0",shape:"minnow"},
 "Blue Gill":{color:"#B8C2CC",shape:"sunfish"},
 "Silver Perch":{color:"#B89D6A",shape:"perch"},
 "Glow Carp":{color:"#B59A72",shape:"carp"},
 "Moon Trout":{color:"#A46EFF",shape:"trout"},
 "River Whiskerfish":{color:"#8A8A8A",shape:"catfish"},
 "Root Catfish":{color:"#8A8A8A",shape:"catfish"},
 "Moss Pike":{color:"#A7D7E8",shape:"pike"},
 "Ancient Koi":{color:"#A7FF52",shape:"koi"},
 "Frost Herring":{color:"#6EC6FF",shape:"minnow"},
 "Crystal Salmon":{color:"#74D9FF",shape:"salmon"},
 "Aurora Ray":{color:"#6BFFF7",shape:"ray"},
 "Ash Snapper":{color:"#FF6C42",shape:"snapper"},
 "Lava Tuna":{color:"#FFC94A",shape:"tuna"},
 "Dragonfin":{color:"#FFAA00",shape:"pike"},
 "Void Whale":{color:"#44FFD4",shape:"whale"},
 "Comet Leviathan":{color:"#57F7E6",shape:"leviathan"},
 "Abyss Lanternfish":{color:"#FF55E7",shape:"angler"},
 "Abyss Crownfish":{color:"#FF55E7",shape:"angler"},
 "Eternal Sunfish":{color:"#8AFF44",shape:"sunfish"},
 "Galaxy Anglerfish":{color:"#5AA7FF",shape:"angler"},
 "Galaxy Maw":{color:"#5AA7FF",shape:"angler"},
 "Wood Fragment":{color:"#8B5A2B",shape:"wood"},
 "Metal Fragment":{color:"#A8A8A8",shape:"metal"},
 "Gold Fragment":{color:"#FFD700",shape:"gold"},
 "Pearl Fragment":{color:"#FFF5E1",shape:"pearl"},
 "Crystal Guppy":{color:"#9DF7FF",shape:"minnow"},
 "Geode Eel":{color:"#B982FF",shape:"eel"},
 "Prism Sturgeon":{color:"#64FFD8",shape:"pike"},
 "Crystal Shard":{color:"#B9F8FF",shape:"pearl"},
 "Ruins Snapper":{color:"#4DD6A0",shape:"snapper"},
 "Relic Ray":{color:"#FFD36A",shape:"ray"},
 "Temple Leviathan":{color:"#5AA7FF",shape:"leviathan"},
 "Ancient Relic":{color:"#D6A85C",shape:"gold"},
 "Boss: Ironjaw Kraken":{color:"#7A2BFF",shape:"kraken"}
};
function fishIdentity(f){
 return FISH_IDENTITY[f?.name] || {color:"#B8C2CC",shape:"fish"};
}
function rarityStars(rarity){
 const order=["common","rare","epic","legendary","mythic","celestial","abyssal","transcendent","cosmic"];
 const n=Math.max(1,order.indexOf(rarity)+1);
 return "★".repeat(n);
}
function isNewCatchName(name){
 return !(state.collection&&state.collection[name]);
}

const WEATHER=[
 {name:"Clear",icon:"🌙",rare:0,value:0,xp:0},
 {name:"Rain",icon:"🌧️",rare:.10,value:.03,xp:0},
 {name:"Storm",icon:"⛈️",rare:.18,value:.05,xp:.05},
 {name:"Aurora",icon:"🌌",rare:.25,value:0,xp:.12}
];

let settings={sound:true,music:true,reducedMotion:false,useBar:true,realistic:false};
let activeSlot=1;
let state=freshState("Player 1");
let audioCtx=null;
let casting=false;
let auto=false;
let autoTimer=null;
let shopTab="rods";
let streak=0;
let reel={active:false,fish:null,pos:0,dir:1,raf:null,redLeft:42,redWidth:16,last:0};

const $=id=>document.getElementById(id);
const saveKey=()=>`moonCastStableSlot${activeSlot}`;

const LEGACY_SLOT_PREFIXES=[
 "moonCastPlusSlot",
 "moonCastStableSlot",
 "moonCastPlusSlot",
 "moonCastPlusV3Slot"
];

function normalizeImportedSave(imported, slotName){
 const fresh=freshState(imported?.name || slotName || "Player");
 const merged={...fresh,...(imported||{})};

 merged.skills={...fresh.skills,...(imported?.skills||{})};
 merged.rodUpgrades={...fresh.rodUpgrades,...(imported?.rodUpgrades||{})};
 merged.baitStock={...fresh.baitStock,...(imported?.baitStock||{})};
 merged.collection={...(imported?.collection||{})};
 merged.records={...(imported?.records||{})};
 merged.bag={...(imported?.bag||{})};
 merged.locked={...(imported?.locked||{})};
 merged.tank=[...(imported?.tank||[])];
 merged.unlocked=Array.isArray(imported?.unlocked)&&imported.unlocked.length?imported.unlocked:fresh.unlocked;
 merged.quests={...(imported?.quests||{})};

 merged.diamonds=Number(imported?.diamonds||0);
 merged.tankLevel=Number(imported?.tankLevel||1);
 merged.level=Number(imported?.level||1);
 merged.xp=Number(imported?.xp||0);
 merged.xpNeed=Number(imported?.xpNeed||100);
 merged.coins=Number(imported?.coins||100);
 merged.points=Number(imported?.points||0);
 merged.prestige=Number(imported?.prestige||0);
 merged.casts=Number(imported?.casts||0);
 merged.rareCaught=Number(imported?.rareCaught||0);
 merged.bossKills=Number(imported?.bossKills||0);
 merged.combo=Number(imported?.combo||1);
 merged.bestCatch=Number(imported?.bestCatch||0);
 merged.zone=imported?.zone||"Moon Lake";
 merged.bait=imported?.bait||"Bread Ball";

 if(!merged.rod || !merged.rod.name){
   merged.rod={...fresh.rod};
 }
 if(merged.rod && merged.rod.name){
   const known=RODS.find(r=>r.name===merged.rod.name);
   if(known){
     merged.rod={...known,...merged.rod};
     merged.rod.maxDur=merged.rod.maxDur||known.maxDur;
     merged.rod.dur=merged.rod.dur??merged.rod.maxDur;
   }
 }

 merged.autoUnlocked=merged.autoUnlocked??merged.level>=15;
 return merged;
}

function tryImportLegacySlot(slotNumber){
 const currentKey=`moonCastStableSlot${slotNumber}`;
 if(localStorage.getItem(currentKey)) return false;

 const legacyKeys=[
  `moonCastPlusSlot${slotNumber}`,
  `moonCastPlusV3Slot${slotNumber}`,
  `moonCastPlusV2Slot${slotNumber}`,
  `moonCastPlusSlot${slotNumber}`,
  `moonCastReelPlusSlot${slotNumber}`,
  `moonCastV3Slot${slotNumber}`
 ];

 for(const key of legacyKeys){
   const raw=localStorage.getItem(key);
   if(!raw) continue;
   try{
     const imported=JSON.parse(raw);
     const normalized=normalizeImportedSave(imported,`Player ${slotNumber}`);
     localStorage.setItem(currentKey,JSON.stringify(normalized));
     localStorage.setItem(`${currentKey}_imported_from`,key);
     return true;
   }catch(e){}
 }

 // Also import single-save versions into slot 1 only
 if(slotNumber===1){
   const singleKeys=[
    "moonCastUltraSave",
    "moonCastDeluxeSave",
    "moonCastReelSave",
    "moonCastSave",
    "moonCastPlusSave",
    "moonCastV3Save"
   ];
   for(const key of singleKeys){
    const raw=localStorage.getItem(key);
    if(!raw) continue;
    try{
      const imported=JSON.parse(raw);
      const normalized=normalizeImportedSave(imported,"Player 1");
      localStorage.setItem(currentKey,JSON.stringify(normalized));
      localStorage.setItem(`${currentKey}_imported_from`,key);
      return true;
    }catch(e){}
   }
 }
 return false;
}

function importLegacySavesIfNeeded(){
 let importedAny=false;
 for(let i=1;i<=3;i++){
   importedAny = tryImportLegacySlot(i) || importedAny;
 }
 return importedAny;
}


function freshState(name){
 return {
  name,level:1,xp:0,xpNeed:100,coins:100,points:0,prestige:0,
  diamonds:0,tankLevel:1,weatherIndex:0,weatherUntil:0,
  skills:{time:0,luck:0,value:0,xp:0,combo:0},
  rodUpgrades:{xp:0,luck:0,value:0,time:0},
  rod:{name:"Twig Rod",bonus:1,control:0,dur:80,maxDur:80,info:"Starter rod."},
  ownedRods:["Twig Rod"],
  bait:"Bread Ball",baitStock:{"Bread Ball":999999},
  zone:"Moon Lake",unlocked:["Moon Lake"],
  collection:{},records:{},bag:{},locked:{},tank:[],
  casts:0,rareCaught:0,bossKills:0,quests:{},combo:1,bestCatch:0,autoUnlocked:false,totalLevelRewards:0,achievements:{},titles:[],title:"",lodgeLevel:1,specialization:"balanced",activeEvent:{id:"none",until:0},breeding:[],mutatedFish:{},bossTickets:0,bossTicketMilestone:0,bossCollection:{}
 };
}

function loadSettings(){
 try{settings=Object.assign(settings,JSON.parse(localStorage.getItem(SETTINGS_KEY)||"{}"));}catch(e){}
 activeSlot=Number(localStorage.getItem(ACTIVE_SLOT_KEY)||1);
 document.body.classList.toggle("reduced",settings.reducedMotion);
}


function normalizeRodForMode(previousRealistic=false){
 if(!state || !state.rod) return;
 // Normal Mode: Twig Rod acts as infinite durability, but keep internal max/dur sane.
 if(state.rod.name==="Twig Rod"){
   state.rod.maxDur = state.rod.maxDur || 80;
   if(settings.realistic){
     // If the player turns Realistic Mode on after progression, the starter rod becomes a real rod again.
     if(!previousRealistic){
       state.rod.dur = Math.min(state.rod.dur ?? state.rod.maxDur, state.rod.maxDur);
       if(state.rod.dur<=0 || !Number.isFinite(state.rod.dur)) state.rod.dur = state.rod.maxDur;
     }else{
       state.rod.dur = state.rod.dur ?? state.rod.maxDur;
     }
   }else{
     // In normal mode we display infinite, but do not permanently destroy durability data.
     state.rod.dur = state.rod.maxDur;
   }
 }else{
   state.rod.maxDur = state.rod.maxDur || 100;
   state.rod.dur = Math.min(state.rod.dur ?? state.rod.maxDur, state.rod.maxDur);
 }
}

function saveSettings(){
 const previousRealistic=!!settings.realistic;
 settings.sound=$("soundToggle").checked;
 settings.music=$("musicToggle").checked;
 settings.reducedMotion=$("motionToggle").checked;
 settings.useBar=$("barToggle").checked;
 settings.realistic=$("realisticToggle").checked;
 localStorage.setItem(SETTINGS_KEY,JSON.stringify(settings));
 normalizeRodForMode(previousRealistic);
 if(settings.music) startMusic(); else stopMusic();
 updateUI();
 save();
 document.body.classList.toggle("reduced",settings.reducedMotion);
}

function migrate(){
 state.skills ||= {time:0,luck:0,value:0,xp:0,combo:0}; state.skills.combo??=0;
 state.rodUpgrades ||= {xp:0,luck:0,value:0,time:0};
 state.baitStock ||= {"Bread Ball":999999};
 state.collection ||= {};
 state.records ||= {};
 state.bag ||= {};
 state.locked ||= {};
 state.tank ||= [];
 state.unlocked ||= ["Moon Lake"];
 state.diamonds ??= 0;
 state.tankLevel ??= 1;
 state.weatherIndex ??= 0;
 state.weatherUntil ??= 0;
 state.bossKills ??= 0;
 state.autoUnlocked ??= state.level>=15; state.achievements??={}; state.titles??=[]; state.title??=""; state.lodgeLevel??=1; state.specialization??="balanced"; state.activeEvent??={id:"none",until:0}; state.breeding??=[]; state.mutatedFish??={}; state.bossTickets??=0; state.bossTicketMilestone??=Math.floor((state.casts||0)/20); state.bossCollection??={};
 state.ownedRods ||= ["Twig Rod"];
 if(!ZONES.some(z=>z.name===state.zone)) state.zone="Moon Lake";
 state.rod ||= {name:"Twig Rod",bonus:1,control:0,dur:80,maxDur:80,info:"Starter rod."};
 if(state.rod?.name && !state.ownedRods.includes(state.rod.name))state.ownedRods.push(state.rod.name);
 state.rod.dur ??= state.rod.maxDur || 80;
 state.rod.maxDur ??= 80;
}

function load(){
 const raw=localStorage.getItem(saveKey());
 state=raw?JSON.parse(raw):freshState(`Player ${activeSlot}`);
 migrate();
 normalizeRodForMode(!!settings.realistic);
}

function save(){
 localStorage.setItem(saveKey(),JSON.stringify(state));
 renderSlots();
}

function switchSlot(n){
 activeSlot=n;
 localStorage.setItem(ACTIVE_SLOT_KEY,String(n));
 load();
 $("playerName").value=state.name;
 if(importedLegacy){setTimeout(()=>alert("Old save data was found and imported into V3.2 Stable."),250);}
 renderSlots();
}

function createRename(){
 state.name=$("playerName").value.trim()||`Player ${activeSlot}`;
 save();
}

function deleteSlot(){
 if(!confirm(`Delete character slot ${activeSlot}? This cannot be undone.`))return;

 // Fully remove the selected slot save from localStorage.
 localStorage.removeItem(saveKey());

 // Reset current in-memory state so the deleted character does not stay loaded.
 state=freshState(`Player ${activeSlot}`);

 // Save the clean empty slot immediately, so the UI has a real blank character.
 save();

 $("playerName").value=state.name;
 renderSlots();
 updateUI();

 alert(`Character slot ${activeSlot} has been deleted.`);
}

function show(id){
 document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));
 $(id).classList.add("active");
}

function renderSlots(){
 const box=$("slotList"); if(!box)return;
 box.innerHTML="";
 for(let i=1;i<=3;i++){
  let data=null;
  try{data=JSON.parse(localStorage.getItem(`moonCastStableSlot${i}`)||"null");}catch(e){}
  const div=document.createElement("div");
  div.className="item slot"+(i===activeSlot?" active":"");
  div.innerHTML=`<div><b>Slot ${i}: ${data?data.name:"Empty"}</b><br><small>${data?`Level ${data.level} • ${data.coins} coins • Prestige ${data.prestige}`:"Create a character here"}</small></div><button>${i===activeSlot?"Selected":"Select"}</button>`;
  div.onclick=()=>switchSlot(i);
  box.appendChild(div);
 }
}


let musicNodes=null;
function startMusic(){
 if(!settings.music) return;
 const ctx=audio();
 if(musicNodes) return;
 const master=ctx.createGain();
 master.gain.value=.035;
 master.connect(ctx.destination);

 const bass=ctx.createOscillator();
 bass.type="sine";
 bass.frequency.value=82;
 const pad=ctx.createOscillator();
 pad.type="triangle";
 pad.frequency.value=164.81;
 const shimmer=ctx.createOscillator();
 shimmer.type="sine";
 shimmer.frequency.value=329.63;

 const bassGain=ctx.createGain(); bassGain.gain.value=.45;
 const padGain=ctx.createGain(); padGain.gain.value=.22;
 const shimmerGain=ctx.createGain(); shimmerGain.gain.value=.08;

 bass.connect(bassGain); pad.connect(padGain); shimmer.connect(shimmerGain);
 bassGain.connect(master); padGain.connect(master); shimmerGain.connect(master);

 bass.start(); pad.start(); shimmer.start();
 musicNodes={ctx,master,bass,pad,shimmer,bassGain,padGain,shimmerGain,interval:null,step:0};

 const notes=[82,98,110,123.47,98,87.31,73.42,82];
 musicNodes.interval=setInterval(()=>{
   if(!musicNodes) return;
   const n=notes[musicNodes.step%notes.length];
   const now=ctx.currentTime;
   bass.frequency.setTargetAtTime(n,now,.12);
   pad.frequency.setTargetAtTime(n*2,now,.2);
   shimmer.frequency.setTargetAtTime(n*4,now,.25);
   musicNodes.step++;
 },1200);
}
function stopMusic(){
 if(!musicNodes) return;
 clearInterval(musicNodes.interval);
 try{
   musicNodes.master.gain.exponentialRampToValueAtTime(.001,musicNodes.ctx.currentTime+.25);
   setTimeout(()=>{
     try{musicNodes.bass.stop();musicNodes.pad.stop();musicNodes.shimmer.stop();}catch(e){}
     musicNodes=null;
   },300);
 }catch(e){musicNodes=null;}
}

function audio(){if(!audioCtx)audioCtx=new (window.AudioContext||window.webkitAudioContext)();return audioCtx;}
function tone(freq=440,dur=.08,type="sine",gain=.05){
 if(!settings.sound)return;
 const ctx=audio(),o=ctx.createOscillator(),g=ctx.createGain();
 o.type=type;o.frequency.value=freq;g.gain.value=gain;o.connect(g);g.connect(ctx.destination);
 o.start();g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+dur);o.stop(ctx.currentTime+dur);
}
function splash(){tone(120,.06,"triangle",.04);setTimeout(()=>tone(80,.08,"sine",.035),45)}
function clickSound(){tone(760,.035,"square",.035)}
function winSound(){tone(520,.05,"sine",.045);setTimeout(()=>tone(790,.07,"sine",.045),70)}
function loseSound(){tone(180,.12,"sawtooth",.035)}

function baitObj(){return BAITS.find(b=>b.name===state.bait)||BAITS[0];}
function zoneObj(){return ZONES.find(z=>z.name===state.zone)||ZONES[0];}
function weather(){
 if(Date.now()>state.weatherUntil){
  state.weatherIndex=Math.floor(Math.random()*WEATHER.length);
  state.weatherUntil=Date.now()+1000*60*8;
 }
 return WEATHER[state.weatherIndex]||WEATHER[0];
}

function specObj(){return SPECIALIZATIONS.find(x=>x.id===state.specialization)||SPECIALIZATIONS[0];}
function activeEvent(){
 if(!state.activeEvent || Date.now()>(state.activeEvent.until||0)) return EVENTS[0];
 return EVENTS.find(e=>e.id===state.activeEvent.id)||EVENTS[0];
}
function startRandomEvent(){
 const event=EVENTS[Math.floor(1+Math.random()*(EVENTS.length-1))];
 state.activeEvent={id:event.id,until:Date.now()+event.duration*60*1000};
 $("eventText").innerHTML=`<b>${event.icon} ${event.name}</b><br>${event.desc}`;
 updateUI(); save();
}
function maybeStartEvent(){
 if(activeEvent().id!=="none") return;
 if(Math.random()<0.025) startRandomEvent();
}
function lodgeBonus(kind){
 const lv=state.lodgeLevel||1;
 if(kind==="xp") return (lv-1)*.02;
 if(kind==="value") return (lv-1)*.02;
 return 0;
}
function upgradeLodge(){
 const cost=(state.lodgeLevel||1)*50000;
 if(state.coins<cost)return alert("Not enough coins for lodge upgrade.");
 state.coins-=cost;
 state.lodgeLevel=(state.lodgeLevel||1)+1;
 updateUI();save();
}
function setSpecialization(id){
 const s=SPECIALIZATIONS.find(x=>x.id===id); if(!s)return;
 if(id!==state.specialization && s.cost && (state.diamonds||0)<s.cost)return alert("Not enough diamonds.");
 if(id!==state.specialization && s.cost)state.diamonds-=s.cost;
 state.specialization=id;
 updateUI();save();
}
function claimAchievement(a){
 if(state.achievements[a.id])return;
 if(!a.check(state))return;
 state.achievements[a.id]=true;
 state.coins+=a.reward.coins||0;
 state.diamonds+=a.reward.diamonds||0;
 if(a.reward.title&&!state.titles.includes(a.reward.title))state.titles.push(a.reward.title);
 showQuestPopup(a.title,a.reward.coins||0,`${a.reward.diamonds||0} diamonds${a.reward.title?` + title: ${a.reward.title}`:""}`);
 updateUI();save();
}
function checkAchievements(){
 ACHIEVEMENTS.forEach(a=>{if(!state.achievements[a.id]&&a.check(state))claimAchievement(a);});
}
function startBreeding(name,tier=0){
 const breedFish=FISH.find(x=>x.name===name); if(breedFish&&breedFish.boss)return alert("Boss Fish cannot use the Mutation Hatchery.");
 if(mutatedBagCount(name,tier)<2)return alert("You need 2 identical fish of the same mutation tier.");
 const maxSlots=Math.min(3,1+Math.floor((state.tankLevel||1)/5));
 if((state.breeding||[]).length>=maxSlots)return alert("No hatchery slot available. Upgrade your tank.");
 const seconds=breedingSecondsForFish(name,tier);
 removeMutatedFish(name,tier,2);
 state.breeding.push({name,tier,readyAt:Date.now()+seconds*1000,resultTier:tier+1});
 updateUI();save();
}
function claimBreeding(i){
 const b=state.breeding[i]; if(!b)return;
 if(Date.now()<b.readyAt)return alert("Mutation is not ready yet.");
 addMutatedFish(b.name,b.resultTier||((b.tier||0)+1),1);
 state.breeding.splice(i,1);
 $("eventText").innerHTML=`<b class="mutation-stars">${mutationStars(b.resultTier||((b.tier||0)+1))}</b> ${b.name} mutation completed!<br>Tank perk is now stronger.`;
 updateUI();save();
}

function multiplier(){return 1+(state.prestige*.12);}
function tankSlots(){return Math.min(5,1+Math.floor(state.level/10)+Math.floor((state.tankLevel-1)/2));}
function tankBonus(kind){
 let b=0;
 state.tank.forEach(entry=>{
  const name=typeof entry==="string"?entry:entry.name;
  const tier=typeof entry==="string"?0:(entry.tier||0);
  const f=FISH.find(x=>x.name===name);
  if(f&&f.perk===kind)b+=RARITY[f.rarity].mult*.01*(1+(state.tankLevel-1)*.18)*mutationPerkMultiplier(tier)*(f.boss?2:1);
 });
 return b;
}
function bagTotal(){return Object.values(state.bag).reduce((a,b)=>a+b,0);}

function comboSkillMultiplierBonus(){
 return (state.skills.combo||0)*0.13;
}

function currentComboMultiplier(){
 return state.combo||1;
}
function displayedComboMultiplier(){
 return Math.min(comboMaxBonus(), currentComboMultiplier() + comboSkillMultiplierBonus());
}

function comboValueBonus(){
 const over=Math.max(0,displayedComboMultiplier()-1);
 const lv=comboBuildPower();
 return Math.min(.45,over*.045 + lv*.0025);
}
function comboXpBonus(){
 const over=Math.max(0,displayedComboMultiplier()-1);
 const lv=comboBuildPower();
 return Math.min(.90,over*.09 + lv*.005);
}
function bossValueMultiplier(f){return f&&f.boss?3:1;}
function fishSellValue(name){
 const f=FISH.find(x=>x.name===name); if(!f||f.treasure)return 0;
 return Math.floor(f.base*bossValueMultiplier(f)*state.rod.bonus*baitObj().bonus*(1+state.skills.value*.08+state.rodUpgrades.value*.02+tankBonus("value")+baitObj().valueBoost+weather().value+comboValueBonus()+lodgeBonus("value")+(settings.realistic?.20:0)+(specObj().id==="scholar"?-.20:0)+(specObj().id==="treasure"?-.15:0))*multiplier());
}



function fishIcon(f){
 if(!f) return '<span class="fish-body fish"></span>';
 const id=fishIdentity(f);
 if(f.treasure){
   if(id.shape==="wood") return "🪵";
   if(id.shape==="metal") return "🔩";
   if(id.shape==="gold") return "🟡";
   if(id.shape==="pearl") return "🦪";
   return "💎";
 }
 if(id.shape==="ray") return '<span class="fish-ray"></span>';
 if(id.shape==="whale") return '<span class="fish-whale"></span>';
 if(id.shape==="eel") return '<span class="fish-eel"></span>';
 if(id.shape==="angler") return '<span class="fish-angler"></span>';
 if(id.shape==="kraken") return "🐙";
 return `<span class="fish-body ${id.shape}"><span class="fin"></span></span>`;
}


function itemTierClass(kind,item){
 const name=(item?.name||item||"").toLowerCase();
 if(kind==="rod"){
  if(name.includes("cosmic"))return "tier-cosmic";
  if(name.includes("celestial"))return "tier-celestial";
  if(name.includes("void"))return "tier-legendary";
  if(name.includes("dragonbone"))return "tier-epic";
  if(name.includes("meteor"))return "tier-rare";
  if(name.includes("carbon"))return "tier-uncommon";
  return "tier-common";
 }
 if(kind==="bait"){
  const r=Number(item?.rarity||0);
  if(r>=8)return "tier-cosmic";
  if(r>=6)return "tier-celestial";
  if(r>=5)return "tier-mythic";
  if(r>=4)return "tier-legendary";
  if(r>=3)return "tier-epic";
  if(r>=2)return "tier-rare";
  if(r>=1)return "tier-uncommon";
  return "tier-common";
 }
 if(kind==="zone"){
  if(name.includes("crystal"))return "tier-celestial";
  if(name.includes("ruins")||name.includes("sunken"))return "tier-mythic";
  if(name.includes("volcano")||name.includes("lava"))return "tier-legendary";
  if(name.includes("ice")||name.includes("frost"))return "tier-rare";
  if(name.includes("pine"))return "tier-uncommon";
  if(name.includes("boss"))return "tier-mythic";
  return "tier-common";
 }
 return "tier-common";
}
function rodThumbHtml(item){
 const name=(item?.name||"").toLowerCase();
 let icon="🎣";
 if(name.includes("twig"))icon="🌿";
 else if(name.includes("carbon"))icon="⚫";
 else if(name.includes("meteor"))icon="☄️";
 else if(name.includes("dragonbone"))icon="🦴";
 else if(name.includes("void"))icon="🕳️";
 else if(name.includes("celestial"))icon="🌙";
 else if(name.includes("cosmic"))icon="🌌";
 return `<div class="item-thumb rod-thumb ${itemTierClass("rod",item)}"><span>${icon}</span></div>`;
}
function baitThumbHtml(item){
 const name=(item?.name||"").toLowerCase();
 let icon="🪱", label="Bait", extra="";
 if(name.includes("bread")){icon="🍞";label="Bread";}
 else if(name.includes("worm")){icon="🪱";label="Worm";}
 else if(name.includes("shrimp")){icon="🦐";label="Shrimp";}
 else if(name.includes("crystal larva")||name.includes("crystal lava")){
   icon="🐛";label="Crystal";extra="bait-crystal-larva";
 }
 else if(name.includes("celestial grub")){
   icon="🐛";label="Grub";extra="bait-celestial-grub";
 }
 else if(name.includes("transcendent core")){
   icon="✹";label="Core";extra="bait-transcendent-core";
 }
 else if(name.includes("cosmic singularity")){
   icon="☄️";label="Meteor";extra="bait-cosmic-singularity";
 }
 else if(name.includes("glow")){icon="✨";label="Glow";}
 else if(name.includes("moon")){icon="🌙";label="Moon";}
 else if(name.includes("pearl")){icon="🦪";label="Pearl";}
 else if(name.includes("star")){icon="⭐";label="Star";}
 else if(name.includes("void")){icon="🕳️";label="Void";}
 return `<div class="item-thumb bait-thumb ${itemTierClass("bait",item)} ${extra}"><span>${icon}</span></div>`;
}
function zoneThumbHtml(zone){
 const name=(zone?.name||zone||"").toLowerCase();
 let icon="🌊", label="Lake";
 if(name.includes("moon")){icon="🌙";label="Moon";}
 else if(name.includes("pine")){icon="🌲";label="Pine";}
 else if(name.includes("ice")||name.includes("frost")){icon="❄️";label="Ice";}
 else if(name.includes("volcano")||name.includes("lava")){icon="🌋";label="Lava";}
 else if(name.includes("crystal")){icon="💎";label="Crystal";}
 else if(name.includes("ruins")||name.includes("sunken")){icon="🏛️";label="Ruins";}
 else if(name.includes("boss")){icon="🐉";label="Boss";}
 return `<div class="item-thumb zone-thumb ${itemTierClass("zone",zone)}"><span>${icon}</span></div>`;
}

function fishThumbHtml(f){
 const id=fishIdentity(f);
 let extra=f?.treasure?` treasure ${id.shape}`:"";
 return `<div class="fish-thumb ${f?.rarity||"common"}${extra}" style="--fish-color:${id.color};--fish-glow:${id.color}" title="${f?.name||"Fish"}">${fishIcon(f)}</div>`;
}



function sellOneFish(name){
 if(state.locked[name])return alert("This fish is locked.");
 const count=state.bag[name]||0;
 if(count<=0)return;
 const value=fishSellValue(name);
 state.coins+=value;
 state.bag[name]=count-1;
 if(state.bag[name]<=0){
   delete state.bag[name];
   delete state.locked[name];
 }
 $("eventText").textContent=`Sold 1 ${name} for ${value} coins.`;
 updateUI();save();
}

function bagTotalValue(){
 let total=0;
 Object.keys(state.bag).forEach(n=>{if(!state.locked[n])total+=fishSellValue(n)*(state.bag[n]||0);});
 return total;
}
function lockedCount(){
 let total=0;
 Object.keys(state.locked).forEach(n=>{if(state.locked[n])total+=state.bag[n]||0;});
 return total;
}

function showLevelPopup(levels, coins, diamonds, points){
 const pop=$("levelPopup"), title=$("levelPopupTitle"), text=$("levelPopupText");
 if(!pop||!title||!text)return;
 title.textContent=levels.length>1?`Level Up x${levels.length}!`:`Level Up! Level ${levels[0]}`;
 text.innerHTML=`Reached: <b>${levels.join(", ")}</b><br><br>Rewards:<br>💰 ${coins} coins<br>💎 ${diamonds} diamonds<br>✨ ${points} skill point${points===1?"":"s"}`;
 pop.classList.remove("hidden");
}
function grantLevelRewards(levels){
 let coins=0, diamonds=0, points=0;
 levels.forEach(lv=>{
   coins += 100 + lv*25;
   points += 1;
   if(lv%10===0){
     coins += lv*250;
     diamonds += Math.floor(lv/10)*10;
     points += 1;
   }
 });
 state.coins += coins;
 state.diamonds += diamonds;
 state.points += points;
 state.totalLevelRewards = (state.totalLevelRewards||0)+coins+diamonds;
 showLevelPopup(levels, coins, diamonds, points);
}

function gainXP(x){
 x=Math.floor(x*(1+state.skills.xp*.08+state.rodUpgrades.xp*.02+tankBonus("xp")+baitObj().xpBoost+weather().xp+comboXpBonus()+lodgeBonus("xp")+(settings.realistic?.20:0)+(specObj().id==="scholar"?.60:0))*multiplier());
 state.xp+=x;
 const levels=[];
 while(state.xp>=state.xpNeed){
  state.xp-=state.xpNeed;
  state.level++;
  state.xpNeed=Math.floor(state.xpNeed*1.22+35);
  if(state.level>=15)state.autoUnlocked=true;
  levels.push(state.level);
 }
 if(levels.length)grantLevelRewards(levels);
 return x;
}

function chooseFish(forceBoss=false){
 if(forceBoss)return {name:"Boss: Ironjaw Kraken",rarity:"legendary",base:2500,xp:2000,weight:1,zones:[state.zone],perk:"value",boss:true};
 const bait=baitObj();
 const available=FISH.filter(f=>f.zones.includes(state.zone));
 const luck=state.skills.luck*2.2+state.rodUpgrades.luck*2+(bait.rarity*3)+(state.prestige*2)+(tankBonus("luck")*100)+(weather().rare*100)+(bait.rareBoost*100)+((state.rod.special==="celestial"||state.rod.special==="cosmic")?18:0)+(specObj().id==="lucky"?30:0)+(activeEvent().rare*100);
 const pool=available.map(f=>{
  const req=RARITY[f.rarity].bait;
  let adjusted=f.weight;
  if(req>bait.rarity) adjusted*=0.025;
  else adjusted+=(f.rarity!=="common"?luck*(req+1):0);
  if(f.treasure) adjusted*=0.22+bait.treasureBoost+(state.rod.special==="cosmic"?.25:0)+(specObj().id==="treasure"?.50:0)+activeEvent().treasure;
  return {...f,adjusted:Math.max(.001,adjusted)};
 });
 let total=pool.reduce((a,f)=>a+f.adjusted,0);
 let r=Math.random()*total;
 for(const f of pool){r-=f.adjusted;if(r<=0)return f;}
 return pool[0];
}




function cast(forceBoss=false){
 if(casting||reel.active)return;
 if((settings.realistic||state.rod.name!=="Twig Rod")&&state.rod.dur<=0){$("eventText").textContent="Rod is broken. Repair it in the shop.";return;}
 const bait=baitObj();
 if(!forceBoss&&state.bait!=="Bread Ball"&&(state.baitStock[state.bait]||0)<=0){$("eventText").textContent="Out of selected bait. Buy more or equip Bread Ball.";return;}
 casting=true;
 $("castBtn").disabled=true;
 $("eventText").textContent=forceBoss?"Boss fish rising...":"Waiting for a bite...";
 if(!forceBoss&&state.bait!=="Bread Ball")state.baitStock[state.bait]--;
 splash();
 const wait=Math.max(380,(2600-state.skills.time*220-state.rodUpgrades.time*35-state.prestige*50-tankBonus("time")*900)*(1-activeEvent().catchRate));
 setTimeout(()=>{
  const f=chooseFish(forceBoss);
  if(settings.useBar===false&&!forceBoss){
   const odds={common:.98,rare:.82,epic:.62,legendary:.38,mythic:.22,celestial:.12,abyssal:.06,transcendent:.035,cosmic:.018,treasure:.55};
   if(Math.random()<=(odds[f.rarity]||.7))catchFish(f,true);else loseFish(f,true);
   return;
  }
  $("eventText").innerHTML=`<b class="${f.rarity}">${f.name}</b> is biting!<br>Hit the red zone to catch it.`;
  startReel(f);
 },wait);
}

function startReel(fish){
 casting=false;
 reel.active=true;
 reel.fish=fish;
 reel.pos=0;
 reel.dir=1;
 reel.last=performance.now();
 const r=RARITY[fish.rarity]||RARITY.common;
 reel.redWidth=Math.max(6,(fish.boss?9:r.red)+state.rod.control*38+state.skills.time*.35+state.rodUpgrades.time*.2);
 reel.redLeft=Math.random()*(100-reel.redWidth);
 $("redZone").style.width=reel.redWidth+"%";
 $("redZone").style.left=reel.redLeft+"%";
 $("reelGame").classList.remove("hidden");
 $("castBtn").disabled=false;
 $("castBtn").textContent="🎣 REEL!";
 animateReel();
 if(auto){
  const delay=Math.max(260,1050-state.skills.time*20-state.rodUpgrades.time*12-state.rod.control*900);
  setTimeout(autoReelAttempt,delay);
 }
}

function animateReel(t=performance.now()){
 if(!reel.active)return;
 const dt=(t-reel.last)/16.67; reel.last=t;
 const r=RARITY[reel.fish.rarity]||RARITY.common;
 const control=1-state.rod.control-state.skills.time*.01-state.rodUpgrades.time*.006;
 const speed=Math.max(.65,(reel.fish.boss?r.speed*1.35:r.speed)*control);
 reel.pos+=reel.dir*speed*dt;
 if(reel.pos>=98){reel.pos=98;reel.dir=-1;clickSound();}
 if(reel.pos<=0){reel.pos=0;reel.dir=1;clickSound();}
 $("marker").style.left=reel.pos+"%";
 reel.raf=requestAnimationFrame(animateReel);
}

function autoReelAttempt(){
 if(!reel.active||!auto)return;
 const f=reel.fish;
 const rarity=RARITY[f.rarity]||RARITY.common;
 let chance=.90-(rarity.speed-1)*.16+state.rod.control+state.skills.time*.007+state.skills.luck*.004+state.rodUpgrades.time*.004+state.rodUpgrades.luck*.004+tankBonus("luck")*.25;
 if(f.boss)chance-=.16; if(settings.realistic)chance-=.08;
 chance=Math.max(.10,Math.min(.94,chance));
 reel.pos=Math.random()<=chance?reel.redLeft+reel.redWidth/2:(reel.redLeft>50?4:96);
 $("marker").style.left=reel.pos+"%";
 reelClick();
}

function scheduleNextAutoCast(delay=500){
 if(!auto||casting||reel.active)return;
 if(autoTimer)clearTimeout(autoTimer);
 autoTimer=setTimeout(()=>{if(auto&&!casting&&!reel.active)cast(false);},delay);
}

function reelClick(){
 if(!reel.active)return;
 const hit=reel.pos>=reel.redLeft&&reel.pos<=reel.redLeft+reel.redWidth;
 cancelAnimationFrame(reel.raf);
 $("reelGame").classList.add("hidden");
 reel.active=false;
 $("castBtn").disabled=false;
 $("castBtn").textContent="≋ CAST LINE";
 if(hit){ if(Math.random()<lineBreakChance(reel.fish)){ breakLine(reel.fish); } else catchFish(reel.fish,false); }else loseFish(reel.fish,false);
}


function breakLine(f){
 loseSound();
 casting=false;
 reel.active=false;
 $("reelGame").classList.add("hidden");
 $("castBtn").disabled=false;
 $("castBtn").textContent="≋ CAST LINE";
 damageRod(f.boss?6:2);
 streak=0;
 state.combo=1;
 $("eventText").innerHTML=`<div class="catch-preview">${fishThumbHtml(f)}<div><b class="${f.rarity}">${f.name}</b> broke the line!<br><span class="realistic-badge">Realistic Mode</span></div></div>`;
 updateUI();save();scheduleNextAutoCast(800);
}

function damageRod(n=1){if(!settings.realistic&&state.rod.name==="Twig Rod")return;state.rod.dur=Math.max(0,state.rod.dur-n);}


function lineBreakChance(f){
 if(!settings.realistic)return 0;
 const r=RARITY[f.rarity]||RARITY.common;
 let chance=.025+(r.speed-1)*.035-(state.rod.control||0)*.08-(state.skills.time||0)*.0015-(state.rodUpgrades.time||0)*.001;
 if(f.boss)chance+=.06;
 return Math.max(.01,Math.min(.28,chance));
}

function catchFish(f,noBar=false){
 winSound();
 casting=false;
 $("castBtn").disabled=false;
 $("castBtn").textContent="≋ CAST LINE";
 streak++;
 state.combo=Math.min(comboMaxBonus(),1+Math.floor(streak/comboGrowthStep())*(0.18+comboBuildPower()*0.006+comboSkillBarBonus()));
 if(f.rarity!=="common"&&f.rarity!=="treasure")state.rareCaught++;
 state.casts++;
 grantBossTicketsFromCasts();
 
 damageRod(f.boss?5:1);
 if(f.boss){
  state.bossKills++;
  state.bossCollection??={};
  state.bossCollection[f.name]=(state.bossCollection[f.name]||0)+1;
  state.bag[f.name]=(state.bag[f.name]||0)+1;
  const reward=Math.floor(f.base*multiplier()*(specObj().id==="boss"?2:1)*(activeEvent().id==="bloodmoon"?1.75:1));
 const bossDiamonds=bossDiamondReward(f);
  state.coins+=reward;
 state.diamonds+=bossDiamonds;
  gainXP(f.xp);
  $("eventText").innerHTML=`<div class="catch-preview identity-card" style="--fish-color:${fishIdentity(f).color}">${fishThumbHtml(f)}<div>Defeated <b class="${f.rarity}" style="color:${fishIdentity(f).color}">${f.name.toUpperCase()}</b><br>${rarityStars(f.rarity)}<br>+${fmtShort(reward)} coins + 💎 ${bossDiamonds} diamonds!</div></div>`;
 }else{
  const wasNew=isNewCatchName(f.name);
  state.collection[f.name]=(state.collection[f.name]||0)+1;
  const xpGain=gainXP(noBar?Math.floor(f.xp*.45):f.xp);
  if(f.treasure){
   state.diamonds+=Math.floor((f.diamond||1)*(1+(activeEvent().diamond||0)));
   $("eventText").innerHTML=`<div class="catch-preview identity-card" style="--fish-color:${fishIdentity(f).color}">${fishThumbHtml(f)}<div>Found <b class="treasure" style="color:${fishIdentity(f).color}">${f.name.toUpperCase()}</b><br>Converted to 💎 ${Math.floor((f.diamond||1)*(1+(activeEvent().diamond||0)))} diamonds. +${fmtShort(xpGain)} EXP${noBar?" • no-bar penalty":""}<br>${wasNew?'<span class="badge-new">NEW</span>':''}</div></div>`;
  }else{
   state.bag[f.name]=(state.bag[f.name]||0)+1;
   const weight=(Math.random()*RARITY[f.rarity].mult+1).toFixed(2);
   const oldRecord=Number(state.records[f.name]||0);
   const isRecord=Number(weight)>oldRecord;
   state.records[f.name]=Math.max(oldRecord,Number(weight));
   $("eventText").innerHTML=`<div class="catch-preview identity-card" style="--fish-color:${fishIdentity(f).color}">${fishThumbHtml(f)}<div><b class="${f.rarity}" style="color:${fishIdentity(f).color}">${f.name.toUpperCase()}</b><br><span>${rarityStars(f.rarity)}</span><br>${weight} kg • +${fmtShort(xpGain)} EXP${noBar?" • no-bar penalty":""}<br>${wasNew?'<span class="badge-new">NEW</span>':''} ${isRecord?'<span class="badge-record">RECORD</span>':''}</div></div>`;
  }
 }
 $("catchAnim").textContent=f.rarity==="common"?"🐟":"✨🐟";
 $("catchAnim").classList.add("pop");
 setTimeout(()=>$("catchAnim").classList.remove("pop"),350);
 checkQuests();
 checkAchievements();
 maybeStartEvent();
 updateUI();
 save();
 scheduleNextAutoCast(450);
}

function loseFish(f,noBar=false){
 loseSound();
 casting=false;
 $("castBtn").disabled=false;
 $("castBtn").textContent="≋ CAST LINE";
 streak=0;
 state.combo=1;
 damageRod(f.boss?3:1);
 $("eventText").innerHTML=`<div class="catch-preview">${fishThumbHtml(f)}<div>The <b class="${f.rarity}">${f.name}</b> escaped.<br>${noBar?"No-bar penalty hit you.":"Reaction time betrayed you. Historic tragedy."}</div></div>`;
 updateUI();
 save();
 scheduleNextAutoCast(650);
}

function sellFish(name){
 if(state.locked[name])return alert("This fish is locked.");
 const count=state.bag[name]||0; if(!count)return;
 const value=fishSellValue(name)*count;
 state.coins+=value;
 delete state.bag[name];
 $("eventText").textContent=`Sold ${count} ${name} for ${value} coins.`;
 updateUI(); save();
}
function sellAll(){
 let total=0,sold=0;
 Object.keys(state.bag).forEach(n=>{
  if(state.locked[n])return;
  const c=state.bag[n];
  total+=fishSellValue(n)*c;
  sold+=c;
  delete state.bag[n];
 });
 state.coins+=total;
 $("eventText").textContent=`Sold ${sold} fish for ${total} coins.`;
 updateUI(); save();
}
function toggleLockFish(name){state.locked[name]=!state.locked[name];updateUI();save();}

function addTank(name,tier=0){
 if(state.tank.length>=tankSlots())return alert("Tank is full. Upgrade it or level up.");
 if(mutatedBagCount(name,tier)<=0)return;
 removeMutatedFish(name,tier,1);
 state.tank.push({name,tier});
 updateUI();save();
}
function removeTank(i){
 const entry=state.tank[i];
 const name=typeof entry==="string"?entry:entry.name;
 const tier=typeof entry==="string"?0:(entry.tier||0);
 state.tank.splice(i,1);
 addMutatedFish(name,tier,1);
 updateUI();save();
}
function upgradeTank(){
 const cost=state.tankLevel*25;
 if(state.diamonds<cost)return alert("Not enough diamonds.");
 state.diamonds-=cost;
 state.tankLevel++;
 updateUI();save();
}

function comboGrowthStep(){
 const lv=state.skills.combo||0;
 return Math.max(3,9-Math.floor(lv/7));
}
function comboMaxBonus(){
 const lv=state.skills.combo||0;
 return 3 + lv*0.13;
}
function comboBuildPower(){
 return state.skills.combo||0;
}
function comboSkillBarBonus(){
 return (state.skills.combo||0)*0.0033;
}
function skillDetail(skill){
 const lv=state.skills?.[skill]||0;
 if(skill==="time")return `TIME Lv.${lv}\n-${lv*220}ms bite wait\n+${(lv*.35).toFixed(1)}% red-zone size\nImproves active and auto fishing control.`;
 if(skill==="luck")return `LUCK Lv.${lv}\n+${(lv*2.2).toFixed(1)} rarity score\n+${(lv*.4).toFixed(1)}% auto-reel help\nBetter odds for rare fish.`;
 if(skill==="value")return `VALUE Lv.${lv}\n+${lv*8}% fish sell value\nWorks with rods, tank, bait, combo, lodge, and Realistic Mode.`;
 if(skill==="xp")return `XP Lv.${lv}\n+${lv*8}% catch XP\nWorks with bait, tank, combo, lodge, and Realistic Mode.`;
 if(skill==="combo")return `COMBO Lv.${lv}
Total: x${displayedComboMultiplier().toFixed(2)}
Current: x${currentComboMultiplier().toFixed(2)}
Skill: +x${comboSkillMultiplierBonus().toFixed(2)}
Max: x${comboMaxBonus().toFixed(2)}
EXP: +${(comboXpBonus()*100).toFixed(1)}%
Value: +${(comboValueBonus()*100).toFixed(1)}%`;
 return "";
}
function refreshSkillTooltips(){
 document.querySelectorAll("[data-skill]").forEach(btn=>{
   const s=btn.dataset.skill;
   btn.setAttribute("data-tip",skillDetail(s));
 });
}

function buySkill(s){
 if(state.points<=0)return;
 state.points--;
 state.skills[s]++;
 updateUI();save();
}
function respecSkills(){
 const spent=state.skills.time+state.skills.luck+state.skills.value+state.skills.xp+(state.skills.combo||0);
 if(spent<=0)return alert("No skill points spent.");
 const originalCost=Math.max(25,Math.floor(25+state.level*8+spent*3));
 const cost=Math.max(1,Math.ceil(originalCost*.01));
 if(state.diamonds<cost)return alert(`Need ${cost} diamonds to respec.`);
 if(!confirm(`Respec all skills for ${cost} diamonds? You get ${spent} points back.`))return;
 state.diamonds-=cost;
 state.points+=spent;
 state.skills={time:0,luck:0,value:0,xp:0,combo:0};
 updateUI();save();
}
function rodUpgradeCost(kind){const lv=state.rodUpgrades[kind]||0;return Math.floor(5+lv*lv*1.25+lv*8);}
function upgradeRod(kind){
 const lv=state.rodUpgrades[kind]||0;
 if(lv>=50)return alert("Maxed.");
 const cost=rodUpgradeCost(kind);
 if(state.diamonds<cost)return alert("Not enough diamonds.");
 state.diamonds-=cost;
 state.rodUpgrades[kind]=lv+1;
 updateUI();save();
}


function wireShopTabs(){
 document.querySelectorAll("[data-shop-tab]").forEach(btn=>{
  btn.onclick=()=>{
   setShopTab(btn.dataset.shopTab);
  };
 });
}

function setShopTab(tab){
 shopTab=tab;
 document.querySelectorAll("[data-shop-tab]").forEach(b=>{
   if(b.dataset.shopTab===tab)b.classList.add("active");
   else b.classList.remove("active");
 });
 renderShop();
 renderRodUpgrades();
 renderZones();
}

function sellBaitPack(item){
 if(!item || item.name==="Bread Ball")return alert("Bread Ball cannot be sold.");
 const stock=state.baitStock[item.name]||0;
 if(stock<10)return alert("You need at least 10 bait to sell a pack.");
 state.baitStock[item.name]=stock-10;
 state.coins+=item.cost||0;
 if(state.bait===item.name && state.baitStock[item.name]<=0)state.bait="Bread Ball";
 $("eventText").textContent=`Sold 10 ${item.name} for ${fmtShort(item.cost||0)} coins.`;
 updateUI();save();
}


function ownsRod(name){
 state.ownedRods ||= ["Twig Rod"];
 return state.ownedRods.includes(name);
}
function buyRod(item){
 if(!item || !item.name)return;
 if(ownsRod(item.name))return equipRod(item);
 if(state.coins<(item.cost||0))return alert("Not enough coins.");
 state.coins-=item.cost||0;
 state.ownedRods.push(item.name);
 equipRod(item);
 $("eventText").textContent=`Bought and equipped ${item.name}.`;
 updateUI();save();
}
function equipRod(item){
 if(!item || !item.name)return;
 if(!ownsRod(item.name))return alert("You do not own this rod.");
 state.rod={...item,dur:item.maxDur};
 normalizeRodForMode(!!settings.realistic);
 $("eventText").textContent=`Equipped ${item.name}.`;
 updateUI();save();
}


function currentRodRepairCost(){
 if(!settings.realistic&&state.rod.name==="Twig Rod")return 0;
 return Math.max(25,Math.floor((state.rod.maxDur-state.rod.dur)*8*(state.rod.bonus||1)));
}
function rodConditionClass(){
 const max=state.rod.maxDur||1;
 const pct=(state.rod.dur||0)/max;
 if(pct>.65)return "rod-good";
 if(pct>.30)return "rod-warn";
 return "rod-low";
}
function rodConditionLabel(){
 const max=state.rod.maxDur||1;
 const pct=(state.rod.dur||0)/max;
 if(!settings.realistic&&state.rod.name==="Twig Rod")return "Infinite";
 if(pct>.65)return "Good";
 if(pct>.30)return "Worn";
 return "Critical";
}
function renderRodRepairTop(){
 const repairCost=currentRodRepairCost();
 const full=(state.rod.dur>=state.rod.maxDur)||(!settings.realistic&&state.rod.name==="Twig Rod");
 const div=document.createElement("div");
 div.className=`panel rod-repair-top ${rodConditionClass()}`;
 div.innerHTML=`<h2>🔧 Current Rod</h2>
  <div class="rod-repair-grid">
    <div><b>${state.rod.name}</b><br><small>Condition: <span class="${rodConditionClass()}">${rodConditionLabel()}</span></small></div>
    <div><small>Durability</small><br><b>${(!settings.realistic&&state.rod.name==="Twig Rod")?"∞":`${state.rod.dur}/${state.rod.maxDur}`}</b></div>
    <div><small>Repair Cost</small><br><b>${full?"Fully repaired":fmtShort(repairCost)+" coins"}</b></div>
  </div>
  <button class="repairTopBtn" ${full?"disabled":""}>${full?"Fully Repaired":"Repair Rod"}</button>`;
 const btn=div.querySelector(".repairTopBtn");
 if(btn)btn.onclick=()=>{
  if(full)return;
  if(state.coins<repairCost)return alert("Not enough coins.");
  state.coins-=repairCost;
  state.rod.dur=state.rod.maxDur;
  updateUI();save();
 };
 return div;
}

function renderShop(){
 const box=$("shopList"); if(!box)return;
 const hint=$("shopHint");
 const zbox=$("shopZoneList");
 const up=$("rodUpgradePanel");
 box.innerHTML="";
 if(zbox)zbox.innerHTML="";
 if(up)up.style.display=shopTab==="upgrades"?"block":"none";

 if(hint){
   const text={
    rods:"Buy or equip rods. The starter rod can always be re-equipped for free.",
    baits:"Buy bait packs. Better bait improves rarity, XP, value, and treasure odds.",
    travel:"Unlock new fishing zones and travel between them.",
    upgrades:"Spend diamonds to upgrade your current rod bonuses."
   }[shopTab]||"Choose a shop category.";
   hint.innerHTML=`<b>${shopTab.toUpperCase()}</b><br>${text}`;
 }

 if(shopTab==="rods"){
  box.appendChild(renderRodRepairTop());
  RODS.forEach(item=>{
   const owned=ownsRod(item.name);
   const equipped=state.rod.name===item.name;
   const div=document.createElement("div");
   div.className=`item shop-card-compact rod-shop-card ${itemTierClass("rod",item)}`;
   div.setAttribute("data-tip",item.info);
   div.innerHTML=`${rodThumbHtml(item)}<div><b>${item.name}</b><br><span class="shop-cost">Cost: <b>${shopCostLabel(item.cost)}</b></span><br><small>${item.info}</small><br><span class="tag">Value x${item.bonus}</span> <span class="tag">Control +${Math.round(item.control*100)}%</span> <span class="tag">Dur ${item.maxDur}</span> <span class="tag">${owned?"Owned":"Not Owned"}</span></div><div class="rod-actions rod-actions-row"><button class="equipRod" ${!owned||equipped?"disabled":""}>${equipped?"Equipped":"Equip"}</button>${item.cost?`<button class="buyRod" ${owned?"disabled":""}>Buy ${fmtShort(item.cost)}</button>`:""}</div>`;
   const equip=div.querySelector(".equipRod");
   if(equip){
    equip.title=`Equip ${item.name}`;
    equip.onclick=()=>equipRod(item);
   }
   const buy=div.querySelector(".buyRod");
   if(buy){
    buy.title=`Buy ${item.name} for ${fmtShort(item.cost||0)} coins`;
    buy.onclick=()=>buyRod(item);
   }
   box.appendChild(div);
  });
  return;
 }

 if(shopTab==="baits"){
  BAITS.forEach(item=>{
   const equipped=state.bait===item.name;
   const stock=state.baitStock[item.name]||0;
   const div=document.createElement("div");
   div.className=`item shop-card-compact bait-shop-card ${itemTierClass("bait",item)}`; div.setAttribute("data-tip",item.info);
   div.innerHTML=`${baitThumbHtml(item)}<div><b>${item.name}</b><br><span class="shop-cost">Cost: <b>${shopPackCostLabel(item)}</b></span><br><small>${item.info}</small><br><span class="tag">Tier ${item.rarity}</span> <span class="tag">XP +${Math.round(item.xpBoost*100)}%</span> <span class="tag">Value +${Math.round(item.valueBoost*100)}%</span> <span class="tag">Stock: ${item.name==="Bread Ball"?"∞":stock}</span></div><div class="bait-actions bait-actions-row"><button class="equip">${equipped?"Equipped":"Equip"}</button>${item.cost?`<button class="buy">Buy ${fmtShort(item.cost)}</button><button class="sellBait" ${stock<10?"disabled":""}>Sell</button>`:""}</div>`;
   div.querySelector(".equip").onclick=()=>{
    if(item.name!=="Bread Ball"&&stock<=0)return alert("You own none.");
    state.bait=item.name; updateUI();save();
   };
   const buy=div.querySelector(".buy");
   if(buy){
    buy.title=`Buy 10 ${item.name} for ${fmtShort(item.cost)} coins`;
    buy.onclick=()=>{
     if(state.coins<item.cost)return alert("Not enough coins.");
     state.coins-=item.cost;
     state.baitStock[item.name]=(state.baitStock[item.name]||0)+10;
     updateUI();save();
    };
   }
   const sell=div.querySelector(".sellBait");
   if(sell){
    sell.title=`Sell 10 ${item.name} for ${fmtShort(item.cost)} coins`;
    sell.onclick=()=>sellBaitPack(item);
   }
   box.appendChild(div);
  });
  return;
 }

 if(shopTab==="travel"){
  if(zbox) renderZones();
  else box.innerHTML=`<div class="panel shop-empty">Travel list unavailable.</div>`;
  return;
 }

 if(shopTab==="upgrades"){
  box.innerHTML=`<div class="panel shop-empty">Rod upgrades are shown below.</div>`;
  return;
 }
}
function renderRodUpgrades(){
 const box=$("rodUpgradePanel"); if(!box)return; if(typeof shopTab!=="undefined"&&shopTab!=="upgrades"){box.innerHTML="";box.style.display="none";return;} box.style.display="block";
 box.innerHTML=`<h2>💎 Rod Diamond Upgrades</h2><p>Permanent upgrades for this character.</p><div class="upgrade-grid">
 ${["xp","luck","value","time"].map(k=>{
  const label={xp:"📘 XP +2%",luck:"🎲 Luck +2",value:"💰 Value +2%",time:"⏱ Time"}[k];
  const lv=state.rodUpgrades[k]||0;
  return `<button onclick="upgradeRod('${k}')">${label}<br><small>Lv ${lv}/50 • Cost 💎 ${rodUpgradeCost(k)}</small></button>`;
 }).join("")}</div>`;
}
function renderBag(){
 const box=$("bagList"); if(!box)return;
 box.innerHTML="";
 const summary=document.createElement("div");
 summary.className="bag-summary";
 summary.innerHTML=`<b>Bag Summary</b><br>Fish Stored: ${bagTotal()}<br>Total Sell Value: 💰 ${bagTotalValue()}<br>Locked Fish: ⭐ ${lockedCount()}<br>Diamonds: 💎 ${state.diamonds}`;
 box.appendChild(summary);
 const names=Object.keys(state.bag);
 if(!names.length){const empty=document.createElement("div");empty.className="panel";empty.textContent="Bag empty.";box.appendChild(empty);return;}
 names.sort().forEach(n=>{
  const f=FISH.find(x=>x.name===n); if(!f)return;
  const c=state.bag[n], each=fishSellValue(n), val=each*c, locked=!!state.locked[n];
  const div=document.createElement("div");
  div.className="item fish-row";
  div.innerHTML=`${fishThumbHtml(f)}<div><b class="${f.rarity}" style="color:${fishIdentity(f).color}">${locked?"⭐ ":""}${n}</b><br><small>${f.rarity.toUpperCase()} • ${c} owned • ${each} each • Total ${val}</small></div><div class="fish-actions"><button class="lockBtn">${locked?"Unlock":"Lock"}</button><button class="tankBtn">Tank</button><button class="sellOneBtn" ${locked?"disabled":""}>Sell 1</button><button class="sellBtn" ${locked?"disabled":""}>Sell All ${val}</button></div>`;
  div.querySelector(".lockBtn").onclick=()=>toggleLockFish(n);
  div.querySelector(".tankBtn").onclick=()=>addTank(n);
  div.querySelector(".sellOneBtn").onclick=()=>sellOneFish(n);
  div.querySelector(".sellBtn").onclick=()=>sellFish(n);
  box.appendChild(div);
 });
}


function mutationStars(tier){
 return tier>0 ? "★".repeat(tier) : "";
}
function fishDisplayName(name,tier=0){
 return `${mutationStars(tier)}${tier>0?" ":""}${name}`;
}
function breedingSecondsForFish(name,tier=0){
 const f=FISH.find(x=>x.name===name);
 const rarity=f?.rarity||"common";
 const base={
  common:30,
  rare:60,
  epic:120,
  legendary:300,
  mythic:600,
  celestial:1200,
  abyssal:1800,
  transcendent:2700,
  cosmic:3600,
  treasure:120
 }[rarity]||60;
 const tierMult=1+(tier*.75);
 const tankReduction=Math.min(.35,((state.tankLevel||1)-1)*.02);
 return Math.max(15,Math.floor(base*tierMult*(1-tankReduction)));
}
function mutationPerkMultiplier(tier=0){
 return Math.pow(2,tier);
}
function mutationKey(name,tier=0){
 return `${name}__m${tier}`;
}
function parseMutationKey(key){
 const parts=String(key).split("__m");
 return {name:parts[0],tier:Number(parts[1]||0)};
}
function mutatedBagCount(name,tier=0){
 if(tier===0)return state.bag?.[name]||0;
 return state.mutatedFish?.[mutationKey(name,tier)]||0;
}
function removeMutatedFish(name,tier,count=1){
 if(tier===0){
  state.bag[name]=(state.bag[name]||0)-count;
  if(state.bag[name]<=0)delete state.bag[name];
 }else{
  const k=mutationKey(name,tier);
  state.mutatedFish[k]=(state.mutatedFish[k]||0)-count;
  if(state.mutatedFish[k]<=0)delete state.mutatedFish[k];
 }
}
function addMutatedFish(name,tier,count=1){
 if(tier===0){
  state.bag[name]=(state.bag[name]||0)+count;
 }else{
  const k=mutationKey(name,tier);
  state.mutatedFish[k]=(state.mutatedFish[k]||0)+count;
 }
}
function mutationPerkText(name,tier){
 const f=FISH.find(x=>x.name===name);
 if(!f)return "Unknown mutation";
 const base=(RARITY[f.rarity]?.mult||1);
 const normal=base*(1+(state.tankLevel-1)*.18);
 const boosted=normal*mutationPerkMultiplier(tier);
 const pct=boosted.toFixed(1);
 const label=tier>0?`${mutationStars(tier)} mutation`: "normal";
 if(f.perk==="value")return `${label}: +${pct}% fish sell value`;
 if(f.perk==="xp")return `${label}: +${pct}% catch XP`;
 if(f.perk==="luck")return `${label}: +${pct}% rare/auto odds`;
 if(f.perk==="time")return `${label}: stronger time perk`;
 return `${label}: ${f.perk}`;
}

function tankPerkText(f,tier=0){
 if(!f)return "Unknown perk";
 const base=(RARITY[f.rarity]?.mult||1);
 const scaled=base*(1+(state.tankLevel-1)*.18)*mutationPerkMultiplier(tier)*(f.boss?2:1);
 const pct=scaled.toFixed(1);
 const star=tier>0?` ${mutationStars(tier)}`:"";
 if(f.perk==="value")return `Value perk${star}: +${pct}% fish sell value`;
 if(f.perk==="xp")return `XP perk${star}: +${pct}% catch XP`;
 if(f.perk==="time")return `Time perk${star}: stronger bite/reel assist`;
 if(f.perk==="luck")return `Luck perk${star}: +${pct}% rare/auto odds`;
 if(f.perk==="diamond")return `Diamond perk${star}: treasure utility`;
 return `Perk${star}: ${f.perk}`;
}
function totalTankPerksHtml(){
 const sums={value:0,xp:0,time:0,luck:0};
 (state.tank||[]).forEach(entry=>{
   const name=typeof entry==="string"?entry:entry.name;
   const tier=typeof entry==="string"?0:(entry.tier||0);
   const f=FISH.find(x=>x.name===name); if(!f||!sums.hasOwnProperty(f.perk))return;
   sums[f.perk]+=(RARITY[f.rarity]?.mult||1)*(1+(state.tankLevel-1)*.18)*mutationPerkMultiplier(tier);
 });
 return `<span class="perk-line">Value: +${sums.value.toFixed(1)}%</span>
 <span class="perk-line">XP: +${sums.xp.toFixed(1)}%</span>
 <span class="perk-line">Luck: +${sums.luck.toFixed(1)}%</span>
 <span class="perk-line">Time fish equipped: ${sums.time>0?"Yes":"No"}</span>`;
}

function renderTank(){
 const info=$("tankInfo"); if(!info)return;
 state.mutatedFish??={};
 state.tank??=[];
 const cost=state.tankLevel*25;
 info.innerHTML=`Tank Level: ${state.tankLevel}<br>Upgrade cost: 💎 ${cost}<br>Slots: ${state.tank.length}/${tankSlots()}<br>Fish perks scale with Tank Level and Mutation Tier.<br><br>${totalTankPerksHtml()}`;
 $("upgradeTankBtn").textContent=`Upgrade Tank - ${cost} diamonds`;
 $("upgradeTankBtn").onclick=upgradeTank;

 const list=$("tankList"); list.innerHTML="";
 state.tank.forEach((entry,i)=>{
  const name=typeof entry==="string"?entry:entry.name;
  const tier=typeof entry==="string"?0:(entry.tier||0);
  const f=FISH.find(x=>x.name===name); if(!f)return;
  const div=document.createElement("div");
  div.className="item fish-row "+(tier>0?"mutation-card":"");
  div.innerHTML=`${fishThumbHtml(f)}<div><b class="${f.rarity}" style="color:${fishIdentity(f).color}">${fishDisplayName(name,tier)}</b><br><small>${tankPerkText(f,tier)}</small></div><button>Remove</button>`;
  div.querySelector("button").onclick=()=>removeTank(i);
  list.appendChild(div);
 });

 const av=$("tankAvailable"); av.innerHTML="";
 Object.keys(state.bag||{}).forEach(n=>{
  const f=FISH.find(x=>x.name===n); if(!f||f.treasure)return;
  const div=document.createElement("div");
  div.className="item fish-row";
  div.innerHTML=`${fishThumbHtml(f)}<div><b class="${f.rarity}" style="color:${fishIdentity(f).color}">${n}</b><br><small>${state.bag[n]} in Bag • ${tankPerkText(f,0)}</small></div><button>Add</button>`;
  div.querySelector("button").onclick=()=>addTank(n,0);
  av.appendChild(div);
 });
 Object.keys(state.mutatedFish||{}).forEach(k=>{
  const parsed=parseMutationKey(k);
  const f=FISH.find(x=>x.name===parsed.name); if(!f)return;
  const count=state.mutatedFish[k]||0; if(count<=0)return;
  const div=document.createElement("div");
  div.className="item fish-row mutation-card";
  div.innerHTML=`${fishThumbHtml(f)}<div><b class="${f.rarity}" style="color:${fishIdentity(f).color}">${fishDisplayName(parsed.name,parsed.tier)}</b><br><small>${count} mutated • ${tankPerkText(f,parsed.tier)}</small></div><button>Add</button>`;
  div.querySelector("button").onclick=()=>addTank(parsed.name,parsed.tier);
  av.appendChild(div);
 });
}
function zoneFishFor(z){
 return FISH.filter(f=>!f.boss && (f.zones||[]).includes(z.name));
}
function zoneBenefitTip(z){
 const fish=zoneFishFor(z);
 const fishNames=fish.slice(0,8).map(f=>`${f.name} (${f.rarity})`).join(", ") || "No unique fish listed";
 const more=fish.length>8?` +${fish.length-8} more`:"";
 return `${z.name}
${z.benefit||"Standard fishing zone."}
Unlock: Level ${z.minLevel}+ • ${z.cost?fmtShort(z.cost)+" coins":"Free"}
Unique catches: ${fishNames}${more}`;
}
function zoneCatchPreviewHtml(z){
 const fish=zoneFishFor(z);
 const normal=fish.filter(f=>!f.treasure).map(f=>f.name).join(", ") || "None";
 const treasure=fish.filter(f=>f.treasure).map(f=>`${f.name} (+${f.diamond}💎)`).join(", ") || "None";
 return `<div class="zone-catches"><small><b>Fish:</b> ${normal}</small><small><b>Treasures:</b> ${treasure}</small></div>`;
}

function renderZones(){
 const box=$("shopZoneList")||$("zoneList");
 if(!box)return;
 if($("shopZoneList")&&typeof shopTab!=="undefined"&&shopTab!=="travel"){box.innerHTML="";return;}
 box.innerHTML="";
 ZONES.forEach(z=>{
  const unlocked=state.unlocked.includes(z.name);
  const active=state.zone===z.name;
  const div=document.createElement("div");
  div.className=`item zone-shop-card ${itemTierClass("zone",z)}`;
  const tip=zoneBenefitTip(z);
  div.setAttribute("data-tip",tip);
  div.setAttribute("title",tip);
  div.innerHTML=`${zoneThumbHtml(z)}<div><b>${z.name}</b><br><span class="shop-cost">Unlock: <b>${zoneCostLabel(z)}</b></span><br><small>${z.benefit||"Standard fishing zone."}</small>${zoneCatchPreviewHtml(z)}</div><button>${active?"Active":unlocked?"Travel":"Unlock "+fmtShort(z.cost||0)}</button>`;
  div.querySelector("button").onclick=()=>{
   if(active)return;
   if(unlocked){state.zone=z.name;show("game");updateUI();save();return;}
   if(state.level<z.minLevel)return alert("Level too low.");
   if(state.coins<z.cost)return alert("Need more coins.");
   state.coins-=z.cost;
   state.unlocked.push(z.name);
   state.zone=z.name;
   show("game");
   updateUI();save();
  };
  box.appendChild(div);
 });
}
function showQuestPopup(title,coins,xp){
 const pop=$("questPopup"),txt=$("questPopupText");
 if(!pop||!txt)return;
 txt.innerHTML=`<b>${title}</b><br><br>Rewards:<br>💰 ${coins} coins<br>📘 ${xp} XP`;
 pop.classList.remove("hidden");
}
function checkQuests(){
 QUESTS.forEach(q=>{
  if(!state.quests[q.id]&&q.check(state)){
   state.quests[q.id]=true;
   state.coins+=q.reward.coins;
   gainXP(q.reward.xp);
   showQuestPopup(q.title,q.reward.coins,q.reward.xp);
  }
 });
}

function renderPrestigeTopPanel(){
 const box=$("prestigeTopPanel");
 if(!box)return;

 const next=prestigeNextLevel();
 const needLevel=prestigeLevelRequirement(next);
 const goldCost=prestigeGoldCost(next);
 const diamondCost=prestigeDiamondCost(next);

 const levelOk=state.level>=needLevel;
 const goldOk=state.coins>=goldCost;
 const diamondOk=state.diamonds>=diamondCost;

 box.innerHTML=`<h2>⭐ Prestige</h2>
 <div><b>Current Prestige:</b> ${state.prestige||0}</div>
 <div><b>Current Bonus:</b> +${prestigeBoostPercent()}% EXP / Value</div>
 <div class="prestige-grid">
   <div class="prestige-req"><small>Next</small><br><b>Prestige ${next}</b></div>
   <div class="prestige-req"><small>Status</small><br><b>${canPrestigeNow()?'<span class="prestige-ok">Ready</span>':'<span class="prestige-no">Not Ready</span>'}</b></div>
   <div class="prestige-req"><small>Level</small><br><b class="${levelOk?'prestige-ok':'prestige-no'}">${state.level} / ${needLevel}</b></div>
   <div class="prestige-req"><small>Gold</small><br><b class="${goldOk?'prestige-ok':'prestige-no'}">${fmtShort(state.coins)} / ${fmtShort(goldCost)}</b></div>
   <div class="prestige-req"><small>Diamonds</small><br><b class="${diamondOk?'prestige-ok':'prestige-no'}">${fmtShort(state.diamonds)} / ${fmtShort(diamondCost)}</b></div>
   <div class="prestige-req"><small>Next Bonus</small><br><b>+${next*12}%</b></div>
 </div>
 <button id="prestigeTopBtn">Prestige</button>`;

 const btn=$("prestigeTopBtn");
 if(btn)btn.onclick=prestige;
}

function renderQuests(){
 renderPrestigeTopPanel();
 checkQuests();
 const box=$("questList"); if(!box)return;
 box.innerHTML=`<div class="panel"><b>Boss Fish</b><br><small>Available every 50 casts: 50, 100, 150...</small></div>`;
 QUESTS.forEach(q=>{
  const done=!!state.quests[q.id];
  const div=document.createElement("div");
  div.className="item";
  div.innerHTML=`<div><b class="${done?"done":""}">${done?"✅ ":""}${q.title}</b><br><small>Reward: ${q.reward.coins} coins, ${q.reward.xp} XP</small></div><span>${done?"Done":"Open"}</span>`;
  box.appendChild(div);
 });
}
function renderBook(){
 const rp=$("recordPanel");
 if(rp){
   const found=Object.keys(state.collection||{}).length;
   rp.innerHTML=`<b>Collection Progress</b><br><small>${found}/${FISH.length} entries discovered</small><br><small>Each fish has its own identity color and silhouette. Finally, visual organization, a shocking innovation.</small>`;
 }
 const box=$("bookList"); if(!box)return;
 box.innerHTML="";
 FISH.forEach(f=>{
  const c=state.collection[f.name]||0;
  const rec=state.records[f.name]||0;
  const id=fishIdentity(f);
  const zones=(f.zones||[]).join(", ");
  const div=document.createElement("div");
  div.className="item fish-row identity-row";
  div.style.setProperty("--fish-color",id.color);
  div.innerHTML=`${fishThumbHtml(f)}<div><b class="${f.rarity}" style="color:${c?id.color:"#7d8ca1"}">${c?f.name:"???"}</b><br><small>${f.rarity.toUpperCase()} • ${rarityStars(f.rarity)}</small><br><small>${f.treasure?`Diamond value ${f.diamond}`:`Base ${f.base} coins`} • Best ${rec} kg</small><br><small>Zone: ${zones}</small></div><span>${c}</span>`;
  box.appendChild(div);
 });
}

function renderAchievements(){
 const box=$("achievementList"); if(!box)return;
 box.innerHTML="";
 ACHIEVEMENTS.forEach(a=>{
  const done=!!state.achievements?.[a.id];
  const ready=a.check(state);
  const div=document.createElement("div");
  div.className="item achievement "+(done?"done":"");
  div.innerHTML=`<div><b>${done?"✅ ":""}${a.title}</b><br><small>${a.desc}</small><br><small class="reward">Reward: ${a.reward.coins||0} coins, ${a.reward.diamonds||0} diamonds${a.reward.title?`, title: ${a.reward.title}`:""}</small></div><button ${done||!ready?"disabled":""}>${done?"Claimed":ready?"Claim":"Locked"}</button>`;
  div.querySelector("button").onclick=()=>claimAchievement(a);
  box.appendChild(div);
 });
}

function renderLodge(){
 const panel=$("lodgePanel"); if(!panel)return;
 const cost=(state.lodgeLevel||1)*50000;
 panel.innerHTML=`<h2>🏠 Fishing Lodge Lv.${state.lodgeLevel||1}</h2>
 <div class="lodge-stat"><span>XP Bonus</span><b>+${Math.round(lodgeBonus("xp")*100)}%</b></div>
 <div class="lodge-stat"><span>Value Bonus</span><b>+${Math.round(lodgeBonus("value")*100)}%</b></div>
 <div class="lodge-stat"><span>Upgrade Cost</span><b>${cost} coins</b></div>
 <button onclick="upgradeLodge()">Upgrade Lodge</button>`;
 const e=activeEvent();
 const ep=$("eventPanel");
 if(ep){
  const left=e.id==="none"?"None":`${Math.max(0,Math.ceil((state.activeEvent.until-Date.now())/60000))} min`;
  ep.className="panel event-active";
  ep.innerHTML=`<h2>${e.icon} ${e.name}</h2><p>${e.desc}</p><small>Time left: ${left}</small><button onclick="startRandomEvent()">Force Random Event</button>`;
 }
}

function renderSpecializations(){
 const box=$("specializationList"); if(!box)return;
 box.innerHTML="";
 SPECIALIZATIONS.forEach(s=>{
  const active=state.specialization===s.id;
  const div=document.createElement("div");
  div.className="item spec "+(active?"active":"");
  div.innerHTML=`<div><b>${active?"✅ ":""}${s.name}</b><br><small>${s.desc}</small><br><small class="bonus">${s.bonus}</small></div><button ${active?"disabled":""}>${active?"Active":s.cost?`${s.cost} diamonds`:"Select"}</button>`;
  div.querySelector("button").onclick=()=>setSpecialization(s.id);
  box.appendChild(div);
 });
}

function renderBreeding(){
 const box=$("breedingPanel"); if(!box)return;
 state.breeding??=[];
 state.mutatedFish??={};
 box.innerHTML="";
 const slots=Math.min(3,1+Math.floor((state.tankLevel||1)/5));
 const info=document.createElement("div");
 info.className="panel";
 info.innerHTML=`Hatchery slots: ${state.breeding.length}/${slots}<br><small>Use 2 identical fish of the same mutation tier to create 1 stronger Tank fish.</small><span class="hatchery-note">Normal + Normal → ★ Mutated fish with 2x perk. ★ + ★ → ★★ with 4x perk.</span>`;
 box.appendChild(info);

 state.breeding.forEach((b,i)=>{
  const f=FISH.find(x=>x.name===b.name);
  const ready=Date.now()>=b.readyAt;
  const remaining=Math.max(0,Math.ceil((b.readyAt-Date.now())/1000));
  const div=document.createElement("div");
  div.className="breed-slot mutation-card";
  div.innerHTML=`${fishThumbHtml(f)}<div><b class="${f?.rarity||""}" style="color:${fishIdentity(f).color}">${fishDisplayName(b.name,b.resultTier||((b.tier||0)+1))}</b><br><small>${ready?"Ready":"Ready in "+remaining+"s"} • ${mutationPerkText(b.name,b.resultTier||((b.tier||0)+1))}</small></div><button>${ready?"Claim":"Wait"}</button>`;
  div.querySelector("button").onclick=()=>claimBreeding(i);
  box.appendChild(div);
 });

 Object.keys(state.bag||{}).forEach(n=>{
  if((state.bag[n]||0)<2)return;
  const f=FISH.find(x=>x.name===n); if(!f||f.treasure)return;
  const seconds=breedingSecondsForFish(n,0);
  const div=document.createElement("div");
  div.className="breed-slot";
  div.innerHTML=`${fishThumbHtml(f)}<div><b class="${f.rarity}" style="color:${fishIdentity(f).color}">${n}</b><br><small>${state.bag[n]} available • Uses 2 • Time ${seconds}s • Result ${mutationStars(1)} 2x perk</small></div><button>Mutate</button>`;
  div.querySelector("button").onclick=()=>startBreeding(n,0);
  box.appendChild(div);
 });

 Object.keys(state.mutatedFish||{}).forEach(k=>{
  const parsed=parseMutationKey(k);
  const count=state.mutatedFish[k]||0; if(count<2)return;
  const f=FISH.find(x=>x.name===parsed.name); if(!f)return;
  const seconds=breedingSecondsForFish(parsed.name,parsed.tier);
  const nextTier=parsed.tier+1;
  const div=document.createElement("div");
  div.className="breed-slot mutation-card";
  div.innerHTML=`${fishThumbHtml(f)}<div><b class="${f.rarity}" style="color:${fishIdentity(f).color}">${fishDisplayName(parsed.name,parsed.tier)}</b><br><small>${count} available • Uses 2 • Time ${seconds}s • Result ${mutationStars(nextTier)} ${mutationPerkMultiplier(nextTier)}x perk</small></div><button>Mutate</button>`;
  div.querySelector("button").onclick=()=>startBreeding(parsed.name,parsed.tier);
  box.appendChild(div);
 });
}

function buildTotalBonuses(){
 const prestigeBonus = prestigeBoostPercent();

 const xp =
   (state.skills?.xp||0)*8 +
   (state.rodUpgrades?.xp||0)*2 +
   (tankBonus("xp")*100) +
   ((baitObj?.()||{}).xpBoost||0)*100 +
   (weather().xp||0)*100 +
   (comboXpBonus()*100) +
   (lodgeBonus("xp")*100) +
   (settings.realistic?20:0) +
   (specObj().id==="scholar"?60:0) +
   prestigeBonus;

 const value =
   (state.skills?.value||0)*8 +
   (state.rodUpgrades?.value||0)*2 +
   (tankBonus("value")*100) +
   ((baitObj?.()||{}).valueBoost||0)*100 +
   (weather().value||0)*100 +
   (comboValueBonus()*100) +
   (lodgeBonus("value")*100) +
   (settings.realistic?20:0) +
   (specObj().id==="scholar"?-20:0) +
   (specObj().id==="treasure"?-15:0) +
   prestigeBonus;

 const luck =
   (state.skills?.luck||0)*2.2 +
   (state.rodUpgrades?.luck||0)*2 +
   (tankBonus("luck")*100) +
   ((baitObj?.()||{}).rareBoost||0)*100 +
   ((state.rod?.special==="celestial"||state.rod?.special==="cosmic")?18:0) +
   (specObj().id==="lucky"?30:0) +
   (activeEvent().rare*100) +
   Math.round(prestigeBonus/2);

 const time =
   (state.skills?.time||0)*220 +
   (state.rodUpgrades?.time||0)*35 +
   (state.prestige||0)*50 +
   (tankBonus("time")*900);

 const combo =
   ((state.skills?.combo||0)*5) +
   ((displayedComboMultiplier()-1)*100);

 return {
  xp: Math.max(-99,xp),
  value: Math.max(-99,value),
  luck: Math.max(0,luck),
  time: Math.max(0,time),
  combo: Math.max(0,combo)
 };
}
function bonusFmt(v){return `${v>=0?"+":""}${v.toFixed(1).replace(".0","")}%`;}
function msFmt(v){return `${Math.round(v)}ms faster`;}


let profileHubTab="stats";


function wireProfileHubTabs(){
 document.querySelectorAll("[data-profile-tab]").forEach(b=>{
  b.onclick=()=>{
   setProfileHubTab(b.dataset.profileTab);
  };
 });
}

function setProfileHubTab(tab){
 profileHubTab=tab;
 document.querySelectorAll("[data-profile-tab]").forEach(b=>{
  b.classList.toggle("active",b.dataset.profileTab===tab);
 });
 const stats=$("profileStatsPanel"), inv=$("profileInventoryPanel"), coll=$("profileCollectionPanel");
 if(stats)stats.classList.toggle("hidden",tab!=="stats");
 if(inv)inv.classList.toggle("hidden",tab!=="inventory");
 if(coll)coll.classList.toggle("hidden",tab!=="collection");
 renderProfileHub();
}

function renderProfileHub(){
 const stats=$("profileStatsPanel"), inv=$("profileInventoryPanel"), coll=$("profileCollectionPanel");
 const legacyProfile=$("profilePanel");

 if(stats && legacyProfile && legacyProfile.parentNode!==stats){
  stats.appendChild(legacyProfile);
 }

 if(inv){
  renderBag();
  let bagList=$("bagList");
  if(bagList && bagList.parentNode!==inv){
   inv.innerHTML='<h2>🎒 Inventory</h2><button id="profileSellAllBtn">Sell All Unlocked</button>';
   inv.appendChild(bagList);
  }
  const sellBtn=$("profileSellAllBtn");
  if(sellBtn)sellBtn.onclick=sellAll;
 }

 if(coll){
  renderBook();
  let recordPanel=$("recordPanel"), bookList=$("bookList");
  if(recordPanel && bookList && bookList.parentNode!==coll){
   coll.innerHTML='<h2>📖 Collection</h2>';
   coll.appendChild(recordPanel);
   coll.appendChild(bookList);
  }
 }

 const tab=profileHubTab||"stats";
 if(stats)stats.classList.toggle("hidden",tab!=="stats");
 if(inv)inv.classList.toggle("hidden",tab!=="inventory");
 if(coll)coll.classList.toggle("hidden",tab!=="collection");
 document.querySelectorAll("[data-profile-tab]").forEach(b=>{
  b.classList.toggle("active",b.dataset.profileTab===tab);
 });
}


function renderProfile(){
 const box=$("profilePanel"); if(!box)return;
 const fishTypes=Object.keys(state.collection||{}).length;
 const totalCaught=Object.values(state.collection||{}).reduce((a,b)=>a+b,0);
 const bestRecord=Object.entries(state.records||{}).sort((a,b)=>Number(b[1])-Number(a[1]))[0];
 const title=state.title||state.titles?.[state.titles.length-1]||"No Title";
 box.innerHTML=`<div class="profile-grid">
  <div class="profile-card profile-wide"><h2>${state.name}</h2><small>${title} • Build V3.7</small></div>
  <div class="profile-card"><small>Level</small><br><b>${state.level}</b></div>
  <div class="profile-card"><small>Prestige</small><br><b>${state.prestige}</b><br><small>Boost +${prestigeBoostPercent()}%</small></div>
  <div class="profile-card profile-wide"><small>Next Prestige</small><br><b>${prestigeRequirementText()}</b><br><small>${canPrestigeNow()?"Ready":"Not ready"}</small></div>
  <div class="profile-card"><small>Mode</small><br><b>${settings.realistic?"Realistic":"Normal"}</b></div>
  <div class="profile-card"><small>Coins</small><br><b>${state.coins}</b></div>
  <div class="profile-card"><small>Diamonds</small><br><b>${state.diamonds}</b></div>
  <div class="profile-card"><small>Total Casts</small><br><b>${state.casts}</b></div>
  <div class="profile-card"><small>Boss Kills</small><br><b>${state.bossKills||0}</b></div>
  <div class="profile-card"><small>Species Found</small><br><b>${fishTypes}/${FISH.length}</b></div>
  <div class="profile-card"><small>Total Caught</small><br><b>${totalCaught}</b></div>
  <div class="profile-card"><small>Tank Level</small><br><b>${state.tankLevel}</b></div>
  <div class="profile-card"><small>Lodge Level</small><br><b>${state.lodgeLevel||1}</b></div>
  <div class="profile-card profile-wide"><small>Best Weight</small><br><b>${bestRecord?`${bestRecord[0]} - ${bestRecord[1]} kg`:"None"}</b></div>
  <div class="profile-card profile-wide"><small>Current Rod</small><br><b>${state.rod.name}</b><br><small>Durability ${(!settings.realistic&&state.rod.name==="Twig Rod")?"∞":`${state.rod.dur}/${state.rod.maxDur}`}</small></div>
  <div class="profile-card profile-wide"><small>Combined Build Bonuses <span class="tag">Prestige perks included</span></small><br>
    <b>EXP</b> ${bonusFmt(buildTotalBonuses().xp)} •
    <b>Value</b> ${bonusFmt(buildTotalBonuses().value)} •
    <b>Luck</b> ${bonusFmt(buildTotalBonuses().luck)}<br>
    <b>Time</b> ${msFmt(buildTotalBonuses().time)} •
    <b>Combo</b> ${bonusFmt(buildTotalBonuses().combo)}
  </div>
  <div class="profile-card profile-wide"><small>Sources Included</small><br>
    Skills + Rod Upgrades + Tank + Bait + Weather + Combo + Lodge + Realistic Mode + Specialization + Prestige Perks
  </div>
 </div>`;
}


function renderBoss(){
 const ticketPanel=$("bossTicketPanel"), list=$("bossList"), coll=$("bossCollection");
 if(!ticketPanel||!list||!coll)return;
 state.bossTickets??=0; state.bossCollection??={};
 ticketPanel.innerHTML=`<b>🎫 Boss Tickets: ${state.bossTickets}</b><br><small>Earn 1 ticket every 20 catches. Progress: ${bossTicketProgress()}/20 casts toward next ticket.</small>`;
 list.innerHTML="";
 BOSS_FISH.forEach(b=>{
  const div=document.createElement("div");
  div.className="item fish-row boss-row";
  const count=bossCollectionCount(b.name);
  div.innerHTML=`${fishThumbHtml(b)}<div><b class="${b.rarity}" style="color:${fishIdentity(b).color}">${b.name}</b><br><small>Cost: 🎫 ${b.ticketCost} • Reward: 💰 ${fmtShort(b.base*3)}+ • 💎 ${b.diamondReward[0]}-${b.diamondReward[1]}</small><br><small>Tank Boss Aura: doubled perk • Caught: ${count}</small></div><button ${state.bossTickets<b.ticketCost?"disabled":""}>Fight</button>`;
  div.querySelector("button").onclick=()=>fightBossByName(b.name);
  list.appendChild(div);
 });
 coll.innerHTML="";
 BOSS_FISH.forEach(b=>{
  const c=bossCollectionCount(b.name);
  const div=document.createElement("div");
  div.className="item fish-row";
  div.innerHTML=`${fishThumbHtml(b)}<div><b class="${b.rarity}" style="color:${fishIdentity(b).color}">${b.name}</b><br><small>${c} defeated • ${c>0?"Unlocked":"Not defeated yet"}</small></div>`;
  coll.appendChild(div);
 });
}

function updateUI(){
 const w=weather();
 $("level").textContent=state.level;
 if($("playerLabel"))$("playerLabel").textContent=state.name;
 $("xpText").textContent=`${state.xp} / ${state.xpNeed}`;
 $("xpBar").style.width=Math.min(100,state.xp/state.xpNeed*100)+"%";
 $("coins").textContent=fmtShort(state.coins);
 const hd=$("headerDiamonds"); if(hd) hd.textContent=fmtShort(state.diamonds);
 $("points").textContent=`${state.points} pts`;
 ["time","luck","value","xp","combo"].forEach(s=>{const el=$(s+"Lv"); if(el) el.textContent=`Lv.${state.skills[s]||0}`;});
 refreshSkillTooltips();
 if($("zoneName"))$("zoneName").textContent=state.zone;
 $("zoneTitle").textContent=state.zone;
 $("weatherBadge").textContent=`${w.icon} ${w.name}`;
 $("weatherBadge").setAttribute("data-tip",`${w.name}\nRare fish: +${Math.round(w.rare*100)}%\nValue: +${Math.round(w.value*100)}%\nXP: +${Math.round(w.xp*100)}%`);
 if($("rodName"))$("rodName").textContent=state.rod.name;
 $("rodDurability").textContent=(!settings.realistic&&state.rod.name==="Twig Rod")?"∞":`${state.rod.dur}/${state.rod.maxDur}`;
 if($("baitName"))$("baitName").textContent=state.bait;
 if($("baitStock"))$("baitStock").textContent=state.bait==="Bread Ball"?"∞":(state.baitStock[state.bait]||0);
 if($("diamonds"))$("diamonds").textContent=state.diamonds;
 if($("tankLevel"))$("tankLevel").textContent=state.tankLevel;
 if($("prestige"))$("prestige").textContent=state.prestige;
 if($("bagCount"))$("bagCount").textContent=bagTotal();
 $("combo").innerHTML=`Combo x${displayedComboMultiplier().toFixed(2)}<br><small>Current x${currentComboMultiplier().toFixed(2)} + Skill x${comboSkillMultiplierBonus().toFixed(2)}</small>`;
 document.body.classList.remove("weather-rain","weather-storm","weather-aurora");
 if(w.name==="Rain")document.body.classList.add("weather-rain");
 if(w.name==="Storm")document.body.classList.add("weather-storm");
 if(w.name==="Aurora")document.body.classList.add("weather-aurora");
 $("lake").className="lake "+zoneObj().cls;
 if(!reel.active)$("castBtn").textContent="≋ CAST LINE";
 $("autoBtn").textContent=state.autoUnlocked?`Auto: ${auto?"ON":"OFF"}`:"Auto: Lv 15";
 renderShop();
 renderRodUpgrades();
 renderBag();
 renderTank();
 renderZones();
 renderPrestigeTopPanel();
 renderQuests();
 renderBook(); renderAchievements(); renderLodge();
 renderBoss();
 renderProfileHub(); renderSpecializations(); renderBreeding(); renderProfile();
}


function prestigeNextLevel(){
 return (state.prestige||0)+1;
}
function prestigeLevelRequirement(next=prestigeNextLevel()){
 const req=[25,40,55,75,100,125,150,175,200,250];
 return req[Math.max(0,next-1)]|| (250 + (next-10)*25);
}
function prestigeGoldCost(next=prestigeNextLevel()){
 const cost=[100000,500000,2500000,10000000,50000000,250000000,1000000000,5000000000,25000000000,100000000000];
 return cost[Math.max(0,next-1)]|| Math.floor(100000000000*Math.pow(4,next-10));
}
function prestigeDiamondCost(next=prestigeNextLevel()){
 const cost=[0,0,0,100,250,500,1000,2500,5000,10000];
 return cost[Math.max(0,next-1)]|| Math.floor(10000*Math.pow(1.8,next-10));
}
function prestigeBoostPercent(){
 return (state.prestige||0)*12;
}
function prestigeRequirementText(){
 const next=prestigeNextLevel();
 const lv=prestigeLevelRequirement(next);
 const gold=prestigeGoldCost(next);
 const dia=prestigeDiamondCost(next);
 return `Next Prestige ${next}: Level ${lv}, 💰 ${fmtShort(gold)}${dia>0?`, 💎 ${fmtShort(dia)}`:""}`;
}
function canPrestigeNow(){
 const next=prestigeNextLevel();
 return state.level>=prestigeLevelRequirement(next) &&
        state.coins>=prestigeGoldCost(next) &&
        state.diamonds>=prestigeDiamondCost(next);
}

function prestige(){
 const next=prestigeNextLevel();
 const needLevel=prestigeLevelRequirement(next);
 const goldCost=prestigeGoldCost(next);
 const diamondCost=prestigeDiamondCost(next);

 if(state.level<needLevel)return alert(`Reach level ${needLevel} to prestige.`);
 if(state.coins<goldCost)return alert(`Not enough gold. Need ${fmtShort(goldCost)}.`);
 if(state.diamonds<diamondCost)return alert(`Not enough diamonds. Need ${fmtShort(diamondCost)}.`);

 const msg=`Prestige ${next} costs:\nLevel ${needLevel}\nGold ${fmtShort(goldCost)}${diamondCost>0?`\nDiamonds ${fmtShort(diamondCost)}`:""}\n\nCurrent Prestige Boost after upgrade: +${next*12}% global value/EXP scaling.\n\nPrestige resets most progression but keeps collection, records, boss collection, diamonds after cost, and diamond upgrades like rod upgrades, tank level, specialization, and mutated fish/tank progress.`;
 if(!confirm(msg))return;

 const keptBook=state.collection;
 const keptRecords=state.records;
 const keptBossCollection=state.bossCollection||{};
 const keptTitles=state.titles||[];
 const keptTitle=state.title||"";
 const keptDiamonds=state.diamonds-diamondCost;
 const keptRodUpgrades={...(state.rodUpgrades||{})};
 const keptTankLevel=state.tankLevel||1;
 const keptSpecialization=state.specialization||"balanced";
 const keptTank=[...(state.tank||[])];
 const keptMutatedFish={...(state.mutatedFish||{})};
 const keptBreeding=[...(state.breeding||[])];
 const name=state.name;

 state.coins-=goldCost;
 const p=next;
 state=freshState(name);
 state.collection=keptBook;
 state.records=keptRecords;
 state.bossCollection=keptBossCollection;
 state.titles=keptTitles;
 state.title=keptTitle;
 state.diamonds=keptDiamonds;
 state.rodUpgrades={...state.rodUpgrades,...keptRodUpgrades};
 state.tankLevel=Math.max(state.tankLevel||1,keptTankLevel);
 state.specialization=keptSpecialization;
 state.tank=keptTank;
 state.mutatedFish=keptMutatedFish;
 state.breeding=keptBreeding;
 state.prestige=p;
 state.coins=250+p*100;
 updateUI(); save(); show("game");
}

function setupTooltip(){
 const tip=$("tooltip");
 document.body.addEventListener("mousemove",e=>{
  const el=e.target.closest("[data-tip]");
  if(!el){tip.style.display="none";return;}
  tip.textContent=el.getAttribute("data-tip");
  tip.style.display="block";
  tip.style.left=Math.min(window.innerWidth-290,e.clientX+14)+"px";
  tip.style.top=(e.clientY+14)+"px";
 });
 document.body.addEventListener("mouseleave",()=>tip.style.display="none");
}


const SAVE_SCHEMA_VERSION=1;
function allSaveKeys(){
 return [
  "moonCastStableSlot1","moonCastStableSlot2","moonCastStableSlot3",
  "moonCastStableActiveSlot","moonCastStableSettings",
  
 ];
}
function collectAllSaves(){
 const payload={
  game:"Moon Cast Fishing",
  version:"3.7",
  schema:SAVE_SCHEMA_VERSION,
  exportedAt:new Date().toISOString(),
  saves:{}
 };
 allSaveKeys().forEach(k=>{
  const v=localStorage.getItem(k);
  if(v!==null)payload.saves[k]=v;
 });
 return payload;
}
function downloadText(filename,text){
 const blob=new Blob([text],{type:"application/json"});
 const url=URL.createObjectURL(blob);
 const a=document.createElement("a");
 a.href=url;
 a.download=filename;
 document.body.appendChild(a);
 a.click();
 a.remove();
 URL.revokeObjectURL(url);
}
function exportAllSaves(){
 const payload=collectAllSaves();
 downloadText(`moon_cast_save_backup_v3_53_${new Date().toISOString().slice(0,10)}.json`,JSON.stringify(payload,null,2));
}
async function copySaveToClipboard(){
 const payload=collectAllSaves();
 const text=JSON.stringify(payload,null,2);
 try{
  await navigator.clipboard.writeText(text);
  alert("Save backup copied to clipboard.");
 }catch(e){
  alert("Clipboard failed. Export file instead.");
 }
}
function importSavePayload(payload){
 if(!payload||!payload.saves)return alert("Invalid save file.");
 if(!confirm("Import this save backup? This will overwrite local Moon Cast saves."))return;
 Object.keys(payload.saves).forEach(k=>{
  if(k.startsWith("moonCastStable"))localStorage.setItem(k,payload.saves[k]);
 });
 alert("Save imported. The game will reload.");
 location.reload();
}
function importSaveFile(file){
 const reader=new FileReader();
 reader.onload=()=>{
  try{importSavePayload(JSON.parse(reader.result));}
  catch(e){alert("Could not read save file.");}
 };
 reader.readAsText(file);
}
function resetCurrentSlotSave(){
 if(!confirm(`Reset current slot ${activeSlot}?`))return;
 localStorage.removeItem(saveKey());
 load();
 updateUI();
 renderSlots();
 alert("Current slot reset.");
}
function resetAllMoonCastSaves(){
 if(!confirm("Reset ALL Moon Cast saves on this browser?"))return;
 allSaveKeys().forEach(k=>localStorage.removeItem(k));
 load();
 renderSlots();
 alert("All Moon Cast stable saves reset.");
}
function wireSaveManager(){
 const ex=$("exportSaveBtn"), im=$("importSaveBtn"), file=$("importSaveFile"), copy=$("copySaveBtn");
 const resetCur=$("resetCurrentSlotBtn"), resetAll=$("resetAllSavesBtn"), info=$("saveVersionInfo");
 if(info)info.textContent=`Save Schema: ${SAVE_SCHEMA_VERSION} • Build V3.7`;
 if(ex)ex.onclick=exportAllSaves;
 if(copy)copy.onclick=copySaveToClipboard;
 if(im)im.onclick=()=>file&&file.click();
 if(file)file.onchange=e=>{const f=e.target.files&&e.target.files[0];if(f)importSaveFile(f);};
 if(resetCur)resetCur.onclick=resetCurrentSlotSave;
 if(resetAll)resetAll.onclick=resetAllMoonCastSaves;
}


document.addEventListener("DOMContentLoaded",()=>{
 loadSettings();
 const importedLegacy=importLegacySavesIfNeeded();
 load();
 setupTooltip();
 renderSlots();
 $("playerName").value=state.name;
 if(importedLegacy){setTimeout(()=>alert("Old save data was found and imported into V3.2 Stable."),250);}
 $("soundToggle").checked=settings.sound;
 $("musicToggle").checked=settings.music!==false;
 $("motionToggle").checked=settings.reducedMotion;
 $("barToggle").checked=settings.useBar;
 $("realisticToggle").checked=settings.realistic===true;

 $("settingsSaveBtn").onclick=saveSettings;
 wireShopTabs();
 wireSaveManager();
 $("createSlotBtn").onclick=createRename;
 $("deleteSlotBtn").onclick=deleteSlot;
 $("manualImportBtn").onclick=()=>{const ok=importLegacySavesIfNeeded();load();renderSlots();
$("playerName").value=state.name;alert(ok?"Old saves imported.":"No old saves found or current V3.2 slots already exist.");};
 $("playSlotBtn").onclick=()=>{audio(); if(settings.music) startMusic(); state.name=$("playerName").value.trim()||state.name;show("game");updateUI();save();};
 if($("menuBtn"))$("menuBtn").onclick=()=>{show("menu");renderSlots();
};

 $("castBtn").onclick=()=>{if(reel.active)reelClick();else cast(false);};
 $("autoBtn").onclick=()=>{
  if(!state.autoUnlocked)return alert("Auto-cast unlocks at level 15.");
  auto=!auto;
  updateUI();
  if(auto){
   if(reel.active)autoReelAttempt();
   else scheduleNextAutoCast(100);
  }else if(autoTimer)clearTimeout(autoTimer);
 };
 $("sellAllBtn").onclick=sellAll;
$("respecBtn").onclick=respecSkills;
 $("questPopupClose").onclick=()=>$("questPopup").classList.add("hidden");
 const levelClose=$("levelPopupClose"); if(levelClose) levelClose.onclick=()=>$("levelPopup").classList.add("hidden");

 document.addEventListener("keydown",e=>{if((e.code==="Space"||e.code==="Enter")&&reel.active){e.preventDefault();reelClick();}});
 wireProfileHubTabs();
 document.querySelectorAll("[data-skill]").forEach(b=>b.onclick=()=>buySkill(b.dataset.skill));
const ticketClose=$("ticketPopupClose"); if(ticketClose)ticketClose.onclick=closeTicketPopup;
 document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{
 document.querySelectorAll("nav [data-tab]").forEach(x=>x.classList.remove("active"));
 b.classList.add("active");
 const target=(b.dataset.tab==="tank"?"lodge":(b.dataset.tab==="bag"||b.dataset.tab==="collection"?"profile":b.dataset.tab));
 show(target);
 if(target==="profile"){wireProfileHubTabs();setProfileHubTab(profileHubTab||"stats");}
 if(b.dataset.tab==="menu"){renderSlots();}
 updateUI();
});
 document.querySelectorAll(".back").forEach(b=>b.onclick=()=>{show("game");updateUI();});
});
