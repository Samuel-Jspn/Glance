import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

test("le bouton du script distribué préremplit, annule et enregistre à cheval sur minuit", async () => {
  const bundle = JSON.parse(readFileSync(new URL("../dist/SmartAgenda.scriptable",import.meta.url))).script;
  const files = new Map(), original = '{"friday":[]}';
  files.set("/agenda/Glance-Agenda/schedule.json", original);
  const fm = { documentsDirectory:()=>"/agenda", joinPath:(a,b)=>a+"/"+b, fileExists:p=>files.has(p), readString:p=>files.get(p), writeString:(p,s)=>files.set(p,s), createDirectory(){}, move:(a,b)=>files.set(b,files.get(a)) };
  let elements, location, page;
  class Clock extends Date { constructor(...args){ super(...(args.length ? args : [2026,11,1,23,10])); } }
  class View {
    async loadHTML(html) {
      page=html;
      elements={plan:{value:original},sample:{},undo:{},save:{},feedback:{}};
      location={};
      runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],{document:{getElementById:id=>elements[id]},location});
    }
    async evaluateJavaScript(){return elements.plan.value;}
    async present(){
      elements.sample.onclick();
      assert.equal(JSON.parse(elements.plan.value).tuesday[0].start,"23:00");
      assert.equal(JSON.parse(elements.plan.value).wednesday[0].start,"00:00");
      assert.equal(files.size,1);
      elements.undo.onclick();assert.equal(elements.plan.value,original);
      elements.sample.onclick();elements.save.onclick();
      assert.equal(this.shouldAllowRequest({url:location.href}),false);
    }
  }
  const api={FileManager:{local:()=>fm},UUID:{string:()=>"test"},WebView:View,Script:{complete(){}},config:{},Date:Clock};
  await new ((async()=>{}).constructor)(...Object.keys(api),bundle)(...Object.values(api));
  assert.equal(JSON.parse(files.get("/agenda/Glance-Agenda/schedule.json")).tuesday[0].post,"Vie scolaire");
  assert.match(page,/En cours/);
});
