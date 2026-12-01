import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { newEntry } from "../src/widgets/food/intake.js";
import { openPilotStore } from "../src/widgets/food/pilot-store.js";
import { localFiles } from "./helpers/local-files.js";

const dist = new URL("../dist/", import.meta.url);
const packaged = JSON.parse(
  await readFile(new URL("FoodTracker-Pilot.scriptable", dist), "utf8")
);
const AsyncFunction = (async () => {}).constructor;

async function runScript(api) {
  // Scriptable provides an async top-level scope. Inject only the host APIs this entry uses.
  await new AsyncFunction(...Object.keys(api), packaged.script)(
    ...Object.values(api)
  );
}

test("les deux fichiers d’installation contiennent le même script autonome", async () => {
  assert.equal(
    packaged.script,
    await readFile(new URL("FoodTracker-Pilot.js", dist), "utf8")
  );
  assert.equal(packaged.name, "Food Tracker - Essai");
  assert.equal(packaged.always_run_in_app, false);
});

function widgetHost(files, family) {
  const labels = [];
  let published;
  let completed = false;
  class Stack {
    addStack() {
      return new Stack();
    }
    addText(label) {
      labels.push(label);
      return {};
    }
    addSpacer() {}
    setPadding() {}
    layoutHorizontally() {}
    layoutVertically() {}
  }
  const api = {
    config: {
      runsInAccessoryWidget: true,
      runsInWidget: true,
      widgetFamily: family,
    },
    FileManager: { local: () => files },
    ListWidget: Stack,
    Size: class {},
    Color: class {},
    Font: {
      systemFont: (n) => n,
      mediumSystemFont: (n) => n,
      boldSystemFont: (n) => n,
    },
    URLScheme: {
      forRunningScript: () => "scriptable:///run/Food%20Tracker%20-%20Essai",
    },
    Script: {
      setWidget: (widget) => {
        published = widget;
      },
      complete: () => {
        completed = true;
      },
    },
    console: { warn() {} },
  };
  return {
    api,
    labels,
    published: () => published,
    completed: () => completed,
  };
}

test("le script distribué produit le cercle, la cible de toucher et les deux formats compacts", async (t) => {
  const files = localFiles(t);
  const store = openPilotStore(files);
  store.add(newEntry("rose", "25", randomUUID(), new Date()));
  store.add(newEntry("bleu", "17", randomUUID(), new Date()));
  const formats = {
    accessoryCircular: ["42g", "25", "R", "17", "B"],
    accessoryRectangular: ["42 g", "R 25 g   B 17 g"],
    accessoryInline: ["42 g · R 25 · B 17"],
  };
  for (const [family, expected] of Object.entries(formats)) {
    const host = widgetHost(files, family);
    await runScript(host.api);
    assert.deepEqual(host.labels, expected);
    assert.equal(host.published().url, host.api.URLScheme.forRunningScript());
    assert.equal(host.published().addAccessoryWidgetBackground, false);
    assert.ok(host.published().refreshAfterDate > new Date());
    assert.ok(host.completed());
  }
});

test("le cercle signale une lecture impossible et conserve la cible de toucher", async () => {
  const files = {
    documentsDirectory() {
      throw new Error("indisponible");
    },
  };
  const host = widgetHost(files, "accessoryCircular");
  await runScript(host.api);
  assert.deepEqual(host.labels, ["—", "Ouvrir"]);
  assert.ok(host.published().url);
});

function appHost(files, inputs) {
  const states = [];
  let dismiss;
  let completed = false;
  const api = {
    config: { runsInApp: true },
    Alert: class {
      addTextField() {}
      addAction() {}
      addCancelAction() {}
      async presentAlert() { return 2; }
    },
    FileManager: { local: () => files },
    UUID: { string: randomUUID },
    Script: {
      complete: () => {
        completed = true;
      },
    },
    WebView: class {
      async loadHTML(html) {
        assert.ok(html.includes('id="form"'));
      }
      present() {
        return new Promise((resolve) => {
          dismiss = resolve;
          if (!inputs.length) resolve();
        });
      }
      async evaluateJavaScript(code, useCallback) {
        if (!useCallback) {
          const record = (state) => states.push(state);
          Function("window", code)({ showState: record });
          return true;
        }
        assert.ok(code.includes("waitForAdd"));
        if (inputs.length) return inputs.shift();
        dismiss();
        return new Promise(() => {});
      }
    },
  };
  return { api, states, completed: () => completed };
}

test("le lancement dans l’app ouvre la saisie, réagit à une erreur et conserve les deux prises", async (t) => {
  const files = localFiles(t);
  const host = appHost(files, [
    { category: "rose", grams: "25" },
    { category: "bleu", grams: "1.5" },
    { category: "bleu", grams: "17" },
  ]);
  await runScript(host.api);
  assert.deepEqual(
    host.states.map((s) => [s.totals.total, s.saved]),
    [
      [0, false],
      [25, true],
      [25, false],
      [42, true],
    ]
  );
  assert.match(host.states[2].message, /entier/);
  assert.ok(host.completed());
  const widget = widgetHost(files, "accessoryCircular");
  await runScript(widget.api);
  assert.equal(widget.labels[0], "42g");
});

test("un stockage indisponible ouvre un formulaire explicite en lecture seule", async () => {
  const host = appHost(
    {
      documentsDirectory() {
        throw new Error("indisponible");
      },
    },
    []
  );
  await runScript(host.api);
  assert.equal(host.states.length, 0);
  assert.ok(host.completed());
});

test("Play ouvre la saisie native et enregistre sans WebView ni indicateur runsInApp", async (t) => {
  const files = localFiles(t);
  const host = appHost(files, []);
  delete host.api.WebView;
  host.api.config = {};
  const actions = [0, 1, -1];
  const amounts = ["25", "17"];
  const messages = [];
  host.api.Alert = class extends host.api.Alert {
    async presentAlert() { messages.push(this.message); return actions.shift(); }
    textFieldValue() { return amounts.shift(); }
  };
  await runScript(host.api);
  assert.match(messages[2], /42 g · Rose 25 g · Bleu 17 g/);
  assert.ok(host.completed());
});
