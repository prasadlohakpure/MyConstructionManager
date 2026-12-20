import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcDir = path.resolve(__dirname, "../src");
const uiFile = path.join(srcDir, "components/ui.tsx");

const uiSource = fs.readFileSync(uiFile, "utf8");
const uiExports = new Set(
  [...uiSource.matchAll(/export const (\w+)\s*=/g)].map((m) => m[1])
);

const jsxFiles = fs
  .readdirSync(srcDir)
  .filter((f) => f.endsWith(".jsx"))
  .sort();

let hasErrors = false;

for (const file of jsxFiles) {
  const fullPath = path.join(srcDir, file);
  const src = fs.readFileSync(fullPath, "utf8");

  // Collect components imported from @/components/ui
  const imported = new Set();
  for (const m of src.matchAll(
    /import\s+\{([^}]+)\}\s+from\s+["']@\/components\/ui["']/g
  )) {
    for (const part of m[1].split(",")) {
      const name = part.trim().split(/\s+as\s+/).pop();
      if (name) imported.add(name);
    }
  }

  // Find JSX component tags that match exports from ui.tsx
  const used = new Set(
    [...src.matchAll(/<([A-Z]\w*)\b/g)]
      .map((m) => m[1])
      .filter((name) => uiExports.has(name))
  );

  for (const comp of used) {
    if (!imported.has(comp)) {
      console.error(
        `❌ ${file}: <${comp}> is used but not imported from "@/components/ui"`
      );
      hasErrors = true;
    }
  }

  // Native <Select> wrapper in ui.tsx expects onChange, not Radix's onValueChange
  if (/<Select\b[^>]*\bonValueChange\s*=/.test(src)) {
    console.error(
      `❌ ${file}: <Select> uses onValueChange — ui.tsx Select wraps native <select>, use onChange`
    );
    hasErrors = true;
  }
}

if (hasErrors) {
  process.exit(1);
}

console.log(`✅ UI import & prop check passed (${jsxFiles.length} JSX files checked)`);
