import {
  mkdtempSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export function localFiles(t) {
  const root = mkdtempSync(join(tmpdir(), "glance-tests-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  return {
    documentsDirectory: () => root,
    joinPath: join,
    fileExists: existsSync,
    createDirectory: (path, recursive) => mkdirSync(path, { recursive }),
    listContents: readdirSync,
    readString: (path) => readFileSync(path, "utf8"),
    writeString: (path, value) => writeFileSync(path, value, "utf8"),
    move: renameSync,
  };
}
