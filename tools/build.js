import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = new URL("../", import.meta.url);
async function bundle(entry, filename, name, glyph, banner) {
  const { outputFiles } = await build({
    absWorkingDir: fileURLToPath(root),
    entryPoints: [entry],
    bundle: true,
    write: false,
    platform: "neutral",
    format: "esm",
    target: "safari16",
    loader: { ".html": "text" },
    charset: "utf8",
    legalComments: "none",
    banner: {
      js: banner,
    },
  });

  const script = outputFiles[0].text;
  const shareFile = {
    name,
    icon: { color: "deep-gray", glyph },
    always_run_in_app: false,
    share_sheet_inputs: [],
    script,
  };
  return {
    [filename + ".js"]: script,
    [filename + ".scriptable"]: JSON.stringify(shareFile, null, 2) + "\n",
  };
}
const outputs = {
  ...(await bundle("src/widgets/food/tracker.js", "FoodTracker", "Food Tracker", "utensils", "// Food Tracker | Glance")),
  ...(await bundle(
    "src/widgets/agenda/agenda.js",
    "SmartAgenda",
    "Smart Agenda",
    "calendar",
    "// Smart Agenda | Glance"
  )),
  ...(await bundle(
    "src/widgets/food/pilot.js",
    "FoodTracker-Pilot",
    "Food Tracker - Essai",
    "utensils",
    "// Food Tracker - Essai | Glance | Données de test uniquement."
  )),
  ...(await bundle(
    "src/widgets/weather/weather.js",
    "SmartWeather",
    "Smart Weather",
    "cloud",
    "// Smart Weather | Glance"
  )),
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
