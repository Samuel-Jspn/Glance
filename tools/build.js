import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = new URL("../", import.meta.url);
const { outputFiles } = await build({
  absWorkingDir: fileURLToPath(root),
  entryPoints: ["src/widgets/food/pilot.js"],
  bundle: true,
  write: false,
  platform: "neutral",
  format: "esm",
  target: "safari16",
  loader: { ".html": "text" },
  charset: "utf8",
  legalComments: "none",
  banner: {
    js: "// Food Tracker - Essai | Glance | Données de test uniquement.",
  },
});

const script = outputFiles[0].text;
const shareFile = {
  name: "Food Tracker - Essai",
  icon: { color: "deep-gray", glyph: "utensils" },
  always_run_in_app: false,
  share_sheet_inputs: [],
  script,
};
const outputs = {
  "FoodTracker-Pilot.js": script,
  "FoodTracker-Pilot.scriptable": JSON.stringify(shareFile, null, 2) + "\n",
};
const checking = process.argv.includes("--check");
const directory = new URL("dist/", root);
if (!checking) await mkdir(directory, { recursive: true });

for (const [name, content] of Object.entries(outputs)) {
  const file = new URL(name, directory);
  if (checking) {
    if ((await readFile(file, "utf8")) !== content) {
      throw new Error(name + " diffère des sources. Exécuter npm run build.");
    }
  } else {
    await writeFile(file, content);
  }
}
