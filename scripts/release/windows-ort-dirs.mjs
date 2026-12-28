import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// With Cargo 1.100's build/<crate>/<hash>/out layout, ort-sys rc.13
// walks up three levels to build/ and expects these two parents to exist.
// Remove this workaround when updating the pinned runtime's DLL copier.
const target = fileURLToPath(
  new URL("../../src-tauri/target/", import.meta.url),
);
for (const triple of ["x86_64-pc-windows-msvc", ""]) {
  for (const profile of ["debug", "release"]) {
    for (const folder of ["examples", "deps"]) {
      await mkdir(join(target, triple, profile, "build", folder), {
        recursive: true,
      });
    }
  }
}
