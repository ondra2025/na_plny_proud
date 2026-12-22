/* NA PLNÝ PROUD 2027 – tréninková aplikace. Vše běží v prohlížeči, data jsou jen v telefonu. */
(function(){
"use strict";
const $ = (s,el=document)=>el.querySelector(s);
const esc = s => String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const EXM = Object.fromEntries(EX.map(e=>[e.id,e]));
const WOM = Object.fromEntries(WO.map(w=>[w.id,w]));
const DN = ["Po","Út","St","Čt","Pá","So","Ne"];
const DNL = ["pondělí","úterý","středa","čtvrtek","pátek","sobota","neděle"];
const MN = ["leden","únor","březen","duben","květen","červen","červenec","srpen","září","říjen","listopad","prosinec"];
const MN2 = ["ledna","února","března","dubna","května","června","července","srpna","září","října","listopadu","prosince"];
const STAT = {plan:["📅","Naplánováno"],done:["✅","Hotovo"],mod:["🔄","Upraveno"],other:["🏔️","Jiný sport"],rest:["🌿","Odpočinek"]};
const FEEL = [["😫","Špatně"],["😕","Unaveně"],["😐","Normálně"],["🙂","Dobře"],["🤩","Skvěle"]];
const HARD = [["😌","Lehký"],["🙂","Mírný"],["😅","Akorát"],["🥵","Náročný"],["😵","Velmi náročný"]];
const FUN  = [["👎","Ani moc"],["😐","Docela"],["❤️","Hodně"]];
const TYPES = ["Síla","Plyometrie","Sprint","Vytrvalost","Mobilita","Regenerace","Hasiči","Závod","Jiný sport","Test"];
const TYPECLS = t => "t-"+(t==="Jiný sport"?"Jiný":t);
const TCOL = {"Síla":"#1E4FD8","Plyometrie":"#1FB3E0","Sprint":"#B07A45","Vytrvalost":"#0E8F8A","Mobilita":"#7DB51F","Regenerace":"#64748B","Hasiči":"#D72638","Závod":"#111318","Jiný sport":"#8A5A2B","Test":"#6D3FD6"};
const TESTS = [["Sprint 30 m","s",-1],["Sprint 60 m","s",-1],["Skok daleký z místa","cm",1],["Výskok z místa","cm",1],["Dřep – pracovní váha (3×5, RIR 2)","kg",1],["Knee to wall – levá","cm",1],["Knee to wall – pravá","cm",1],["Aerobní test (20 min)","m",1],["Jiný","",1]];

/* ---------- datum ---------- */
const pad = n => String(n).padStart(2,"0");
const ds = d => d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const pd = s => { const [y,m,d]=s.split("-").map(Number); return new Date(y,m-1,d); };
const today = () => ds(new Date());
const addD = (s,n) => { const d=pd(s); d.setDate(d.getDate()+n); return ds(d); };
const dow = s => (pd(s).getDay()+6)%7; // 0=Po
const monday = s => addD(s,-dow(s));
const fmt = s => { const d=pd(s); return d.getDate()+". "+(d.getMonth()+1)+"."; };
const fmtL = s => { const d=pd(s); return DNL[dow(s)]+" "+d.getDate()+". "+MN2[d.getMonth()]; };
const diffD = (a,b) => Math.round((pd(b)-pd(a))/864e5);

/* ---------- úložiště ---------- */
const KEY="npp2027";
const DEF = {v:1,entries:[],tests:[],reviews:{},fav:{},settings:{name:"",ded:"Tohle je pro tebe. Ne jako seznam povinností, ale jako parťák na celou sezonu. Ať tě to baví, ať jsi zdravá a ať si užiješ každý závod. Budu fandit u každého startu.",from:"",teamOn:true,teamDay:4,teamTime:"17:00",teamFrom:"2027-03-01",teamTo:"2027-09-30"}};
let S;
try{ S = Object.assign(structuredClone(DEF), JSON.parse(localStorage.getItem(KEY)||"{}")); S.settings=Object.assign(structuredClone(DEF.settings),S.settings||{}); }catch(e){ S=structuredClone(DEF); }
const save = () => { try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){ toast("Nepodařilo se uložit – je plné úložiště?"); } };
const uid = () => Date.now().toString(36)+Math.random().toString(36).slice(2,6);

/* fotky cviků v IndexedDB */
const idb = (()=>{ let db; const open=()=>new Promise((res,rej)=>{ if(db) return res(db); const r=indexedDB.open("npp-photos",1); r.onupgradeneeded=()=>r.result.createObjectStore("p"); r.onsuccess=()=>{db=r.result;res(db)}; r.onerror=()=>rej(r.error); });
 return { get:k=>open().then(d=>new Promise(r=>{const q=d.transaction("p").objectStore("p").get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r(null);})).catch(()=>null),
          set:(k,v)=>open().then(d=>new Promise(r=>{const t=d.transaction("p","readwrite");t.objectStore("p").put(v,k);t.oncomplete=()=>r(true);})),
          del:k=>open().then(d=>new Promise(r=>{const t=d.transaction("p","readwrite");t.objectStore("p").delete(k);t.oncomplete=()=>r(true);})) }; })();

/* ---------- vlastní fotky (jen v telefonu, IndexedDB) ---------- */
S.photos = S.photos || [];
const phCache = {};
function loadPhoto(id){ return phCache[id] ? Promise.resolve(phCache[id]) : idb.get("ph-"+id).then(s=>{ if(s) phCache[id]=s; return s; }); }
function shrink(file,max){ return new Promise((res,rej)=>{ const img=new Image(); img.onload=()=>{ const sc=Math.min(1,max/Math.max(img.width,img.height)); const cv=document.createElement("canvas"); cv.width=Math.round(img.width*sc); cv.height=Math.round(img.height*sc); cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height); URL.revokeObjectURL(img.src); res(cv.toDataURL("image/jpeg",.82)); }; img.onerror=rej; img.src=URL.createObjectURL(file); }); }
async function addPhoto(file,cap,date){ const data=await shrink(file,1600); const id=uid(); await idb.set("ph-"+id,data); phCache[id]=data; S.photos.unshift({id,cap:cap||"",date:date||today()}); save(); return id; }
function pickPhotos(opts,done){ const i=document.createElement("input"); i.type="file"; i.accept="image/*"; i.multiple=!opts.single; i.onchange=async()=>{ const fs=[...i.files]; if(!fs.length) return; toast("Ukládám fotky…"); const ids=[]; for(const f of fs){ try{ ids.push(await addPhoto(f,opts.cap,opts.date)); }catch(e){} } toast(`📸 Uloženo ${ids.length} ${ids.length===1?"fotka":ids.length<5?"fotky":"fotek"}`); done&&done(ids); }; i.click(); }
function photoOfDay(off){ const P=S.photos; if(!P.length) return null; if(!off && S.settings.heroPhoto && P.some(p=>p.id===S.settings.heroPhoto)) return P.find(p=>p.id===S.settings.heroPhoto); const n=Math.floor(Date.now()/864e5)+(off||0); return P[n%P.length]; }
function setBg(el,ph,grad){ if(!el||!ph) return; loadPhoto(ph.id).then(src=>{ if(src){ el.style.backgroundImage=`${grad}, url("${src}")`; el.classList.add("has-ph"); } }); }
function viewPhoto(id,after){ const m=S.photos.find(p=>p.id===id); if(!m) return;
  sheet(`<div id="pv" class="pvimg"></div><label>Popisek</label><input id="pc" value="${esc(m.cap)}" placeholder="např. Kosmonosy 2026 – první místo">
   <div class="grid2" style="margin-top:6px"><div><label>Datum</label><input type="date" id="pdt" value="${m.date||""}"></div><div><label>&nbsp;</label><label style="margin:8px 0 0;font-weight:600;color:var(--text)"><input type="checkbox" id="phero" style="width:auto" ${S.settings.heroPhoto===id?"checked":""}> Vždy na úvod</label></div></div>
   <div class="row" style="margin-top:12px"><button class="btn o grow" id="psv">Uložit</button><button class="btn ghost" id="pdel">🗑️</button></div>`,(el,close)=>{
    loadPhoto(id).then(src=>{ $("#pv",el).innerHTML=src?`<img src="${src}" alt="">`:""; });
    $("#psv",el).onclick=()=>{ m.cap=$("#pc",el).value.trim(); m.date=$("#pdt",el).value; S.settings.heroPhoto=$("#phero",el).checked?id:(S.settings.heroPhoto===id?"":S.settings.heroPhoto); save(); close(); after?after():render(); };
    $("#pdel",el).onclick=()=>{ if(confirm("Smazat fotku z aplikace? (V galerii telefonu zůstane.)")){ idb.del("ph-"+id); delete phCache[id]; S.photos=S.photos.filter(p=>p.id!==id); if(S.settings.heroPhoto===id) S.settings.heroPhoto=""; S.entries.forEach(e=>{ if(e.photo===id) delete e.photo; }); save(); close(); after?after():render(); } };
  }); }
function galleryHTML(list){ return `<div class="gal">${list.map(p=>`<button class="gi" data-ph="${p.id}"><span class="gimg" data-load="${p.id}"></span><span class="gcap">${esc(p.cap||fmt(p.date||today()))}</span></button>`).join("")}</div>`; }
function bindGallery(root,after){ root.querySelectorAll("[data-load]").forEach(el=>loadPhoto(el.dataset.load).then(src=>{ if(src) el.style.backgroundImage=`url("${src}")`; })); root.querySelectorAll("[data-ph]").forEach(b=>b.onclick=()=>viewPhoto(b.dataset.ph,after)); }

/* ---------- import z Garmin Connect (CSV export „Všechny aktivity“) ---------- */
function csvRows(t){ const rows=[]; let row=[],f="",q=false; t=t.replace(/^\uFEFF/,"");
  for(let i=0;i<t.length;i++){ const c=t[i];
    if(q){ if(c==='"'){ if(t[i+1]==='"'){ f+='"'; i++; } else q=false; } else f+=c; }
    else if(c==='"') q=true; else if(c===','||c===';'&&false){ row.push(f); f=""; }
    else if(c==='\n'||c==='\r'){ if(c==='\r'&&t[i+1]==='\n') i++; row.push(f); if(row.some(x=>x!=="")) rows.push(row); row=[]; f=""; }
    else f+=c; }
  row.push(f); if(row.some(x=>x!=="")) rows.push(row); return rows; }
const gNum = v => { if(v==null) return null; v=String(v).trim().replace(/^'/,""); if(!v||v==="--") return null; const n=parseFloat(v.replace(/,/g,"")); return isNaN(n)?null:n; };
const gSec = v => { if(!v||v==="--") return null; const p=String(v).split(":").map(Number); if(p.some(isNaN)) return null; return p.length===3?p[0]*3600+p[1]*60+p[2]:p.length===2?p[0]*60+p[1]:null; };
const fDur = s => { if(s==null) return "–"; s=Math.round(s); const h=Math.floor(s/3600), m=Math.floor(s%3600/60); return h?`${h} h ${pad(m)} min`:`${m} min`; };
// Názvy sloupců: české i anglické exporty
const GCOL={typ:["Typ aktivity","Activity Type"],datum:["Datum","Date"],nazev:["Název","Title"],dist:["Vzdálenost","Distance"],kcal:["Kalorie (kcal)","Kalorie","Calories"],cas:["Čas","Time"],hr:["Průměrný ST","Avg HR"],hrmax:["Maximální ST","Max HR"],te:["Aerobní TE","Aerobic TE"],rych:["Průměrná rychlost","Avg Speed","Avg Pace"],vystup:["Celkový výstup","Total Ascent"],kroky:["Kroky","Steps"],pohyb:["Čas pohybu","Moving Time"]};
function gType(t){ t=(t||"").toLowerCase();
  if(/silov|posil|strength|hiit|kardio|cardio/.test(t)) return "Síla";
  if(/běh|beh|run|kolo|cycl|bike|plav|swim|veslo|row|eliptic/.test(t)) return "Vytrvalost";
  if(/jóga|joga|yoga|pilates|strečink|stretch|mobil/.test(t)) return "Mobilita";
  return "Jiný sport"; }
function gEmoji(t){ t=(t||"").toLowerCase(); return /běh|run/.test(t)?"🏃‍♀️":/kolo|cycl|bike/.test(t)?"🚴‍♀️":/plav|swim/.test(t)?"🏊‍♀️":/chůze|turist|hik|walk/.test(t)?"🥾":/silov|strength/.test(t)?"🏋️‍♀️":/lyž|běžk|ski/.test(t)?"⛷️":/brusl|skat/.test(t)?"⛸️":/fotbal|soccer/.test(t)?"⚽":"⌚"; }
function parseGarmin(text){
  const rows=csvRows(text); if(rows.length<2) throw new Error("Soubor je prázdný.");
  const h=rows[0].map(x=>x.trim()); const ix={}; for(const [k,names] of Object.entries(GCOL)) ix[k]=h.findIndex(x=>names.includes(x));
  if(ix.typ<0||ix.datum<0) throw new Error("Tohle nevypadá jako export aktivit z Garmin Connect (chybí sloupce Typ aktivity a Datum).");
  return rows.slice(1).map(r=>{ const g=k=>ix[k]>=0?r[ix[k]]:null; const dt=(g("datum")||"").trim(); const m=dt.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})/); if(!m) return null;
    const typ=(g("typ")||"").trim(); const rv=(g("rych")||"").trim(); const isPace=/^\d+:\d{2}$/.test(rv);
    const dist=gNum(g("dist"));
    return {id:dt,date:m[1],time:m[2],typ,nazev:(g("nazev")||typ).trim(),dist:dist&&dist>0?dist:null,kcal:gNum(g("kcal")),sec:gSec(g("cas")),move:gSec(g("pohyb")),hr:gNum(g("hr")),hrmax:gNum(g("hrmax")),te:gNum(g("te")),pace:isPace?rv:null,speed:!isPace?gNum(rv):null,asc:gNum(g("vystup")),steps:gNum(g("kroky"))}; }).filter(Boolean);
}
function importGarmin(list,from){
  const done=new Set(S.entries.filter(e=>e.g).map(e=>e.g.id)); const res={nove:0,sparovano:0,preskoceno:0,starsi:0,items:[]};
  list.sort((a,b)=>a.id.localeCompare(b.id)).forEach(a=>{
    if(done.has(a.id)){ res.preskoceno++; return; } if(from&&a.date<from){ res.starsi++; return; }
    const ty=gType(a.typ);
    const tm=x=>{ if(!x) return null; const [h,m]=x.split(":").map(Number); return h*60+m; };
    const near=e=>e.time&&Math.abs(tm(e.time)-tm(a.time))<=150;
    const cands=entriesIn(a.date,a.date).filter(e=>!e.g);
    const score=e=>{ let sc=0;
      if(e.type===ty) sc+=3;
      if(["Sprint","Plyometrie"].includes(e.type)&&/běh|run|dráh|track|sprint/i.test(a.typ)) sc+=3;
      if(e.type==="Plyometrie"&&ty==="Síla") sc+=3;
      if(["Hasiči","Závod"].includes(e.type)&&near(e)) sc+=3;
      if(e.type==="Regenerace"&&["Vytrvalost","Mobilita"].includes(ty)) sc+=3;
      if(sc&&e.status==="plan") sc+=1; return sc; };
    const best=cands.filter(e=>score(e)>=3).sort((x,y)=>score(y)-score(x))[0];
    if(best){ upsert(Object.assign({},best,{g:a,status:best.status==="plan"?"done":best.status,time:best.time||a.time})); res.sparovano++; res.items.push(["🔗",a,best.title]); }
    else { S.entries.push({id:uid(),date:a.date,time:a.time,title:gEmoji(a.typ)+" "+a.nazev,type:ty,status:ty==="Jiný sport"?"other":"done",g:a}); res.nove++; res.items.push(["＋",a,null]); }
    done.add(a.id);
  }); save(); return res;
}
function garminHTML(g){ if(!g) return ""; const c=[["⏱",fDur(g.sec),"čas"],g.dist?["📏",g.dist.toFixed(2)+" km","vzdálenost"]:null,g.pace?["⚡",g.pace+" /km","tempo"]:g.speed&&g.dist?["⚡",g.speed.toFixed(1)+" km/h","rychlost"]:null,g.hr?["❤️",Math.round(g.hr)+" / "+(g.hrmax?Math.round(g.hrmax):"–"),"tep prům./max"]:null,g.kcal?["🔥",Math.round(g.kcal)+" kcal","energie"]:null,g.te?["📈",g.te.toFixed(1),"aerobní TE"]:null,g.asc?["⛰️",Math.round(g.asc)+" m","výstup"]:null].filter(Boolean);
  return `<div class="gbox"><div class="kicker">⌚ Z hodinek · ${esc(g.typ)} · ${g.time}</div><div class="gstats">${c.map(x=>`<div><span>${x[0]} ${esc(x[1])}</span><small>${x[2]}</small></div>`).join("")}</div></div>`; }
