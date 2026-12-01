import { newEntry, totalsFor } from "./intake.js";

const first = "first";
export function dateKey(date) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,"0"), String(date.getDate()).padStart(2,"0")].join("-");
}
function session(id, at) {
  return {id, labelDate:dateKey(new Date(at)), startedAt:at, endedAt:null, zero:false, entries:[]};
}
// Session identities are stable across app launches, including before the first write.
export function replay(events, now) {
  const ordered = [...events].sort((a,b)=>a.seq-b.seq || a.id.localeCompare(b.id));
  const sessions = [session(first,ordered[0]?.at || now.toISOString())];
  const byId = new Map([[first,sessions[0]]]);
  for (const e of ordered) {
    if(e.version!==1 || !Number.isSafeInteger(e.seq) || e.seq<1 || !Number.isFinite(Date.parse(e.at))) throw Error("Événement illisible ou version inconnue.");
    const s=byId.get(e.sessionId);
    if(!s) throw Error("Journée introuvable.");
    if(e.kind==="open") continue;
    if(e.kind==="close") {
      if(s.endedAt) {
        // Both views opened the same next day. Later offline edits can reference either ID.
        byId.set(e.id,sessions[sessions.indexOf(s)+1]);
        continue;
      }
      s.endedAt=e.at;
      s.zero=e.zero===true && !s.entries.length;
      const next=session(e.id,e.at);
      byId.set(e.id,next); sessions.push(next);
    } else if(e.kind==="add" || e.kind==="edit") {
      const index=s.entries.findIndex(entry=>entry.id===e.entryId);
      if(e.kind==="edit" && index<0) continue; // A concurrent deletion wins.
      const entry=newEntry(e.category,e.grams,e.entryId,new Date(e.recordedAt));
      if(e.kind==="edit") s.entries[index]=entry;
      else if(index<0) s.entries.push(entry);
      s.zero=false;
    } else if(e.kind==="remove") {
      s.entries=s.entries.filter(entry=>entry.id!==e.entryId);
    } else if(e.kind==="zero" && s.endedAt && !s.entries.length) {
      s.zero=e.zero===true;
    } else if(e.kind!=="zero") throw Error("Action inconnue.");
  }
  for(const s of sessions) totalsFor(s.entries);
  return {sessions,active:sessions[sessions.length-1],seq:ordered.at(-1)?.seq || 0};
}
export function history(sessions, days, now) {
  const cutoff=new Date(now.getFullYear(),now.getMonth(),now.getDate()-(days||1)+1);
  const closed=sessions.filter(s=>s.endedAt && (!days || s.labelDate>=dateKey(cutoff)));
  const rows=closed.map(s=>({session:s,totals:totalsFor(s.entries),measured:s.entries.length>0 || s.zero}));
  const values=rows.filter(r=>r.measured).map(r=>r.totals.total);
  return {rows,mean:values.length?values.reduce((a,b)=>a+b,0)/values.length:null,min:values.length?values.reduce((a,b)=>Math.min(a,b)):null,max:values.length?values.reduce((a,b)=>Math.max(a,b)):null};
}
