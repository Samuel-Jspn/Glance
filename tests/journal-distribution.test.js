import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {randomUUID} from "node:crypto";
import {Script as BrowserScript} from "node:vm";
import {localFiles} from "./helpers/local-files.js";
test("le fichier importable ouvre la saisie, enregistre puis archive sans perdre les prises",async t=>{
  const files=localFiles(t);
  const shipped=JSON.parse(readFileSync(new URL("../dist/FoodTracker.scriptable",import.meta.url)));
  const states=[];
  class View {
    async loadHTML(html) {
      const code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
      new BrowserScript(code);
      const match=code.match(/const data=(.*), ticket="([^"]+)";/);
      this.ticket=match[2];
      states.push(JSON.parse(match[1]));
    }
    async present() {
      const actions=[{kind:"add",category:"rose",grams:"25"},{kind:"add",category:"bleu",grams:"17"},{kind:"close",zero:false}];
      for(const action of actions){
        const url="glance-journal://write/"+this.ticket+"/"+encodeURIComponent(JSON.stringify({...action,sessionId:"first"}));
        assert.equal(this.shouldAllowRequest({url}),false);
        await new Promise(resolve=>setImmediate(resolve));
      }
    }
  }
  const api={FileManager:{local:()=>files},config:{runsInApp:true},WebView:View,UUID:{string:randomUUID},Script:{complete(){}}};
  await new ((async()=>{}).constructor)(...Object.keys(api),shipped.script)(...Object.values(api));
  assert.equal(states.length,4);const final=states.at(-1);
  assert.equal(final.reports[7].mean,42);assert.equal(final.sessions.at(-1).entries.length,0);
});
