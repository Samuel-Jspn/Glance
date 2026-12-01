import { replay } from "./sessions.js";

// Publish immutable operations. A separate local copy can repair an unreadable record.
export function journalStore(fm) {
  const dir=fm.joinPath(fm.documentsDirectory(),"Glance-Food");
  const backups=fm.joinPath(dir,"backups");
  const path=(folder,name)=>fm.joinPath(folder,name);
  function readAt(folder,name) {
    const event=JSON.parse(fm.readString(path(folder,name)));
    if (!event || event.id+".json"!==name || event.version!==1) throw Error("Prise illisible.");
    return event;
  }
  function events() {
    if(!fm.fileExists(dir)) return [];
    return fm.listContents(dir).filter(n=>n.endsWith(".json")).map(name=>{
      try{return readAt(dir,name);}catch{return readAt(backups,name);}
    });
  }
  function publish(folder,name,data) {
    const stage=path(folder,name+".part");
    fm.writeString(stage,data);
    if(fm.readString(stage)!==data) throw Error("Écriture incomplète.");
    fm.move(stage,path(folder,name));
  }
  function apply(action, now, id) {
    const previous=events();
    const before=replay(previous,now);
    if(previous.some(e=>e.id===id)) return before;
    const day=before.sessions.find(s=>s.id===action.sessionId);
    if(!day || (action.kind==="close" && day.endedAt)) throw Error("Cette journée a déjà changé. Rouvre la saisie.");
    const event={...action,id,version:1,at:now.toISOString(),seq:before.seq+1};
    const after=replay([...previous,event],now);
    fm.createDirectory(backups,true);
    const name=id+".json", data=JSON.stringify(event);
    publish(backups,name,data);
    publish(dir,name,data);
    return after;
  }
  return {load:(now)=>replay(events(),now),apply};
}
