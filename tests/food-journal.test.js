import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { journalStore } from "../src/widgets/food/journal-store.js";
import { history, replay } from "../src/widgets/food/sessions.js";
import { totalsFor } from "../src/widgets/food/intake.js";
import { localFiles } from "./helpers/local-files.js";
function fixture(t) {
  const files=localFiles(t), store=journalStore(files);
  const at=new Date(2026,1,1,8), night=new Date(2026,1,2,6);
  const apply=(kind,props={},time=at,id=randomUUID())=>store.apply({kind,sessionId:"first",...props},time,id);
  const add=(category,grams,time=at)=>{const entryId=randomUUID();apply("add",{entryId,category,grams,recordedAt:time.toISOString()},time);return entryId;};
  return {files,store,at,night,apply,add};
}
test("la prise nocturne rejoint la session active, puis une seule clôture ouvre la suivante",t=>{
  const {store,at,night,apply,add}=fixture(t);
  apply("open");add("rose","35");add("bleu","12",night);
  const active=store.load(night).active;
  assert.equal(active.labelDate,"2026-02-01");
  assert.equal(totalsFor(active.entries).total,47);
  const ticket=randomUUID(),state=apply("close",{},night,ticket);
  assert.equal(state.sessions.length,2);
  assert.equal(totalsFor(state.active.entries).total,0);
  assert.equal(apply("close",{},night,ticket).sessions.length,2);
  assert.throws(()=>apply("close",{},night));
});
test("corrige catégorie, heure et grammes puis supprime dans une journée archivée",t=>{
  const {apply,at,night,add}=fixture(t);
  const id=add("rose","25");apply("close",{},night);
  const edit={entryId:id,category:"bleu",grams:"17",recordedAt:night.toISOString()};
  const state=apply("edit",edit,night);
  assert.deepEqual(totalsFor(state.sessions[0].entries),{rose:0,bleu:17,total:17});
  assert.equal(state.sessions[0].entries[0].recordedAt,night.toISOString());
  assert.throws(()=>apply("edit",{...edit,grams:"0.5"},night));
  assert.equal(apply("remove",{entryId:id},night).sessions[0].entries.length,0);
});
test("filtres et statistiques distinguent zéro, absence et journée en cours",t=>{
  const {apply,at,night,add}=fixture(t);add("rose","12");
  const second=apply("close",{},night).active.id;
  const third=apply("close",{sessionId:second,zero:true},night).active.id;
  const state=apply("close",{sessionId:third},night);
  const report=history(state.sessions,7,night);
  assert.equal(report.rows.length,3);assert.equal(report.mean,6);
  assert.equal(report.min,0);assert.equal(report.max,12);
  assert.equal(history(state.sessions,7,new Date(2026,2,1)).rows.length,0);
  assert.equal(history(state.sessions,0,new Date(2026,2,1)).rows.length,3);
});
test("une clôture interrompue garde la session ouverte et peut être rejouée",t=>{
 const {files,store,apply,night}=fixture(t);apply("open");
 const interrupted=journalStore({...files,move:(a,b)=>{if(!b.includes("backups"))throw Error("Interruption");files.move(a,b);}});
 const cmd={kind:"close",sessionId:"first"},id=randomUUID();
 assert.throws(()=>interrupted.apply(cmd,night,id));
 assert.equal(store.load(night).sessions.length,1);
 assert.equal(store.apply(cmd,night,id).sessions.length,2);
});
test("une copie locale relit un enregistrement endommagé",t=>{
 const {files,store,apply,at}=fixture(t);const id=randomUUID();apply("open",{},at,id);
 const file=files.joinPath(files.joinPath(files.documentsDirectory(),"Glance-Food"),id+".json");
 files.writeString(file,"{");assert.equal(store.load(at).seq,1);
});

test("deux clôtures simultanées rattachent les prises suivantes à la même journée",()=>{
 const at=new Date(), base={version:1,at:at.toISOString(),sessionId:"first",kind:"close",seq:1};
 const a={...base,id:randomUUID()},b={...base,id:randomUUID()};
 const events=[a,b,...[a,b].map(e=>({...base,seq:2,id:randomUUID(),sessionId:e.id,kind:"add",entryId:randomUUID(),category:"rose",grams:"2",recordedAt:base.at}))];
 const state=replay(events,at);assert.equal(state.sessions.length,2);assert.equal(totalsFor(state.active.entries).total,4);
});
