// SEZONA 2027 – fáze, závody, vzorové týdny. Termíny závodů jsou předběžné.
window.PHASES = [
 {id:"P1",name:"Zimní základ",from:"2026-12-01",to:"2027-01-31",color:"#3A6FE8",
  em:{sila:3,vybusnost:1,rychlost:1,vytrvalost:2,mobilita:2,regenerace:2},
  focus:"Budování síly, postupné rozjetí sprintů, základní plyometrie, pohodová kondice.",
  doing:["Posilovna A a B v Brně (prosinec 6–8 opakování, leden 3–6)","Sobota: SPR 01 nebo SPR Zima","Neděle: vytrvalost nebo společný sport","PLY 01 na začátku posilovny"],
  wo:["GYM-A","GYM-B","GYM-MAX","SPR-01","SPR-ZIMA","PLY-01","END-01","END-03"],week:"W-ZIMA"},
 {id:"P2",name:"Síla a výbušnost",from:"2027-02-01",to:"2027-02-28",color:"#2552C8",
  em:{sila:3,vybusnost:2,rychlost:2,vytrvalost:1,mobilita:2,regenerace:2},
  focus:"Maximální síla, víc výbušnosti, náročnější sprinty.",
  doing:["GYM-MAX nebo A/B, 3–5 opakování","PLY 02 a PLY 03","SPR 02 akcelerace","Konec února: dobrovolný test"],
  wo:["GYM-MAX","GYM-B","PLY-02","PLY-03","SPR-02","SPR-03","TEST"],week:"W-ZIMA"},
 {id:"P3",name:"Rychlost",from:"2027-03-01",to:"2027-03-31",color:"#1FB3E0",
  em:{sila:2,vybusnost:3,rychlost:3,vytrvalost:1,mobilita:2,regenerace:2},
  focus:"Výbušnost, akcelerace, maximální rychlost; síla se propojuje s rychlostí.",
  doing:["GYM-KONTRAST","SPR 02, SPR 03, SPR 06","PLY 04 po adaptaci","Možná začnou týmové tréninky"],
  wo:["GYM-KONTRAST","SPR-02","SPR-03","SPR-04","SPR-06","PLY-04","PLY-07"],week:"W-JARO"},
 {id:"P4",name:"Předzávodní ladění",from:"2027-04-01",to:"2027-04-30",color:"#B07A45",
  em:{sila:2,vybusnost:2,rychlost:3,vytrvalost:1,mobilita:2,regenerace:3},
  focus:"Méně objemu, stejná intenzita. Týmové tréninky, rychlostní vytrvalost 60–80 m.",
  doing:["Posilovna 1–2× (méně sérií, stejné váhy)","Pátek tým (pokud potvrzen)","SPR 05 jednou za 1–2 týdny","Před sezonou: dobrovolný test"],
  wo:["GYM-UDRZ","GYM-KONTRAST","SPR-05","SPR-03","HASICI","TEST"],week:"W-JARO"},
 {id:"P5",name:"Závody – jaro",from:"2027-05-01",to:"2027-06-06",color:"#B07A45",
  em:{sila:1,vybusnost:1,rychlost:2,vytrvalost:1,mobilita:2,regenerace:3},
  focus:"Závodní forma. Udržet sílu a rychlost, hlavně být čerstvá.",
  doing:["GYM-UDRZ nebo GYM-RACE v úterý/středu","Tým v pátek (lehčí před závodem)","Sobota závod, neděle regenerace","Dvojzávod 22.–23. 5."],
  wo:["GYM-UDRZ","GYM-RACE","SPR-08","PLY-05","REC-03","ZAVOD"],week:"W-ZAVOD"},
 {id:"P6",name:"Letní blok",from:"2027-06-07",to:"2027-08-08",color:"#3D8BD9",
  em:{sila:2,vybusnost:2,rychlost:2,vytrvalost:2,mobilita:2,regenerace:2},
  focus:"Delší mezery mezi závody (26. 6., 24. 7.) – prostor pro krátký obnovovací blok síly a rychlosti.",
  doing:["2–3 týdny GYM-A/B nebo KONTRAST","SPR 03/05 podle chuti","Dovolená = sport podle chuti","Volitelný test v červenci"],
  wo:["GYM-A","GYM-B","GYM-KONTRAST","SPR-03","SPR-05","PLY-04","END-05"],week:"W-MEZERA"},
 {id:"P7",name:"Závody – léto a podzim",from:"2027-08-09",to:"2027-09-26",color:"#B07A45",
  em:{sila:1,vybusnost:1,rychlost:2,vytrvalost:1,mobilita:2,regenerace:3},
  focus:"Nahuštěné víkendy (14.–15. 8., 21.–22. 8.). Omezit nadbytečnou únavu, hodně regenerace.",
  doing:["Jen GYM-RACE nebo GYM-UDRZ 1×","Tým podle domluvy","Spánek a jídlo jsou teď trénink"],
  wo:["GYM-RACE","GYM-UDRZ","SPR-08","REC-03","REC-01","ZAVOD"],week:"W-DVA"},
 {id:"P8",name:"Odpočinek",from:"2027-09-27",to:"2027-10-31",color:"#7C879B",
  em:{sila:1,vybusnost:0,rychlost:0,vytrvalost:2,mobilita:2,regenerace:3},
  focus:"Sport podle chuti. Odpočinout hlavě i tělu, ohlédnout se za sezonou.",
  doing:["Cokoli, co baví","Volitelný test po sezoně","Měsíční ohlédnutí za celou sezonou"],
  wo:["END-05","END-03","MOB-10","REC-04"],week:"W-MALO"}
];

