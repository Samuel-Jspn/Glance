import template from "../../views/food/journal.html";
import { history } from "./sessions.js";
import { journalStore } from "./journal-store.js";
import { totalsFor } from "./intake.js";
import { foodWidget } from "./widget.js";

const store=journalStore(FileManager.local());
if(config.runsInWidget || config.runsInAccessoryWidget) {
  let totals=null;
  try {totals=totalsFor(store.load(new Date()).active.entries);} catch(error){console.warn(error.message);}
  Script.setWidget(foodWidget(config.widgetFamily,totals));
} else {
  const view=new WebView();
  let ticket, pending;
  function render(state,message="") {
    const current=state.active, totals=totalsFor(current.entries);
    const reports={};
    for(const period of [7,14,30,0]){
      const report=history(state.sessions,period,new Date());
      reports[period]={...report,rows:report.rows.map(r=>({id:r.session.id,totals:r.totals,measured:r.measured}))};
    }
    ticket=UUID.string();
    const values={...totals,date:current.labelDate,message:message.replaceAll("&","&amp;").replaceAll("<","&lt;"),ticket,DATA:JSON.stringify({sessions:state.sessions,reports}).replaceAll("<","\\u003c")};
    return view.loadHTML(template.replace(/{{(date|total|rose|bleu|message|ticket|DATA)}}/g,(_,k)=>values[k]));
  }
  async function main(){
    let state=store.load(new Date());
    if(!state.seq)state=store.apply({kind:"open",sessionId:state.active.id},new Date(),UUID.string());
    view.shouldAllowRequest=req=>{
      if(!req.url.startsWith("glance-journal://write/")) return true;
      const match=/^glance-journal:\/\/write\/([^/]+)\/(.+)$/.exec(req.url);
      if(!match || ticket!==match[1] || pending)return false;
      ticket=null;
      pending=(async()=>{
        let message;
        try{
          const a=JSON.parse(decodeURIComponent(match[2])), now=new Date();
          if(a.kind==="add"){a.entryId=match[1];a.recordedAt ||=now.toISOString();}
          state=store.apply(a,now,match[1]);
          message=a.kind==="close"?"Nouvelle journée ouverte.":"Modification enregistrée.";
        }catch(error){message=error.message;state=store.load(new Date());}
        await render(state,message);
      })().finally(()=>{pending=null;});
      return false;
    };
    await render(state);await view.present(true);if(pending)await pending;
  }
  try{await main();}catch(error){
    const alert=new Alert();alert.title="Journal indisponible";alert.message=error.message;alert.addAction("Fermer");await alert.presentAlert();
  }
}
Script.complete();
