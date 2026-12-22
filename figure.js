/* Vlastní ilustrace cviků – parametrická postava (vlastní tvorba). Boční pohled, postava hledí doprava.
   Úhly končetin: od svislice dolů, kladně = dopředu (doprava). Trup: od svislice nahoru, kladně = předklon.
   Čelní pohled (mode:"front"): kladně = doprava na obrazovce. */
(function(){
const L={tr:54,nk:7,hr:10,ua:28,fa:26,th:44,sh:42,ft:13};
const rad=a=>a*Math.PI/180, V=(a,l)=>[l*Math.sin(rad(a)),l*Math.cos(rad(a))];
const add=(p,v)=>[p[0]+v[0],p[1]+v[1]];
const lerp=(a,b,k)=>a+(b-a)*k;
const W=240,H=236,GY=214;
function ik(o,base,a,b,dir,tgt){ // vrátí [koleno/loket, konec]
  let dx=tgt[0]-base[0], dy=tgt[1]-base[1]; let d=Math.hypot(dx,dy); const mx=a+b-0.5, mn=Math.abs(a-b)+0.5;
  if(d>mx){ dx*=mx/d; dy*=mx/d; d=mx; } if(d<mn){ dx*=mn/d; dy*=mn/d; d=mn; }
  const phi=Math.atan2(dy,dx), th=Math.acos((a*a+d*d-b*b)/(2*a*d));
  const c1=[base[0]+a*Math.cos(phi+th),base[1]+a*Math.sin(phi+th)], c2=[base[0]+a*Math.cos(phi-th),base[1]+a*Math.sin(phi-th)];
  let mid; if(dir==="up") mid=c1[1]<c2[1]?c1:c2; else if(dir==="down") mid=c1[1]>c2[1]?c1:c2; else mid=(dir>0)?(c1[0]>c2[0]?c1:c2):(c1[0]<c2[0]?c1:c2);
  return [mid,[base[0]+dx,base[1]+dy]];
}
function joints(p){
  const J={}; const front=p.mode==="front"; const abs=p.hy!=null;
  J.H=abs?[p.hx||0,GY-p.hy]:[p.dx||0,0];
  J.S=add(J.H,[L.tr*Math.sin(rad(p.t||0)),-L.tr*Math.cos(rad(p.t||0))]);
  const ht=(p.t||0)+(p.hd||0); J.Hd=add(J.S,[(L.nk+L.hr)*Math.sin(rad(ht)),-(L.nk+L.hr)*Math.cos(rad(ht))]);
  const leg=(o,s,off)=>{ const hip=add(J.H,[off,0]); let K,A; if(o.x!=null){ [K,A]=ik(o,hip,L.th,L.sh,o.k==null?1:o.k,[o.x+off,GY-(o.y==null?6:o.y)]); } else { K=add(hip,V(o.th,L.th)); A=add(K,V(o.sh,L.sh)); } const fa=o.ft==null?(front?(off>0?160:-160):90):o.ft; const T=add(A,V(fa,front?7:L.ft)); const Hl=add(A,V(fa,-3)); J["Hp"+s]=hip; J["K"+s]=K; J["A"+s]=A; J["T"+s]=T; J["E_"+s]=Hl; };
  const arm=(o,s,off)=>{ const sh=add(J.S,[off,0]); let E,Wr; if(o.x!=null){ [E,Wr]=ik(o,sh,L.ua,L.fa,o.e==null?-1:o.e,[o.x+off,GY-o.y]); } else { E=add(sh,V(o.ua,L.ua)); Wr=add(E,V(o.fa,L.fa)); } J["Sh"+s]=sh; J["El"+s]=E; J["W"+s]=Wr; };
  leg(p.l,"",front?-7:0); leg(p.r,"2",front?7:0); arm(p.la,"",front?-15:0); arm(p.ra,"2",front?15:0);
  if(abs) return J;
  // usazení na zem
  const pts=["T","T2","E_","E_2","K","K2","W","W2","H","S","El","El2"].map(k=>J[k]);
  let maxY=Math.max(...pts.map(q=>q[1]), J.Hd[1]+L.hr, J.S[1]+5, J.H[1]+6);
  if(p.gnd) maxY=Math.max(...p.gnd.map(k=>J[k][1]+(k==="H"?6:k==="S"?5:0)));
  const dy=GY-maxY-(p.air||0);
  Object.keys(J).forEach(k=>{J[k]=[J[k][0],J[k][1]+dy];});
  return J;
}
function mix(a,b,k){ const o={}; for(const key in a){ const x=a[key], y=b[key]; if(typeof x==="number"&&typeof y==="number") o[key]=lerp(x,y,k); else if(x&&typeof x==="object"&&!Array.isArray(x)) o[key]=mix(x,y||x,k); else o[key]=k<.5?x:(y===undefined?x:y); } for(const key in b) if(!(key in o)) o[key]=b[key]; return o; }
const col={near:"#0D2A8A",far:"#93ADE6",skin:"#0D2A8A",prop:"#111318",acc:"#1FB3E0",gr:"#C4D0E4",fix:"#A9B8D2"};
function seg(a,b,c,w){ return `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; }
function prop(pr,J,J0){
  const at=k=>J[k]; let s="";
  const P=pr.k;
  if(P==="bar"){ const c=at(pr.at); s+=`<circle cx="${c[0]}" cy="${c[1]+(pr.oy||0)}" r="15" fill="${col.prop}"/><circle cx="${c[0]}" cy="${c[1]+(pr.oy||0)}" r="4" fill="${col.acc}"/>`; }
  else if(P==="tbar"){ const c=at(pr.at); s+=`<rect x="${c[0]-16}" y="${c[1]-6}" width="32" height="10" rx="3" fill="none" stroke="${col.prop}" stroke-width="3"/><circle cx="${c[0]}" cy="${c[1]}" r="14" fill="${col.prop}" opacity=".85"/>`; }
  else if(P==="db"){ (pr.at||"W W2").split(" ").forEach(k=>{ const c=at(k); s+=`<rect x="${c[0]-9}" y="${c[1]-4}" width="18" height="8" rx="2" fill="${col.prop}"/><rect x="${c[0]-11}" y="${c[1]-6.5}" width="5" height="13" rx="2" fill="${col.prop}"/><rect x="${c[0]+6}" y="${c[1]-6.5}" width="5" height="13" rx="2" fill="${col.prop}"/>`; }); }
  else if(P==="kb"){ const c=at(pr.at||"W"); s+=`<circle cx="${c[0]}" cy="${c[1]+10}" r="9" fill="${col.prop}"/><path d="M${c[0]-5} ${c[1]+4} Q${c[0]} ${c[1]-5} ${c[0]+5} ${c[1]+4}" stroke="${col.prop}" stroke-width="3" fill="none"/>`; }
  else if(P==="ball"){ const c=at(pr.at||"W"); s+=`<circle cx="${c[0]+(pr.ox||0)}" cy="${c[1]+(pr.oy||0)}" r="${pr.r||10}" fill="${col.acc}"/>`; }
  else if(P==="bench"||P==="box"){ let x,y; if(pr.under){ const c=J0[pr.under]; x=c[0]+(pr.ox||0); y=c[1]+(pr.oy!=null?pr.oy:(pr.under==="S"?6:pr.under.startsWith("K")?6:2)); } else { x=pr.x; y=GY-pr.h; }
    const w=pr.w||(P==="bench"?70:46); s+=`<rect x="${x-w/2}" y="${y}" width="${w}" height="${GY-y}" rx="4" fill="${P==="bench"?"#C9D5EA":"#DCE5F4"}" stroke="${col.fix}" stroke-width="2"/>`; }
  else if(P==="wall"){ s+=`<rect x="${pr.x}" y="14" width="10" height="${GY-14}" fill="#DCE5F4" stroke="${col.fix}" stroke-width="2"/>`; }
  else if(P==="band"){ const a=at(pr.a), b=pr.b?at(pr.b):[pr.bx,pr.by]; s+=`<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="${col.acc}" stroke-width="3" stroke-dasharray="${pr.dash||""}" fill="none"/>`; }
  else if(P==="cable"){ const a=at(pr.at||"W"); s+=`<line x1="${a[0]}" y1="${a[1]}" x2="${pr.x}" y2="${pr.y}" stroke="${col.prop}" stroke-width="2"/><rect x="${pr.x-4}" y="${pr.y-4}" width="8" height="8" fill="${col.prop}"/>`; }
  else if(P==="roller"){ const c=J0[pr.under]?J[pr.under]:[0,0]; s+=`<circle cx="${c[0]+(pr.ox||0)}" cy="${GY-9}" r="9" fill="${col.acc}" opacity=".85"/>`; }
  else if(P==="rollerU"){ const c=J[pr.under]; s+=`<circle cx="${c[0]+(pr.ox||0)}" cy="${c[1]+10}" r="9" fill="${col.acc}" opacity=".85"/>`; }
  else if(P==="hurdle"){ s+=`<path d="M${pr.x-12} ${GY} L${pr.x-12} ${GY-(pr.h||22)} L${pr.x+12} ${GY-(pr.h||22)} L${pr.x+12} ${GY}" stroke="${col.acc}" stroke-width="3" fill="none"/>`; }
  else if(P==="cone"){ s+=`<path d="M${pr.x-7} ${GY} L${pr.x} ${GY-16} L${pr.x+7} ${GY}Z" fill="${col.acc}"/>`; }
  else if(P==="sled"){ const a=at("H"); s+=`<line x1="${a[0]}" y1="${a[1]}" x2="${pr.x}" y2="${GY-10}" stroke="${col.prop}" stroke-width="2"/><rect x="${pr.x-26}" y="${GY-14}" width="28" height="14" rx="3" fill="${col.prop}"/>`; }
  else if(P==="hill"){ s+=`<path d="M0 ${GY+12} L${W} ${GY-30} L${W} ${H} L0 ${H}Z" fill="#DCE5F4"/>`; }
  else if(P==="arrow"){ const a=pr.from?at(pr.from):[pr.x1,pr.y1]; const b=[a[0]+pr.dx,a[1]+pr.dy]; s+=`<defs><marker id="ah" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="${col.acc}"/></marker></defs><line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${col.acc}" stroke-width="2.5" stroke-dasharray="4 3" marker-end="url(#ah)"/>`; }
  else if(P==="partner"){ const a=at(pr.at||"A"); s+=`<circle cx="${a[0]-14}" cy="${a[1]-4}" r="6" fill="${col.far}"/>`; }
  return s;
}
function draw(p,J0,props){
  const J=joints(p); J0=J0||J;
  const back=(props||[]).filter(x=>["bench","box","wall","hill","hurdle","cone"].includes(x.k)).map(x=>prop(x,J,J0)).join("");
  const front=(props||[]).filter(x=>!["bench","box","wall","hill","hurdle","cone"].includes(x.k)).map(x=>prop(x,J,J0)).join("");
  let s=back;
  // vzdálené končetiny
  s+=seg(J.Hp2,J.K2,col.far,9)+seg(J.K2,J.A2,col.far,8)+seg(J.E_2,J.T2,col.far,6);
  s+=seg(J.Sh2,J.El2,col.far,7)+seg(J.El2,J.W2,col.far,6);
  // trup a hlava
  s+=seg(J.H,J.S,col.near,15)+`<circle cx="${J.Hd[0].toFixed(1)}" cy="${J.Hd[1].toFixed(1)}" r="${L.hr}" fill="${col.near}"/>`;
  // blízké končetiny
  s+=seg(J.Hp,J.K,col.near,10)+seg(J.K,J.A,col.near,9)+seg(J.E_,J.T,col.near,7);
  s+=seg(J.Sh,J.El,col.near,8)+seg(J.El,J.W,col.near,7);
  return s+front;
}
function frame(def,i,k){
  const a=def.f[0], b=def.f[1]||def.f[0];
  const p = k==null ? def.f[i] || a : mix(a,b,k);
  const J0=joints(a);
  return draw(p,J0,def.p);
}
window.FIGURE={
  svg(def,i,k,crop){ return `<svg viewBox="${crop?"22 52 196 168":"0 0 "+W+" "+H}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg"><line x1="6" y1="${GY+1}" x2="${W-6}" y2="${GY+1}" stroke="${col.gr}" stroke-width="3" stroke-linecap="round"/><g transform="translate(${W/2+(def.cx||0)} 0)">${frame(def,i,k)}</g></svg>`; },
  animate(el,def){ let t=0, raf; const tick=()=>{ t+=0.012; const ph=(Math.sin(t*Math.PI)+1)/2; const k=ph<.08?0:ph>.92?1:(ph-.08)/.84; el.innerHTML=FIGURE.svg(def,null,1-k); raf=requestAnimationFrame(tick); }; tick(); return ()=>cancelAnimationFrame(raf); }
};
})();