function garminImportSheet(after){
  const from0 = S.settings.gFrom || "2026-12-01";
  sheet(`<h2>⌚ Import z Garmin Connect</h2>
   <ol class="small" style="padding-left:1.2em;margin:6px 0 10px"><li>Na počítači otevři <b>connect.garmin.com</b> → Aktivity → Všechny aktivity.</li><li>Sjeď dolů, aby se načetlo, co chceš (export bere jen zobrazené aktivity).</li><li>Vpravo nahoře <b>Exportovat CSV</b>. Soubor pošli do telefonu (e-mail, disk) nebo importuj na počítači.</li></ol>
   <label>Importovat aktivity od</label><input type="date" id="gfrom" value="${from0}">
   <button class="btn o block" id="gpick" style="margin-top:12px">📂 Vybrat soubor Activities.csv</button>
   <p class="tiny muted">Aktivity se spárují s tréninky ve stejný den (naplánovaný se označí jako hotový). Ostatní se přidají jako nové záznamy. Stejný soubor můžeš nahrát klidně znovu – nic se nezdvojí. Data zůstávají jen v telefonu.</p><div id="gres"></div>`,(el,close)=>{
    $("#gpick",el).onclick=()=>{ const i=document.createElement("input"); i.type="file"; i.accept=".csv,text/csv,text/comma-separated-values"; i.onchange=()=>{ const f=i.files[0]; if(!f) return; f.text().then(t=>{
      try{ const from=$("#gfrom",el).value; S.settings.gFrom=from; const list=parseGarmin(t); const r=importGarmin(list,from);
        $("#gres",el).innerHTML=`<div class="card white" style="margin-top:12px"><b>Hotovo ✅</b><div class="small">🔗 ${r.sparovano} spárováno s plánem · ＋ ${r.nove} nových · ${r.preskoceno} už bylo dřív${r.starsi?` · ${r.starsi} starších než zvolené datum`:""}</div>
          <ul class="list small" style="margin-top:6px">${r.items.slice(-12).reverse().map(([k,a,t])=>`<li style="padding:4px 0;border-bottom:1px solid var(--line)">${k} ${fmt(a.date)} ${gEmoji(a.typ)} ${esc(a.nazev)}${t?` → <b>${esc(t)}</b>`:""} <span class="muted">${fDur(a.sec)}</span></li>`).join("")}</ul></div>
          <button class="btn g block" id="gclose" style="margin-top:8px">Zavřít</button>`;
        $("#gclose",el).onclick=()=>{ close(); after?after():render(); };
      }catch(err){ $("#gres",el).innerHTML=`<p class="small" style="color:var(--orange2);margin-top:10px">⚠️ ${esc(err.message||"Soubor se nepodařilo načíst.")}</p>`; } }); }; i.click(); };
  }); }

/* ---------- záznamy: uložené + virtuální (závody, týmové tréninky) ---------- */
function virtuals(from,to){
  const out=[];
  RACES.forEach(([d,t,n])=>{ if(d>=from&&d<=to) out.push({id:"race-"+d+"-"+n,date:d,time:t,title:"🏁 "+n,type:"Závod",wo:"ZAVOD",status:"plan",place:n,virtual:true,tentative:true}); });
  const st=S.settings;
  if(st.teamOn && st.teamDay!=="" && st.teamDay!=null){
    let d = from < st.teamFrom ? st.teamFrom : from;
    const end = to > st.teamTo ? st.teamTo : to;
    while(d<=end){ if(dow(d)===Number(st.teamDay)) out.push({id:"team-"+d,date:d,time:st.teamTime,title:"🔥 Týmový trénink",type:"Hasiči",wo:"HASICI",status:"plan",virtual:true,tentative:true}); d=addD(d,1); }
  }
  return out;
}
function entriesIn(from,to){
  const ids = new Set(S.entries.map(e=>e.id));
  const v = virtuals(from,to).filter(e=>!ids.has(e.id));
  return S.entries.filter(e=>e.date>=from&&e.date<=to&&!e.deleted).concat(v).sort((a,b)=>(a.date+(a.time||"")).localeCompare(b.date+(b.time||"")));
}
function getEntry(id){ return S.entries.find(e=>e.id===id) || virtuals("2026-01-01","2028-12-31").find(e=>e.id===id); }
function upsert(e){ const c=Object.assign({},e); delete c.virtual; const i=S.entries.findIndex(x=>x.id===c.id); if(i>=0) S.entries[i]=c; else S.entries.push(c); save(); }

/* ---------- fáze ---------- */
function phaseOf(d){ return PHASES.find(p=>d>=p.from&&d<=p.to) || (d<PHASES[0].from?PHASES[0]:null); }

/* ---------- drobnosti UI ---------- */
function burst(emo,n){ if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches) return; const box=document.createElement("div"); box.className="burst"; for(let i=0;i<(n||14);i++){ const sp=document.createElement("span"); sp.textContent=emo; sp.style.setProperty("--dx",(Math.random()*240-120)+"px"); sp.style.setProperty("--dy",(-120-Math.random()*220)+"px"); sp.style.setProperty("--r",(Math.random()*80-40)+"deg"); sp.style.animationDelay=(Math.random()*.15)+"s"; sp.style.fontSize=(18+Math.random()*18)+"px"; box.appendChild(sp); } document.body.appendChild(box); setTimeout(()=>box.remove(),1500); }
function toast(t){ const el=document.createElement("div"); el.className="toast"; el.textContent=t; document.body.appendChild(el); setTimeout(()=>el.remove(),2200); }
function sheet(html,onMount){ const bg=document.createElement("div"); bg.className="sheetbg"; bg.innerHTML=`<div class="sheet"><div class="grab"></div>${html}</div>`; bg.addEventListener("click",e=>{ if(e.target===bg) bg.remove(); }); document.body.appendChild(bg); const close=()=>bg.remove(); onMount&&onMount(bg.firstElementChild,close); return close; }
const BEAR = `<ellipse cx="256" cy="282" rx="156" ry="146" fill="#8B5632"/><ellipse cx="256" cy="340" rx="82" ry="64" fill="#E2C098"/><path d="M228 310 Q256 290 284 310 Q284 334 256 342 Q228 334 228 310Z" fill="#2B1A10"/><path d="M256 342 V362 M256 362 Q236 382 216 366 M256 362 Q276 382 296 366" stroke="#2B1A10" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="198" cy="270" r="17" fill="#2B1A10"/><circle cx="314" cy="270" r="17" fill="#2B1A10"/><circle cx="204" cy="263" r="6" fill="#fff"/><circle cx="320" cy="263" r="6" fill="#fff"/><ellipse cx="166" cy="322" rx="20" ry="12" fill="#E8875A" opacity=".5"/><ellipse cx="346" cy="322" rx="20" ry="12" fill="#E8875A" opacity=".5"/><path d="M126 228 Q150 330 214 386 L232 400 M386 228 Q362 330 298 386 L280 400" stroke="#151515" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M230 398 Q256 414 282 398" stroke="#151515" stroke-width="10" fill="none" stroke-linecap="round"/><rect x="246" y="398" width="20" height="13" rx="3" fill="#2A2A2A"/><path d="M98 232 C96 120 186 76 256 76 C326 76 416 120 414 232 Q256 204 98 232Z" fill="#5CC8EA"/><path d="M98 232 Q256 204 414 232 L412 246 Q256 218 100 246Z" fill="#2FA2CC"/><path d="M140 150 C168 104 214 88 256 86 C226 98 186 118 160 160Z" fill="#B5ECFA" opacity=".75"/><path d="M256 92 L206 214 M256 92 L306 214 M224 172 L288 172" stroke="#2A8DB8" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><g fill="#1B5E80"><rect x="150" y="150" width="30" height="14" rx="7" transform="rotate(-38 165 157)"/><rect x="332" y="150" width="30" height="14" rx="7" transform="rotate(38 347 157)"/><rect x="128" y="196" width="26" height="12" rx="6" transform="rotate(-60 141 202)"/><rect x="358" y="196" width="26" height="12" rx="6" transform="rotate(60 371 202)"/></g><circle cx="112" cy="196" r="34" fill="#7A4A2A"/><circle cx="112" cy="196" r="17" fill="#C28A5C"/><circle cx="400" cy="196" r="34" fill="#7A4A2A"/><circle cx="400" cy="196" r="17" fill="#C28A5C"/>`;
const LOGO = `<svg viewBox="0 0 512 512" class="logo" aria-hidden="true"><circle cx="256" cy="256" r="250" fill="#EEF3FB"/><g transform="translate(46 26) scale(.82)">${BEAR}</g><path d="M60 420 C170 470 320 470 452 360" fill="none" stroke="#1FB3E0" stroke-width="30" stroke-linecap="round"/></svg>`;
function header(title,sub,back,actions=""){ return `<header class="top"><div class="wrap">${back?`<button class="back" data-back>‹</button>`:LOGO}<div class="ttl">${esc(title)}<small>${esc(sub||"")}</small></div><div class="act">${actions}</div></div></header>`; }
function exChip(id,d){ const e=EXM[id]; if(!e) return esc(id); return `<a class="xl" data-ex="${id}">${esc(e.cz)}</a>${d?` <span class="muted small">${esc(d)}</span>`:""}`; }

