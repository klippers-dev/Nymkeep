import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  copyFile,
  mkdir,
  mkdtemp,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

test("ort-sys can copy DLLs in fresh Windows test and package layouts", async (t) => {
  const root = await mkdtemp(join(tmpdir(), "nymkeep ort "));
  t.after(() => rm(root, { recursive: true, force: true }));
  const script = join(root, "scripts/release/windows-ort-dirs.mjs");
  await mkdir(dirname(script), { recursive: true });
  const source = join(root, "fixture.dll");
  await writeFile(source, "synthetic");
  const destinations = [];
  for (const target of ["x86_64-pc-windows-msvc", ""]) {
    for (const profile of ["debug", "release"]) {
      const out = join(
        root,
        "src-tauri/target",
        target,
        profile,
        "build/ort-sys/hash/out",
      );
      await mkdir(out, { recursive: true });
      // Mirror ort-sys rc.13 copy_dylibs: OUT_DIR.ancestors().nth(3).
      const base = resolve(out, "../../..");
      for (const subdir of ["examples", "deps"]) {
        const dest = join(base, subdir, "fixture.dll");
        await assert.rejects(copyFile(source, dest), { code: "ENOENT" });
        destinations.push(dest);
      }
    }
  }
  await copyFile(new URL("./windows-ort-dirs.mjs", import.meta.url), script);
  const prepare = () => execFileSync(process.execPath, [script], { cwd: root });
  prepare();
  for (const dest of destinations) await copyFile(source, dest);
  prepare();
  for (const dest of destinations)
    assert.equal(await readFile(dest, "utf8"), "synthetic");
});
