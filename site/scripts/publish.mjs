// Kopierer den statiske eksporten fra out/ til ../projects, som GitHub Pages viser.
import { cpSync, existsSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";

const out = fileURLToPath(new URL("../out", import.meta.url));
const target = fileURLToPath(new URL("../../projects", import.meta.url));

if (!existsSync(out)) throw new Error("Fant ikke out/. Kjør `next build` først.");
rmSync(target, { recursive: true, force: true });
cpSync(out, target, { recursive: true });
console.log("Prosjektsiden er kopiert til projects/");
