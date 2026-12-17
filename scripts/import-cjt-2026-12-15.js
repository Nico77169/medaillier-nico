const fs=require('fs'); const F='/home/claude/medaillier-nico/catalogue.json'; const C=JSON.parse(fs.readFileSync(F,'utf8')); const a=C.tokens;
const rows=require('./rows.json'); const byRef=new Map(a.filter(t=>t.ref).map(t=>[t.ref.replace(/^JTC /,''),t]));
const fixYears=t=>{ const ys=(t.v||[]).map(v=>v[0]).filter(Boolean); if(!ys.length) return; const lo=Math.min(...ys),hi=Math.max(...ys); t.years=lo===hi?String(lo):lo+"-"+hi; t.v.sort((x,y)=>x[0]-y[0]); };
const log=[];
// 1) lignes nouvelles sur pièces connues
const add=[["MC98-0346",2026,"26 MDP-3 NG"],["MC98-0347",2026,"26 MDP-3 NG"],["FR75-1538",2027,"27 MDP-4 NG"],["FR75-1815",2024,"24 MDP-3 NG"],
 ["FR77-2202",2016,"MDP 20 ans NG"],["FR77-2392",2017,"MDP 20 ans NG"],["FR69-2638",2026,"26 MDP-3 NG"],["FR75-3169",2027,"27 MDP-4 NG"],["FR75-3211",2027,"27 MDP-4 NG"],["FR30-4015",2026,"26 MDP-3 NG"]];
for(const [r,y,l] of add){ const t=byRef.get(r); if(t.v.some(v=>v[0]===y&&v[1]===l)) continue; t.v.push([y,l]); fixYears(t); log.push(`ligne ajoutée : ${t.name} — ${l}`); }
// 2) « À confirmer » confirmé : on renomme la ligne, et l'appli déplace la coche (champ rk)
{ const t=byRef.get("FR57-4739"); const i=t.v.findIndex(v=>v[1]==="À confirmer"); if(i>=0){ t.v[i]=[2026,"26 MDP-3 NG"]; t.rk={"2026|À confirmer":"2026|26 MDP-3 NG"}; log.push(`ligne confirmée : ${t.name} — 26 MDP-3 NG`); } }
// 3) nouvelles pièces
const P=new Map(); rows.forEach(r=>{ if(!P.has(r[0])) P.set(r[0],{ref:r[0],name:r[1],site:r[2],dep:r[3],revs:[]}); P.get(r[0]).revs.push(r[4]); });
const cats=new Set(C.cats.map(c=>c.id));
const YR={"FR50-4684":2026}; // les autres (n° 4744 à 4758) sortent avec la série 2027
for(const p of P.values()){ if(byRef.has(p.ref)) continue;
  const dn=(/^(\d\d|2A|2B) -/.exec(p.dep)||[])[1]; const disney=/Disneyland/.test(p.name)&&p.ref.startsWith("FR77");
  const cat=disney?"disney":dn?"d"+dn:"etranger"; if(!cats.has(cat)) throw new Error("rubrique absente "+cat);
  const y=YR[p.ref]||2027;
  const v=p.revs.map(r=>[ (()=>{ const m=/^(\d\d)\s/.exec(r)||/[-\s](\d\d)(\s|$)/.exec(r); return m?2000+ +m[1]:y; })(), /confirmer/i.test(r)?"À confirmer":r ]);
  const t={id:(disney?"d"+p.ref.slice(5):"j"+p.ref.replace("-","")),cat,ref:"JTC "+p.ref,name:disney?p.name.replace(/^Disneyland Paris - (?!\d{4}$)/,""):p.name,years:"",v};
  if(disney) t.nt=p.name; else { if(p.site&&p.site!=="-") t.site=p.site.replace(/\s+/g," "); if(dn) t.dept=dn; }
  fixYears(t); a.push(t); byRef.set(p.ref,t); log.push(`pièce ajoutée [${cat}] : ${t.name} (${p.ref}) — ${v.map(x=>x[1]).join(", ")}`); }
C.updated=new Date().toISOString().slice(0,10); C.cjtDate="2026-12-15";
fs.writeFileSync(F,JSON.stringify(C)); console.log(log.join("\n")); console.log(log.length);