window.RACES = [
 ["2027-05-08","10:00","Kosmonosy"],["2027-05-15","10:00","Pěnčín"],["2027-05-22","10:00","Bechov"],["2027-05-23","10:00","Libuň"],
 ["2027-05-29","10:00","Radimovice"],["2027-06-05","10:00","Sychrov"],["2027-06-26","10:00","Krásná Ves"],["2027-07-24","10:00","Dubenec"],
 ["2027-08-14","10:00","Tatobity"],["2027-08-15","10:00","Malá Skála"],["2027-08-21","10:00","Jirkov"],["2027-08-22","10:00","Dneboh"],
 ["2027-09-11","09:00","Tanvald"],["2027-09-18","10:00","Košťálov"],["2027-09-25","10:00","Ploukonice"]
];

// Vzorové týdny: [den, popis, [id tréninků]]  – den 0 = pondělí
window.WEEKS = {
 "W-ZIMA":{name:"Zimní příprava",note:"4 hlavní jednotky: 2× posilovna, sprint, vytrvalost. Úterý a pátek volno nebo mobilita.",days:[
  ["Posilovna A v Brně",["GYM-A"]],["Volno nebo mobilita",["MOB-01"]],["Posilovna B v Brně (+ krátká plyometrie)",["GYM-B","PLY-01"]],["Rezerva – když středa nevyšla",[]],
  ["Volno",[]],["Sprinty (dráha / kopec / hala)",["SPR-01","SPR-ZIMA"]],["Vytrvalost nebo společný sport",["END-03","END-05"]]]},
 "W-JARO":{name:"Jarní příprava",note:"Pátek tým. Pokud je pátek náročný, sobotní sprint nahraď odpočinkem; sprintový stimul už proběhl.",days:[
  ["Posilovna (kontrast) v Brně",["GYM-KONTRAST"]],["Volno / mobilita",["MOB-04"]],["Posilovna B nebo krátká + plyometrie",["GYM-B","PLY-03"]],["Volitelně krátký sprint (pokud pátek nebude)",["SPR-02"]],
  ["Hasičský trénink (předběžně)",["HASICI"]],["Sprint jen při lehkém pátku, jinak volno",["SPR-03"]],["Vytrvalost nebo volno",["END-01"]]]},
 "W-ZAVOD":{name:"Běžný závodní týden",note:"Méně je víc. Další trénink není potřeba, pokud jsi unavená.",days:[
  ["Volno nebo lehký pohyb",["END-04"]],["Udržovací síla v Brně",["GYM-UDRZ"]],["Volno / mobilita",["MOB-09"]],["Volitelně krátké sprinty",["SPR-08"]],
  ["Tým – ideálně lehčí",["HASICI"]],["ZÁVOD",["ZAVOD"]],["Regenerace",["REC-03"]]]},
 "W-DVA":{name:"Týden se dvěma závody",note:"Žádné doplňkové sprinty a skoky. Priorita = závody a odpočinek.",days:[
  ["Volno",[]],["Krátká síla, jen pokud se cítíš dobře",["GYM-RACE"]],["Mobilita",["MOB-01"]],["Volno",[]],
  ["Tým lehce nebo volno",["HASICI"]],["ZÁVOD 1",["ZAVOD"]],["ZÁVOD 2",["ZAVOD"]]]},
 "W-MEZERA":{name:"Delší mezera mezi závody",note:"Krátký obnovovací blok: 2–3 týdny rozvoje, týden před závodem zpět na udržování.",days:[
  ["Posilovna A",["GYM-A"]],["Volno",[]],["Posilovna B nebo kontrast",["GYM-B","GYM-KONTRAST"]],["Volno / mobilita",["MOB-02"]],
  ["Tým",["HASICI"]],["Sprint (pokud pátek lehký) nebo výlet",["SPR-03","END-05"]],["Vytrvalost / volno",["END-03"]]]},
 "W-MALO":{name:"Týden s nedostatkem času",note:"2 krátké jednotky stačí. Když vyjde jen jedna, je to taky v pořádku.",days:[
  ["Krátká posilovna",["GYM-SHORT"]],["–",[]],["5 minut mobility",["MOB-09"]],["–",[]],
  ["Tým (pokud je)",["HASICI"]],["Krátké sprinty nebo procházka",["SPR-08","END-04"]],["Volno",[]]]},
 "W-UNAVA":{name:"Týden s vyšší únavou",note:"Zkrať série i úseky o třetinu až polovinu. Spánek a jídlo dostanou přednost.",days:[
  ["Krátká posilovna, RIR 3–4",["GYM-SHORT"]],["Volno",[]],["Mobilita a relaxace",["REC-04"]],["Volno",[]],
  ["Tým lehce nebo volno",["HASICI"]],["Lehký pohyb venku",["END-04"]],["Volno",[]]]}
};
