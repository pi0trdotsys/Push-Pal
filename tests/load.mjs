import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import { createRequire } from "node:module";
import { posix } from "node:path";
const require = createRequire(import.meta.url);
/** Loads one module of src/lib as the app sees it, with only the globals listed below. */
export function load(name, overrides = {}) {
  const exports = {};
  const js = ts.transpileModule(
    fs.readFileSync(new URL("../src/lib/" + name + ".ts", import.meta.url), "utf8"),
    { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } },
  ).outputText;
  vm.runInNewContext(
    js,
    {
      exports,
      require: (id) =>
        id in overrides
          ? overrides[id]
          : id.startsWith("./")
            ? load(posix.join(posix.dirname(name), id), overrides)
            : require(id),
      Date,
      Math,
      JSON,
      crypto,
      structuredClone,
      TextEncoder,
      Set,
      window: overrides.window,
      ...overrides.globals,
    },
    { filename: name + ".ts" },
  );
  return exports;
}