/* ---------- mini markdown ---------- */
function inline(s){
  s = esc(s);
  s = s.replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\*(.+?)\*/g,"<i>$1</i>");
  s = s.replace(/\[\[([A-Z]\d\d)\]\]/g,(m,id)=>EXM[id]?`<a class="xl" data-ex="${id}">${esc(EXM[id].cz)}</a>`:m);
  s = s.replace(/\{\{WO:([A-Z0-9-]+)\}\}/g,(m,id)=>WOM[id]?`<a class="wl" data-wo="${id}">${esc(WOM[id].name)}</a>`:m);
  s = s.replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>');
  return s;
}
function md(src){
  const L = src.trim().split("\n"); let h="", i=0;
  while(i<L.length){
    let l=L[i];
    if(!l.trim()){ i++; continue; }
    let m;
    if((m=l.match(/^\{\{FIG:(\w+)\}\}$/))){ h+=`<div class="fig">${FIG[m[1]]?FIG[m[1]]():""}</div>`; i++; continue; }
    if(l.trim()==="{{CALC}}"){ h+=calcHTML(); i++; continue; }
    if(l.trim()==="{{RACES}}"){ h+=racesTable(); i++; continue; }
    if((m=l.match(/^(#{2,3}) (.*)/))){ h+=`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`; i++; continue; }
    if(l.startsWith("|")){ const rows=[]; while(i<L.length&&L[i].startsWith("|")){ rows.push(L[i]); i++; }
      const cells=r=>r.trim().replace(/^\||\|$/g,"").split("|").map(c=>c.trim());
      h+="<table><thead><tr>"+cells(rows[0]).map(c=>`<th>${inline(c)}</th>`).join("")+"</tr></thead><tbody>"+rows.slice(2).map(r=>"<tr>"+cells(r).map(c=>`<td>${inline(c)}</td>`).join("")+"</tr>").join("")+"</tbody></table>"; continue; }
    if(/^- /.test(l)){ h+="<ul>"; while(i<L.length&&/^- /.test(L[i])){ h+=`<li>${inline(L[i].slice(2))}</li>`; i++; } h+="</ul>"; continue; }
    if(/^\d+\. /.test(l)){ h+="<ol>"; while(i<L.length&&/^\d+\. /.test(L[i])){ h+=`<li>${inline(L[i].replace(/^\d+\. /,""))}</li>`; i++; } h+="</ol>"; continue; }
    h+=`<p>${inline(l)}</p>`; i++;
  }
  return `<div class="md">${h}</div>`;
}

/* ---------- schémata (vlastní SVG) ---------- */
const C={g:"#0D2A8A",g2:"#3A6FE8",o:"#1FB3E0",a:"#111318",c:"#EEF3FB",m:"#5B6780",l:"#D2DCEC"};
const FIG = {
 fv(){ return `<svg viewBox="0 0 340 200" font-family="sans-serif" font-size="10"><line x1="40" y1="170" x2="320" y2="170" stroke="${C.a}"/><line x1="40" y1="170" x2="40" y2="15" stroke="${C.a}"/>
  <text x="180" y="192" text-anchor="middle" fill="${C.m}">rychlost pohybu →</text><text x="14" y="95" transform="rotate(-90 14 95)" text-anchor="middle" fill="${C.m}">síla →</text>
  <path d="M45 25 Q120 70 180 105 T315 165" fill="none" stroke="${C.g}" stroke-width="3"/><path d="M45 168 Q140 40 220 70 T315 160" fill="none" stroke="${C.o}" stroke-width="3" stroke-dasharray="6 4"/>
  <text x="60" y="22" fill="${C.g}" font-weight="700">síla–rychlost</text><text x="185" y="52" fill="${C.o}" font-weight="700">výkon = síla × rychlost</text>
  <text x="48" y="160" fill="${C.m}">těžký dřep</text><text x="150" y="128" fill="${C.m}">skoky, trap bar rychle</text><text x="262" y="150" fill="${C.m}">sprint</text></svg>`; },
 ssc(){ return `<svg viewBox="0 0 340 130" font-family="sans-serif" font-size="11"><rect x="10" y="30" width="100" height="60" rx="12" fill="${C.c}" stroke="${C.g2}"/><rect x="120" y="30" width="100" height="60" rx="12" fill="#DDF5FD" stroke="${C.o}"/><rect x="230" y="30" width="100" height="60" rx="12" fill="${C.c}" stroke="${C.g}"/>
  <text x="60" y="55" text-anchor="middle" font-weight="700" fill="${C.g}">1 · Excentrická</text><text x="60" y="72" text-anchor="middle" fill="${C.m}">dopad, brzdění</text>
  <text x="170" y="55" text-anchor="middle" font-weight="700" fill="${C.o}">2 · Amortizace</text><text x="170" y="72" text-anchor="middle" fill="${C.m}">co nejkratší!</text>
  <text x="280" y="55" text-anchor="middle" font-weight="700" fill="${C.g}">3 · Koncentrická</text><text x="280" y="72" text-anchor="middle" fill="${C.m}">odraz</text>
  <text x="170" y="115" text-anchor="middle" fill="${C.m}">rychlý SSC &lt; 0,25 s (pogo, sprint) · pomalý SSC &gt; 0,25 s (CMJ, skok daleký)</text></svg>`; },
 sprint(){ const ph=[["Start",0,10,C.o],["Akcelerace",10,30,"#5FCDEE"],["Přechod",30,40,C.g2],["Max. rychlost",40,60,C.g],["Rychlostní vytrvalost",60,80,C.a]];
  return `<svg viewBox="0 0 340 150" font-family="sans-serif" font-size="10">${ph.map(([n,a,b,c])=>`<rect x="${20+a*3.75}" y="40" width="${(b-a)*3.75-2}" height="26" rx="6" fill="${c}"/><text x="${20+(a+b)/2*3.75}" y="${a%20?92:32}" text-anchor="middle" fill="${C.a}" font-weight="700">${n}</text>`).join("")}
  ${[0,10,20,30,40,50,60,70,80].map(m=>`<text x="${20+m*3.75}" y="80" text-anchor="middle" fill="${C.m}">${m}</text>`).join("")}
  <path d="M22 140 Q60 140 90 118 T170 106 T320 104" fill="none" stroke="${C.o}" stroke-width="2.5"/><text x="300" y="98" text-anchor="end" fill="${C.o}">rychlost</text>
  <path d="M24 108 L40 132" stroke="${C.g}" stroke-width="3"/><text x="44" y="136" fill="${C.m}">náklon</text><path d="M260 112 L260 136" stroke="${C.g}" stroke-width="3"/><text x="266" y="134" fill="${C.m}">vzpřímeně</text></svg>`; },
 zones(){ const z=[["Z1",14,"#A9C4F2","velmi lehce"],["Z2",26,C.g2,"konverzačně ← většina"],["Z3",22,"#7FD8F2","krátké věty"],["Z4",20,C.o,"pár slov"],["Z5",18,"#B07A45","nejde mluvit"]]; let x=10;
  return `<svg viewBox="0 0 340 90" font-family="sans-serif" font-size="10">${z.map(([n,w,c,t])=>{const r=`<rect x="${x}" y="10" width="${w*3.2-2}" height="30" rx="6" fill="${c}"/><text x="${x+w*1.6}" y="30" text-anchor="middle" fill="#fff" font-weight="700">${n}</text><text x="${x+w*1.6}" y="${n==="Z2"||n==="Z4"?56:72}" text-anchor="middle" fill="${C.a}">${t}</text>`; x+=w*3.2; return r;}).join("")}</svg>`; },
 plate(){ const pie=(cx,parts,title)=>{ let a=-Math.PI/2; return `<text x="${cx}" y="16" text-anchor="middle" font-weight="700" fill="${C.g}">${title}</text>`+parts.map(([p,c,t])=>{const a2=a+p*2*Math.PI,r=62,cy=92,lg=p>.5?1:0;const x1=cx+r*Math.cos(a),y1=cy+r*Math.sin(a),x2=cx+r*Math.cos(a2),y2=cy+r*Math.sin(a2);const am=(a+a2)/2;const s=`<path d="M${cx} ${cy} L${x1} ${y1} A${r} ${r} 0 ${lg} 1 ${x2} ${y2}Z" fill="${c}" stroke="#fff" stroke-width="2"/><text x="${cx+40*Math.cos(am)}" y="${cy+40*Math.sin(am)+3}" text-anchor="middle" font-size="9" fill="#fff" font-weight="700">${t}</text>`;a=a2;return s;}).join(""); };
  return `<svg viewBox="0 0 340 175" font-family="sans-serif" font-size="11">${pie(85,[[.5,"#7DB51F","zelenina"],[.25,"#C79A5B","přílohy"],[.25,"#B07A45","bílkoviny"]],"Lehký den / volno")}${pie(255,[[.33,"#7DB51F","zelenina"],[.42,"#C79A5B","přílohy"],[.25,"#B07A45","bílkoviny"]],"Náročný den / závod")}<text x="170" y="170" text-anchor="middle" fill="${C.m}" font-size="9.5">+ trocha tuků (olej, ořechy) · + pití · ovoce kdykoli</text></svg>`; },
 year(){ const keys=[["sila","Síla"],["vybusnost","Výbušnost"],["rychlost","Rychlost"],["vytrvalost","Vytrvalost"],["mobilita","Mobilita"],["regenerace","Regenerace"]];
  const months=["Pro","Led","Úno","Bře","Dub","Kvě","Čvn","Čvc","Srp","Zář","Říj"]; const W=24,X0=72;
  const mph=m=>{ const d=m===0?"2026-12-15":"2027-"+pad(m)+"-15"; return phaseOf(d); };
  let s=`<svg viewBox="0 0 ${X0+W*11+6} ${36+keys.length*22+38}" font-family="sans-serif" font-size="9">`;
  months.forEach((n,i)=>{ s+=`<text x="${X0+i*W+W/2}" y="14" text-anchor="middle" fill="${C.m}" font-weight="700">${n}</text>`; });
  keys.forEach(([k,n],r)=>{ s+=`<text x="${X0-6}" y="${36+r*22+4}" text-anchor="end" fill="${C.a}">${n}</text>`;
    for(let i=0;i<11;i++){ const p=mph(i); const v=p?p.em[k]:0; s+=`<rect x="${X0+i*W+1}" y="${36+r*22-8}" width="${W-2}" height="16" rx="4" fill="${C.o}" opacity="${[0.08,0.3,0.6,0.95][v]}"/>`; } });
  const y=36+keys.length*22+4; [["Základ",0,2,C.g2],["Rychlost",2,4,C.o],["Závody",5,6,"#B07A45"],["Blok",6,7.3,C.g2],["Závody",7.3,9,"#B07A45"],["Volno",10,11,"#7C879B"]].forEach(([n,a,b,c])=>{ s+=`<rect x="${X0+a*W+1}" y="${y}" width="${(b-a)*W-2}" height="18" rx="5" fill="${c}"/><text x="${X0+(a+b)/2*W}" y="${y+12}" text-anchor="middle" fill="#fff" font-weight="700">${n}</text>`; });
  s+=`<text x="${X0}" y="${y+32}" fill="${C.m}">sytější barva = větší důraz · ${RACES.length} závodů květen–září</text></svg>`; return s; }
};
function racesTable(){ return `<table><thead><tr><th>Datum</th><th>Místo</th><th>Start</th></tr></thead><tbody>${RACES.map(([d,t,n])=>`<tr><td>${fmtL(d)}</td><td>${esc(n)}</td><td>${t}</td></tr>`).join("")}</tbody></table><p class="tiny muted">Všechny termíny jsou předběžné.</p>`; }
function calcHTML(){ return `<div class="card white"><div class="kicker">Orientační kalkulačka</div><label>Tělesná hmotnost (kg) – nikam se neukládá</label><input type="number" inputmode="decimal" id="calcw" placeholder="např. 60"><div id="calco" class="small" style="margin-top:8px"></div></div>`; }
function bindCalc(root){ const i=$("#calcw",root); if(!i) return; i.oninput=()=>{ const w=parseFloat(i.value); const o=$("#calco",root); if(!(w>30&&w<150)){o.innerHTML="";return;} const r=x=>Math.round(x/5)*5;
  o.innerHTML=`<b>Bílkoviny:</b> ${r(w*1.6)}–${r(w*2)} g/den (≈ ${Math.round(w*1.6/4)}–${Math.round(w*2/4)} g ve 4 jídlech)<br><b>Sacharidy:</b> lehký den ~${r(w*3)} g, náročný den ~${r(w*5)} g<br><b>Tuky:</b> 25–35 % energie – stačí běžně v jídle<br><span class="muted tiny">Pro představu, ne k počítání. Tělo potřebuje víc energie v dnech s tréninkem.</span>`; }; }

/* ---------- router ---------- */
const app = $("#app");
let timerInt=null;
function go(h){ location.hash=h; }
window.addEventListener("hashchange",render);
document.addEventListener("click",e=>{
  const t=e.target.closest("[data-ex],[data-wo],[data-back],[data-ch]"); if(!t) return;
  if(t.dataset.ex){ e.preventDefault(); go("#/cvik/"+t.dataset.ex); }
  else if(t.dataset.wo){ e.preventDefault(); go("#/trenink/"+t.dataset.wo); }
  else if(t.dataset.ch){ e.preventDefault(); go("#/kapitola/"+t.dataset.ch); }
  else if(t.hasAttribute("data-back")){ history.length>1?history.back():go("#/"); }
});
function setTab(name){ document.querySelectorAll(".tabs a").forEach(a=>a.classList.toggle("on",a.dataset.tab===name)); }
function render(){
  const h=location.hash.replace(/^#\/?/,""); const [p,a,b]=h.split("/").map(decodeURIComponent);
  if(timerInt && p!=="start"){ clearInterval(timerInt); timerInt=null; }
  if(typeof stopAnim==="function"){ stopAnim(); stopAnim=null; }
  document.querySelectorAll(".sheetbg").forEach(x=>x.remove());
  if(raceInt){ clearInterval(raceInt); raceInt=null; }
  window.scrollTo(0,0);
  const R={"":home,"plan":plan,"treninky":trainings,"trenink":()=>workout(a),"start":()=>session(a,b),"atlas":atlas,"cvik":()=>exercise(a),"prirucka":guide,"kapitola":()=>chapter(a),"pokrok":progress,"nastaveni":settings,"den":()=>dayView(a)};
  (R[p]||home)();
  setTab({"":"home","plan":"plan","den":"plan","treninky":"tr","trenink":"tr","start":"tr","atlas":"atlas","cvik":"atlas","prirucka":"guide","kapitola":"guide","pokrok":"home","nastaveni":"home"}[p]||"home");
}

/* ================= DNEŠEK A DEN ZÁVODU ================= */
function keyEx(w){ if(!w) return null; const bl=w.blocks.find(b=>/hlavní|sestava|průběh|testy|technika|kontrast|okruh/i.test(b.t))||w.blocks[0];
  for(const b of [bl,...w.blocks]){ for(const it of b.items){ if(it.ex&&POSES[it.ex]) return it.ex; } } return null; }
function miniFig(id){ return id&&POSES[id]?`<div class="tfig">${FIGURE.svg(POSES[id],1,null,true)}</div>`:""; }
let raceInt=null;
const RC_EVE=["Sbalit dres, obuv, náhradní ponožky a mikinu","Láhev s pitím a svačina na celý den","Večeře s přílohou (těstoviny, rýže, brambory)","Dřív do postele – klidně REC 01","Budík a čas odjezdu"];
const RC_DAY=["Snídaně 2–3 h před startem","Pít průběžně po doušcích","5 min klus + MOB 08 (5–7 min)","Abeceda 2×20 m a 2–3 starty na 10 m","Mezi pokusy v teple a v pohybu"];
function rcList(key,items){ S.rc=S.rc||{}; const st=S.rc[key]||{}; return `<div class="rcl">${items.map((x,i)=>`<button class="rci ${st[i]?"on":""}" data-rc="${key}|${i}"><span class="rcb">${st[i]?"✓":""}</span>${esc(x)}</button>`).join("")}</div>`; }
function todayCard(){
  const t=today(); const es=entriesIn(t,t); const ph=phaseOf(t);
  const race=es.find(e=>e.type==="Závod");
  if(race){ const name=race.title.replace("🏁 ","");
    if(["done","mod"].includes(race.status)) return `<div class="todayc race"><div class="kicker">🏁 Dnes závod · ${esc(name)}</div><h2>Zapsáno ✅</h2>${resultLine(race)}<div class="row wrapx" style="margin-top:8px"><button class="btn g sm" data-open="${race.id}">Detail</button></div></div>`;
    return `<div class="todayc race"><div class="kicker">🏁 DEN ZÁVODU · ${esc(name)}</div><h2 id="rcd">Start v ${race.time}</h2><div class="small" style="opacity:.9">Užij si to. Rozcvička, klid, a pak na plný proud. 🔥</div>
     ${rcList(t,RC_DAY)}<div class="row wrapx" style="margin-top:10px"><button class="btn o" data-woopen="MOB-08">Rozcvička MOB 08</button><button class="btn g" data-log="${race.id}">🏁 Zapsat výsledek + fotku</button></div></div>`; }
  const tom=entriesIn(addD(t,1),addD(t,1)).find(e=>e.type==="Závod");
  const eve=tom?`<div class="todayc eve"><div class="kicker">🌙 Zítra závod · ${esc(tom.title.replace("🏁 ",""))} · ${tom.time}</div><div class="small" style="opacity:.9;margin-bottom:6px">Dnes už jen lehce – a pár věcí na večer:</div>${rcList("eve-"+tom.date,RC_EVE)}</div>`:"";
  const plan=es.filter(e=>e.status==="plan"&&e.type!=="Závod"), done=es.filter(e=>["done","mod","other"].includes(e.status)), rest=es.find(e=>e.status==="rest");
  const pickLink=`<button class="linkb" id="today">Jiný trénink podle času a energie ›</button>`;
  if(plan.length){ const e=plan[0]; const w=WOM[e.wo]; const col=TCOL[e.type]||"#1E4FD8";
    return eve+`<div class="todayc" style="--tc:${col}"><div class="row" style="align-items:flex-start"><div class="grow"><div class="kicker">Dnes${e.time?" · "+e.time:""}${e.tentative?" · předběžně":""}</div><h2>${esc(e.title)}</h2>
     <div class="small" style="opacity:.9">${w?`${/\d/.test(w.min)?esc(w.min)+" min · ":""}${"⚡".repeat(w.energy)} · ${esc(w.goal)}`:esc(e.type)}</div></div>${miniFig(keyEx(w))}</div>
     <div class="row wrapx" style="margin-top:12px">${w?`<button class="btn o" data-start="${e.id}">▶ Začít</button>`:""}<button class="btn g" data-log="${e.id}">✅ Hotovo</button><button class="btn ghost2" data-open="${e.id}">⋯</button></div>
     ${plan.length>1?`<div class="tiny" style="opacity:.85;margin-top:6px">+ ${plan.length-1} další naplánované</div>`:""}${pickLink}</div>`; }
  if(done.length){ return eve+`<div class="todayc" style="--tc:#3A6FE8"><div class="kicker">Dnes</div><h2>Hotovo ✅ ${done.map(e=>e.fun===2?"❤️":"").join("")}</h2>
     ${done.map(e=>`<div class="small" data-open="${e.id}" style="cursor:pointer">${STAT[e.status][0]} ${esc(e.title)} ${e.feel!=null?FEEL[e.feel][0]:""}${e.g?` · ⌚ ${fDur(e.g.sec)}`:""}</div>`).join("")}
     <div class="small" style="opacity:.85;margin-top:6px">Teď regenerace – jídlo, pití a spánek. 🌙</div>${pickLink}</div>`; }
  if(rest) return eve+`<div class="todayc" style="--tc:#64748B"><div class="kicker">Dnes</div><h2>Den odpočinku 🌿</h2><div class="small">Odpočinek je taky trénink. Když budeš chtít, 5 minut mobility udělá dobře.</div><div class="row" style="margin-top:10px"><button class="btn g" data-woopen="MOB-09">5 min mobility</button></div>${pickLink}</div>`;
  const tpl=ph?WEEKS[ph.week].days[dow(t)]:null; const sid=tpl&&tpl[1].find(id=>!["HASICI","ZAVOD"].includes(id));
  if(sid){ const w=WOM[sid]; return eve+`<div class="todayc" style="--tc:${TCOL[w.type]||"#1E4FD8"}"><div class="row" style="align-items:flex-start"><div class="grow"><div class="kicker">Návrh na dnes</div><h2>${esc(w.name)}</h2><div class="small" style="opacity:.9">${esc(w.min)} min · ${"⚡".repeat(w.energy)} · ${esc(tpl[0])}</div></div>${miniFig(keyEx(w))}</div>
     <div class="row wrapx" style="margin-top:12px"><button class="btn o" data-startwo="${sid}">▶ Začít</button><button class="btn g" data-plantoday="${sid}">📅 Dát do plánu</button></div><div class="tiny" style="opacity:.8;margin-top:6px">Jen návrh – nic se nemusí.</div>${pickLink}</div>`; }
  return eve+`<div class="todayc" style="--tc:#7DB51F"><div class="kicker">Dnes</div><h2>Dnes je volno 🌿</h2><div class="small">${tpl?esc(tpl[0])+". ":""}Když budeš mít chuť, 5 minut mobility nebo procházka.</div><div class="row wrapx" style="margin-top:10px"><button class="btn g" data-woopen="MOB-09">5 min mobility</button></div>${pickLink}</div>`;
}
function bindToday(root){
  root.querySelectorAll("[data-start]").forEach(b=>b.onclick=()=>{ const e=getEntry(b.dataset.start); go(`#/start/${e.wo}/${e.id}`); });
  root.querySelectorAll("[data-startwo]").forEach(b=>b.onclick=()=>go("#/start/"+b.dataset.startwo));
  root.querySelectorAll("[data-woopen]").forEach(b=>b.onclick=()=>go("#/trenink/"+b.dataset.woopen));
  root.querySelectorAll("[data-log]").forEach(b=>b.onclick=()=>logSheet(getEntry(b.dataset.log)));
  root.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>openEntry(b.dataset.open));
  root.querySelectorAll("[data-plantoday]").forEach(b=>b.onclick=()=>{ const w=WOM[b.dataset.plantoday]; upsert({id:uid(),date:today(),title:w.name,type:w.type,wo:w.id,status:"plan"}); toast("Naplánováno na dnes 📅"); home(); });
  root.querySelectorAll("[data-rc]").forEach(b=>b.onclick=()=>{ const [k,i]=b.dataset.rc.split("|"); S.rc=S.rc||{}; S.rc[k]=S.rc[k]||{}; S.rc[k][i]=!S.rc[k][i]; save(); b.classList.toggle("on"); b.querySelector(".rcb").textContent=S.rc[k][i]?"✓":""; });
  const rcd=$("#rcd",root); if(rcd){ const race=entriesIn(today(),today()).find(e=>e.type==="Závod"); const tick=()=>{ const [h,m]=(race.time||"10:00").split(":").map(Number); const now=new Date(); const st=new Date(); st.setHours(h,m,0,0); const d=Math.round((st-now)/60000);
      rcd.textContent = d>0 ? `Start za ${d>=60?Math.floor(d/60)+" h ":""}${d%60} min` : d>-240 ? "Závod běží – držím palce! 🔥" : "Jak to šlo? Zapiš si to ⬇️"; };
    tick(); clearInterval(raceInt); raceInt=setInterval(tick,30000); }
}

/* ================= DOMŮ ================= */
function home(){
  const t=today(), ph=phaseOf(t), mon=monday(t), week=entriesIn(mon,addD(mon,6));
  const next = entriesIn(t,"2027-12-31").find(e=>e.type==="Závod");
  const nm = S.settings.name?`, ${esc(S.settings.name)}`:"";
  const monthE = S.entries.filter(e=>e.date.slice(0,7)===t.slice(0,7) && ["done","mod","other"].includes(e.status));
  const funs = monthE.filter(e=>e.fun===2).length;
  app.innerHTML = header("NA PLNÝ PROUD","Sezona 2027",false,`<button onclick="location.hash='#/pokrok'" title="Pokrok">📈</button><button onclick="location.hash='#/nastaveni'" title="Nastavení">⚙️</button>`)+`<main class="wrap">
  <section class="hero teamhero ${S.photos.length&&S.settings.heroMode==="photo"?"tall":""}" id="hero">
   <div class="tbear"><svg viewBox="0 0 512 512" aria-hidden="true"><circle cx="256" cy="256" r="246" fill="rgba(238,243,251,.12)"/><g transform="translate(46 30) scale(.82)">${BEAR}</g><path d="M50 430 C170 480 330 478 462 362" fill="none" stroke="#1FB3E0" stroke-width="28" stroke-linecap="round"/><path d="M80 474 C200 500 340 492 470 410" fill="none" stroke="#9BE3F7" stroke-width="10" stroke-linecap="round" opacity=".8"/></svg></div>
   <div class="tname">${esc(S.settings.team||"GRIZZLYBABY")}</div>${S.settings.teamSub!==""?`<div class="tsub">${esc(S.settings.teamSub==null?"Hasičky Bohuslavice":S.settings.teamSub)}</div>`:""}
   <div class="big">Ahoj${nm} 👋</div><div class="small" style="opacity:.9">${fmtL(t)}</div>
   ${ph?`<div class="hchip">${esc(ph.name)}${next?` · ${(d=>d===0?"🏁 dnes závod":d===1?"zítra závod":d<5?d+" dny do závodu":d+" dní do závodu")(diffD(t,next.date))}`:""}</div>`:""}
   ${S.photos.length&&S.settings.heroMode==="photo"?`<div class="hcap" id="hcap"></div>`:""}
   <svg class="deco" viewBox="0 0 100 100"><path d="M5 80c20-5 35-20 50-40s30-30 40-32" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round"/></svg></section>
  ${todayCard()}
  ${!S.settings.seenDed?`<div class="card"><div class="kicker">Věnování</div><p class="ded">${esc(S.settings.ded)}</p><button class="btn g sm" id="dedok">Děkuju ❤️</button></div>`:""}
  ${ph?`<div class="card dark"><div class="kicker">Teď je období</div><h2>${esc(ph.name)}</h2><p class="small" style="opacity:.9">${esc(ph.focus)}</p>
   <div class="bars">${[["sila","Síla"],["vybusnost","Výbušnost"],["rychlost","Rychlost"],["vytrvalost","Vytrvalost"],["regenerace","Regenerace"]].map(([k,n])=>`<div class="b"><span>${n}</span><i><em style="width:${ph.em[k]/3*100}%"></em></i></div>`).join("")}</div>
   <div class="small" style="margin-top:8px">Doporučené: ${ph.wo.slice(0,4).map(id=>`<a data-wo="${id}">${esc(WOM[id].name.split(" – ")[0])}</a>`).join(" · ")}</div></div>`:""}
  <div class="card"><div class="row"><h2 class="grow" style="margin:0">Tento týden</h2><a class="small" href="#/plan">Kalendář ›</a></div>${weekHTML(mon,week)}
   <div class="row wrapx" style="margin-top:10px"><button class="btn g sm" id="fillw">📋 Naplánovat podle vzoru</button><button class="btn ghost sm" id="addq">＋ Zapsat aktivitu</button></div>
   <p class="tiny muted" style="margin-top:8px">Orientačně 4 hlavní jednotky týdně – tým i závod se počítají. Vynechané se nedohání.</p></div>
  ${S.photos.length?`<div class="row" style="margin:16px 2px 6px"><h2 class="grow" style="margin:0">Ze závodů</h2><button class="btn ghost sm" id="gadd">＋ Fotky</button></div>${galleryHTML(S.photos.slice(0,12))}`:""}
  ${next?`<div class="card orange" id="cdown"><div class="kicker" style="opacity:.9">Nejbližší závod (předběžně)</div><div class="row"><div class="countdown">${diffD(t,next.date)}</div><div class="grow">dní do závodu<br><b>${esc(next.title.replace("🏁 ",""))}</b> · ${fmtL(next.date)} · ${next.time}</div></div></div>`:""}
  <div class="grid2">
   <a class="card" href="#/atlas" style="margin:0"><div style="font-size:1.4rem">📖</div><b>Atlas cviků</b><div class="tiny muted">${EX.length} cviků</div></a>
   <a class="card" href="#/treninky" style="margin:0"><div style="font-size:1.4rem">🗂️</div><b>Tréninky</b><div class="tiny muted">${WO.length} hotových jednotek</div></a>
   <a class="card" href="#/kapitola/k05" style="margin:0"><div style="font-size:1.4rem">🌿</div><b>Mobilita</b><div class="tiny muted">10 sestav</div></a>
   <a class="card" href="#/kapitola/k07" style="margin:0"><div style="font-size:1.4rem">🌙</div><b>Regenerace</b><div class="tiny muted">spánek, jídlo, kreatin</div></a>
  </div>
  <div class="card"><div class="kicker">${MN[pd(t).getMonth()]}</div><div class="row"><div class="grow"><b>${monthE.length}</b> aktivit tento měsíc${funs?` · <b>${funs}×</b> ❤️ bavilo hodně`:""}</div><a class="small" href="#/pokrok">Pokrok ›</a></div>${monthlyPrompt()}</div>
  <p class="tiny muted" style="text-align:center;margin:18px 0">Tenhle plán není seznam povinností.<br>Je to pomocník, ke kterému se můžeš kdykoliv vrátit.</p></main>`;
  bindWeek(app); bindToday(app);
  const hp=S.settings.heroMode==="photo"?photoOfDay(0):null; if(hp){ setBg($("#hero"),hp,"linear-gradient(180deg,rgba(8,24,80,.15) 0%,rgba(8,24,80,.35) 45%,rgba(8,24,80,.88) 100%)"); const c=$("#hcap"); if(c&&hp.cap) c.textContent="📍 "+hp.cap; }
  const cp=S.photos.length>1?photoOfDay(1):null; if(cp) setBg($("#cdown"),cp,"linear-gradient(90deg,rgba(13,42,138,.95) 0%,rgba(13,42,138,.75) 55%,rgba(13,42,138,.35) 100%)");
  $("#hadd")&&($("#hadd").onclick=()=>pickPhotos({},()=>home()));
  $("#gadd")&&($("#gadd").onclick=()=>pickPhotos({},()=>home()));
  bindGallery(app,home);
  $("#dedok")&&($("#dedok").onclick=()=>{S.settings.seenDed=true;save();home();});
  $("#today")&&($("#today").onclick=pickToday); $("#addq").onclick=()=>editEntry({date:t,status:"done",type:"Síla"},true);
  $("#fillw").onclick=()=>fillWeek(mon);
}
function monthlyPrompt(){ const t=today(); const d=pd(t); const last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate(); if(d.getDate()<last-4 && d.getDate()>3) return "";
  const key = d.getDate()<=3 ? ds(new Date(d.getFullYear(),d.getMonth()-1,1)).slice(0,7) : t.slice(0,7);
  if(S.reviews[key]) return ""; return `<hr><div class="row"><div class="grow small">🪞 Chceš se ohlédnout za měsícem <b>${MN[pd(key+"-01").getMonth()]}</b>? (3 otázky)</div><button class="btn g sm" onclick="location.hash='#/pokrok'">Ano</button></div>`; }
function weekHTML(mon,list){
  const t=today(), ph=phaseOf(mon), tpl = ph?WEEKS[ph.week]:null;
  return `<div class="wk">${[0,1,2,3,4,5,6].map(i=>{ const d=addD(mon,i); const es=list.filter(e=>e.date===d);
    return `<div class="day"><div class="dn ${d===t?"today":""}">${DN[i]}<small>${fmt(d)}</small></div><div class="grow">${es.map(e=>`<div class="ent" data-eid="${e.id}">${STAT[e.status][0]} <span>${esc(e.title)}</span>${e.tentative&&e.status==="plan"?` <span class="pill">předběžně</span>`:""}${e.feel!=null?` <span>${FEEL[e.feel][0]}</span>`:""}${e.g?` <span class="tiny muted">⌚ ${fDur(e.g.sec)}${e.g.hr?" · ❤️"+Math.round(e.g.hr):""}</span>`:""}</div>`).join("")||(tpl?`<div class="sugg" data-day="${d}">${esc(tpl.days[i][0])}</div>`:`<div class="sugg" data-day="${d}">–</div>`)}</div></div>`; }).join("")}</div>`;
}
function bindWeek(root){ root.querySelectorAll("[data-eid]").forEach(el=>el.onclick=()=>openEntry(el.dataset.eid)); root.querySelectorAll("[data-day]").forEach(el=>el.onclick=()=>go("#/den/"+el.dataset.day)); }
function fillWeek(mon){
  const ph=phaseOf(mon)||PHASES[0]; const tpl=WEEKS[ph.week]; const ex=entriesIn(mon,addD(mon,6));
  sheet(`<h2>Naplánovat týden</h2><p class="small muted">Vzor: <b>${esc(tpl.name)}</b>. ${esc(tpl.note)} Vytvoří se jen od dneška dál a jen tam, kde zatím nic není. Vše pak můžeš přesunout nebo smazat.</p>
   <label>Vzor</label><select id="tp">${Object.entries(WEEKS).map(([k,w])=>`<option value="${k}" ${k===ph.week?"selected":""}>${esc(w.name)}</option>`).join("")}</select>
   <div id="pv" style="margin:10px 0"></div><button class="btn block" id="ok">Naplánovat</button>`,(el,close)=>{
    const pv=()=>{ const w=WEEKS[$("#tp",el).value]; $("#pv",el).innerHTML=w.days.map((d,i)=>`<div class="small">${DN[i]}: ${d[1].length?`<b>${esc(WOM[d[1][0]].name)}</b>`:`<span class="muted">${esc(d[0])}</span>`}</div>`).join(""); };
    $("#tp",el).onchange=pv; pv();
    $("#ok",el).onclick=()=>{ const w=WEEKS[$("#tp",el).value]; let n=0; w.days.forEach((d,i)=>{ const day=addD(mon,i); const id=d[1][0]; if(!id||id==="HASICI"||id==="ZAVOD") return; if(day<today()) return; if(ex.some(e=>e.date===day)) return;
      S.entries.push({id:uid(),date:day,title:WOM[id].name,type:WOM[id].type,wo:id,status:"plan"}); n++; }); save(); close(); toast(n?`Naplánováno ${n} tréninků`:"Týden už je naplánovaný"); render(); };
  });
}
function pickToday(){
  const ph=phaseOf(today())||PHASES[0]; let time=30, en=2;
  sheet(`<h2>Co dnes?</h2><div class="q">Kolik máš času?</div><div class="chips" id="tm">${[5,15,30,45,60].map(m=>`<button class="chip ${m===time?"on":""}" data-v="${m}">${m===60?"60+":m} min</button>`).join("")}</div>
   <div class="q">Jak se cítíš?</div><div class="emo" id="en">${[["😴","unaveně"],["🙂","normálně"],["⚡","plná energie"]].map((x,i)=>`<button data-v="${i+1}" class="${i+1===en?"on":""}">${x[0]}<span>${x[1]}</span></button>`).join("")}</div>
   <div id="res" style="margin-top:12px"></div>`,(el)=>{
    const run=()=>{ const lim = {5:5,15:15,30:35,45:50,60:999}[time];
      const minOf=w=>parseInt(String(w.min).split("–")[0])||0;
      let c=WO.filter(w=>minOf(w)<=lim && w.energy<=en && !["ZAVOD","HASICI","TEST","ROZ-SPRINT"].includes(w.id));
      const pri=w=>(ph.wo.includes(w.id)?0:1)+(w.energy===en?0:.5)+(en===1&&["Mobilita","Regenerace"].includes(w.type)?-0.6:0);
      c.sort((a,b)=>pri(a)-pri(b)); c=c.slice(0,5);
      $("#res",el).innerHTML = (en===1?`<p class="small muted">Při únavě je odpočinek nebo lehký pohyb úplně v pořádku 🌿</p>`:"")+`<ul class="list">${c.map(w=>`<li class="li" data-wo="${w.id}"><div class="badge ${TYPECLS(w.type)}">${w.min.split("–")[0]}′</div><div class="grow"><b>${esc(w.name)}</b><div class="tiny muted">${esc(w.goal)}</div></div>${ph.wo.includes(w.id)?`<span class="pill or">fáze</span>`:""}</li>`).join("")}</ul>`;
      el.querySelectorAll("[data-wo]").forEach(x=>x.addEventListener("click",()=>el.parentElement.remove()));
    };
    $("#tm",el).onclick=e=>{ const b=e.target.closest("[data-v]"); if(!b) return; time=+b.dataset.v; el.querySelectorAll("#tm .chip").forEach(x=>x.classList.toggle("on",x===b)); run(); };
    $("#en",el).onclick=e=>{ const b=e.target.closest("[data-v]"); if(!b) return; en=+b.dataset.v; el.querySelectorAll("#en button").forEach(x=>x.classList.toggle("on",x===b)); run(); };
    run();
  });
}

/* ================= ZÁZNAM / DENÍK ================= */
function openEntry(id){
  const e=getEntry(id); if(!e) return; const w=e.wo&&WOM[e.wo];
  sheet(`<div class="kicker">${fmtL(e.date)}${e.time?" · "+e.time:""}</div><h2>${esc(e.title)}</h2>
   <div>${STAT[e.status][0]} ${STAT[e.status][1]} ${e.tentative?`<span class="pill">předběžný termín</span>`:""} <span class="pill">${esc(e.type)}</span></div>
   ${e.feel!=null||e.hard!=null||e.fun!=null?`<p style="font-size:1.4rem;margin:10px 0">${e.feel!=null?FEEL[e.feel][0]:""} ${e.hard!=null?HARD[e.hard][0]:""} ${e.fun!=null?FUN[e.fun][0]:""}</p>`:""}
   ${garminHTML(e.g)}
   ${e.photo?`<div class="pvimg" id="eph" style="margin:10px 0"></div>`:""}
   ${e.note?`<p class="small">📝 ${esc(e.note)}</p>`:""}${resultLine(e)}
   <div class="row wrapx" style="margin-top:12px">${w?`<button class="btn o" id="st">▶ Začít</button><button class="btn g" id="op">Otevřít</button>`:""}
   <button class="btn" id="dn">✅ Hotovo + zápis</button><button class="btn ghost" id="ed">Upravit / přesunout</button></div>
   <div class="row wrapx" style="margin-top:8px"><button class="btn ghost sm" data-s="mod">🔄 Upraveno</button><button class="btn ghost sm" data-s="other">🏔️ Jiný sport</button><button class="btn ghost sm" data-s="rest">🌿 Odpočinek</button>${e.virtual?"":`<button class="btn ghost sm" id="del">🗑️</button>`}</div>`,(el,close)=>{
    if(e.photo) loadPhoto(e.photo).then(src=>{ const x=$("#eph",el); if(x&&src) x.innerHTML=`<img src="${src}" alt="">`; });
    $("#st",el)&&($("#st",el).onclick=()=>{close();go(`#/start/${e.wo}/${e.id}`);});
    $("#op",el)&&($("#op",el).onclick=()=>{close();go("#/trenink/"+e.wo);});
    $("#dn",el).onclick=()=>{close();logSheet(e);};
    $("#ed",el).onclick=()=>{close();editEntry(e,false);};
    el.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{ const s=b.dataset.s; if(s==="other"||s==="mod"){ close(); logSheet(Object.assign({},e,{status:s})); } else { upsert(Object.assign({},e,{status:s})); close(); toast("🌿 Odpočinek je taky trénink"); render(); } });
    $("#del",el)&&($("#del",el).onclick=()=>{ if(confirm("Smazat tento záznam?")){ S.entries=S.entries.filter(x=>x.id!==e.id); save(); close(); render(); } });
  });
}
function resultLine(e){ const r=e.result||{}; const parts=Object.entries(r).filter(([k,v])=>v).map(([k,v])=>`<b>${esc(k)}:</b> ${esc(v)}`); return parts.length?`<p class="small">📊 ${parts.join(" · ")}</p>`:""; }
const RESF = {"Síla":[["Hlavní cvik a váha","např. Dřep 3×6 50 kg"]],"Sprint":[["Čas","např. 30 m 4,85 s"]],"Plyometrie":[["Skok","např. daleký 215 cm"]],"Vytrvalost":[["Délka / vzdálenost","např. 35 min, 5 km"]],"Jiný sport":[["Co a jak dlouho","např. túra 18 km"]],"Hasiči":[["Čas útoku / poznámka",""]],"Závod":[["Výsledný čas",""],["Umístění",""],["Zážitky",""]],"Test":[["Výsledek",""]]};
function logSheet(e){
  const st = e.status==="plan"?"done":e.status; let v={feel:e.feel,hard:e.hard,fun:e.fun};
  const fields = RESF[e.type]||[];
  sheet(`<h2>${esc(e.title)}</h2><p class="small muted">Vše je dobrovolné – klidně jen jedno klepnutí.</p>
   <div class="q">Jak ses dnes cítila?</div><div class="emo" data-k="feel">${FEEL.map((x,i)=>`<button data-v="${i}" class="${v.feel===i?"on":""}">${x[0]}<span>${x[1]}</span></button>`).join("")}</div>
   <div class="q">Jak náročný byl trénink?</div><div class="emo" data-k="hard">${HARD.map((x,i)=>`<button data-v="${i}" class="${v.hard===i?"on":""}">${x[0]}<span>${x[1]}</span></button>`).join("")}</div>
   <div class="q">Bavilo tě to?</div><div class="emo" data-k="fun">${FUN.map((x,i)=>`<button data-v="${i}" class="${v.fun===i?"on":""}">${x[0]}<span>${x[1]}</span></button>`).join("")}</div>
   <details style="margin-top:12px"><summary class="small" style="cursor:pointer;font-weight:700;color:var(--green2)">＋ Poznámka a výsledek (volitelné)</summary>
   <label>Chceš si z dnešního tréninku něco zapamatovat?</label><textarea id="nt">${esc(e.note||"")}</textarea>
   ${fields.map(([f,ph],i)=>`<label>${esc(f)}</label><input data-rf="${esc(f)}" placeholder="${esc(ph)}" value="${esc((e.result||{})[f]||"")}">`).join("")}
   <label>Fotka (volitelně)</label><button class="btn g sm" id="lph" type="button">📸 ${e.photo?"Změnit fotku":"Přidat fotku"}</button> <span class="tiny muted" id="lphs">${e.photo?"✓ fotka přidána":""}</span></details>
   <button class="btn block o" id="sv" style="margin-top:14px">Uložit ${STAT[st][0]}</button>`,(el,close)=>{
    el.querySelectorAll(".emo").forEach(g=>g.onclick=ev=>{ const b=ev.target.closest("[data-v]"); if(!b) return; const k=g.dataset.k, n=+b.dataset.v; v[k]=v[k]===n?null:n; g.querySelectorAll("button").forEach(x=>x.classList.toggle("on",+x.dataset.v===v[k])); });
    let phId=e.photo||null;
    $("#lph",el).onclick=()=>pickPhotos({single:true,cap:e.title.replace("🏁 ","").replace("🔥 ",""),date:e.date},ids=>{ if(ids[0]){ phId=ids[0]; $("#lphs",el).textContent="✓ fotka přidána"; } });
    $("#sv",el).onclick=()=>{ const r={}; el.querySelectorAll("[data-rf]").forEach(i=>{ if(i.value.trim()) r[i.dataset.rf]=i.value.trim(); });
      upsert(Object.assign({},e,{photo:phId,status:st,feel:v.feel,hard:v.hard,fun:v.fun,note:$("#nt",el).value.trim(),result:r,loggedAt:new Date().toISOString()}));
      close(); toast(v.fun===2?"❤️ To je skvělé!":"Uloženo ✅"); burst(v.fun===2?"❤️":e.type==="Závod"?"🏁":"✨", v.fun===2?16:9); if(location.hash.startsWith("#/start")) go("#/"); else render(); };
  });
}
function editEntry(e,isNew){
  e=Object.assign({id:uid(),status:"plan",type:"Síla",title:""},e);
  sheet(`<h2>${isNew?"Nová aktivita":"Upravit"}</h2>
   <label>Šablona tréninku (volitelně)</label><select id="wo"><option value="">— vlastní aktivita —</option>${TYPES.map(t=>{const ws=WO.filter(w=>w.type===t);return ws.length?`<optgroup label="${t}">${ws.map(w=>`<option value="${w.id}" ${e.wo===w.id?"selected":""}>${esc(w.name)}</option>`).join("")}</optgroup>`:"";}).join("")}</select>
   <label>Název</label><input id="ti" value="${esc(e.title)}" placeholder="např. Běžky s Ondrou">
   <div class="grid2"><div><label>Datum</label><input type="date" id="da" value="${e.date}"></div><div><label>Čas</label><input type="time" id="tm" value="${e.time||""}"></div></div>
   <div class="grid2"><div><label>Typ</label><select id="ty">${TYPES.map(t=>`<option ${t===e.type?"selected":""}>${t}</option>`).join("")}</select></div>
   <div><label>Stav</label><select id="st">${Object.entries(STAT).map(([k,s])=>`<option value="${k}" ${k===e.status?"selected":""}>${s[0]} ${s[1]}</option>`).join("")}</select></div></div>
   <label>Místo</label><input id="pl" value="${esc(e.place||"")}" placeholder="Brno, dráha, …">
   <button class="btn block o" id="sv" style="margin-top:14px">Uložit</button>`,(el,close)=>{
    $("#wo",el).onchange=()=>{ const w=WOM[$("#wo",el).value]; if(w){ $("#ti",el).value=w.name; $("#ty",el).value=w.type; } };
    $("#sv",el).onclick=()=>{ const n=Object.assign({},e,{wo:$("#wo",el).value||null,title:$("#ti",el).value.trim()||$("#ty",el).value,date:$("#da",el).value||today(),time:$("#tm",el).value,type:$("#ty",el).value,status:$("#st",el).value,place:$("#pl",el).value.trim()});
      if(n.id.startsWith("team-")||n.id.startsWith("race-")) n.tentative = n.date===e.date && e.tentative;
      upsert(n); close(); if(["done","mod","other"].includes(n.status)&&isNew) logSheet(n); else render(); };
  });
}

/* ================= PLÁN ================= */
let calM=null, planTab="cal";
function plan(){
  const t=today(); if(!calM) calM=t.slice(0,7)<"2026-12"?"2026-12":t.slice(0,7);
  app.innerHTML = header("Plán","Kalendář a sezona")+`<main class="wrap"><div class="seg">${[["cal","Kalendář"],["list","Seznam"],["weeks","Vzorové týdny"],["season","Sezona"]].map(([k,n])=>`<button data-t="${k}" class="${planTab===k?"on":""}">${n}</button>`).join("")}</div><div id="pc"></div></main>`;
  app.querySelectorAll(".seg button").forEach(b=>b.onclick=()=>{planTab=b.dataset.t;plan();});
  const pc=$("#pc");
  if(planTab==="cal"){
    const [y,m]=calM.split("-").map(Number); const first=`${y}-${pad(m)}-01`; const start=monday(first); const last=ds(new Date(y,m,0)); const end=addD(monday(last),6);
    const es=entriesIn(start,end);
    pc.innerHTML=`<div class="row" style="margin:6px 0 10px"><button class="btn g sm" id="pm">‹</button><h2 class="grow" style="text-align:center;margin:0">${MN[m-1]} ${y}</h2><button class="btn g sm" id="nm">›</button></div>
    <div class="cal">${DN.map(d=>`<div class="h">${d}</div>`).join("")}${Array.from({length:diffD(start,end)+1},(_,i)=>{const d=addD(start,i); const de=es.filter(e=>e.date===d); const race=de.find(e=>e.type==="Závod");
      return `<div class="d ${d.slice(0,7)!==calM?"o":""} ${d===t?"today":""}" data-day="${d}"><span>${pd(d).getDate()}</span>${race?`<span class="ic">🏁</span>`:""}<div class="dots">${de.filter(e=>e.type!=="Závod").slice(0,4).map(e=>`<i class="dot ${TYPECLS(e.type)}" style="opacity:${e.status==="plan"?.45:1}"></i>`).join("")}</div></div>`;}).join("")}</div>
    <p class="tiny muted">Plné tečky = hotovo, světlé = naplánováno. Klepni na den.</p>
    <div class="card"><h3>Fáze v tomto měsíci</h3>${PHASES.filter(p=>p.from<=last&&p.to>=first).map(p=>`<div class="row small"><i class="dot" style="width:10px;height:10px;border-radius:50%;background:${p.color}"></i><b>${esc(p.name)}</b><span class="muted">${fmt(p.from)}–${fmt(p.to)}</span></div>`).join("")||`<span class="muted small">Mimo sezonu 2027</span>`}</div>`;
    $("#pm").onclick=()=>{ const d=new Date(y,m-2,1); calM=ds(d).slice(0,7); plan(); };
    $("#nm").onclick=()=>{ const d=new Date(y,m,1); calM=ds(d).slice(0,7); plan(); };
    pc.querySelectorAll("[data-day]").forEach(el=>el.onclick=()=>go("#/den/"+el.dataset.day));
  } else if(planTab==="list"){
    const es=entriesIn(t,addD(t,60));
    pc.innerHTML=`<div class="card"><h3>Nadcházejících 60 dní</h3><ul class="list">${es.map(e=>`<li class="li" data-eid="${e.id}"><div class="badge ${TYPECLS(e.type)}">${fmt(e.date)}</div><div class="grow"><b>${esc(e.title)}</b><div class="tiny muted">${DNL[dow(e.date)]}${e.time?" · "+e.time:""} ${e.tentative?"· předběžně":""}</div></div>${STAT[e.status][0]}</li>`).join("")||`<div class="empty">Zatím nic. Klepni na „Naplánovat podle vzoru“ na úvodní stránce.</div>`}</ul></div>
    <div class="card"><h3>Historie</h3><ul class="list">${S.entries.filter(e=>e.date<t||["done","mod","other","rest"].includes(e.status)).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,40).map(e=>`<li class="li" data-eid="${e.id}"><div class="badge ${TYPECLS(e.type)}">${fmt(e.date)}</div><div class="grow"><b>${esc(e.title)}</b><div class="tiny">${e.feel!=null?FEEL[e.feel][0]:""} ${e.hard!=null?HARD[e.hard][0]:""} ${e.fun!=null?FUN[e.fun][0]:""}</div></div>${STAT[e.status][0]}</li>`).join("")||`<div class="empty">Tady se objeví tvé zápisy.</div>`}</ul></div>`;
    pc.querySelectorAll("[data-eid]").forEach(el=>el.onclick=()=>openEntry(el.dataset.eid));
  } else if(planTab==="weeks"){
    pc.innerHTML=Object.entries(WEEKS).map(([k,w])=>`<div class="card"><h3>${esc(w.name)}</h3><p class="small muted">${esc(w.note)}</p>${w.days.map((d,i)=>`<div class="row small" style="padding:4px 0;border-bottom:1px solid var(--line)"><b style="width:28px">${DN[i]}</b><span class="grow">${esc(d[0])}</span><span>${d[1].map(id=>`<a class="wl" data-wo="${id}" style="font-size:.75rem">${id}</a>`).join(" ")}</span></div>`).join("")}</div>`).join("")+`<p class="tiny muted">Na jaře a v sezoně je pátek předběžně týmový trénink. Den změníš v Nastavení.</p>`;
  } else {
    const ph=phaseOf(t);
    pc.innerHTML=`<div class="card"><h3>Celoroční přehled</h3><div class="fig">${FIG.year()}</div></div>${PHASES.map(p=>`<div class="card" style="border-left:6px solid ${p.color}${p===ph?";outline:2px solid var(--orange)":""}"><div class="kicker">${fmt(p.from)} – ${fmt(p.to)}${p===ph?" · TEĎ":""}</div><h3>${esc(p.name)}</h3><p class="small">${esc(p.focus)}</p><ul class="small" style="padding-left:1.1em;margin:4px 0">${p.doing.map(x=>`<li>${esc(x)}</li>`).join("")}</ul><div>${p.wo.map(id=>`<a class="wl" data-wo="${id}" style="font-size:.75rem;margin-right:4px">${esc(WOM[id].name.split(" – ")[0])}</a>`).join(" ")}</div></div>`).join("")}
    <div class="card"><h3>Závody 2027</h3><div class="md">${racesTable()}</div></div>`;
  }
}
function dayView(d){
  const es=entriesIn(d,d); const ph=phaseOf(d); const tpl=ph?WEEKS[ph.week].days[dow(d)]:null;
  app.innerHTML=header(fmtL(d),ph?ph.name:"",true)+`<main class="wrap"><div class="card"><ul class="list">${es.map(e=>`<li class="li" data-eid="${e.id}"><div class="badge ${TYPECLS(e.type)}">${STAT[e.status][0]}</div><div class="grow"><b>${esc(e.title)}</b><div class="tiny muted">${esc(e.type)}${e.time?" · "+e.time:""}${e.tentative?" · předběžně":""}</div></div></li>`).join("")||`<div class="empty">Na tento den zatím nic není.</div>`}</ul></div>
  ${tpl?`<div class="card"><div class="kicker">Návrh podle vzoru týdne</div><p>${esc(tpl[0])}</p>${tpl[1].filter(id=>!["HASICI","ZAVOD"].includes(id)).map(id=>`<button class="btn g sm" data-plan="${id}" style="margin:0 6px 6px 0">＋ ${esc(WOM[id].name)}</button>`).join("")}</div>`:""}
  <div class="row wrapx"><button class="btn o" id="add">＋ Přidat / zapsat</button><button class="btn ghost" id="rest">🌿 Den odpočinku</button></div></main>`;
  app.querySelectorAll("[data-eid]").forEach(el=>el.onclick=()=>openEntry(el.dataset.eid));
  app.querySelectorAll("[data-plan]").forEach(b=>b.onclick=()=>{ const w=WOM[b.dataset.plan]; upsert({id:uid(),date:d,title:w.name,type:w.type,wo:w.id,status:"plan"}); toast("Naplánováno 📅"); dayView(d); });
  $("#add").onclick=()=>editEntry({date:d,status:d<=today()?"done":"plan"},true);
  $("#rest").onclick=()=>{ upsert({id:uid(),date:d,title:"Odpočinek",type:"Regenerace",status:"rest"}); toast("🌿 Uloženo"); dayView(d); };
}

/* ================= TRÉNINKY ================= */
let trF="Vše";
function trainings(){
  const types=["Vše","Síla","Plyometrie","Sprint","Vytrvalost","Mobilita","Regenerace","Ostatní"]; const ph=phaseOf(today());
  const list = WO.filter(w=>trF==="Vše"||w.type===trF||(trF==="Ostatní"&&["Test","Hasiči","Závod"].includes(w.type)));
  app.innerHTML=header("Tréninky",`${WO.length} hotových jednotek`)+`<main class="wrap">
   <div class="card dark"><div class="row"><div class="grow"><div class="kicker">Nevíš, co dnes?</div><b>Vyber podle času a energie</b></div><button class="btn o" id="today">Vybrat</button></div></div>
   <div class="chips">${types.map(t=>`<button class="chip ${t===trF?"on":""}" data-t="${t}">${t}</button>`).join("")}</div>
   <div class="wgrid">${list.map(w=>{ const k=keyEx(w); const [code,...rest]=w.name.split(" – "); return `<div class="wcard" data-wo="${w.id}" style="--tc:${TCOL[w.type]||"#8A5A2B"}">${k?`<div class="wfig">${FIGURE.svg(POSES[k],1,null,true)}</div>`:`<div class="wfig wemo">${{Vytrvalost:"🚴‍♀️",Regenerace:"🌙",Hasiči:"🔥",Závod:"🏁",Test:"⏱️"}[w.type]||"💪"}</div>`}
     <div class="wtxt"><div class="wcode">${esc(rest.length?code:w.type)}</div><b>${esc(rest.length?rest.join(" – "):w.name)}</b><div class="wmeta">${esc(String(w.min)||"–")}${w.min?" min":""} · ${"⚡".repeat(w.energy)}</div></div>${ph&&ph.wo.includes(w.id)?`<span class="wnow">teď</span>`:""}</div>`; }).join("")}</div></main>`;
  $("#today").onclick=pickToday;
  app.querySelectorAll(".chip").forEach(c=>c.onclick=()=>{trF=c.dataset.t;trainings();});
}
function itemHTML(it,check,key,done){
  const nm = it.ex?exChip(it.ex):it.wo?`<a class="wl" data-wo="${it.wo}">${esc(WOM[it.wo].name)}</a>`:esc(it.txt);
  const d = it.d?`<div class="d">${esc(it.d)}</div>`:(it.ex&&EXM[it.ex].dose?`<div class="d">${esc(EXM[it.ex].dose)}</div>`:"");
  return `<div class="item ${done?"done":""}" data-k="${key}">${check?`<div class="cb">${done?"✓":""}</div>`:""}<div class="grow"><div class="nm">${nm}</div>${d}</div></div>`;
}
function workout(id){
  const w=WOM[id]; if(!w) return home();
  app.innerHTML=header(w.name.split(" – ")[0],w.type,true)+`<main class="wrap">
   <div class="card"><div class="kicker">${esc(w.type)} · ${esc(w.min)} min · ${"⚡".repeat(w.energy)}</div><h2>${esc(w.name)}</h2><p>${esc(w.goal)}</p>
   <div class="kv"><b>Kdy</b><span>${esc(w.per)}</span><b>Kde</b><span>${esc(w.where)}</span>${w.eq?`<b>Vybavení</b><span>${esc(w.eq)}</span>`:""}</div>
   <div class="row wrapx" style="margin-top:12px"><button class="btn o" id="st">▶ Začít trénink</button><button class="btn g" id="pl">📅 Naplánovat</button></div></div>
   <div class="card">${w.blocks.map(b=>`<div class="block"><h3>${esc(b.t)}</h3>${b.items.map((it,i)=>itemHTML(it,false)).join("")}</div>`).join("")}</div>
   ${w.notes?`<div class="card"><div class="kicker">Pokyny</div><p class="small">${esc(w.notes)}</p></div>`:""}</main>`;
  $("#st").onclick=()=>go("#/start/"+id);
  $("#pl").onclick=()=>editEntry({wo:id,title:w.name,type:w.type,date:today(),status:"plan"},true);
}
function session(id,entryId){
  const w=WOM[id]; if(!w) return home();
  const k="sess-"+id; let st; try{ st=JSON.parse(sessionStorage.getItem(k)||"{}"); }catch(e){ st={}; }
  let left=0;
  const draw=()=>{
    const all=[]; w.blocks.forEach((b,bi)=>b.items.forEach((it,ii)=>all.push(bi+"-"+ii)));
    const n=all.filter(x=>st[x]).length;
    app.innerHTML=header(w.name.split(" – ")[0],`${n}/${all.length} hotovo`,true)+`<main class="wrap">
     <div class="card"><p class="small muted" style="margin:0">Klepnutím odškrtni cvik. Klepnutím na název otevřeš návod. Nemusíš stihnout všechno.</p></div>
     <div class="card">${w.blocks.map((b,bi)=>`<div class="block"><h3>${esc(b.t)}</h3>${b.items.map((it,ii)=>itemHTML(it,true,bi+"-"+ii,st[bi+"-"+ii])).join("")}</div>`).join("")}</div>
     ${w.notes?`<div class="card small">${esc(w.notes)}</div>`:""}
     <button class="btn block o" id="fin" style="margin:14px 0 80px">Dokončit trénink ✅</button></main>
     <div class="timer"><div class="in"><span class="clock" id="clk">${left?clk(left):"⏱ pauza"}</span>${[60,90,120,180,300].map(s=>`<button data-s="${s}">${s<120?s+"s":s/60+"m"}</button>`).join("")}<button data-s="0">✕</button></div></div>`;
    app.querySelectorAll(".item .cb").forEach(cb=>cb.onclick=()=>{ const key=cb.parentElement.dataset.k; st[key]=!st[key]; sessionStorage.setItem(k,JSON.stringify(st)); draw(); });
    app.querySelectorAll(".timer [data-s]").forEach(b=>b.onclick=()=>{ left=+b.dataset.s; tick(); });
    $("#fin").onclick=()=>{ sessionStorage.removeItem(k); const base = entryId?getEntry(entryId):null;
      const e = base?Object.assign({},base,{status:base.status==="plan"?"done":base.status}):{id:uid(),date:today(),title:w.name,type:w.type,wo:w.id,status:"done"};
      if(n<all.length*0.6 && e.status==="done") e.status="mod";
      if(base && base.date!==today() && base.status==="plan") e.date=today();
      logSheet(e); };
  };
  const clk=s=>Math.floor(s/60)+":"+pad(s%60);
  const tick=()=>{ clearInterval(timerInt); const c=$("#clk"); if(!left){ c&&(c.textContent="⏱ pauza"); return; } c&&(c.textContent=clk(left));
    timerInt=setInterval(()=>{ left--; const c=$("#clk"); if(c) c.textContent=left>0?clk(left):"Jedeme! 💪"; if(left<=0){ clearInterval(timerInt); try{navigator.vibrate&&navigator.vibrate([200,100,200]);}catch(e){} } },1000); };
  draw();
}

/* ================= ATLAS ================= */
let atF={cat:"Vše",q:"",area:"",lvl:0,fav:false}; let stopAnim=null;
function atlas(){
  const cats=["Vše","Síla","Plyometrie","Sprint","Mobilita","Válec"]; const areas=[...new Set(EX.flatMap(e=>e.area))].sort();
  const q=atF.q.toLowerCase();
  const list=EX.filter(e=>(atF.cat==="Vše"||e.cat===atF.cat)&&(!atF.area||e.area.includes(atF.area))&&(!atF.lvl||e.lvl===atF.lvl)&&(!atF.fav||S.fav[e.id])&&(!q||(e.cz+" "+e.en+" "+e.id+" "+e.mp+" "+e.ms+" "+e.eq).toLowerCase().includes(q)));
  app.innerHTML=header("Atlas cviků",`${EX.length} cviků`)+`<main class="wrap">
   <input id="q" placeholder="🔎 Hledat (název, sval, vybavení…)" value="${esc(atF.q)}" style="margin-top:12px">
   <div class="chips" style="margin-top:8px">${cats.map(c=>`<button class="chip ${c===atF.cat?"on":""}" data-c="${c}">${c}</button>`).join("")}<button class="chip ${atF.fav?"on":""}" id="fv">⭐ Oblíbené</button></div>
   <div class="grid2"><select id="ar"><option value="">Všechny oblasti</option>${areas.map(a=>`<option ${a===atF.area?"selected":""}>${a}</option>`).join("")}</select>
   <select id="lv"><option value="0">Každá obtížnost</option>${[1,2,3].map(l=>`<option value="${l}" ${l===atF.lvl?"selected":""}>${"●".repeat(l)}${"○".repeat(3-l)} úroveň ${["I","II","III"][l-1]}</option>`).join("")}</select></div>
   <p class="tiny muted">${list.length} výsledků</p>
   <div class="agrid">${list.map(e=>`<div class="acard" data-ex="${e.id}">${POSES[e.id]?`<div class="thumb">${FIGURE.svg(POSES[e.id],1,null,true)}</div>`:""}<span class="code ${TYPECLS(e.cat)}">${e.id}</span><div class="n">${esc(e.cz)}</div><div class="en">${esc(e.en)}</div><div class="tiny muted" style="margin-top:auto">${"●".repeat(e.lvl)}${"○".repeat(3-e.lvl)} · ${esc(e.area[0])}</div>${S.fav[e.id]?`<span class="fav">⭐</span>`:""}</div>`).join("")}</div></main>`;
  const q$=$("#q"); q$.oninput=()=>{ atF.q=q$.value; clearTimeout(q$._t); q$._t=setTimeout(()=>{atlas(); const n=$("#q"); n.focus(); n.setSelectionRange(n.value.length,n.value.length);},250); };
  app.querySelectorAll("[data-c]").forEach(c=>c.onclick=()=>{atF.cat=c.dataset.c;atlas();});
  $("#fv").onclick=()=>{atF.fav=!atF.fav;atlas();};
  $("#ar").onchange=e=>{atF.area=e.target.value;atlas();}; $("#lv").onchange=e=>{atF.lvl=+e.target.value;atlas();};
}
function exercise(id){
  const e=EXM[id]; if(!e) return atlas();
  const yt="https://www.youtube.com/results?search_query="+encodeURIComponent(e.en.split("(")[0].trim()+" technique");
  const usedIn = WO.filter(w=>w.blocks.some(b=>b.items.some(i=>i.ex===id)));
  app.innerHTML=header(e.cz,e.id+" · "+e.cat,true,`<button id="fav">${S.fav[id]?"⭐":"☆"}</button>`)+`<main class="wrap">
   <div class="card"><span class="pill ${e.cat==="Plyometrie"||e.cat==="Sprint"?"or":""}">${esc(e.cat)}</span><span class="pill">${"●".repeat(e.lvl)}${"○".repeat(3-e.lvl)} úroveň ${["I","II","III"][e.lvl-1]}</span>
    <h1 style="margin-top:6px">${esc(e.cz)}</h1><div class="muted">${esc(e.en)}</div>
    ${POSES[id]?`<div class="figw"><div class="anim" id="anim"></div><div class="row tiny muted" style="justify-content:space-between"><span>▶ pohyb ve smyčce</span><button class="btn ghost sm" id="pause">⏸ Pauza</button></div>
     <div class="frames"><div>${FIGURE.svg(POSES[id],0)}<span>Výchozí pozice</span></div><div>${FIGURE.svg(POSES[id],1)}<span>Konečná pozice</span></div></div></div>`:""}
    <details style="margin-top:10px"><summary class="small" style="cursor:pointer;font-weight:700;color:var(--green2)">📷 Přidat vlastní fotku</summary>
    <div class="photo" id="ph" style="margin-top:8px"><div style="font-size:1.6rem">📷</div><div class="small">Vyfoť si výchozí a konečnou pozici – uloží se jen v telefonu.</div></div></details>
    <input type="file" accept="image/*" id="phf" hidden></div>
   <div class="card"><div class="dose"><div><b>Dávkování</b>${esc(e.dose)}</div><div><b>Pauza</b>${esc(e.rest)}</div><div><b>RIR / intenzita</b>${esc(e.rir)}</div></div>
    ${e.contacts?`<p class="tiny muted" style="margin:8px 0 0">Počítání: ${esc(e.contacts)} · Připravenost: ${esc(e.ready)}</p>`:""}</div>
   <div class="card"><div class="sec"><h3>Proč</h3><p>${esc(e.purp)}</p><p class="small"><b>Pro proudařku:</b> ${esc(e.why)}</p></div>
    ${e.feel?`<div class="sec"><h3>Co vnímat</h3><p>${esc(e.feel)}</p></div>`:""}
    <div class="sec"><h3>Jak na to</h3><ol class="steps">${e.steps.map(s=>`<li>${esc(s)}</li>`).join("")}</ol></div>
    <div class="sec"><h3>Dýchání a zpevnění</h3><p class="small">${esc(e.br)}</p></div>
    <div class="sec"><h3>Časté chyby</h3><ul class="err">${e.err.map(s=>`<li>${esc(s)}</li>`).join("")}</ul></div>
    ${e.note?`<div class="sec"><h3>Pozor</h3><p class="small">${esc(e.note)}</p></div>`:""}</div>
   <div class="card"><div class="kv"><b>Hlavní svaly</b><span>${esc(e.mp)}</span><b>Pomocné</b><span>${esc(e.ms)}</span><b>Vybavení</b><span>${esc(e.eq)}</span><b>Období</b><span>${esc(e.per)}</span></div>
    <hr><div class="kv"><b>Lehčí</b><span>${esc(e.easy)}</span><b>Těžší</b><span>${esc(e.hard)}</span></div>
    ${e.alt&&e.alt.length?`<div class="sec"><h3>Alternativy</h3>${e.alt.map(a=>EXM[a]?`<a class="pill" data-ex="${a}" style="cursor:pointer">${a} · ${esc(EXM[a].cz)}</a>`:"").join("")}</div>`:""}</div>
   <div class="card srcl"><div class="kicker">Ukázky a zdroje</div>${(e.src||[]).map(k=>SRC[k]?`<a href="${SRC[k][1]}" target="_blank" rel="noopener">✅ ${esc(SRC[k][0])}</a>`:"").join("")}
    <a href="${yt}" target="_blank" rel="noopener">🔎 Vyhledat video na YouTube <span class="muted">(výsledky neověřené)</span></a>
    <p class="tiny muted" style="margin-top:6px">✅ = ověřený odborný zdroj (stránka existuje, autor odpovídá). Videa v něm nebyla jednotlivě přehrána.</p></div>
   ${usedIn.length?`<div class="card"><div class="kicker">V trénincích</div>${usedIn.map(w=>`<a class="wl" data-wo="${w.id}" style="display:inline-block;margin:3px 4px 3px 0">${esc(w.name)}</a>`).join("")}</div>`:""}</main>`;
  $("#fav").onclick=()=>{ S.fav[id]=!S.fav[id]; save(); exercise(id); };
  if(stopAnim) stopAnim(); stopAnim=null;
  const an=$("#anim"); if(an){ const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches; let playing=!reduce;
    const start=()=>{ stopAnim=FIGURE.animate(an,POSES[id]); }; if(playing) start(); else an.innerHTML=FIGURE.svg(POSES[id],1);
    $("#pause").textContent=playing?"⏸ Pauza":"▶ Přehrát";
    $("#pause").onclick=()=>{ playing=!playing; if(playing) start(); else { stopAnim&&stopAnim(); stopAnim=null; } $("#pause").textContent=playing?"⏸ Pauza":"▶ Přehrát"; }; }
  idb.get(id).then(src=>{ if(src){ const d=$("details",app); d&&(d.open=true); } });
  const ph=$("#ph"), f=$("#phf");
  idb.get(id).then(src=>{ if(src) ph.innerHTML=`<img src="${src}" alt=""><span class="tiny">Klepni pro změnu · podrž pro smazání</span>`; });
  ph.onclick=()=>f.click();
  let pt; ph.addEventListener("touchstart",()=>{pt=setTimeout(()=>{ if(confirm("Smazat fotku?")) idb.del(id).then(()=>exercise(id)); },700);},{passive:true}); ph.addEventListener("touchend",()=>clearTimeout(pt));
  f.onchange=()=>{ const file=f.files[0]; if(!file) return; const img=new Image(); img.onload=()=>{ const sc=Math.min(1,1000/Math.max(img.width,img.height)); const cv=document.createElement("canvas"); cv.width=img.width*sc; cv.height=img.height*sc; cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height); idb.set(id,cv.toDataURL("image/jpeg",.78)).then(()=>{toast("Fotka uložena 📷");exercise(id);}); URL.revokeObjectURL(img.src); }; img.src=URL.createObjectURL(file); };
}

/* ================= PŘÍRUČKA ================= */
function guide(){
  const order=["k00","k01","k02","k03","k04","k05","k06","k07","k08","k09"];
  app.innerHTML=header("Příručka","Rychle i do hloubky")+`<main class="wrap"><div class="card"><ul class="list">${order.map(id=>{const g=GUIDE.find(x=>x.id===id);return `<li class="li" data-ch="${id}"><div class="badge" style="background:${id==="k00"?C.o:C.g};font-size:1.2rem">${g.icon}</div><div class="grow"><div class="tiny muted">${g.n==="?"?"Začni tady":"Kapitola "+g.n}</div><b>${esc(g.title)}</b></div>›</li>`;}).join("")}</ul></div>
  <p class="small muted" style="text-align:center">Každá kapitola má rychlou verzi „co dělat“ a část „Do hloubky“ s vysvětlením a zdroji.</p></main>`;
}
let chTab="q";
function chapter(id){
  const g=GUIDE.find(x=>x.id===id); if(!g) return guide();
  const tabs=[["q","Rychle"]].concat(g.deep.trim()?[["d","Do hloubky"]]:[]).concat(g.sources.trim()?[["s","Zdroje"]]:[]);
  if(!tabs.some(t=>t[0]===chTab)) chTab="q";
  app.innerHTML=header(g.title,g.n==="?"?"Návod":"Kapitola "+g.n,true)+`<main class="wrap">${tabs.length>1?`<div class="seg">${tabs.map(([k,n])=>`<button data-t="${k}" class="${chTab===k?"on":""}">${n}</button>`).join("")}</div>`:""}
   <div class="card">${md(chTab==="q"?g.quick:chTab==="d"?g.deep:g.sources)}</div>
   ${chTab==="s"?`<p class="tiny muted">Odborné poznatky jsou převedené do praxe. Metodika vychází z obecných principů sprinterské a silové přípravy, nejde o program vědecky ověřený přímo pro proudařky. Hodnoty jsou orientační.</p>`:""}</main>`;
  app.querySelectorAll(".seg button").forEach(b=>b.onclick=()=>{chTab=b.dataset.t;chapter(id);});
  bindCalc(app);
}

/* ================= POKROK ================= */
let pgT=TESTS[0][0];
function progress(){
  const t=today(); const tests=S.tests.filter(x=>x.type===pgT).sort((a,b)=>a.date.localeCompare(b.date)); const dir=(TESTS.find(x=>x[0]===pgT)||[,,1])[2];
  const best = tests.length?tests.reduce((a,b)=>(dir<0?(b.value<a.value):(b.value>a.value))?b:a):null;
  const months=[]; for(let i=5;i>=0;i--){ const d=new Date(pd(t).getFullYear(),pd(t).getMonth()-i,1); months.push(ds(d).slice(0,7)); }
  const cnt=m=>S.entries.filter(e=>e.date.slice(0,7)===m&&["done","mod","other"].includes(e.status));
  const max=Math.max(4,...months.map(m=>cnt(m).length));
  const rk=(pd(t).getDate()<=7?ds(new Date(pd(t).getFullYear(),pd(t).getMonth()-1,1)):t).slice(0,7); const rv=S.reviews[rk]||{};
  app.innerHTML=header("Pokrok","Testy, rekordy a ohlédnutí",true)+`<main class="wrap">
   <div class="card"><h3>Aktivity po měsících</h3><svg viewBox="0 0 320 130" font-family="sans-serif" font-size="10">${months.map((m,i)=>{const c=cnt(m); const types=TYPES.map(ty=>[ty,c.filter(e=>e.type===ty).length]).filter(x=>x[1]); let y=110; return types.map(([ty,n])=>{const h=n/max*90; y-=h; return `<rect x="${20+i*50}" y="${y}" width="32" height="${h}" rx="3" fill="${TCOL[ty]}"/>`;}).join("")+`<text x="${36+i*50}" y="124" text-anchor="middle" fill="${C.m}">${MN[pd(m+"-01").getMonth()].slice(0,3)}</text><text x="${36+i*50}" y="${106-c.length/max*90}" text-anchor="middle" fill="${C.a}" font-weight="700">${c.length||""}</text>`;}).join("")}</svg>
    <p class="tiny muted">Počet zapsaných aktivit (hotovo, upraveno, jiný sport). Nejde o série – každý měsíc je nový.</p></div>
   <div class="card dark"><div class="row"><div class="grow"><div class="kicker">Ke sdílení</div><b>🎉 Sezona v jednom obrázku</b><div class="small" style="opacity:.85">Tréninky, závody, rekordy a fotka</div></div><button class="btn o" id="season">Vytvořit</button></div></div>
   ${garminStats()}
   <div class="card"><h3>Testy a osobní rekordy</h3><select id="tt">${TESTS.map(x=>`<option ${x[0]===pgT?"selected":""}>${x[0]}</option>`).join("")}</select>
    ${best?`<div class="row" style="margin:10px 0"><div class="grow"><div class="kicker">Nejlepší</div><div class="countdown" style="font-size:1.6rem">${best.value} <span class="small">${esc(best.unit)}</span></div><div class="tiny muted">${fmtL(best.date)}</div></div><div style="font-size:2rem">🏅</div></div>`:""}
    <div class="fig" style="padding:4px">${chart(tests,dir)}</div>
    <ul class="list">${tests.slice().reverse().map(x=>`<li class="li" data-tid="${x.id}"><div class="grow"><b>${x.value} ${esc(x.unit)}</b> <span class="tiny muted">${fmt(x.date)} ${x.cond?"· "+esc(x.cond):""}</span>${x.note?`<div class="tiny">${esc(x.note)}</div>`:""}</div><span class="muted">🗑️</span></li>`).join("")||`<div class="empty small">Zatím žádné měření. Testy jsou dobrovolné – leden, konec února, před sezonou, v létě a po sezoně.</div>`}</ul>
    <button class="btn block o" id="addt" style="margin-top:10px">＋ Přidat měření</button>
    <p class="tiny muted">Ruční stopky mají chybu i ±0,2 s. Porovnávej výsledky za podobných podmínek.</p></div>
   <div class="card"><h3>🪞 Ohlédnutí – ${MN[pd(rk+"-01").getMonth()]}</h3><p class="tiny muted">Jednou za měsíc, pokud chceš.</p>
    <label>Co se mi povedlo?</label><textarea id="r1">${esc(rv.a||"")}</textarea><label>Co mě nejvíc bavilo?</label><textarea id="r2">${esc(rv.b||"")}</textarea><label>Čemu se chci příště věnovat?</label><textarea id="r3">${esc(rv.c||"")}</textarea>
    <button class="btn g block" id="rs" style="margin-top:10px">Uložit ohlédnutí</button>
    ${Object.keys(S.reviews).filter(k=>k!==rk).sort().reverse().map(k=>`<details style="margin-top:8px"><summary class="small"><b>${MN[pd(k+"-01").getMonth()]} ${k.slice(0,4)}</b></summary><p class="small">✨ ${esc(S.reviews[k].a)}<br>❤️ ${esc(S.reviews[k].b)}<br>🎯 ${esc(S.reviews[k].c)}</p></details>`).join("")}</div></main>`;
  $("#season").onclick=seasonSheet;
  $("#gimp2")&&($("#gimp2").onclick=()=>garminImportSheet(progress));
  $("#tt").onchange=e=>{pgT=e.target.value;progress();};
  app.querySelectorAll("[data-tid]").forEach(el=>el.onclick=()=>{ if(confirm("Smazat měření?")){ S.tests=S.tests.filter(x=>x.id!==el.dataset.tid); save(); progress(); } });
  $("#rs").onclick=()=>{ S.reviews[rk]={a:$("#r1").value.trim(),b:$("#r2").value.trim(),c:$("#r3").value.trim()}; save(); toast("Uloženo 🪞"); };
  $("#addt").onclick=()=>{ const unit=(TESTS.find(x=>x[0]===pgT)||[,""])[1];
    sheet(`<h2>Nové měření</h2><label>Test</label><select id="ty">${TESTS.map(x=>`<option ${x[0]===pgT?"selected":""}>${x[0]}</option>`).join("")}</select>
     <div class="grid2"><div><label>Hodnota</label><input id="va" type="number" step="0.01" inputmode="decimal"></div><div><label>Jednotka</label><input id="un" value="${esc(unit)}"></div></div>
     <label>Datum</label><input id="da" type="date" value="${today()}"><label>Podmínky (povrch, obuv, kdo měřil, počasí)</label><input id="co" placeholder="tartan, tretry, ruční stopky – Ondra"><label>Poznámka</label><input id="no">
     <button class="btn block o" id="sv" style="margin-top:12px">Uložit</button>`,(el,close)=>{
      $("#ty",el).onchange=()=>{ $("#un",el).value=(TESTS.find(x=>x[0]===$("#ty",el).value)||[,""])[1]; };
      $("#sv",el).onclick=()=>{ const v=parseFloat(String($("#va",el).value).replace(",",".")); if(isNaN(v)) return toast("Zadej hodnotu");
        S.tests.push({id:uid(),type:$("#ty",el).value,value:v,unit:$("#un",el).value,date:$("#da",el).value,cond:$("#co",el).value.trim(),note:$("#no",el).value.trim()}); pgT=$("#ty",el).value; save(); close(); progress(); };
    }); };
}
function garminStats(){
  const G=S.entries.filter(e=>e.g&&!e.deleted); const t=today();
  if(!G.length) return `<div class="card"><h3>⌚ Data z hodinek</h3><p class="small muted">Zatím žádná. Importuj aktivity z Garmin Connect a uvidíš tu týdenní minuty, tep a kilometry.</p><button class="btn g block" id="gimp2">⌚ Importovat z Garminu</button></div>`;
  const W=10, mon0=addD(monday(t),-7*(W-1));
  const weeks=Array.from({length:W},(_,i)=>{ const a=addD(mon0,7*i), b=addD(a,6); const es=G.filter(e=>e.date>=a&&e.date<=b); const by={}; es.forEach(e=>{ by[e.type]=(by[e.type]||0)+(e.g.sec||0)/60; }); return {a,by,tot:es.reduce((s,e)=>s+(e.g.sec||0)/60,0),n:es.length}; });
  const mx=Math.max(60,...weeks.map(w=>w.tot));
  const bars=weeks.map((w,i)=>{ let y=110; const x=26+i*29; return Object.entries(w.by).map(([ty,m])=>{ const h=m/mx*90; y-=h; return `<rect x="${x}" y="${y.toFixed(1)}" width="20" height="${h.toFixed(1)}" rx="3" fill="${TCOL[ty]||"#8A5A2B"}"/>`; }).join("")+`<text x="${x+10}" y="124" text-anchor="middle" fill="${C.m}" font-size="8">${fmt(w.a)}</text>${w.tot?`<text x="${x+10}" y="${(106-w.tot/mx*90).toFixed(1)}" text-anchor="middle" font-size="8" fill="${C.a}" font-weight="700">${Math.round(w.tot)}</text>`:""}`; }).join("");
  const m30=G.filter(e=>e.date>=addD(t,-29)); const km=m30.reduce((s,e)=>s+(e.g.dist||0),0), hrs=m30.reduce((s,e)=>s+(e.g.sec||0),0)/3600; const hrA=m30.filter(e=>e.g.hr); const hrAvg=hrA.length?Math.round(hrA.reduce((s,e)=>s+e.g.hr,0)/hrA.length):null;
  const runs=G.filter(e=>e.g.pace&&e.g.hr).sort((a,b)=>a.date.localeCompare(b.date)).slice(-12);
  const types=[...new Set(weeks.flatMap(w=>Object.keys(w.by)))];
  return `<div class="card"><div class="row"><h3 class="grow" style="margin:0">⌚ Data z hodinek</h3><button class="btn ghost sm" id="gimp2">Import</button></div>
   <div class="gstats" style="margin:10px 0"><div><span>${G.filter(e=>e.date>=addD(t,-29)).length}</span><small>aktivit / 30 dní</small></div><div><span>${hrs.toFixed(1)} h</span><small>pohybu / 30 dní</small></div><div><span>${km.toFixed(1)} km</span><small>vzdálenost / 30 dní</small></div>${hrAvg?`<div><span>❤️ ${hrAvg}</span><small>průměrný tep</small></div>`:""}</div>
   <div class="kicker">Minuty pohybu po týdnech</div><svg viewBox="0 0 320 130" font-family="sans-serif">${bars}</svg>
   <div class="tiny">${types.map(ty=>`<span style="white-space:nowrap;margin-right:8px"><i style="display:inline-block;width:9px;height:9px;border-radius:3px;background:${TCOL[ty]||"#8A5A2B"}"></i> ${esc(ty)}</span>`).join("")}</div>
   ${runs.length>=2?`<hr><div class="kicker">Běhy: tempo a tep</div><ul class="list small">${runs.slice().reverse().slice(0,6).map(e=>`<li style="padding:4px 0;border-bottom:1px solid var(--line)" class="row"><span class="grow">${fmt(e.date)} · ${esc(e.g.nazev)}</span><span>${e.g.dist?e.g.dist.toFixed(1)+" km · ":""}${e.g.pace}/km · ❤️ ${Math.round(e.g.hr)}</span></li>`).join("")}</ul><p class="tiny muted">Stejné tempo s nižším tepem = lepší kondice.</p>`:""}
  </div>`;
}
/* ---------- 7: sezona v jednom obrázku ---------- */
function seasonStats(from,to){
  const E=S.entries.filter(e=>!e.deleted&&e.date>=from&&e.date<=to&&["done","mod","other"].includes(e.status));
  const mins=E.reduce((a,e)=>a+(e.g&&e.g.sec?e.g.sec/60:(WOM[e.wo]?parseInt(String(WOM[e.wo].min))||0:0)),0);
  const races=E.filter(e=>e.type==="Závod"); const love=E.filter(e=>e.fun===2).length;
  const freq={}; E.filter(e=>e.wo&&!["ZAVOD","HASICI"].includes(e.wo)).forEach(e=>freq[e.wo]=(freq[e.wo]||0)+1); const fav=Object.entries(freq).sort((a,b)=>b[1]-a[1])[0];
  const feels=E.filter(e=>e.feel!=null).map(e=>e.feel); const fAvg=feels.length?Math.round(feels.reduce((a,b)=>a+b,0)/feels.length):null;
  const bests=TESTS.filter(x=>x[0]!=="Jiný").map(([n,u,dir])=>{ const ts=S.tests.filter(x=>x.type===n&&x.date>=from&&x.date<=to); if(!ts.length) return null; const b=ts.reduce((a,c)=>(dir<0?c.value<a.value:c.value>a.value)?c:a); return [n.replace(" – pracovní váha (3×5, RIR 2)",""),b.value+" "+u]; }).filter(Boolean).slice(0,3);
  const types={}; E.forEach(e=>types[e.type]=(types[e.type]||0)+1);
  const km=E.reduce((a,e)=>a+(e.g&&e.g.dist?e.g.dist:0),0);
  return {n:E.length,h:mins/60,races:races.length,love,fav:fav?WOM[fav[0]].name.split(" – ").pop():null,favN:fav?fav[1]:0,fAvg,bests,types,km};
}
function loadImg(src){ return new Promise(r=>{ const i=new Image(); i.onload=()=>r(i); i.onerror=()=>r(null); i.src=src; }); }
async function seasonImage(from,to,label){
  const W=1080,H=1350, cv=document.createElement("canvas"); cv.width=W; cv.height=H; const c=cv.getContext("2d"); const st=seasonStats(from,to);
  const F=(w,sz)=>`${w} ${sz}px -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif`;
  const g0=c.createLinearGradient(0,0,0,H); g0.addColorStop(0,"#1E4FD8"); g0.addColorStop(1,"#071A55"); c.fillStyle=g0; c.fillRect(0,0,W,H);
  const ph=photoOfDay(0); if(ph){ const src=await loadPhoto(ph.id); const im=src&&await loadImg(src); if(im){ const sc=Math.max(W/im.width,820/im.height); const iw=im.width*sc, ih=im.height*sc; c.drawImage(im,(W-iw)/2,0,iw,ih); } }
  const g1=c.createLinearGradient(0,0,0,H); g1.addColorStop(0,"rgba(7,22,72,.35)"); g1.addColorStop(.45,"rgba(7,22,72,.75)"); g1.addColorStop(.62,"rgba(7,22,72,.97)"); g1.addColorStop(1,"#071A55"); c.fillStyle=g1; c.fillRect(0,0,W,H);
  const logo=await loadImg("logo.svg"); if(logo) c.drawImage(logo,72,70,110,110);
  c.fillStyle="#EEF3FB"; c.font=F(800,38); c.fillText("NA PLNÝ PROUD",204,118); c.font=F(600,28); c.fillStyle="#9BE3F7"; c.fillText(label.toUpperCase(),204,160);
  c.fillStyle="#EEF3FB"; c.font=F(800,96); c.fillText("Moje sezona",72,560); c.font=F(500,34); c.fillStyle="rgba(238,243,251,.85)"; c.fillText((S.settings.name?S.settings.name+" · ":"")+"Síla · Rychlost · Radost z pohybu",72,616);
  const tiles=[[String(st.n),"tréninků a aktivit"],[st.h>=10?Math.round(st.h)+" h":st.h.toFixed(1)+" h","pohybu"],[String(st.races),st.races===1?"závod":st.races>=2&&st.races<=4?"závody":"závodů"],[st.love+" ❤️","bavilo hodně"]];
  tiles.forEach(([v,l],i)=>{ const x=72+(i%2)*478, y=680+Math.floor(i/2)*210; c.fillStyle="rgba(238,243,251,.09)"; rr(c,x,y,456,186,28); c.fill(); c.fillStyle="#EEF3FB"; c.font=F(800,84); c.fillText(v,x+34,y+104); c.fillStyle="#9BE3F7"; c.font=F(600,30); c.fillText(l,x+36,y+152); });
  let y=1112; c.font=F(600,31); c.fillStyle="#EEF3FB";
  const lines=[]; if(st.fav) lines.push(`⭐ Nejčastější trénink: ${st.fav} (${st.favN}×)`); st.bests.forEach(([n,v])=>lines.push(`🏅 ${n}: ${v}`)); if(st.km>=1) lines.push(`📏 ${st.km.toFixed(0)} km z hodinek`); if(st.fAvg!=null) lines.push(`Nejčastěji ses cítila: ${FEEL[st.fAvg][0]} ${FEEL[st.fAvg][1].toLowerCase()}`);
  if(!lines.length) lines.push("Každý trénink se počítá. Konzistence je víc než dokonalost.");
  lines.slice(0,4).forEach(l=>{ c.fillText(l,72,y,W-144); y+=48; });
  c.fillStyle="rgba(238,243,251,.5)"; c.font=F(500,24); c.fillText("Na plný proud 2027",72,H-28);
  c.strokeStyle="#1FB3E0"; c.lineWidth=14; c.lineCap="round"; c.beginPath(); c.moveTo(W-330,H-56); c.bezierCurveTo(W-240,H-60,W-180,H-110,W-80,H-150); c.stroke();
  return cv;
}
function rr(c,x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
function seasonSheet(){
  const t=today(); const opts=[["season","Celá sezona","2026-12-01",t>"2027-10-31"?"2027-10-31":t,"Sezona 2027"],["month","Tento měsíc",t.slice(0,8)+"01",t,MN[pd(t).getMonth()]+" "+t.slice(0,4)],["30","Posledních 30 dní",addD(t,-29),t,"Posledních 30 dní"]];
  sheet(`<h2>🎉 Sezona v obrázku</h2><div class="seg" id="sp">${opts.map((o,i)=>`<button data-i="${i}" class="${i===0?"on":""}">${o[1]}</button>`).join("")}</div><div id="sprev" class="sprev"><div class="empty small">Kreslím…</div></div>
   <div class="row" style="margin-top:10px"><button class="btn o grow" id="sshare">📤 Sdílet / uložit</button></div><p class="tiny muted">Obrázek vznikne z tvých zápisů, testů a první fotky v aplikaci. Nikam se neposílá, dokud ho sama nesdílíš.</p>`,(el)=>{
    let cv=null; const draw=async i=>{ const o=opts[i]; $("#sprev",el).innerHTML=`<div class="empty small">Kreslím…</div>`; cv=await seasonImage(o[2],o[3],o[4]); $("#sprev",el).innerHTML=""; const im=new Image(); im.src=cv.toDataURL("image/jpeg",.9); $("#sprev",el).appendChild(im); };
    $("#sp",el).onclick=ev=>{ const b=ev.target.closest("[data-i]"); if(!b) return; el.querySelectorAll("#sp button").forEach(x=>x.classList.toggle("on",x===b)); draw(+b.dataset.i); };
    $("#sshare",el).onclick=()=>{ if(!cv) return; cv.toBlob(async blob=>{ const f=new File([blob],"moje-sezona.jpg",{type:"image/jpeg"});
      try{ if(navigator.canShare&&navigator.canShare({files:[f]})){ await navigator.share({files:[f],title:"Moje sezona"}); return; } }catch(e){ if(e&&e.name==="AbortError") return; }
      const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="moje-sezona.jpg"; a.click(); },"image/jpeg",.92); };
    draw(0);
  }); }
function chart(ts,dir){
  if(ts.length<2) return `<div class="empty tiny">Graf se ukáže od dvou měření.</div>`;
  const vs=ts.map(x=>x.value), mn=Math.min(...vs), mx=Math.max(...vs), pad_=(mx-mn)*.15||1;
  const lo=mn-pad_, hi=mx+pad_; const X=i=>30+i*(280/(ts.length-1)), Y=v=>110-(v-lo)/(hi-lo)*95;
  return `<svg viewBox="0 0 320 130" font-family="sans-serif" font-size="9"><polyline fill="none" stroke="${C.o}" stroke-width="2.5" points="${ts.map((x,i)=>X(i)+","+Y(x.value)).join(" ")}"/>${ts.map((x,i)=>`<circle cx="${X(i)}" cy="${Y(x.value)}" r="4" fill="${C.g}"/><text x="${X(i)}" y="${Y(x.value)-8}" text-anchor="middle" fill="${C.a}">${x.value}</text><text x="${X(i)}" y="125" text-anchor="middle" fill="${C.m}">${fmt(x.date)}</text>`).join("")}<text x="4" y="12" fill="${C.m}">${dir<0?"↓ níž = lépe":"↑ výš = lépe"}</text></svg>`;
}

/* ================= NASTAVENÍ ================= */
function settings(){
  const s=S.settings;
  app.innerHTML=header("Nastavení","",true)+`<main class="wrap">
   <div class="card"><h3>Osobní</h3><label>Tvoje jméno (pro pozdrav)</label><input id="nm" value="${esc(s.name)}">
    <div class="grid2"><div><label>Název týmu</label><input id="tmn" value="${esc(s.team||"GRIZZLYBABY")}"></div><div><label>Podtitulek</label><input id="tms" value="${esc(s.teamSub==null?"Hasičky Bohuslavice":s.teamSub)}"></div></div>
    <label>Na úvodní kartě</label><div class="seg" id="hmode">${[["logo","🐻 Logo týmu"],["photo","📸 Moje fotka"]].map(([k,n])=>`<button data-hm="${k}" class="${(s.heroMode||"logo")===k?"on":""}">${n}</button>`).join("")}</div>
    <label>Věnování</label><textarea id="dd">${esc(s.ded)}</textarea><button class="btn g sm" id="showded" style="margin-top:8px">Zobrazit věnování znovu na úvodu</button></div>
   <div class="card"><h3>🎨 Vzhled</h3><div class="seg" id="theme">${[["auto","Podle telefonu"],["light","☀️ Světlý"],["dark","🌙 Tmavý"]].map(([k,n])=>`<button data-th="${k}" class="${(s.theme||"auto")===k?"on":""}">${n}</button>`).join("")}</div></div>
   <div class="card"><h3>🔥 Týmový trénink</h3><p class="small muted">Předpoklad podle minulé sezony. Změna se hned projeví v celém kalendáři – nic se nemusí předělávat.</p>
    <label><input type="checkbox" id="on" ${s.teamOn?"checked":""} style="width:auto"> Zobrazovat v kalendáři</label>
    <div class="grid2"><div><label>Den</label><select id="dy">${DNL.map((d,i)=>`<option value="${i}" ${+s.teamDay===i?"selected":""}>${d}</option>`).join("")}</select></div><div><label>Čas</label><input type="time" id="tm" value="${s.teamTime}"></div></div>
    <div class="grid2"><div><label>Od</label><input type="date" id="fr" value="${s.teamFrom}"></div><div><label>Do</label><input type="date" id="to" value="${s.teamTo}"></div></div>
    <p class="tiny muted">Jednotlivý trénink přesuneš v kalendáři (Upravit / přesunout).</p></div>
   <button class="btn block" id="sv">Uložit nastavení</button>
   <div class="card"><h3>📆 Připomínky do kalendáře telefonu</h3><p class="small muted">Stáhni soubor a otevři ho – přidá události do Google / Apple kalendáře nebo Outlooku. Upozornění pak hlídá kalendář.</p>
    <button class="btn g block" data-ics="races" style="margin:6px 0">🏁 Závody 2027 (připomínka den předem v 18:00)</button>
    <button class="btn g block" data-ics="team" style="margin:6px 0">🔥 Týmový trénink (opakovaný, podle nastavení výše)</button>
    <button class="btn g block" data-ics="rem" style="margin:6px 0">🗓️ Nedělní plánování + změny období + měsíční ohlédnutí</button>
    <p class="tiny muted">Týmový trénink lze v kalendáři kdykoli upravit celou sérií. Žádné denní notifikace.</p></div>
   <div class="card"><h3>⌚ Garmin Connect</h3><p class="small muted">Nahraj export aktivit z Garmin Connect a k tréninkům se doplní čas, tep, vzdálenost a kalorie z hodinek. ${S.entries.filter(e=>e.g).length?`Zatím importováno: <b>${S.entries.filter(e=>e.g).length}</b> aktivit.`:""}</p><button class="btn block" id="gimp">⌚ Importovat z Garminu</button></div>
   <div class="card"><h3>📸 Fotky v aplikaci</h3><p class="small muted">Fotky ze závodů a tréninků se zobrazují na úvodní obrazovce (každý den jiná), za odpočtem do závodu a v galerii. Ukládají se jen v tomto telefonu – na internet nic nejde.</p>
    ${S.photos.length?galleryHTML(S.photos):`<div class="empty small">Zatím žádné fotky.</div>`}
    <button class="btn o block" id="padd" style="margin-top:10px">＋ Přidat fotky z galerie</button>
    <p class="tiny muted">Klepnutím na fotku změníš popisek, nastavíš ji natrvalo na úvod nebo ji smažeš. Fotky nejsou součástí zálohy (.json) – originály zůstávají v galerii telefonu.</p></div>
   <div class="card"><h3>💾 Záloha dat</h3><p class="small muted">Data jsou jen v tomto telefonu. ${S.entries.length} záznamů, ${S.tests.length} měření. Zálohu občas ulož (třeba do e-mailu nebo na disk).</p>
    <div class="row wrapx"><button class="btn" id="ex">⬇️ Zálohovat</button><button class="btn ghost" id="im">⬆️ Obnovit ze zálohy</button><input type="file" id="imf" accept=".json,application/json" hidden></div>
    <hr><button class="btn ghost sm" id="rs">Smazat všechna data</button></div>
   <div class="card small muted"><b>NA PLNÝ PROUD 2027</b> · verze 1.0<br>${EX.length} cviků · ${WO.length} tréninků · 9 kapitol · ${RACES.length} závodů.<br>Funguje i offline. Data neopouštějí telefon.<br><a data-ch="k00">Jak aplikaci používat ›</a></div></main>`;
  $("#gimp").onclick=()=>garminImportSheet(settings);
  app.querySelectorAll("[data-th]").forEach(b=>b.onclick=()=>{ s.theme=b.dataset.th; save(); applyTheme(); settings(); });
  bindGallery(app,settings); $("#padd").onclick=()=>pickPhotos({},()=>settings());
  app.querySelectorAll("[data-hm]").forEach(b=>b.onclick=()=>{ s.heroMode=b.dataset.hm; save(); app.querySelectorAll("[data-hm]").forEach(x=>x.classList.toggle("on",x===b)); if(s.heroMode==="photo"&&!S.photos.length) toast("Nejdřív přidej fotky níž v Nastavení 📸"); });
  $("#sv").onclick=()=>{ Object.assign(s,{team:$("#tmn").value.trim()||"GRIZZLYBABY",teamSub:$("#tms").value.trim(),name:$("#nm").value.trim(),ded:$("#dd").value.trim()||DEF.settings.ded,teamOn:$("#on").checked,teamDay:+$("#dy").value,teamTime:$("#tm").value||"17:00",teamFrom:$("#fr").value||"2027-03-01",teamTo:$("#to").value||"2027-09-30"}); save(); toast("Uloženo"); };
  $("#showded").onclick=()=>{ s.seenDed=false; save(); toast("Věnování se zobrazí na úvodu"); };
  app.querySelectorAll("[data-ics]").forEach(b=>b.onclick=()=>downloadICS(b.dataset.ics));
  $("#ex").onclick=()=>{ const blob=new Blob([JSON.stringify(S,null,1)],{type:"application/json"}); const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="na-plny-proud-zaloha-"+today()+".json"; a.click(); };
  $("#im").onclick=()=>$("#imf").click();
  $("#imf").onchange=e=>{ const f=e.target.files[0]; if(!f) return; f.text().then(t=>{ try{ const d=JSON.parse(t); if(!d.entries) throw 0; if(confirm("Nahradit současná data zálohou?")){ S=Object.assign(structuredClone(DEF),d); save(); toast("Obnoveno ✅"); settings(); } }catch(x){ toast("Tohle není platná záloha"); } }); };
  $("#rs").onclick=()=>{ if(confirm("Opravdu smazat všechna data? Doporučuju nejdřív zálohu.")&&confirm("Poslední kontrola – smazat?")){ localStorage.removeItem(KEY); location.reload(); } };
}

/* ---------- ICS ---------- */
function downloadICS(kind){
  const L=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Na plny proud//2027//CS","CALSCALE:GREGORIAN","METHOD:PUBLISH",
   "BEGIN:VTIMEZONE","TZID:Europe/Prague","BEGIN:DAYLIGHT","TZOFFSETFROM:+0100","TZOFFSETTO:+0200","TZNAME:CEST","DTSTART:19700329T020000","RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU","END:DAYLIGHT","BEGIN:STANDARD","TZOFFSETFROM:+0200","TZOFFSETTO:+0100","TZNAME:CET","DTSTART:19701025T030000","RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU","END:STANDARD","END:VTIMEZONE"];
  const stamp=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z"; const D=s=>s.replace(/-/g,"");
  const ev=(id,date,time,durMin,sum,desc,extra=[],alarm)=>{ const st=D(date)+"T"+time.replace(":","")+"00"; const e=new Date(pd(date).getTime()); const [h,m]=time.split(":").map(Number); e.setHours(h,m+durMin); const en=ds(e).replace(/-/g,"")+"T"+pad(e.getHours())+pad(e.getMinutes())+"00";
    L.push("BEGIN:VEVENT","UID:"+id+"@naplnyproud","DTSTAMP:"+stamp,"DTSTART;TZID=Europe/Prague:"+st,"DTEND;TZID=Europe/Prague:"+en,"SUMMARY:"+sum,"DESCRIPTION:"+desc.replace(/,/g,"\\,").replace(/;/g,"\\;"),...extra);
    if(alarm) L.push("BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:"+sum,"TRIGGER:"+alarm,"END:VALARM"); L.push("END:VEVENT"); };
  let name="";
  if(kind==="races"){ name="zavody-2027"; RACES.forEach(([d,t,n])=>{ const [h,m]=t.split(":").map(Number); const before=(24-18)*60+h*60+m; ev("race-"+d+"-"+n.replace(/\s/g,""),d,t,360,"🏁 Závod "+n+" (předběžně)","Předběžný termín – ověř u pořadatele. Rozcvička MOB 08\\, snídaně 2–3 h před startem.",["LOCATION:"+n,"CATEGORIES:Závod"],"-PT"+Math.floor(before/60)+"H"+(before%60?(before%60)+"M":"")); }); }
  else if(kind==="team"){ name="tymovy-trenink"; const s=S.settings; let d=s.teamFrom; while(dow(d)!==+s.teamDay) d=addD(d,1);
    ev("team-series",d,s.teamTime||"17:00",120,"🔥 Týmový trénink (předběžně)","Předpokládaný den. Den nebo čas změň úpravou celé série.",["RRULE:FREQ=WEEKLY;UNTIL="+D(s.teamTo)+"T235959Z","CATEGORIES:Hasiči"],"-PT2H"); }
  else { name="pripominky";
    ev("plan-sunday","2026-12-27","19:30",10,"📋 Chceš si naplánovat příští týden?","Otevři Na plný proud → Naplánovat podle vzoru. Nic není povinné.",["RRULE:FREQ=WEEKLY;BYDAY=SU;UNTIL=20271031T235959Z"],"PT0M");
    PHASES.forEach(p=>ev("phase-"+p.id,p.from,"09:00",15,"🌱 Nové období: "+p.name,p.focus,[],"PT0M"));
    for(let i=0;i<11;i++){ const d=new Date(2027,i,1); d.setDate(0); const dd=ds(new Date(2027,i,0)); const last= i===0? "2026-12-31": dd; ev("review-"+last,last,"19:00",10,"🪞 Ohlédnutí za měsícem (volitelné)","Co se povedlo? Co bavilo? Čemu se chci věnovat?",[],"PT0M"); }
  }
  L.push("END:VCALENDAR");
  const enc=new TextEncoder();
  const fold=l=>{ const parts=[]; let cur="",n=0; for(const ch of l){ const b=enc.encode(ch).length; if(n+b>(parts.length?74:75)){ parts.push(cur); cur=""; n=0; } cur+=ch; n+=b; } parts.push(cur); return parts.join("\r\n "); };
  const out=L.map(fold).join("\r\n");
  const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([out],{type:"text/calendar"})); a.download=name+".ics"; a.click();
}

/* ---------- start ---------- */
function applyTheme(){ const th=S.settings.theme||"auto"; const r=document.documentElement; if(th==="auto") delete r.dataset.theme; else r.dataset.theme=th;
  const dark = th==="dark" || (th==="auto" && window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);
  const m=document.querySelector('meta[name="theme-color"]'); if(m) m.content = dark?"#0A0F1E":"#0D2A8A"; }
applyTheme(); try{ matchMedia("(prefers-color-scheme: dark)").addEventListener("change",applyTheme); }catch(e){}
render();
if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(()=>{});
})();
